import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminNavbar from '../AdminNavbar';

jest.mock('../../utils/api', () => ({
  apiPath: jest.fn((path) => path),
  authFetch: jest.fn((url, options) => global.fetch(url, options)),
  hostPath: jest.fn((path) => path),
  clearAuth: jest.fn(),
  getAuthHeaders: jest.fn(() => ({})),
  getStoredUser: jest.fn(),
}));

jest.mock('../../utils/cambridgeFeedback', () => ({
  hasResolvedSubmissionFeedback: jest.fn(() => false),
}));

jest.mock('../../utils/permissions', () => ({
  canManageCategory: jest.fn(() => true),
}));

const { getStoredUser } = require('../../utils/api');

describe('AdminNavbar auth sync', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn((url) => {
      if (String(url).includes('cambridge/submissions')) {
        return Promise.resolve({ ok: true, json: async () => ({ submissions: [] }) });
      }

      return Promise.resolve({ ok: true, json: async () => [] });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('updates the visible account label when auth data changes', async () => {
    getStoredUser.mockReturnValue({ id: 7, role: 'teacher', canManageTests: true });

    render(
      <MemoryRouter initialEntries={['/admin/writing-submissions']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    expect(await screen.findByText('Teacher')).toBeInTheDocument();
    expect(screen.queryByText('Admin')).not.toBeInTheDocument();

    getStoredUser.mockReturnValue({
      id: 7,
      name: 'Thanh Le',
      role: 'admin',
      canManageTests: true,
    });

    await act(async () => {
      window.dispatchEvent(new CustomEvent('auth:changed'));
    });

    await waitFor(() => {
      expect(screen.getByText('Thanh Le')).toBeInTheDocument();
    });
    const accountButton = screen.getByRole('button', { name: 'Thanh Le' });
    fireEvent.click(accountButton);
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile');
    expect(screen.getByText('Admin', { exact: true })).toBeInTheDocument();
  });

  test('links the Games navigation to the game library', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 1280;
    getStoredUser.mockReturnValue({
      id: 16,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/games']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      const link = await screen.findByRole('link', { name: 'Games' });
      expect(link).toHaveAttribute('href', '/games');
      expect(link).toHaveAttribute('aria-current', 'page');
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('shows Test activity under Reports without exposing Admin to teachers', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 1280;
    getStoredUser.mockReturnValue({
      id: 15,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/display-settings']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByRole('button', { name: 'Reports' }));
      const link = await screen.findByRole('link', { name: 'Test activity' });
      expect(link).toHaveAttribute('href', '/admin/display-settings');
      expect(link).toHaveAttribute('aria-current', 'page');
      expect(screen.queryByText('Admin')).not.toBeInTheDocument();
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('shows TA results under Reports only when the server grants report access', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 1280;
    getStoredUser.mockReturnValue({
      id: 17,
      name: 'TA Manager',
      phone: '0784511179',
      role: 'teacher',
    });
    global.fetch = jest.fn((url) => {
      if (String(url).includes('ta-assessments/report-access')) {
        return Promise.resolve({ ok: true, json: async () => ({ allowed: true }) });
      }
      if (String(url).includes('ta-assessments/admin-notifications')) {
        return Promise.resolve({ ok: true, json: async () => ({ notifications: [] }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/writing-submissions']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByRole('button', { name: 'Reports' }));
      expect(
        await screen.findByRole('link', { name: 'TA assessment results' })
      ).toHaveAttribute('href', '/admin/ta-assessment-results');
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('does not show TA results to teachers denied by the server', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 1280;
    getStoredUser.mockReturnValue({
      id: 18,
      name: 'Teacher',
      phone: '0784511178',
      role: 'teacher',
    });

    global.fetch = jest.fn((url) => {
      if (String(url).includes('ta-assessments/report-access')) {
        return Promise.resolve({ ok: true, json: async () => ({ allowed: false }) });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/writing-submissions']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByRole('button', { name: 'Reports' }));
      expect(await screen.findByRole('link', { name: 'Test activity' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'TA assessment results' })).not.toBeInTheDocument();
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('shows new TA attempts and lets managers send a handbook reminder', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 1280;
    getStoredUser.mockReturnValue({
      id: 19,
      name: 'TA Manager',
      phone: '0784511179',
      role: 'teacher',
    });
    global.fetch = jest.fn((url, options = {}) => {
      if (String(url).includes('ta-assessments/report-access')) {
        return Promise.resolve({ ok: true, json: async () => ({ allowed: true }) });
      }
      if (String(url).includes('ta-assessments/admin-notifications')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            notifications: [
              {
                id: 31,
                studentName: 'TA Student',
                studentPhone: '0901000000',
                attemptNumber: 2,
                score: 18,
                totalQuestions: 30,
                passed: false,
                submittedAt: '2026-12-01T10:00:00.000Z',
              },
            ],
          }),
        });
      }
      if (String(url).includes('/reminder') && options.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ reminderAt: '2026-12-01T10:10:00.000Z' }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/writing-submissions']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByTitle('Pending submissions'));
      fireEvent.click(await screen.findByRole('button', { name: /TA Student/ }));
      expect(await screen.findByText(/Lần 2 · CHƯA ĐẠT · 18\/30/)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Nhắc TA đọc sổ tay' }));
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'ta-assessments/attempts/31/reminder',
          expect.objectContaining({ method: 'POST' })
        );
      });
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('shows Prepare navigation inside the Tests drawer', async () => {
    getStoredUser.mockReturnValue({
      id: 8,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });

    render(
      <MemoryRouter initialEntries={['/prepare/submissions']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Tests' }));
    const drawer = await screen.findByRole('dialog', { name: 'Tests menu' });
    const prepareTab = within(drawer).getByRole('button', { name: 'Prepare' });
    expect(prepareTab).toBeInTheDocument();
    fireEvent.click(prepareTab);
    fireEvent.click(within(drawer).getByRole('button', { name: 'Submissions' }));
    expect(within(drawer).getByText('Prepare submissions')).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: 'View submissions' })).toHaveAttribute(
      'href',
      '/prepare/submissions'
    );
  });

  test('switches the desktop General drawer between Create and Submissions', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 1280;
    getStoredUser.mockReturnValue({
      id: 12,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/general-submissions']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByRole('button', { name: 'Tests' }));
      const drawer = await screen.findByRole('dialog', { name: 'Tests menu' });
      fireEvent.click(within(drawer).getByRole('button', { name: 'General' }));

      fireEvent.click(within(drawer).getByRole('button', { name: 'Create' }));
      expect(
        within(drawer).getByRole('link', { name: /Reading & Writing/ })
      ).toHaveAttribute('href', '/admin/create-general-reading');
      expect(
        within(drawer).getByRole('link', { name: 'Listening' })
      ).toHaveAttribute('href', '/admin/create-general-listening');

      fireEvent.click(within(drawer).getByRole('button', { name: 'Submissions' }));
      expect(
        within(drawer).getByRole('link', { name: 'View submissions' })
      ).toHaveAttribute('href', '/admin/general-submissions');
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('shows General submissions when switching tabs in the mobile drawer', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 900;
    getStoredUser.mockReturnValue({
      id: 13,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/progress-reports']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByRole('button', { name: 'Open menu' }));
      const drawer = await screen.findByRole('dialog');
      fireEvent.click(within(drawer).getByRole('button', { name: 'Tests' }));
      fireEvent.click(within(drawer).getByRole('button', { name: 'General' }));
      const submissionTabs = within(drawer).getAllByRole('button', { name: 'Submissions' });
      fireEvent.click(submissionTabs[submissionTabs.length - 1]);

      expect(
        within(drawer).getByRole('link', { name: 'View submissions' })
      ).toHaveAttribute('href', '/admin/general-submissions');
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('uses the vertical navigation drawer at tablet widths and shows teacher sections', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 900;
    getStoredUser.mockReturnValue({
      id: 10,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/progress-reports']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByRole('button', { name: 'Open menu' }));
      const drawer = await screen.findByRole('dialog');

      for (const section of ['Tests', 'Games', 'Submissions', 'Reports', 'Account']) {
        expect(within(drawer).getByRole('button', { name: section })).toBeInTheDocument();
      }
      expect(within(drawer).getByRole('button', { name: 'Games' })).toBeEnabled();

      fireEvent.click(within(drawer).getByRole('button', { name: 'Reports' }));
      expect(within(drawer).getByRole('link', { name: 'Test activity' })).toHaveAttribute(
        'href',
        '/admin/display-settings'
      );
      expect(within(drawer).getByRole('link', { name: 'Star Edu' })).toHaveAttribute(
        'href',
        '/admin/progress-reports?report=general'
      );
      expect(within(drawer).getByRole('link', { name: 'IELTS' })).toHaveAttribute(
        'href',
        '/admin/progress-reports?report=ielts'
      );
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('shows the Star Edu and IELTS choices in the desktop Progress Reports dropdown', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 1280;
    getStoredUser.mockReturnValue({
      id: 14,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/progress-reports?report=ielts']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      const reportsToggle = await screen.findByRole('button', { name: 'Reports' });
      fireEvent.click(reportsToggle);

      expect(screen.getByRole('link', { name: 'Star Edu' })).toHaveAttribute(
        'href',
        '/admin/progress-reports?report=general'
      );
      expect(screen.getByRole('link', { name: 'IELTS' })).toHaveAttribute(
        'href',
        '/admin/progress-reports?report=ielts'
      );
      expect(screen.getByRole('link', { name: 'IELTS' })).toHaveAttribute(
        'aria-current',
        'page'
      );
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('keeps exam levels available from the Tests drawer', async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 900;
    getStoredUser.mockReturnValue({
      id: 11,
      name: 'Teacher',
      role: 'teacher',
      canManageTests: true,
    });
    global.fetch = jest.fn((url) => {
      if (String(url).includes('exam-levels')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            { code: 'prepare', name: 'Prepare' },
            { code: 'gateway', name: 'Gateway' },
          ],
        });
      }

      if (String(url).includes('cambridge/submissions')) {
        return Promise.resolve({ ok: true, json: async () => ({ submissions: [] }) });
      }

      return Promise.resolve({ ok: true, json: async () => [] });
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/progress-reports']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    try {
      fireEvent.click(await screen.findByRole('button', { name: 'Open menu' }));
      const drawer = await screen.findByRole('dialog');
      fireEvent.click(within(drawer).getByRole('button', { name: 'Tests' }));
      const testsDrawer = within(drawer).getByRole('region', { name: 'Tests navigation' });
      fireEvent.click(within(testsDrawer).getByRole('button', { name: 'All' }));
      expect(within(testsDrawer).getByRole('link', { name: 'All tests' })).toHaveAttribute(
        'href',
        '/select-test'
      );
      expect(within(testsDrawer).getByRole('link', { name: 'Gateway' })).toHaveAttribute(
        'href',
        '/exam-levels/gateway'
      );
      fireEvent.click(within(drawer).getByRole('button', { name: 'Prepare' }));
      expect(within(drawer).getByRole('button', { name: 'Prepare' })).toBeInTheDocument();
    } finally {
      unmount();
      window.innerWidth = originalWidth;
    }
  });

  test('shows pending notifications only for tests created by the current teacher', async () => {
    getStoredUser.mockReturnValue({
      id: 9,
      name: 'Thanh Le',
      role: 'teacher',
      canManageTests: true,
    });

    global.fetch = jest.fn((url) => {
      if (String(url).includes('writing/list')) {
        return Promise.resolve({
          ok: true,
          json: async () => ([
            {
              id: 11,
              userName: 'Student Writing Match',
              userPhone: '0901',
              createdAt: '2026-05-21T10:00:00.000Z',
              WritingTest: { teacherName: 'Thanh Le', testType: 'writing' },
            },
            {
              id: 12,
              userName: 'Student Writing Other',
              userPhone: '0902',
              createdAt: '2026-05-21T09:00:00.000Z',
              WritingTest: { teacherName: 'Other Teacher', testType: 'writing' },
            },
          ]),
        });
      }

      if (String(url).includes('reading-submissions/admin/list')) {
        return Promise.resolve({
          ok: true,
          json: async () => ([
            {
              id: 21,
              userName: 'Student Reading Match',
              userPhone: '0903',
              createdAt: '2026-05-21T08:00:00.000Z',
              teacherName: 'Thanh Le',
            },
            {
              id: 22,
              userName: 'Student Reading Other',
              userPhone: '0904',
              createdAt: '2026-05-21T07:00:00.000Z',
              teacherName: 'Other Teacher',
            },
          ]),
        });
      }

      if (String(url).includes('listening-submissions/admin/list')) {
        return Promise.resolve({
          ok: true,
          json: async () => ([
            {
              id: 31,
              userName: 'Student Listening Match',
              userPhone: '0905',
              createdAt: '2026-05-21T06:00:00.000Z',
              teacherName: 'Thanh Le',
            },
          ]),
        });
      }

      if (String(url).includes('cambridge/submissions')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            submissions: [
              {
                id: 41,
                studentName: 'Student Orange Match',
                studentPhone: '0906',
                createdAt: '2026-05-21T05:00:00.000Z',
                teacherName: 'Thanh Le',
              },
              {
                id: 42,
                studentName: 'Student Orange Other',
                studentPhone: '0907',
                createdAt: '2026-05-21T04:00:00.000Z',
                teacherName: 'Other Teacher',
              },
            ],
          }),
        });
      }

      return Promise.resolve({ ok: true, json: async () => [] });
    });

    render(
      <MemoryRouter initialEntries={['/admin/reading-submissions']}>
        <AdminNavbar />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('4', { selector: '.adminNavbar__badge' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Pending submissions'));

    expect(await screen.findByText('Student Writing Match')).toBeInTheDocument();
    expect(screen.getByText('Student Reading Match')).toBeInTheDocument();
    expect(screen.getByText('Student Listening Match')).toBeInTheDocument();
    expect(screen.getByText('Student Orange Match')).toBeInTheDocument();
    expect(screen.queryByText('Student Writing Other')).not.toBeInTheDocument();
    expect(screen.queryByText('Student Reading Other')).not.toBeInTheDocument();
    expect(screen.queryByText('Student Orange Other')).not.toBeInTheDocument();
  });
});