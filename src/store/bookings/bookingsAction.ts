import {
   addDoc,
   collection,
   deleteDoc,
   doc,
   endAt,
   getDoc,
   getDocs,
   limit,
   query,
   setDoc,
   startAt,
   updateDoc,
   where,
   orderBy,
   and
} from 'firebase/firestore/lite';
import type {QuerySnapshot} from 'firebase/firestore/lite';
import {
   BOOKING_STATE,
   BOOKING_WINDOW_LIMIT,
   BOOKING_WINDOW_MARGIN_DAYS,
   expandBookingWindow,
   FULL_BOOKING_WINDOW,
   getBookingDayRange,
   MODAL_TYPES,
   parseFirebaseBookingData,
   reportStoreError,
   reportStoreWarning,
   SAVING_STAGE,
   storeEmailNotification
} from 'utils';
import {db} from 'utils/variables/firebase-const';
import {IBooking, IBookingWindow, IBookingsAction, AppThunk} from 'models';
import {openModal} from 'store';
import {cloneDeep} from 'lodash-es';

const BOOKING_COLLECTION_KEY: Readonly<'bookings'> = 'bookings';
const SETTINGS_COLLECTION_KEY: Readonly<'settings'> = 'settings';
const BOOKING_RANGES_DOC_KEY: Readonly<'bookingRanges'> = 'bookingRanges';

/* Session caches: the marker is read once, and a windowed query that fails disables it for the tab. */
let bookingRangesReady: boolean | undefined;
let bookingWindowUnavailable = false;
let backfillInFlight: Promise<void> | undefined;

/**
 * Whether the collection carries the firstDay/lastDay range the windowed query filters on.
 * Until an admin has run the backfill it does not, and the public path keeps the full read.
 *
 * @returns {Promise<Boolean>}
 */
const areBookingRangesReady = async (): Promise<boolean> => {
   if (bookingRangesReady === undefined) {
      try {
         const settings = await getDoc(doc(db, SETTINGS_COLLECTION_KEY, BOOKING_RANGES_DOC_KEY));
         bookingRangesReady = settings.data()?.ready === true;
      } catch (err) {
         reportStoreError('areBookingRangesReady', err);
         bookingRangesReady = false;
      }
   }
   return bookingRangesReady;
};

/**
 * Accepted, unarchived bookings whose day range overlaps the window.
 *
 * @param {Object<IBookingWindow>} window
 * @returns {Promise<Array<IBooking>>}
 */
const fetchBookingWindow = async (window: IBookingWindow): Promise<IBooking[]> => {
   const bookingsQuery = query(
      collection(db, BOOKING_COLLECTION_KEY),
      and(
         where('accepted', '==', true),
         where('archive', '==', false),
         where('lastDay', '>=', window.start),
         where('firstDay', '<', window.end)
      ),
      orderBy('lastDay'),
      orderBy('firstDay'),
      limit(BOOKING_WINDOW_LIMIT)
   );
   const documents = await getDocs(bookingsQuery);
   if (documents.docs.length === BOOKING_WINDOW_LIMIT) {
      reportStoreWarning(
         'getBookingDataForUser',
         `The window reached the ${BOOKING_WINDOW_LIMIT} document cap and is incomplete.`
      );
   }
   return documents.docs.reduce(parseFirebaseBookingData, []);
};

/**
 * Every accepted, unarchived booking: the pre-window query, kept as the fallback path.
 *
 * @returns {Promise<Array<IBooking>>}
 */
const fetchAllAcceptedBookings = async (): Promise<IBooking[]> => {
   const bookingsQuery = query(
      collection(db, BOOKING_COLLECTION_KEY),
      and(where('accepted', '==', true), where('archive', '==', false))
   );
   const documents = await getDocs(bookingsQuery);
   return documents.docs.reduce(parseFirebaseBookingData, []);
};

/**
 * Writes firstDay/lastDay onto every booking that lacks them, then marks the collection as ready.
 * Runs once per deployment, driven by the admin panel, and is idempotent.
 */
