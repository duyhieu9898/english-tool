import { cozyHomeV1 } from './cozyHomeV1.js';

const annaV1 = {
  episodeId: 'voa-hello-im-anna',
  revision: 1,
  skill: 'listening',
  title: 'Hello, I’m Anna!',
  warmup: ['where are you from', 'apartment', 'roommate'],
  questions: [
    {
      id: 'hometown',
      objective: 'listen-for-details',
      prompt: 'Anna đến từ đâu?',
      options: [
        { id: 'large-city', label: 'Một thành phố lớn' },
        { id: 'small-town', label: 'Một thị trấn nhỏ' },
        { id: 'coastal-village', label: 'Một ngôi làng ven biển' },
      ],
      correctOptionId: 'small-town',
      explanation: 'Anna nói mình đến từ một thị trấn nhỏ.',
    },
    {
      id: 'apartment',
      objective: 'listen-for-letters-and-numbers',
      prompt: 'Căn hộ của Anna có mã gì?',
      options: [
        { id: 'b4', label: 'B4' },
        { id: 'c2', label: 'C2' },
        { id: 'd7', label: 'D7' },
      ],
      correctOptionId: 'c2',
      explanation: 'Anna ở C2. B4 là căn của Jonathan và D7 là căn của Pete.',
    },
    {
      id: 'roommate',
      objective: 'listen-for-details',
      prompt: 'Ai ở cùng căn hộ với Anna?',
      options: [
        { id: 'marsha', label: 'Marsha' },
        { id: 'jonathan', label: 'Jonathan' },
        { id: 'pete', label: 'Pete' },
      ],
      correctOptionId: 'marsha',
      explanation: 'Anna giới thiệu Marsha là bạn cùng phòng của mình.',
    },
  ],
};

export const todayContent = annaV1;

export const curriculumPilot = [
  { id: 'a1-homes-listening', content: annaV1 },
  { id: 'a1-homes-reading', content: cozyHomeV1 },
];

// Keep published revisions available for assignments and submissions already saved.
export function getLearningContent({ episodeId, revision }) {
  return [annaV1, cozyHomeV1].find((content) => episodeId === content.episodeId && revision === content.revision);
}
