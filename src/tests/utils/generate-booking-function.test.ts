import {afterEach, describe, expect, it, vi} from 'vitest';
import type {IBookingForm, IBookingTimeForm, IUser} from 'models';
import {BOOKING_INITIAL_VALUE, BOOKING_STATUS, CLIENT_TYPE, SIZE_OPTIONS} from 'utils';
import {
   bookingTimeCreator,
   concatBookingTime,
   createBookingTimeStamps,
   generateBookingDetails,
   generateMaxRangDate
} from 'utils/functions/generate-booking-function';
import {booking, extraOption, singleBookingDate} from '../fixtures';

const timeForm = (overrides: Partial<IBookingTimeForm> = {}): IBookingTimeForm => ({
   cyclical: false,
   startDay: new Date(2026, 0, 5, 12, 0),
   endDay: new Date(2026, 0, 5, 12, 0),
   startHour: new Date(2026, 0, 5, 9, 0),
   endHour: new Date(2026, 0, 5, 10, 30),
   ...overrides
});

const bookingForm = (overrides: Partial<IBookingForm> = {}): IBookingForm => ({
   ...BOOKING_INITIAL_VALUE,
   ...overrides
});

const localTime = (date: Date): string =>
   `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;

describe('bookingTimeCreator', () => {
   it('creates one initial slot for a single booking', () => {
      const slots = bookingTimeCreator(timeForm());

      expect(slots).toHaveLength(1);
      expect(slots[0]).toMatchObject({
         status: BOOKING_STATUS.INITIAL,
         comments: '',
         participants: ''
      });
   });

   it('stores the day as the UTC date at 00:01', () => {
      const [slot] = bookingTimeCreator(timeForm());

      expect(slot.day.toISOString()).toBe('2026-01-05T00:01:00.000Z');
   });

   it('keeps the wall clock of the hours and puts them on the booking day', () => {
      const [slot] = bookingTimeCreator(
         timeForm({startHour: new Date(2026, 0, 5, 9, 0), endHour: new Date(2026, 0, 5, 10, 30)})
      );

      expect(localTime(slot.startHour)).toBe('9:00');
      expect(localTime(slot.endHour)).toBe('10:30');
   });

   it('takes the date of the hours from the booking day, not from the hours', () => {
      const [slot] = bookingTimeCreator(
         timeForm({startHour: new Date(2025, 11, 31, 9, 0), endHour: new Date(2025, 11, 31, 10, 0)})
      );

      expect(slot.startHour.getDate()).toBe(5);
      expect(slot.startHour.getMonth()).toBe(0);
   });

   it('derives the stored day from the UTC date, so a local midnight moves back a day', () => {
      // The picker hands over a date that keeps the current time of day, which is why this works in
      // practice. Anything returning local midnight stores the day before.
      const [slot] = bookingTimeCreator(timeForm({startDay: new Date(2026, 0, 5)}));

      expect(slot.day.toISOString()).toBe('2026-01-04T00:01:00.000Z');
   });

   it('repeats a cyclical booking every week up to the end day', () => {
      const slots = bookingTimeCreator(
         timeForm({
            cyclical: true,
            startDay: new Date(2026, 0, 5, 12, 0),
            endDay: new Date(2026, 0, 26, 12, 0)
         })
      );

      expect(slots.map((slot) => slot.day.toISOString().slice(0, 10))).toEqual([
         '2026-01-05',
         '2026-01-12',
         '2026-01-19',
         '2026-01-26'
      ]);
   });

   it('adds a slot past the end day when the range is not whole weeks', () => {
      // Six days round up to one week, so the second slot lands after the end day. Pinned here so a
      // fix to the rounding changes this test on purpose.
      const slots = bookingTimeCreator(
         timeForm({
            cyclical: true,
            startDay: new Date(2026, 0, 5, 12, 0),
            endDay: new Date(2026, 0, 11, 12, 0)
         })
      );

      expect(slots.map((slot) => slot.day.toISOString().slice(0, 10))).toEqual([
         '2026-01-05',
         '2026-01-12'
      ]);
   });

   it('adds a second slot for a cyclical booking that ends the day it starts', () => {
      // The loop always pushes week one before it checks the range. Pinned here so a fix changes this
      // test on purpose.
      const slots = bookingTimeCreator(timeForm({cyclical: true}));

      expect(slots).toHaveLength(2);
      expect(slots[1].day.toISOString()).toBe('2026-01-12T00:01:00.000Z');
   });
});

describe('concatBookingTime', () => {
   it('drops unsaved slots from the previous list', () => {
      const previous = [
         singleBookingDate({
            day: new Date('2026-01-05T00:01:00.000Z'),
            status: BOOKING_STATUS.DONE
         }),
         singleBookingDate({
            day: new Date('2026-01-12T00:01:00.000Z'),
            status: BOOKING_STATUS.INITIAL
         })
      ];

      const result = concatBookingTime(previous, [
         singleBookingDate({day: new Date('2026-01-19T00:01:00.000Z')})
      ]);

      expect(result).toHaveLength(2);
      expect(result.map((slot) => slot.day.toISOString().slice(0, 10))).toEqual([
         '2026-01-05',
         '2026-01-19'
      ]);
   });

   it('keeps a slot that is already resolved', () => {
      const result = concatBookingTime([singleBookingDate({status: BOOKING_STATUS.DONE})], []);

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe(BOOKING_STATUS.DONE);
   });

   it('keeps one slot per day when the new list repeats a day', () => {
      const day = new Date('2026-01-05T00:01:00.000Z');

      const result = concatBookingTime(
         [],
         [singleBookingDate({day, comments: 'first'}), singleBookingDate({day, comments: 'second'})]
      );

      expect(result).toHaveLength(1);
      expect(result[0].comments).toBe('first');
   });

   it('sorts the slots by day', () => {
      const result = concatBookingTime(
         [],
         [
            singleBookingDate({day: new Date('2026-01-19T00:01:00.000Z')}),
            singleBookingDate({day: new Date('2026-01-05T00:01:00.000Z')}),
            singleBookingDate({day: new Date('2026-01-12T00:01:00.000Z')})
         ]
      );

      expect(result.map((slot) => slot.day.toISOString().slice(0, 10))).toEqual([
         '2026-01-05',
         '2026-01-12',
         '2026-01-19'
      ]);
   });
});

describe('generateBookingDetails', () => {
   const slots = [singleBookingDate({day: new Date('2026-03-15T00:01:00.000Z')})];

   it('takes the month from the first slot', () => {
      expect(generateBookingDetails(bookingForm(), SIZE_OPTIONS['1/2'], slots, []).month).toBe(2);
   });

   it('reads the selected values out of the form selects', () => {
      const details = generateBookingDetails(
         bookingForm({
            city: {label: 'Radwanice', value: 'radwanice'},
            building: {label: 'Orlik', value: 'orlik'},
            payment: {label: 'Gotówka', value: 'cash'},
            nick: 'KS Orzeł',
            person: 'Jan Kowalski',
            clientId: {label: 'KS Orzeł', value: 'client-1'}
         }),
         SIZE_OPTIONS['3/4'],
         slots,
         []
      );

      expect(details).toMatchObject({
         type: CLIENT_TYPE.CLIENT,
         city: 'radwanice',
         building: 'orlik',
         payment: 'cash',
         size: SIZE_OPTIONS['3/4'],
         clientId: 'client-1',
         nick: 'KS Orzeł',
         person: 'Jan Kowalski',
         bookingTime: slots
      });
   });

   it('falls back to empty values for a booking without a client', () => {
      const details = generateBookingDetails(bookingForm(), SIZE_OPTIONS['1/1'], slots, []);

      expect(details.clientId).toBe('');
      expect(details.club).toBe('');
      expect(details.accepted).toBe(false);
      expect(details.archive).toBe(false);
      expect(details.id).toBe('');
   });

   it('flags extra options from the selected list', () => {
      expect(
         generateBookingDetails(bookingForm(), SIZE_OPTIONS['1/1'], slots, []).extraOptions
      ).toBe(false);
      expect(
         generateBookingDetails(bookingForm(), SIZE_OPTIONS['1/1'], slots, [extraOption()])
            .extraOptions
      ).toBe(true);
   });
});

describe('createBookingTimeStamps', () => {
   const currentUser: IUser = {
      email: 'admin@example.com',
      name: 'Admin',
      isAdmin: true,
      isEmployee: false,
      isOffice: true,
      city: 'siechnice',
      building: ['hala-sportowa']
   };

   it('stamps a new booking with the address on it', () => {
      const result = createBookingTimeStamps(
         false,
         generateBookingDetails(
            bookingForm({email: 'klient@example.com'}),
            SIZE_OPTIONS['1/1'],
            [singleBookingDate()],
            []
         )
      );

      expect(result.createdBy).toBe('klient@example.com');
      expect(result.modifiedBy).toBe('klient@example.com');
      expect(result.createdAt).toEqual(expect.any(String));
   });

   it('stamps a logged in user instead of the address on the booking', () => {
      const result = createBookingTimeStamps(
         false,
         generateBookingDetails(bookingForm(), SIZE_OPTIONS['1/1'], [singleBookingDate()], []),
         undefined,
         currentUser
      );

      expect(result.createdBy).toBe('admin@example.com');
      expect(result.modifiedBy).toBe('admin@example.com');
   });

   it('keeps who created an edited booking and who changed it last', () => {
      const result = createBookingTimeStamps(
         true,
         generateBookingDetails(bookingForm(), SIZE_OPTIONS['1/1'], [singleBookingDate()], []),
         booking({createdBy: 'ktoś@example.com', createdAt: '2025-05-05T08:00:00.000Z'}),
         currentUser
      );

      expect(result.createdBy).toBe('ktoś@example.com');
      expect(result.createdAt).toBe('2025-05-05T08:00:00.000Z');
      expect(result.modifiedBy).toBe('admin@example.com');
   });

   it('stamps the object it is given instead of a copy', () => {
      const current = generateBookingDetails(
         bookingForm({email: 'jan@example.com'}),
         SIZE_OPTIONS['1/1'],
         [singleBookingDate()],
         []
      );

      expect(createBookingTimeStamps(false, current)).toBe(current);
      expect(current.createdBy).toBe('jan@example.com');
   });
});

describe('generateMaxRangDate', () => {
   afterEach(() => {
      vi.useRealTimers();
   });

   it('ends the range this year before August', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 2, 10, 12, 0));

      expect(generateMaxRangDate(false).toISOString()).toBe('2026-01-01T00:01:00.676Z');
   });

   it('ends the range next year from August', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 7, 1, 12, 0));

      expect(generateMaxRangDate(false).toISOString()).toBe('2027-01-01T00:01:00.676Z');
   });

   it('always ends the range next year for an admin', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 2, 10, 12, 0));

      expect(generateMaxRangDate(true).toISOString()).toBe('2027-01-01T00:01:00.676Z');
   });
});
