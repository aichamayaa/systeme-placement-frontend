import { NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { formatRole } from '../../utils/formatStatus';
import { compterNonLues } from '../../services/notificationService';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

import { useTranslation } from 'react-i18next';
const DEFAULT_LOGO = '/images/GeraldGodin_Logo_COULEUR@2x.png';

export function Header() {
  const { t } = useTranslation();
  const { user, collegeTheme, logout } = useAuth();
  const role = user?.role;

  const [nonLues, setNonLues] = useState(0);

  const peutRecevoirNotifs =
    role === 'Employeur' || role === 'Etudiant' || role === 'ResponsableStage';

  useEffect(() => {
    if (!peutRecevoirNotifs) {
      setNonLues(0);
      return undefined;
    }

    let actif = true;

    async function charger() {
      try {
        const nombre = await compterNonLues();

        if (actif) {
          setNonLues(nombre);
        }
      } catch {
        /* silencieux */
      }
    }

    charger();

    const intervalle = setInterval(charger, 20000);

    return () => {
      actif = false;
      clearInterval(intervalle);
    };
  }, [peutRecevoirNotifs]);

  const logoUrl = collegeTheme?.logoUrl || DEFAULT_LOGO;
  const nomCollege = collegeTheme?.nom || 'Cégep Gérald-Godin';

  const navigationItems = [
    {
      label: t('Tableau de bord'),
      to: '/',
      roles: [
        'SuperAdministrateur',
        'Administrateur',
        'Employeur',
        'Etudiant',
        'ResponsableStage'
      ]
    },
    {
      label: t('Gestion des utilisateurs'),
      to: '/admin/users',
      roles: ['SuperAdministrateur', 'Administrateur']
    },
    {
      label: t('Gestion des cégeps'),
      to: '/admin/colleges',
      roles: ['SuperAdministrateur']
    },
    {
      label: t('Domaines d’études'),
      to: '/admin/domaines-etudes',
      roles: ['SuperAdministrateur', 'Administrateur']
    },
    {
      label: t('Profil entreprise'),
      to: '/employeur/profil-entreprise',
      roles: ['Employeur']
    },
    {
      label: t('Mes offres'),
      to: '/employeur/offres',
      roles: ['Employeur']
    },
    {
      label: t('Candidatures reçues'),
      to: '/employeur/candidatures',
      roles: ['Employeur']
    },
    {
      label: t('Demandes de stage'),
      to: '/employeur/demandes-stage',
      roles: ['Employeur']
    },
    {
      label: t('Offres de stage directes'),
      to: '/employeur/offres-stage-directes',
      roles: ['Employeur']
    },
    {
      label: t('Recommandations reçues'),
      to: '/employeur/recommandations-recues',
      roles: ['Employeur']
    },
    {
      label: t('Rechercher des offres'),
      to: '/recherche-offres',
      roles: ['Etudiant']
    },
    {
      label: t("Statut d'une offre"),
      to: '/statut-offre',
      roles: ['Etudiant']
    },
    {
      label: t('Mes candidatures'),
      to: '/mes-candidatures',
      roles: ['Etudiant']
    },
    {
      label: t('Demande de stage'),
      to: '/demande-stage',
      roles: ['Etudiant']
    },
    {
      label: t('Offres de stage reçues'),
      to: '/offres-stage-recues',
      roles: ['Etudiant']
    },
    {
      label: t('Mes démarches'),
      to: '/mes-demarches',
      roles: ['Etudiant']
    },
    {
      label: t('Suivi des étudiants'),
      to: '/responsable/suivi-etudiants',
      roles: ['ResponsableStage']
    },
    {
      label: t('Recommandations'),
      to: '/responsable/recommandations',
      roles: ['ResponsableStage']
    },
    {
      label: t('Confirmations'),
      to: '/stages/confirmations',
      roles: ['Employeur', 'ResponsableStage']
    },
    {
      label: t('Notifications'),
      to: '/notifications',
      roles: ['Employeur', 'Etudiant', 'ResponsableStage']
    }
  ];

  const visibleNavigationItems = navigationItems.filter((item) =>
    role ? item.roles.includes(role) : false
  );

  return (
    <header className="app-header">
      <div className="header-top-row">
        <div className="header-brand">
          <img className="header-logo" src={logoUrl} alt={nomCollege} />

          <div>
            <strong>{t('Système de placement')}</strong>
            <span>{nomCollege}</span>
          </div>
        </div>

        <div className="header-actions">
          <LanguageSwitcher />

          {user && (
            <span className="header-user">
              {user.prenom} - {formatRole(user.role)}
            </span>
          )}

          {user && (
            <button type="button" onClick={logout}>
              {t('Déconnexion')}
            </button>
          )}
        </div>
      </div>

      {user && visibleNavigationItems.length > 0 && (
        <nav className="app-nav" aria-label={t('Navigation principale')}>
          {visibleNavigationItems.map((item) => {
            const estNotif = item.to === '/notifications';
            const alerte = estNotif && nonLues > 0;

            return (
              <NavLink
                key={item.to}
                className={({ isActive }) => {
                  const classes = ['app-nav-link'];

                  if (isActive) {
                    classes.push('app-nav-link-active');
                  }

                  if (alerte) {
                    classes.push('app-nav-link-alert');
                  }

                  return classes.join(' ');
                }}
                to={item.to}
                end={item.to === '/'}
              >
                {alerte ? `${item.label} (${nonLues})` : item.label}
              </NavLink>
            );
          })}
        </nav>
      )}
    </header>
  );
}