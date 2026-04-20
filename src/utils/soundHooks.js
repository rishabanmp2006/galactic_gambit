import { useCallback, useRef } from 'react';

// Audio context singleton
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

// Play a synthetic tone
function playTone(frequency, duration, type = 'sine', volume = 0.3) {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Silently fail if audio context is not available
  }
}

// Sound presets
const SOUNDS = {
  tick: () => playTone(800, 0.05, 'square', 0.1),
  alert: () => {
    playTone(440, 0.15, 'sawtooth', 0.2);
    setTimeout(() => playTone(880, 0.15, 'sawtooth', 0.2), 150);
  },
  success: () => {
    playTone(523, 0.1, 'sine', 0.2);
    setTimeout(() => playTone(659, 0.1, 'sine', 0.2), 100);
    setTimeout(() => playTone(784, 0.15, 'sine', 0.2), 200);
  },
  dramatic: () => {
    playTone(150, 0.5, 'sawtooth', 0.3);
    setTimeout(() => playTone(100, 0.8, 'sawtooth', 0.4), 300);
  },
  whoosh: () => {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(1000, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  },
  countdown: () => playTone(600, 0.08, 'square', 0.15),
  disaster: () => {
    playTone(100, 0.3, 'sawtooth', 0.4);
    setTimeout(() => playTone(80, 0.3, 'sawtooth', 0.4), 200);
    setTimeout(() => playTone(60, 0.5, 'sawtooth', 0.5), 400);
  },
  reveal: () => {
    [523, 587, 659, 784, 880, 1047].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.12, 'sine', 0.2), i * 80);
    });
  },
};

export function useSound() {
  const lastPlayed = useRef({});

  const play = useCallback((soundName) => {
    // Debounce to prevent spam
    const now = Date.now();
    if (lastPlayed.current[soundName] && now - lastPlayed.current[soundName] < 50) return;
    lastPlayed.current[soundName] = now;

    if (SOUNDS[soundName]) {
      SOUNDS[soundName]();
    }
  }, []);

  return { play };
}

export default SOUNDS;
