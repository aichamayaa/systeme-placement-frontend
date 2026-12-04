import { useTranslation } from 'react-i18next';
export function OffrePdfPage() {
  const { t } = useTranslation();
  return <h1>{t('Offre en format PDF')}</h1>;
}
