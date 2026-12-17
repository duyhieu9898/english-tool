// Version these identifiers in day-plan snapshots. Evidence must come from validated
// records for the same profile, activity and attempt, never from a client score.
const hints = {
  guided: 'Nộp phần thực hành của bước này.',
  finish: 'Nộp phần thực hành và tự kiểm cuối buổi.',
  checkpoint: 'Ghi câu trả lời lần đầu trước khi đối chiếu và tự kiểm.',
  vocabulary: 'Luyện hết nhóm từ được giao rồi tự xác nhận.',
  grammar: 'Xem mẫu và thực hành các câu được giao rồi tự xác nhận.',
  reading: 'Đọc phần được giao và tự kiểm theo hướng dẫn.',
  listening: 'Nghe và tự kiểm theo yêu cầu của đoạn này.',
  writing: 'Viết đủ nội dung được giao rồi tự rà lại.',
  speaking: 'Thực hành nói và tự xác nhận.',
  review: 'Nộp kết quả của đúng lượt ôn đến hạn.',
  items: 'Thực hành hết các mục được giao.',
  practice: 'Xem nội dung và làm hết các câu được giao.',
  free: 'Học tự do, không bắt buộc nộp bài.',
};
export function completionHint(rule) {
  if (!Object.hasOwn(hints, rule)) throw new Error('Unknown completion rule');
  return hints[rule];
}

export function materialRule(type, assigned = false) {
  if (['song', 'podcast', 'reading'].includes(type) && !assigned) return 'free';
  if (['vocabulary', 'listening', 'wordReview', 'phraseReview'].includes(type)) return 'items';
  if (['grammar', 'reading'].includes(type)) return 'practice';
  if (['song', 'podcast'].includes(type)) return 'listening';
  throw new Error('Unknown material type');
}

export function isComplete(unit, evidence = {}) {
  if (!unit?.id || evidence.unitId !== unit.id) return false;
  switch (unit.completionRule) {
    case 'guided':
    case 'finish':
      return Boolean(
        unit.stepId &&
        evidence.submittedSteps?.has(unit.stepId) &&
        (unit.completionRule !== 'finish' || evidence.submittedSteps.has('finish')),
      );
    case 'review':
      return evidence.review?.offset === unit.offsetDays && Boolean(evidence.review?.submittedAt);
    case 'checkpoint':
      return evidence.firstAttemptRecorded === true && evidence.confirmed === true;
    case 'practice':
    case 'items':
      return (
        (unit.completionRule !== 'practice' || evidence.contentReviewed === true) &&
        Array.isArray(unit.itemIds) &&
        unit.itemIds.length > 0 &&
        unit.itemIds.every((id) => evidence.attemptedIds?.has(id) === true)
      );
    case 'vocabulary':
    case 'grammar':
    case 'reading':
    case 'listening':
    case 'writing':
    case 'speaking':
      return evidence.confirmed === true;
    default:
      return false;
  }
}

export function guidedCompletions(units, submissions) {
  const submittedSteps = new Set(submissions.map((s) => s.stepId));
  const done = [];
  for (const unit of units) {
    if (!isComplete(unit, { unitId: unit.id, submittedSteps })) break;
    done.push(unit.id);
  }
  return done;
}

// Only server-accepted completions linked to this plan may be passed here.
export function dayComplete({ requiredIds, completedIds, closed = false }) {
  return (
    closed === true || (requiredIds.length > 0 && requiredIds.every((id) => completedIds.has(id)))
  );
}

const localDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
export function creditDay(startedAt, submittedAt) {
  if (!(startedAt instanceof Date && submittedAt instanceof Date && startedAt <= submittedAt))
    throw new Error('Invalid activity interval');
  const start = localDay.format(startedAt);
  const midnight = Date.parse(start + 'T00:00:00+07:00') + 86400000;
  return submittedAt.getTime() < midnight + 3600000 ? start : localDay.format(submittedAt);
}
