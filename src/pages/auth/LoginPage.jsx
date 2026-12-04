import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { LoginForm } from '../../components/auth/LoginForm';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { useAuth } from '../../hooks/useAuth';
import { applyAppearanceTheme } from '../../utils/collegeTheme';

import { useTranslation } from 'react-i18next';
export function LoginPage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(
    () => document.documentElement.dataset.theme === 'dark'
  );

  function toggleTheme() {
    const nextTheme = isDarkMode ? 'light' : 'dark';

    applyAppearanceTheme(nextTheme);
    setIsDarkMode(nextTheme === 'dark');
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-brand">
          <img
            className="login-logo"
            src="/images/GeraldGodin_Logo_COULEUR@2x.png"
            alt={t('Cégep Gérald-Godin')}
          />

          <div>
            <p className="login-eyebrow">{t('Cégep Gérald-Godin')}</p>
            <h1>{t('Placement en ligne')}</h1>
          </div>
        </div>

        <div className="login-hero-text">
          <h2
            style={{
              fontSize: 'clamp(1.95rem, 2.35vw, 2.5rem)',
              lineHeight: 1.1,
              maxWidth: '720px',
              width: '100%',
            }}
          >
            {t('Votre espace de placement,')}
            <br />
            {t('au cœur de votre cégep.')}
          </h2>

          <p
            style={{
              fontSize: 'clamp(1rem, 1.1vw, 1.1rem)',
              lineHeight: 1.5,
              maxWidth: '760px',
              width: '100%',
            }}
          >
            {t('Offres, candidatures, stages, emplois et suivi réunis au même endroit.')}
          </p>
        </div>
      </section>

      <section className="login-panel">
        <LanguageSwitcher />
        <button
          className="theme-toggle"
          type="button"
          aria-pressed={isDarkMode}
          onClick={toggleTheme}
        >
          {isDarkMode ? t('☀️ Mode clair') : t('🌙 Mode sombre')}
        </button>
        <p className="login-eyebrow">{t('Accès sécurisé')}</p>
        <h2>{t('Connexion')}</h2>
        <LoginForm />
      </section>
    </main>
  );
}