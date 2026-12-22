import type {IClient, IBooking, ISelectedExtraOptions, ISingleBookingDate} from 'models';
import {BOOKING_STATUS, CLIENT_TYPE, SIZE_OPTIONS} from 'utils';

const singleBookingDate = (overrides: Partial<ISingleBookingDate> = {}): ISingleBookingDate => ({
   day: new Date('2026-01-15T00:01:00.000Z'),
   startHour: new Date('2026-01-15T09:00:00.000Z'),
   endHour: new Date('2026-01-15T10:00:00.000Z'),
   comments: '',
   participants: '',
   status: BOOKING_STATUS.INITIAL,
   ...overrides
});

const extraOption = (overrides: Partial<ISelectedExtraOptions> = {}): ISelectedExtraOptions => ({
   options: [{lights: true}],
   fromHour: new Date('2026-01-15T09:00:00.000Z'),
   toHour: new Date('2026-01-15T10:00:00.000Z'),
   ...overrides
});

const booking = (overrides: Partial<IBooking> = {}): IBooking => ({
   type: CLIENT_TYPE.CLIENT,
   city: 'siechnice',
   building: 'hala-sportowa',
   size: SIZE_OPTIONS['1/1'],
   clientId: 'client-1',
   nick: 'KS Orzeł',
   person: 'Jan Kowalski',
   club: '',
   email: 'jan@example.com',
   phone: '600100200',
   month: 0,
   bookingTime: [singleBookingDate()],
   accepted: true,
   message: '',
   extraOptions: false,
   selectedOptions: [],
   payment: 'transfer',
   discount: '0%',
   archive: false,
   id: 'booking-1',
   createdBy: 'admin@example.com',
   createdAt: '2026-01-01T10:00:00.000Z',
   modifiedBy: 'admin@example.com',
   modifiedAt: '2026-01-01T10:00:00.000Z',
   ...overrides
});

const client = (overrides: Partial<IClient> = {}): IClient => ({
   type: CLIENT_TYPE.CLIENT,
   nick: 'orzel',
   name: 'KS Orzeł',
   contactPerson: 'Jan Kowalski',
   phone: '600100200',
   email: 'jan@example.com',
   street: 'ul. Sportowa 1',
   city: 'Siechnice',
   zipCode: '55-011',
   nip: '',
   id: 'client-1',
   ...overrides
});

export {booking, client, extraOption, singleBookingDate};
