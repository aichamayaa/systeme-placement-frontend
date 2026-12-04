import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { RecommandationForm } from '../../components/recommandations/RecommandationForm';
import { RecommandationTable } from '../../components/recommandations/RecommandationTable';
import { getEmployeurs } from '../../services/entrepriseService';
import { suiviService } from '../../services/suiviService';
import {
  envoyerRecommandation,
  getRecommandationsEtudiant
} from '../../services/recommandationService';

import { useTranslation } from 'react-i18next';
function messageErreur(error) {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ');
  }

  return data?.message ?? data?.title ?? error.message;
}

export function RecommandationsPage() {
  const { t } = useTranslation();
  const [etudiants, setEtudiants] = useState([]);
  const [employeurs, setEmployeurs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [recommandations, setRecommandations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingRecommandations, setLoadingRecommandations] = useState(false);
  const [loadingForm, setLoadingForm] = useState(false);

  const [erreur, setErreur] = useState('');
  const [erreurForm, setErreurForm] = useState('');
  const [succes, setSucces] = useState('');

  async function chargerDonnees() {
    setLoading(true);
    setErreur('');

    try {
      const [etudiantsData, employeursData] = await Promise.all([
        suiviService.getEtudiantsSuivis(),
        getEmployeurs()
      ]);

      setEtudiants(etudiantsData);
      setEmployeurs(employeursData);
    } catch (error) {
      setErreur(messageErreur(error));
      setEtudiants([]);
      setEmployeurs([]);
    } finally {
      setLoading(false);
    }
  }

  async function ouvrirEtudiant(etudiant) {
    setSelected(etudiant);
    setRecommandations([]);
    setErreur('');
    setErreurForm('');
    setSucces('');
    setLoadingRecommandations(true);

    try {
      const data = await getRecommandationsEtudiant(etudiant.idEtudiant);
      setRecommandations(data);
    } catch (error) {
      setErreur(messageErreur(error));
      setRecommandations([]);
    } finally {
      setLoadingRecommandations(false);
    }
  }

  async function handleEnvoyer(idEmployeurDestinataire, commentaire, lettre) {
    if (!selected) {
      return;
    }

    setLoadingForm(true);
    setErreurForm('');
    setSucces('');

    try {
      await envoyerRecommandation(
        selected.idEtudiant,
        idEmployeurDestinataire,
        commentaire,
        lettre
      );

      const data = await getRecommandationsEtudiant(selected.idEtudiant);
      setRecommandations(data);

      setSucces(t('Recommandation envoyée avec succès.'));
    } catch (error) {
      setErreurForm(messageErreur(error));
    } finally {
      setLoadingForm(false);
    }
  }

  useEffect(() => {
    chargerDonnees();
  }, []);

  return (
    <AppLayout>
      <section className="page-header">
        <p className="page-kicker">{t('Responsable de stage')}</p>
        <h1>{t('Recommandations')}</h1>
        <p>
          {t('Recommandez un étudiant à un employeur avec un commentaire ou une lettre.')}
        </p>
      </section>

      {succes && <p className="notice notice-success">{succes}</p>}
      {erreur && <p className="notice notice-error">{erreur}</p>}

      <section className="admin-grid">
        <div className="panel admin-list-panel">
          <h2>{t('Étudiants suivis')}</h2>

          {loading && <p>{t('Chargement des étudiants...')}</p>}

          {!loading && etudiants.length === 0 && (
            <div className="empty-state">
              <h2>{t('Aucun étudiant trouvé')}</h2>
              <p>
                {t('Aucun étudiant n’est rattaché à votre collège pour le moment.')}
              </p>
            </div>
          )}

          {!loading && etudiants.length > 0 && (
            <div className="table-shell">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('Étudiant')}</th>
                    <th>{t('Action')}</th>
                  </tr>
                </thead>

                <tbody>
                  {etudiants.map((etudiant) => (
                    <tr key={etudiant.idEtudiant}>
                      <td>
                        <strong>
                          {etudiant.prenom} {etudiant.nom}
                        </strong>
                        <br />
                        <span>{etudiant.courriel}</span>
                      </td>

                      <td>
                        <button
                          className="table-action"
                          type="button"
                          onClick={() => ouvrirEtudiant(etudiant)}
                        >
                          {t('Recommander')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel">
          {!selected && (
            <div className="empty-state">
              <h2>{t('Recommandation')}</h2>
              <p>
                {t('Sélectionnez un étudiant pour envoyer une recommandation à un employeur.')}
              </p>
            </div>
          )}

          {selected && (
            <>
              <h2>
                {selected.prenom} {selected.nom}
              </h2>

              <p>{selected.courriel}</p>

              <h3>{t('Recommandations envoyées')}</h3>

              {loadingRecommandations ? (
                <p>{t('Chargement des recommandations...')}</p>
              ) : (
                <RecommandationTable recommandations={recommandations} />
              )}

              <div style={{ marginTop: '24px' }}>
                <RecommandationForm
                  employeurs={employeurs}
                  onEnvoyer={handleEnvoyer}
                  loading={loadingForm}
                  error={erreurForm}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </AppLayout>
  );
}