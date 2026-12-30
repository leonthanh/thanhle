import React from 'react';
import { render, screen } from '@testing-library/react';
import { QUESTION_TYPES } from '../../config/questionTypes';
import QuestionDisplayFactory from './displays/QuestionDisplayFactory';

test.each([
  'definition-completion',
  'word-bank-completion',
  'past-simple-passive-transformation',
  'conditional-sentence-completion',
  'reported-command-completion',
  'reported-speech-transformation',
  'reported-speech-verb-choice',
])('Prepare %s numbers each item with the orange badge', (questionType) => {
  const question = JSON.parse(JSON.stringify(QUESTION_TYPES[questionType].defaultData));

  render(
    <QuestionDisplayFactory
      section={{ id: '0-0-0', questions: [question] }}
      questionType={questionType}
      startingNumber={41}
      onAnswerChange={jest.fn()}
      answers={{}}
      isPrepare
    />
  );

  expect(screen.getByText('41', { selector: '.prepare-question-number-badge' })).toBeTruthy();
});
