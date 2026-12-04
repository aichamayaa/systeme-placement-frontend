import { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import {
    createMonProfilEntreprise,
    getMonProfilEntreprise,
    updateMonProfilEntreprise
} from '../../services/entrepriseService';

import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
const initialForm = {
    nom: '',
    secteur: '',
    adresse: '',
    siteWeb: '',
    description: '',
    logoUrl: ''
};

function getErrorMessage(error) {
    const data = error.response?.data;

    if (data?.errors) {
        return Object.values(data.errors).flat().join(' ');
    }

    return data?.message ?? data?.title ?? i18n.t('Une erreur est survenue.');
}

export function ProfilEntreprisePage() {
    const { t } = useTranslation();
    const [entreprise, setEntreprise] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    async function loadProfil() {
        setLoading(true);
        setError('');

        try {
            const data = await getMonProfilEntreprise();
            setEntreprise(data);
            setForm({
                nom: data.nom ?? '',
                secteur: data.secteur ?? '',
                adresse: data.adresse ?? '',
                siteWeb: data.siteWeb ?? '',
                description: data.description ?? '',
                logoUrl: data.logoUrl ?? ''
            });
        } catch (e) {
            if (e.response?.status === 404) {
                setEntreprise(null);
                setForm(initialForm);
            } else {
                setError(getErrorMessage(e) || t('Impossible de charger le profil de l’entreprise!'));
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProfil();
    }, []);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setSaving(true);
        setMessage('');
        setError('');

        const payload = {
            nom: form.nom.trim(),
            secteur: form.secteur.trim(),
            adresse: form.adresse.trim(),
            siteWeb: form.siteWeb.trim() || null,
            description: form.description.trim() || null,
            logoUrl: form.logoUrl.trim() || null
        };

        if (!payload.nom || !payload.secteur || !payload.adresse) {
            setError(t("Le nom, le secteur et l'adresse sont obligatoires."));
            setSaving(false);
            return;
        }

        try {
            if (entreprise) {
                await updateMonProfilEntreprise(payload);
                setMessage(t('Profil de l’entreprise modifié avec succès.'));
            } else {
                await createMonProfilEntreprise(payload);
                setMessage(t('Profil de l’entreprise créé avec succès.'));
            }

            await loadProfil();
        } catch (e) {
            setError(getErrorMessage(e));
        } finally {
            setSaving(false);
        }
    }

    return (
        <AppLayout>
            <section className="page-header">
                <div>
                    <p className="page-kicker">{t('Employeur')}</p>
                    <h1>{t('Profil entreprise')}</h1>
                    <p>
                        {t('Créez ou mettez à jour les informations de votre entreprise afin de présenter votre organisation sur la plateforme.')}
                    </p>
                </div>
            </section>

            {message && <p className="notice notice-success">{message}</p>}
            {error && <p className="notice notice-error">{error}</p>}

            {loading ? (
                <p>{t('Chargement...')}</p>
            ) : (
                <section className="admin-grid">
                    <div className="panel">
                        <h2>
                            {entreprise
                                ? t('Modifier mon entreprise')
                                : t('Créer mon entreprise')}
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
                                        placeholder={t('Ex. TechNova Solutions')}
                                    />
                                </label>

                                <label>
                                    {t('Secteur')}
                                    <input
                                        type="text"
                                        name="secteur"
                                        value={form.secteur}
                                        onChange={handleChange}
                                        placeholder={t("Ex. Technologies de l'information")}
                                    />
                                </label>

                                <label>
                                    {t('Adresse')}
                                    <input
                                        type="text"
                                        name="adresse"
                                        value={form.adresse}
                                        onChange={handleChange}
                                        placeholder={t('Ex. 123 rue Saint-Laurent, Montréal')}
                                    />
                                </label>

                                <label>
                                    {t('Site web')}
                                    <input
                                        type="url"
                                        name="siteWeb"
                                        value={form.siteWeb}
                                        onChange={handleChange}
                                        placeholder="https://entreprise.ca"
                                    />
                                </label>

                                <label>
                                    {t('URL du logo')}
                                    <input
                                        type="url"
                                        name="logoUrl"
                                        value={form.logoUrl}
                                        onChange={handleChange}
                                        placeholder="https://entreprise.ca/logo.png"
                                    />
                                </label>

                                <label>
                                    {t('Description')}
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder={t("Description de l'entreprise")}
                                        rows="5"
                                        style={{
                                            minHeight: '120px',
                                            padding: '8px 10px',
                                            color: 'var(--color-text)',
                                            background: 'var(--color-input-bg)',
                                            border: '1px solid var(--color-input-border)',
                                            borderRadius: 'var(--radius-sm)',
                                            resize: 'vertical'
                                        }}
                                    />
                                </label>
                            </div>

                            <div className="form-actions">
                                <button type="submit" className="primary-action" disabled={saving}>
                                    {saving
                                        ? t('Enregistrement...')
                                        : entreprise
                                            ? t('Modifier le profil de l’entreprise')
                                            : t('Créer le profil de l’entreprise')}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="panel admin-list-panel">
                        <h2>{t('Aperçu')}</h2>

                        {entreprise ? (
                            <div>
                                <p>
                                    <strong>{t('Nom :')}</strong> {entreprise.nom}
                                </p>
                                <p>
                                    <strong>{t('Secteur :')}</strong> {entreprise.secteur}
                                </p>
                                <p>
                                    <strong>{t('Adresse :')}</strong> {entreprise.adresse}
                                </p>
                                <p>
                                    <strong>{t('Site web :')}</strong> {entreprise.siteWeb || '-'}
                                </p>
                                <p>
                                    <strong>{t('Logo :')}</strong> {entreprise.logoUrl || '-'}
                                </p>
                                <p>
                                    <strong>{t('Description :')}</strong>
                                </p>
                                <p style={{ whiteSpace: 'pre-wrap' }}>
                                    {entreprise.description || '-'}
                                </p>
                            </div>
                        ) : (
                            <div className="empty-state">
                                <p>
                                    {t('Aucun profil d’entreprise n’a encore été créé pour cet employeur.')}
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            )}
        </AppLayout>
    );
}
