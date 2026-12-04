import { useContext } from 'react';
import { AuthContext } from '../context/AuthContextDefinition';

import i18n from '../i18n';
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(i18n.t('useAuth doit être utilisé dans AuthProvider.'));
  }

  return context;
}
