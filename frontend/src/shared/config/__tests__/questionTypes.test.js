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

  test('labels sentence transformation as comparative grammar in Prepare', () => {
    const sentenceTransformation = getPrepareReadingWritingQuestionTypes()
      .find((type) => type.id === 'sentence-transformation');

    expect(sentenceTransformation).toMatchObject({
      id: 'sentence-transformation',
      scopeLabel: 'KET/PET - PP so sánh',
      defaultData: {
        originalSentence: '',
        keyword: '',
        targetSentence: '',
        correctAnswer: '',
        wordLimit: '1-3',
      },
    });
  });

  test('includes picture vocabulary fill in Prepare with six items and an example', () => {
    const pictureVocabularyFill = getPrepareReadingWritingQuestionTypes()
      .find((type) => type.id === 'picture-vocabulary-fill');

    expect(pictureVocabularyFill).toMatchObject({
      id: 'picture-vocabulary-fill',
      scopeLabel: 'PET-PP',
      defaultData: {
        instruction: '',
        example: { imageUrl: '', correctAnswer: '' },
        items: Array.from({ length: 6 }, () => ({ imageUrl: '', correctAnswer: '' })),
      },
    });
  });
});
