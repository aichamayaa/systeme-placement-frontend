import { useState } from 'react';

import { useTranslation } from 'react-i18next';
export function RecommandationForm({
  employeurs,
  onEnvoyer,
  loading,
  error
}) {
  const { t } = useTranslation();
  const [idEmployeurDestinataire, setIdEmployeurDestinataire] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [lettre, setLettre] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!idEmployeurDestinataire) {
      return;
    }

    if (!commentaire.trim() && !lettre) {
      return;
    }

    try {
      await onEnvoyer(idEmployeurDestinataire, commentaire.trim(), lettre);

      setIdEmployeurDestinataire('');
      setCommentaire('');
      setLettre(null);

      event.target.reset();
    } catch {
      return;
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <label>
        {t('Employeur destinataire')}
        <select
          value={idEmployeurDestinataire}
          onChange={(event) => setIdEmployeurDestinataire(event.target.value)}
          required
        >
          <option value="">{t('Choisir un employeur')}</option>

          {employeurs.map((employeur) => (
            <option key={employeur.idEmployeur} value={employeur.idEmployeur}>
              {employeur.nomEntreprise || employeur.nom}
            </option>
          ))}
        </select>
      </label>

      <label>
        {t('Commentaire')}
        <textarea
          rows="4"
          value={commentaire}
          onChange={(event) => setCommentaire(event.target.value)}
          placeholder={t('Recommandation pour cet étudiant')}
        />
      </label>

      <label>
        {t('Lettre de recommandation (optionnel)')}
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(event) => setLettre(event.target.files?.[0] ?? null)}
        />
      </label>

      {error && <p className="notice notice-error">{error}</p>}

      <button className="primary-action" type="submit" disabled={loading}>
        {loading ? t('Envoi en cours...') : t('Envoyer la recommandation')}
      </button>
    </form>
  );
}