const runBookingRangeBackfill = async (): Promise<void> => {
   try {
      const documents: QuerySnapshot = await getDocs(collection(db, BOOKING_COLLECTION_KEY));
      const pending = documents.docs.filter(
         (document) => !document.data().firstDay || !document.data().lastDay
      );

      await Promise.all(
         pending.map((document) => {
            const days: Date[] = (
               document.data().bookingTime as {
                  day: {toDate: () => Date};
               }[]
            ).map((item) => item.day.toDate());
            const range = getBookingDayRange(days);
            return range ? updateDoc(document.ref, range) : null;
         })
      );

      await setDoc(
         doc(db, SETTINGS_COLLECTION_KEY, BOOKING_RANGES_DOC_KEY),
         {ready: true, updatedAt: new Date().toISOString(), updatedCount: pending.length},
         {merge: true}
      );
      bookingRangesReady = true;
   } catch (err) {
      reportStoreError('backfillBookingRanges', err);
   } finally {
      backfillInFlight = undefined;
   }
};

/**
 * Day range of a booking document, so the windowed query can find it without reading bookingTime.
 *
 * @param {Object<IBooking>} booking
 * @returns {Object<IBooking>}
 */
const withBookingDayRange = (booking: IBooking): IBooking => {
   const range = getBookingDayRange(booking.bookingTime.map((item) => item.day));
   return range ? {...booking, ...range} : booking;
};

/**
 * Generate redux payload fetching bookings data action.
 *
 * @returns {IBookingsAction}
 */
export const fetchingBookings = (): IBookingsAction => ({
   type: BOOKING_STATE.INITIAL_BOOKING,
   payload: {
      isFetching: true,
      savingStage: SAVING_STAGE.INITIAL,
      errorMessage: '',
      booking: undefined,
      bookingTimeIndex: null,
      bookings: [],
      conflictedBookings: [],
      selectedLoadedPeriod: '[Od początku]'
   }
});

/**
 * Generate redux payload fetching success bookings data action.
 *
 * @param {String} type
 * @param {Array<IBooking>} bookings
 * @returns {IBookingsAction}
 */
export const fetchingBookingsDone = (
   type: BOOKING_STATE,
   bookings: IBooking[],
   selectedLoadedPeriod: string
): IBookingsAction => ({
   type,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.SUCCESS,
      errorMessage: '',
      booking: undefined,
      bookingTimeIndex: null,
      bookings,
      conflictedBookings: [],
      selectedLoadedPeriod
   }
});

/**
 * Generate redux payload fetching failed bookings data action.
 *
 * @param {String} errorMessage
 * @returns {IBookingsAction}
 */
export const fetchingBookingsError = (errorMessage: string): IBookingsAction => ({
   type: BOOKING_STATE.ERROR_BOOKING,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.ERROR,
      errorMessage,
      booking: undefined,
      bookingTimeIndex: null,
      bookings: [],
      conflictedBookings: [],
      selectedLoadedPeriod: '[N/A]'
   }
});

/**
 * Redux action that marks a window fetch as running without dropping the events already on screen.
 *
 * @param {Array<IBooking>} bookings
 * @param {String} selectedLoadedPeriod
 * @returns {IBookingsAction}
 */
export const fetchingBookingsWindow = (
   bookings: IBooking[],
   selectedLoadedPeriod: string
): IBookingsAction => ({
   type: BOOKING_STATE.INITIAL_BOOKING,
   payload: {
      isFetching: true,
      savingStage: SAVING_STAGE.INITIAL,
      errorMessage: '',
      booking: undefined,
      bookingTimeIndex: null,
      bookings,
      conflictedBookings: [],
      selectedLoadedPeriod
   }
});

/**
 * Redux action with the bookings of one window and the window they cover.
 *
 * @param {Array<IBooking>} bookings
 * @param {Object<IBookingWindow>} loadedBookingWindow
 * @param {String} selectedLoadedPeriod
 * @returns {IBookingsAction}
 */
