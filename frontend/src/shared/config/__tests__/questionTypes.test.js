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
});
