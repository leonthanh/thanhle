import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CambridgeResultPage from './CambridgeResultPage';

const createQuestion = (overrides = {}) => ({ correctAnswer: 'A', ...overrides });

const parts = [
  {
    examFormat: 'prepare-reading-writing-v2',
    sections: [
      { questionType: 'inline-choice', questions: [{ blanks: Array.from({ length: 5 }, createQuestion) }] },
      { questionType: 'sentence-transformation', questions: Array.from({ length: 10 }, createQuestion) },
      { questionType: 'fill', questions: Array.from({ length: 4 }, createQuestion) },
      { questionType: 'fill', questions: Array.from({ length: 5 }, createQuestion) },
    ],
  },
  {
    sections: [
      { questionType: 'picture-vocabulary-fill', questions: [{ items: Array.from({ length: 6 }, createQuestion) }] },
      { questionType: 'word-bank-adjective-formation', questions: [{ items: Array.from({ length: 4 }, createQuestion) }] },
      { questionType: 'inline-choice', questions: [{ blanks: Array.from({ length: 6 }, createQuestion) }] },
    ],
  },
  {
    sections: [
      { questionType: 'long-text-mc', questions: [{ questions: Array.from({ length: 5 }, createQuestion) }] },
    ],
  },
  {
    sections: [
      { questionType: 'story-writing', questions: [{}] },
    ],
  },
];

const detailedResults = {};
for (let index = 0; index < 5; index += 1) {
  detailedResults[`0-0-0-${index}`] = { questionType: 'inline-choice', isCorrect: true, userAnswer: 'A' };
  detailedResults[`0-1-${index}`] = { questionType: 'sentence-transformation', isCorrect: true, userAnswer: 'answer' };
  if (index < 4) detailedResults[`0-2-${index}`] = { questionType: 'fill', isCorrect: true, userAnswer: 'answer' };
  detailedResults[`0-3-${index}`] = { questionType: 'fill', isCorrect: true, userAnswer: 'answer' };
}
for (let index = 5; index < 10; index += 1) {
  detailedResults[`0-1-${index}`] = { questionType: 'sentence-transformation', isCorrect: true, userAnswer: 'answer' };
}
for (let index = 0; index < 6; index += 1) {
  detailedResults[`1-0-0-${index}`] = {
    questionType: 'fill',
    questionNumber: 25 + index,
    isCorrect: true,
    userAnswer: 'answer',
  };
  detailedResults[`1-2-0-${index}`] = { questionType: 'inline-choice', isCorrect: true, userAnswer: 'A' };
  if (index < 4) {
    detailedResults[`1-1-0-${index}`] = {
      questionType: 'fill',
      questionNumber: 26 + index,
      isCorrect: true,
      userAnswer: 'answer',
    };
  }
}
for (let index = 0; index < 5; index += 1) {
  detailedResults[`2-0-0-${index}`] = {
    questionType: 'abc',
    questionNumber: 36 + index,
    isCorrect: true,
    userAnswer: 'A',
  };
}
detailedResults['3-0-0'] = { questionType: 'story-writing', isCorrect: null, userAnswer: 'essay' };

const submission = {
  id: 4,
  testId: 3,
  testType: 'gateway-reading-writing',
  skill: 'reading-writing',
  totalQuestions: 50,
  score: 44,
  percentage: 88,
  answers: {},
  detailedResults,
};
const exam = { id: 3, testType: 'gateway-reading-writing', parts };
let originalFetch;

beforeEach(() => {
  originalFetch = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ submission, test: exam }),
  });
  localStorage.setItem('user', JSON.stringify({ id: 1, role: 'teacher' }));
});

afterEach(() => {
  global.fetch = originalFetch;
  localStorage.clear();
});

test('Prepare result summary uses unique question numbers from the test, not stale scorer numbers', async () => {
  render(
    <MemoryRouter
      initialEntries={[{
        pathname: '/prepare/submission-results/4',
        state: { submission, test: exam },
      }]}
    >
      <Routes>
        <Route
          path="/prepare/submission-results/:submissionId"
          element={<CambridgeResultPage platform="prepare" />}
        />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText('/ 45')).toBeInTheDocument();
});
