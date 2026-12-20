import {BUILDING_STATE, SIZE_OPTIONS} from 'utils';
import {IPayload} from 'models';

interface IExtraBuilding {
   lighting: boolean;
   toilets: boolean;
}
interface IBuilding {
   name: string;
   city: string;
   property: string;
   size: SIZE_OPTIONS[];
   extra: IExtraBuilding;
   phone: string;
   email: string;
   employees: string[];
   [x: string]: string | string[] | SIZE_OPTIONS[] | IExtraBuilding;
}

interface IBuildingPayload extends IPayload {
   buildings: IBuilding[];
}

// Redux's UnknownAction requires the implicit index signature that only a type alias gets.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type IBuildingAction = {
   type: BUILDING_STATE;
   payload: IBuildingPayload;
};

export type {IBuilding, IBuildingPayload, IBuildingAction};
