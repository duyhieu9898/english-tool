export function readLegacyListeningAttempt() {
  try {
    const raw = window.localStorage.getItem('lingome:today-listening:voa-hello-im-anna:v1');
    if (!raw) return undefined;
    const { answers, submittedAt } = JSON.parse(raw);
    if (!Array.isArray(answers) || answers.length !== 3
      || !answers.every((answer) => Number.isInteger(answer) && answer >= 0 && answer <= 2)
      || typeof submittedAt !== 'string' || !Number.isFinite(Date.parse(submittedAt))) return undefined;
    return { revision: 1, answers, submittedAt };
  } catch {
    return undefined;
  }
}
