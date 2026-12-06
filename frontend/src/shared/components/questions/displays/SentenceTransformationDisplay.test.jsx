import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import QuestionDisplayFactory from './QuestionDisplayFactory';

test('sentence transformation questions can use independent answer keys', () => {
  const onAnswerChange = jest.fn();
  const answers = {
    '0-1-0': 'is slower than',
    '0-1-1': 'as old',
  };
  const question = {
    originalSentence: 'Question',
    targetSentence: 'The car ___ the bike.',
  };

  render(
    <>
      {[0, 1].map((questionIndex) => (
        <QuestionDisplayFactory
          key={questionIndex}
          section={{ id: '0-1', questions: [question] }}
          questionType="sentence-transformation"
          startingNumber={questionIndex + 6}
          questionIndex={questionIndex}
          answerKey={`0-1-${questionIndex}`}
          onAnswerChange={onAnswerChange}
          answers={answers}
          submitted={false}
        />
      ))}
    </>
  );

  const inputs = screen.getAllByPlaceholderText('...');
  expect(inputs[0]).toHaveValue('is slower than');
  expect(inputs[1]).toHaveValue('as old');

  fireEvent.change(inputs[0], { target: { value: 'new answer' } });

  expect(onAnswerChange).toHaveBeenCalledWith('0-1-0', 'new answer');
});
