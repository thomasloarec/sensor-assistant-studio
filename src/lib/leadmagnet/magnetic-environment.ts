import { z } from "zod";

/** Customer observations only. Never applied as a correction to the field model. */
export const MAGNETIC_SOURCES = {
  motor: "Moteur électrique",
  pump: "Pompe",
  coil: "Bobine, électroaimant ou transformateur",
  magnet: "Autre aimant",
  steel: "Matériau ferromagnétique (acier, porte de réfrigérateur…)",
  other: "Autre source ou matériau",
} as const;
export type MagneticSourceKind = keyof typeof MAGNETIC_SOURCES;
export const magneticEnvironmentSchema = z.object({
  present: z.boolean(),
  sources: z.array(z.object({
    kind: z.enum(["motor", "pump", "coil", "magnet", "steel", "other"]),
    distanceMm: z.number().finite().min(0).nullable(),
    description: z.string().max(1000),
  })).max(30),
});
export type MagneticEnvironment = z.infer<typeof magneticEnvironmentSchema>;
export const MAGNETIC_REVIEW_NOTE = "Ces éléments peuvent modifier la détection. Leur effet n’est pas calculé dans l’atelier 3D ; Standex devra vérifier le montage réel.";
export function magneticEnvironmentLines(environment: MagneticEnvironment | null | undefined, tr = (s: string) => s): string[] {
  if (!environment?.present) return [];
  return [
    tr("Sources magnétiques ou matériaux proches signalés"),
    ...environment.sources.map(source => `${tr(MAGNETIC_SOURCES[source.kind])}${source.description.trim() ? ` — ${source.description.trim()}` : ""} · ${tr("Distance minimale au capteur")} : ${source.distanceMm === null ? tr("À préciser") : `${source.distanceMm} mm`}`),
    ...(environment.sources.length ? [] : [tr("Sources et distances à préciser avec Standex.")]),
    tr(MAGNETIC_REVIEW_NOTE),
  ];
}
