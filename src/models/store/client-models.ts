import {IPayload} from 'models';
import {CLIENTS_STATE, CLIENT_TYPE} from 'utils';

interface IClient {
   type: CLIENT_TYPE;
   nick: string;
   name: string;
   contactPerson: string;
   phone: string;
   email: string;
   street: string;
   city: string;
   zipCode: string;
   nip?: string;
   id?: string;
   [x: string]: string | undefined;
}

interface IClientsPayload extends IPayload {
   clients: IClient[];
}

// Redux's UnknownAction requires the implicit index signature that only a type alias gets.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type IClientsActions = {
   type: CLIENTS_STATE;
   payload: IClientsPayload;
};

export type {IClient, IClientsPayload, IClientsActions};
