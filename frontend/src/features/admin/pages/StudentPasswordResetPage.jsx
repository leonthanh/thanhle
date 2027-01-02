import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from '../../../shared/components/AdminNavbar';
import AdminStickySidebarLayout, {
  AdminSidebarNavList,
  AdminSidebarPanel,
  buildAdminWorkspaceLinks,
} from '../components/AdminStickySidebarLayout';
import { useTheme } from '../../../shared/contexts/ThemeContext';
import { useDisplaySettings } from '../../../shared/contexts/DisplaySettingsContext';
import { apiPath, authFetch } from '../../../shared/utils/api';
import StudentRetakeModal from '../components/StudentRetakeModal';

const StudentPasswordResetPage = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { displayLabels } = useDisplaySettings();
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [target, setTarget] = useState(null);
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [permissions, setPermissions] = useState({ canResetPasswords: false, canManageAttempts: false });
  const [attemptsTarget, setAttemptsTarget] = useState(null);
  const [attemptsValue, setAttemptsValue] = useState('1');
  const [testsTarget, setTestsTarget] = useState(null);

  const colors = {
    text: isDarkMode ? '#f8fafc' : '#0f172a',
    muted: isDarkMode ? '#a7b5c9' : '#64748b',
    border: isDarkMode ? 'rgba(148, 163, 184, 0.22)' : '#dbe4f0',
    surface: isDarkMode ? '#0f172a' : '#ffffff',
  };
  const inputStyle = {
    padding: '9px 12px',
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    background: colors.surface,
    color: colors.text,
    fontSize: 14,
  };
  const buttonStyle = {
    padding: '9px 14px',
    border: 'none',
    borderRadius: 8,
    background: '#2563eb',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
  };

  const loginButtonStyle = {
    ...buttonStyle,
    background: 'linear-gradient(135deg, #0f3f94 0%, #2563eb 100%)',
    boxShadow: '0 6px 14px rgba(37, 99, 235, 0.18)',
  };
  const orangeButtonStyle = {
    ...buttonStyle,
    background: 'linear-gradient(135deg, #d45512 0%, #ff8a34 100%)',
  };
  const closeButtonStyle = {
    ...buttonStyle,
    background: 'linear-gradient(135deg, #c42b1c 0%, #ef5a2b 100%)',
  };

  const overlayStyle = {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    background: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  };
  const modalCardStyle = {
    width: 'min(420px, 100%)',
    display: 'grid',
    gap: 12,
    padding: 20,
    borderRadius: 14,
    border: `1px solid ${colors.border}`,
    background: colors.surface,
    boxSizing: 'border-box',
  };

  const loadStudents = useCallback(async (query) => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch(apiPath(`admin/students?search=${encodeURIComponent(query)}`));
      const payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.message || 'Could not load students.');
      setStudents(Array.isArray(payload?.students) ? payload.students : []);
      if (payload?.permissions) setPermissions(payload.permissions);
    } catch (err) {
      setStudents([]);
      setError(err?.message || 'Could not load students.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search, loadStudents]);

  const openTests = (student) => {
    setTestsTarget(student);
    setTarget(null);
    setAttemptsTarget(null);
    setNotice('');
  };

  const openReset = (student) => {
    setTarget(student);
    setTestsTarget(null);
    setAttemptsTarget(null);
    setPassword('');
    setNotice('');
    setError('');
  };

  const openAttempts = (student) => {
    setAttemptsTarget(student);
    setAttemptsValue(String(student.maxAttemptsPerTest || 1));
    setTarget(null);
    setNotice('');
    setError('');
  };

  const saveAttempts = async () => {
    const value = Number.parseInt(attemptsValue, 10);
    if (!Number.isFinite(value) || value < 1) {
      setError('Enter a whole number of 1 or more.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await authFetch(apiPath(`admin/students/${attemptsTarget.id}/max-attempts`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxAttemptsPerTest: value }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.message || 'Could not update attempts.');
      setStudents((rows) => rows.map((row) => (
        row.id === attemptsTarget.id ? { ...row, maxAttemptsPerTest: payload.maxAttemptsPerTest } : row
      )));
      setNotice(payload?.message || 'Attempts updated.');
      setAttemptsTarget(null);
    } catch (err) {
      setError(err?.message || 'Could not update attempts.');
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    if (password.length < 6) {
      setError('Minimum 6 characters.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await authFetch(apiPath(`admin/students/${target.id}/password`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: password }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.message || 'Could not reset password.');
      setNotice(payload?.message || 'Password updated.');
      setTarget(null);
      setPassword('');
    } catch (err) {
      setError(err?.message || 'Could not reset password.');
    } finally {
      setSaving(false);
    }
  };

  const workspaceLinks = buildAdminWorkspaceLinks(navigate, 'student-passwords', undefined, 'admin', displayLabels);

  return (
    <>
      <AdminNavbar />
      <div className="admin-page admin-submission-page" style={{ width: '100%', padding: '30px 16px', boxSizing: 'border-box' }}>
        <AdminStickySidebarLayout
          sidebarContent={(
            <AdminSidebarPanel eyebrow="Workspace" title="Quick links" meta="Quick switch" className="admin-side-layout__panel--access">
              <AdminSidebarNavList items={workspaceLinks} ariaLabel="Admin workspace pages" />
            </AdminSidebarPanel>
          )}
        >
          <div style={{ display: 'grid', gap: 14, color: colors.text }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 24 }}>Student tools</h1>
              <p style={{ margin: '6px 0 0', color: colors.muted, fontSize: 14 }}>
                Search a student by name, phone or email. Depending on the access granted by the admin, you can reset their password or change how many times they may take each test. Only student accounts are listed.
              </p>
            </div>

            <input
              aria-label="Search students"
              placeholder="Search by name, phone or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{ ...inputStyle, maxWidth: 420 }}
            />

            {notice ? <div role="status" style={{ color: '#15803d', fontWeight: 600 }}>{notice}</div> : null}
            {error ? <div role="alert" style={{ color: '#b91c1c', fontWeight: 600 }}>{error}</div> : null}

            <div style={{ border: `1px solid ${colors.border}`, borderRadius: 12, overflowX: 'auto', background: colors.surface }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
                <thead>
                  <tr style={{ color: colors.muted }}>
                    {['Name', 'Phone', 'Email', 'Max attempts', ''].map((heading) => (
                      <th key={heading} style={{ padding: '10px 12px', borderBottom: `1px solid ${colors.border}` }}>{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: 14, color: colors.muted }}>
                        {loading ? 'Loading…' : 'No students found.'}
                      </td>
                    </tr>
                  ) : students.map((student) => (
                    <tr key={student.id}>
                      <td style={{ padding: '10px 12px', borderBottom: `1px solid ${colors.border}` }}>{student.name}</td>
                      <td style={{ padding: '10px 12px', borderBottom: `1px solid ${colors.border}` }}>{student.phone || '—'}</td>
                      <td style={{ padding: '10px 12px', borderBottom: `1px solid ${colors.border}` }}>{student.email || '—'}</td>
                      <td style={{ padding: '10px 12px', borderBottom: `1px solid ${colors.border}` }}>{student.maxAttemptsPerTest || 1}</td>
                      <td style={{ padding: '10px 12px', borderBottom: `1px solid ${colors.border}`, textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {permissions.canManageAttempts ? (
                          <button type="button" style={{ ...loginButtonStyle, marginRight: 6 }} onClick={() => openTests(student)}>Tests / Retake</button>
                        ) : null}
                        {permissions.isAdmin ? (
                          <button type="button" style={{ ...orangeButtonStyle, marginRight: 6 }} onClick={() => openAttempts(student)}>Set attempts</button>
                        ) : null}
                        {permissions.canResetPasswords ? (
                          <button type="button" style={orangeButtonStyle} onClick={() => openReset(student)}>Reset password</button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {testsTarget ? (
              <StudentRetakeModal student={testsTarget} onClose={() => setTestsTarget(null)} onNotice={setNotice} />
            ) : null}

            {attemptsTarget ? (
              <div role="dialog" aria-label="Set attempts" style={overlayStyle} onClick={(event) => event.target === event.currentTarget && setAttemptsTarget(null)}>
                <div style={modalCardStyle}>
                  <strong>Max attempts per test for {attemptsTarget.name}</strong>
                  <input
                    type="number"
                    min="1"
                    autoFocus
                    value={attemptsValue}
                    onChange={(event) => setAttemptsValue(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && saveAttempts()}
                    style={inputStyle}
                  />
                  {error ? <div role="alert" style={{ color: '#b91c1c', fontWeight: 600, fontSize: 13 }}>{error}</div> : null}
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button type="button" style={closeButtonStyle} onClick={() => setAttemptsTarget(null)} disabled={saving}>Cancel</button>
                    <button type="button" style={loginButtonStyle} onClick={saveAttempts} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                  </div>
                </div>
              </div>
            ) : null}

            {target ? (
              <div role="dialog" aria-label="Reset password" style={overlayStyle} onClick={(event) => event.target === event.currentTarget && setTarget(null)}>
                <div style={modalCardStyle}>
                  <strong>Reset password for {target.name} ({target.phone || target.email})</strong>
                  <input
                    type="password"
                    autoFocus
                    placeholder="New password (min. 6 characters)"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && savePassword()}
                    style={inputStyle}
                  />
                  {error ? <div role="alert" style={{ color: '#b91c1c', fontWeight: 600, fontSize: 13 }}>{error}</div> : null}
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button type="button" style={closeButtonStyle} onClick={() => setTarget(null)} disabled={saving}>Cancel</button>
                    <button type="button" style={loginButtonStyle} onClick={savePassword} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </AdminStickySidebarLayout>
      </div>
    </>
  );
};

export default StudentPasswordResetPage;
