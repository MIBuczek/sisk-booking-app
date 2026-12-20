import {UnknownAction} from 'redux';
import {ThunkAction} from 'redux-thunk';
import {
   IModal,
   IAuthPayload,
   IBookingsPayload,
   IClientsPayload,
   IUserPayload,
   IBuildingPayload
} from 'models';
import {SAVING_STAGE} from 'utils';

interface IPayload {
   isFetching: boolean;
   savingStage: SAVING_STAGE;
   errorMessage: string;
}

interface IReduxState {
   authStore: IAuthPayload;
   clientStore: IClientsPayload;
   bookingStore: IBookingsPayload;
   buildingStore: IBuildingPayload;
   currentUserStore: IUserPayload;
   modal: IModal;
}

type AppThunk<ReturnType = void> = ThunkAction<ReturnType, IReduxState, unknown, UnknownAction>;

export type {IReduxState, IPayload, AppThunk};
