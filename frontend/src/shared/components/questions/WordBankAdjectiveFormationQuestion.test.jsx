import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { QUESTION_TYPES } from '../../config/questionTypes';
import WordBankAdjectiveFormationEditor from './editors/WordBankAdjectiveFormationEditor';
import WordBankAdjectiveFormationDisplay from './displays/WordBankAdjectiveFormationDisplay';

const question = JSON.parse(JSON.stringify(QUESTION_TYPES['word-bank-adjective-formation'].defaultData));

test('editor previews numbered word-bank questions and edits accepted answers', () => {
  const onChange = jest.fn();
  render(<WordBankAdjectiveFormationEditor question={question} onChange={onChange} startingNumber={6} />);

  expect(screen.getByText('Câu 6', { exact: true })).toBeTruthy();
  expect(screen.queryByText('Câu 1', { exact: true })).toBeNull();
  expect(screen.getByLabelText('Word bank').value).toContain('burglary');
  const preview = screen.getByRole('region', { name: 'Xem trước câu hỏi' });
  expect(within(preview).getByText('6.')).toBeTruthy();
  expect(within(preview).getAllByText('________________')).toHaveLength(4);

  fireEvent.change(screen.getByLabelText('Đáp án đúng câu 6'), { target: { value: 'shoplift' } });
  expect(onChange).toHaveBeenCalledWith(
    'items',
    expect.arrayContaining([expect.objectContaining({ correctAnswer: 'shoplift' })])
  );
});

test('student answers use Prepare item keys and show submitted feedback', () => {
  const onAnswerChange = jest.fn();
  render(
    <WordBankAdjectiveFormationDisplay
      section={{ id: '0-1-0', questions: [question] }}
      startingNumber={6}
      onAnswerChange={onAnswerChange}
      answers={{}}
      submitted={false}
    />
  );

  fireEvent.change(screen.getByLabelText('Question 6, word bank answer'), { target: { value: 'shoplifting' } });
  expect(onAnswerChange).toHaveBeenCalledWith('0-1-0-0', 'shoplifting');

  render(
    <WordBankAdjectiveFormationDisplay
      section={{ id: '0-1-0', questions: [question] }}
      startingNumber={6}
      onAnswerChange={onAnswerChange}
      answers={{ '0-1-0-0': 'wrong' }}
      submitted
    />
  );
  expect(screen.getAllByText('shoplifting').length).toBeGreaterThan(0);
  expect(screen.getAllByLabelText('Question 6, word bank answer')[1].disabled).toBe(true);
});

test('renders Prepare question numbers as badges', () => {
  render(
    <WordBankAdjectiveFormationDisplay
      section={{ id: '0-1-0', questions: [question] }}
      startingNumber={31}
      onAnswerChange={jest.fn()}
      answers={{}}
      isPrepare
    />
  );

  expect(screen.getByText('31', { exact: true })).toHaveClass('prepare-question-number-badge');
});
