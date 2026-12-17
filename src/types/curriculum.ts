export interface SessionSummary {
  unitCount?: number;
  nextUnitId?: string;
  completedUnitIds?: string[];
  currentUnit?: NonNullable<ChapterDetail['sessions'][number]['units']>[number];
  steps?: string[];
  stepIndex?: number;
  key: string;
  order: number;
  title: string;
  estimatedMinutes: number;
  started: boolean;
  completed: boolean;
  reviewAnchor: boolean;
  types: string[];
}
export interface ChapterSummary {
  id: string;
  title: string;
  order: number;
  estimatedMinutes: number;
  optionalMinutes: number;
  reviewMinutes: number;
  sessions: SessionSummary[];
}
export interface Curriculum {
  day?: string;
  dayPlan?: {
    version: number;
    day: string;
    minutes: number;
    estimatedMinutes: number;
    complete: boolean;
    items: {
      id: string;
      title: string;
      sessionKey: string;
      estimatedMinutes: number;
      done: boolean;
      optional?: boolean;
      offsetDays?: number;
    }[];
  } | null;
  reviews: ChapterReview[];
  level: string;
  curriculumVersion: string;
  estimatedMinutes: number;
  optionalMinutes: number;
  sessionCount: number;
  currentKey: string | null;
  chapters: ChapterSummary[];
}
export interface ChapterDetail {
  id: string;
  sessions: {
    key: string;
    instructions: string;
    assessmentSteps?: string[];
    selfCheck: string;
    units?: {
      id: string;
      title: string;
      skill: string;
      estimatedMinutes: number;
      stepId?: string;
      completionRule?: string;
      completionHint?: string;
    }[];
    reviewUnits?: {
      id: string;
      offsetDays: number;
      estimatedMinutes: number;
      completionRule?: string;
    }[];
  }[];
  activities: {
    type: string;
    title: string;
    code: string;
    scope: string;
    source: string;
    optional: boolean;
    estimatedMinutes: number;
    sessionOrders: number[];
  }[];
  reviewOffsetsDays: number[];
}

export interface StudyField {
  id: string;
  label: string;
  kind?: 'check' | 'number';
  required?: boolean;
  min?: number;
  max?: number;
  options?: string[];
  choices?: string[];
}
export interface StudyStep {
  assessment?: StepResult['source'];
  unitId?: string;
  estimatedMinutes?: number;
  paragraphs?: string[];
  speech?: string;
  readingCard?: Record<string, string>;
  id: string;
  title: string;
  prompt: string;
  source?: { url: string; title: string };
  fields: StudyField[];
}
export type StudyValues = Record<string, string | string[]>;
export interface StepResult {
  guidance?: string;
  stepId: string;
  attemptId: string;
  values: StudyValues;
  submittedAt: string;
  source: 'app' | 'reported' | 'self';
  score?: number;
  total?: number;
  details?: { correct: boolean; explanation: string; skill?: string; reason?: string; replay?: [number, number] }[];
}
export interface ChapterReview {
  prompt?: string;
  sessionKey?: string;
  title?: string;
  offset: number;
  due: string;
  available: boolean;
  result?: { remembered?: number; help: boolean };
}
export interface GuidedWork {
  id: string;
  completedUnitIds?: string[];
  steps: StudyStep[];
  submissions: StepResult[];
  selfCheck: string;
  completed: boolean;
  reviews: ChapterReview[];
}
