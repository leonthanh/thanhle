import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InlineChoiceDisplay from './displays/InlineChoiceDisplay';

const section = {
  id: 'p',
  passage: "<p>We've (41) met Susan in the record shop.</p>",
  blanks: [{ number: 41, options: ['yet', 'just', 'already', ''], correctAnswer: 'just' }],
};

test('the first click opens the choices and picking one records the answer', async () => {
  const onAnswerChange = jest.fn();
  render(
    <InlineChoiceDisplay
      section={section}
      startingNumber={41}
      onAnswerChange={onAnswerChange}
      answers={{}}
      submitted={false}
    />
  );

  await userEvent.click(screen.getByRole('button', { name: '--' }));
  await userEvent.click(screen.getByRole('button', { name: /already/ }));

  expect(onAnswerChange).toHaveBeenCalledWith('p-0', 'already');
});
