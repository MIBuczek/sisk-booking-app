import {
   legacy_createStore,
   combineReducers,
   applyMiddleware,
   compose,
   Reducer,
   UnknownAction
} from 'redux';
import {thunk} from 'redux-thunk';
import {IReduxState} from 'models';
import {authStore, bookingStore, clientStore, buildingStore, currentUserStore, modal} from 'store';

/**
 * Combine reducers into one root reducer.
 */
const rootReducer = combineReducers({
   authStore,
   clientStore,
   bookingStore,
   currentUserStore,
   buildingStore,
   modal
}) as unknown as Reducer<IReduxState, UnknownAction>;

/**
 * Redux DevTools enhancer when the extension is available.
 */
const composeEnhancers =
   (window as unknown as {__REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: typeof compose})
      .__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ?? compose;

/**
 * Create general app store
 */
export const store = legacy_createStore(rootReducer, composeEnhancers(applyMiddleware(thunk)));
