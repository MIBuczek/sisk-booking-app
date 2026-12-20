import {MODAL_STATE, MODAL_TYPES} from 'utils';

interface IModal {
   isOpen: boolean;
   message?: string;
   type?: MODAL_TYPES;
}

// Redux's UnknownAction requires the implicit index signature that only a type alias gets.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type IModalAction = {
   type: MODAL_STATE;
   payload: IModal;
};

export type {IModal, IModalAction};
