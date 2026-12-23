import {initializeApp} from 'firebase/app';
import {getFirestore} from 'firebase/firestore';
import {resolveFirebaseConfig} from 'utils/variables/firebase-config';

const firebaseApp = initializeApp(resolveFirebaseConfig(import.meta.env));

const db = getFirestore(firebaseApp);

export {db, firebaseApp};
