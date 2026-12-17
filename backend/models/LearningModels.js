import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  _id: String,
  profileId: { type: String, required: true },
  studyDate: { type: String, required: true },
  timezone: { type: String, required: true },
  episodeId: { type: String, required: true },
  revision: { type: Number, required: true },
  unitId: String,
}, { collection: 'learningAssignments', versionKey: false });

assignmentSchema.index({ profileId: 1, unitId: 1, studyDate: -1 });

const resultSchema = new mongoose.Schema({
  objective: { type: String, required: true },
  correct: { type: Boolean, required: true },
  correctOptionId: { type: String, required: true },
  explanation: { type: String, required: true },
}, { _id: false });

const attemptSchema = new mongoose.Schema({
  _id: String,
  id: { type: String, required: true },
  taskId: { type: String, required: true },
  episodeId: { type: String, required: true },
  revision: { type: Number, required: true },
  skill: { type: String, required: true },
  mode: { type: String, required: true },
  source: { type: String, required: true },
  submittedAt: { type: Date, required: true },
  answers: { type: Map, of: String, required: true },
  results: { type: Map, of: resultSchema, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
}, { collection: 'learningAttempts', versionKey: false });

attemptSchema.index({ taskId: 1, submittedAt: 1, _id: 1 });

export const LearningAssignment = mongoose.model('LearningAssignment', assignmentSchema);
export const LearningAttempt = mongoose.model('LearningAttempt', attemptSchema);

const curriculumProgressSchema = new mongoose.Schema({
  profileId: {type:String,required:true},
  level: {type:String,required:true},
  curriculumVersion: {type:String,required:true},
  sessionKey: {type:String,required:true},
  startedAt: {type:Date,required:true},
  completedAt: Date,
  source: String,
  submissions: {type:[mongoose.Schema.Types.Mixed],default:undefined},
  reviews: {type:[mongoose.Schema.Types.Mixed],default:undefined},
}, {collection:'curriculumProgress',versionKey:false});
curriculumProgressSchema.index({level:1,curriculumVersion:1,profileId:1,sessionKey:1},{unique:true});
export const CurriculumProgress = mongoose.model('CurriculumProgress',curriculumProgressSchema);
