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

interface IPayload {
   isFetching: boolean;
   savingStage: string;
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

type AppThunk<ReturnType = void> = ThunkAction<
   ReturnType,
   IReduxState,
   unknown,
   UnknownAction
>;

export type {IReduxState, IPayload, AppThunk};
