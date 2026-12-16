import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DoReadingTest from '../DoReadingTest';

// jsdom không có scrollIntoView.
Element.prototype.scrollIntoView = jest.fn();

const readingTest = {
  id: 1,
  title: 'Sample Test',
  durationMinutes: 60,
  passages: [{
    passageTitle: 'Passage 1',
    sections: [{ questions: [{ questionNumber: 1, type: 'multiple-choice' }] }],
  }],
};

const ok = (body) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  localStorage.clear();
});

// Đồng hồ làm bài vẽ lại trang mỗi giây, lịch lưu định kỳ vẫn phải chạy.
test('saves answers to the server every 30 seconds while the clock is ticking', async () => {
  jest.useFakeTimers();
  localStorage.setItem('user', JSON.stringify({ id: 17, name: 'Student Test' }));
  localStorage.setItem('reading_test_1_answers:17', JSON.stringify({ q_1: 'A' }));
  const fetchMock = jest.spyOn(global, 'fetch').mockImplementation((url) => {
    if (String(url).includes('/autosave')) return ok({ submissionId: 5 });
    if (String(url).includes('/active')) return ok({ submission: null });
    return ok(readingTest);
  });
  const saves = () => fetchMock.mock.calls.filter(([url]) => String(url).includes('/autosave'));

  render(
    <MemoryRouter initialEntries={['/reading/1']}>
      <Routes><Route path="/reading/:id" element={<DoReadingTest />} /></Routes>
    </MemoryRouter>
  );
  fireEvent.click(await screen.findByRole('button', { name: /start test/i }));

  for (let second = 0; second < 35; second += 1) {
    await act(async () => { jest.advanceTimersByTime(1000); });
  }

  expect(saves()).toHaveLength(1);
});

// Tải lại trang giữa chừng: "đã bắt đầu" có ngay, mốc hết giờ được đọc sau.
test('keeps the clock running after the page is reloaded mid-test', async () => {
  jest.useFakeTimers();
  localStorage.setItem('reading_test_1_started:anon', 'true');
  localStorage.setItem('reading_test_1_expiresAt:anon', String(Date.now() + 3600 * 1000));
  jest.spyOn(global, 'fetch').mockImplementation(() => ok(readingTest));

  render(
    <MemoryRouter initialEntries={['/reading/1']}>
      <Routes><Route path="/reading/:id" element={<DoReadingTest />} /></Routes>
    </MemoryRouter>
  );

  for (let second = 0; second < 35; second += 1) {
    await act(async () => { jest.advanceTimersByTime(1000); });
  }

  expect(screen.getByText('59:25')).toBeInTheDocument();
});
