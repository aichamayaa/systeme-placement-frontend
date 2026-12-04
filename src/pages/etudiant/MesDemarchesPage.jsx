import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { suiviService } from '../../services/suiviService';
import { formatDateTime } from '../../utils/formatDate';

import { useTranslation } from 'react-i18next';
export function MesDemarchesPage() {
  const { t } = useTranslation();
  const [demarches, setDemarches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    async function chargerDemarches() {
      try {
        // Appelle la fonction du service sans accent dans le nom.
        const data = await suiviService.getMesDemarches();
        setDemarches(data);
      } catch {
        setErreur(t('Impossible de charger vos démarches de suivi.'));
        setDemarches([]);
      } finally {
        setLoading(false);
      }
    }

    chargerDemarches();
  }, []);

  return (
    <AppLayout>
      <section className="page-header">
        <p className="page-kicker">{t('Étudiant')}</p>
        <h1>{t('Mes démarches de suivi')}</h1>
        <p>
          {t('Consultez les rencontres, appels et suivis partagés par votre responsable de stage.')}
        </p>
      </section>

      <section className="panel">
        {loading && <p>{t('Chargement des démarches...')}</p>}

        {!loading && erreur && (
          <p className="notice notice-error">{erreur}</p>
        )}

        {!loading && !erreur && demarches.length === 0 && (
          <div className="empty-state">
            <h2>{t('Aucune démarche visible')}</h2>
            <p>
              {t('Votre responsable de stage n’a pas encore partagé de démarche avec vous.')}
            </p>
          </div>
        )}

        {!loading && !erreur && demarches.length > 0 && (
          <div className="documents-liste">
            {demarches.map((demarche) => (
              <article className="document-item" key={demarche.idDemarche}>
                <div>
                  <strong>{demarche.typeDemarche}</strong>
                  <p>{demarche.note}</p>
                </div>

                <span>{formatDateTime(demarche.dateDemarche)}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  );
}