import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import {
  createCollege,
  deleteCollege,
  getColleges,
  updateCollege
} from '../../services/collegeService';

import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
const initialForm = {
  nom: '',
  ville: '',
  actif: true,
  couleurPrimaire: '#009fda',
  couleurPrimaireFoncee: '#003f7d',
  couleurSecondaire: '#0053a1',
  couleurAccent: '#69be28',
  couleurFond: '#f4f7fb',
  couleurTexte: '#172033',
  logoUrl: ''
};

function getErrorMessage(error) {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ');
  }

  return data?.message ?? data?.title ?? i18n.t('Une erreur est survenue.');
}

export function CollegesPage() {
  const { t } = useTranslation();
  const [colleges, setColleges] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadColleges() {
    setLoading(true);
    setError('');

    try {
      const data = await getColleges();
      setColleges(data);
    } catch (e) {
      setError(getErrorMessage(e) || t('Impossible de charger les cégeps.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadColleges();
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  function handleEdit(college) {
    setSelectedCollege(college);
    setForm({
      nom: college.nom ?? '',
      ville: college.ville ?? '',
      actif: college.actif ?? true,
      couleurPrimaire: college.couleurPrimaire ?? '#009fda',
      couleurPrimaireFoncee: college.couleurPrimaireFoncee ?? '#003f7d',
      couleurSecondaire: college.couleurSecondaire ?? '#0053a1',
      couleurAccent: college.couleurAccent ?? '#69be28',
      couleurFond: college.couleurFond ?? '#f4f7fb',
      couleurTexte: college.couleurTexte ?? '#172033',
      logoUrl: college.logoUrl ?? ''
    });
    setMessage('');
    setError('');
  }

  function handleCancelEdit() {
    setSelectedCollege(null);
    setForm(initialForm);
    setMessage('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setMessage('');
    setError('');

    const payload = {
      nom: form.nom.trim(),
      ville: form.ville.trim(),
      actif: form.actif,
      couleurPrimaire: form.couleurPrimaire,
      couleurPrimaireFoncee: form.couleurPrimaireFoncee,
      couleurSecondaire: form.couleurSecondaire,
      couleurAccent: form.couleurAccent,
      couleurFond: form.couleurFond,
      couleurTexte: form.couleurTexte,
      logoUrl: form.logoUrl.trim() || null
    };

    if (!payload.nom || !payload.ville) {
      setError(t('Le nom et la ville du cégep sont obligatoires.'));
      setSaving(false);
      return;
    }

    try {
      if (selectedCollege) {
        await updateCollege(selectedCollege.idCollege, payload);
        setMessage(t('Cégep modifié avec succès.'));
      } else {
        await createCollege(payload);
        setMessage(t('Cégep créé avec succès.'));
      }

      setSelectedCollege(null);
      setForm(initialForm);
      await loadColleges();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(college) {
    const confirmation = window.confirm(
      t('Désactiver le cégep "{{nom}}" ?', { nom: college.nom })
    );

    if (!confirmation) return;

    setMessage('');
    setError('');

    try {
      await deleteCollege(college.idCollege);
      setMessage(t('Cégep désactivé avec succès.'));
      await loadColleges();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  return (
    <AppLayout>
      <section className="page-header">
        <div>
          <p className="page-kicker">{t('Administration')}</p>
          <h1>{t('Gestion des cégeps')}</h1>
          <p>
            {t('Créez, modifiez et personnalisez les cégeps participants de la plateforme.')}
          </p>
        </div>
      </section>

      {message && <p className="notice notice-success">{message}</p>}
      {error && <p className="notice notice-error">{error}</p>}

      <section className="admin-grid">
        <div className="panel">
          <h2>
            {selectedCollege ? t('Modifier un cégep') : t('Créer un cégep')}
          </h2>

          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-grid">
              <label>
                {t('Nom')}
                <input
                  type="text"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  placeholder={t('Ex. Cégep Gérald-Godin')}
                />
              </label>

              <label>
                {t('Ville')}
                <input
                  type="text"
                  name="ville"
                  value={form.ville}
                  onChange={handleChange}
                  placeholder={t('Ex. Montréal')}
                />
              </label>

              <label>
                {t('URL du logo')}
                <input
                  type="text"
                  name="logoUrl"
                  value={form.logoUrl}
                  onChange={handleChange}
                  placeholder="/images/logo-collège.png"
                />
              </label>

              <div className="theme-form-grid">
                <label>
                  {t('Primaire')}
                  <input
                    type="color"
                    name="couleurPrimaire"
                    value={form.couleurPrimaire}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  {t('Primaire foncée')}
                  <input
                    type="color"
                    name="couleurPrimaireFoncee"
                    value={form.couleurPrimaireFoncee}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  {t('Secondaire')}
                  <input
                    type="color"
                    name="couleurSecondaire"
                    value={form.couleurSecondaire}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  {t('Accent')}
                  <input
                    type="color"
                    name="couleurAccent"
                    value={form.couleurAccent}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  {t('Fond')}
                  <input
                    type="color"
                    name="couleurFond"
                    value={form.couleurFond}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  {t('Texte')}
                  <input
                    type="color"
                    name="couleurTexte"
                    value={form.couleurTexte}
                    onChange={handleChange}
                  />
                </label>
              </div>

              <div
                className="theme-preview"
                style={{
                  '--preview-primary': form.couleurPrimaire,
                  '--preview-dark': form.couleurPrimaireFoncee,
                  '--preview-secondary': form.couleurSecondaire,
                  '--preview-accent': form.couleurAccent,
                  '--preview-bg': form.couleurFond,
                  '--preview-text': form.couleurTexte
                }}
              >
                <div>
                  <strong>{t('Aperçu du thème')}</strong>
                  <span>{form.nom || t('Nom du cégep')}</span>
                </div>
                <button type="button">{t('Action')}</button>
              </div>

              <label>
                <span>
                  <input
                    type="checkbox"
                    name="actif"
                    checked={form.actif}
                    onChange={handleChange}
                    style={{ marginRight: '8px' }}
                  />
                  {t('Cégep actif')}
                </span>
              </label>
            </div>

            <div className="form-actions">
              <button type="submit" className="primary-action" disabled={saving}>
                {saving
                  ? t('Enregistrement...')
                  : selectedCollege
                    ? t('Modifier')
                    : t('Créer')}
              </button>

              {selectedCollege && (
                <button
                  type="button"
                  className="secondary-action"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  {t('Annuler')}
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="panel admin-list-panel">
          <h2>{t('Cégeps')}</h2>

          {loading ? (
            <p>{t('Chargement...')}</p>
          ) : colleges.length === 0 ? (
            <div className="empty-state">
              <p>{t('Aucun cégep trouvé.')}</p>
            </div>
          ) : (
            <div className="table-shell">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('Nom')}</th>
                    <th>{t('Ville')}</th>
                    <th>{t('Thème')}</th>
                    <th>{t('Statut')}</th>
                    <th>{t('Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {colleges.map((college) => (
                    <tr key={college.idCollege}>
                      <td>{college.nom}</td>
                      <td>{college.ville}</td>
                      <td>
                        <div className="theme-swatches">
                          <span style={{ background: college.couleurPrimaire }} />
                          <span style={{ background: college.couleurSecondaire }} />
                          <span style={{ background: college.couleurAccent }} />
                        </div>
                      </td>
                      <td>
                        <span className={college.actif ? 'badge badge-success' : 'badge badge-muted'}>
                          {college.actif ? t('Actif') : t('Inactif')}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="secondary-action"
                            onClick={() => handleEdit(college)}
                          >
                            {t('Modifier')}
                          </button>
                          <button
                            type="button"
                            className="danger-action"
                            onClick={() => handleDelete(college)}
                          >
                            {t('Désactiver')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
