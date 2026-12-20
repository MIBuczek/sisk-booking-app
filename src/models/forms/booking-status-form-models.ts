import {TSelect} from 'models';
import {BOOKING_STATUS} from 'utils';

interface IBookingStatusForm {
   bookingStatus: TSelect<BOOKING_STATUS>;
   bookingParticipants: string;
   bookingComments: string;
}

export type {IBookingStatusForm};
