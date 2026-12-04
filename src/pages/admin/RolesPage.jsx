import { useTranslation } from 'react-i18next';
export function RolesPage() {
  const { t } = useTranslation();
  return <h1>{t('Gestion des rôles')}</h1>;
}
