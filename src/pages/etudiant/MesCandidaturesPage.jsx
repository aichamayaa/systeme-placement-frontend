import { useEffect, useState, Fragment } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import {
  getMesCandidatures,
  mettreAJourCandidature,
  retirerCandidature
} from '../../services/candidatureService';
import { formatDate } from '../../utils/formatDate';

import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
const STATUT_LABELS = {
  EnAttente: 'En attente',
  Vue: 'Vue',
  Acceptee: 'Acceptée',
  Refusee: 'Refusée',
  Retiree: 'Retirée'
};

const STATUT_BADGE = {
  EnAttente: 'badge-muted',
  Vue: 'badge-vue',
  Acceptee: 'badge-success',
  Refusee: 'badge-danger',
  Retiree: 'badge-muted'
};

function getConfirmationContent(candidature) {
  if (candidature.emploiConfirme) {
    return {
      badge: i18n.t('Emploi confirmé'),
      badgeClass: 'badge-success',
      titre: i18n.t('Emploi confirmé'),
      message:
        candidature.messageConfirmationEmploi ||
        i18n.t("Emploi confirmé par l'employeur."),
      date: candidature.dateConfirmationEmploi
    };
  }

  if (candidature.stageConfirme) {
    return {
      badge: i18n.t('Stage confirmé'),
      badgeClass: 'badge-success',
      titre: i18n.t('Stage confirmé'),
      message:
        i18n.t('Votre stage a été confirmé par l’employeur et le responsable de stage.'),
      date: candidature.dateConfirmationStage
    };
  }

  if (candidature.nombreConfirmationsStage > 0) {
    return {
      badge: `${candidature.nombreConfirmationsStage}/2`,
      badgeClass: 'badge-muted',
      titre: i18n.t('Stage en confirmation'),
      message:
        i18n.t(
          candidature.nombreConfirmationsStage > 1
            ? 'Votre stage a reçu {{n}} confirmations sur 2.'
            : 'Votre stage a reçu {{n}} confirmation sur 2.',
          { n: candidature.nombreConfirmationsStage }
        ),
      date: candidature.dateConfirmationStage
    };
  }

  return null;
}

