/* eslint-disable react/no-array-index-key */
import * as React from 'react';
import styled from 'styled-components';
import omitProps from 'style/styledProps';
import {Controller, SubmitHandler, useForm, useWatch} from 'react-hook-form';
import {addMonths, setHours, setMinutes} from 'date-fns';
import {BsFillFileTextFill, BsRepeat, BsTrashFill, BsXLg} from 'react-icons/bs';
import {cloneDeep, isEmpty} from 'lodash-es';
import {fadeIn} from 'style/animation';
import {IBookingTimeForm, ISingleBookingDate, isNumber} from 'models';
import Label from 'components/atoms/Label';
import {DataPickerField} from 'components/atoms/DatapickerField';
import ErrorMsg from 'components/atoms/ErrorMsg';
import {
   BOOKING_SINGLE_TIME_INITIAL_VALUE,
   BOOKING_STATUS,
   BOOKING_TIME_INITIAL_VALUE,
   bookingTimeCreator,
   checkNewAddedBookingTimeConflicts,
   formatCalenderDate,
   generateMaxRangDate,
   modelDisplayValue
} from 'utils';
import RoundButton from 'components/atoms/ButtonRound';
import WarningMsg from 'components/atoms/WarningMsg';
import Checkbox from '../../../atoms/Checkbox';

const TimeWrapper = styled.section`
   width: 100%;
   padding: 10px 20px;
   display: flex;
   justify-content: center;
   animation: ${fadeIn} 0.5s linear;
   border-top: ${({theme}) => `2px solid ${theme.green}`};
   border-bottom: ${({theme}) => `2px solid ${theme.green}`};
`;

const TimeOptionsContent = styled.div`
   width: 100%;
   display: flex;
   flex-direction: column;
`;

const TimeOptionHeader = styled.h3`
   width: 100%;
   margin: 10px 0;
   padding: 0 8px;
   line-height: 1.2;
   text-transform: uppercase;
   color: ${({theme}) => theme.darkGrey};
   font-size: ${({theme}) => theme.fontSize.s};
   font-weight: ${({theme}) => theme.bold};
`;

const TimeOptionsForm = styled.div`
   display: flex;
   align-items: flex-start;
   justify-content: space-between;
   flex-wrap: wrap;

   @media (max-width: 720px) {
      flex-wrap: wrap;
   }
`;

const CheckboxWrapper = styled.div`
   width: 100%;
   height: auto;
   display: flex;
   align-items: center;
   margin: 10px 0;
`;

interface SingleSmall {
   small: boolean;
}

const SingleOption = styled.div.withConfig({shouldForwardProp: omitProps('small')})<SingleSmall>`
   width: ${({small}) => (small ? '22%' : '30%')};
   min-width: ${({small}) => (small ? '130px' : '180px')};
   display: flex;
   flex-direction: column;
   align-items: center;
   padding: 0 0.425rem;
`;

const DatePicker = styled(DataPickerField).withConfig({
   shouldForwardProp: omitProps('small')
})<SingleSmall>`
   width: ${({small}) => (small ? '120px' : '170px')};
`;

const ButtonWrapper = styled(SingleOption)`
   display: inline-block;
   width: 10%;
   min-width: 60px;
   height: 68px;
   justify-content: end;

   button {
      margin: 3rem auto 1rem;
   }
`;

const DisplaySelectedTimeList = styled.ul`
   list-style: none;
   padding: 10px 0;
   border-top: ${({theme}) => `1px solid ${theme.green}`};
   border-bottom: ${({theme}) => `1px solid ${theme.green}`};
   color: ${({theme}) => theme.darkGrey};
   font-size: ${({theme}) => theme.fontSize.s};
`;

const DisplaySelectedTimeItem = styled.li`
   display: flex;
   align-items: center;
   justify-content: space-around;

   &.conflict {
      color: ${({theme}) => theme.error};
   }

   &.editing {
      color: ${({theme}) => theme.warning};
   }

   &.muted {
      color: ${({theme}) => theme.middleGray};
   }

   &.empty {
      text-align: center;
   }
`;

