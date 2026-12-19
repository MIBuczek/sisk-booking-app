import * as React from 'react';
import styled from 'styled-components';
import FullCalendar from '@fullcalendar/react';
import type {ButtonInfo, EventClickInfo, EventInput} from '@fullcalendar/react';
import listPlugin from '@fullcalendar/react/list';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicThemePlugin from '@fullcalendar/react/themes/classic';
import plLocale from '@fullcalendar/react/locales/pl';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import {useDispatch, useSelector} from 'react-redux';
import Paragraph from 'components/atoms/Paragraph';
import {BsFillExclamationCircleFill} from 'react-icons/bs';
import {IAdminState, IBooking, IMainState, IReduxState} from 'models';
import ErrorMsgServer from 'components/atoms/ErrorMsgServer';
import {BOOKING_STATUS, MODAL_TYPES, prepareCalenderItem} from 'utils';
import {getCurrentBooking, openModal} from 'store';
import RenderEventContent from 'components/atoms/CalenderEvent';
import ModalResolveBooking from 'components/molecules/modals/ModalResolveBooking';
import Modal from 'components/organisms/Modal';
import ModalInfo from 'components/molecules/modals/ModalInfo';
import Header from 'components/atoms/Header';
import {LoaderDots} from '../molecules/Loading';

const CalenderWrapper = styled.section`
   width: 60%;
   min-height: 400px;
   height: auto;
   display: flex;
   flex-direction: column;
   align-items: center;
   justify-content: center;
   padding: 30px 0;
   z-index: 0;

   .sisk-calendar {
      width: 95%;
      max-height: 650px;
      font-weight: 500;

      /* Classic theme palette and sizes; v7 sizes each part instead of inheriting font-size */
      --fc-classic-button: #eaeaea;
      --fc-classic-button-border: ${({theme}) => theme.green};
      --fc-classic-button-foreground: #454545;
      --fc-classic-button-strong: ${({theme}) => theme.green};
      --fc-classic-button-strong-border: #b9b8b8;
      --fc-classic-button-font-size: 12px;
      --fc-classic-day-header-font-size: 12px;
      --fc-classic-slot-header-font-size: 12px;
      --fc-classic-day-number-font-size: 12px;
      --fc-classic-event-font-size: 12px;
      --fc-classic-toolbar-title-font-size: 16px;
   }

   .sisk-nav-button {
      background-color: ${({theme}) => theme.green};
      border-color: ${({theme}) => theme.green};
      color: #454545;
   }

   .sisk-view-button {
      background-color: ${({theme}) => theme.green};
      border-color: #eaeaea;
      color: #454545;
   }

   .sisk-view-button-active {
      background-color: #454545;
      border-color: #454545;
      color: #b9b8b8;
   }

   .sisk-lane-today {
      background-color: #eeeeee;
   }

   .sisk-event {
      cursor: pointer;
   }

   .sisk-row-event {
      border-bottom: ${({theme}) => `1px solid ${theme.middleGray}`};
      font-size: 18px;
      color: ${({theme}) => theme.white};
      padding: 0.5rem;
   }

   .sisk-column-event {
      overflow: hidden;

      p {
         margin: 3px 2px;
      }
   }

   .sisk-list-event {
      border-radius: 5px;
   }

   @media (max-width: 1400px) {
      .sisk-calendar {
         height: 950px;
      }
   }

   @media (max-width: 1400px) {
      width: 95%;
      padding: 30px 20px;
   }
`;

const CalenderHeader = styled(Header)`
   margin: 20px 0 40px 0;
   width: 100%;

   span {
      font-size: 18px;
      margin-left: 1rem;
      color: gray;
   }

   @media (max-width: 890px) {
      width: 80%;
   }
`;

const UserInfo = styled(Paragraph)`
   font-size: 12px;
   width: 95%;

   svg {
      margin-right: 10px;
      color: #afbf36;
   }
`;

const LoadingWrapper = styled.div`
   width: 100%;
   height: auto;
   display: flex;
   justify-content: center;
   align-items: center;
   z-index: 100;
`;

interface IProps {
   mainState?: IMainState | IAdminState;
   hasRights?: boolean;
}

const VIEW_BUTTONS = ['timeGridWeek', 'dayGridDay', 'listWeek'];

/**
 * Marks the navigation and view buttons so the brand colours survive the v7 theme.
 *
 * @param {ButtonInfo} info
 * @returns {string}
 */
const getButtonClass = ({name, isSelected}: ButtonInfo): string => {
   if (name === 'prev' || name === 'next') return 'sisk-nav-button';
   if (VIEW_BUTTONS.includes(name)) {
      return `sisk-view-button${isSelected ? ' sisk-view-button-active' : ''}`;
   }
   return '';
};

/**
 * Booking calendar component.
 * Contains full calendar to display events and dispatch click actions.
 *
 * @param {IProps} props
 * @returns {React.JSX.Element}
 */
