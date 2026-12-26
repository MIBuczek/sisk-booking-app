import {describe, expect, it} from 'vitest';
import type {DocumentData} from 'firebase/firestore/lite';
import {IBooking} from 'models';
import {parseFirebaseBookingData} from 'utils/functions/api-functions';

const timestamp = (dayKey: string) => ({toDate: () => new Date(`${dayKey}T00:01:00.000Z`)});

const bookingDocument = (extra: Record<string, unknown>): DocumentData => ({
   id: 'doc-1',
   data: () => ({
      type: 'ONE_TIME',
      city: 'Siechnice',
      building: 'Sala',
      size: '1/1',
      clientId: 'client-1',
      person: 'Jan Kowalski',
      email: 'jan@example.com',
      phone: '600100200',
      month: 0,
      bookingTime: [
         {
            day: timestamp('2026-01-05'),
            startHour: timestamp('2026-01-05'),
            endHour: timestamp('2026-01-05'),
            comments: '',
            participants: '',
            status: 'INITIAL'
         }
      ],
      extraOptions: false,
      selectedOptions: [],
      accepted: true,
      message: '',
      payment: 'cash',
      discount: '',
      archive: false,
      createdBy: 'staff@example.com',
      modifiedBy: 'staff@example.com',
      ...extra
   })
});

const parse = (extra: Record<string, unknown>): IBooking[] =>
   [bookingDocument(extra)].reduce(parseFirebaseBookingData, []);

describe('parseFirebaseBookingData', () => {
   it('keeps the creation date the document carries', () => {
      const [booking] = parse({
         createdAt: '2025-11-02T09:00:00.000Z',
         modifiedAt: '2025-12-01T09:00:00.000Z'
      });

      expect(booking.createdAt).toBe('2025-11-02T09:00:00.000Z');
   });

   it('falls back to the modification date for documents written before createdAt', () => {
      const [booking] = parse({modifiedAt: '2025-12-01T09:00:00.000Z'});

      expect(booking.createdAt).toBe('2025-12-01T09:00:00.000Z');
   });

   it('leaves the creation date empty when the document has neither, which renders as Unknown', () => {
      const [booking] = parse({});

      expect(booking.createdAt).toBe('');
   });

   it('skips archived documents', () => {
      expect(parse({archive: true})).toEqual([]);
   });
});
