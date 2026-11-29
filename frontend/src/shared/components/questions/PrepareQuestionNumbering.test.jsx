import React from 'react';
import { render, screen } from '@testing-library/react';
import ReadingOpenQuestionsEditor from './editors/ReadingOpenQuestionsEditor';
import SentenceCorrectionEditor from './editors/SentenceCorrectionEditor';

jest.mock('react-quill', () => () => null);

const expectContinuedNumbering = () => {
  expect(screen.getByText('Câu 11', { exact: true })).toBeTruthy();
  expect(screen.getByText('Câu 12', { exact: true })).toBeTruthy();
  expect(screen.queryByText('Câu 1', { exact: true })).toBeNull();
};

test('reading open question cards continue numbering from the section start', () => {
  render(
    <ReadingOpenQuestionsEditor
      question={{ items: [{ questionText: 'Question one' }, { questionText: 'Question two' }] }}
      onChange={jest.fn()}
      startingNumber={11}
    />
  );

  expectContinuedNumbering();
});

test('rewrite sentence cards continue numbering from the section start', () => {
  render(
    <ReadingOpenQuestionsEditor
      question={{
        layoutMode: 'rewrite-sentences',
        items: [{ questionText: 'Sentence one' }, { questionText: 'Sentence two' }],
      }}
      onChange={jest.fn()}
      startingNumber={11}
    />
  );

  expectContinuedNumbering();
  expect(screen.queryByText('Sentence 1', { exact: true })).toBeNull();
});

test('sentence correction cards continue numbering from the section start', () => {
  render(
    <SentenceCorrectionEditor
      question={{ items: [{ sentence: 'Sentence one' }, { sentence: 'Sentence two' }] }}
      onChange={jest.fn()}
      startingNumber={11}
    />
  );

  expectContinuedNumbering();
});