export const fetchingBookingsWindowDone = (
   bookings: IBooking[],
   loadedBookingWindow: IBookingWindow,
   selectedLoadedPeriod: string
): IBookingsAction => ({
   type: BOOKING_STATE.GET_BOOKING,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.SUCCESS,
      errorMessage: '',
      booking: undefined,
      bookingTimeIndex: null,
      bookings,
      conflictedBookings: [],
      selectedLoadedPeriod,
      loadedBookingWindow
   }
});

export const getSingleBooking = (
   bookings: IBooking[],
   bookingTimeIndex: number | null,
   booking: IBooking | undefined,
   selectedLoadedPeriod: string
): IBookingsAction => ({
   type: BOOKING_STATE.GET_BOOKING,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.SUCCESS,
      errorMessage: '',
      booking,
      bookingTimeIndex,
      bookings,
      conflictedBookings: [],
      selectedLoadedPeriod
   }
});

/**
 * Dispatch store action to set booking conflicts.
 *
 * @param {Array<IBooking>} bookings
 * @param {Array<IBooking>} conflictedBookings
 * @returns {IBookingsAction}
 */
export const getBookingConflicts = (
   bookings: IBooking[],
   conflictedBookings: IBooking[],
   selectedLoadedPeriod: string
): IBookingsAction => ({
   type: BOOKING_STATE.GET_BOOKING_CONFLICTS,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.SUCCESS,
      errorMessage: '',
      booking: undefined,
      bookingTimeIndex: null,
      bookings,
      conflictedBookings,
      selectedLoadedPeriod
   }
});

/**
 * Dispatch store action to clear booking conflicts.
 *
 * @param {Array<IBooking>} bookings
 * @returns {IBookingsAction}
 */
export const clearBookingConflictsState = (
   bookings: IBooking[],
   selectedLoadedPeriod: string
): IBookingsAction => ({
   type: BOOKING_STATE.CLEAR_BOOKING_CONFLICTS,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.SUCCESS,
      errorMessage: '',
      booking: undefined,
      bookingTimeIndex: null,
      bookings,
      conflictedBookings: [],
      selectedLoadedPeriod
   }
});

/*
 * Booking store action to update current booking list by new structure.
 * [COMMENT] : RUN IF BOOKING STRUCTURE CHANGE !
   export const syncBookingData = (bookingList: IBooking[]): void => {
      try {
         const updatedBooking: IBooking[] = [];
         bookingList.forEach(async (b) => {
            await updateDoc(doc(db, BOOKING_COLLECTION_KEY, b.id), b);
            updatedBooking.push(b);
         });
         console.e(updatedBooking.length);
      } catch (err) {
         console.error(err);
      }
   };
*/

/**
 * Booking store action to get records form firebase in admin view by selected date range.
 */
export const getBookingsDataByDate =
   ({
      selectedLoadedPeriod,
      startDate,
      endDate
   }: {
      selectedLoadedPeriod: string;
      startDate: string;
      endDate: string;
   }): AppThunk<Promise<void>> =>
   async (dispatch): Promise<void> => {
      dispatch(fetchingBookings());
      try {
         const bookingCollection = await query(
            collection(db, BOOKING_COLLECTION_KEY),
            orderBy('createdAt'),
            startAt(startDate),
            endAt(endDate)
         );
         const documents = await getDocs(bookingCollection);
         const bookings: IBooking[] = documents.docs.reduce(parseFirebaseBookingData, []);
         dispatch(fetchingBookingsDone(BOOKING_STATE.GET_BOOKING, bookings, selectedLoadedPeriod));
      } catch (err) {
         dispatch(
            fetchingBookingsError('Problem z serverem. Nie można pobrac danych rezerwacyjnych.')
         );
         reportStoreError('getBookingsDataByDate', err);
      }
   };

/**
 * Booking store action to get records form firebase in admin view.
 */
export const getBookingsData =
   (): AppThunk<Promise<void>> =>
   async (dispatch): Promise<void> => {
      dispatch(fetchingBookings());
      try {
         const bookingCollection = query(
            collection(db, BOOKING_COLLECTION_KEY),
            where('archive', '==', false)
         );
         const documents = await getDocs(bookingCollection);
         const bookings: IBooking[] = documents.docs.reduce(parseFirebaseBookingData, []);
         /* This is method to run just once to sync data with new updates */
         // syncBookingData(bookings);
         dispatch(fetchingBookingsDone(BOOKING_STATE.GET_BOOKING, bookings, '[Od początku]'));
      } catch (err) {
         dispatch(
            fetchingBookingsError('Problem z serverem. Nie można pobrac danych rezerwacyjnych.')
         );
         reportStoreError('getBookingsData', err);
      }
   };

