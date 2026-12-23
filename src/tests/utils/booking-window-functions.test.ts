import {describe, expect, it} from 'vitest';
import {
   addDays,
   expandBookingWindow,
   getBookingDayKey,
   getBookingDayRange,
   getCurrentBookingWindow,
   isWindowLoaded
} from 'utils/functions/booking-window-functions';

const utcDay = (dayKey: string): Date => new Date(`${dayKey}T00:01:00.000Z`);

describe('getBookingDayKey', () => {
   it('reads the UTC date of a stored booking day', () => {
      expect(getBookingDayKey(utcDay('2026-01-05'))).toBe('2026-01-05');
      expect(getBookingDayKey('2026-12-31T00:01:00.000Z')).toBe('2026-12-31');
   });
});

describe('addDays', () => {
   it('walks across month and year boundaries', () => {
      expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
      expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
      expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
      expect(addDays('2026-01-05', 31)).toBe('2026-02-05');
   });

   it('is a no-op for zero days', () => {
      expect(addDays('2026-01-05', 0)).toBe('2026-01-05');
   });
});

describe('getBookingDayRange', () => {
   it('returns a half-open window around unsorted days', () => {
      const days = [utcDay('2026-01-19'), utcDay('2026-01-05'), utcDay('2026-01-12')];
      expect(getBookingDayRange(days)).toEqual({start: '2026-01-05', end: '2026-01-20'});
   });

   it('closes the window after a single day', () => {
      expect(getBookingDayRange([utcDay('2026-02-28')])).toEqual({
         start: '2026-02-28',
         end: '2026-03-01'
      });
   });

   it('returns null when there is no day', () => {
      expect(getBookingDayRange([])).toBeNull();
   });
});

describe('getCurrentBookingWindow', () => {
   it('surrounds the week that holds today', () => {
      const window = getCurrentBookingWindow(utcDay('2026-01-07'));
      expect(window.start <= '2026-01-05').toBe(true);
      expect(window.end > '2026-01-11').toBe(true);
   });
});

describe('expandBookingWindow', () => {
   it('widens both sides by the margin', () => {
      expect(expandBookingWindow({start: '2026-01-05', end: '2026-01-12'}, 31)).toEqual({
         start: '2025-12-05',
         end: '2026-02-12'
      });
   });
});

describe('isWindowLoaded', () => {
   const loaded = {start: '2025-12-05', end: '2026-02-12'};

   it('accepts a request inside the loaded window', () => {
      expect(isWindowLoaded(loaded, {start: '2026-01-05', end: '2026-01-12'})).toBe(true);
      expect(isWindowLoaded(loaded, loaded)).toBe(true);
   });

   it('rejects a request that reaches outside it', () => {
      expect(isWindowLoaded(loaded, {start: '2025-12-01', end: '2026-01-12'})).toBe(false);
      expect(isWindowLoaded(loaded, {start: '2026-01-05', end: '2026-03-01'})).toBe(false);
   });

   it('rejects everything while nothing is loaded', () => {
      expect(isWindowLoaded(undefined, {start: '2026-01-05', end: '2026-01-12'})).toBe(false);
   });
});
