// lap-timing.js — lap and sector bookkeeping for one car: detects the lap
// crossing from its progress value, stamps sector splits at the gates, and
// keeps last/best lap. Shared by the player and every AI rival.

import { sectorOf } from '../track/checkpoint-gates.js';

export const TOTAL_LAPS = 5;

export function formatTime(seconds) {
  if (seconds === null || seconds === undefined || !isFinite(seconds)) return '--:--.---';
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, '0')}`;
}

export function formatGap(seconds) {
  if (seconds === null || seconds === undefined || !isFinite(seconds)) return '—';
  return `${seconds >= 0 ? '+' : '−'}${Math.abs(seconds).toFixed(2)}`;
}

export function createTiming() {
  return {
    lap: 1, lapStart: 0, sectorStart: 0, sector: 1,
    lastLap: null, bestLap: null, lastSector: null, bestSector: [null, null, null],
    splits: [],
  };
}

/**
 * Feed a car's lap-fraction progress (0..1 within its current lap) and the
 * race clock. Returns an event object when a sector or the lap completes.
 */
export function timingStep(timing, progress, now) {
  const frac = progress - Math.floor(progress);
  const sec = sectorOf(frac);
  let event = null;
  if (sec !== timing.sector) {
    const split = now - timing.sectorStart;
    timing.lastSector = split;
    const idx = timing.sector - 1;
    if (timing.bestSector[idx] === null || split < timing.bestSector[idx]) timing.bestSector[idx] = split;
    timing.splits.push({ sector: timing.sector, time: split, lap: timing.lap });
    timing.sector = sec;
    timing.sectorStart = now;
    event = { type: 'sector', sector: idx + 1, time: split };
  }
  const wholeLap = Math.floor(progress) + 1;
  if (wholeLap > timing.lap && progress > 0) {
    const lapTime = now - timing.lapStart;
    if (lapTime > 20) {
      timing.lastLap = lapTime;
      if (timing.bestLap === null || lapTime < timing.bestLap) timing.bestLap = lapTime;
    }
    timing.lap = wholeLap;
    timing.lapStart = now;
    timing.sectorStart = now;
    timing.sector = 1;
    event = { type: 'lap', lap: wholeLap, time: lapTime };
  }
  return event;
}
