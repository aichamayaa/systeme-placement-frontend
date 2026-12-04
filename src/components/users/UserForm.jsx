import { useEffect, useMemo, useState } from 'react';
import { formatRole } from '../../utils/formatStatus';

import { useTranslation } from 'react-i18next';
const createInitialState = {
  prenom: '',
  nom: '',
  courriel: '',
  nomUtilisateur: '',
  motDePasse: '',
  langue: 'fr',
  idRole: 2,
  idCollege: ''
};

function buildEditState(user) {
  return {
    prenom: user.prenom ?? '',
    nom: user.nom ?? '',
    courriel: user.courriel ?? '',
    nomUtilisateur: user.nomUtilisateur ?? '',
    motDePasse: '',
    langue: user.langue ?? 'fr',
    idRole: user.idRole ?? 2,
    idCollege: user.idCollege ?? '',
    actif: user.actif ?? true
  };
}

export function UserForm({
  roles,
  colleges,
  currentUser,
  userToEdit,
  onSubmit,
  onCancelEdit
}) {
  const { t } = useTranslation();
  const isEditMode = Boolean(userToEdit);
  const [form, setForm] = useState(createInitialState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSuperAdmin = currentUser?.role === 'SuperAdministrateur';

  const availableRoles = useMemo(() => {
    if (isSuperAdmin) {
      return roles;
    }

    return roles.filter((role) => role.nomRole !== 'SuperAdministrateur');
  }, [roles, isSuperAdmin]);

  useEffect(() => {
    if (userToEdit) {
      setForm(buildEditState(userToEdit));
      return;
    }

    setForm(createInitialState);
  }, [userToEdit]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: name === 'idRole' ? Number(value) : value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);

    const basePayload = {
      prenom: form.prenom,
      nom: form.nom,
      courriel: form.courriel,
      langue: form.langue,
      idRole: Number(form.idRole),
      idCollege: form.idCollege === '' ? null : Number(form.idCollege)
    };

    const payload = isEditMode
      ? {
          ...basePayload,
          actif: Boolean(form.actif)
        }
      : {
          ...basePayload,
          nomUtilisateur: form.nomUtilisateur,
          motDePasse: form.motDePasse
        };

    try {
      await onSubmit(payload);
      setForm(createInitialState);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>
          {t('Prénom')}
          <input
            name="prenom"
            value={form.prenom}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          {t('Nom')}
          <input
            name="nom"
            value={form.nom}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          {t('Courriel')}
          <input
            type="email"
            name="courriel"
            value={form.courriel}
            onChange={handleChange}
            required
          />
        </label>

        {!isEditMode && (
          <label>
            {t("Nom d'utilisateur")}
            <input
              name="nomUtilisateur"
              value={form.nomUtilisateur}
              onChange={handleChange}
              required
            />
          </label>
        )}

        {!isEditMode && (
          <label>
            {t('Mot de passe')}
            <input
              type="password"
              name="motDePasse"
              value={form.motDePasse}
              onChange={handleChange}
              required
            />
          </label>
        )}

        <label>
          {t('Rôle')}
          <select
            name="idRole"
            value={form.idRole}
            onChange={handleChange}
            required
          >
            {availableRoles.map((role) => (
              <option key={role.idRole} value={role.idRole}>
                {formatRole(role.nomRole)}
              </option>
            ))}
          </select>
        </label>

        {isSuperAdmin && (
          <label>
            {t('Collège')}
            <select
              name="idCollege"
              value={form.idCollege}
              onChange={handleChange}
            >
              <option value="">{t('Aucun collège / Super administrateur')}</option>

              {colleges.map((college) => (
                <option key={college.idCollege} value={college.idCollege}>
                  {college.nom}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {!isSuperAdmin && (
        <p className="form-help">
          {t('Votre compte administrateur rattache automatiquement les utilisateurs à votre collège.')}
        </p>
      )}

      <div className="form-actions">
        <button className="primary-action" type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t('Enregistrement...')
            : isEditMode
              ? t('Enregistrer les modifications')
              : t("Créer l'utilisateur")}
        </button>

        {isEditMode && (
          <button
            className="secondary-action"
            type="button"
            onClick={onCancelEdit}
            disabled={isSubmitting}
          >
            {t('Annuler')}
          </button>
        )}
      </div>
    </form>
  );
}