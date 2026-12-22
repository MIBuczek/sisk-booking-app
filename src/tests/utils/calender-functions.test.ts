import {describe, expect, it} from 'vitest';
import {BOOKING_STATUS} from 'utils';
import {
   changeDayInDateEnd,
   changeDayInDateStart,
   formatCalenderDate,
   formatCalenderHours,
   formatDate,
   formatTime,
   prepareCalenderItem
} from 'utils/functions/calender-functions';
import {booking, singleBookingDate} from '../fixtures';

describe('formatTime', () => {
   it('pads the minutes but not the hour', () => {
      expect(formatTime(new Date(2026, 0, 15, 9, 5))).toBe('9:05');
      expect(formatTime(new Date(2026, 0, 15, 23, 59))).toBe('23:59');
   });

   it('writes whole hours with two zeroes', () => {
      expect(formatTime(new Date(2026, 0, 15, 0, 0))).toBe('0:00');
      expect(formatTime(new Date(2026, 0, 15, 22, 0))).toBe('22:00');
   });

   it('returns an empty string for no date', () => {
      expect(formatTime(null)).toBe('');
   });
});

describe('formatDate', () => {
   it('returns Unknown for no date', () => {
      expect(formatDate(null)).toBe('Unknown');
   });

   it('accepts a date and an iso string', () => {
      const date = new Date(2026, 0, 15, 12, 0);

      expect(formatDate(date)).toBe(date.toLocaleDateString());
      expect(formatDate('2026-01-15T11:00:00.000Z')).toBe(
         new Date('2026-01-15T11:00:00.000Z').toLocaleDateString()
      );
   });
});

describe('formatCalenderDate', () => {
   it('takes the UTC date, not the local one', () => {
      expect(formatCalenderDate(new Date('2026-01-15T10:00:00.000Z'))).toBe('2026-01-15');
   });

   it('accepts an iso string', () => {
      expect(formatCalenderDate('2026-03-29T22:00:00.000Z')).toBe('2026-03-29');
   });

   it('moves a local midnight back a day in a positive offset zone', () => {
      // 00:30 local on the 15th is still the 14th in UTC, which is why stored days are built from
      // `${formatCalenderDate(day)}T00:01:00.000Z` and why the picker must not hand over midnight.
      expect(formatCalenderDate(new Date(2026, 0, 15, 0, 30))).toBe('2026-01-14');
   });
});

describe('formatCalenderHours', () => {
   it('returns the time part with a leading T and seconds', () => {
      expect(formatCalenderHours(new Date('2026-01-15T10:00:00.000Z'))).toBe('T10:00:00');
   });

   it('drops the milliseconds', () => {
      expect(formatCalenderHours(new Date('2026-01-15T10:00:00.676Z'))).toBe('T10:00:00');
   });
});

describe('changeDayInDateStart and changeDayInDateEnd', () => {
   it('sets the first and the last moment of the given day', () => {
      const start = changeDayInDateStart(new Date(2026, 0, 10, 15, 30), 1);
      const end = changeDayInDateEnd(new Date(2026, 0, 10, 15, 30), 31);

      expect([start.getDate(), start.getHours(), start.getMinutes(), start.getSeconds()]).toEqual([
         1, 0, 0, 1
      ]);
      expect([end.getDate(), end.getHours(), end.getMinutes(), end.getSeconds()]).toEqual([
         31, 23, 59, 59
      ]);
   });

   it('changes the date it is given instead of a copy', () => {
      const date = new Date(2026, 0, 10);

      expect(changeDayInDateStart(date, 1)).toBe(date);
      expect(date.getDate()).toBe(1);
   });
});

describe('prepareCalenderItem', () => {
   const itemAt = (iso: string) =>
      prepareCalenderItem(
         'KS Orzeł',
         booking({
            bookingTime: [
               singleBookingDate({
                  day: new Date(iso),
                  startHour: new Date(iso),
                  endHour: new Date(iso)
               })
            ]
         }),
         0
      );

   it('takes the booking fields and the slot at the given index', () => {
      const item = prepareCalenderItem(
         'KS Orzeł',
         booking({
            bookingTime: [
               singleBookingDate(),
               singleBookingDate({
                  day: new Date('2026-01-22T00:01:00.000Z'),
                  startHour: new Date('2026-01-22T17:00:00.000Z'),
                  endHour: new Date('2026-01-22T18:30:00.000Z')
               })
            ]
         }),
         1
      );

      expect(item).toMatchObject({
         id: 'booking-1',
         title: 'KS Orzeł',
         bookedSize: '1/1',
         allDay: false,
         itemIndex: 1,
         accepted: true
      });
      expect(item.bookedTime).toBe('18:00 - 19:30');
      expect(item.start).toBe('2026-01-22T18:00:00');
      expect(item.end).toBe('2026-01-22T19:30:00');
   });

   it('writes Warsaw wall clock time in winter, summer and around both DST changes', () => {
      // FullCalendar reads the string as local time, so these are the hours a visitor sees.
      expect(itemAt('2026-01-15T10:00:00Z').start).toBe('2026-01-15T11:00:00');
      expect(itemAt('2026-07-15T10:00:00Z').start).toBe('2026-07-15T12:00:00');
      expect(itemAt('2026-03-29T00:30:00Z').start).toBe('2026-03-29T01:30:00');
      expect(itemAt('2026-03-29T01:30:00Z').start).toBe('2026-03-29T03:30:00');
      expect(itemAt('2026-10-25T01:30:00Z').start).toBe('2026-10-25T02:30:00');
   });

   it('loses an hour in the last hour of CEST before the clocks fall back', () => {
      // 00:30Z on 2026-10-25 is 02:30 CEST, but the helper adds two hours of wall clock, which lands
      // after the 03:00 fall back and reads 03:30. Pinned here so a fix changes this test on purpose.
      expect(itemAt('2026-10-25T00:30:00Z').start).toBe('2026-10-25T03:30:00');
   });

   it('colours a done slot grey whatever its accepted flag says', () => {
      const item = prepareCalenderItem(
         'KS Orzeł',
         booking({accepted: true, bookingTime: [singleBookingDate({status: BOOKING_STATUS.DONE})]}),
         0
      );

      expect(item.color).toBe('#454545');
   });

   it('colours an accepted slot green and a pending one blue', () => {
      expect(prepareCalenderItem('KS Orzeł', booking({accepted: true}), 0).color).toBe('#AFBF36');
      expect(prepareCalenderItem('KS Orzeł', booking({accepted: false}), 0).color).toBe('#3788d8');
   });
});
