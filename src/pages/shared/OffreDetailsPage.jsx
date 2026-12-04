import { useTranslation } from 'react-i18next';
export function OffreDetailsPage() {
  const { t } = useTranslation();
  return <h1>{t('Détails de l’offre')}</h1>;
}
