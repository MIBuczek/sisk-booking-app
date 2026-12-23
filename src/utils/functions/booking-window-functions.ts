import {IBookingWindow} from 'models';
import {formatCalenderDate} from 'utils/functions/calender-functions';

const DAY_IN_MILLISECONDS = 86400000;

/**
 * Day key ('YYYY-MM-DD') of one booking day. Days are stored as UTC midnight, so the UTC date is
 * the day the user picked and the same key the calendar places events with.
 *
 * @param {Date|String} day
 * @returns {String}
 */
const getBookingDayKey = (day: Date | string): string => formatCalenderDate(day);

/**
 * Add days to a day key, staying on the same UTC calendar.
 *
 * @param {String} dayKey
 * @param {Number} days
 * @returns {String}
 */
const addDays = (dayKey: string, days: number): string =>
   new Date(Date.parse(`${dayKey}T00:00:00.000Z`) + days * DAY_IN_MILLISECONDS)
      .toISOString()
      .slice(0, 10);

/**
 * Half-open window [first day, day after the last day) covering the given booking days.
 *
 * @param {Array<Date|String>} days
 * @returns {Object<IBookingWindow>|null}
 */
const getBookingDayRange = (days: (Date | string)[]): IBookingWindow | null => {
   if (!days.length) {
      return null;
   }
   const keys = days.map(getBookingDayKey).sort();
   return {start: keys[0], end: addDays(keys[keys.length - 1], 1)};
};

/**
 * Widen a window by the same number of days on both sides.
 *
 * @param {Object<IBookingWindow>} window
 * @param {Number} marginDays
 * @returns {Object<IBookingWindow>}
 */
const expandBookingWindow = (window: IBookingWindow, marginDays: number): IBookingWindow => ({
   start: addDays(window.start, -marginDays),
   end: addDays(window.end, marginDays)
});

/**
 * Check whether the loaded window already covers the requested one.
 *
 * @param {Object<IBookingWindow>|undefined} loaded
 * @param {Object<IBookingWindow>} requested
 * @returns {Boolean}
 */
const isWindowLoaded = (loaded: IBookingWindow | undefined, requested: IBookingWindow): boolean =>
   !!loaded && loaded.start <= requested.start && loaded.end >= requested.end;

/**
 * Window around today, wide enough to cover the week the calendar opens on. It lets the first
 * fetch start before FullCalendar reports its range, so the initial load does not wait for it.
 *
 * @param {Date} today
 * @returns {Object<IBookingWindow>}
 */
const getCurrentBookingWindow = (today: Date = new Date()): IBookingWindow => {
   const dayKey = getBookingDayKey(today);
   return {start: addDays(dayKey, -7), end: addDays(dayKey, 8)};
};

export {
   getBookingDayKey,
   addDays,
   getBookingDayRange,
   getCurrentBookingWindow,
   expandBookingWindow,
   isWindowLoaded
};
