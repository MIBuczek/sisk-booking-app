import * as React from 'react';
import styled from 'styled-components';
import {Controller, SubmitHandler, useForm} from 'react-hook-form';
import {useDispatch} from 'react-redux';
import {isNil} from 'lodash-es';
import {
   BOOKING_STATUS_OPTIONS,
   BOOKING_TIME_STATUS_INITIAL_VALUE,
   generateBookingStatusDate
} from 'utils';
import {IBooking, IBookingStatusForm} from 'models';
import {closeModal} from 'store';
import Label from 'components/atoms/Label';
import SelectInputField, {customStyles} from 'components/atoms/SelectInputField';
import ErrorMsg from 'components/atoms/ErrorMsg';
import TextAreaField from 'components/atoms/TextAreaField';
import ConfirmAction from 'components/molecules/ConfirmAction';
import Button from 'components/atoms/Button';
import TextInputField from 'components/atoms/TextInputField';

const BookingTimeStatusWrapper = styled.form`
   width: 290px;
   display: flex;
   flex-direction: column;
   justify-content: center;

   button {
      align-self: flex-end;
   }

   &.modalResolveBooking {
      width: 380px;
      margin-top: 10px;
      padding-left: 40px;
      border-left: ${({theme}) => `1px solid ${theme.green}`};

      @media (max-width: 835px) {
         border: none;
         padding-left: 0;
      }
   }

   &.bookingStatus {
      width: 100%;
      margin: 0 40px;
   }
`;

const ParticipantInput = styled(TextInputField)`
   width: 290px;
   text-align: left;

   &::placeholder {
      color: #b9b8b8;
      text-align: left;
   }
`;

const ButtonPanel = styled.div`
   display: flex;
   align-items: center;
   justify-content: flex-end;
   width: 100%;
   margin: 20px 0;

   button {
      margin: 0 0 0 0.8rem;
   }
`;

interface IProp {
   confirmationClass?: string;
   currentBooking: IBooking;
   bookingTimeIndex: number | null;
   hasRights: boolean;
   submitHandler: (updatedBooking: IBooking) => void;
}

/**
 * Booking time status component.
 * It's handle multiple booking time selection.
 *
 * @param {IProp} prop
 * @returns {React.JSX.Element}
 */
const BookingTimeStatusForm: React.FunctionComponent<IProp> = ({
   confirmationClass = '',
   currentBooking,
   bookingTimeIndex,
   hasRights,
   submitHandler
}): React.JSX.Element => {
   const [displayConfirmation, setDisplayConfirmation] = React.useState(false);
   const [bookingData, setBookingData] = React.useState<IBooking | undefined>(undefined);

   const dispatch = useDispatch();

   const {
      handleSubmit,
      formState: {errors},
      control,
      reset
   } = useForm<IBookingStatusForm>({
      defaultValues: {...BOOKING_TIME_STATUS_INITIAL_VALUE}
   });

   /**
    * Function to update initial form state of already saved data.
    */
   const editBookingStatusHandler = (): void => {
      if (isNil(bookingTimeIndex)) {
         return;
      }
      const {status, participants, comments} = currentBooking.bookingTime[bookingTimeIndex];
      const bookingStatus =
         BOOKING_STATUS_OPTIONS.find((bso) => bso.value === status) || BOOKING_STATUS_OPTIONS[0];
      reset({bookingStatus, bookingParticipants: participants, bookingComments: comments});
   };

   /**
    * Function to submit additional status form fields.
    * This is related to admin and employee. To change the status of selected reservation.
    *
    * @param cred
    */
   const onSubmit: SubmitHandler<IBookingStatusForm> = (cred): void => {
      if (isNil(bookingTimeIndex)) return;

      setBookingData(generateBookingStatusDate(cred, currentBooking, bookingTimeIndex));
      setDisplayConfirmation(true);
   };

   /**
    * Function to confirm submission action and pass it to parent component.
    */
   const confirmSubmit = (): void => {
      if (!bookingData) return;

      submitHandler(bookingData);

      createInitialState();
      dispatch(closeModal());
   };

   /**
    * Function to restore initial status.
    */
   const createInitialState = (): void => {
      reset({...BOOKING_TIME_STATUS_INITIAL_VALUE});
      setDisplayConfirmation(false);
      setBookingData(undefined);
   };

   /**
    * Function handle cancel action.
    */
   const cancelHandler = (): void => {
      createInitialState();
      dispatch(closeModal());
   };

   React.useEffect(() => editBookingStatusHandler(), []);

   return (
      <BookingTimeStatusWrapper className={confirmationClass}>
         <Label htmlFor="booking-time-status-bookingStatus">Status</Label>
         <Controller
            name="bookingStatus"
            defaultValue={BOOKING_STATUS_OPTIONS[0]}
            control={control}
            rules={{
               required: {
                  value: true,
                  message: 'Pole nie może być puste'
               }
            }}
            render={({field: {onChange, onBlur, value}}) => (
               <SelectInputField
                  inputId="booking-time-status-bookingStatus"
                  options={BOOKING_STATUS_OPTIONS}
                  styles={customStyles(false)}
                  placeholder="Wybierz"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  isDisabled={!hasRights || !currentBooking.accepted || displayConfirmation}
                  blurInputOnSelect
                  isSearchable={false}
               />
            )}
         />
         {errors.bookingStatus && <ErrorMsg innerText={errors.bookingStatus.message} />}
         <Label htmlFor="booking-time-status-bookingParticipants">Liczba uczestników</Label>
         <Controller
            name="bookingParticipants"
            defaultValue={''}
            control={control}
            rules={{
               required: {
                  value: true,
                  message: 'Pole nie może być puste'
               },
               pattern: {
                  value: /^[0-9]/,
                  message: 'Pole może zawierać tylko liczby'
               }
            }}
            render={({field: {onChange, onBlur, value}}) => (
               <ParticipantInput
                  id="booking-time-status-bookingParticipants"
                  placeholder="Wpisz liczbe"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  disabled={!hasRights || !currentBooking.accepted || displayConfirmation}
               />
            )}
         />
         {errors.bookingParticipants && <ErrorMsg innerText={errors.bookingParticipants.message} />}
         <Label htmlFor="booking-time-status-bookingComments">Uwagi</Label>
         <Controller
            name="bookingComments"
            defaultValue={''}
            control={control}
            rules={{required: false}}
            render={({field: {onChange, onBlur, value}}) => (
               <TextAreaField
                  id="booking-time-status-bookingComments"
                  placeholder="Wiadomość"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  disabled={!hasRights || !currentBooking.accepted || displayConfirmation}
                  style={{width: '100%'}}
               />
            )}
         />
         {displayConfirmation ? (
            <ConfirmAction
               message="Czy na pewno chcesz rozliczyć tą rezerwację"
               callback={confirmSubmit}
               cancelCallback={() => setDisplayConfirmation(false)}
               additionalClass={confirmationClass}
            />
         ) : (
            <ButtonPanel>
               <Button role="button" secondary onClick={cancelHandler}>
                  {hasRights ? 'Anuluj' : 'Zamknij'}
               </Button>
               {hasRights && (
                  <Button
                     role="button"
                     onClick={handleSubmit(onSubmit)}
                     disabled={!hasRights || !currentBooking.accepted}>
                     Potwierdz
                  </Button>
               )}
            </ButtonPanel>
         )}
      </BookingTimeStatusWrapper>
   );
};

export default BookingTimeStatusForm;
