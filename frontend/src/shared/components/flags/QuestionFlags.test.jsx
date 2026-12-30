import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  FlagCountBadge,
  ItemFlag,
  ItemFlagContext,
  SubmitReview,
  toggleInSet,
  useStoredFlags,
} from './QuestionFlags';

const Harness = ({ storageKey }) => {
  const [flags, setFlags] = useStoredFlags(storageKey);
  return (
    <ItemFlagContext.Provider
      value={{
        isFlagged: (number) => flags.has(number),
        toggle: (number) => setFlags((previous) => toggleInSet(previous, number)),
      }}
    >
      <ItemFlag questionNumber={4} />
      <ItemFlag questionNumber={5} />
      <FlagCountBadge count={flags.size} />
    </ItemFlagContext.Provider>
  );
};

describe('question flags', () => {
  beforeEach(() => localStorage.clear());

  test('flags one question only and keeps it after a reload', () => {
    render(<Harness storageKey="exam:1:flags" />);
    fireEvent.click(screen.getByRole('button', { name: 'Flag question 5' }));

    expect(screen.getByRole('button', { name: 'Flag question 5' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Flag question 4' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByLabelText('1 flagged')).toBeInTheDocument();

    cleanup();
    render(<Harness storageKey="exam:1:flags" />);
    expect(screen.getByRole('button', { name: 'Flag question 5' })).toHaveAttribute('aria-pressed', 'true');

    cleanup();
    render(<Harness storageKey="exam:2:flags" />);
    expect(screen.queryByLabelText('1 flagged')).toBeNull();
  });

  test('item flags stay hidden outside a multi-question card', () => {
    render(<ItemFlag questionNumber={1} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('submit reminder closes the dialog and jumps to the tapped question', () => {
    const onClose = jest.fn();
    const jump = jest.fn();
    render(
      <SubmitReview
        flagged={[{ id: 'a', label: 50, jump }]}
        unanswered={[{ id: 'b', label: 12 }]}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Flagged for review: 1')).toBeInTheDocument();
    expect(screen.getByText('Not answered yet: 1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '50' }));
    expect(onClose).toHaveBeenCalled();
    expect(jump).toHaveBeenCalled();
  });
});
