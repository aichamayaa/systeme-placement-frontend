import { formatDate } from '../../utils/formatDate';
import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useAuth } from '../../hooks/useAuth';
import { stageService } from '../../services/stageService';
import { formatRole, formatStatus } from '../../utils/formatStatus';

import { useTranslation } from 'react-i18next';
export function ConfirmationsStagePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stages, setStages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [motif, setMotif] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const roleConfirmation =
    user?.role === 'Employeur' ? 'Employeur' : 'ResponsableStage';

  async function chargerStages() {
    setLoading(true);
    const data = await stageService.getStages();
    setStages(data);
    setLoading(false);
  }

  async function ouvrirStage(idStage) {
    const data = await stageService.getStageById(idStage);
    setSelected(data);
    setMotif('');
    setMessage('');
  }

  function confirmationDejaFaite(stage) {
    return stage.confirmations?.some(
      (confirmation) => confirmation.typeConfirmation === roleConfirmation
    );
  }

  async function confirmer(decision) {
    if (!selected) {
      return;
    }

    const updated = await stageService.confirmerStage(selected.idStage, {
      decision,
      motif
    });

    setSelected(updated);
    setMessage(
      decision === 'Accepte'
        ? t('Confirmation acceptée enregistrée.')
        : t('Confirmation refusée enregistrée.')
    );
    await chargerStages();
  }

  useEffect(() => {
    chargerStages();
  }, []);

  return (
    <AppLayout>
      <section className="page-header">
        <p className="page-kicker">{t('Stages')}</p>
        <h1>{t('Confirmations de stage')}</h1>
        <p>
          {t('Confirmez séparément les stages afin d’officialiser le placement des étudiants.')}
        </p>
      </section>

      {message && <p className="notice notice-success">{message}</p>}

      <section className="admin-grid">
        <div className="panel admin-list-panel">
          <h2>{t('Stages')}</h2>

          {loading && <p>{t('Chargement des stages...')}</p>}

          {!loading && stages.length === 0 && (
            <div className="empty-state">
              <h2>{t('Aucun stage')}</h2>
              <p>{t('Aucun stage n’est disponible pour confirmation.')}</p>
            </div>
          )}

          {!loading && stages.length > 0 && (
            <div className="table-shell">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('Étudiant')}</th>
                    <th>{t('Offre')}</th>
                    <th>{t('Statut')}</th>
                    <th>{t('Confirmations')}</th>
                    <th>{t('Action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {stages.map((stage) => (
                    <tr key={stage.idStage}>
                      <td>{stage.nomEtudiant}</td>
                      <td>{stage.titreOffre ?? t('Offre non précisée')}</td>
                      <td>
                        <span className="badge badge-muted">{formatStatus(stage.statut)}</span>
                      </td>
                      <td>{stage.confirmations?.length ?? 0}/2</td>
                      <td>
                        <button
                          className="table-action"
                          type="button"
                          onClick={() => ouvrirStage(stage.idStage)}
                        >
                          {t('Voir')}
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
              <h2>{t('Détail du stage')}</h2>
              <p>{t('Sélectionnez un stage pour voir ses confirmations.')}</p>
            </div>
          )}

          {selected && (
            <>
              <h2>{selected.nomEtudiant}</h2>
              <p>
                {t('Statut :')} <strong>{formatStatus(selected.statut)}</strong>
              </p>

              <dl className="offre-detail__dl">
                <dt>{t('Offre de stage')}</dt>
                <dd>{selected.titreOffre ?? t('Non précisée')}</dd>


                <dt>{t('Lieu')}</dt>
                <dd>{selected.lieu ?? t('Non précisé')}</dd>

                <dt>{t('Superviseur en entreprise')}</dt>
                <dd>{selected.superviseur ?? t('À définir')}</dd>

                <dt>{t('Début')}</dt>
                <dd>
                  {selected.dateDebut
                    ? formatDate(selected.dateDebut)
                    : t('Non précisé')}
                </dd>

                <dt>{t('Fin')}</dt>
                <dd>
                  {selected.dateFin
                    ? formatDate(selected.dateFin)
                    : t('Non précisé')}
                </dd>
              </dl>

              <h3>{t('Confirmations')}</h3>

              {selected.confirmations.length === 0 ? (
                <p>{t('Aucune confirmation enregistrée.')}</p>
              ) : (
                <div className="documents-liste">
                  {selected.confirmations.map((confirmation) => (
                    <div
                      className="document-item"
                      key={confirmation.idConfirmation}
                    >
                      <div>
                        <strong>{formatRole(confirmation.typeConfirmation)}</strong>
                        <p>{confirmation.motif ?? t('Aucun motif')}</p>
                      </div>
                      <span className="badge badge-muted">
                        {formatStatus(confirmation.decision)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {confirmationDejaFaite(selected) ? (
                <p className="notice notice-success">
                  {t('Votre confirmation est déjà enregistrée.')}
                </p>
              ) : (
                <form className="admin-form">
                  <label>
                    {t('Motif ou commentaire')}
                    <textarea
                      rows="4"
                      value={motif}
                      onChange={(e) => setMotif(e.target.value)}
                    />
                  </label>

                  <div className="form-actions">
                    <button
                      className="primary-action"
                      type="button"
                      onClick={() => confirmer('Accepte')}
                    >
                      {t('Confirmer')}
                    </button>

                    <button
                      className="danger-action"
                      type="button"
                      onClick={() => confirmer('Refuse')}
                    >
                      {t('Refuser')}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </section>
    </AppLayout>
  );
}