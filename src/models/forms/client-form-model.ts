import {TSelect} from 'models';
import {CLIENT_TYPE} from 'utils';

interface IClientForm {
   type: TSelect<CLIENT_TYPE>;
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
}

export type {IClientForm};
