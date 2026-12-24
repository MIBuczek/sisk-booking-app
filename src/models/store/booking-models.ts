import {IPayload, ISelectedExtraOptions} from 'models';
import {BOOKING_STATE, BOOKING_STATUS, CLIENT_TYPE, SIZE_OPTIONS} from 'utils';

interface BookingDataLoadOptions {
   label: string;
   value: {
      startDate: string;
      endDate: string;
   };
}

/**
 * Half-open day range [start, end) of 'YYYY-MM-DD' keys, as Firestore compares them.
 */
interface IBookingWindow {
   start: string;
   end: string;
}

interface ISingleBookingDate {
   day: Date;
   startHour: Date;
   endHour: Date;
   comments: string;
   participants: string;
   status: BOOKING_STATUS;
}

type TBooking =
   | CLIENT_TYPE
   | SIZE_OPTIONS
   | string
   | boolean
   | Date
   | number
   | ISingleBookingDate[]
   | ISelectedExtraOptions[]
   | undefined
   | null;

interface IBooking {
   type: CLIENT_TYPE;
   city: string;
   building: string;
   size: SIZE_OPTIONS;
   clientId: string;
   nick: string;
   person: string;
   club?: string;
   email: string;
   phone: string;
   month: number;
   bookingTime: ISingleBookingDate[];
   accepted: boolean;
   message: string;
   extraOptions: boolean;
   selectedOptions: ISelectedExtraOptions[];
   payment: string;
   discount: string;
   archive: boolean;
   id: string;
   createdBy: string;
   createdAt: string;
   modifiedBy: string;
   modifiedAt: string;

   [x: string]: TBooking;
}

interface IBookingToApprove extends Omit<
   IBooking,
   'createdBy' | 'createdAt' | 'modifiedBy' | 'modifiedAt'
> {}

interface IBookingTimeStamp extends Pick<
   IBooking,
   'createdBy' | 'createdAt' | 'modifiedBy' | 'modifiedAt'
> {}

interface IBookingsPayload extends IPayload {
   booking?: IBooking;
   bookingTimeIndex: number | null;
   bookings: IBooking[];
   conflictedBookings: IBooking[];
   selectedLoadedPeriod: string;
   loadedBookingWindow?: IBookingWindow;
}

// Redux's UnknownAction requires the implicit index signature that only a type alias gets.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type IBookingsAction = {
   type: BOOKING_STATE;
   payload: IBookingsPayload;
};

export type {
   BookingDataLoadOptions,
   IBookingWindow,
   ISingleBookingDate,
   IBooking,
   IBookingToApprove,
   IBookingTimeStamp,
   IBookingsPayload,
   IBookingsAction,
   TBooking
};
