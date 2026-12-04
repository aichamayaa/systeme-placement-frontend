import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { getRecommandationsRecues } from '../../services/recommandationService';
import { formatDate } from '../../utils/formatDate';


import { useTranslation } from 'react-i18next';
export function RecommandationsRecuesPage() {
  const { t } = useTranslation();
  const [recommandations, setRecommandations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    async function chargerRecommandations() {
      setLoading(true);
      setErreur('');

      try {
        const data = await getRecommandationsRecues();
        setRecommandations(data);
      } catch {
        setErreur(t('Impossible de charger les recommandations reçues.'));
        setRecommandations([]);
      } finally {
        setLoading(false);
      }
    }

    chargerRecommandations();
  }, []);

  return (
    <AppLayout>
      <section className="page-header">
        <p className="page-kicker">{t('Employeur')}</p>
        <h1>{t('Recommandations reçues')}</h1>
        <p>
          {t('Consultez les étudiants recommandés par les responsables de stage et proposez une offre directe au besoin.')}
        </p>
      </section>

      {erreur && <p className="notice notice-error">{erreur}</p>}

      <section className="panel">
        {loading && <p>{t('Chargement des recommandations...')}</p>}

        {!loading && recommandations.length === 0 && (
          <div className="empty-state">
            <h2>{t('Aucune recommandation reçue')}</h2>
            <p>
              {t('Aucun responsable de stage ne vous a encore envoyé de recommandation.')}
            </p>
          </div>
        )}

        {!loading && recommandations.length > 0 && (
          <div className="table-shell">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('Étudiant')}</th>
                  <th>{t('Responsable')}</th>
                  <th>{t('Commentaire')}</th>
                  <th>{t('Lettre')}</th>
                  <th>{t('Date')}</th>
                  <th>{t('Action')}</th>
                </tr>
              </thead>

              <tbody>
                {recommandations.map((recommandation) => (
                  <tr key={recommandation.idRecommandation}>
                    <td>
                      <strong>
                        {recommandation.prenomEtudiant}{' '}
                        {recommandation.nomEtudiant}
                      </strong>
                    </td>

                    <td>
                      {recommandation.prenomAuteur}{' '}
                      {recommandation.nomAuteur}
                    </td>

                    <td>{recommandation.commentaire}</td>

                    <td>
                      {recommandation.aLettre ? (
                        <a
                          className="table-action"
                          href={`${import.meta.env.VITE_API_BASE_URL}/recommandations/${recommandation.idRecommandation}/lettre`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {t('Télécharger')}
                        </a>
                      ) : (
                        t('Aucune')
                      )}
                    </td>

                    <td>{formatDate(recommandation.dateCreation)}</td>

                    <td>
                      <Link
                        className="table-action"
                        to={`/employeur/offres-stage-directes?idEtudiant=${recommandation.idEtudiant}`}
                      >
                        {t('Faire une offre directe')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppLayout>
  );
}