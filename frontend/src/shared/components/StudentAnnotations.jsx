import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import LineIcon from "./LineIcon.jsx";
import "./StudentAnnotations.css";

const STORAGE_VERSION = 1;
const HIGHLIGHT_COLORS = ["yellow", "green", "blue", "pink", "purple"];
const MARK_SELECTOR = "mark[data-student-annotation-id]";
// Đủ để đưa chuột từ chữ đã tô sang bảng màu mà bảng không kịp ẩn.
const PALETTE_HIDE_DELAY = 300;

const normalizeText = (value) => String(value || "").replace(/\s+/g, " ").trim();

const buildAnnotationId = () =>
  `annotation_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const isEditableSelectionTarget = (node) => {
  if (!node) return false;

  const element =
    node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;

  return Boolean(
    element?.closest?.(
      "input, textarea, select, [contenteditable=''], [contenteditable='true']"
    )
  );
};

const normalizeAnnotation = (annotation) => {
  const start = Number(annotation?.start);
  const end = Number(annotation?.end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;

  return {
    id: String(annotation?.id || buildAnnotationId()),
    scopeKey: String(annotation?.scopeKey || "default"),
    selectedText: normalizeText(annotation?.selectedText),
    noteText: String(annotation?.noteText || ""),
    start,
    end,
    rawText: String(annotation?.rawText || ""),
    color: HIGHLIGHT_COLORS.includes(annotation?.color) ? annotation.color : "",
    createdAt: Number(annotation?.createdAt) || Date.now(),
    updatedAt: Number(annotation?.updatedAt) || Date.now(),
  };
};

const readStoredAnnotations = (storageKey) => {
  if (typeof window === "undefined" || !storageKey) return [];

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.annotations)
      ? parsed.annotations
      : [];

    return items.map(normalizeAnnotation).filter(Boolean);
  } catch (_error) {
    window.localStorage.removeItem(storageKey);
    return [];
  }
};

const writeStoredAnnotations = (storageKey, annotations) => {
  if (typeof window === "undefined" || !storageKey) return;

  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ version: STORAGE_VERSION, annotations })
    );
  } catch (_error) {
    // Ignore storage quota errors so the runtime remains usable.
  }
};

const clearBrowserSelection = () => {
  if (typeof window === "undefined") return;

  const selection = window.getSelection?.();
  if (selection && typeof selection.removeAllRanges === "function") {
    selection.removeAllRanges();
  }
};

const getSelectionWithinContainer = (container) => {
  if (!container || typeof window === "undefined") return null;

  const selection = window.getSelection?.();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const startContainer = range.startContainer;
  const endContainer = range.endContainer;

  if (
    !container.contains(startContainer) ||
    !container.contains(endContainer) ||
    isEditableSelectionTarget(startContainer) ||
    isEditableSelectionTarget(endContainer)
  ) {
    return null;
  }

  const selectedText = normalizeText(range.toString());
  if (!selectedText) return null;

  const startRange = document.createRange();
  startRange.selectNodeContents(container);
  startRange.setEnd(range.startContainer, range.startOffset);

  const endRange = document.createRange();
  endRange.selectNodeContents(container);
  endRange.setEnd(range.endContainer, range.endOffset);

  const start = startRange.toString().length;
  const end = endRange.toString().length;
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return null;
  }

  const rect = range.getBoundingClientRect();
  const fallbackRect = range.getClientRects?.()[0];
  const effectiveRect =
    rect && (rect.width > 0 || rect.height > 0) ? rect : fallbackRect;

  if (!effectiveRect) return null;

  return {
    start,
    end,
    selectedText,
    rawText: range.toString(),
    rect: {
      top: effectiveRect.top,
      left: effectiveRect.left,
      right: effectiveRect.right,
      bottom: effectiveRect.bottom,
      width: effectiveRect.width,
      height: effectiveRect.height,
    },
  };
};

const collectTextNodes = (container) => {
  if (!container) return [];

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.textContent) return NodeFilter.FILTER_REJECT;
      if (!node.parentElement) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodes = [];
  let currentNode = walker.nextNode();
  while (currentNode) {
    nodes.push(currentNode);
    currentNode = walker.nextNode();
  }

  return nodes;
};

const getLayoutRoot = (container) => {
  if (!container) return null;

  const explicitRoot = container.closest("[data-student-annotation-layout]");
  if (explicitRoot) return explicitRoot;

  const namedRoot = container.closest(
    ".reading-test-container, .cambridge-test-container"
  );
  if (namedRoot) return namedRoot;

  const owningMain = container.closest("main");
  return owningMain?.parentElement || null;
};

const unwrapAppliedHighlights = (container) => {
  if (!container) return;

  const marks = container.querySelectorAll("mark[data-student-annotation-id]");
  marks.forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;

    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark);
    }

    parent.removeChild(mark);
    parent.normalize?.();
  });
};

// Chữ trên đề có thể dịch chuyển (vd. học sinh kéo đáp án vào ô trống phía trước),
// nên nếu vị trí cũ không còn đúng thì tìm lại đoạn chữ đã tô ở chỗ gần nhất.
const locateAnnotation = (container, annotation) => {
  const { start, end, rawText } = annotation;
  if (!container || !rawText) return { start, end };

  const text = collectTextNodes(container)
    .map((node) => node.textContent)
    .join("");
  if (text.slice(start, end) === rawText) return { start, end };

  let best = -1;
  for (let at = text.indexOf(rawText); at >= 0; at = text.indexOf(rawText, at + 1)) {
    if (best < 0 || Math.abs(at - start) < Math.abs(best - start)) best = at;
  }

  return best < 0 ? null : { start: best, end: best + rawText.length };
};

// Không chèn <mark> vào những chỗ trình duyệt không cho phép hoặc làm vỡ bố cục.
const canWrapTextNode = (node) => {
  const parent = node.parentElement;
  if (parent.closest("select, option, textarea, svg, style, script")) return false;
  return !(
    /^(TABLE|THEAD|TBODY|TR|UL|OL)$/.test(parent.tagName) && !node.textContent.trim()
  );
};

const applyAnnotationHighlight = (container, annotation) => {
  if (!container || !annotation) return;

  const position = locateAnnotation(container, annotation);
  if (!position) return;

  const textNodes = collectTextNodes(container);
  let offset = 0;

  textNodes.forEach((textNode) => {
    const originalLength = textNode.textContent?.length || 0;
    const nodeStart = offset;
    const nodeEnd = offset + originalLength;
    offset = nodeEnd;

    if (position.end <= nodeStart || position.start >= nodeEnd || !originalLength) {
      return;
    }

    const startInNode = Math.max(0, position.start - nodeStart);
    const endInNode = Math.min(originalLength, position.end - nodeStart);
    if (endInNode <= startInNode || !canWrapTextNode(textNode)) return;

    let highlightedNode = textNode;
    if (startInNode > 0) {
      highlightedNode = highlightedNode.splitText(startInNode);
    }
    if (endInNode - startInNode < highlightedNode.textContent.length) {
      highlightedNode.splitText(endInNode - startInNode);
    }

    const mark = document.createElement("mark");
    mark.setAttribute("data-student-annotation-id", annotation.id);
    mark.className = [
      "student-annotation-highlight",
      annotation.noteText.trim() && "student-annotation-highlight--noted",
      annotation.color && `student-annotation-highlight--${annotation.color}`,
    ]
      .filter(Boolean)
      .join(" ");
    mark.title = annotation.noteText.trim() || annotation.selectedText;

    highlightedNode.parentNode?.insertBefore(mark, highlightedNode);
    mark.appendChild(highlightedNode);
  });
};

const StudentAnnotations = ({
  containerRef,
  layoutRef = null,
  storageKey,
  scopeKey,
  scopeLabel,
  buttonLabel = "Notes",
  disabled = false,
  // Vùng khác cũng được ghi chú: [{ ref, scopeKey }]. containerRef là vùng chính.
  extraRegions = [],
}) => {
  const [annotations, setAnnotations] = useState(() => readStoredAnnotations(storageKey));
  const [panelOpen, setPanelOpen] = useState(false);
  const [pendingSelection, setPendingSelection] = useState(null);
  const [activeAnnotationId, setActiveAnnotationId] = useState(null);
  const [palette, setPalette] = useState(null);
  const paletteTimerRef = useRef(null);
  const textareaRefs = useRef({});

  useEffect(() => {
    setAnnotations(readStoredAnnotations(storageKey));
    setPendingSelection(null);
    setActiveAnnotationId(null);
    setPanelOpen(false);
  }, [storageKey]);

  useEffect(() => {
    writeStoredAnnotations(storageKey, annotations);
  }, [annotations, storageKey]);

  const regionsRef = useRef([]);
  regionsRef.current = [{ ref: containerRef, scopeKey }, ...extraRegions];
  const regionKeys = regionsRef.current.map((region) => String(region.scopeKey));
  const regionSignature = regionKeys.join("|");

  const currentAnnotations = useMemo(() => {
    const keys = regionSignature.split("|");
    return annotations
      .filter((annotation) => keys.includes(annotation.scopeKey))
      .sort(
        (left, right) =>
          keys.indexOf(left.scopeKey) - keys.indexOf(right.scopeKey) ||
          left.start - right.start
      );
  }, [annotations, regionSignature]);

  const currentAnnotationCount = currentAnnotations.length;

  const dismissPendingSelection = useCallback(() => {
    setPendingSelection(null);
    clearBrowserSelection();
  }, []);

  useEffect(() => {
    dismissPendingSelection();
  }, [dismissPendingSelection, scopeKey]);

  const focusAnnotationEditor = useCallback((annotationId) => {
    const textarea = textareaRefs.current[annotationId];
    if (!textarea) return;

    textarea.focus();
    const nextLength = textarea.value.length;
    if (typeof textarea.setSelectionRange === "function") {
      textarea.setSelectionRange(nextLength, nextLength);
    }
  }, []);

  useEffect(() => {
    if (!panelOpen || !activeAnnotationId) return;

    const timer = window.setTimeout(() => {
      focusAnnotationEditor(activeAnnotationId);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [activeAnnotationId, focusAnnotationEditor, panelOpen]);

  const createAnnotation = useCallback(
    (openEditor = false) => {
      if (!pendingSelection) return;

      const normalizedScopeKey = pendingSelection.scopeKey;
      const container = regionsRef.current.find(
        (region) => String(region.scopeKey) === normalizedScopeKey
      )?.ref?.current;
      const overlap = annotations.find((annotation) => {
        if (annotation.scopeKey !== normalizedScopeKey) return false;
        const position = locateAnnotation(container, annotation);
        return (
          position &&
          Math.max(position.start, pendingSelection.start) <
            Math.min(position.end, pendingSelection.end)
        );
      });

      if (overlap) {
        if (openEditor) {
          setActiveAnnotationId(overlap.id);
          setPanelOpen(true);
        }
        dismissPendingSelection();
        return;
      }

      const nextAnnotation = normalizeAnnotation({
        id: buildAnnotationId(),
        scopeKey: normalizedScopeKey,
        selectedText: pendingSelection.selectedText,
        noteText: "",
        rawText: pendingSelection.rawText,
        start: pendingSelection.start,
        end: pendingSelection.end,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      if (!nextAnnotation) {
        dismissPendingSelection();
        return;
      }

      setAnnotations((previousAnnotations) => [...previousAnnotations, nextAnnotation]);

      if (openEditor) {
        setActiveAnnotationId(nextAnnotation.id);
        setPanelOpen(true);
      }

      dismissPendingSelection();
    },
    [annotations, dismissPendingSelection, pendingSelection]
  );

  const updateAnnotationNote = useCallback((annotationId, noteText) => {
    setAnnotations((previousAnnotations) =>
      previousAnnotations.map((annotation) =>
        annotation.id === annotationId
          ? {
              ...annotation,
              noteText,
              updatedAt: Date.now(),
            }
          : annotation
      )
    );
  }, []);

  const removeAnnotation = useCallback(
    (annotationId) => {
      setAnnotations((previousAnnotations) =>
        previousAnnotations.filter((annotation) => annotation.id !== annotationId)
      );

      if (activeAnnotationId === annotationId) {
        setActiveAnnotationId(null);
      }
    },
    [activeAnnotationId]
  );

  const changeAnnotationColor = useCallback((annotationId, color) => {
    setAnnotations((previousAnnotations) =>
      previousAnnotations.map((annotation) =>
        annotation.id === annotationId
          ? { ...annotation, color, updatedAt: Date.now() }
          : annotation
      )
    );
  }, []);

  // Rê chuột (hoặc chạm) vào chữ đã tô thì hiện bảng màu.
  useEffect(() => {
    if (disabled) {
      setPalette(null);
      return undefined;
    }

    const cancelHide = () => {
      window.clearTimeout(paletteTimerRef.current);
      paletteTimerRef.current = null;
    };

    const handlePointerOver = (event) => {
      const target = event.target;
      if (!target?.closest) return;

      if (target.closest(".student-annotation-palette")) {
        cancelHide();
        return;
      }

      const mark = target.closest(MARK_SELECTOR);
      if (!mark) {
        if (!paletteTimerRef.current) {
          paletteTimerRef.current = window.setTimeout(() => {
            paletteTimerRef.current = null;
            setPalette(null);
          }, PALETTE_HIDE_DELAY);
        }
        return;
      }

      cancelHide();
      const id = mark.getAttribute("data-student-annotation-id");
      const rect = mark.getBoundingClientRect();

      // Giữ nguyên vị trí khi vẫn là highlight đó, để bảng màu không nhảy theo chuột.
      setPalette((current) =>
        current?.id === id
          ? current
          : {
              id,
              top: rect.top >= 56 ? rect.top - 44 : rect.bottom + 6,
              left: clamp(rect.left + rect.width / 2, 100, window.innerWidth - 100),
            }
      );
    };

    const hideNow = () => {
      cancelHide();
      setPalette(null);
    };

    document.addEventListener("mouseover", handlePointerOver);
    window.addEventListener("scroll", hideNow, true);
    window.addEventListener("resize", hideNow);

    return () => {
      cancelHide();
      document.removeEventListener("mouseover", handlePointerOver);
      window.removeEventListener("scroll", hideNow, true);
      window.removeEventListener("resize", hideNow);
    };
  }, [disabled]);

  const paletteAnnotation = palette
    ? currentAnnotations.find((annotation) => annotation.id === palette.id)
    : null;

  const refreshPendingSelection = useCallback(() => {
    if (disabled) return;

    let nextSelection = null;
    for (const region of regionsRef.current) {
      const found = getSelectionWithinContainer(region.ref?.current);
      if (found) {
        nextSelection = { ...found, scopeKey: String(region.scopeKey) };
        break;
      }
    }
    if (!nextSelection) {
      setPendingSelection(null);
      return;
    }

    const top = clamp(nextSelection.rect.top - 52, 12, window.innerHeight - 80);
    const left = clamp(
      nextSelection.rect.left + nextSelection.rect.width / 2,
      120,
      window.innerWidth - 120
    );

    setPendingSelection({
      ...nextSelection,
      toolbarTop: top,
      toolbarLeft: left,
    });
  }, [disabled]);

  useEffect(() => {
    if (disabled) return undefined;

    const handlePointerUp = () => {
      window.setTimeout(refreshPendingSelection, 0);
    };

    const handleKeyUp = (event) => {
      if (!event.shiftKey && !event.key.startsWith("Arrow")) return;
      window.setTimeout(refreshPendingSelection, 0);
    };

    const handleViewportChange = () => {
      setPendingSelection(null);
    };

    document.addEventListener("mouseup", handlePointerUp);
    document.addEventListener("touchend", handlePointerUp);
    document.addEventListener("keyup", handleKeyUp);
    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);

    return () => {
      document.removeEventListener("mouseup", handlePointerUp);
      document.removeEventListener("touchend", handlePointerUp);
      document.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [disabled, refreshPendingSelection]);

  useEffect(() => {
    const layoutRoot = layoutRef?.current || getLayoutRoot(containerRef?.current);
    if (!layoutRoot) return undefined;

    layoutRoot.setAttribute("data-student-annotation-layout", "true");

    if (panelOpen) {
      layoutRoot.setAttribute("data-student-annotation-panel-open", "true");
    } else {
      layoutRoot.removeAttribute("data-student-annotation-panel-open");
    }

    return () => {
      layoutRoot.removeAttribute("data-student-annotation-panel-open");
    };
  }, [containerRef, layoutRef, panelOpen]);

  useLayoutEffect(() => {
    const containers = regionsRef.current
      .map((region) => ({ key: String(region.scopeKey), node: region.ref?.current }))
      .filter((region) => region.node);

    containers.forEach(({ key, node }) => {
      unwrapAppliedHighlights(node);
      currentAnnotations
        .filter((annotation) => annotation.scopeKey === key)
        .forEach((annotation) => applyAnnotationHighlight(node, annotation));
    });

    return () => {
      containers.forEach(({ node }) => unwrapAppliedHighlights(node));
    };
  });

  const noteButton = (
    <button
      type="button"
      className={`student-annotation-trigger${panelOpen ? " is-open" : ""}`}
      onClick={() => setPanelOpen((previousValue) => !previousValue)}
      aria-label="Open notes"
      disabled={disabled}
    >
      <span className="student-annotation-trigger-icon">
        <LineIcon name="document" size={15} strokeWidth={2.1} />
      </span>
      <span className="student-annotation-trigger-label">{buttonLabel}</span>
      {currentAnnotationCount > 0 && (
        <span className="student-annotation-trigger-count" aria-hidden="true">
          {currentAnnotationCount}
        </span>
      )}
    </button>
  );

  if (typeof document === "undefined") {
    return noteButton;
  }

  return (
    <>
      {noteButton}
      {createPortal(
        <>
          {pendingSelection && !disabled && (
            <div
              className="student-annotation-toolbar"
              style={{
                top: `${pendingSelection.toolbarTop}px`,
                left: `${pendingSelection.toolbarLeft}px`,
              }}
              role="dialog"
              aria-label="Text selection actions"
            >
              <button
                type="button"
                className="student-annotation-toolbar-button"
                onClick={() => createAnnotation(true)}
                aria-label="Note"
              >
                <LineIcon name="document" size={14} strokeWidth={2.1} />
                <span>Note</span>
              </button>
              <button
                type="button"
                className="student-annotation-toolbar-button"
                onClick={() => createAnnotation(false)}
                aria-label="Highlight"
              >
                <LineIcon name="edit" size={14} strokeWidth={2.1} />
                <span>Highlight</span>
              </button>
            </div>
          )}

          {paletteAnnotation && !pendingSelection && !disabled && (
            <div
              className="student-annotation-palette"
              style={{ top: `${palette.top}px`, left: `${palette.left}px` }}
              role="group"
              aria-label="Highlight colors"
            >
              {HIGHLIGHT_COLORS.map((color) => {
                const selected =
                  (paletteAnnotation.color ||
                    (paletteAnnotation.noteText.trim() ? "blue" : "yellow")) === color;
                return (
                  <button
                    key={color}
                    type="button"
                    className={`student-annotation-swatch student-annotation-swatch--${color}${selected ? " is-selected" : ""}`}
                    onClick={() => changeAnnotationColor(paletteAnnotation.id, color)}
                    aria-label={`${color} highlight`}
                    aria-pressed={selected}
                  />
                );
              })}
              <button
                type="button"
                className="student-annotation-palette-delete"
                onClick={() => {
                  // Ghi chú đã gõ sẽ mất theo, nên hỏi lại trước.
                  if (
                    paletteAnnotation.noteText.trim() &&
                    !window.confirm("Delete this highlight and its note?")
                  ) {
                    return;
                  }
                  removeAnnotation(paletteAnnotation.id);
                  setPalette(null);
                }}
                aria-label="Remove highlight"
                title="Remove highlight"
              >
                <LineIcon name="trash" size={14} strokeWidth={2.2} />
              </button>
            </div>
          )}

          {panelOpen && (
            <aside className="student-annotation-panel" aria-label="Notes panel">
              <div className="student-annotation-panel-header">
                <div>
                  <div className="student-annotation-panel-title">Notes</div>
                  <div className="student-annotation-panel-subtitle">{scopeLabel}</div>
                </div>
                <button
                  type="button"
                  className="student-annotation-close"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close notes"
                >
                  <LineIcon name="close" size={16} strokeWidth={2.2} />
                </button>
              </div>

              <div className="student-annotation-panel-body">
                {currentAnnotations.length === 0 ? (
                  <div className="student-annotation-empty">
                    Select any text in this part, then choose <strong>Note</strong> or <strong>Highlight</strong>.
                  </div>
                ) : (
                  currentAnnotations.map((annotation, index) => (
                    <section
                      key={annotation.id}
                      className={`student-annotation-card${activeAnnotationId === annotation.id ? " is-active" : ""}`}
                    >
                      <div className="student-annotation-card-header">
                        <div>
                          <div className="student-annotation-card-label">Highlight {index + 1}</div>
                          <div className="student-annotation-card-quote">{annotation.selectedText}</div>
                        </div>
                        <button
                          type="button"
                          className="student-annotation-delete"
                          onClick={() => removeAnnotation(annotation.id)}
                          aria-label={`Delete note ${index + 1}`}
                        >
                          <LineIcon name="trash" size={14} strokeWidth={2.1} />
                        </button>
                      </div>

                      <textarea
                        ref={(element) => {
                          if (element) textareaRefs.current[annotation.id] = element;
                          else delete textareaRefs.current[annotation.id];
                        }}
                        className="student-annotation-textarea"
                        placeholder="Start typing your note"
                        value={annotation.noteText}
                        onFocus={() => setActiveAnnotationId(annotation.id)}
                        onChange={(event) =>
                          updateAnnotationNote(annotation.id, event.target.value)
                        }
                      />
                    </section>
                  ))
                )}
              </div>
            </aside>
          )}
        </>,
        document.body
      )}
    </>
  );
};

export default StudentAnnotations;