import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { OffreTable } from '../../components/offres/OffreTable';
import { getOffres } from '../../services/offreService';

import { useTranslation } from 'react-i18next';
export function StatutOffrePage() {
  const { t } = useTranslation();
  const [offres, setOffres] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    getOffres()
      .then(setOffres)
      .catch(() => setErreur(t('Impossible de récupérer les offres.')))
      .finally(() => setChargement(false));
  }, []);

  return (
    <AppLayout>
      <section className="dashboard-hero">
        <div>
          <p className="page-kicker">{t('Offres')}</p>
          <h1>{t('Statut des offres')}</h1>
          <p>{t('Consultez toutes les offres et leur statut actuel.')}</p>
        </div>
      </section>

      {chargement && <p>{t('Chargement...')}</p>}
      {erreur && <p className="form-error">{erreur}</p>}
      {!chargement && !erreur && (
        <OffreTable offres={offres} isEmployeur={false} onVoir={() => {}} />
      )}
    </AppLayout>
  );
}
