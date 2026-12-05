import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { getPrepareReadingWritingQuestionTypes, QUESTION_TYPES } from '../../config/questionTypes';
import QuestionTypeSelector, { getQuestionTypeScopeLabel } from './QuestionTypeSelector';

test('question type options show concise supported-level suffixes', () => {
  const onChange = jest.fn();
  const questionTypes = [
    { id: 'prepare-type', labelVi: 'Prepare question', supportedTests: ['prepare-reading-writing'] },
    { id: 'prepare-story', labelVi: 'Viết truyện ngắn', scopeLabel: 'PET/General/PP' },
    QUESTION_TYPES['reported-command-completion'],
    { id: 'ket-pet-type', labelVi: 'Cambridge question', supportedTests: ['ket-reading', 'pet-reading'] },
    {
      id: 'shared-type',
      labelVi: 'Shared question',
      supportedTests: ['ielts-reading', 'ket-reading', 'pet-reading', 'general-reading'],
    },
  ];

  render(
    <QuestionTypeSelector
      questionTypes={questionTypes}
      value="prepare-type"
      onChange={onChange}
    />
  );

  expect(screen.getByRole('option', { name: 'Prepare question - PP' })).toBeTruthy();
  expect(screen.getByRole('option', { name: 'Viết truyện ngắn - PET/General/PP' })).toBeTruthy();
  expect(screen.getByRole('option', { name: 'Viết lại câu mệnh lệnh gián tiếp - PP' })).toBeTruthy();
  expect(screen.getByRole('option', { name: 'Cambridge question - KET/PET' })).toBeTruthy();
  expect(screen.getByRole('option', { name: 'Shared question - Dùng chung' })).toBeTruthy();
  expect(getQuestionTypeScopeLabel({ supportedTests: ['pet-reading', 'pet-listening'] })).toBe('PET');

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'ket-pet-type' } });
  expect(onChange).toHaveBeenCalledWith('ket-pet-type');
});

test('question type options can include the Prepare scope alongside existing scopes', () => {
  render(
    <QuestionTypeSelector
      additionalScopeLabel="PP"
      questionTypes={[
        { id: 'notes', labelVi: 'Notes completion', supportedTests: ['ielts-listening'] },
        {
          id: 'shared',
          labelVi: 'Fill in the blanks',
          supportedTests: ['ielts-listening', 'ket-reading', 'pet-reading', 'general-reading'],
        },
      ]}
      value="notes"
      onChange={jest.fn()}
    />
  );

  expect(screen.getByRole('option', { name: 'Notes completion - IELTS/PP' })).toBeTruthy();
  expect(screen.getByRole('option', { name: 'Fill in the blanks - Dùng chung/PP' })).toBeTruthy();
});

test('labels inline choice for Prepare as PET-PP', () => {
  const inlineChoice = getPrepareReadingWritingQuestionTypes()
    .find((type) => type.id === 'inline-choice');

  render(
    <QuestionTypeSelector
      questionTypes={[inlineChoice]}
      value="inline-choice"
      onChange={jest.fn()}
    />
  );

  expect(screen.getByRole('option', {
    name: 'Chọn đáp án trong đoạn văn - PET-PP',
  })).toBeTruthy();
});
