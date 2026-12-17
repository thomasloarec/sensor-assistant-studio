import { t } from "@/lib/i18n/core";
import type { Contact } from "@/lib/standex/magnetic-workshop";

/** A readout of the simulation's contact, never a second electrical model. */
export default function ContactCircuit({
  contact,
  unavailable = false,
  formC = false,
  detection = null,
}: {
  contact: Contact;
  unavailable?: boolean;
  formC?: boolean;
  detection?: string | null;
}) {
  const magneticState = unavailable || contact === "unknown" ? null : detection;
  if (formC) {
    return (
      <ChangeoverCircuit contact={contact} unavailable={unavailable} magneticState={magneticState} />
    );
  }
  const closed = !unavailable && contact === "closed";
  const unknown = contact === "unknown" || unavailable;
  const label = t(
    unavailable
      ? "Simulation indisponible à cette position"
      : unknown
        ? "Circuit indéterminé : lampe grisée"
        : closed
          ? "Circuit illustré fermé : lampe allumée"
          : "Circuit illustré ouvert : lampe éteinte",
  );

  return (
    <div
      className="mw-contact-circuit"
      data-contact={unavailable ? "unavailable" : contact}
      role="img"
      aria-label={magneticState ? `${magneticState} · ${label}` : label}
    >
      <svg viewBox="0 0 208 86" aria-hidden="true">
        {/* The source, reed and lamp are in series, with gaps at each symbol. */}
        <path className="mw-mini-wire" d="M24 44 V20 H78 M130 20 H178 V35 M178 61 V74 H24 V48" />
        <g className="mw-mini-source">
          <path d="M14 44 H34" />
          <path className="mw-cell-negative" d="M18 48 H30" />
        </g>
        <rect className="mw-mini-capsule" x="71" y="8" width="66" height="25" rx="12" />
        {!unknown && <path className="mw-mini-switch" d="M78 20 H114" />}
        <path className="mw-mini-wire" d="M115 20 H130" />
        <circle className="mw-mini-terminal" cx="78" cy="20" r="2.5" />
        <circle className="mw-mini-terminal" cx="114" cy="20" r="2.5" />
        {closed && <path className="mw-mini-current" d="M24 44 V20 H178 V74 H24 V48" />}
        <circle className="mw-mini-bulb" cx="178" cy="48" r="13" />
        <path className="mw-mini-filament" d="M172 42 L184 54 M184 42 L172 54" />
        {closed && (
          <path
            className="mw-mini-rays"
            d="M178 28 V25 M198 48 H201 M194 32 L197 29 M194 64 L197 67 M158 48 H155"
          />
        )}
        {unknown && !unavailable ? (
          <text x="104" y="25" textAnchor="middle">
            ?
          </text>
        ) : null}
        <text x="104" y="57" textAnchor="middle">
          {t("Reed")}
        </text>
      </svg>
      {magneticState && <span className="t-caption block">{magneticState}</span>}
      <span className="t-caption">
        {t(
          unavailable
            ? "Simulation indisponible à cette position"
            : unknown
              ? "État indéterminé"
              : closed
                ? "Contact fermé"
                : "Contact ouvert",
        )}
      </span>
    </div>
  );
}

/** COM connects to NC at rest and to NO on actuation, just like the three blades.
 * Unknown/unavailable positions energize neither branch. No second threshold. */
function ChangeoverCircuit({
  contact,
  unavailable,
  magneticState,
}: {
  contact: Contact;
  unavailable: boolean;
  magneticState: string | null;
}) {
  const active = unavailable || contact === "unknown" ? null : contact === "closed" ? "NO" : "NC";
  const label = t(
    unavailable
      ? "Simulation indisponible à cette position"
      : active === "NC"
        ? "SPDT · COM–NC actif"
        : active === "NO"
          ? "SPDT · COM–NO actif"
          : "État indéterminé",
  );
  return (
    <div
      className="mw-contact-circuit mw-changeover-circuit"
      data-contact={unavailable ? "unavailable" : contact}
      data-active-circuit={active ?? "none"}
      role="img"
      aria-label={magneticState ? `${magneticState} · ${label}` : label}
    >
      <svg viewBox="0 0 208 116" aria-hidden="true">
        <path className="mw-mini-wire" d="M20 61 V40 H66 M20 65 V104 H182" />
        <g className="mw-mini-source">
          <path d="M10 61 H30" />
          <path className="mw-cell-negative" d="M14 65 H26" />
        </g>
        <rect className="mw-mini-capsule" x="59" y="10" width="60" height="61" rx="12" />
        {(["NC", "NO"] as const).map((branch) => {
          const x = branch === "NC" ? 182 : 142,
            y = branch === "NC" ? 24 : 56;
          return (
            <g key={branch} data-branch={branch} data-active={active === branch}>
              <path className="mw-mini-wire" d={`M108 ${y} H${x} V69 M${x} 95 V104`} />
              <circle className="mw-mini-terminal" cx="108" cy={y} r="2.5" />
              <circle className="mw-mini-bulb" cx={x} cy="82" r="13" />
              <path
                className="mw-mini-filament"
                d={`M${x - 6} 76 L${x + 6} 88 M${x + 6} 76 L${x - 6} 88`}
              />
              <text x={x} y={y - 6} textAnchor="middle">
                {branch}
              </text>
            </g>
          );
        })}
        <path
          className="mw-changeover-blade"
          d={`M66 40 L108 ${active === "NC" ? 24 : active === "NO" ? 56 : 40}`}
        />
        <circle className="mw-mini-terminal" cx="66" cy="40" r="2.5" />
        <text x="53" y="33" textAnchor="middle">
          COM
        </text>
      </svg>
      {magneticState && <span className="t-caption block">{magneticState}</span>}
      <span className="t-caption">{label}</span>
    </div>
  );
}
