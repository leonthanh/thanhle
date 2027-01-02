import React, { useCallback, useEffect, useState } from 'react';
import { useTheme } from '../../../shared/contexts/ThemeContext';
import { apiPath, authFetch } from '../../../shared/utils/api';

const BLUE = 'linear-gradient(135deg, #0f3f94 0%, #2563eb 100%)';
const RED_ORANGE = 'linear-gradient(135deg, #c42b1c 0%, #ef5a2b 100%)';

// Popup listing a student's completed tests, with a per-test Retake / Revoke action.
const StudentRetakeModal = ({ student, onClose, onNotice }) => {
  const { isDarkMode } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmTest, setConfirmTest] = useState(null);

  const colors = {
    text: isDarkMode ? '#f8fafc' : '#0f172a',
    muted: isDarkMode ? '#a7b5c9' : '#64748b',
    border: isDarkMode ? 'rgba(148, 163, 184, 0.22)' : '#dbe4f0',
    surface: isDarkMode ? '#0f172a' : '#ffffff',
  };
  const buttonStyle = (background) => ({
    padding: '9px 14px',
    border: 'none',
    borderRadius: 8,
    background,
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
  });
  const cell = { padding: '8px 10px', borderBottom: `1px solid ${colors.border}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authFetch(apiPath(`admin/students/${student.id}/attempts`));
      const payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.message || 'Could not load tests.');
      setData(payload);
    } catch (err) {
      setData(null);
      setError(err?.message || 'Could not load tests.');
    } finally {
      setLoading(false);
    }
  }, [student.id]);

  useEffect(() => {
    load();
  }, [load]);

  const changeRetake = async (test, method) => {
    setSaving(true);
    setError('');
    try {
      const res = await authFetch(apiPath(`admin/students/${student.id}/retake`), {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: test.scope, testId: test.testId, testType: test.testType }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.message || 'Could not update retake.');
      if (onNotice) onNotice(payload?.message || 'Updated.');
      await load();
    } catch (err) {
      setError(err?.message || 'Could not update retake.');
    } finally {
      setSaving(false);
      setConfirmTest(null);
    }
  };

  const tests = data?.tests || [];

  return (
    <div
      role="dialog"
      aria-label="Student tests"
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div style={{ position: 'relative', width: 'min(900px, 100%)', maxHeight: '85vh', display: 'flex', flexDirection: 'column', border: `1px solid ${colors.border}`, borderRadius: 14, padding: 16, background: colors.surface, color: colors.text, gap: 10, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <strong>Completed tests of {student.name} (default {data?.maxAttempts || 1} attempt per test)</strong>
          <button type="button" style={buttonStyle(RED_ORANGE)} onClick={onClose}>Close</button>
        </div>
        <div style={{ overflowY: 'auto', display: 'grid', gap: 10 }}>
          {error ? <div role="alert" style={{ color: '#b91c1c', fontWeight: 600 }}>{error}</div> : null}
          {loading ? <div style={{ color: colors.muted }}>Loading…</div> : null}
          {!loading && data && tests.length === 0 ? (
            <div style={{ color: colors.muted }}>This student has not completed any test yet.</div>
          ) : null}
          {tests.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 }}>
              <thead>
                <tr style={{ color: colors.muted }}>
                  {['Test', 'Last result', 'Last date', 'Attempts', ''].map((heading) => (
                    <th key={heading} style={cell}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tests.map((test) => (
                  <tr key={`${test.scope}-${test.testId}-${test.testType}`}>
                    <td style={cell}>
                      <div style={{ fontWeight: 700 }}>{test.title}</div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                        {[test.level, test.skill, test.subtype].filter(Boolean).map((tag) => (
                          <span key={tag} style={{ padding: '1px 8px', borderRadius: 999, background: isDarkMode ? '#1e293b' : '#e0e7ff', color: isDarkMode ? '#c7d2fe' : '#3730a3', fontSize: 12, fontWeight: 600 }}>{tag}</span>
                        ))}
                      </div>
                      <div style={{ color: colors.muted, fontSize: 12, marginTop: 3 }}>
                        {[test.classCode && `Class: ${test.classCode}`, test.teacherName && `Teacher: ${test.teacherName}`, `ID #${test.testId}`].filter(Boolean).join(' · ')}
                      </div>
                    </td>
                    <td style={cell}>{test.lastResult || '—'}</td>
                    <td style={cell}>{test.lastAt ? new Date(test.lastAt).toLocaleString() : '—'}</td>
                    <td style={cell}>{test.used}/{test.allowed}</td>
                    <td style={{ ...cell, textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {test.canRetake ? (
                        <button type="button" style={buttonStyle(BLUE)} disabled={saving} onClick={() => setConfirmTest(test)}>Retake</button>
                      ) : test.grants > 0 ? (
                        <button type="button" style={buttonStyle(RED_ORANGE)} disabled={saving} onClick={() => changeRetake(test, 'DELETE')}>Revoke retake</button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
        {confirmTest ? (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(15, 23, 42, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14 }}>
            <div role="alertdialog" aria-label="Confirm retake" style={{ background: colors.surface, borderRadius: 12, padding: 20, maxWidth: 420, display: 'grid', gap: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
              <strong>Allow {student.name} to retake “{confirmTest.title}”?</strong>
              <span style={{ color: colors.muted, fontSize: 13 }}>
                {[confirmTest.level, confirmTest.skill, confirmTest.classCode && `Class ${confirmTest.classCode}`, `ID #${confirmTest.testId}`].filter(Boolean).join(' · ')}. This adds exactly 1 extra attempt for this test only.
              </span>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" style={buttonStyle(RED_ORANGE)} onClick={() => setConfirmTest(null)} disabled={saving}>Cancel</button>
                <button type="button" style={buttonStyle(BLUE)} disabled={saving} onClick={() => changeRetake(confirmTest, 'POST')}>
                  {saving ? 'Saving...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default StudentRetakeModal;
