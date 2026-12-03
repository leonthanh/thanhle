// Hàm thuần cho Christmas I-Spy Count.

export const buildSpots = (round) =>
  round.items.flatMap((item, itemIndex) =>
    item.spots.map((spot, spotIndex) => ({ ...spot, id: `${itemIndex}-${spotIndex}`, itemIndex }))
  );

const contains = (spot, x, y, pad) => {
  const [x1, y1, x2, y2] = spot.box;
  if (spot.round) {
    return Math.hypot(x - (x1 + x2) / 2, y - (y1 + y2) / 2) <= (x2 - x1) / 2 + pad;
  }
  return x >= x1 - pad && x <= x2 + pad && y >= y1 - pad && y <= y2 + pad;
};

const area = (spot) => (spot.box[2] - spot.box[0]) * (spot.box[3] - spot.box[1]);

const smallest = (spots) => spots.reduce((best, spot) => (!best || area(spot) < area(best) ? spot : best), null);

// Ưu tiên vùng chứa đúng điểm bấm (vùng nhỏ nhất). Nếu trượt, nới thêm `pad` cho ngón tay bé
// trên điện thoại, nhưng chỉ bắt các vật chưa tìm thấy.
export const findSpot = (spots, x, y, { pad = 0, found = new Set() } = {}) => {
  const direct = smallest(spots.filter((spot) => contains(spot, x, y, 0)));
  if (direct || !pad) return direct;
  return smallest(spots.filter((spot) => !found.has(spot.id) && contains(spot, x, y, pad)));
};

export const countFound = (spots, found, itemIndex) =>
  spots.filter((spot) => spot.itemIndex === itemIndex && found.has(spot.id)).length;
