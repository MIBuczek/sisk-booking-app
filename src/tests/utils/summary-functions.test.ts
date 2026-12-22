import {describe, expect, it} from 'vitest';
import type {ISummaryClientBookings} from 'models';
import {BOOKING_STATUS, INITIAL_CLIENT_BOOKING_DETAILS, SIZE_OPTIONS} from 'utils';
import {
   csvAllClientSummary,
   csvClientSummary,
   findAllClientReservation,
   generateReservationSummary,
   summaryTotalBookingsNumber
} from 'utils/functions/summary-functions';
import {booking, client, extraOption, singleBookingDate} from '../fixtures';

const emptySummary = (): ISummaryClientBookings => ({
   ...INITIAL_CLIENT_BOOKING_DETAILS,
   client: {...INITIAL_CLIENT_BOOKING_DETAILS.client}
});

const january = {fromMonth: new Date(2026, 0, 20), toMonth: new Date(2026, 0, 20)};
const february = {fromMonth: new Date(2026, 1, 10), toMonth: new Date(2026, 1, 10)};

describe('findAllClientReservation', () => {
   it('keeps the accepted reservations of the client', () => {
      const result = findAllClientReservation(
         [
            booking({id: 'a'}),
            booking({id: 'b', accepted: false}),
            booking({id: 'c', clientId: 'client-2'})
         ],
         {label: 'KS Orzeł', value: 'client-1'}
      );

      expect(result.map((item) => item.id)).toEqual(['a']);
   });
});

describe('summaryTotalBookingsNumber', () => {
   it('counts nothing as zero', () => {
      expect(summaryTotalBookingsNumber([])).toBe('0 rezerwacji.');
   });

   it('counts every slot and the done ones', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [
            booking({
               bookingTime: [
                  singleBookingDate({status: BOOKING_STATUS.DONE}),
                  singleBookingDate({status: BOOKING_STATUS.INITIAL})
               ]
            }),
            booking({
               id: 'booking-2',
               bookingTime: [singleBookingDate({status: BOOKING_STATUS.QUIT})]
            })
         ],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(summaryTotalBookingsNumber(summary.siechnice)).toBe(
         '3 rezerwacji, w tym 1 zrealizowanych.'
      );
   });
});

describe('generateReservationSummary', () => {
   it('puts the reservation in the bucket of its city', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [booking({city: 'radwanice'})],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(summary.radwanice).toHaveLength(1);
      expect(summary.siechnice).toHaveLength(0);
   });

   it('keeps only the slots inside the selected month', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [
            booking({
               bookingTime: [
                  singleBookingDate({day: new Date('2026-01-15T00:01:00.000Z')}),
                  singleBookingDate({day: new Date('2026-02-15T00:01:00.000Z')})
               ]
            })
         ],
         false,
         january.fromMonth,
         january.toMonth
      );

      const [booked] = summary.siechnice;

      expect(booked.bookingTimeDetails).toHaveLength(1);
      expect(booked.bookingTimeDetails[0].day.toISOString()).toBe('2026-01-15T00:01:00.000Z');
   });

   it('keeps the slots of every month when the report runs from the beginning', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [
            booking({
               bookingTime: [
                  singleBookingDate({day: new Date('2026-01-15T00:01:00.000Z')}),
                  singleBookingDate({day: new Date('2026-02-15T00:01:00.000Z')})
               ]
            })
         ],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(summary.siechnice[0].bookingTimeDetails).toHaveLength(2);
   });

   it('skips a reservation with no slot in the selected month', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [booking({bookingTime: [singleBookingDate({day: new Date('2026-02-15T00:01:00.000Z')})]})],
         false,
         january.fromMonth,
         january.toMonth
      );

      expect(summary.siechnice).toHaveLength(0);
   });

   it('keeps the last day of the selected month', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [booking({bookingTime: [singleBookingDate({day: new Date('2026-01-31T00:01:00.000Z')})]})],
         false,
         january.fromMonth,
         january.toMonth
      );

      expect(summary.siechnice).toHaveLength(1);
   });

   it('drops a reservation whose city is not part of the report', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [booking({city: 'wroclaw'})],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(summary.siechnice).toHaveLength(0);
      expect(summary.radwanice).toHaveLength(0);
   });

   it('copies the booking details into the report', () => {
      const summary = generateReservationSummary(
         emptySummary(),
         [booking({payment: 'cash', discount: '10%', message: 'Sprzęt własny'})],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(summary.siechnice[0].generalBookingDetails).toMatchObject({
         payment: 'cash',
         discount: '10%',
         message: 'Sprzęt własny',
         size: SIZE_OPTIONS['1/1'],
         extraOptions: false
      });
   });

   it('leaves the summary it is given untouched', () => {
      const initial = emptySummary();

      generateReservationSummary(initial, [booking()], true, january.fromMonth, january.toMonth);

      expect(initial.siechnice).toHaveLength(0);
   });
});

