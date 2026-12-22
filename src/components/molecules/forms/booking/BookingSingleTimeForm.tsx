import * as React from 'react';
import {useDispatch} from 'react-redux';
import {Controller, SubmitHandler, useForm, useWatch} from 'react-hook-form';
import {cloneDeep} from 'lodash-es';
import styled from 'styled-components';
import {addMonths, setHours, setMinutes} from 'date-fns';
import {DataPickerField} from 'components/atoms/DatapickerField';
import Label from 'components/atoms/Label';
import {closeModal} from 'store';
import {
   BOOKING_SINGLE_TIME_INITIAL_VALUE,
   BOOKING_STATUS,
   formatCalenderDate,
   generateMaxRangDate
} from 'utils';
import {IBooking, ISingleBookingDate} from 'models';
import ErrorMsg from 'components/atoms/ErrorMsg';
import ConfirmAction from 'components/molecules/ConfirmAction';
import Button from 'components/atoms/Button';
import WarningMsg from 'components/atoms/WarningMsg';

const SingleBookingTimeWrapper = styled.form`
   width: 100%;
   display: flex;
   justify-content: center;
   flex-wrap: wrap;

   button {
      align-self: flex-end;
   }

   @media (max-width: 720px) {
      flex-direction: column;
      align-items: center;
   }
`;

const SingleOption = styled.div`
   width: 30%;
   min-width: 210px;
   display: flex;
   flex-direction: column;
   align-items: center;
   padding: 20px 8px 10px;
`;

const ButtonPanel = styled.div`
   display: flex;
   align-items: center;
   justify-content: flex-end;
   width: 100%;
   margin: 20px 40px;

   button {
      margin: 0 0 0 0.8rem;
   }

   @media (max-width: 720px) {
      width: 85%;
   }
`;

interface IProps {
   currentBooking: IBooking;
   bookingTimeIndex: number;
   hasRights: boolean;
   submitHandler: (updatedBooking: IBooking) => void;
}

