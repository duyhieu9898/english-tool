function minutes(value) {
  if (!Number.isFinite(value) || value <= 0) throw new Error('Missing duration input');
  return Math.ceil(value);
}

export function mediaMinutes(cues) {
  return minutes(Math.max(...cues.map((cue) => cue.end)) / 60);
}

// The independent reader skips questions. The reading module includes them.
export function lessonTimes(lesson) {
  switch (lesson.type) {
    case 'reading': {
      const estimatedMinutes = minutes(
        lesson.content.trim().split(/\s+/).filter(Boolean).length / 80,
      );
      return {
        estimatedMinutes,
        practiceMinutes: estimatedMinutes + Math.ceil((lesson.questions?.length ?? 0) * 0.6),
      };
    }
    case 'grammar':
      return { estimatedMinutes: 5 + Math.ceil((lesson.practice?.length ?? 0) * 0.6) };
    case 'vocabulary':
      return { estimatedMinutes: minutes(lesson.words.length) };
    case 'listening':
      return { estimatedMinutes: minutes(lesson.questions.length * 2) };
    default:
      throw new Error('Unknown lesson type ' + lesson.type);
  }
}
