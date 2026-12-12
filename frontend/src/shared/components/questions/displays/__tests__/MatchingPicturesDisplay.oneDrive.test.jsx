import React from 'react';
import { render, screen } from '@testing-library/react';
import MatchingPicturesDisplay from '../MatchingPicturesDisplay';

test('loads shared OneDrive links as direct image URLs', () => {
  render(
    <MatchingPicturesDisplay
      section={{
        questions: [{
          choices: [{
            id: 'A',
            label: 'a salad',
            imageUrl: 'https://tenant-my.sharepoint.com/:i:/g/personal/example/salad.jpg?e=share-token',
          }],
          prompts: [],
        }],
      }}
      startingNumber={1}
      answers={{}}
      submitted={false}
      onAnswerChange={() => {}}
    />
  );

  expect(screen.getByAltText('a salad')).toHaveAttribute(
    'src',
    'https://tenant-my.sharepoint.com/:i:/g/personal/example/salad.jpg?e=share-token&download=1'
  );
});
