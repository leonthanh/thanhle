import { useEffect, useRef } from "react";

// Cuộn đến câu được chọn trong phần xem lại bài.
// Phần tử đích gắn data-qnums="5" (hoặc "5 6 7"). Nhóm (passage/part) đang thu gọn thì mở ra trước.
export default function useJumpToQuestion({
  jumpRequest,
  rootRef,
  rangesRef, // [[câuĐầu, câuCuối], ...] theo từng nhóm
  collapsed,
  setCollapsed,
  openGroup, // thay cho rangesRef/collapsed: trả về true nếu vừa phải mở nhóm
  findTarget, // tìm chính xác hơn bên trong khối chứa câu
}) {
  const handledRef = useRef(null);

  useEffect(() => {
    if (!jumpRequest || handledRef.current === jumpRequest.id) return;

    const { number } = jumpRequest;
    if (openGroup) {
      if (openGroup(number)) return;
    } else {
      const groupIndex = rangesRef.current.findIndex(
        ([start, end]) => number >= start && number <= end
      );
      if (groupIndex >= 0 && collapsed[groupIndex]) {
        setCollapsed((prev) => ({ ...prev, [groupIndex]: false }));
        return;
      }
    }

    handledRef.current = jumpRequest.id;
    // Phần tử nằm sâu nhất (đúng dòng hoặc ô trống) đứng sau khối bao ngoài.
    const matches = rootRef.current?.querySelectorAll(`[data-qnums~="${number}"]`);
    const block = matches?.[matches.length - 1];
    if (!block) return;
    const target = findTarget?.(rootRef.current, block, number) || block;

    target.scrollIntoView?.({ behavior: "smooth", block: "center" });
    rootRef.current
      .querySelectorAll(".review-jump-target")
      .forEach((node) => node.classList.remove("review-jump-target"));
    target.classList.add("review-jump-target");
  }, [jumpRequest, rootRef, rangesRef, collapsed, setCollapsed, openGroup, findTarget]);
}
