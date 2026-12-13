// Âm thanh tạo bằng Web Audio: tiếng báo khi tìm thấy và nhạc nền Jingle Bells (giai điệu cổ điển).

const HZ = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, "-": 0 };
const VERSE = "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 ";
const SONG = `${VERSE}E1 D1 D1 E1 D2 G2 ${VERSE}G1 G1 F1 D1 C3 -1`
  .split(" ")
  .map((token) => [HZ[token[0]], Number(token.slice(1))]);
const BEAT_SECONDS = 0.3;

export const createChristmasAudio = () => {
  const AudioContextClass = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!AudioContextClass) {
    return { tone: () => {}, duck: () => {}, startMusic: () => {}, stopMusic: () => {}, close: () => {} };
  }

  let context = null;
  let musicGain = null;
  let timer = null;
  let noteIndex = 0;
  let nextTime = 0;

  const ensure = () => {
    if (!context) context = new AudioContextClass();
    if (context.state === "suspended") context.resume();
    return context;
  };

  const play = (destination, frequency, start, length, type, volume) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    oscillator.connect(gain).connect(destination);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  };

  const schedule = () => {
    if (!context || context.state !== "running") return;
    if (nextTime < context.currentTime) nextTime = context.currentTime + 0.05;
    while (nextTime < context.currentTime + 1.5) {
      const [frequency, beats] = SONG[noteIndex];
      const length = beats * BEAT_SECONDS;
      if (frequency) {
        play(musicGain, frequency, nextTime, length * 0.95, "triangle", 0.14);
        play(musicGain, frequency / 4, nextTime, length * 0.8, "sine", 0.09);
      }
      nextTime += length;
      noteIndex = (noteIndex + 1) % SONG.length;
    }
  };

  const stopMusic = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
    if (musicGain) musicGain.disconnect();
    musicGain = null;
  };

  return {
    tone(frequency, delay = 0, length = 0.5, volume = 0.18) {
      ensure();
      play(context.destination, frequency, context.currentTime + delay, length, "sine", volume);
    },
    // Hạ nhỏ nhạc nền một lúc để nghe rõ giọng đọc và tiếng báo.
    duck(seconds = 1.1) {
      if (!context || !musicGain) return;
      const now = context.currentTime;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setValueAtTime(0.15, now);
      musicGain.gain.setValueAtTime(0.15, now + seconds);
      musicGain.gain.linearRampToValueAtTime(0.5, now + seconds + 0.5);
    },
    startMusic() {
      ensure();
      if (timer) return;
      musicGain = context.createGain();
      musicGain.gain.value = 0.5;
      musicGain.connect(context.destination);
      nextTime = 0;
      timer = window.setInterval(schedule, 200);
    },
    stopMusic,
    close() {
      stopMusic();
      if (context) context.close();
      context = null;
    },
  };
};
