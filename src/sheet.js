export const STORAGE_KEY = 'calltime-sheet-v1';

export function makeEmptySheet() {
  return {
    production: '',
    shootDate: '',
    location: '',
    generalCall: '07:00',
    scenes: [],
    cast: [],
  };
}

export function sortSchedule(sheet) {
  const entries = [
    ...(sheet.scenes || []).map((scene) => ({ ...scene, kind: 'scene' })),
    ...(sheet.cast || []).map((person) => ({ ...person, kind: 'cast' })),
  ];

  return entries.sort((a, b) => {
    const timeCompare = (a.time || a.callTime || '99:99').localeCompare(b.time || b.callTime || '99:99');
    if (timeCompare !== 0) return timeCompare;
    if (a.kind !== b.kind) return a.kind === 'scene' ? -1 : 1;
    return String(a.sceneNumber || a.name || '').localeCompare(String(b.sceneNumber || b.name || ''), undefined, { numeric: true });
  });
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export function encodeSheet(sheet) {
  const bytes = new TextEncoder().encode(JSON.stringify(sheet));
  return bytesToBase64(bytes).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/u, '');
}

export function decodeSheet(encoded) {
  const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const json = new TextDecoder().decode(base64ToBytes(padded));
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.scenes) || !Array.isArray(parsed.cast)) {
    throw new Error('This shared call sheet is not valid.');
  }
  return { ...makeEmptySheet(), ...parsed };
}

export function readInitialSheet() {
  const params = new URLSearchParams(window.location.search);
  const shared = params.get('sheet');
  if (shared) {
    try {
      return { sheet: decodeSheet(shared), readOnly: true, loadError: '' };
    } catch {
      return { sheet: makeEmptySheet(), readOnly: true, loadError: 'This shared link could not be opened.' };
    }
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return { sheet: saved ? { ...makeEmptySheet(), ...JSON.parse(saved) } : makeEmptySheet(), readOnly: false, loadError: '' };
  } catch {
    return { sheet: makeEmptySheet(), readOnly: false, loadError: '' };
  }
}

export function formatDate(dateString) {
  if (!dateString) return 'DATE TO BE CONFIRMED';
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  }).format(date).toUpperCase();
}

export function formatTime(timeString) {
  if (!timeString) return '—';
  const [hour, minute] = timeString.split(':').map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return timeString;
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
}
