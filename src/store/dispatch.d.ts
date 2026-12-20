import {Action, UnknownAction} from 'redux';
import {ThunkAction} from 'redux-thunk';
import {IReduxState} from 'models';

declare module 'redux' {
   export interface Dispatch<A extends Action = UnknownAction> {
      <ReturnType>(thunkAction: ThunkAction<ReturnType, IReduxState, unknown, A>): ReturnType;
   }
}
