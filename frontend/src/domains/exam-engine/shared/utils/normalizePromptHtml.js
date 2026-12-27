export const normalizeQuillPromptHtml = (source = '') => {
  const html = String(source || '').trim();
  if (!html) return '';

  const fallbackCleanup = (value) => {
    let cleaned = String(value || '');
    cleaned = cleaned.replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '');
    cleaned = cleaned.replace(/<p><\/p>/gi, '');
    cleaned = cleaned.replace(/<p>\s*<\/p>/gi, '');
    cleaned = cleaned.replace(/(<br\s*\/?>\s*){2,}/gi, '<br>');
    return cleaned.trim();
  };

  if (typeof DOMParser === 'undefined') {
    return fallbackCleanup(html);
  }

  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');

    doc.querySelectorAll('img').forEach((img) => {
      const src = String(img.getAttribute('src') || '').trim();
      if (!src) {
        img.remove();
      }
    });

    doc.querySelectorAll('p').forEach((paragraph) => {
      const text = String(paragraph.textContent || '').replace(/\u00a0/g, ' ').trim();
      const hasMedia = paragraph.querySelector('img, video, audio');
      const brCount = paragraph.querySelectorAll('br').length;

      if (!text && !hasMedia && (brCount > 0 || paragraph.children.length === 0)) {
        paragraph.remove();
      }
    });

    return fallbackCleanup(doc.body.innerHTML);
  } catch {
    return fallbackCleanup(html);
  }
};

// Quill drops leading/repeated spaces and tabs when it reloads saved HTML,
// so turn them into non-breaking spaces before the notes are stored.
export const preserveNotesWhitespace = (source = '') => {
  const html = String(source || '');
  if (!html || typeof DOMParser === 'undefined' || !/\t| {2}|>\s/.test(html)) return html;

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const toNbsp = (value) => value.replace(/\t/g, '    ').replace(/ /g, '\u00a0');

  doc.querySelectorAll('p, li, h1, h2, h3').forEach((block) => {
    const walker = doc.createTreeWalker(block, 4); // text nodes
    let atLineStart = true;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      let text = node.data;
      if (atLineStart) text = text.replace(/^[ \t]+/, toNbsp);
      node.data = text.replace(/\t+| {2,}/g, toNbsp);
      if (node.data) atLineStart = false;
    }
  });

  return doc.body.innerHTML.replace(/&nbsp;/g, '\u00a0');
};

export const normalizeNotesCompletionParts = (parts) => {
  if (!Array.isArray(parts)) return parts;

  let changed = false;
  const normalizedParts = parts.map((part) => {
    if (!Array.isArray(part?.sections)) return part;

    let partChanged = false;
    const sections = part.sections.map((section) => {
      const sectionType = section?.questionType || section?.questions?.[0]?.questionType;
      if (sectionType !== 'notes-completion' || !Array.isArray(section.questions)) {
        return section;
      }

      let sectionChanged = false;
      const questions = section.questions.map((question) => {
        if (typeof question?.notesText !== 'string') return question;
        const notesText = preserveNotesWhitespace(normalizeQuillPromptHtml(question.notesText));
        if (notesText === question.notesText) return question;

        sectionChanged = true;
        return { ...question, notesText };
      });

      if (!sectionChanged) return section;
      partChanged = true;
      return { ...section, questions };
    });

    if (!partChanged) return part;
    changed = true;
    return { ...part, sections };
  });

  return changed ? normalizedParts : parts;
};

export default normalizeQuillPromptHtml;