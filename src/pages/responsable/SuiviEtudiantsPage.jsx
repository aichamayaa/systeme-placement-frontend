import { formatDateTime } from '../../utils/formatDate';
import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { suiviService } from '../../services/suiviService';
import { formatStatus } from '../../utils/formatStatus';

import { useTranslation } from 'react-i18next';
export function SuiviEtudiantsPage() {
  const { t } = useTranslation();
  const [etudiants, setEtudiants] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    typeDemarche: 'Note',
    note: '',
    visibleEtudiant: true
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function chargerEtudiants() {
    setLoading(true);
    const data = await suiviService.getEtudiantsSuivis();
    setEtudiants(data);
    setLoading(false);
  }

  async function ouvrirDetail(idEtudiant) {
    const data = await suiviService.getEtudiantDetail(idEtudiant);
    setSelected(data);
    setMessage('');
  }

  async function ajouterDemarche(event) {
    event.preventDefault();

    if (!selected || !form.note.trim()) {
      return;
    }

    await suiviService.ajouterDemarche(selected.idEtudiant, form);
    const detail = await suiviService.getEtudiantDetail(selected.idEtudiant);

    setSelected(detail);
    setForm({ typeDemarche: 'Note', note: '', visibleEtudiant: true });
    setMessage(t('Démarche ajoutée avec succès.'));
  }

  useEffect(() => {
    chargerEtudiants();
  }, []);

  return (
    <AppLayout>
      <section className="page-header">
        <p className="page-kicker">{t('Responsable de stage')}</p>
        <h1>{t('Suivi des étudiants')}</h1>
        <p>
          {t('Consultez la progression des étudiants et ajoutez des démarches de suivi.')}
        </p>
      </section>

      {message && <p className="notice notice-success">{message}</p>}

      <section className="admin-grid">
        <div className="panel admin-list-panel">
          <h2>{t('Étudiants suivis')}</h2>

          {loading && <p>{t('Chargement des étudiants...')}</p>}

          {!loading && etudiants.length === 0 && (
            <div className="empty-state">
              <h2>{t('Aucun étudiant trouvé')}</h2>
              <p>{t('Aucun étudiant n’est rattaché à votre collège pour le moment.')}</p>
            </div>
          )}

          {!loading && etudiants.length > 0 && (
            <div className="table-shell">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('Étudiant')}</th>
                    <th>{t('Candidatures')}</th>
                    <th>{t('Dernier statut')}</th>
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
                      <td>{etudiant.nombreCandidatures}</td>
                      <td>
                        <span className="badge badge-muted">
                          {etudiant.dernierStatutCandidature
                            ? formatStatus(etudiant.dernierStatutCandidature)
                            : t('Aucun')}
                        </span>
                      </td>
                      <td>
                        <button
                          className="table-action"
                          type="button"
                          onClick={() => ouvrirDetail(etudiant.idEtudiant)}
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
              <h2>{t('Détail de l’étudiant')}</h2>
              <p>
                {t('Sélectionnez un étudiant pour voir ses candidatures et ses démarches.')}
              </p>
            </div>
          )}

          {selected && (
            <>
              <h2>
                {selected.prenom} {selected.nom}
              </h2>
              <p>{selected.courriel}</p>

              <h3>{t('Candidatures')}</h3>
              {selected.candidatures.length === 0 ? (
                <p>{t('Aucune candidature pour le moment.')}</p>
              ) : (
                <div className="table-shell">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>{t('Offre')}</th>
                        <th>{t('Type')}</th>
                        <th>{t('Statut')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.candidatures.map((candidature) => (
                        <tr key={candidature.idCandidature}>
                          <td>{candidature.titreOffre}</td>
                          <td>{candidature.typeOffre}</td>
                          <td>
                            <span className="badge badge-muted">
                              {formatStatus(candidature.statut)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <h3>{t('Démarches')}</h3>
              {selected.demarches.length === 0 ? (
                <p>{t('Aucune démarche ajoutée.')}</p>
              ) : (
                <div className="documents-liste">
                  {selected.demarches.map((demarche) => (
                    <div className="document-item" key={demarche.idDemarche}>
                      <div>
                        <strong>{demarche.typeDemarche}</strong>
                        <p>{demarche.note}</p>
                        <span className="badge badge-muted">
                          {demarche.visibleEtudiant
                            ? t('Visible par l’étudiant')
                            : t('Note interne')}
                        </span>
                      </div>
                      <span>
                        {formatDateTime(demarche.dateDemarche)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <form className="admin-form" onSubmit={ajouterDemarche}>
                <label>
                  {t('Type de démarche')}
                  <select
                    value={form.typeDemarche}
                    onChange={(e) =>
                      setForm({ ...form, typeDemarche: e.target.value })
                    }
                  >
                    <option value="Note">{t('Note')}</option>
                    <option value="Appel">{t('Appel')}</option>
                    <option value="Courriel">{t('Courriel')}</option>
                    <option value="Rencontre">{t('Rencontre')}</option>
                  </select>
                </label>

                <label>
                  {t('Visible par l’étudiant')}
                  <select
                    value={form.visibleEtudiant ? 'true' : 'false'}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        visibleEtudiant: e.target.value === 'true'
                      })
                    }
                  >
                    <option value="true">{t('Oui')}</option>
                    <option value="false">{t('Non, note interne')}</option>
                  </select>
                </label>

                <label>
                  {t('Note')}
                  <textarea
                    rows="4"
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                  />
                </label>

                <button className="primary-action" type="submit">
                  {t('Ajouter la démarche')}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </AppLayout>
  );
}