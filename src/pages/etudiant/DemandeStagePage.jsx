import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { getDomainesEtudes } from '../../services/domaineEtudeService';
import { creerDemandeStage, getMesDemandesStage } from '../../services/demandeStageService';
import { formatDate } from '../../utils/formatDate';

import { useTranslation } from 'react-i18next';
const STATUT_LABELS = {
  Ouverte: 'Ouverte',
  Pourvue: 'Pourvue',
  Annulee: 'Annulée'
};

const STATUT_BADGE = {
  Ouverte: 'badge-success',
  Pourvue: 'badge-muted',
  Annulee: 'badge-danger'
};

const SESSIONS = [
  'Hiver 2026',
  'Été 2026',
  'Automne 2026',
  'Hiver 2027',
  'Été 2027',
  'Automne 2027'
];

export function DemandeStagePage() {
  const { t } = useTranslation();
  const [domaines, setDomaines] = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [idDomaine, setIdDomaine] = useState('');
  const [periodeSouhaitee, setPeriodeSouhaitee] = useState('');
  const [competences, setCompetences] = useState('');
  const [description, setDescription] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState(null);
  const [erreur, setErreur] = useState(null);

  async function charger() {
    try {
      const data = await getMesDemandesStage();
      setDemandes(data);
    } catch {
      setErreur(t('Impossible de charger vos demandes.'));
    }
  }

  useEffect(() => {
    getDomainesEtudes()
      .then(setDomaines)
      .catch(() => setErreur(t('Impossible de charger les domaines.')));
    charger();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur(null);
    setMessage(null);
    if (!idDomaine || !description.trim()) {
      setErreur(t('Le domaine et la description sont obligatoires.'));
      return;
    }
    setEnvoi(true);
    try {
      await creerDemandeStage({
        idDomaine: Number(idDomaine),
        description,
        periodeSouhaitee: periodeSouhaitee || null,
        competences: competences || null
      });
      setMessage(t('Demande de stage envoyée.'));
      setIdDomaine('');
      setPeriodeSouhaitee('');
      setCompetences('');
      setDescription('');
      charger();
    } catch {
      setErreur(t("Impossible d'envoyer la demande de stage."));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <AppLayout>
      <div className="page-header">
        <p className="page-kicker">{t('Espace étudiant')}</p>
        <h1>{t('Demande de stage')}</h1>
        <p>{t('Formulez une demande de stage dans un domaine d’études.')}</p>
      </div>

      <form className="panel demande-stage-form" onSubmit={handleSubmit}>
        <div className="form-grid demande-stage-form__grid">
          <label className="demande-stage-form__field">
            {t('Domaine d’études *')}
            <select value={idDomaine} onChange={(e) => setIdDomaine(e.target.value)}>
              <option value="">{t('-- Choisir --')}</option>
              {domaines.map((d) => (
                <option key={d.idDomaine} value={d.idDomaine}>{d.nom}</option>
              ))}
            </select>
          </label>
          <label className="demande-stage-form__field">
            {t('Période souhaitée')}
            <select
              value={periodeSouhaitee}
              onChange={(e) => setPeriodeSouhaitee(e.target.value)}
            >
              <option value="">{t('-- Choisir --')}</option>
              {SESSIONS.map((s) => (
                <option key={s} value={s}>{t(s)}</option>
              ))}
            </select>
          </label>
          <label className="demande-stage-form__field demande-stage-form__field--full">
            {t('Compétences')}
            <textarea rows={2} value={competences} onChange={(e) => setCompetences(e.target.value)} />
          </label>
          <label className="demande-stage-form__field demande-stage-form__field--full">
            {t('Description du projet *')}
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </label>
        </div>

        {erreur && <p className="notice notice-error">{erreur}</p>}
        {message && <p className="notice notice-success">{message}</p>}

        <div className="form-actions">
          <button type="submit" className="primary-action" disabled={envoi}>
            {envoi ? t('Envoi...') : t('Envoyer la demande')}
          </button>
        </div>
      </form>

      <section className="panel demande-stage-list">
        <div className="demande-stage-list__header">
          <div>
            <p className="page-kicker">{t('Suivi')}</p>
            <h2>{t('Mes demandes de stage')}</h2>
          </div>

          <span className="badge badge-muted">
            {demandes.length}{' '}
            {demandes.length === 1 ? 'demande' : 'demandes'}
          </span>
        </div>

        {demandes.length === 0 ? (
          <div className="empty-state">
            {t('Aucune demande pour le moment.')}
          </div>
        ) : (
          <div className="table-shell">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('Domaine')}</th>
                  <th>{t('Période')}</th>
                  <th>{t('Statut')}</th>
                  <th>{t('Date')}</th>
                </tr>
              </thead>
              <tbody>
                {demandes.map((d) => (
                  <tr key={d.idDemandeStage}>
                    <td>{d.nomDomaine}</td>
                    <td>{d.periodeSouhaitee ?? '—'}</td>
                    <td>
                      <span className={`badge ${STATUT_BADGE[d.statut] ?? 'badge-muted'}`}>
                        {t(STATUT_LABELS[d.statut] ?? d.statut)}
                      </span>
                    </td>
                    <td>{formatDate(d.dateCreation)}</td>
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
