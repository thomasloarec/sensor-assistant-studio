import { illustratedForm } from "@/lib/standex/contact-forms";
import { SceneReady } from "./scene-ready";
import { translucentMaterial, disposeMaterial } from "@/lib/standex/part-transparency";
import { machineFrame } from "@/lib/standex/machine-view";
import type { MachineFocus } from "@/lib/standex/machine-view";
import { MachineCamera } from "./machine-camera";
import { housingYawDeg } from "@/lib/standex/housing-pose";
import { magnetSize } from "@/lib/standex/magnetic-workshop";
import { msg, t } from "@/lib/i18n/core";
import { useRef, useMemo, useEffect, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Canvas, createPortal, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { Grid, Html, Line, OrbitControls, TransformControls } from "@react-three/drei";
import {
  DoubleSide,
  Euler,
  Group,
  Quaternion,
  Vector3,
  MeshStandardMaterial,
} from "three";
import type { TransformControls as TransformImpl } from "three-stdlib";
import type { MachineAsset } from "@/lib/standex/machine-assets";
import { visibleFaceNormal } from "@/lib/standex/machine-picking";
import type { MachineAssembly, Marker } from "@/lib/standex/machine-assembly";
import {
  movingRotation,
  cycleU,
  scale,
  componentPose,
  isMovingPath,
  markerReading,
  partDelta,
  partGroup,
  pointAt,
  toRest,
  usesClip,
} from "@/lib/standex/machine-assembly";
import type { RigidDelta } from "@/lib/standex/machine-clip-registry";
import type { CycleSample, WorkshopConfig, Vec3 } from "@/lib/standex/magnetic-workshop";
import { sensorById, sizeLabel } from "@/lib/standex/sensor-catalog";
import { Body, Contacts, Magnet, CameraRig, ContextGuard, GhostMagnet } from "./scene";
import type { GhostPose } from "./scene";
import { mountingMoveFrame, mountingMovePatch } from "@/lib/standex/machine-surface-move";
import { mountingFace } from "@/lib/standex/machine-face";
import { modelPresentation, modelFloor, modelRay, presentedPoint, presentedDirection, type ModelPresentation } from "@/lib/standex/model-orientation";

/** TransformControls draws its handles in WORLD space. Keep the helper outside
 * the presentation group; its attached object still inherits that group once. */
function WorldTransformControls(props: ComponentProps<typeof TransformControls>) {
  const scene = useThree(state => state.scene);
  return createPortal(<TransformControls {...props} />, scene);
}

// With matrixAutoUpdate disabled, a changed matrix must invalidate matrixWorld
// explicitly, including the static imported meshes below it.
function updatePresentationWorld(group: Group) { group.updateMatrixWorld(true); }

export type MachineTool =
  | "navigate"
  | "sensor"
  | "magnet"
  | "move-sensor"
  | "move-magnet"
  | "measure"
  | "cable"
  /** Sélection des pièces mobiles. */
  | "select"
  /** Relevé d'un point (et de la normale de sa face) pour un axe ou une attache. */
  | "pick";

/** Point relevé sur une pièce, en mm, repère du modèle en position fermée. */
export interface SceneHit {
  point: Vec3;
  normal: Vec3;
  path: string;
  moving: boolean;
  /** Ensemble solidaire de la pièce (deux points d'un même ensemble bougent ensemble). */
  group?: string;
}
/** Aides visuelles du parcours guidé : jamais enregistrées. */
export interface GuideOverlay {
  highlightMoving: boolean;
  isolate: boolean;
  axis: { origin: Vec3; dir: Vec3; length: number } | null;
  points: Vec3[];
  attachMarks: Vec3[];
  onPickPart?: ((path: string) => void) | undefined;
  onPickPoint?: ((hit: SceneHit) => void) | undefined;
  onPlace?: ((which: "sensor" | "magnet", hit: SceneHit) => void) | undefined;
  /** « Centrer dans un trou », second clic : plan verrouillé tel qu'affiché.
   *  Tout clic devient un rayon coupé par CE plan, jamais un raycast des pièces. */
  holePlane?: { point: Vec3; normal: Vec3; radius: number } | null | undefined;
  onHoleRay?: ((ray: { origin: Vec3; direction: Vec3 }) => void) | undefined;
}

/** Tracé de câble : entièrement optionnel. Sans cette prop, la scène est inchangée. */
export interface CableRouting {
  /** Rôle du prochain point cliqué, choisi explicitement par l'utilisateur. */
  slot: "sensor" | "waypoint" | "connection";
  /** Trajet courant, déjà en millimètres. */
  points: [number, number, number][];
  targetLabel: string;
  /** Le point reçu est déjà en millimètres : aucune remise à l'échelle ici. */
  onPick: (point: [number, number, number]) => void;
}

/* i18n-canonical : libellés stockés en français, traduits au rendu par t(). */
const SLOT_TEXT: Record<CableRouting["slot"], string> = {
  sensor: "Sortie capteur",
  waypoint: "Passage",
  connection: "Connexion",
};

function CableOverlay({ routing }: { routing: CableRouting }) {
  const points = routing.points;
  return (
    <group>
      {points.length >= 2 && <Line points={points} color="#1d6fa5" lineWidth={3} />}
      {points.map((p, i) => {
        const first = i === 0,
          last = i === points.length - 1 && points.length > 1;
        return (
          <group key={`${i}-${p.join(",")}`} position={p}>
            <mesh>
              <sphereGeometry args={[1.6, 12, 12]} />
              <meshBasicMaterial color={first ? "#159776" : last ? "#ae5b31" : "#1d6fa5"} />
            </mesh>
            <Html position={[0, 5, 0]} center style={{ pointerEvents: "none" }}>
              <span className="mw-scene-label">
                {t(first ? "Capteur" : last ? "Connexion" : `Passage ${i}`)}
              </span>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/** Prévisualisation du plan verrouillé : disque translucide qui capte aussi les
 *  clics dans le vide du trou (même calcul rayon/plan). Le repère de centre
 *  survolé ne capte jamais le pointeur. */
function HolePlanePreview({
  plane,
  onRay,
  presentation,
}: {
  plane: { point: Vec3; normal: Vec3; radius: number };
  onRay: (origin: Vec3, direction: Vec3) => void;
  presentation: ModelPresentation;
}) {
  const [hover, setHover] = useState<Vec3 | null>(null);
  const q = useMemo(
    () => new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(...plane.normal).normalize()),
    [plane.normal],
  );
  const noRaycast = () => null;
  return (
    <>
      <mesh
        position={plane.point}
        quaternion={q}
        renderOrder={10}
        onPointerMove={(e) => setHover(presentedPoint(presentation.inverse, e.point.toArray() as Vec3))}
        onPointerOut={() => setHover(null)}
        onClick={(e) => {
          if (e.delta > 4) return;
          e.stopPropagation();
          onRay(e.ray.origin.toArray() as Vec3, e.ray.direction.toArray() as Vec3);
        }}
      >
        <circleGeometry args={[plane.radius, 48]} />
        <meshBasicMaterial color="#f0b429" transparent opacity={0.16} depthWrite={false} side={DoubleSide} />
      </mesh>
      {hover && (
        <group position={hover} quaternion={q}>
          <mesh raycast={noRaycast}>
            <ringGeometry args={[1.2, 1.8, 24]} />
            <meshBasicMaterial color="#f0b429" side={DoubleSide} depthTest={false} />
          </mesh>
          <mesh raycast={noRaycast}>
            <sphereGeometry args={[0.5, 10, 10]} />
            <meshBasicMaterial color="#f0b429" depthTest={false} />
          </mesh>
        </group>
      )}
    </>
  );
}

function Motion({
  machine,
  u,
  children,
}: {
  machine: MachineAssembly;
  u: number;
  children: ReactNode;
}) {
  if (machine.motion === "translation")
    return <group position={scale(machine.travel, u)}>{t(children)}</group>;
  return (
    <group position={machine.pivot}>
      <group rotation={movingRotation(machine, u).map((n) => (n * Math.PI) / 180) as Vec3}>
        <group position={scale(machine.pivot, -1)}>{t(children)}</group>
      </group>
    </group>
  );
}
/** Transformation rigide d'une pièce animée (p' = q·p + t), appliquée UNE fois. */
function DeltaGroup({ delta, children }: { delta: RigidDelta | null; children: ReactNode }) {
  if (!delta) return <>{t(children)}</>;
  return (
    <group position={delta.position} quaternion={delta.quaternion}>
      {t(children)}
    </group>
  );
}
/** Support d'un composant : pièce attachée (clip) ou sélection mobile (saisi). */
function SupportFrame({
  machine,
  which,
  u,
  children,
}: {
  machine: MachineAssembly;
  which: "sensor" | "magnet";
  u: number;
  children: ReactNode;
}) {
  if (usesClip(machine)) {
    const a = which === "sensor" ? machine.sensorAttach : machine.magnetAttach;
    return <DeltaGroup delta={a ? partDelta(machine, a.partPath, u) : null}>{t(children)}</DeltaGroup>;
  }
  return (
    <MovingIf
      moving={(which === "sensor" ? machine.sensorMount : machine.magnetMount) === "moving"}
      machine={machine}
      u={u}
    >
      {t(children)}
    </MovingIf>
  );
}
function MovingIf({
  moving,
  machine,
  u,
  children,
}: {
  moving: boolean;
  machine: MachineAssembly;
  u: number;
  children: ReactNode;
}) {
  return moving ? (
    <Motion machine={machine} u={u}>
      {t(children)}
    </Motion>
  ) : (
    <>{t(children)}</>
  );
}
function Assembly({
  transparentParts, onPartMenu,
  asset,
  config,
  sample,
  tool,
  transformMode,
  showMachine,
  showSpace,
  xray,
  showNames,
  showMagnetName,
  reduced,
  onChange,
  onMarkers,
  onPlaced,
  routing,
  ghost,
  guide,
  presentation,
  pedagogicalLayer, hideElectrical = false, showIllustrativeContacts=false,
}: {
  transparentParts: Set<string>;
  onPartMenu: (event: ThreeEvent<MouseEvent>, path: string, name: string) => void;
  presentation: ModelPresentation;
  pedagogicalLayer?: ReactNode;
  hideElectrical?: boolean;
  showIllustrativeContacts?: boolean;
  guide?: GuideOverlay | undefined;
  asset: MachineAsset;
  config: WorkshopConfig;
  sample: CycleSample;
  tool: MachineTool;
  transformMode: "translate" | "rotate";
  showMachine: boolean;
  showSpace: boolean;
  xray: boolean;
  /** Affichage du nom du capteur : option d'affichage seule, jamais la géométrie. */
  showNames: boolean;
  showMagnetName: boolean;
  reduced: boolean;
  onChange: (patch: Partial<MachineAssembly>) => void;
  onMarkers: (markers: Marker[]) => void;
  onPlaced: () => void;
  routing?: CableRouting | undefined;
  /** Prévisualisation seule, exprimée dans le repère du modèle importé. */
  ghost?: GhostPose | null | undefined;
}) {
  const machine = config.machine!,
    model = sensorById(config.sensorId),
    u = cycleU(machine, sample.t);
  const translucent = useMemo(() => new Map(asset.parts.filter(p => transparentParts.has(p.path)).map(p => [p.path, translucentMaterial(p.material)])), [asset, transparentParts]);
  useEffect(() => () => translucent.forEach(disposeMaterial), [translucent]);
  const sensorRef = useRef<Group>(null),
    magnetRef = useRef<Group>(null),
    control = useRef<TransformImpl>(null);
  // Repères de mesure : enregistrés en pose statique, ils suivent leur support.
  const reading = markerReading(machine, u);
  const markerPoints = (machine.markers ?? []).map((k) => pointAt(machine, k.partPath, k.point, u));
  const ghosts = useMemo(
    () =>
      ["#8babbf", "#cf936e"].map(
        (color) =>
          new MeshStandardMaterial({
            color,
            transparent: true,
            opacity: 0.1,
            depthWrite: false,
            side: DoubleSide,
          }),
      ),
    [],
  );
  useEffect(() => () => ghosts.forEach((material) => material.dispose()), [ghosts]);
  const highlight = useMemo(
    () => new MeshStandardMaterial({ color: "#f0b429", emissive: "#7a4f00", roughness: 0.5 }),
    [],
  );
  useEffect(() => () => highlight.dispose(), [highlight]);
  const editable = (tool === "sensor" || tool === "magnet") && (!!guide || sample.t === 0);
  const selected = tool === "sensor" ? sensorRef : magnetRef;
  const moveTarget=tool==="move-sensor"?"sensor":tool==="move-magnet"?"magnet":null;
  const moveFrame=useMemo(()=>moveTarget?mountingMoveFrame(machine,moveTarget,u):null,[machine,moveTarget,u]);
  const moveAttach=moveTarget==="sensor"?machine.sensorAttach:moveTarget==="magnet"?machine.magnetAttach:undefined;
  const moveFace=useMemo(()=>moveAttach?.kind==="surface"?mountingFace(asset,moveAttach):null,[asset,moveAttach]);
  const moveProxy=useMemo(()=>new Group(),[]);
  const [moveRejected,setMoveRejected]=useState(false);
  useEffect(()=>{
    if(moveFrame){moveProxy.position.set(...moveFrame.position);moveProxy.quaternion.copy(moveFrame.quaternion);moveProxy.updateMatrixWorld(true);}
    setMoveRejected(false);
  },[moveFrame,moveProxy]);
  const filePoint = (point: Vector3) => presentedPoint(presentation.inverse, point.toArray() as Vec3);
  const fileDirection = (direction: Vector3) => presentedDirection(presentation.inverse, direction.toArray() as Vec3);
  const holeRay = (origin: Vec3, direction: Vec3) => guide?.onHoleRay?.(modelRay(presentation, origin, direction));
  const hitOf = (event: ThreeEvent<MouseEvent>, path: string, moving: boolean): SceneHit | null => {
    if (!event.face) return null;
    const normal = visibleFaceNormal(event.face.normal, event.object.matrixWorld, event.ray.direction);
    // Le point affiché est ramené à la pose statique du fichier : base commune
    // des attaches et repères, quel que soit l'instant du clip.
    const rest = toRest(machine, path, filePoint(event.point), fileDirection(normal), u);
    return {
      point: rest.point,
      normal: rest.normal,
      path,
      moving,
      group: partGroup(machine, path),
    };
  };
  const place = (event: ThreeEvent<MouseEvent>, moving: boolean, path = "") => {
    if (tool === "navigate" || moveTarget) return;
    // Un glisser de navigation n'est jamais un clic : il ne sélectionne ni ne place rien.
    if (event.delta > 4) return;
    event.stopPropagation();
    if (tool === "select") {
      if (path && sample.t === 0) guide?.onPickPart?.(path);
      return;
    }
    if (tool === "pick" && guide?.holePlane) {
      holeRay(event.ray.origin.toArray() as Vec3, event.ray.direction.toArray() as Vec3);
      return;
    }
    if (tool === "pick") {
      const hit = hitOf(event, path, moving);
      if (hit) guide?.onPickPoint?.(hit);
      return;
    }
    if (tool === "cable") {
      // Millimetres in the model frame, without the presentation rotation.
      if (routing) routing.onPick(filePoint(event.point));
      return;
    }
    if (tool === "measure") {
      // Un repère est mémorisé sur SA pièce, à tout instant du cycle.
      if (!path) return;
      const rest = toRest(machine, path, filePoint(event.point), [0, 1, 0], u);
      const marker: Marker = { partPath: path, point: rest.point };
      const current = machine.markers ?? [];
      onMarkers(current.length === 1 ? [current[0]!, marker] : [marker]);
      return;
    }

    if (!editable || !event.face) return;
    if (guide?.onPlace) {
      const hit = hitOf(event, path, moving);
      if (hit) guide.onPlace(tool === "sensor" ? "sensor" : "magnet", hit);
      onPlaced();
      return;
    }
    const normal = new Vector3(...fileDirection(visibleFaceNormal(event.face.normal, event.object.matrixWorld, event.ray.direction)));
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), normal),
      e = new Euler().setFromQuaternion(q);
    const height = tool === "sensor" ? model.body[1] : magnetSize(config)[1];
    const p = new Vector3(...filePoint(event.point))
      .addScaledVector(normal, height / 2 + 0.25)
      .toArray() as Vec3;
    const rotation = [e.x, e.y, e.z].map((n) => (n * 180) / Math.PI) as Vec3;
    onChange(
      tool === "sensor"
        ? { sensorPosition: p, sensorRotation: rotation, sensorMount: moving ? "moving" : "fixed" }
        : { magnetPosition: p, magnetRotation: rotation, magnetMount: moving ? "moving" : "fixed" },
    );
    onPlaced();
  };
  // Chaque pièce est dessinée une seule fois, dans le groupe fixe OU mobile :
  // un groupe sélectionné n'applique jamais deux fois la transformation.
  const clip = usesClip(machine);
  const draw = (moving: boolean, parts = asset.parts) =>
    parts
      .filter((p) => clip || isMovingPath(machine, p.path) === moving)
      .map((p) => (
        <mesh
          key={p.path}
          geometry={p.geometry}
          material={
            showMachine && transparentParts.has(p.path)
              ? translucent.get(p.path)!
              : guide?.isolate && !moving
              ? ghosts[0]!
              : moving && guide?.highlightMoving
                ? highlight
                : showMachine
                  ? p.material
                  : ghosts[moving ? 1 : 0]!
          }
          onClick={(event) => { if (!transparentParts.has(p.path)) place(event, moving, p.path); }}
          onContextMenu={event => onPartMenu(event, p.path, p.name)}
          dispose={null}
        />
      ));
  // Animation du fichier : chaque ensemble solidaire reçoit SA transformation,
  // une seule fois (les pièces sont figées en pose statique, sans parent).
  const groups = new Map<string, typeof asset.parts>();
  if (clip)
    for (const p of asset.parts) {
      const g = partGroup(machine, p.path);
      groups.set(g, [...(groups.get(g) ?? []), p]);
    }
  return (
    <>
      {clip ? (
        [...groups].map(([g, parts]) => {
          const d = parts[0] ? partDelta(machine, parts[0].path, u) : null;
          return (
            <DeltaGroup key={g} delta={d}>
              {t(draw(!!d, parts))}
            </DeltaGroup>
          );
        })
      ) : (
        <>
          <group>{t(draw(false))}</group>
          <Motion machine={machine} u={u}>
            {t(draw(true))}
          </Motion>
        </>
      )}
      {(!pedagogicalLayer || hideElectrical && config.sensorId!=='GENERIC') && <><SupportFrame which="sensor" machine={machine} u={u}>
        <group
          ref={sensorRef}
          position={machine.sensorPosition}
          rotation={machine.sensorRotation.map((n) => (n * Math.PI) / 180) as Vec3}
          onClick={(e) =>
            tool === "cable" || (tool === "pick" && guide?.holePlane)
              ? place(e, machine.sensorMount === "moving")
              : e.stopPropagation()
          }
        >
          <group rotation={[0, housingYawDeg(model.id) * Math.PI / 180, 0]}><Body model={model} xray={xray} form={illustratedForm(config)} showCable={!routing?.points.length} />
          {(!hideElectrical||showIllustrativeContacts) && xray && <Contacts model={model} form={illustratedForm(config)} contact={sample.contact} reduced={reduced} />}</group>
          {showSpace && (
            <mesh>
              <boxGeometry args={machine.space} />
              <meshBasicMaterial
                color={model.body.every((v, i) => v <= machine.space[i]!) ? "#159776" : "#d07544"}
                wireframe
                transparent
                opacity={0.8}
              />
            </mesh>
          )}
          {showNames && (
            <Html position={[0, model.body[1] / 2 + 7, 0]} center style={{ pointerEvents: "none" }}>
              <span className="mw-scene-label">
                {t(model.name)} · {t(sizeLabel(model))}
              </span>
            </Html>
          )}
        </group>
      </SupportFrame>
      <SupportFrame which="magnet" machine={machine} u={u}>
        <group
          ref={magnetRef}
          position={machine.magnetPosition}
          rotation={machine.magnetRotation.map((n) => (n * Math.PI) / 180) as Vec3}
          // Le routage électrique appartient exclusivement au capteur : cliquer
          // l'aimant ne doit jamais créer une « sortie capteur » trompeuse.
          onClick={(e) => e.stopPropagation()}
        >
          <Magnet
            showName={showMagnetName}
            config={{ ...config, magnetTilt: 0 }}
            sample={{ ...sample, position: [0, 0, 0], angle: 0 }}
          />
        </group>
      </SupportFrame>
      </>}
      {editable && !guide && (!pedagogicalLayer || hideElectrical && config.sensorId!=='GENERIC') && (
        <WorldTransformControls
          ref={control}
          object={selected as React.RefObject<Group>}
          mode={transformMode}
          space="world"
          size={0.75}
          translationSnap={0.1}
          rotationSnap={Math.PI / 180}
          onMouseUp={() => {
            const object = selected.current;
            if (!object) return;
            const position = object.position.toArray() as Vec3,
              rotation = [object.rotation.x, object.rotation.y, object.rotation.z].map(
                (n) => (n * 180) / Math.PI,
              ) as Vec3;
            onChange(
              tool === "sensor"
                ? { sensorPosition: position, sensorRotation: rotation }
                : { magnetPosition: position, magnetRotation: rotation },
            );
          }}
        />
      )}
      {moveTarget && moveFrame && <>
        <primitive object={moveProxy}/>
        <WorldTransformControls object={moveProxy} mode="translate" space="local"
          showX showY={moveAttach?.kind === "surface"} showZ={false} size={0.75} translationSnap={0.1}
          onObjectChange={()=>{
            const patch=mountingMovePatch(config,asset,moveTarget,moveProxy.position.toArray() as Vec3,u,moveFace);
            const object=(moveTarget==="sensor"?sensorRef:magnetRef).current;
            const position=moveTarget==="sensor"?patch?.sensorPosition:patch?.magnetPosition;
            if(object&&position)object.position.set(...position);
          }}
          onMouseUp={()=>{
            const patch=mountingMovePatch(config,asset,moveTarget,moveProxy.position.toArray() as Vec3,u,moveFace);
            if(patch){setMoveRejected(false);onChange(patch);}
            else {
              moveProxy.position.set(...moveFrame.position);moveProxy.updateMatrixWorld(true);
              const object=(moveTarget==="sensor"?sensorRef:magnetRef).current;
              if(object)object.position.set(...(moveTarget==="sensor"?machine.sensorPosition:machine.magnetPosition));
              setMoveRejected(true);
            }
          }}/>
        {moveRejected && <Html position={moveFrame.position} center>
          <span className="mw-scene-label" role="status">{t(moveAttach?.kind === "through"
            ? "Déplacement refusé : limite de profondeur atteinte."
            : "Déplacement refusé : restez sur la face de fixation.")}</span>
        </Html>}
      </>}
      {guide?.holePlane && tool === "pick" && <HolePlanePreview plane={guide.holePlane} presentation={presentation} onRay={holeRay} />}
      {markerPoints.map((p, i) => (
        <mesh key={"marker" + i} position={p}>
          <sphereGeometry args={[1.8, 12, 12]} />
          <meshBasicMaterial color="#ae5b31" />
        </mesh>
      ))}
      {reading && (
        <Line points={reading.points} color="#ae5b31" lineWidth={2} />
      )}
      {ghost && <GhostMagnet ghost={ghost} />}
      {guide?.axis && (
        <Line
          points={[
            guide.axis.origin.map((v, i) => v - guide.axis!.dir[i]! * guide.axis!.length) as Vec3,
            guide.axis.origin.map((v, i) => v + guide.axis!.dir[i]! * guide.axis!.length) as Vec3,
          ]}
          color="#d9480f"
          lineWidth={3}
          dashed
          dashSize={4}
          gapSize={2}
        />
      )}
      {guide?.axis && (
        <mesh
          position={guide.axis.origin.map((v, i) => v + guide.axis!.dir[i]! * guide.axis!.length) as Vec3}
        >
          <sphereGeometry args={[2.2, 12, 12]} />
          <meshBasicMaterial color="#d9480f" />
        </mesh>
      )}
      {(guide?.points ?? []).map((p, i) => (
        <Html key={i} position={p} center zIndexRange={[20, 10]} style={{ pointerEvents: "none" }}>
          <span className="mw-picked-point" data-testid="guide-picked-point"
            aria-label={msg("Point {0} sélectionné", [String(i + 1)])}>{i + 1}</span>
        </Html>
      ))}
      {(guide?.attachMarks ?? []).map((p, i) => (
        <mesh key={i + ":" + p.join(",")} position={p}>
          <sphereGeometry args={[1.4, 10, 10]} />
          <meshBasicMaterial color="#159776" />
        </mesh>
      ))}
      {routing && routing.points.length > 0 && <CableOverlay routing={routing} />}
    </>
  );
}
export default function MachineScene({
  asset,
  config,
  sample,
  view,
  focus,
  resetEpoch,
  tool,
  transformMode,
  showMachine,
  showSpace,
  xray,
  showNames = true,
  showMagnetName = true,
  reduced,
  onChange,
  onMarkers,
  onPlaced,
  onContextLost,
  onReady,
  routing,
  ghost,
  guide,
  pedagogicalLayer, hideElectrical = false, showIllustrativeContacts=false,
}: {
  pedagogicalLayer?: ReactNode;
  hideElectrical?: boolean;
  showIllustrativeContacts?: boolean;
  guide?: GuideOverlay | undefined;
  asset: MachineAsset;
  config: WorkshopConfig;
  sample: CycleSample;
  view: "3d" | "top";
  focus: MachineFocus;
  resetEpoch: number;
  tool: MachineTool;
  transformMode: "translate" | "rotate";
  showMachine: boolean;
  showSpace: boolean;
  xray: boolean;
  /** Affichage du nom du capteur : option d'affichage seule, jamais la géométrie. */
  showNames?: boolean;
  showMagnetName?: boolean;
  reduced: boolean;
  onChange: (patch: Partial<MachineAssembly>) => void;
  onMarkers: (markers: Marker[]) => void;
  onPlaced: () => void;
  onContextLost: () => void;
  onReady?: () => void;
  /** Absent = comportement d'origine, aucun tracé de câble. */
  routing?: CableRouting | undefined;
  /** Prévisualisation seule : jamais enregistrée dans le montage. */
  ghost?: GhostPose | null | undefined;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<[number, number] | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [transparentParts, setTransparentParts] = useState<Set<string>>(new Set());
  const [menu, setMenu] = useState<{x: number; y: number; path: string; name: string} | null>(null);
  useEffect(() => { setTransparentParts(new Set()); setMenu(null); }, [asset]);
  useEffect(() => {
    if (!menu) return;
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const close = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(null); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menu]);
  const closeMenu = () => { setMenu(null); viewport.current?.focus({preventScroll: true}); };
  const onPartMenu = (event: ThreeEvent<MouseEvent>, path: string, name: string) => {
    event.stopPropagation(); event.nativeEvent.preventDefault();
    if (pointerStart.current && Math.hypot(event.clientX - pointerStart.current[0], event.clientY - pointerStart.current[1]) > 4) return;
    const bounds = viewport.current?.getBoundingClientRect(); if (!bounds) return;
    setMenu({path, name, x: Math.max(0, Math.min(event.clientX - bounds.left, bounds.width - 280)), y: Math.max(0, Math.min(event.clientY - bounds.top, bounds.height - 180))});
  };
  const m = config.machine;
  const presentation = useMemo(() => modelPresentation(m?.modelOrientation, asset.center),
    [m?.modelOrientation, asset.center]);
  if (!m) return null;
  const extent = Math.max(...asset.size),
    sensor = sensorById(config.sensorId);
  const frame = machineFrame(asset, m, focus, cycleU(m, sample.t), [...sensor.body], magnetSize(config));
  return (
    <div className="mw-machine-viewport" ref={viewport} tabIndex={-1} onPointerDownCapture={e => {pointerStart.current = [e.clientX, e.clientY];}}>
    <Canvas
      camera={{ position: [440, 360, 530], near: 0.1, far: 100000, fov: 43 }}
      style={{ isolation: "isolate" }}
      dpr={[1, 1.5]}
      onCreated={({ gl }) => {
        gl.setClearColor("#e2edf8");
      }}
    >
      <ContextGuard onLost={onContextLost} />
      <ambientLight intensity={2} />
      <directionalLight position={[300, 600, 500]} intensity={2.2} />
      <directionalLight position={[-200, 250, -300]} intensity={1} />
      <Grid
        position={modelFloor(asset, presentation)}
        args={[extent * 5, extent * 5]}
        cellSize={10}
        sectionSize={50}
        cellColor="#9db6cc"
        sectionColor="#6d90ad"
        fadeDistance={extent * 5}
      />
      <group matrix={presentation.matrix} matrixAutoUpdate={false} onUpdate={updatePresentationWorld} name="model-presentation">
      <Assembly
        transparentParts={transparentParts} onPartMenu={onPartMenu}
        asset={asset}
        config={config}
        sample={sample}
        tool={tool}
        transformMode={transformMode}
        showMachine={showMachine}
        showSpace={showSpace}
        xray={xray}
        showNames={showNames}
        showMagnetName={showMagnetName}
        reduced={reduced}
        onChange={onChange}
        onMarkers={onMarkers}
        onPlaced={onPlaced}
        routing={routing}
        ghost={ghost}
        guide={guide}
        pedagogicalLayer={pedagogicalLayer}
        presentation={presentation}
        hideElectrical={hideElectrical}
        showIllustrativeContacts={showIllustrativeContacts}
      />
      {pedagogicalLayer}
      </group>

      <OrbitControls
        makeDefault
        enableRotate={view === "3d"}
        minDistance={8}
        maxDistance={Math.max(500, extent * 8)}
      />
      <MachineCamera
        target={frame.target}
        radius={frame.radius}
        view={view}
        command={[m.assetKey, m.unitScale, config.sensorId, focus, view, resetEpoch, ...(m.modelOrientation ?? [0, 0, 0])].join(":")}
      />
      <SceneReady key={`${resetEpoch}:${m.assetKey}`} onReady={onReady} />
    </Canvas>
    {menu && <div ref={menuRef} className="mw-part-menu panel-block" role="menu" aria-label={t("Affichage de la pièce")}
      style={{left: menu.x, top: menu.y}} onContextMenu={e => e.preventDefault()}
      onKeyDown={e => {
        if(e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); closeMenu(); }
        if(e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault(); const items=[...e.currentTarget.querySelectorAll<HTMLButtonElement>('button')];
          const i=items.indexOf(document.activeElement as HTMLButtonElement);
          items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
        }
      }}>
      <span className="t-caption">{menu.name}</span>
      <button className="mw-button mw-secondary" role="menuitem" onClick={() => {
        setTransparentParts(previous => { const next = new Set(previous); if(next.has(menu.path)) next.delete(menu.path); else next.add(menu.path); return next; }); closeMenu();
      }}>{t(transparentParts.has(menu.path) ? "Rétablir l’opacité" : "Rendre transparent")}</button>
      {transparentParts.size > 0 && <button className="mw-button mw-secondary" role="menuitem" onClick={() => {setTransparentParts(new Set()); closeMenu();}}>{t("Rétablir toutes les pièces")}</button>}
    </div>}
    </div>
  );
}
