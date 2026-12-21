import * as React from 'react';
import {useDispatch, useSelector} from 'react-redux';
import * as StoreActions from 'store';
import {IReduxState} from 'models';
import {SAVING_STAGE} from 'utils';
import {isEmpty} from 'lodash-es';

export interface IProps {
   children: React.ReactNode;
}

/**
 * Prepare redux store during app initialization.
 *
 * @param {IProps} props
 * @returns
 */
const PrepareStore: React.FC<IProps> = ({children}): React.JSX.Element => {
   const dispatch = useDispatch();
   const {buildings, savingStage} = useSelector((state: IReduxState) => state.buildingStore);

   /**
    * Effect to start loading data from firebase
    */
   React.useEffect(() => {
      if (isEmpty(buildings) && savingStage === SAVING_STAGE.INITIAL)
         dispatch(StoreActions.getBuildingsData());
   }, []);

   return <>{children}</>;
};

export default PrepareStore;
