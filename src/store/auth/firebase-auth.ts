import {getAuth, signInWithEmailAndPassword, signOut} from 'firebase/auth';
import {firebaseApp} from 'utils/variables/firebase-const';

/* Loaded through `import()` from authAction, so only these three entry points of the SDK reach the bundle. */
const auth = () => getAuth(firebaseApp);

const signIn = async (email: string, password: string): Promise<string | undefined> =>
   (await signInWithEmailAndPassword(auth(), email, password)).user?.uid;

const signOutUser = async (): Promise<void> => signOut(auth());

export {signIn, signOutUser};
