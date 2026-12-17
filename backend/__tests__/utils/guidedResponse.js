import { randomUUID } from 'node:crypto';
export function response(step) {
  return {
    stepId: step.id,
    attemptId: randomUUID(),
    values: Object.fromEntries(
      step.fields
        .filter((f) => f.required || f.id === 'minutes')
        .map((f) => [
          f.id,
          f.kind === 'check'
            ? 'yes'
            : f.kind === 'number'
              ? '1'
              : f.choices
                ? f.choices.slice(0, f.min)
                : f.options
                  ? f.options[0]
                  : '01234',
        ]),
    ),
  };
}
