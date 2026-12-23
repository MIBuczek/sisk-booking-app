import {IBookingWindow} from 'models';

/** Extra days fetched on both sides of the visible range, so a few weeks of navigation stay cached. */
const BOOKING_WINDOW_MARGIN_DAYS = 31;

/** Defensive cap for one window; a month of bookings across every building stays far below it. */
const BOOKING_WINDOW_LIMIT = 1000;

/** Half-open window that covers every booking, used while the collection has no day ranges yet. */
const FULL_BOOKING_WINDOW: IBookingWindow = {start: '0000-01-01', end: '9999-12-31'};

export {BOOKING_WINDOW_MARGIN_DAYS, BOOKING_WINDOW_LIMIT, FULL_BOOKING_WINDOW};
