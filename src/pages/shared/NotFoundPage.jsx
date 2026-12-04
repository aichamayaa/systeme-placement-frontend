import { useTranslation } from 'react-i18next';
export function NotFoundPage() {
  const { t } = useTranslation();
  return <h1>{t('Page introuvable')}</h1>;
}
