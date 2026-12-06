import React from 'react';
import { render, screen } from '@testing-library/react';
import CambridgeStudentStyleReview from './CambridgeStudentStyleReview';

const createSubmission = (answers) => ({
  testType: 'gateway-reading-writing',
  answers,
  detailedResults: {},
});

describe('CambridgeStudentStyleReview Prepare question types', () => {
  it('renders Prepare reading comprehension in the student-style review', () => {
    const question = {
      passageTitle: 'A short passage',
      passage: '<p>Prepare passage text.</p>',
      prepareReadingMode: true,
      gatewayReadingMode: true,
      readingAInstruction: 'Choose the correct answer.',
      readingAScoreNote: '____/1',
      questions: [{
        questionText: 'What is described?',
        options: ['A. A book', 'B. A film', 'C. A play', 'D. A song'],
        correctAnswer: 'A',
      }],
    };

    render(
      <CambridgeStudentStyleReview
        test={{
          testType: 'gateway-reading-writing',
          parts: [{
            sections: [{
              sectionTitle: 'Reading',
              questionType: 'prepare-reading-comprehension',
              questions: [question],
            }],
          }],
        }}
        submission={createSubmission({ '0-0-0-0': 'A' })}
      />
    );

    expect(screen.getByText('Prepare passage text.')).toBeInTheDocument();
    expect(screen.getByText('What is described?')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /A\. A book/ })).toBeChecked();
    expect(screen.queryByText(/renderer is not available yet/i)).not.toBeInTheDocument();
  });

  it('uses the edited Prepare part title and orange-red Reading badges', () => {
    render(
      <CambridgeStudentStyleReview
        test={{
          testType: 'prepare-reading-writing',
          parts: [{
            title: 'READING',
            examFormat: 'prepare-reading-writing-v2',
            sections: [{
              sectionTitle: 'READ THE PASSAGE',
              questionType: 'long-text-mc',
              questions: [{
                passage: '<p>Prepare reading passage.</p>',
                questions: [{
                  questionText: 'What did Anna do?',
                  options: ['A teacher', 'A journalist', 'A doctor'],
                  correctAnswer: 'B',
                }],
              }],
            }],
          }],
        }}
        submission={{
          testType: 'prepare-reading-writing',
          answers: { '0-0-0-0': 'B' },
          detailedResults: {},
        }}
      />
    );

    expect(screen.getByRole('heading', { level: 3, name: 'READING' })).toBeInTheDocument();
    expect(screen.getByText('1', { exact: true })).toHaveStyle({ backgroundColor: '#ea580c' });
    expect(screen.getByText('A', { exact: true })).toHaveStyle({ backgroundColor: '#ea580c' });
    expect(screen.queryByRole('heading', { level: 3, name: 'Part 1' })).not.toBeInTheDocument();
  });

  it('renders Prepare definition completion with the saved answer', () => {
    render(
      <CambridgeStudentStyleReview
        test={{
          testType: 'gateway-reading-writing',
          parts: [{
            sections: [{
              sectionTitle: 'Vocabulary',
              questionType: 'definition-completion',
              questions: [{
                instruction: 'Complete the word.',
                items: [{ questionText: 'a book that tells a story', correctAnswer: 'novel' }],
              }],
            }],
          }],
        }}
        submission={createSubmission({ '0-0-0-0': 'novel' })}
      />
    );

    expect(screen.getByText('a book that tells a story')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Question 1, complete the word' })).toHaveValue('ovel');
    expect(screen.queryByText(/renderer is not available yet/i)).not.toBeInTheDocument();
  });

  it('renders Prepare sentence transformations with saved answers and the section score note', () => {
    render(
      <CambridgeStudentStyleReview
        test={{
          testType: 'prepare-reading-writing',
          parts: [{
            examFormat: 'prepare-reading-writing-v2',
            sections: [{
              sectionTitle: 'Exercise 2',
              questionType: 'sentence-transformation',
              scoreNote: '___/2 (1 point per answer)',
              questions: [
                {
                  originalSentence: 'Harry’s bicycle is faster than mine.',
                  targetSentence: 'My bike ___ Harry’s.',
                  correctAnswer: 'is slower than',
                },
                {
                  originalSentence: 'I’m older than my brother.',
                  targetSentence: 'My brother isn’t ___ me.',
                  correctAnswer: 'as old as',
                },
              ],
            }],
          }],
        }}
        submission={{
          testType: 'prepare-reading-writing',
          answers: { '0-0-0': 'is slower than', '0-0-1': 'as old as' },
          detailedResults: {},
        }}
      />
    );

    const answerInputs = screen.getAllByPlaceholderText('...');
    expect(answerInputs).toHaveLength(2);
    expect(answerInputs[0]).toHaveValue('is slower than');
    expect(answerInputs[1]).toHaveValue('as old as');
    expect(answerInputs[0]).toHaveStyle({ backgroundColor: '#dcfce7' });
    expect(screen.getByText('___/2 (1 point per answer)')).toBeInTheDocument();
    expect(screen.queryByText(/renderer is not available yet/i)).not.toBeInTheDocument();
  });

  it('renders Prepare picture vocabulary with saved answers and the section score note', () => {
    render(
      <CambridgeStudentStyleReview
        test={{
          testType: 'prepare-reading-writing',
          parts: [{
            examFormat: 'prepare-reading-writing-v2',
            sections: [{
              sectionTitle: 'Exercise 5',
              questionType: 'picture-vocabulary-fill',
              scoreNote: '___/2 (1 point per answer)',
              questions: [{
                instruction: 'Write the correct sports.',
                example: { correctAnswer: 'play badminton' },
                items: [
                  { correctAnswer: 'go snowboarding' },
                  { correctAnswer: 'play ice hockey' },
                ],
              }],
            }],
          }],
        }}
        submission={{
          testType: 'prepare-reading-writing',
          answers: { '0-0-0-0': 'go snowboarding', '0-0-0-1': 'play ice hockey' },
          detailedResults: {},
        }}
      />
    );

    expect(screen.getByText('Write the correct sports.')).toBeInTheDocument();
    expect(screen.getByLabelText('Question 1, answer')).toHaveValue('go snowboarding');
    expect(screen.getByLabelText('Question 2, answer')).toHaveValue('play ice hockey');
    expect(screen.getByLabelText('Question 1, answer')).toHaveStyle({ background: '#dcfce7' });
    expect(screen.getByText('___/2 (1 point per answer)')).toBeInTheDocument();
    expect(screen.queryByText(/renderer is not available yet/i)).not.toBeInTheDocument();
  });

  it('uses orange-red question-number badges for Prepare inline-choice review', () => {
    render(
      <CambridgeStudentStyleReview
        test={{
          testType: 'prepare-reading-writing',
          parts: [{
            examFormat: 'prepare-reading-writing-v2',
            sections: [{
              sectionTitle: 'Exercise 1',
              questionType: 'inline-choice',
              questions: [{
                passage: '<p>Samantha usually (1) her sandals.</p>',
                blanks: [{
                  number: 1,
                  options: ['wears', 'wearing'],
                  correctAnswer: 'wears',
                }],
              }],
            }],
          }],
        }}
        submission={{
          testType: 'prepare-reading-writing',
          answers: { '0-0-0-0': 'wears' },
          detailedResults: {},
        }}
      />
    );

    expect(screen.getByText('1', { exact: true })).toHaveStyle({ backgroundColor: '#ea580c' });
  });

  it('renders the Exercise 6 score note using the shared Prepare footer style', () => {
    render(
      <CambridgeStudentStyleReview
        test={{
          testType: 'prepare-reading-writing',
          parts: [{
            examFormat: 'prepare-reading-writing-v2',
            sections: [{
              sectionTitle: 'Exercise 6',
              questionType: 'word-bank-adjective-formation',
              questions: [{
                instruction: 'Write the correct form.',
                wordBank: ['happy'],
                items: [{ questionText: 'They are {1}.', correctAnswer: 'happy' }],
                scoreNote: '___/4 (1 point per answer)',
              }],
            }],
          }],
        }}
        submission={{
          testType: 'prepare-reading-writing',
          answers: {},
          detailedResults: {},
        }}
      />
    );

    const scoreNote = screen.getByText('___/4 (1 point per answer)');
    expect(scoreNote).toHaveStyle({ color: '#92400e', textAlign: 'right', fontWeight: 600 });
    expect(screen.getAllByText('___/4 (1 point per answer)')).toHaveLength(1);
  });
});
