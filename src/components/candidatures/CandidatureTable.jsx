import { formatDate } from '../../utils/formatDate';

import { useTranslation } from 'react-i18next';
const STATUTS = ['EnAttente', 'Vue', 'Acceptee', 'Refusee'];

const STATUT_LABELS = {
    EnAttente: 'En attente',
    Vue: 'Vue',
    Acceptee: 'Acceptée',
    Refusee: 'Refusée',
};

const STATUT_BADGE = {
    EnAttente: 'badge-muted',
    Vue: 'badge-vue',
    Acceptee: 'badge-success',
    Refusee: 'badge-danger',
};

export function CandidatureTable({
    candidatures,
    onVoirDetail,
    onChangerStatut,
    onConfirmerEmploi, // Ajout
    isOffreEmploi // Ajout
}) {
    const { t } = useTranslation();
    if (!candidatures || candidatures.length === 0) {
        return (
            <div className="empty-state">
                <h2>{t('Aucune candidature reçue')}</h2>
                <p>{t('Les candidatures apparaîtront ici dès qu’un étudiant postulera.')}</p>
            </div>
        );
    }

    return (
        <div className="table-shell">
            <table className="table">
                <thead>
                    <tr>
                        <th>{t('Candidat')}</th>
                        <th>{t('Courriel')}</th>
                        <th>{t('Date')}</th>
                        <th>{t('CV')}</th>
                        <th>{t('Lettre')}</th>
                        <th>{t('Statut')}</th>
                        <th>{t('Actions')}</th>
                    </tr>
                </thead>
                <tbody>
                    {candidatures.map((c) => (
                        <tr key={c.idCandidature}>
                            <td>
                                <button
                                    type="button"
                                    className="offre-table__titre-btn"
                                    onClick={() => onVoirDetail(c.idCandidature)}
                                >
                                    {c.prenomEtudiant} {c.nomEtudiant}
                                </button>
                            </td>
                            <td>{c.courrielEtudiant ?? c.emailEtudiant ?? '-'}</td> {/* Modification ici */}
                            <td>{formatDate(c.dateCandidature)}</td>
                            <td>{c.acv ? t('Oui') : t('Non')}</td>
                            <td>{c.aLettreMotivation ? t('Oui') : t('Non')}</td>
                            <td>
                                <span className={`badge ${STATUT_BADGE[c.statut] ?? 'badge-muted'}`}>
                                    {t(STATUT_LABELS[c.statut] ?? c.statut)}
                                </span>
                            </td>
                            <td>
                                <div className="table-actions">
                                    <button
                                        type="button"
                                        className="table-action secondary-table-action"
                                        onClick={() => onVoirDetail(c.idCandidature)}
                                    >
                                        {t('Détail')}
                                    </button>

                                    <select
                                        className="statut-select"
                                        value={c.statut}
                                        disabled={c.emploiConfirme}
                                        title={
                                            c.emploiConfirme
                                                ? t("Le statut ne peut plus être modifié après la confirmation de l'emploi.")
                                                : undefined
                                        }
                                        onChange={(e) =>
                                            onChangerStatut(c.idCandidature, e.target.value)
                                        }
                                    >
                                        {STATUTS.map((s) => (
                                            <option key={s} value={s}>{t(STATUT_LABELS[s])}</option>
                                        ))}
                                    </select>

                                    {isOffreEmploi &&
                                        c.statut === 'Acceptee' &&
                                        !c.emploiConfirme && (
                                            <button
                                                type="button"
                                                className="table-action"
                                                onClick={() =>
                                                    onConfirmerEmploi(c.idCandidature)
                                                }
                                            >
                                                {t("Confirmer l'emploi")}
                                            </button>
                                        )}

                                    {isOffreEmploi && c.emploiConfirme && (
                                        <span className="badge badge-success">
                                            {t('Emploi confirmé')}
                                        </span>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

