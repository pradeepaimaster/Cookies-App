import { Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Redirect } from './Redirect';

/** Sends logged-out visitors to /login and remembers where they were going. */
export function ProtectedRoute() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  if (!user) return <Redirect to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
