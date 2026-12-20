import {IPayload} from 'models';
import {USER_STATE} from 'utils';

interface IUser {
   [x: string]: string | boolean | string[];
   email: string;
   name: string;
   isAdmin: boolean;
   isEmployee: boolean;
   isOffice: boolean;
   city: string;
   building: string[];
}

interface IUserPayload extends IPayload {
   user?: IUser;
}

// Redux's UnknownAction requires the implicit index signature that only a type alias gets.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type IUserAction = {
   type: USER_STATE;
   payload: IUserPayload;
};

export type {IUser, IUserPayload, IUserAction};
