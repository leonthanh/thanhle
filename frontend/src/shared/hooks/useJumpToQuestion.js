import { useEffect, useRef } from "react";

// Cuộn đến câu được chọn trong phần xem lại bài.
// Phần tử đích gắn data-qnums="5" (hoặc "5 6 7"). Nhóm (passage/part) đang thu gọn thì mở ra trước.
export default function useJumpToQuestion({
  jumpRequest,
  rootRef,
  rangesRef, // [[câuĐầu, câuCuối], ...] theo từng nhóm
  collapsed,
  setCollapsed,
}) {
  const handledRef = useRef(null);

  useEffect(() => {
    if (!jumpRequest || handledRef.current === jumpRequest.id) return;

    const { number } = jumpRequest;
    const groupIndex = rangesRef.current.findIndex(
      ([start, end]) => number >= start && number <= end
    );
    if (groupIndex >= 0 && collapsed[groupIndex]) {
      setCollapsed((prev) => ({ ...prev, [groupIndex]: false }));
      return;
    }

    handledRef.current = jumpRequest.id;
    // Phần tử nằm sâu nhất (đúng dòng hoặc ô trống) đứng sau khối bao ngoài.
    const matches = rootRef.current?.querySelectorAll(`[data-qnums~="${number}"]`);
    const target = matches?.[matches.length - 1];
    if (!target) return;

    target.scrollIntoView?.({ behavior: "smooth", block: "center" });
    rootRef.current
      .querySelectorAll(".review-jump-target")
      .forEach((node) => node.classList.remove("review-jump-target"));
    target.classList.add("review-jump-target");
  }, [jumpRequest, rootRef, rangesRef, collapsed, setCollapsed]);
}
