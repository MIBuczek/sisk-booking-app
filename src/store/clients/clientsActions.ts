import {IClient, IClientsActions, AppThunk} from 'models';
import {
   CLIENTS_STATE,
   MODAL_TYPES,
   parseFirebaseClientData,
   reportStoreError,
   SAVING_STAGE
} from 'utils';
import {db} from 'utils/variables/firebase-const';
import {openModal} from 'store';
import {addDoc, collection, deleteDoc, doc, getDocs, updateDoc} from 'firebase/firestore/lite';

const CLIENT_COLLECTION_KEY: Readonly<'clients'> = 'clients';

/**
 * Generate redux payload fetching client data action.
 *
 * @returns {IClientsActions}
 */
export const fetchingClients = (): IClientsActions => ({
   type: CLIENTS_STATE.GET_CLIENT,
   payload: {
      isFetching: true,
      savingStage: SAVING_STAGE.INITIAL,
      errorMessage: '',
      clients: []
   }
});

/**
 * Generate redux payload fetching success client data action.
 *
 * @param {String} type
 * @param {Array<IClient>} clients
 * @returns {IClientsActions}
 */
const fetchingClientsDone = (type: CLIENTS_STATE, clients: IClient[] = []): IClientsActions => ({
   type,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.SUCCESS,
      errorMessage: '',
      clients
   }
});

/**
 * Generate redux payload fetching failed client data action.
 *
 * @param {String} errorMessage
 * @returns {IClientsActions}
 */
const fetchingClientsError = (errorMessage: string): IClientsActions => ({
   type: CLIENTS_STATE.ERROR_CLIENT,
   payload: {
      isFetching: false,
      savingStage: SAVING_STAGE.ERROR,
      errorMessage,
      clients: []
   }
});

/**
 * Client store action to get all clients records from firebase clients collections.
 */
export const getClientsData =
   (): AppThunk<Promise<void>> =>
   async (dispatch): Promise<void> => {
      dispatch(fetchingClients());
      try {
         const clientsCollection = await collection(db, CLIENT_COLLECTION_KEY);
         const documents = await getDocs(clientsCollection);
         const clients: IClient[] = documents.docs.map(parseFirebaseClientData);
         dispatch(fetchingClientsDone(CLIENTS_STATE.GET_CLIENT, clients));
      } catch (err) {
         dispatch(
            fetchingClientsError('Problem z serverem. Nie można pobrać bazy danych z klientami.')
         );
         reportStoreError('getClientsData', err);
      }
   };

/**
 * Client store action to add client records to firebase clients collections.
 */
export const addClient =
   (clientData: IClient): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      try {
         const addedDocument = await addDoc(collection(db, CLIENT_COLLECTION_KEY), clientData);
         const {clients} = getStore().clientStore;
         dispatch(
            fetchingClientsDone(CLIENTS_STATE.ADD_CLIENT, [
               {...clientData, id: addedDocument.id},
               ...clients
            ])
         );
         dispatch(openModal(MODAL_TYPES.SUCCESS, 'Klient został dodany pomyślnie do bazy danych'));
      } catch (err) {
         dispatch(
            fetchingClientsError('Problem z serverem. Nie można dodać klienta do bazy danych')
         );
         reportStoreError('addClient', err);
      }
   };

/**
 * Client store action to update client records to firebase clients collections.
 */
export const updateClient =
   (clientData: IClient): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      try {
         if (!clientData.id) return;
         await updateDoc(doc(db, CLIENT_COLLECTION_KEY, clientData.id), clientData);
         const {clients} = getStore().clientStore;
         const clientIndex = clients.findIndex((c) => c.id === clientData.id);
         clients.splice(clientIndex, 1, clientData);
         dispatch(fetchingClientsDone(CLIENTS_STATE.UPDATE_CLIENT, clients));
         dispatch(openModal(MODAL_TYPES.SUCCESS, 'Dane klienta zostały zmienione pomyślnie'));
      } catch (err) {
         dispatch(
            fetchingClientsError('Problem z serverem. Nie można zaktualizować danych klienta.')
         );
         reportStoreError('updateClient', err);
      }
   };

/**
 * Client store action to delete client records to firebase clients collections.
 */
export const deleteClient =
   (id: string): AppThunk<Promise<void>> =>
   async (dispatch, getStore): Promise<void> => {
      try {
         await deleteDoc(doc(db, CLIENT_COLLECTION_KEY, id));
         const {clients} = getStore().clientStore;
         const updatedClients: IClient[] = clients.filter((client: IClient) => client.id !== id);
         dispatch(fetchingClientsDone(CLIENTS_STATE.DELETE_CLIENT, updatedClients));
         dispatch(
            openModal(MODAL_TYPES.SUCCESS, 'Klient został pomyślnie skasowany z bazy danych')
         );
      } catch (err) {
         dispatch(fetchingClientsError('Problem z serverem. Nie można skasować danych klienta.'));
         reportStoreError('deleteClient', err);
      }
   };