/**
 * Booking store action to get the bookings the public calendar shows for one window.
 *
 * The window is widened by BOOKING_WINDOW_MARGIN_DAYS so a few weeks of navigation stay cached.
 * While the collection has no day ranges, or when the range query cannot run (missing composite
 * index, rules not deployed), the action falls back to the full read and marks the whole
 * collection as loaded, so the calendar behaves exactly as before.
 *
 * @param {Object<IBookingWindow>} requested
 */
export const getBookingDataForUser =
   (requested: IBookingWindow): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      const {bookings: loadedBookings, selectedLoadedPeriod} = getStore().bookingStore;
      dispatch(fetchingBookingsWindow(loadedBookings, selectedLoadedPeriod));

      const window = expandBookingWindow(requested, BOOKING_WINDOW_MARGIN_DAYS);

      try {
         if (!bookingWindowUnavailable && (await areBookingRangesReady())) {
            try {
               const bookings = await fetchBookingWindow(window);
               dispatch(fetchingBookingsWindowDone(bookings, window, selectedLoadedPeriod));
               return;
            } catch (err) {
               /* A missing index must not empty the calendar, so the full read takes over for this tab. */
               bookingWindowUnavailable = true;
               reportStoreError('getBookingDataForUser', err);
            }
         }

         const bookings = await fetchAllAcceptedBookings();
         dispatch(fetchingBookingsWindowDone(bookings, FULL_BOOKING_WINDOW, selectedLoadedPeriod));
      } catch (err) {
         dispatch(
            fetchingBookingsError('Problem z serverem. Nie można pobrac danych rezerwacyjnych.')
         );
         reportStoreError('getBookingDataForUser', err);
      }
   };

/**
 * One-time migration for documents written before the day range existed: stores firstDay/lastDay
 * on every booking that lacks them and then marks the collection as ready. Idempotent, and the
 * admin panel calls it after sign-in; it needs staff write access, which the rules grant.
 */
export const backfillBookingRanges = (): AppThunk<Promise<void>> => async (): Promise<void> => {
   if (bookingRangesReady === true) {
      return;
   }

   backfillInFlight = backfillInFlight ?? runBookingRangeBackfill();

   await backfillInFlight;
};

/**
 * Booking store action to add records to firebase database bookings collection.
 */
export const addBooking =
   (
      bookingData: IBooking,
      isAdmin: boolean,
      sendEmailNotification: boolean
   ): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      try {
         const addedDocument = await addDoc(
            collection(db, BOOKING_COLLECTION_KEY),
            withBookingDayRange(bookingData)
         );

         const {
            bookingStore: {bookings, selectedLoadedPeriod},
            buildingStore: {buildings}
         } = getStore();

         const newBookings: IBooking[] = [{...bookingData, id: addedDocument.id}, ...bookings];

         dispatch(
            fetchingBookingsDone(BOOKING_STATE.ADD_BOOKING, newBookings, selectedLoadedPeriod)
         );
         dispatch(openModal(MODAL_TYPES.SUCCESS, 'Rezerwacji została dodana pomyślnie'));

         const building = buildings.find((b) => b.property === bookingData.building);

         if (!sendEmailNotification) {
            return;
         }

         const emailResp = await storeEmailNotification(bookingData, isAdmin, building?.email);
         if (emailResp > 200) {
            dispatch(
               openModal(
                  MODAL_TYPES.ERROR,
                  'Problem z serverem. Nie można było wysłać notyfikacji mailowej.'
               )
            );
         }
      } catch (err) {
         dispatch(
            openModal(MODAL_TYPES.ERROR, 'Problem z serverem. Nie można dodac Twojej rezerwacji.')
         );

         reportStoreError('addBooking', err);
      }
   };

