import React from 'react';
import { render, screen } from '@testing-library/react';
import SignMessageDisplay from '../SignMessageDisplay';

test('loads shared OneDrive sign images as direct image URLs', () => {
  render(
    <SignMessageDisplay
      question={{
        imageUrl: 'https://tenant-my.sharepoint.com/:i:/g/personal/example/sign.jpg?e=share-token',
        options: ['A. Option one'],
      }}
      questionNumber={1}
      onAnswerChange={() => {}}
      userAnswer=""
      submitted={false}
    />
  );

  expect(screen.getByAltText('Question 1')).toHaveAttribute(
    'src',
    'https://tenant-my.sharepoint.com/:i:/g/personal/example/sign.jpg?e=share-token&download=1'
  );
});
