import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

import { useTranslation } from 'react-i18next';
export function ProtectedRoute({ children, roles }) {
  const { t } = useTranslation();
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <p>{t('Chargement...')}</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles?.length && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
