import { type ContactForm, customContactPads, sensorForms, wireLanes } from "@/lib/standex/contact-forms";
import { mk06Pins } from "@/lib/standex/mk06";
import { changeoverBlades } from "@/lib/standex/changeover-contacts";
import { insertionParts } from '@/lib/standex/insertion-profile';
import { cableConstruction } from "@/lib/leadmagnet/product-presentation";
import type { SensorModel } from "@/lib/standex/sensor-catalog";
import {
  bladeLength,
  smdTabs,
  bladeOffsetX,
  bladeOffsetZ,
  electricalDetailsAllowed,
  customLayout,
} from "@/lib/standex/sensor-catalog";
import type { Contact } from "@/lib/standex/magnetic-workshop";

/** Plan projection in real body mm, reused by catalogue and flat scene. */
export function SensorPlan({
  model,
  form = sensorForms(model.id)[0] ?? "A",
  contact = form === "B" ? "closed" : "open",
  xray = true,
  showCable = true,
  front = false,
}: {
  model: SensorModel;
  form?: ContactForm;
  contact?: Contact;
  xray?: boolean;
  showCable?: boolean;
  front?: boolean;
}) {
  const [l, height, width] = model.body,
    w = front ? height : width,
    length = bladeLength(model),
    z = bladeOffsetZ(model);
  const closed = contact === "closed",
    color = closed ? "#009d78" : contact === "unknown" ? "#b78035" : "#79909e";
  const cableSide = model.cableSide ?? -1;
  const electrical = electricalDetailsAllowed(model);
  const revealContacts = electrical && xray;
  const changeoverPath = (width: number) => changeoverBlades(length,Math.max(.17,width*.1),contact).map(points=>points.map((p,i)=>`${i?"L":"M"}${p[0]} ${p[2]}`).join(" ")).join(" ");
  const custom = customLayout(model);
  if (custom) {
    const { reedLength: rl, reedDiameter: rd, notchDepth: nd, notchWidth: nw } = custom;
    return <g data-body="custom-pcb">
      <path d={`M${-l/2+w/4} ${-w/2} H${l/2} V${-nw/2} H${l/2-nd} V${nw/2} H${l/2} V${w/2} H${-l/2+w/4} L${-l/2} ${w/4} V${-w/4} Z`} fill={model.color}/>
      {customContactPads(form).map(({side,offset,pin}) => (
        <path key={offset} d={`M${-l/2+w/4} ${offset} H${side*(rl/2+rd*.9)} L${side*(rl/2+rd*.5)} ${pin} H${side*rl/2}`} fill="none" stroke="var(--chart-5)" strokeWidth="0.6"/>
      ))}
      {[-1,1].map(sign=><circle key={sign} cx={-l/2+w/3} cy={sign*w*.3} r={custom.tabRadius} fill="var(--standex-blue-10)"/>)}
      <rect x={-rl/2} y={-rd/2} width={rl} height={rd} rx="0.4" fill="var(--standex-deep)" fillOpacity={revealContacts ? .25 : 1}/>
      {revealContacts && <path d={form === "C" ? changeoverPath(rd) : `M${-length/2} ${closed?0:-rd*.12} H${length*.03} M${length/2} ${closed?0:rd*.12} H${-length*.03}`} fill="none" stroke={color} strokeWidth="0.35"/>}
    </g>;
  }
  if (model.shape === "glass")
    return (
      <g>
        {electrical && (
          <path
            d={`M${-l / 2 - 8} 0 H${-l / 2 + 1} M${l / 2 - 1} 0 H${l / 2 + 8}`}
            stroke="#8b999e"
            strokeWidth="0.35"
          />
        )}
        <rect
          x={-l / 2}
          y={-w / 2}
          width={l}
          height={w}
          rx={w / 2}
          fill="#d4e7e0"
          fillOpacity="0.6"
          stroke="#72998b"
          strokeWidth="0.15"
        />
        {electrical && (
          <>
            <path
              d={`M${-l / 2} 0 L1 ${closed ? 0 : -0.22} M${l / 2} 0 L-1 ${closed ? 0 : 0.22}`}
              stroke={color}
              strokeWidth="0.3"
            />
            {[-1, 1].map((sign) => (
              <ellipse
                key={sign}
                cx={sign * (l / 2 - 0.45)}
                cy="0"
                rx="0.5"
                ry={w * 0.4}
                fill="#81a596"
              />
            ))}
          </>
        )}
      </g>
    );
  return (
    <g>
      {electrical && model.shape === "smd" ? (
        model.productFamily === "MK06" ? (
          front && mk06Pins(model, form).map(pin => (
            <rect key={pin.name} data-pin={pin.name} x={pin.x - pin.diameter / 2}
              y={w / 2} width={pin.diameter} height={pin.length} fill="var(--standex-blue)" />
          ))
        ) : smdTabs(model).map(({side, z, width}, i) => (
          <rect
            key={i}
            x={side < 0 ? -(model.terminalSpan ?? l) / 2 : l / 2 - 0.4}
            y={z - width / 2}
            width={Math.max(0.65, ((model.terminalSpan ?? l) - l) / 2 + 0.4)}
            height={width}
            rx={0.08}
            fill="#aab5be"
          />
        ))
      ) : electrical && showCable && cableConstruction(model) !== "none" ? (
        <g transform={`translate(${cableSide * l / 2}, ${z}) scale(${cableSide},1)`} fill="none">
          {cableConstruction(model) !== "wires" ? <path d="M0 0 H2 Q3 -1.2 4 0 T6 0 H7" stroke={model.jacketColor ?? "#60727d"} strokeWidth="1.6" /> : null}
          {wireLanes(form).map(sign => <g key={sign}>
            <path d={cableConstruction(model) === "wires" ? `M0 ${sign * 0.5} H2 Q3 ${sign * 0.5 - 1.2} 4 ${sign * 0.5} T6 ${sign * 0.5} H9` : `M7 ${sign * 0.35} L9 ${sign * 0.7}`} stroke={(sign !== 0 ? model.wireColors?.[sign === -1 ? 0 : 1] : null) ?? model.wireColor ?? "#60727d"} strokeWidth="0.5" />
            <path d={`M9 ${sign * (cableConstruction(model) === "wires" ? 0.5 : 0.7)} h2`} stroke="#a7b5bd" strokeWidth="0.3" />
          </g>)}
        </g>
      ) : null}
      {model.insertionMount ? insertionParts(model).map(p=><rect key={p.name} x={p.center-p.length/2} y={-(p.hexWidth ?? p.diameter)/2} width={p.length} height={p.hexWidth ?? p.diameter} fill={p.metal ? 'var(--muted-foreground)' : model.color} fillOpacity={revealContacts ? .28 : 1}/>) : <>
      <rect
        x={-l / 2}
        y={-w / 2}
        width={l}
        height={w}
        rx={
          model.shape === "cylinder" || model.shape === "pressfit" ? 0.4 : Math.min(0.5, w * 0.12)
        }
        fill={model.color}
        fillOpacity={revealContacts ? 0.28 : 1}
        stroke={model.color}
        strokeWidth={0.28}
      />
      </>}
      {model.section === "one_flat" ? (
        <line
          data-profile="one_flat"
          x1={-l / 2 + 0.3}
          x2={l / 2 - 0.3}
          y1={w / 2 - 0.35}
          y2={w / 2 - 0.35}
          stroke="#a7b5bd"
          strokeWidth={0.18}
          strokeDasharray="0.6 0.4"
        />
      ) : null}
      {/* Repère de polarité d'un AIMANT : deux demi-teintes N/S posées sur
          l'enveloppe réellement documentée. C'est un repère de lecture, jamais
          l'axe magnétique actif, qui n'est pas déduit ici. Sans lui, un boîtier
          d'aimant et son capteur d'origine ont la même silhouette. */}
      {model.magnet &&
        [-1, 1].map((sign) => (
          <rect
            key={sign}
            className={sign < 0 ? "magnet-pole-north" : "magnet-pole-south"}
            x={sign < 0 ? -l / 2 : 0}
            y={-w / 2}
            width={l / 2}
            height={w}
            rx={Math.min(0.5, w * 0.12)}
            fillOpacity={0.85}
          />
        ))}
      {model.shape === "flange" && (
        <path
          d={`M${-l / 2} ${-w / 2 + (model.raisedDepth ?? w)} H${l / 2}`}
          stroke={model.color}
          strokeWidth={0.3}
        />
      )}
      {model.holes?.map(([x, z, hl, hw], i) => (
        <rect
          key={i}
          x={x - hl / 2}
          y={z - hw / 2}
          width={hl}
          height={hw}
          rx={Math.min(hl, hw) / 2}
          fill="#f2f6f8"
          stroke={model.color}
          strokeWidth={0.22}
        />
      ))}
      {model.shape === "threaded" && (
        <>
          {Array.from({ length: Math.floor(l / 1.5) }, (_, i) => (
            <path
              key={i}
              d={`M${-l / 2 + i * 1.5} ${-w / 2} l.6 ${w}`}
              stroke={model.color}
              strokeOpacity={0.5}
              strokeWidth={0.3}
            />
          ))}
          {[-0.24, 0.24].map((x) => (
            <rect
              key={x}
              x={l * x - 1.2}
              y={-(model.nutWidth ?? w) / 2}
              width={2.4}
              height={model.nutWidth ?? w}
              fill={model.color}
              fillOpacity={0.6}
            />
          ))}
        </>
      )}
      {model.shape === "pressfit" && (
        <rect
          x={l / 2 - 0.8}
          y={-(model.collarDiameter ?? w) / 2}
          width={0.8}
          height={model.collarDiameter ?? w}
          rx={0.15}
          fill={model.color}
          fillOpacity={0.6}
        />
      )}
      {revealContacts && (
        <g transform={`translate(${bladeOffsetX(model)} ${z})`}>
          <path
            d={form==="C" ? changeoverPath(w) : `M${-length / 2} ${closed ? 0 : -w * 0.12} L${length * 0.03} ${closed ? 0 : -w * 0.12} M${length / 2} ${closed ? 0 : w * 0.12} L${-length * 0.03} ${closed ? 0 : w * 0.12}`}
            stroke={color}
            strokeWidth={Math.max(0.12, Math.min(0.8, w * 0.12))}
            strokeLinecap="round"
          />
          {form !== "C" && <circle r={Math.max(0.12, w * 0.1)} fill={color} />}
        </g>
      )}
    </g>
  );
}
