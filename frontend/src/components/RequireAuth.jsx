import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Only show a page to logged-in users (or only to admins)
 */
function RequireAuth({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/" replace state={{ from: location.pathname }} />;
  if (adminOnly && !isAdmin) return <Navigate to="/home" replace />;
  return children;
}

export default RequireAuth;
