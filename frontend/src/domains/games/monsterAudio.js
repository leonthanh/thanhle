// Âm thanh của Build a Monster: hiệu ứng, nhạc nền vui nhộn (tạo bằng Web Audio) và giọng đọc tiếng Anh.

const BPM = 126;
const STEP = 60 / BPM / 4;
const ROOTS = [48, 53, 55, 48, 48, 53, 55, 48];
const MELODY = [
  [60, null, 64, null, 67, null, 64, null, 72, null, null, null, 71, 70, 69, null],
  [69, null, 72, null, 77, null, 72, null, 69, null, null, null, 68, 67, 66, null],
  [71, null, 74, null, 79, null, 74, null, 71, null, null, null, 69, null, 67, null],
  [76, null, null, 76, 74, null, 72, null, 67, null, 64, null, 60, null, null, null],
  [67, 67, null, 67, 69, null, 67, null, 64, null, 67, null, 72, null, null, null],
  [69, 69, null, 69, 71, null, 69, null, 65, null, 69, null, 77, null, null, null],
  [71, 71, null, 71, 74, null, 71, null, 67, null, 71, null, 79, null, 77, null],
  [76, 74, 72, 71, 70, 69, 68, 67, 64, null, 60, null, 67, null, null, null],
];
const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export const createMonsterAudio = () => {
  const AudioClass = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  const speech = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  let ctx = null;
  let muted = false;
  let musicOn = true;
  let musicGain = null;
  let noise = null;
  let timer = null;
  let step = 0;
  let nextTime = 0;
  let speaking = 0;
  let voice = null;

  const getContext = () => {
    if (!ctx && AudioClass) {
      try {
        ctx = new AudioClass();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  const pickVoice = () => {
    if (!speech) return;
    const voices = window.speechSynthesis.getVoices() || [];
    voice =
      voices.find((v) => /en[-_]US/i.test(v.lang) && /samantha|zira|aria|jenny|google us english|female/i.test(v.name)) ||
      voices.find((v) => /en[-_]US/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null;
  };
  if (speech) {
    pickVoice();
    window.speechSynthesis.addEventListener?.("voiceschanged", pickVoice);
  }

  const musicLevel = () => {
    if (!musicGain || !ctx) return;
    const level = muted || !musicOn ? 0 : speaking > 0 ? 0.14 : 0.4; // nhạc nhỏ lại khi đang đọc
    musicGain.gain.setTargetAtTime(level, ctx.currentTime, 0.08);
  };

  const tone = (freq, delay, length, type, volume, slideTo) => {
    const a = getContext();
    if (!a || muted) return;
    const osc = a.createOscillator();
    const gain = a.createGain();
    const t = a.currentTime + delay;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume || 0.2, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain);
    gain.connect(a.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  };

  const sfx = {
    tap: () => tone(660, 0, 0.07, "triangle", 0.14),
    pop: () => tone(300, 0, 0.15, "sine", 0.25, 800),
    correct: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.24, "triangle", 0.2)),
    star: () => [1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.07, 0.2, "sine", 0.14)),
    oops: () => {
      tone(392, 0, 0.2, "sine", 0.13);
      tone(330, 0.18, 0.3, "sine", 0.11);
    },
    fanfare: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.22, "square", 0.08)),
  };

  const note = (m, t, length, type, volume, cut) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = midiToHz(m);
    filter.type = "lowpass";
    filter.frequency.value = cut || 2500;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(musicGain);
    osc.start(t);
    osc.stop(t + length + 0.05);
  };

  const hiss = (t, length, volume, highpass) => {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    filter.type = "highpass";
    filter.frequency.value = highpass;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(musicGain);
    source.start(t);
    source.stop(t + length + 0.02);
  };

  const kick = (t) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t);
    osc.stop(t + 0.2);
  };

  const scheduleStep = (n, t) => {
    const bar = Math.floor(n / 16) % 8;
    const s = n % 16;
    const root = ROOTS[bar];
    const swing = s % 4 === 2 ? t + STEP * 0.12 : t;
    if (s === 0 || s === 8) note(root, t, 0.17, "triangle", 0.55, 700);
    if (s === 4 || s === 12) note(root + 7, t, 0.14, "triangle", 0.45, 700);
    const m = MELODY[bar][s];
    if (m != null) {
      note(m, swing, 0.13, "triangle", 0.2, 3200);
      note(m + 12, swing, 0.07, "sine", 0.07, 4500);
    }
    if (s % 4 === 2) hiss(swing, 0.04, 0.12, 6500);
    if (s === 0 || s === 8) kick(t);
    if (s === 4 || s === 12) note(88, t, 0.05, "sine", 0.14, 5000);
  };

  const tick = () => {
    if (!ctx || !musicGain) return;
    if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05;
    while (nextTime < ctx.currentTime + 0.15) {
      scheduleStep(step, nextTime);
      nextTime += STEP;
      step += 1;
    }
  };

  const cancelSpeech = () => {
    if (speech) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // bỏ qua
      }
    }
  };

  return {
    sfx,
    hasSpeech: speech,
    prime() {
      getContext();
      pickVoice();
    },
    startMusic() {
      const a = getContext();
      if (!a || timer) return;
      musicGain = a.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(a.destination);
      noise = a.createBuffer(1, Math.floor(a.sampleRate * 0.2), a.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
      nextTime = a.currentTime + 0.1;
      step = 0;
      musicLevel();
      timer = window.setInterval(tick, 30);
    },
    setMuted(value) {
      muted = value;
      musicLevel();
      if (muted) cancelSpeech();
    },
    setMusicOn(value) {
      musicOn = value;
      musicLevel();
    },
    cancelSpeech,
    // Đọc to một câu; trả về Promise khi đọc xong (hoặc sau thời gian ước lượng nếu máy không có giọng đọc).
    say(text) {
      return new Promise((resolve) => {
        let finished = false;
        let timeout;
        speaking += 1;
        musicLevel();
        const finish = () => {
          if (finished) return;
          finished = true;
          window.clearTimeout(timeout);
          speaking = Math.max(0, speaking - 1);
          window.setTimeout(() => {
            if (!speaking) musicLevel();
          }, 350);
          resolve();
        };
        if (speech && !muted) {
          try {
            window.speechSynthesis.cancel();
            const utterance = new window.SpeechSynthesisUtterance(text);
            utterance.lang = "en-US";
            utterance.rate = 0.8;
            utterance.pitch = 1.1;
            if (voice) utterance.voice = voice;
            utterance.onend = finish;
            utterance.onerror = finish;
            timeout = window.setTimeout(finish, 1800 + text.length * 150);
            window.speechSynthesis.speak(utterance);
            return;
          } catch {
            // rơi xuống đồng hồ ước lượng
          }
        }
        timeout = window.setTimeout(finish, 500 + text.length * 55);
      });
    },
    dispose() {
      if (timer) window.clearInterval(timer);
      timer = null;
      cancelSpeech();
      if (ctx) ctx.close();
      ctx = null;
      musicGain = null;
    },
  };
};
