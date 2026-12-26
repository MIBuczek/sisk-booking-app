import {IUser, IUserAction, AppThunk} from 'models';
import {reportStoreError, SAVING_STAGE, USER_STATE} from 'utils';
import {doc, getDoc} from 'firebase/firestore/lite';
import {db} from 'utils/variables/firebase-const';

const USER_COLLECTION_KEY: Readonly<'users'> = 'users';

/**
 * Generate redux payload fetching current user action.
 *
 * @returns {IUserAction}
 */
const fetchingUserStart = (): IUserAction => ({
   type: USER_STATE.GET_USER,
   payload: {
      isFetching: true,
      savingStage: SAVING_STAGE.INITIAL,
      errorMessage: '',
      user: undefined
   }
});

/**
 * Generate redux payload fetching success current user action.
 *
 * @param {IUser} user
 * @returns {IUserAction}
 */
const fetchingUserDone = (user: IUser): IUserAction => ({
   type: USER_STATE.GET_USER,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.SUCCESS,
      errorMessage: '',
      user
   }
});

/**
 * Generate redux payload fetching failed current user action.
 *
 * @param {String} errorMessage
 * @returns {IUserAction}
 */
const fetchingUserError = (errorMessage: string): IUserAction => ({
   type: USER_STATE.ERROR_USER,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.ERROR,
      errorMessage,
      user: undefined
   }
});

/**
 * User store action to get already logged user.
 */
const getUserData =
   (): AppThunk<Promise<void>> =>
   async (dispatch, getState): Promise<void> => {
      dispatch(fetchingUserStart());
      try {
         const {auth} = getState().authStore;

         if (!auth?.uid) return;

         const userRef = doc(db, USER_COLLECTION_KEY, auth.uid);
         const currentUser = await getDoc(userRef);

         dispatch(fetchingUserDone({...(currentUser.data() as IUser)}));
      } catch (err) {
         dispatch(fetchingUserError('Problem z serverem. Nie można pobrac danych użytkownika.'));
         reportStoreError('getUserData', err);
      }
   };

export {fetchingUserStart, getUserData};
