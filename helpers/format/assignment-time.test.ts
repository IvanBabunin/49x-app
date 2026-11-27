import {
  addDaysToKey,
  addOperatorDays,
  operatorIsoAt,
  dayDiff,
  formatClock,
  operatorDayKey,
  toOperatorIso,
} from './assignment-time';

describe('assignment time (operator zone Europe/Amsterdam)', () => {
  it('formats wall-clock time in the operator zone regardless of device zone', () => {
    expect(formatClock('2026-12-02T05:20:00+01:00')).toBe('05:20');
    expect(formatClock('2026-12-02T04:20:00Z')).toBe('05:20');
  });

  it('keys days in the operator zone', () => {
    expect(operatorDayKey('2026-12-02T00:30:00+01:00')).toBe('2026-12-02');
    // 23:30 UTC on the 1st is 00:30 on the 2nd in Amsterdam.
    expect(operatorDayKey('2026-12-01T23:30:00Z')).toBe('2026-12-02');
  });

  it('counts operator days between two instants for the +1 marker', () => {
    expect(dayDiff('2026-12-02T23:40:00+01:00', '2026-12-03T00:55:00+01:00')).toBe(1);
    expect(dayDiff('2026-12-02T05:20:00+01:00', '2026-12-02T06:10:00+01:00')).toBe(0);
  });

  it('serialises with the operator offset, never Z', () => {
    expect(toOperatorIso(new Date('2026-12-02T04:20:00Z'))).toBe('2026-12-02T05:20:00+01:00');
    expect(toOperatorIso(new Date('2026-07-01T10:00:00Z'))).toBe('2026-07-01T12:00:00+02:00');
  });

  it('builds operator ISO from a day and wall-clock time', () => {
    expect(operatorIsoAt('2026-12-02', '23:40')).toBe('2026-12-02T23:40:00+01:00');
    expect(operatorIsoAt('2027-07-01', '05:20')).toBe('2027-07-01T05:20:00+02:00');
    expect(addDaysToKey('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('shifts by operator wall-clock days across a DST boundary', () => {
    // 28 Mar 2027 is the CET→CEST switch: 05:20 stays 05:20, the offset changes.
    expect(addOperatorDays('2027-03-27T05:20:00+01:00', 1)).toBe('2027-03-28T05:20:00+02:00');
    expect(addOperatorDays('2026-12-02T23:40:00+01:00', -3)).toBe('2026-11-29T23:40:00+01:00');
  });
});