describe('csvClientSummary', () => {
   it('writes one row per slot with the display values', () => {
      const rows = csvClientSummary(
         client(),
         [
            booking({
               bookingTime: [
                  singleBookingDate({
                     day: new Date('2026-01-15T00:01:00.000Z'),
                     startHour: new Date('2026-01-15T09:00:00.000Z'),
                     endHour: new Date('2026-01-15T10:00:00.000Z'),
                     status: BOOKING_STATUS.DONE
                  })
               ]
            })
         ],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
         name: 'KS Orzeł',
         contactPerson: 'Jan Kowalski',
         city: 'Siechnice',
         cityBooking: 'Siechnice',
         building: 'Hala sportowa',
         size: '100%',
         payment: 'Przelew',
         status: 'Zakończona',
         startHour: '10:00',
         endHour: '11:00',
         extraOptions: 'Nie'
      });
   });

   it('leaves out the slots of another month', () => {
      const rows = csvClientSummary(
         client(),
         [booking({bookingTime: [singleBookingDate({day: new Date('2026-02-15T00:01:00.000Z')})]})],
         false,
         january.fromMonth,
         january.toMonth
      );

      expect(rows).toHaveLength(0);
   });

   it('adds the hours of the extra options', () => {
      const rows = csvClientSummary(
         client(),
         [
            booking({
               extraOptions: true,
               selectedOptions: [
                  extraOption({
                     options: [{lights: true}, {toilets: true}],
                     fromHour: new Date('2026-01-15T08:00:00.000Z'),
                     toHour: new Date('2026-01-15T11:00:00.000Z')
                  })
               ]
            })
         ],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(rows[0]).toMatchObject({
         extraOptions: 'Tak',
         selectedOptions: 'Światła,Zaplecze sanitarne',
         startHourOption: '9:00',
         endHourOption: '12:00'
      });
   });

   it('writes an empty cell for a missing client value', () => {
      const rows = csvClientSummary(
         client({nip: undefined}),
         [booking()],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(rows[0].nip).toBe('');
   });
});

describe('csvAllClientSummary', () => {
   it('writes the rows of every client, accepted reservations only', () => {
      const rows = csvAllClientSummary(
         [client(), client({id: 'client-2', name: 'Firma ABC', nick: 'abc'})],
         [
            booking({id: 'a'}),
            booking({id: 'b', accepted: false}),
            booking({id: 'c', clientId: 'client-2', bookingTime: [singleBookingDate()]})
         ],
         true,
         january.fromMonth,
         january.toMonth
      );

      expect(rows).toHaveLength(2);
      expect(rows.map((row) => row.name)).toEqual(['KS Orzeł', 'Firma ABC']);
   });

   it('writes the header-only report when nobody has reservations', () => {
      expect(
         csvAllClientSummary([client()], [], true, february.fromMonth, february.toMonth)
      ).toEqual([]);
   });
});
