import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DoCambridgeReadingTestPage from '../DoCambridgeReadingTestPage';

const question = (text) => ({
  questionText: text,
  signText: `<p>${text}</p>`,
  options: ['Walk carefully', 'Run quickly'],
});

const readingTest = {
  id: 12,
  title: 'Cambridge Reading Runtime',
  testType: 'ket-reading',
  duration: 30,
  parts: [
    {
      title: 'Part 1',
      sections: [{ questionType: 'sign-message', questions: [question('First sign'), question('Second sign')] }],
    },
  ],
};

describe('Cambridge reading flags', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    localStorage.setItem('user', JSON.stringify({ id: 41, role: 'student' }));
    jest.spyOn(window, 'fetch').mockImplementation((url) => Promise.resolve(
      String(url).includes('/reading-tests/12')
        ? { ok: true, json: () => Promise.resolve(readingTest) }
        : { ok: false, status: 404, json: () => Promise.resolve({}) }
    ));
  });

  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });

  test('a flagged question shows on its part tab and in the submit dialog', async () => {
    render(
      <MemoryRouter initialEntries={['/cambridge/reading/12']}>
        <Routes>
          <Route path="/cambridge/reading/:id" element={<DoCambridgeReadingTestPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: /start test/i }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(screen.getByRole('button', { name: /flag question/i }));
    expect(screen.getByLabelText('1 flagged')).toBeInTheDocument();
    expect(screen.getByTitle(/^Question 1/)).toHaveClass('flagged');

    fireEvent.click(screen.getByRole('button', { name: /^submit/i }));
    expect(await screen.findByText('Flagged for review: 1')).toBeInTheDocument();
    expect(screen.getByText('Not answered yet: 2')).toBeInTheDocument();
  });
});
