// Cắt bản thu thành từng đoạn theo chỗ người đọc ngừng.
// Cách làm: đo độ to của mỗi khung 20 ms; im lặng đủ lâu thì coi là hết một đoạn.

const FRAME_SECONDS = 0.02;
const PADDING_SECONDS = 0.12; // chừa một chút để không cụt âm đầu/cuối
const MIN_SPEECH_SECONDS = 0.3;

export const segmentBySilence = (samples, sampleRate, minPause = 0.45) => {
  const frameSize = Math.max(1, Math.round(sampleRate * FRAME_SECONDS));
  const levels = [];
  for (let offset = 0; offset < samples.length; offset += frameSize) {
    const end = Math.min(samples.length, offset + frameSize);
    let sum = 0;
    for (let i = offset; i < end; i += 1) sum += samples[i] * samples[i];
    levels.push(Math.sqrt(sum / (end - offset)));
  }
  if (!levels.length) return [];

  // Ngưỡng im lặng tính theo độ to của chính bản thu
  const sorted = [...levels].sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.95)];
  const threshold = Math.max(0.004, loud * 0.08);

  const pauseFrames = Math.round(minPause / FRAME_SECONDS);
  const runs = [];
  let first = null;
  let last = null;
  levels.forEach((level, index) => {
    if (level < threshold) return;
    if (first !== null && index - last - 1 >= pauseFrames) {
      runs.push([first, last]);
      first = null;
    }
    if (first === null) first = index;
    last = index;
  });
  if (first !== null) runs.push([first, last]);

  const duration = samples.length / sampleRate;
  return runs
    .map(([from, to]) => ({ from: from * FRAME_SECONDS, to: (to + 1) * FRAME_SECONDS }))
    .filter(({ from, to }) => to - from >= MIN_SPEECH_SECONDS)
    .map(({ from, to }) => ({
      start: Math.max(0, from - PADDING_SECONDS),
      end: Math.min(duration, to + PADDING_SECONDS),
    }));
};

// Đọc file âm thanh trong trình duyệt rồi cắt đoạn. Trả về [] nếu không giải mã được.
export const segmentBlob = async (blob, minPause) => {
  const Context = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Context) return [];
  try {
    const context = new Context(1, 1, 22050);
    const audio = await context.decodeAudioData(await blob.arrayBuffer());
    return segmentBySilence(audio.getChannelData(0), audio.sampleRate, minPause);
  } catch {
    return [];
  }
};
