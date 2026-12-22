import * as React from 'react';

interface IFieldIds {
   id: string;
   errorId: string;
}

const FieldIdsContext = React.createContext<IFieldIds | undefined>(undefined);

/**
 * Ids of the FormField a control sits in, so the control can carry the label and the error.
 *
 * @returns {IFieldIds | undefined} Field ids, or undefined outside a FormField
 */
const useFieldIds = (): IFieldIds | undefined => React.useContext(FieldIdsContext);

export {FieldIdsContext, useFieldIds};
export type {IFieldIds};
