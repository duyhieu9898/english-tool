import { expect, test } from 'vitest';
import { checkAnnaIntroduction } from './speakingAudio';

test('checks the introduction and spelling independently', () => {
  expect(checkAnnaIntroduction("I’m Anna. A-N-N-A.")).toEqual({ name: true, spelling: true });
  expect(checkAnnaIntroduction('My name is Anna. A double N A.')).toEqual({ name: true, spelling: true });
  expect(checkAnnaIntroduction('My name is Anna.')).toEqual({ name: true, spelling: false });
  expect(checkAnnaIntroduction('My name is Nora. A N N A.')).toEqual({ name: false, spelling: true });
  expect(checkAnnaIntroduction('')).toEqual({ name: false, spelling: false });
});
