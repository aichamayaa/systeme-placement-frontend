import { useRef, useState } from 'react';
import {
  postuler,
  uploadDocument,
  validerPostulation
} from '../../services/candidatureService';

import { useTranslation } from 'react-i18next';
export function CandidatureForm({ idOffre, titreOffre, onSuccess }) {
  const { t } = useTranslation();
  const cvInputRef = useRef(null);
  const lettreInputRef = useRef(null);

  const [fichierCv, setFichierCv] = useState(null);
  const [fichierLettre, setFichierLettre] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState(null);
  const [erreur, setErreur] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();

    setErreur(null);
    setMessage(null);

    if (!fichierCv) {
      setErreur(t('Le CV est obligatoire.'));
      return;
    }

    setEnvoi(true);

    try {
      await validerPostulation(idOffre);

      const cvUrl = await uploadDocument(fichierCv);
      const lettreUrl = fichierLettre ? await uploadDocument(fichierLettre) : null;

      const candidature = await postuler({
        idOffre,
        cvUrl,
        lettreUrl
      });

      setMessage(
        t("Merci d'avoir postulé à : {{titre}}. Numéro de confirmation : {{numero}}.", {
          titre: titreOffre ?? t("l'offre"),
          numero: candidature.idCandidature
        })
      );

      setFichierCv(null);
      setFichierLettre(null);

      if (cvInputRef.current) {
        cvInputRef.current.value = '';
      }

      if (lettreInputRef.current) {
        lettreInputRef.current.value = '';
      }

      if (onSuccess) {
        onSuccess(candidature);
      }
    } catch (error) {
      const messageApi = error?.response?.data?.message ?? error?.message;

      setErreur(messageApi || t("Impossible d'envoyer la candidature."));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <form className="candidature-form" onSubmit={handleSubmit}>
      <div className="candidature-form__header">
        <div>
          <p className="page-kicker">{t('Documents requis')}</p>
          <h3>{t('Joindre mes documents')}</h3>
          <p>
            {t('Ajoutez votre CV et, au besoin, une lettre de motivation avant d’envoyer votre candidature.')}
          </p>
        </div>
      </div>

      <div className="candidature-form__documents">
        <div className="upload-card">
          <div>
            <span className="upload-card__label">{t('CV')}</span>
            <strong>{t('PDF ou Word')}</strong>
            <p>{t('Document obligatoire pour postuler.')}</p>
          </div>

          <button
            type="button"
            className="secondary-action"
            onClick={() => cvInputRef.current?.click()}
          >
            {t('Choisir un fichier')}
          </button>

          <span className={fichierCv ? 'upload-card__file' : 'upload-card__empty'}>
            {fichierCv ? fichierCv.name : t('Aucun fichier choisi')}
          </span>

          <input
            type="file"
            ref={cvInputRef}
            accept=".pdf,.doc,.docx"
            className="sr-only-file"
            onChange={(event) => setFichierCv(event.target.files[0] ?? null)}
          />
        </div>

        <div className="upload-card">
          <div>
            <span className="upload-card__label">{t('Lettre de motivation')}</span>
            <strong>{t('PDF ou Word')}</strong>
            <p>{t('Optionnelle, mais recommandée.')}</p>
          </div>

          <button
            type="button"
            className="secondary-action"
            onClick={() => lettreInputRef.current?.click()}
          >
            {t('Choisir un fichier')}
          </button>

          <span
            className={fichierLettre ? 'upload-card__file' : 'upload-card__empty'}
          >
            {fichierLettre ? fichierLettre.name : t('Aucun fichier choisi')}
          </span>

          <input
            type="file"
            ref={lettreInputRef}
            accept=".pdf,.doc,.docx"
            className="sr-only-file"
            onChange={(event) => setFichierLettre(event.target.files[0] ?? null)}
          />
        </div>
      </div>

      {erreur && <p className="notice notice-error">{erreur}</p>}
      {message && <p className="notice notice-success">{message}</p>}

      <div className="candidature-form__actions">
        <button type="submit" className="primary-action" disabled={envoi}>
          {envoi ? t('Envoi en cours...') : t('Soumettre ma candidature')}
        </button>
      </div>
    </form>
  );
}