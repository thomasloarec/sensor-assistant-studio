import { z } from "zod";
import type { LevelContext } from "./configuration";
import { formatCm } from "./dimensions";

/** Explicit edits only. Automatic fitting and illustrative defaults are not requirements. */
export const levelAdjustmentsSchema = z.object({
  mode: z.enum(["points", "continuous"]).optional(),
  count: z.number().int().min(1).max(12).optional(),
  orientation: z.enum(["vertical", "horizontal"]).optional(),
  mounting: z.enum(["top", "support", "bottom"]).optional(),
  tankHeightMm: z.number().finite().positive().optional(),
  reachMm: z.number().finite().positive().optional(),
  closedWhen: z.enum(["low", "high"]).optional(),
  travelPreference: z.enum(["short", "long"]).optional(),
  floatTravelMm: z.number().finite().positive().optional(),
  pointsPerFloat: z.union([z.literal(1), z.literal(2)]).optional(),
  connection: z.enum(["standard", "DK", "DL", "GZ"]).optional(),
  pointHeights: z.record(z.string().regex(/^(?:[0-9]|1[01])$/), z.number().finite().nonnegative()).optional(),
});
export type LevelAdjustments = z.infer<typeof levelAdjustmentsSchema>;

export function customRequestFacts(context: LevelContext, edits: LevelAdjustments, tr: (text: string) => string): [string, string][] {
  const unknown = tr("À définir");
  const cm = (value: number | string | undefined) => value !== undefined && String(value).trim() && Number.isFinite(Number(value)) ? formatCm(Number(value)) + " cm" : unknown;
  const goal = edits.mode === "continuous" ? "continuous" : edits.mode === "points" && context.detectionGoal === "continuous" ? "unknown" : context.detectionGoal;
  const count = edits.count ?? (goal === "multiple" ? context.detectionCount ?? 2 : goal === "high" || goal === "low" ? 1 : undefined);
  const points = Array.from({length: count ?? Math.max(0,...Object.keys(edits.pointHeights??{}).map(Number)) + 1}, (_, i) =>
    cm(edits.pointHeights?.[String(i)] ?? (goal === "multiple" ? context.detectionHeights?.[i] : i === 0 ? context.detectionHeight : undefined)));
  return [
    [tr("Détection"), tr(goal === "continuous" ? "En continu" : (count??0)>1 ? "Par points" : (edits.closedWhen??goal) === "low" ? "Niveau bas" : (edits.closedWhen??goal) === "high" ? "Niveau haut" : goal === "multiple" || edits.mode === "points" || count ? "Par points" : "À définir")],
    ...(goal !== "continuous" ? [[tr("Points de détection souhaités"), count === undefined ? unknown : String(count)], [tr("Niveaux demandés"), points.join(" ; ")]] as [string,string][] : []),
    [tr("Hauteur utile de la cuve"), cm(edits.tankHeightMm ?? context.tankHeight)],
    [tr("Accès de montage"), tr(context.mountingAccess === "top" ? "Ouverture imposée en haut" : context.mountingAccess === "side" ? "Montage latéral" : context.mountingAccess === "bottom" ? "Insertion par le fond" : context.mountingAccess === "free" ? "Fixation libre" : "À définir")],
    ...(edits.orientation ? [[tr("Orientation"), tr(edits.orientation === "horizontal" ? "Horizontale" : "Verticale")]] as [string,string][] : []),
    ...(edits.mounting ? [[tr("Fixation dans la cuve"), tr(edits.mounting === "top" ? "Ouverture imposée en haut" : edits.mounting === "bottom" ? "Insertion par le fond" : "Capteur droit, hauteur de fixation libre")]] as [string,string][] : []),
    ...(edits.reachMm !== undefined ? [[tr("Longueur souhaitée sous fixation"), cm(edits.reachMm)]] as [string,string][] : []),
    ...(edits.connection ? [[tr("Finition de montage"), edits.connection === "standard" ? tr("Standard") : edits.connection]] as [string,string][] : []),
    ...(edits.travelPreference ? [[tr("Le liquide peut-il faire des vaguelettes ?"), tr(edits.travelPreference === "long" ? "Oui, de petits mouvements sont à ignorer" : "Non, le niveau reste plutôt stable")]] as [string,string][] : []),
    ...(edits.floatTravelMm !== undefined ? [[tr("Course du flotteur entre les butées"), cm(edits.floatTravelMm)]] as [string,string][] : []),
    ...(edits.pointsPerFloat ? [[tr("Répartition sur les flotteurs"), tr(edits.pointsPerFloat === 1 ? "1 point par flotteur" : "Jusqu’à 2 points par flotteur")]] as [string,string][] : []),
  ];
}
