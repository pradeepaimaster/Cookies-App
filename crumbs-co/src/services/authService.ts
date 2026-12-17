import { firebaseEnabled } from '@/lib/firebase';
import { firebaseAuth } from './firebase/authFirebase';
import { mockAuth } from './mock/authMock';

export type { AuthResult, SignupInput } from './authTypes';

/** Firebase Auth when configured (see .env.example), otherwise the localStorage mock. */
export const authService = firebaseEnabled ? firebaseAuth : mockAuth;
