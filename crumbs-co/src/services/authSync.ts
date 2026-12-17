import { useAuthStore } from '@/store/authStore';
import { authService } from './authService';

/**
 * Keeps authStore in step with the backend's session (Firebase's
 * onAuthStateChanged). With the mock backend this does nothing.
 * Call once at startup.
 */
export function startAuthSync(): () => void {
  return authService.onUserChanged((user) => {
    const store = useAuthStore.getState();
    if (user) store.setSession(user, '', store.remember);
    else if (store.user) store.logout();
  });
}