const BookingCalender: React.FunctionComponent<IProps> = ({
   mainState,
   hasRights
}): React.JSX.Element => {
   const [events, setEvents] = React.useState<EventInput[]>([]);
   const [loading, setLoading] = React.useState(true);

   const dispatch = useDispatch();
   const {
      modal: {isOpen, type},
      bookingStore: {bookings, errorMessage, selectedLoadedPeriod}
   } = useSelector((state: IReduxState) => state);

   /**
    * Function create event into full calendar component.
    * Event is related to the user or admin view.
    */
   const createEvents = (): void => {
      if (!mainState) return;
      const calenderEvents = bookings.reduce(
         (acc: EventInput[], booking: IBooking): EventInput[] => {
            const {city, building} = mainState;
            if (city.value === booking.city && building.value === booking.building) {
               booking.bookingTime.forEach((bt, index) => {
                  const itemTitle = `${hasRights ? booking.person : booking.nick || 'Rezerwacja'}`;
                  if (bt.status !== BOOKING_STATUS.QUIT) {
                     acc.push(prepareCalenderItem(itemTitle, booking, index));
                  }
               });
            }
            return acc;
         },
         []
      );
      setLoading(true);
      setEvents(calenderEvents);

      /* Case to refresh calendar view */
      setTimeout(() => {
         setLoading(false);
      }, 1000);
   };

   /**
    * Full calendar event to get data and get current booking data from the store.
    *
    * @param arg
    */
   const handleEventClick = (arg: EventClickInfo): void => {
      arg.jsEvent.preventDefault();
      arg.jsEvent.stopPropagation();

      dispatch(getCurrentBooking(arg.event.id, arg.event.extendedProps.itemIndex));

      if (hasRights) {
         dispatch(openModal(MODAL_TYPES.BOOKINGS_CALENDER_STATUS));
      }
   };

   /**
    * Refresh view component after any mainState or bookings changes.
    */
   React.useEffect(() => createEvents(), [mainState, bookings]);

   /**
    * Refresh view component after changes on events.
    */
   React.useEffect(() => undefined, [events]);

   /**
    * Block initial view go get final events objects.
    */
   React.useEffect(() => {
      setTimeout(() => setLoading(false), 1500);
   }, []);

   return (
      <CalenderWrapper>
         {errorMessage && <ErrorMsgServer innerText={errorMessage} />}
         {loading ? (
            <LoadingWrapper>
               <LoaderDots type="ball-pulse" active />
            </LoadingWrapper>
         ) : (
            <>
               {hasRights && (
                  <CalenderHeader>
                     Kalendarz <span>{`${selectedLoadedPeriod}`}</span>
                  </CalenderHeader>
               )}
               <FullCalendar
                  className="sisk-calendar"
                  plugins={[
                     classicThemePlugin,
                     listPlugin,
                     dayGridPlugin,
                     timeGridPlugin,
                     interactionPlugin
                  ]}
                  headerToolbar={{
                     start: 'prev,next today',
                     center: 'title',
                     end: 'timeGridWeek,dayGridDay,listWeek'
                  }}
                  locale={plLocale}
                  initialView="timeGridWeek"
                  views={{
                     timeGridWeek: {
                        titleFormat: {month: 'short', day: 'numeric', year: 'numeric'},
                        dayHeaderFormat: {weekday: 'short', day: 'numeric', month: 'numeric'}
                     },
                     dayGridDay: {dayHeaderFormat: {weekday: 'long'}}
                  }}
                  dayMaxEvents
                  slotMinTime="06:00:00"
                  slotMaxTime="24:00:00"
                  allDaySlot={false}
                  firstDay={1}
                  weekends
                  events={events}
                  eventClass="sisk-event"
                  rowEventClass="sisk-row-event"
                  columnEventClass="sisk-column-event"
                  listItemEventClass="sisk-list-event"
                  dayLaneClass={({isToday}) => (isToday ? 'sisk-lane-today' : '')}
                  buttonClass={getButtonClass}
                  eventContent={RenderEventContent}
                  eventClick={handleEventClick}
                  timeZone="local"
               />
               {!hasRights && (
                  <UserInfo>
                     <BsFillExclamationCircleFill />W kalendarzu są widoczne tylko zatwierdzone
                     przez administratora rezerwacje.
                  </UserInfo>
               )}
            </>
         )}
         {isOpen && (
            <Modal customClassName="overflow">
               {type === MODAL_TYPES.BOOKINGS_CALENDER_STATUS && <ModalResolveBooking />}
               {type === MODAL_TYPES.SUCCESS && <ModalInfo header="Rezerwacja" />}
               {type === MODAL_TYPES.ERROR && <ModalInfo header="Rezerwacja" />}
            </Modal>
         )}
      </CalenderWrapper>
   );
};
export default BookingCalender;
