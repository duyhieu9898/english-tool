import mongoose from 'mongoose';

const session = new mongoose.Schema(
  {
    key: String,
    order: Number,
    title: String,
    estimatedMinutes: Number,
    instructions: String,
    selfCheck: String,
    units: {
      type: [
        new mongoose.Schema(
          {
            id: String,
            completionRule: String,
            title: String,
            skill: String,
            estimatedMinutes: Number,
            stepId: String,
          },
          { _id: false },
        ),
      ],
      default: undefined,
    },
    reviewUnits: {
      type: [
        new mongoose.Schema(
          {
            id: String,
            completionRule: String,
            offsetDays: Number,
            estimatedMinutes: Number,
          },
          { _id: false },
        ),
      ],
      default: undefined,
    },
    assessmentSteps: { type: [String], default: undefined },
  },
  { _id: false },
);

const activity = new mongoose.Schema(
  {
    type: String,
    code: String,
    title: String,
    estimatedMinutes: Number,
    scope: String,
    source: String,
    optional: Boolean,
    sessionOrders: [Number],
  },
  { _id: false },
);

const wordLink = new mongoose.Schema(
  {
    wordId: String,
    term: String,
    stage: String,
    sessionOrder: Number,
    sourceCode: String,
    form: String,
  },
  { _id: false },
);

const chapter = new mongoose.Schema(
  {
    _id: String,
    level: String,
    order: Number,
    title: String,
    curriculumVersion: String,
    estimatedMinutes: Number,
    optionalMinutes: Number,
    minutesByActivity: { type: Map, of: Number },
    activities: [activity],
    lessonPlanPath: String,
    sessionCount: Number,
    vocabularyLinks: [wordLink],
    reviewOffsetsDays: [Number],
    sessions: { type: [session], default: null },
  },
  { collection: 'curriculumChapters', versionKey: false },
);

export const CurriculumChapter = mongoose.model('CurriculumChapter', chapter);