/**
 * Booking single time form component.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const BookingSingleTimeForm: React.FunctionComponent<IProps> = ({
   currentBooking,
   bookingTimeIndex,
   hasRights,
   submitHandler
}): React.JSX.Element => {
   const bookingTime = currentBooking.bookingTime[bookingTimeIndex];

   const [displayConfirmation, setDisplayConfirmation] = React.useState(false);
   const [bookingData, setBookingData] = React.useState<IBooking | undefined>(undefined);
   const [blockEdition, setBlockEdition] = React.useState<boolean>(
      bookingTime.status !== BOOKING_STATUS.INITIAL
   );

   const dispatch = useDispatch();

   const {
      handleSubmit,
      formState: {errors},
      control,
      reset
   } = useForm<ISingleBookingDate>({
      defaultValues: {
         day: bookingTime.day,
         startHour: bookingTime.startHour,
         endHour: bookingTime.endHour
      }
   });

   const start = useWatch({control, name: 'startHour'});
   const end = useWatch({control, name: 'endHour'});

   /**
    * Function to submit additional status form fields.
    * This is related to admin and employee. To change the status of selected reservation.
    *
    * @param cred
    */
   const onSubmit: SubmitHandler<ISingleBookingDate> = (cred): void => {
      const clonedBooking = cloneDeep(currentBooking);
      const editedBookingTime = clonedBooking.bookingTime[bookingTimeIndex];
      clonedBooking.bookingTime[bookingTimeIndex] = {
         ...editedBookingTime,
         ...cred,
         day: new Date(`${formatCalenderDate(cred.day)}T00:01:00.000Z`)
      };
      setBookingData(clonedBooking);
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
      reset({...BOOKING_SINGLE_TIME_INITIAL_VALUE});
      setDisplayConfirmation(false);
      setBookingData(undefined);
      setBlockEdition(false);
   };

   /**
    * Function handle cancel action.
    */
   const cancelHandler = (): void => {
      createInitialState();
      dispatch(closeModal());
   };

   /**
    * Function to handle disabled state of action buttons.
    */
   const handlerDisabled = (): boolean => blockEdition || !hasRights || displayConfirmation;

   /**
    * Time order error derived from the watched start and end fields.
    */
   const errorMsg = React.useMemo((): string | undefined => {
      if (!start || !end) return undefined;
      return start.getTime() - end.getTime() > 50
         ? 'Godzina zakończenia nie może być niższa badz równa godziny rozpoczęcia'
         : undefined;
   }, [start, end]);

   return (
      <>
         {blockEdition && (
            <WarningMsg
               innerText="Brak ma możliwości edycji rozliczonych rezerwacji"
               className="full"
            />
         )}
         <SingleBookingTimeWrapper>
            <SingleOption>
               <Label htmlFor="booking-single-time-day">Kiedy</Label>
               <Controller
                  name="day"
                  defaultValue={new Date()}
                  control={control}
                  rules={{
                     required: {
                        value: true,
                        message: 'Pole nie może być puste'
                     }
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                     <DataPickerField
                        id="booking-single-time-day"
                        showTimeSelect={false}
                        shouldCloseOnSelect
                        placeholderText="Wybierz"
                        locale="pl"
                        maxDate={addMonths(generateMaxRangDate(hasRights), 8)}
                        dateFormat="dd-MM-yyyy"
                        invalid={!!errors.day}
                        aria-invalid={errors.day ? 'true' : undefined}
                        onChange={onChange}
                        onBlur={onBlur}
                        selected={value}
                        disabled={handlerDisabled()}
                     />
                  )}
               />
               {errors.day && <ErrorMsg innerText={errors.day.message} />}
            </SingleOption>
            <SingleOption>
               <Label htmlFor="booking-single-time-startHour">Od godziny</Label>
               <Controller
                  name="startHour"
                  defaultValue={undefined}
                  control={control}
                  rules={{
                     required: {
                        value: true,
                        message: 'Pole nie może być puste'
                     }
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                     <DataPickerField
                        id="booking-single-time-startHour"
                        placeholderText="Wybierz"
                        showTimeSelect
                        showTimeSelectOnly
                        shouldCloseOnSelect
                        minTime={setHours(setMinutes(new Date(), 0), 9)}
                        maxTime={setHours(setMinutes(new Date(), 30), 22)}
                        invalid={!!errors.startHour}
                        aria-invalid={errors.startHour ? 'true' : undefined}
                        timeIntervals={15}
                        timeCaption="Godzina"
                        dateFormat="HH:mm"
                        locale="pl"
                        onChange={onChange}
                        onBlur={onBlur}
                        selected={value}
                        disabled={handlerDisabled()}
                     />
                  )}
               />
               {errors.startHour && <ErrorMsg innerText={errors.startHour.message} />}
            </SingleOption>
            <SingleOption>
               <Label htmlFor="booking-single-time-endHour">Do godziny</Label>
               <Controller
                  name="endHour"
                  defaultValue={undefined}
                  control={control}
                  rules={{
                     required: {
                        value: true,
                        message: 'Pole nie może być puste'
                     }
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                     <DataPickerField
                        id="booking-single-time-endHour"
                        placeholderText="Wybierz"
                        showTimeSelect
                        showTimeSelectOnly
                        shouldCloseOnSelect
                        minTime={setHours(setMinutes(new Date(), 0), 9)}
                        maxTime={setHours(setMinutes(new Date(), 30), 22)}
                        invalid={!!errors.endHour}
                        aria-invalid={errors.endHour ? 'true' : undefined}
                        timeIntervals={15}
                        timeCaption="Godzina"
                        dateFormat="HH:mm"
                        locale="pl"
                        onChange={onChange}
                        onBlur={onBlur}
                        selected={value}
                        disabled={handlerDisabled()}
                     />
                  )}
               />
               {errors.endHour && <ErrorMsg innerText={errors.endHour.message} />}
            </SingleOption>
            {displayConfirmation ? (
               <ConfirmAction
                  message="Czy na pewno chcesz rozliczyć tą rezerwację"
                  callback={confirmSubmit}
                  cancelCallback={() => setDisplayConfirmation(false)}
               />
            ) : (
               <>
                  {errorMsg && <ErrorMsg innerText={errorMsg} />}
                  <ButtonPanel>
                     <Button role="button" secondary onClick={cancelHandler}>
                        {hasRights ? 'Anuluj' : 'Zamknij'}
                     </Button>
                     {hasRights && (
                        <Button
                           role="button"
                           onClick={handleSubmit(onSubmit)}
                           disabled={handlerDisabled() || !!errorMsg}>
                           Potwierdz
                        </Button>
                     )}
                  </ButtonPanel>
               </>
            )}
         </SingleBookingTimeWrapper>
      </>
   );
};

export default BookingSingleTimeForm;
