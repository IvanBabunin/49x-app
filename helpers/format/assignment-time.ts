/**
 * Every date rule of the app lives here. Times are shown and grouped in the operator's zone,
 * not the device's, so a driver abroad (or a reviewer elsewhere) sees the dispatcher's clock.
 * `+01:00` in the brief fits several zones; Amsterdam is an assumption stated in the README.
 */
export const OPERATOR_TIME_ZONE = 'Europe/Amsterdam';

const DAY_MS = 24 * 60 * 60 * 1000;

type WallClock = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const partsFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: OPERATOR_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function wallClock(value: Date | string): WallClock {
  const parts = partsFormat.formatToParts(new Date(value));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour') % 24,
    minute: get('minute'),
    second: get('second'),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

const wallClockAsUtc = (w: WallClock) =>
  Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);

/** Minutes the operator zone is ahead of UTC at this instant. */
function offsetMinutes(date: Date) {
  const instant = Math.floor(date.getTime() / 1000) * 1000;
  return Math.round((wallClockAsUtc(wallClock(new Date(instant))) - instant) / 60000);
}

/** `HH:mm` in the operator zone. */
export function formatClock(value: Date | string) {
  const w = wallClock(value);
  return `${pad(w.hour)}:${pad(w.minute)}`;
}

/** `YYYY-MM-DD` of the operator-zone day this instant falls on. */
export function operatorDayKey(value: Date | string) {
  const w = wallClock(value);
  return `${w.year}-${pad(w.month)}-${pad(w.day)}`;
}

const dayNumber = (key: string) => Date.parse(`${key}T00:00:00Z`) / DAY_MS;

/** Operator days from `from` to `to`: 1 means `to` is on the next day (the `+1` marker). */
export function dayDiff(from: Date | string, to: Date | string) {
  return dayNumber(operatorDayKey(to)) - dayNumber(operatorDayKey(from));
}

/** Days between two `YYYY-MM-DD` keys. */
export function dayKeyDiff(from: string, to: string) {
  return dayNumber(to) - dayNumber(from);
}

/** ISO 8601 with the operator offset, e.g. `2026-12-02T05:20:00+01:00`. Never `Z`. */
export function toOperatorIso(date: Date) {
  const w = wallClock(date);
  const offset = offsetMinutes(date);
  const sign = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  return (
    `${w.year}-${pad(w.month)}-${pad(w.day)}T${pad(w.hour)}:${pad(w.minute)}:${pad(w.second)}` +
    `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  );
}

/** The instant a wall-clock `HH:mm` on an operator day happens, as operator ISO. */
export function operatorIsoAt(dayKey: string, time: string) {
  const target = Date.parse(`${dayKey}T${time}:00Z`);
  let instant = target - offsetMinutes(new Date(target)) * 60000;
  instant = target - offsetMinutes(new Date(instant)) * 60000;
  return toOperatorIso(new Date(instant));
}

/** `YYYY-MM-DD` key `days` later. */
export function addDaysToKey(dayKey: string, days: number) {
  return new Date(Date.parse(`${dayKey}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The same wall-clock time `days` operator days later (DST-safe). */
export function addOperatorDays(value: Date | string, days: number) {
  const w = wallClock(value);
  const target = Date.UTC(w.year, w.month - 1, w.day + days, w.hour, w.minute, w.second);
  // First guess with the current offset, then correct once for an offset change (DST).
  let instant = target - offsetMinutes(new Date(value)) * 60000;
  instant = target - offsetMinutes(new Date(instant)) * 60000;
  return toOperatorIso(new Date(instant));
}

/** Short weekday + date in the operator zone, e.g. `Wed 2 Dec`. */
export function formatDayLabel(dayKey: string, locale = 'en-GB') {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${dayKey}T12:00:00Z`));
}
