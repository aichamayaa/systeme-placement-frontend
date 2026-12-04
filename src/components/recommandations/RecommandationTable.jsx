import { formatDate } from '../../utils/formatDate';

import { useTranslation } from 'react-i18next';
export function RecommandationTable({ recommandations }) {
  const { t } = useTranslation();
  if (!recommandations || recommandations.length === 0) {
    return <p>{t('Aucune recommandation envoyée pour cet étudiant.')}</p>;
  }

  return (
    <div className="table-shell">
      <table className="table">
        <thead>
          <tr>
            <th>{t('Date')}</th>
            <th>{t('Commentaire')}</th>
            <th>{t('Lettre')}</th>
          </tr>
        </thead>

        <tbody>
          {recommandations.map((r) => (
            <tr key={r.idRecommandation}>
              <td>{formatDate(r.dateCreation)}</td>
              <td>{r.commentaire || t('Aucun commentaire')}</td>
              <td>
                {r.aLettre ? (
                  <a
                    className="table-action"
                    href={`${import.meta.env.VITE_API_BASE_URL}/recommandations/${r.idRecommandation}/lettre`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('Voir la lettre')}
                  </a>
                ) : (
                  t('Aucune')
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}