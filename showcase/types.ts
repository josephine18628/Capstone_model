
export interface Idea {
  id: string;
  title: string;
  score: number;
}

export enum ShowcaseStep {
  ONBOARDING_MAJOR,
  ONBOARDING_MODE,
  DISCOVERY_INPUT,
  DISCOVERY_LOADING,
  DISCOVERY_GALLERY,
  PREPARING_WORKFLOW,
  EXECUTION_EDITOR,
  QUALITY_AUDIT,
  EXPORT_READY,
  CLEANUP
}
