import {
  documentedRelativeRotation,
  locatedProfile,
  profileFor,
  simulatedContactForm,
  thresholdsFor,
} from "./profiles";
import type { MountingProfile } from "./profiles";
import type { GuidedMounting } from "./contract";
import { withComputed } from "./simulate";
import { centreOffsetMm } from "./simulate";
import { add, bodiesCollide, composeRotations, rotateVec, scale, toWorldPoint } from "./geometry";
import type { Pose, Vec3 } from "./geometry";

export interface MountingSuggestion {
  profileId: string;
  approachId: string;
  sensitivityClass: string;
  /** Pose suggérée de l'aimant dans le repère capteur. */
  relative: Pose;
  /** Entrefer de surface à la pose suggérée, en mm (valeur publiée). */
  gapMm: number;
  startGapMm: number;
  endGapMm: number;
  offsetsMm: Vec3;
  rotationDeg: Vec3;
  axis: Vec3;
  /** Normale de la face active de l'aimant, dans le repère capteur. En approche
   * frontale elle pointe vers le capteur (-X) : les deux faces se font face. */
  magnetNormal: Vec3;
  referencePlane: "XZ" | "YZ";
  /** Le gabarit reste schématique : aucun datum caractérisé. */
  schematic: true;
  sourceRef: string;
}
export type SuggestionResult =
  | { ok: true; suggestion: MountingSuggestion }
  | { ok: false; reason: string };

/** Pose suggérée : sur l'axe documenté, axes parallèles, entre les deux distances publiées. */
export function suggestPose(
  m: GuidedMounting,
  profiles?: MountingProfile[],
): SuggestionResult {
  const found = profileFor(m.couple.sensorId, m.couple.magnetId, m.couple.approachId, profiles);
  if (!found) return { ok: false, reason: "NO_PROFILE" };
  // Distances documentées sans trajectoire : aucune pose ne peut être proposée.
  const profile = locatedProfile(found);
  if (!profile) return { ok: false, reason: "APPROACH_NOT_LOCATED" };
  // Contact 1B / 1C : la ligne reste documentaire, aucune pose de fermeture
  // normalement ouverte n'est proposée.
  if ((m.couple.contactForm && m.couple.contactForm !== "A") || !simulatedContactForm(profile, m.couple.sensitivityClass))
    return { ok: false, reason: "CONTACT_FORM_NOT_SIMULATED" };
  const pair = thresholdsFor(profile, m.couple.sensitivityClass);
  if (!pair) return { ok: false, reason: "CLASS_NOT_PUBLISHED" };
  // Orientation documentée de l'approche : faces en vis-à-vis en frontal.
  const rotationDeg = documentedRelativeRotation(profile.approachId);
  const aligned: Pose = { positionMm: [0, 0, 0], rotationDeg };
  const offset = centreOffsetMm({ ...m, relative: aligned }, profile);
  const relative: Pose = {
    positionMm: scale(profile.axis, pair[0] + offset),
    rotationDeg: [...rotationDeg] as Vec3,
  };
  if (bodiesCollide(m.couple.sensorId, m.couple.magnetId, relative))
    return { ok: false, reason: "COLLISION" };
  return {
    ok: true,
    suggestion: {
      profileId: profile.id,
      approachId: profile.approachId,
      sensitivityClass: m.couple.sensitivityClass,
      relative,
      gapMm: pair[0],
      startGapMm: pair[1],
      endGapMm: pair[0],
      offsetsMm: [...relative.positionMm] as Vec3,
      rotationDeg: [...rotationDeg] as Vec3,
      axis: profile.axis,
      magnetNormal: rotateVec(profile.axis, rotationDeg),
      referencePlane: profile.referencePlane,
      schematic: true,
      sourceRef: profile.provenance.sourceRef,
    },
  };
}
/**
 * Prévisualisation : seule la pose de l'aimant change. La course, le besoin,
 * le mouvement et l'environnement déclarés sont conservés tels quels ; rien
 * n'est enregistré tant que l'appelant garde l'original.
 */
export function previewSuggestion(
  m: GuidedMounting,
  suggestion: MountingSuggestion,
  profiles?: MountingProfile[],
): GuidedMounting {
  return withComputed(
    {
      ...m,
      profileId: suggestion.profileId,
      relative: {
        positionMm: [...suggestion.relative.positionMm] as Vec3,
        rotationDeg: [...suggestion.relative.rotationDeg] as Vec3,
      },
    },
    profiles,
  );
}
/**
 * Exploration de référence, action SÉPARÉE et explicite : elle propose la course
 * du gabarit publié. Elle n'est jamais mélangée à l'application d'une pose et ne
 * s'applique que si l'utilisateur la demande, en connaissance de cause.
 */
export function referenceTravelExploration(
  m: GuidedMounting,
  suggestion: MountingSuggestion,
  profiles?: MountingProfile[],
): GuidedMounting {
  return withComputed(
    { ...m, travel: { startGapMm: suggestion.startGapMm, endGapMm: suggestion.endGapMm } },
    profiles,
  );
}
/** Applique la suggestion : l'ancrage du capteur, les attaches et le besoin sont conservés.
 * Une suggestion qui traverse la matière est refusée, jamais appliquée. */
export function applySuggestion(
  m: GuidedMounting,
  suggestion: MountingSuggestion,
  profiles?: MountingProfile[],
): { ok: true; mounting: GuidedMounting } | { ok: false; reason: string } {
  if (bodiesCollide(m.couple.sensorId, m.couple.magnetId, suggestion.relative))
    return { ok: false, reason: "COLLISION" };
  return { ok: true, mounting: previewSuggestion(m, suggestion, profiles) };
}
/** Déplace ou oriente TOUT le couple : la pose relative est inchangée par construction. */
export function moveCouple(
  m: GuidedMounting,
  move: { translationMm?: Vec3; rotationDeg?: Vec3 },
): GuidedMounting {
  const translation = move.translationMm ?? [0, 0, 0];
  const rotation = move.rotationDeg ?? [0, 0, 0];
  return {
    ...m,
    anchor: {
      positionMm: add(m.anchor.positionMm, translation),
      // Composition réelle des rotations : une addition d'angles serait fausse sur trois axes.
      rotationDeg: composeRotations(rotation, m.anchor.rotationDeg),
    },
    // `relative` volontairement inchangé : la pose relative est l'invariant du couple.
    computed: m.computed,
  };
}
/** Position monde (ou repère du modèle importé) de l'aimant à une pose relative donnée. */
export const magnetWorldPosition = (m: GuidedMounting, relative: Pose): Vec3 =>
  toWorldPoint(m.anchor, relative.positionMm);
