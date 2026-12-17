import { Navigate, type NavigateProps } from 'react-router-dom';
import { useIsPresent } from 'framer-motion';

/**
 * <Navigate> that only fires while its page is present. Pages keep rendering
 * during their exit animation; a plain <Navigate> there would redirect again
 * on every location change and loop.
 */
export function Redirect(props: NavigateProps) {
  const isPresent = useIsPresent();
  return isPresent ? <Navigate {...props} /> : null;
}
