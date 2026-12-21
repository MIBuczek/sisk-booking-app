import React from 'react';
import styled from 'styled-components';
import Header from 'components/atoms/Header';
import BookingCalender from 'components/organisms/Calender';
import SideNav from 'components/organisms/SideNav';
import {fadeIn} from 'style/animation';
import {IMainState, IReduxState, TSelect} from 'models';
import {ADMIN_TABS, BUILDINGS_OPTIONS, initialMainState, MODAL_TYPES, SAVING_STAGE} from 'utils';
import {cloneDeep, isEmpty} from 'lodash-es';
import {useDispatch, useSelector} from 'react-redux';
import Modal from 'components/organisms/Modal';
import ModalInfo from 'components/molecules/modals/ModalInfo';
import {Navigate} from 'react-router-dom';
import {getBookingDataForUser} from 'store/bookings/bookingsAction';

const ModalBooking = React.lazy(() => import('components/molecules/modals/ModalBooking'));

const MainWrapper = styled.section`
   width: 100%;
   min-height: 100vh;
   margin-top: 5vh;
   display: flex;
   align-items: flex-start;
   justify-content: center;
   flex-wrap: wrap;
   animation: ${fadeIn} 0.5s linear;
   padding-bottom: 60px;
   @media (max-width: 1400px) {
      flex-direction: column;
      align-items: center;
      overflow: hidden;
   }
`;

export type IProps = Record<string, never>;

/**
 * User panel component
 *
 * @returns {React.JSX.Element} User panel
 */
const Main: React.FC<IProps> = (): React.JSX.Element => {
   const [mainState, setNavState] = React.useState<IMainState>(cloneDeep(initialMainState));

   const dispatch = useDispatch();
   const {isOpen, type} = useSelector((state: IReduxState) => state.modal);
   const {auth} = useSelector((state: IReduxState) => state.authStore);
   const {bookings, savingStage: bookingSavingStatus} = useSelector(
      (state: IReduxState) => state.bookingStore
   );

   /**
    * Function to handler main state on user view.
    * @param value
    * @param field
    */
   const mainStateHandler = (value: TSelect, field: string): void => {
      if (field === 'city') {
         setNavState(() => cloneDeep({city: value, building: BUILDINGS_OPTIONS[value.value][0]}));
      } else {
         setNavState((prev) => ({...prev, building: value}));
      }
   };

   React.useEffect(() => {
      if (!auth && isEmpty(bookings) && bookingSavingStatus === SAVING_STAGE.INITIAL) {
         dispatch(getBookingDataForUser());
      }
   }, []);

   if (auth) {
      return <Navigate to="/admin" />;
   }

   return (
      <MainWrapper>
         <Header>KALENDARZ REZERWACJI OBIEKTÓW</Header>
         <SideNav
            state={mainState}
            stateHandler={mainStateHandler}
            activeTab={ADMIN_TABS.BOOKINGS}
            tabHandler={() => null}
            isAdmin={false}
         />
         <BookingCalender mainState={mainState} />
         {isOpen && (
            <Modal customClassName={type === MODAL_TYPES.BOOKINGS ? 'overflow' : undefined}>
               {type === MODAL_TYPES.BOOKINGS && (
                  <React.Suspense fallback={null}>
                     <ModalBooking mainState={mainState} />
                  </React.Suspense>
               )}
               {type === MODAL_TYPES.SUCCESS && <ModalInfo header="Rezerwacja" />}
               {type === MODAL_TYPES.ERROR && <ModalInfo header="Rezerwacja" />}
            </Modal>
         )}
      </MainWrapper>
   );
};

export default Main;