/**
 * Booking store action to update records to firebase database bookings collection.
 */
export const updateBooking =
   (
      bookingData: IBooking,
      isAdmin: boolean,
      sendEmailNotification: boolean
   ): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      try {
         await updateDoc(
            doc(db, BOOKING_COLLECTION_KEY, bookingData.id),
            withBookingDayRange(bookingData)
         );

         const {
            bookingStore: {bookings, selectedLoadedPeriod},
            buildingStore: {buildings}
         } = getStore();

         const clonedBookings = cloneDeep(bookings);
         const bookingIndex = clonedBookings.findIndex((b) => b.id === bookingData.id);
         clonedBookings.splice(bookingIndex, 1, bookingData);

         dispatch(
            fetchingBookingsDone(BOOKING_STATE.UPDATE_BOOKING, clonedBookings, selectedLoadedPeriod)
         );
         dispatch(openModal(MODAL_TYPES.SUCCESS, 'Rezerwacji została zaktualizowana pomyślnie'));

         const building = buildings.find((b) => b.property === bookingData.building);

         if (!sendEmailNotification) {
            return;
         }

         const emailResp = await storeEmailNotification(bookingData, isAdmin, building?.email);
         if (emailResp > 200) {
            dispatch(
               openModal(
                  MODAL_TYPES.ERROR,
                  'Problem z serverem. Nie można było wysłać notyfikacji mailowej.'
               )
            );
         }
      } catch (err) {
         dispatch(
            openModal(MODAL_TYPES.ERROR, 'Problem z serverem. Nie można zaktualizować rezerwacji.')
         );
         reportStoreError('updateBooking', err);
      }
   };

/**
 * Booking store action to get current booking records from already stored bookings state.
 */
export const getCurrentBooking =
   (id: string, bookingTimeIndex: number): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      const {bookings, selectedLoadedPeriod} = getStore().bookingStore;
      const currentBooking = bookings.find((b) => b.id === id);
      if (currentBooking) {
         dispatch(
            getSingleBooking(bookings, bookingTimeIndex, currentBooking, selectedLoadedPeriod)
         );
      } else {
         dispatch(
            fetchingBookingsError('Problem z serverem. Nie można pokazac wybranej rezerwacji.')
         );
      }
   };

/**
 * Booking store action to get current booking records from already stored bookings state.
 */
export const clearCurrentBooking =
   (): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      const {bookings, selectedLoadedPeriod} = getStore().bookingStore;
      dispatch(getSingleBooking(bookings, null, undefined, selectedLoadedPeriod));
   };

/**
 * Booking store action to delete records to firebase database bookings collection.
 */
export const deleteBooking =
   (id: string): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      try {
         await deleteDoc(doc(db, BOOKING_COLLECTION_KEY, id));
         const {bookings, selectedLoadedPeriod} = getStore().bookingStore;
         const newBookings: IBooking[] = bookings.filter((booking: IBooking) => booking.id !== id);
         dispatch(
            fetchingBookingsDone(BOOKING_STATE.DELETE_BOOKING, newBookings, selectedLoadedPeriod)
         );
         dispatch(openModal(MODAL_TYPES.SUCCESS, 'Kasowanie elementu przebiegło pomyślnie'));
      } catch (err) {
         dispatch(
            openModal(MODAL_TYPES.ERROR, 'Problem z serverem. Nie można skasować rezerwacji.')
         );
         reportStoreError('deleteBooking', err);
      }
   };

/**
 * Booking store action to updated booking state by conflicted bookings.
 */
export const updateBookingConflicts =
   (conflictedBookings: IBooking[]): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      const {bookings, selectedLoadedPeriod} = getStore().bookingStore;
      dispatch(getBookingConflicts(bookings, conflictedBookings, selectedLoadedPeriod));
   };

/**
 * Booking store action to clear booking state by conflicted bookings.
 */
export const clearBookingConflicts =
   (): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      const {bookings, selectedLoadedPeriod} = getStore().bookingStore;
      dispatch(clearBookingConflictsState(bookings, selectedLoadedPeriod));
   };
