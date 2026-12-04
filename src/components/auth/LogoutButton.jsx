import { useAuth } from '../../hooks/useAuth';

import { useTranslation } from 'react-i18next';
export function LogoutButton() {
  const { t } = useTranslation();
  const { logout } = useAuth();

  return (
    <button type="button" onClick={logout}>
      {t('Déconnexion')}
    </button>
  );
}
