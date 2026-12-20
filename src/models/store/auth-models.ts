import {IPayload} from 'models';

interface IAuth {
   email: string;
   uid: string;
}

interface IAuthPayload extends IPayload {
   auth?: IAuth;
}

type IAuthAction = {
   type: string;
   payload: IAuthPayload;
};

export type {IAuth, IAuthPayload, IAuthAction};