export function MesCandidaturesPage() {
  const { t } = useTranslation();
  const [candidatures, setCandidatures] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [message, setMessage] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editMessage, setEditMessage] = useState('');

  async function charger() {
    setChargement(true);

    try {
      const data = await getMesCandidatures();
      setCandidatures(data);
      setErreur(null);
    } catch {
      setErreur(t('Impossible de récupérer vos candidatures.'));
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function handleRetirer(id) {
    if (!window.confirm(t('Retirer cette candidature ?'))) return;

    try {
      await retirerCandidature(id);
      setMessage(t('Candidature retirée.'));
      charger();
    } catch {
      setErreur(t('Impossible de retirer la candidature.'));
    }
  }

  function ouvrirEdition(candidature) {
    setEditId(candidature.idCandidature);
    setEditMessage(candidature.messageMotivation ?? '');
    setMessage(null);
    setErreur(null);
  }

  async function handleEnregistrer(id) {
    try {
      await mettreAJourCandidature(id, editMessage);
      setMessage(t('Candidature mise à jour.'));
      setErreur(null);
      setEditId(null);
      await charger();
    } catch {
      setErreur(t('Impossible de mettre à jour la candidature.'));
    }
  }

  return (
    <AppLayout>
      <div className="page-header">
        <p className="page-kicker">{t('Espace étudiant')}</p>
        <h1>{t('Mes candidatures')}</h1>
        <p>
          {t('Suivez vos candidatures, modifiez votre message ou retirez une candidature.')}
        </p>
      </div>

      {message && <p className="notice notice-success">{message}</p>}
      {erreur && <p className="notice notice-error">{erreur}</p>}
      {chargement && <p>{t('Chargement...')}</p>}

      {!chargement && candidatures.length === 0 && (
        <div className="empty-state">
          <h2>{t('Aucune candidature')}</h2>
          <p>{t("Vous n'avez postulé à aucune offre pour le moment.")}</p>
        </div>
      )}

      {!chargement && candidatures.length > 0 && (
        <div className="table-shell">
          <table className="table">
            <thead>
              <tr>
                <th>{t('Offre')}</th>
                <th>{t('Statut')}</th>
                <th>{t('CV')}</th>
                <th>{t('Lettre')}</th>
                <th>{t('Date')}</th>
                <th>{t('Confirmé')}</th>
                <th>{t('Actions')}</th>
              </tr>
            </thead>

            <tbody>
              {candidatures.map((candidature) => {
                const confirmation = getConfirmationContent(candidature);

                return (
                  <Fragment key={candidature.idCandidature}>
                    <tr>
                      <td>{candidature.titreOffre}</td>

                      <td>
                        <span
                          className={`badge ${
                            STATUT_BADGE[candidature.statut] ?? 'badge-muted'
                          }`}
                        >
                          {t(STATUT_LABELS[candidature.statut] ?? candidature.statut)}
                        </span>
                      </td>

                      <td>{candidature.acv ? t('Oui') : t('Non')}</td>
                      <td>{candidature.aLettreMotivation ? t('Oui') : t('Non')}</td>
                      <td>{formatDate(candidature.dateCandidature)}</td>

                      <td>
                        {confirmation ? (
                          <span className={`badge ${confirmation.badgeClass}`}>
                            {confirmation.badge}
                          </span>
                        ) : (
                          <span>—</span>
                        )}
                      </td>

                      <td>
                        {candidature.statut === 'EnAttente' ? (
                          <div className="table-actions">
                            <button
                              type="button"
                              className="table-action"
                              onClick={() => ouvrirEdition(candidature)}
                            >
                              {t('Modifier')}
                            </button>

                            <button
                              type="button"
                              className="table-action danger-action"
                              onClick={() =>
                                handleRetirer(candidature.idCandidature)
                              }
                            >
                              {t('Retirer')}
                            </button>
                          </div>
                        ) : (
                          <span>—</span>
                        )}
                      </td>
                    </tr>

                    {['Acceptee', 'Refusee'].includes(candidature.statut) && (
                      <tr>
                        <td colSpan={7}>
                          <div className="candidature-reponse">
                            <strong className="candidature-reponse__titre">
                              {t('Réponse de l’employeur')}
                            </strong>

                            <p className="candidature-reponse__message">
                              {candidature.messageReponseEmployeur ||
                                t('Aucun message fourni.')}
                            </p>

                            {candidature.dateReponseEmployeur && (
                              <small className="candidature-reponse__date">
                                {t('Réponse reçue le')}{' '}
                                {formatDate(candidature.dateReponseEmployeur)}
                              </small>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}

                    {confirmation && (
                      <tr>
                        <td colSpan={7}>
                          <div className="candidature-reponse">
                            <strong className="candidature-reponse__titre">
                              {confirmation.titre}
                            </strong>

                            <p className="candidature-reponse__message">
                              {confirmation.message}
                            </p>

                            {confirmation.date && (
                              <small className="candidature-reponse__date">
                                {t('Confirmation reçue le')}{' '}
                                {formatDate(confirmation.date)}
                              </small>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}

                    {editId === candidature.idCandidature && (
                      <tr>
                        <td colSpan={7}>
                          <label>
                            {t('Nouveau message de motivation')}
                            <textarea
                              rows={3}
                              value={editMessage}
                              onChange={(e) => setEditMessage(e.target.value)}
                              style={{ width: '100%' }}
                            />
                          </label>

                          <div className="table-actions" style={{ marginTop: 8 }}>
                            <button
                              type="button"
                              className="primary-action"
                              onClick={() =>
                                handleEnregistrer(candidature.idCandidature)
                              }
                            >
                              {t('Enregistrer')}
                            </button>

                            <button
                              type="button"
                              className="secondary-action"
                              onClick={() => setEditId(null)}
                            >
                              {t('Annuler')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}