const RecordDetailSpan = styled.span`
   font-size: ${({theme}) => theme.fontSize.s};
   padding: 10px 5px;
   min-width: 20%;
   width: auto;

   &:first-of-type {
      min-width: 30%;
   }
`;

const RecordDetailsBtnPanel = styled.div`
   min-width: 20%;
   display: flex;
   align-items: center;
   justify-content: flex-end;

   button {
      margin-left: 1rem;

      svg {
         transform: rotate(0deg);
      }
   }
`;

interface IProps {
   isAdmin: boolean;
   disabled: boolean;
   bookingTime: ISingleBookingDate[];
   setBookingTime: React.Dispatch<React.SetStateAction<ISingleBookingDate[]>>;
}

/**
 * React functional component to handler edition booking time reservation.
 *
 * @param {IProps} props
 * @return {React.JSX.Element}
 */
const BookingTimeForm: React.FunctionComponent<IProps> = ({
   isAdmin,
   disabled,
   bookingTime,
   setBookingTime
}): React.JSX.Element => {
   const [editedIndex, setEditedIndex] = React.useState<number | undefined>(undefined);
   const [errorMsg, setErrorMsg] = React.useState<string | undefined>(undefined);

   const {
      handleSubmit,
      control,
      formState: {errors},
      reset
   } = useForm<IBookingTimeForm>();

   const start = useWatch({control, name: 'startHour'});
   const end = useWatch({control, name: 'endHour'});
   const cyclical = useWatch({control, name: 'cyclical'});

   /**
    * Function add new time to booking time state.
    *
    * @param cred
    */
   const onSubmit: SubmitHandler<IBookingTimeForm> = (cred): void => {
      const clonedBookingTime = cloneDeep(bookingTime);
      /* */
      if (cyclical) {
         const generatedBookingsTime = bookingTimeCreator(cred);
         setBookingTime([...clonedBookingTime, ...generatedBookingsTime]);
      } else {
         const formattedCred = {
            ...cred,
            day: new Date(`${formatCalenderDate(cred.startDay)}T00:01:00.000Z`)
         };

         if (isNumber(editedIndex)) {
            const currentBookingData: ISingleBookingDate = clonedBookingTime[editedIndex];
            const updatedBookingTime: ISingleBookingDate = {
               ...currentBookingData,
               ...formattedCred
            };
            clonedBookingTime.splice(editedIndex, 1, updatedBookingTime);
         } else {
            const newBookingTime: ISingleBookingDate = {
               ...BOOKING_SINGLE_TIME_INITIAL_VALUE,
               ...formattedCred
            };
            clonedBookingTime.push(newBookingTime);
         }
         setBookingTime(clonedBookingTime);
      }
      setEditedIndex(undefined);
      reset(cloneDeep(BOOKING_TIME_INITIAL_VALUE));
   };

   /**
    * Function edit selected time selection in booking time state.
    *
    * @param e
    * @param index
    */
   const editBookingTime = (e: React.MouseEvent, index: number): void => {
      e.preventDefault();
      e.stopPropagation();
      setEditedIndex(index);
      if (isNumber(editedIndex)) return;
      const {day, startHour, endHour, status} = bookingTime[index];
      if (status !== BOOKING_STATUS.INITIAL) return;
      reset({startDay: day, startHour, endHour});
   };

   /**
    * Function to deleted selected time selection from booking time state.
    *
    * @param e
    * @param index
    */
   const deleteBookingTime = (e: React.MouseEvent, index: number): void => {
      e.preventDefault();
      e.stopPropagation();
      if (isNumber(editedIndex)) return;
      const {status} = bookingTime[index];
      if (status !== BOOKING_STATUS.INITIAL) {
         setErrorMsg('Nie można skasować pola które zostało rozliczone');
         return;
      }
      const cloneBookingTime = bookingTime.filter((v, i) => i !== index);
      setBookingTime(cloneBookingTime);
   };

   /**
    * Function to handle disabled state of action buttons.
    *
    * @param status
    */
   const handlerDisabled = (status: BOOKING_STATUS): boolean =>
      status !== BOOKING_STATUS.INITIAL || isNumber(editedIndex) || disabled;

   /**
    * Function to handle disabled state of action buttons.
    *
    * @param sbt
    * @param index
    * */
   const handlerStyleClasses = (sbt: ISingleBookingDate, index: number): string => {
      if (sbt.status !== BOOKING_STATUS.INITIAL) return 'muted';
      if (index === editedIndex) return 'editing';
      if (checkNewAddedBookingTimeConflicts(sbt, index, bookingTime)) return 'conflict';
      return '';
   };

   /**
    * Time order error derived from the watched start and end fields.
    */
   const timeError = React.useMemo((): string | undefined => {
      if (!start || !end) return undefined;
      return start.getTime() - end.getTime() > 50
         ? 'Godzina zakończenia nie może być niższa badz równa godziny rozpoczęcia'
         : undefined;
   }, [start, end]);

   /**
    * Conflict warning derived from the selected booking times.
    */
   const warningMsg = React.useMemo((): string | undefined => {
      const hasConflict = bookingTime.some((bt, index) =>
         checkNewAddedBookingTimeConflicts(bt, index, bookingTime)
      );
      return hasConflict ? 'Niektóre godziny rezerwacji konfliktują ze sobą' : undefined;
   }, [bookingTime]);

   return (
      <TimeWrapper>
         <TimeOptionsContent>
            <TimeOptionHeader>
               Wybierz godzince rezerwacji
               {isAdmin && isNumber(editedIndex) && (
                  <WarningMsg
                     innerText="Edytować lub usuwać można tylko rezerwacje które nie zostały jeszcze rozliczone"
                     className=""
                  />
               )}
               {warningMsg && <WarningMsg innerText={warningMsg} className="" />}
               {(timeError || errorMsg) && <ErrorMsg innerText={timeError || errorMsg} />}
            </TimeOptionHeader>
            <TimeOptionsForm>
               <CheckboxWrapper>
                  <Label htmlFor="booking-time-cyclical">Rezerwacja cykliczna</Label>
                  <Controller
                     name="cyclical"
                     defaultValue={false}
                     control={control}
                     render={({field: {onChange, value}}) => (
                        <Checkbox
                           id="booking-time-cyclical"
                           checked={value}
                           className="checkbox"
                           name="cyclical"
                           changeHandler={onChange}
                           disabled={disabled}
                        />
                     )}
                  />
               </CheckboxWrapper>
               <SingleOption small={cyclical}>
                  <Label htmlFor="booking-time-startDay">Kiedy</Label>
                  <Controller
                     name="startDay"
                     defaultValue={new Date()}
                     control={control}
                     rules={{
                        required: {
                           value: true,
                           message: 'Pole nie może być puste'
                        }
                     }}
                     render={({field: {onChange, onBlur, value}}) => (
                        <DatePicker
                           id="booking-time-startDay"
                           small={cyclical}
                           showTimeSelect={false}
                           shouldCloseOnSelect
                           placeholderText="Wybierz"
                           locale="pl"
                           minDate={!isAdmin ? new Date() : undefined}
                           maxDate={addMonths(generateMaxRangDate(isAdmin), 8)}
                           dateFormat="dd-MM-yyyy"
                           invalid={!!errors.startDay}
                           aria-invalid={errors.startDay ? 'true' : undefined}
                           onChange={onChange}
                           onBlur={onBlur}
                           selected={value}
                           disabled={disabled}
                        />
                     )}
                  />
                  {errors.startDay && <ErrorMsg innerText={errors.startDay.message} />}
               </SingleOption>
               {cyclical && (
                  <SingleOption small={cyclical}>
                     <Label htmlFor="booking-time-endDay">Do kiedy</Label>
                     <Controller
                        name="endDay"
                        defaultValue={new Date()}
                        control={control}
                        rules={{
                           required: {
                              value: true,
                              message: 'Pole nie może być puste'
                           }
                        }}
                        render={({field: {onChange, onBlur, value}}) => (
                           <DatePicker
                              id="booking-time-endDay"
                              small={cyclical}
                              showTimeSelect={false}
                              shouldCloseOnSelect
                              placeholderText="Wybierz"
                              locale="pl"
                              minDate={!isAdmin ? new Date() : undefined}
                              maxDate={addMonths(generateMaxRangDate(isAdmin), 8)}
                              dateFormat="dd-MM-yyyy"
                              invalid={!!errors.endDay}
                              aria-invalid={errors.endDay ? 'true' : undefined}
                              onChange={onChange}
                              onBlur={onBlur}
                              selected={value}
                              disabled={disabled}
                           />
                        )}
                     />
                     {errors.endDay && <ErrorMsg innerText={errors.endDay.message} />}
                  </SingleOption>
               )}
               <SingleOption small={cyclical}>
                  <Label htmlFor="booking-time-startHour">Od godziny</Label>
                  <Controller
                     name="startHour"
                     defaultValue={new Date()}
                     control={control}
                     rules={{
                        required: {
                           value: true,
                           message: 'Pole nie może być puste'
                        }
                     }}
                     render={({field: {onChange, onBlur, value}}) => (
                        <DatePicker
                           id="booking-time-startHour"
                           small={cyclical}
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
                           disabled={disabled}
                        />
                     )}
                  />
                  {errors.startHour && <ErrorMsg innerText={errors.startHour.message} />}
               </SingleOption>
               <SingleOption small={cyclical}>
                  <Label htmlFor="booking-time-endHour">Do godziny</Label>
                  <Controller
                     name="endHour"
                     defaultValue={new Date()}
                     control={control}
                     rules={{
                        required: {
                           value: true,
                           message: 'Pole nie może być puste'
                        }
                     }}
                     render={({field: {onChange, onBlur, value}}) => (
                        <DatePicker
                           id="booking-time-endHour"
                           small={cyclical}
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
                           disabled={disabled}
                        />
                     )}
                  />
                  {errors.endHour && <ErrorMsg innerText={errors.endHour.message} />}
               </SingleOption>
               <ButtonWrapper small={false}>
                  <RoundButton
                     aria-label={isNumber(editedIndex) ? 'Zmień godzinę' : 'Dodaj godzinę'}
                     disabled={!!(timeError || errorMsg) || disabled}
                     onClick={handleSubmit(onSubmit)}>
                     {isNumber(editedIndex) ? <BsRepeat /> : <BsXLg />}
                  </RoundButton>
               </ButtonWrapper>
            </TimeOptionsForm>
            <DisplaySelectedTimeList>
               {!isEmpty(bookingTime) ? (
                  bookingTime.map((sbt, index) => (
                     <DisplaySelectedTimeItem
                        key={index}
                        className={handlerStyleClasses(sbt, index)}>
                        <RecordDetailSpan>
                           <strong>Kiedy: </strong>
                           {modelDisplayValue('day', sbt.day)}
                        </RecordDetailSpan>
                        <RecordDetailSpan>
                           <strong>Od Godziny: </strong>
                           {modelDisplayValue('startHour', sbt.startHour, true)}
                        </RecordDetailSpan>
                        <RecordDetailSpan>
                           <strong>Do Godziny: </strong>
                           {modelDisplayValue('endHour', sbt.endHour, true)}
                        </RecordDetailSpan>
                        <RecordDetailsBtnPanel>
                           <RoundButton
                              aria-label="Edytuj godzinę"
                              disabled={handlerDisabled(sbt.status)}
                              onClick={(e) => editBookingTime(e, index)}>
                              <BsFillFileTextFill />
                           </RoundButton>
                           <RoundButton
                              aria-label="Usuń godzinę"
                              disabled={handlerDisabled(sbt.status)}
                              onClick={(e) => deleteBookingTime(e, index)}>
                              <BsTrashFill />
                           </RoundButton>
                        </RecordDetailsBtnPanel>
                     </DisplaySelectedTimeItem>
                  ))
               ) : (
                  <DisplaySelectedTimeItem className="empty">
                     Nie została dodana żadne godzina rezerwacji
                  </DisplaySelectedTimeItem>
               )}
            </DisplaySelectedTimeList>
         </TimeOptionsContent>
      </TimeWrapper>
   );
};

export default BookingTimeForm;
