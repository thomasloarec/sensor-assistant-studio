import type { DesignDossier } from "../leadmagnet/dossier";

/** The journey edits technical answers only. The review owns identity, business,
 * consent and server context throughout navigation and subsequent submissions. */
export function mergeLevelEdits(current: DesignDossier, edited: DesignDossier): DesignDossier {
  if (current.id !== edited.id || !current.levelStudy || !edited.levelStudy) return current;
  return {
    ...current,
    levelStudy: edited.levelStudy,
    selectedSensorId: edited.selectedSensorId,
    requirements: edited.requirements,
    mounting: edited.mounting,
    cabling: edited.cabling,
    termination: edited.termination,
    delegatedDecisions: edited.delegatedDecisions ?? [],
    freeConstraints: edited.freeConstraints,
    openQuestions: edited.openQuestions,
    updatedAt: new Date().toISOString(),
  };
}
