import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import StudentNavbar from '../StudentNavbar';

describe('StudentNavbar profile navigation', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 5, name: 'test', phone: '0901000000', role: 'student' })
    );

    global.fetch = jest.fn((url) => {
      if (String(url).includes('ta-assessments/eligibility')) {
        return Promise.resolve({ ok: true, json: async () => ({ eligible: true }) });
      }
      if (String(url).includes('ta-assessments/my-notifications')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ notifications: [] }),
        });
      }
      if (String(url).includes('writing/list')) {
        return Promise.resolve({ ok: true, json: async () => [] });
      }

      if (String(url).includes('unseen-count')) {
        return Promise.resolve({ ok: true, json: async () => ({ count: 0 }) });
      }

      return Promise.resolve({ ok: true, json: async () => [] });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    localStorage.clear();
    sessionStorage.clear();
  });

  test('opens the account menu and navigates to the self profile page', async () => {
    render(
      <MemoryRouter initialEntries={['/select-test?platform=orange&type=ket&tab=listening']}>
        <Routes>
          <Route
            path="/select-test"
            element={
              <>
                <StudentNavbar />
                <div>Test hub</div>
              </>
            }
          />
          <Route path="/profile" element={<div>Profile Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Account: test' }));
    const profileLink = await screen.findByRole('menuitem', { name: 'Profile' });
    expect(profileLink).toHaveAttribute('href', '/profile');

    fireEvent.click(profileLink);

    await waitFor(() => {
      expect(screen.getByText('Profile Page')).toBeInTheDocument();
    });
  });

  test('places student notifications and My Feedback beside the account menu', async () => {
    render(
      <MemoryRouter initialEntries={['/select-test']}>
        <Routes>
          <Route path="/select-test" element={<StudentNavbar />} />
          <Route path="/profile" element={<div>Profile Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    const accountButton = await screen.findByRole('button', { name: 'Account: test' });
    const actionGroup = screen.getByRole('group', {
      name: 'Account and notifications',
    });

    expect(
      await within(actionGroup).findByRole('button', { name: 'Thông báo TA' })
    ).toBeInTheDocument();
    expect(
      within(actionGroup).getByRole('button', { name: 'My Feedback' })
    ).toBeInTheDocument();
    expect(accountButton).toBeInTheDocument();

    fireEvent.click(accountButton);
    expect(await screen.findByRole('menu', { name: 'Account menu' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Log Out' })).toBeInTheDocument();
  });

  test('shows an active Games link for students', async () => {
    render(
      <MemoryRouter initialEntries={['/games']}>
        <Routes>
          <Route
            path="/games"
            element={
              <>
                <StudentNavbar />
                <div>Games Page</div>
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    const gamesLink = await screen.findByRole('link', { name: 'Games' });
    expect(gamesLink).toHaveAttribute('href', '/games');
    expect(gamesLink).toHaveAttribute('aria-current', 'page');
  });

  test('shows the TA Handbook Test link for student-role accounts', async () => {
    render(
      <MemoryRouter initialEntries={['/select-test']}>
        <Routes>
          <Route path="/select-test" element={<StudentNavbar />} />
          <Route path="/ta-assessment" element={<div>TA assessment</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByRole('link', { name: 'TA Handbook Test' })).toHaveAttribute(
      'href',
      '/ta-assessment'
    );
  });

  test('shows TA result and manager reminder notifications with a retry action', async () => {
    global.fetch = jest.fn((url) => {
      if (String(url).includes('ta-assessments/eligibility')) {
        return Promise.resolve({ ok: true, json: async () => ({ eligible: true }) });
      }
      if (String(url).includes('my-notifications/55/seen')) {
        return Promise.resolve({ ok: true, json: async () => ({ seen: true }) });
      }
      if (
        String(url).includes('ta-assessments/my-notifications') &&
        !String(url).includes('/seen')
      ) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            notifications: [
              {
                id: 55,
                attemptNumber: 2,
                score: 11,
                totalQuestions: 30,
                percentage: 36.7,
                passed: false,
                managerReminderAt: '2026-12-01T10:00:00.000Z',
                isUnread: true,
              },
            ],
          }),
        });
      }
      if (String(url).includes('writing/list')) {
        return Promise.resolve({ ok: true, json: async () => [] });
      }
      if (String(url).includes('unseen-count')) {
        return Promise.resolve({ ok: true, json: async () => ({ count: 0 }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    render(
      <MemoryRouter initialEntries={['/select-test']}>
        <Routes>
          <Route
            path="/select-test"
            element={
              <>
                <StudentNavbar />
                <div>Test hub</div>
              </>
            }
          />
          <Route path="/ta-assessment" element={<div>TA assessment page</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(
      await screen.findByRole('button', { name: 'Thông báo TA, 1 chưa đọc' })
    );
    expect(await screen.findByText(/Lần 2 · CHƯA ĐẠT/)).toBeInTheDocument();
    expect(
      screen.getByText('Quản lý nhắc anh/chị đọc lại Sổ tay Trợ giảng.')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Làm lại' }));
    expect(await screen.findByText('TA assessment page')).toBeInTheDocument();
  });

  test('hides the TA Handbook Test link when the account phone is not authorized', async () => {
    global.fetch = jest.fn((url) => {
      if (String(url).includes('ta-assessments/eligibility')) {
        return Promise.resolve({ ok: true, json: async () => ({ eligible: false }) });
      }
      if (String(url).includes('writing/list')) {
        return Promise.resolve({ ok: true, json: async () => [] });
      }
      if (String(url).includes('unseen-count')) {
        return Promise.resolve({ ok: true, json: async () => ({ count: 0 }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    render(
      <MemoryRouter initialEntries={['/select-test']}>
        <Routes>
          <Route path="/select-test" element={<StudentNavbar />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        global.fetch.mock.calls.some(([url]) =>
          String(url).includes('ta-assessments/eligibility')
        )
      ).toBe(true);
    });
    expect(screen.queryByRole('link', { name: 'TA Handbook Test' })).not.toBeInTheDocument();
  });

  test('does not show the TA assessment link for non-student roles', async () => {
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 8, name: 'Teacher', phone: '0901000000', role: 'teacher' })
    );

    render(
      <MemoryRouter initialEntries={['/select-test']}>
        <Routes>
          <Route path="/select-test" element={<StudentNavbar />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByRole('link', { name: 'TA Handbook Test' })).not.toBeInTheDocument();
  });

  test('groups test levels in Tests and includes Prepare', async () => {
    global.fetch = jest.fn((url) => {
      if (String(url).includes('ta-assessments/eligibility')) {
        return Promise.resolve({ ok: true, json: async () => ({ eligible: true }) });
      }
      if (String(url).includes('ta-assessments/my-notifications')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ notifications: [] }),
        });
      }
      if (String(url).includes('exam-levels')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            { code: 'prepare', name: 'Prepare' },
            { code: 'extra-level', name: 'Extra Level' },
          ],
        });
      }
      if (String(url).includes('writing/list')) {
        return Promise.resolve({ ok: true, json: async () => [] });
      }
      if (String(url).includes('unseen-count')) {
        return Promise.resolve({ ok: true, json: async () => ({ count: 0 }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    render(
      <MemoryRouter initialEntries={['/select-test?platform=prepare']}>
        <Routes>
          <Route path="/select-test" element={<StudentNavbar />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Tests' }));
    const menu = screen.getByRole('menu', { name: 'Test levels' });
    for (const level of ['IX', 'Gateway', 'Prepare', 'Orange', 'General', 'Extra Level']) {
      expect(within(menu).getByRole('menuitem', { name: level })).toBeInTheDocument();
    }
    expect(within(menu).getByRole('menuitem', { name: 'IX' }).getAttribute('href'))
      .toContain('platform=ix');
    expect(within(menu).getByRole('menuitem', { name: 'Prepare' })).toHaveAttribute(
      'href',
      '/select-test?platform=prepare&tab=reading-writing'
    );
    expect(within(menu).getByRole('menuitem', { name: 'Prepare' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(within(menu).getByRole('menuitem', { name: 'Extra Level' })).toHaveAttribute(
      'href',
      '/exam-levels/extra-level'
    );
    expect(await screen.findByRole('link', { name: 'TA Handbook Test' })).toHaveAttribute(
      'href',
      '/ta-assessment'
    );
  });

  test('mobile navigation keeps Tests, Games, TA Handbook Test and My Feedback together', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 390;

    try {
      render(
        <MemoryRouter initialEntries={['/select-test']}>
          <Routes>
            <Route path="/select-test" element={<StudentNavbar />} />
          </Routes>
        </MemoryRouter>
      );

      fireEvent.click(await screen.findByRole('button', { name: 'Open menu' }));
      const drawer = await screen.findByRole('dialog');
      for (const label of ['Tests', 'Games', 'TA Handbook Test', 'My Feedback']) {
        expect(within(drawer).getByRole('button', { name: label })).toBeInTheDocument();
      }
      fireEvent.click(within(drawer).getByRole('button', { name: 'Tests' }));
      expect(within(drawer).getByText('Test levels')).toBeInTheDocument();
      expect(within(drawer).getByRole('link', { name: /^Prepare/ })).toHaveAttribute(
        'href',
        '/select-test?platform=prepare&tab=reading-writing'
      );
    } finally {
      window.innerWidth = originalWidth;
    }
  });
});