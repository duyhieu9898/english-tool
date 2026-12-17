import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    profileId: String,
    minute: Number,
    slots: mongoose.Schema.Types.Mixed,
  },
  { collection: 'learningMinutes', versionKey: false },
);
schema.index({ profileId: 1, minute: 1 }, { unique: true });
export const LearningMinute = mongoose.model('LearningMinute', schema);
const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });

// Each second has a single owner even across tabs, retries and simultaneous audio.
export async function recordTime(profileId, samples) {
  const now = Math.floor(Date.now() / 1000);
  if (!Array.isArray(samples) || !samples.length || samples.length > 120) return 400;
  const groups = new Map();
  for (const row of samples) {
    if (!Array.isArray(row) || row.length !== 2) return 400;
    const [second, activity] = row;
    if (
      !Number.isSafeInteger(second) ||
      second > now + 30 ||
      second < now - 86400 ||
      typeof activity !== 'string' ||
      !/^(study|review|listen|read|music|practice):[\w./-]{1,150}$/.test(activity)
    )
      return 400;
    const minute = Math.floor(second / 60);
    if (!groups.has(minute)) groups.set(minute, {});
    groups.get(minute)[second % 60] = activity;
  }
  for (const [minute, slots] of groups) {
    const filter = { profileId, minute };
    const pipeline = [{ $set: { slots: { $mergeObjects: [{ $literal: slots }, '$slots'] } } }];
    try {
      await LearningMinute.collection.updateOne(filter, pipeline, { upsert: true });
    } catch (e) {
      if (e.code !== 11000) throw e;
      await LearningMinute.collection.updateOne(filter, pipeline);
    }
  }
  return 200;
}

export async function weekTime(profileId) {
  const today = day.format(Date.now());
  const start = Date.parse(today + 'T00:00:00+07:00') / 60000;
  const rows = await LearningMinute.find({
    profileId,
    minute: { $gte: start - 6 * 1440, $lt: start + 1440 },
  }).lean();
  const days = {};
  for (const row of rows) {
    const date = day.format(row.minute * 60000);
    const entry = (days[date] ??= {});
    for (const value of Object.values(row.slots)) {
      const kind = value.split(':')[0];
      entry[kind] = (entry[kind] ?? 0) + 1;
    }
  }
  return days;
}

const positionSchema = new mongoose.Schema(
  {
    profileId: String,
    key: String,
    position: Number,
    at: Number,
  },
  { collection: 'learningPositions', versionKey: false },
);
positionSchema.index({ profileId: 1, key: 1 }, { unique: true });
const Position = mongoose.model('LearningPosition', positionSchema);
const validKey = (key) => /^(read|listen|music):[\w/-]{1,140}$/.test(key);
export async function getPosition(profileId, key) {
  if (!validKey(key)) return null;
  return Position.findOne({ profileId, key }).select('position at -_id').lean();
}
export async function putPosition(profileId, key, { position, at }) {
  if (
    !validKey(key) ||
    !Number.isSafeInteger(position) ||
    position < 0 ||
    position > 86400 ||
    !Number.isSafeInteger(at) ||
    at > Date.now() + 30000 ||
    at < 1
  )
    return 400;
  // Late writes may not rewind a more recent seek. Zero explicitly resets after playback.
  try {
    await Position.updateOne(
      { profileId, key, $or: [{ at: { $lte: at } }, { at: { $exists: false } }] },
      { $set: { position, at } },
      { upsert: true },
    );
  } catch (e) {
    if (e.code !== 11000) throw e;
    await Position.updateOne({ profileId, key, at: { $lte: at } }, { $set: { position, at } });
  }
  return 200;
}
