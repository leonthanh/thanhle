import React from 'react';
import PREPARE_WRITING_RUBRIC from '../../../config/prepareWritingRubric';

const PrepareWritingRubricEditor = ({ rubric, onChange }) => {
  const items = Array.isArray(rubric) && rubric.length ? rubric : PREPARE_WRITING_RUBRIC;
  const total = items.reduce((sum, item) => sum + (Number(item?.points) || 0), 0);
  const isValid = items.every((item) => String(item?.criterion || '').trim() && Number(item?.points) > 0) &&
    Math.abs(total - 10) < 0.001;

  const updateItem = (index, field, value) => {
    onChange(items.map((item, itemIndex) => (
      itemIndex === index
        ? { ...item, [field]: field === 'points' ? (value === '' ? '' : Number(value)) : value }
        : item
    )));
  };

  return (
    <section aria-label="Chỉnh sửa Prepare Writing rubric" style={styles.container}>
      <strong style={styles.title}>Prepare Writing rubric — tùy chỉnh trên 10 điểm</strong>
      <p style={styles.help}>
        Sửa tên tiêu chí và điểm theo đề của giáo viên. Tổng điểm các tiêu chí phải bằng 10.
      </p>
      <div style={styles.items}>
        {items.map((item, index) => (
          <div key={index} style={styles.row}>
            <label style={styles.criterionField}>
              <span style={styles.label}>Tiêu chí {index + 1}</span>
              <input
                type="text"
                aria-label={`Tên tiêu chí ${index + 1}`}
                value={item?.criterion || ''}
                onChange={(event) => updateItem(index, 'criterion', event.target.value)}
                placeholder="Ví dụ: Task Achievement"
                style={styles.input}
              />
            </label>
            <label style={styles.pointsField}>
              <span style={styles.label}>Điểm</span>
              <input
                type="number"
                aria-label={`Điểm tiêu chí ${index + 1}`}
                min="0.5"
                max="10"
                step="0.5"
                value={item?.points ?? ''}
                onChange={(event) => updateItem(index, 'points', event.target.value)}
                style={styles.input}
              />
            </label>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              disabled={items.length <= 1}
              aria-label={`Xóa tiêu chí ${index + 1}`}
              style={{ ...styles.removeButton, opacity: items.length <= 1 ? 0.45 : 1 }}
            >
              Xóa
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, { criterion: '', points: 0.5 }])}
        style={styles.addButton}
      >
        + Thêm tiêu chí
      </button>
      <div role="status" style={{ ...styles.total, color: isValid ? '#166534' : '#b91c1c' }}>
        Tổng rubric: {Number(total.toFixed(2))}/10 điểm{isValid ? '' : ' — cần đủ tên tiêu chí và tổng bằng 10'}
      </div>
    </section>
  );
};

const styles = {
  container: { marginTop: 16, padding: 14, border: '1px solid #cbd5e1', borderRadius: 8, background: '#f8fafc' },
  title: { display: 'block', color: '#1f2937', fontSize: 14 },
  help: { margin: '6px 0 12px', color: '#64748b', fontSize: 12 },
  items: { display: 'grid', gap: 8 },
  row: { display: 'flex', alignItems: 'end', gap: 8 },
  criterionField: { flex: 1 },
  pointsField: { width: 100 },
  label: { display: 'block', marginBottom: 4, color: '#475569', fontSize: 11 },
  input: { width: '100%', boxSizing: 'border-box', padding: '7px 9px', border: '1px solid #cbd5e1', borderRadius: 5, background: '#fff' },
  removeButton: { padding: '7px 10px', border: 0, borderRadius: 5, background: '#fee2e2', color: '#b91c1c', fontWeight: 600, cursor: 'pointer' },
  addButton: { marginTop: 10, padding: '7px 10px', border: 0, borderRadius: 5, background: '#dbeafe', color: '#1d4ed8', fontWeight: 700, cursor: 'pointer' },
  total: { marginTop: 10, fontSize: 12, fontWeight: 700 },
};

export default PrepareWritingRubricEditor;
