import type { CataloguePlacementEvidence } from "./catalogue-pedagogical";
import { catalogueThresholds as classThresholds } from "./catalogue-response";

/** One illustrative specimen at the most sensitive documented class bound.
 * The yellow band is class dispersion, never an invented hysteresis band.
 * No hidden historical contact, forced closure or probability is used.
 * Null means no simulation; the circuit remains present but disabled.
 */
export function illustrativeContact(
  e: CataloguePlacementEvidence,
  className: string,
): "open" | "closed" | null {
  const th = classThresholds(className);
  if (!th || e.state === "unavailable") return null;
  const threshold = th.low ?? th.high;
  if (e.nominal?.ok) return e.nominal.response >= threshold ? "closed" : "open";
  // A proven upper bound can only establish rest, never actuation.
  return e.nominalUpperBoundMt !== undefined && e.nominalUpperBoundMt < threshold ? "open" : null;
}
