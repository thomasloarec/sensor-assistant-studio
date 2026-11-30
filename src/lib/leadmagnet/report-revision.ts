import type { DesignDossier } from "./dossier";

/** Export the current working copy with the revision of its authenticated source.
 * An older reopened snapshot is not the latest server revision. A local import
 * supplies no server authority. Never mutate the dossier used for consent hashes. */
export function dossierForReport(dossier: DesignDossier, context: {
  serverDossierId: string | null;
  serverRevision: number;
  reopenedRevision?: number | undefined;
  sentRevision?: number | undefined;
}): DesignDossier {
  const revision = context.sentRevision ?? context.reopenedRevision ?? context.serverRevision;
  return context.serverDossierId && Number.isSafeInteger(revision) && revision > 0
    ? { ...dossier, revision }
    : dossier;
}
