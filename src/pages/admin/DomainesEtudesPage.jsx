import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useAuth } from '../../hooks/useAuth';
import { getColleges } from '../../services/collegeService';
import {
  ajouterCollegeAuDomaine,
  createDomaineEtude,
  deleteDomaineEtude,
  getDomainesEtudes,
  modifierLienCollegeDomaine,
  updateDomaineEtude
} from '../../services/domaineEtudeService';

import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
const initialForm = {
  nom: '',
  code: '',
  actif: true,
  accepteStagiaires: true,
  idsColleges: []
};

const initialCollegeLinkForm = {
  idCollege: '',
  accepteStagiaires: true,
  actif: true
};

function getErrorMessage(error) {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ');
  }

  return data?.message ?? data?.title ?? i18n.t('Une erreur est survenue.');
}

export function DomainesEtudesPage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [domaines, setDomaines] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [collegeLinkForm, setCollegeLinkForm] = useState(initialCollegeLinkForm);
  const [selectedDomaine, setSelectedDomaine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [linkSaving, setLinkSaving] = useState(false);
  const [linkUpdatingId, setLinkUpdatingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isSuperAdmin = user?.role === 'SuperAdministrateur';
  const isAdmin = user?.role === 'Administrateur';

  const collegesActifs = useMemo(
    () => colleges.filter((college) => college.actif !== false),
    [colleges]
  );

  const collegesDisponiblesPourAjout = useMemo(() => {
    if (!selectedDomaine) return [];

    const idsDejaLies = selectedDomaine.colleges?.map((college) => college.idCollege) ?? [];

    return collegesActifs.filter(
      (college) => !idsDejaLies.includes(college.idCollege)
    );
  }, [collegesActifs, selectedDomaine]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [domainesData, collegesData] = await Promise.all([
        getDomainesEtudes(isAdmin),
        getColleges()
      ]);

      const domainesVisibles = isAdmin
        ? domainesData.map((domaine) => ({
            ...domaine,
            colleges: (domaine.colleges ?? []).filter(
              (college) =>
                Number(college.idCollege) === Number(user?.idCollege)
            )
          }))
        : domainesData;

      setDomaines(domainesVisibles);
      setColleges(collegesData);

      return domainesVisibles;
    } catch (e) {
      setError(getErrorMessage(e) || t('Impossible de charger les données.'));
      return [];
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user?.idCollege]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  function handleCollegeLinkChange(event) {
    const { name, value, type, checked } = event.target;

    setCollegeLinkForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  }

  function handleCollegeToggle(idCollege) {
    setForm((prev) => {
      const existe = prev.idsColleges.includes(idCollege);

      return {
        ...prev,
        idsColleges: existe
          ? prev.idsColleges.filter((id) => id !== idCollege)
          : [...prev.idsColleges, idCollege]
      };
    });
  }

  function handleEdit(domaine) {
    setSelectedDomaine(domaine);

    setForm({
      nom: domaine.nom ?? '',
      code: domaine.code ?? '',
      actif: domaine.actif ?? true,
      accepteStagiaires: domaine.accepteStagiaires ?? true,
      idsColleges: domaine.colleges?.map((college) => college.idCollege) ?? []
    });

    setCollegeLinkForm(initialCollegeLinkForm);
    setMessage('');
    setError('');
  }

  function handleCancelEdit() {
    setSelectedDomaine(null);
    setForm(initialForm);
    setCollegeLinkForm(initialCollegeLinkForm);
    setMessage('');
    setError('');
  }

  function buildCreatePayload() {
    const collegesPayload = isSuperAdmin
      ? form.idsColleges.map((idCollege) => ({
          idCollege,
          accepteStagiaires: form.accepteStagiaires,
          actif: true
        }))
      : [];

    return {
      nom: form.nom.trim(),
      code: form.code.trim(),
      actif: form.actif,
      colleges: collegesPayload
    };
  }

  function buildUpdatePayload() {
    return {
      nom: form.nom.trim(),
      code: form.code.trim(),
      actif: form.actif
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (selectedDomaine && isAdmin) {
      return;
    }

    setSaving(true);
    setMessage('');
    setError('');

    const nom = form.nom.trim();
    const code = form.code.trim();

    if (!nom || !code) {
      setError(t('Le nom et le code sont obligatoires.'));
      setSaving(false);
      return;
    }

    if (!selectedDomaine && isSuperAdmin && form.idsColleges.length === 0) {
      setError(t('Sélectionnez au moins un cégep.'));
      setSaving(false);
      return;
    }

    try {
      if (selectedDomaine) {
        await updateDomaineEtude(selectedDomaine.idDomaine, buildUpdatePayload());
        setMessage(t('Domaine d’études modifié avec succès.'));
      } else {
        await createDomaineEtude(buildCreatePayload());
        setMessage(t('Domaine d’études créé avec succès.'));
      }

      setSelectedDomaine(null);
      setForm(initialForm);
      setCollegeLinkForm(initialCollegeLinkForm);
      await loadData();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  async function handleAddCollegeToDomaine(event) {
    event.preventDefault();

    if (!selectedDomaine) return;

    const idCollege = Number(collegeLinkForm.idCollege);

    if (!idCollege) {
      setError(t('Sélectionnez un cégep à ajouter.'));
      return;
    }

    setLinkSaving(true);
    setMessage('');
    setError('');

    try {
      await ajouterCollegeAuDomaine(selectedDomaine.idDomaine, idCollege, {
        accepteStagiaires: collegeLinkForm.accepteStagiaires,
        actif: collegeLinkForm.actif
      });

      const domainesData = await loadData();
      const domaineMisAJour = domainesData.find(
        (domaine) => domaine.idDomaine === selectedDomaine.idDomaine
      );

      if (domaineMisAJour) {
        setSelectedDomaine(domaineMisAJour);
        setForm((prev) => ({
          ...prev,
          idsColleges: domaineMisAJour.colleges?.map((college) => college.idCollege) ?? []
        }));
      }

      setCollegeLinkForm(initialCollegeLinkForm);
      setMessage(t('Cégep ajouté au domaine avec succès.'));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLinkSaving(false);
    }
  }

  function handleExistingCollegeLinkChange(idCollege, field, value) {
    setSelectedDomaine((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        colleges: (prev.colleges ?? []).map((college) =>
          Number(college.idCollege) === Number(idCollege)
            ? { ...college, [field]: value }
            : college
        )
      };
    });
  }

  async function handleSaveCollegeLink(college) {
    if (!selectedDomaine) return;

    const idDomaine = selectedDomaine.idDomaine;

    setLinkUpdatingId(college.idCollege);
    setMessage('');
    setError('');

    try {
      await modifierLienCollegeDomaine(
        idDomaine,
        college.idCollege,
        {
          accepteStagiaires: college.accepteStagiaires === true,
          actif: college.actif === true
        }
      );

      const domainesData = await loadData();
      const domaineMisAJour = domainesData.find(
        (domaine) => domaine.idDomaine === idDomaine
      );

      setSelectedDomaine(domaineMisAJour ?? null);
      setMessage(t('Association cégep-domaine modifiée avec succès.'));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLinkUpdatingId(null);
    }
  }

  async function handleDelete(domaine) {
    const confirmation = window.confirm(
      t('Désactiver le domaine "{{nom}}" ?', { nom: domaine.nom })
    );

    if (!confirmation) return;

    setMessage('');
    setError('');

    try {
      await deleteDomaineEtude(domaine.idDomaine);
      setMessage(t('Domaine d’études désactivé avec succès.'));
      await loadData();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  function renderColleges(domaine) {
    const liens = domaine.colleges ?? [];

    if (liens.length === 0) {
      return <span className="text-muted">{t('Aucun cégep lié')}</span>;
    }

    return (
      <div className="stacked-list">
        {liens.map((college) => (
          <span key={college.idCollege}>
            {college.nomCollege}
            {college.actif === false ? t(' (inactif)') : ''}
          </span>
        ))}
      </div>
    );
  }

  function renderStagiaires(domaine) {
    const liens = domaine.colleges ?? [];

    if (liens.length === 0) {
      return <span className="badge badge-muted">{t('Non défini')}</span>;
    }

    const accepte = liens.some((college) => college.accepteStagiaires);

    return (
      <span className={accepte ? 'badge badge-success' : 'badge badge-muted'}>
        {accepte ? t('Oui') : t('Non')}
      </span>
    );
  }

  return (
    <AppLayout>
      <section className="page-header">
        <div>
          <p className="page-kicker">{t('Administration')}</p>
          <h1>{t('Gestion des domaines d’études')}</h1>
          <p>
            {t('Créez des domaines globaux et associez-les aux cégeps de la plateforme.')}
          </p>
        </div>
      </section>

      {message && <p className="notice notice-success">{message}</p>}
      {error && <p className="notice notice-error">{error}</p>}

      <section className="admin-grid">
        <div className="panel">
          <h2>
            {selectedDomaine
              ? isAdmin
                ? t('Gérer le domaine pour votre cégep')
                : t('Modifier un domaine d’études')
              : t('Créer un domaine d’études')}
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
                  placeholder={t('Ex. Informatique')}
                  disabled={selectedDomaine && isAdmin}
                />
              </label>

              <label>
                {t('Code')}
                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder={t('Ex. INFO')}
                  disabled={selectedDomaine && isAdmin}
                />
              </label>

              {isSuperAdmin && !selectedDomaine && (
                <div className="form-field-full">
                  <p className="field-label">{t('Cégeps liés')}</p>

                  <div className="checkbox-list">
                    {collegesActifs.map((college) => (
                      <label className="checkbox-row" key={college.idCollege}>
                        <input
                          type="checkbox"
                          checked={form.idsColleges.includes(college.idCollege)}
                          onChange={() => handleCollegeToggle(college.idCollege)}
                        />
                        <span>{college.nom}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {isAdmin && !selectedDomaine && (
                <p className="form-help">
                  {t('Le domaine sera automatiquement lié à votre cégep.')}
                </p>
              )}

              {!selectedDomaine && (
                <label>
                  <span>
                    <input
                      type="checkbox"
                      name="accepteStagiaires"
                      checked={form.accepteStagiaires}
                      onChange={handleChange}
                      style={{ marginRight: '8px' }}
                    />
                    {t('Accepte les stagiaires')}
                  </span>
                </label>
              )}

              <label>
                <span>
                  <input
                    type="checkbox"
                    name="actif"
                    checked={form.actif}
                    onChange={handleChange}
                    disabled={selectedDomaine && isAdmin}
                    style={{ marginRight: '8px' }}
                  />
                  {t('Domaine actif')}
                </span>
              </label>
            </div>

            <div className="form-actions">
              {(!selectedDomaine || isSuperAdmin) && (
                <button type="submit" className="primary-action" disabled={saving}>
                  {saving
                    ? t('Enregistrement...')
                    : selectedDomaine
                      ? t('Modifier')
                      : t('Créer')}
                </button>
              )}

              {selectedDomaine && (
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

          {selectedDomaine && (
            <div className="admin-form" style={{ marginTop: '24px' }}>
              <h3>
                {isAdmin
                  ? t('Paramètres de votre cégep')
                  : t('Gérer les cégeps liés')}
              </h3>

              {(selectedDomaine.colleges ?? []).length === 0 ? (
                <p className="form-help">
                  {t('Aucune association cégep-domaine n’est disponible.')}
                </p>
              ) : (
                <div className="table-shell">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>{t('Cégep')}</th>
                        <th>{t('Accepte les stagiaires')}</th>
                        <th>{t('Lien actif')}</th>
                        <th>{t('Action')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedDomaine.colleges ?? []).map((college) => (
                        <tr key={college.idCollege}>
                          <td>{college.nomCollege}</td>
                          <td>
                            <input
                              type="checkbox"
                              checked={college.accepteStagiaires === true}
                              onChange={(event) =>
                                handleExistingCollegeLinkChange(
                                  college.idCollege,
                                  'accepteStagiaires',
                                  event.target.checked
                                )
                              }
                            />
                          </td>
                          <td>
                            <input
                              type="checkbox"
                              checked={college.actif === true}
                              onChange={(event) =>
                                handleExistingCollegeLinkChange(
                                  college.idCollege,
                                  'actif',
                                  event.target.checked
                                )
                              }
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="secondary-action"
                              disabled={linkUpdatingId === college.idCollege}
                              onClick={() => handleSaveCollegeLink(college)}
                            >
                              {linkUpdatingId === college.idCollege
                                ? t('Enregistrement...')
                                : t('Enregistrer')}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {isSuperAdmin && selectedDomaine && (
            <form onSubmit={handleAddCollegeToDomaine} className="admin-form" style={{ marginTop: '24px' }}>
              <h3>{t('Ajouter un cégep à ce domaine')}</h3>

              {collegesDisponiblesPourAjout.length === 0 ? (
                <p className="form-help">
                  {t('Tous les cégeps actifs sont déjà liés à ce domaine.')}
                </p>
              ) : (
                <>
                  <div className="form-grid">
                    <label>
                      {t('Cégep à ajouter')}
                      <select
                        name="idCollege"
                        value={collegeLinkForm.idCollege}
                        onChange={handleCollegeLinkChange}
                      >
                        <option value="">{t('Sélectionner un cégep')}</option>
                        {collegesDisponiblesPourAjout.map((college) => (
                          <option key={college.idCollege} value={college.idCollege}>
                            {college.nom}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <span>
                        <input
                          type="checkbox"
                          name="accepteStagiaires"
                          checked={collegeLinkForm.accepteStagiaires}
                          onChange={handleCollegeLinkChange}
                          style={{ marginRight: '8px' }}
                        />
                        {t('Accepte les stagiaires')}
                      </span>
                    </label>

                    <label>
                      <span>
                        <input
                          type="checkbox"
                          name="actif"
                          checked={collegeLinkForm.actif}
                          onChange={handleCollegeLinkChange}
                          style={{ marginRight: '8px' }}
                        />
                        {t('Lien actif')}
                      </span>
                    </label>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="primary-action" disabled={linkSaving}>
                      {linkSaving ? t('Ajout...') : t('Ajouter ce cégep')}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>

        <div className="panel admin-list-panel">
          <h2>{t('Domaines d’études')}</h2>

          {loading ? (
            <p>{t('Chargement...')}</p>
          ) : domaines.length === 0 ? (
            <div className="empty-state">
              <p>{t('Aucun domaine d’études trouvé.')}</p>
            </div>
          ) : (
            <div className="table-shell">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('Nom')}</th>
                    <th>{t('Code')}</th>
                    <th>{t('Cégeps')}</th>
                    <th>{t('Stagiaires')}</th>
                    <th>{t('Statut')}</th>
                    <th>{t('Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {domaines.map((domaine) => (
                    <tr key={domaine.idDomaine}>
                      <td>{domaine.nom}</td>
                      <td>{domaine.code}</td>
                      <td>{renderColleges(domaine)}</td>
                      <td>{renderStagiaires(domaine)}</td>
                      <td>
                        <span className={domaine.actif ? 'badge badge-success' : 'badge badge-muted'}>
                          {domaine.actif ? t('Actif') : t('Inactif')}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          {(isSuperAdmin || isAdmin) && (
                            <button
                              type="button"
                              className="secondary-action"
                              onClick={() => handleEdit(domaine)}
                            >
                              {isAdmin ? t('Gérer') : t('Modifier')}
                            </button>
                          )}

                          {(isSuperAdmin ||
                            domaine.colleges?.some(
                              (college) => college.actif !== false
                            )) && (
                            <button
                              type="button"
                              className="danger-action"
                              onClick={() => handleDelete(domaine)}
                            >
                              {t('Désactiver')}
                            </button>
                          )}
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