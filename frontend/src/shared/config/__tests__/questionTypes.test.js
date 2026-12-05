import { getPrepareReadingWritingQuestionTypes, getQuestionTypesForTest } from '../questionTypes';

describe('questionTypes config', () => {
  test('includes gap-match in KET listening builder options', () => {
    const typeIds = getQuestionTypesForTest('ket-listening').map((type) => type.id);

    expect(typeIds).toContain('gap-match');
  });

  test('includes inline choice in Prepare with its Prepare-specific label', () => {
    const inlineChoice = getPrepareReadingWritingQuestionTypes()
      .find((type) => type.id === 'inline-choice');

    expect(inlineChoice).toMatchObject({
      id: 'inline-choice',
      scopeLabel: 'PET-PP',
    });
  });

  test('includes sentence transformation in Prepare with its PP label and defaults', () => {
    const sentenceTransformation = getPrepareReadingWritingQuestionTypes()
      .find((type) => type.id === 'sentence-transformation');

    expect(sentenceTransformation).toMatchObject({
      id: 'sentence-transformation',
      scopeLabel: 'KET/PET-PP',
      defaultData: {
        originalSentence: '',
        keyword: '',
        targetSentence: '',
        correctAnswer: '',
        wordLimit: '1-3',
      },
    });
  });
});
