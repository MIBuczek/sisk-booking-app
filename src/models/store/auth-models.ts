import {IPayload} from 'models';
import {LOGIN_STATE} from 'utils';

interface IAuth {
   email: string;
   uid: string;
}

interface IAuthPayload extends IPayload {
   auth?: IAuth;
}

// Redux's UnknownAction requires the implicit index signature that only a type alias gets.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type IAuthAction = {
   type: LOGIN_STATE;
   payload: IAuthPayload;
};

export type {IAuth, IAuthPayload, IAuthAction};
