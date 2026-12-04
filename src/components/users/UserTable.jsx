import { formatDateTime } from '../../utils/formatDate';
import { formatRole } from '../../utils/formatStatus';
import { useTranslation } from 'react-i18next';
export function UserTable({ users, onEdit, onToggleActif }) {
  const { t } = useTranslation();
  if (!users.length) {
    return (
      <div className="empty-state">
        <h2>{t('Aucun utilisateur')}</h2>
        <p>{t("Aucun compte utilisateur n'a encore été créé.")}</p>
      </div>
    );
  }

  return (
    <div className="table-shell">
      <table className="table">
        <thead>
          <tr>
            <th>{t('Nom')}</th>
            <th>{t("Nom d'utilisateur")}</th>
            <th>{t('Courriel')}</th>
            <th>{t('Rôle')}</th>
            <th>{t('College')}</th>
            <th>{t('Statut')}</th>
            <th>{t('Dernière connexion')}</th>
            <th>{t('Actions')}</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.idUtilisateur}>
              <td>{user.prenom} {user.nom}</td>
              <td>{user.nomUtilisateur}</td>
              <td>{user.courriel}</td>
              <td>{formatRole(user.role)}</td>
              <td>{user.nomCollege ?? user.idCollege ?? '-'}</td>
              <td>
                <span className={user.actif ? 'badge badge-success' : 'badge badge-muted'}>
                  {user.actif ? t('Actif') : t('Inactif')}
                </span>
              </td>
              <td>
                {user.derniereConnexion
                  ? formatDateTime(user.derniereConnexion)
                  : '-'}
              </td>
              <td>
                <div className="table-actions">
                  <button
                    className="table-action secondary-table-action"
                    type="button"
                    onClick={() => onEdit(user)}
                  >
                    {t('Modifier')}
                  </button>

                  <button
                    className="table-action"
                    type="button"
                    onClick={() => onToggleActif(user)}
                  >
                    {user.actif ? t('Désactiver') : t('Activer')}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
