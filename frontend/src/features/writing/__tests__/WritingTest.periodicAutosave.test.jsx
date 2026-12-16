import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import WritingTest from '../pages/WritingTest';

jest.mock('react-split', () => ({ children }) => <div>{children}</div>);

const ok = (body) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  localStorage.clear();
});

// Đồng hồ làm bài vẽ lại trang mỗi giây, lịch lưu định kỳ vẫn phải chạy.
test('saves the draft to the server every 30 seconds while the clock is ticking', async () => {
  jest.useFakeTimers();
  localStorage.setItem('user', JSON.stringify({ id: 17, name: 'Student Test', role: 'student' }));
  localStorage.setItem('selectedTestId', '7');
  const fetchMock = jest.spyOn(window, 'fetch').mockImplementation((url) => {
    if (String(url).includes('/writing/draft/autosave')) return ok({});
    if (String(url).includes('/writing/draft/active')) return ok({ submission: null });
    return ok({ id: 7, title: 'Writing Test 7', task1: 'Task 1', task2: 'Task 2' });
  });
  const saves = () => fetchMock.mock.calls.filter(([url]) => String(url).includes('/draft/autosave'));

  render(
    <MemoryRouter initialEntries={['/writing']}>
      <Routes><Route path="/writing" element={<WritingTest />} /></Routes>
    </MemoryRouter>
  );
  fireEvent.click(await screen.findByRole('button', { name: /start test/i }));
  fireEvent.change(await screen.findByRole('textbox'), { target: { value: 'draft paragraph' } });

  for (let second = 0; second < 35; second += 1) {
    await act(async () => { jest.advanceTimersByTime(1000); });
  }

  expect(saves()).toHaveLength(1);
});
