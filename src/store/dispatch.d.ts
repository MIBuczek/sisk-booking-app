import {Action, UnknownAction} from 'redux';
import {ThunkAction} from 'redux-thunk';
import {IReduxState} from 'models';

declare module 'redux' {
   // A function type cannot merge into the redux module, so this stays an interface.
   export interface Dispatch<A extends Action = UnknownAction> {
      // eslint-disable-next-line @typescript-eslint/prefer-function-type
      <ReturnType>(thunkAction: ThunkAction<ReturnType, IReduxState, unknown, A>): ReturnType;
   }
}
