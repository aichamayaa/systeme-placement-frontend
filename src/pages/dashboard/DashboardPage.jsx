import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { useAuth } from '../../hooks/useAuth';
import { formatRole } from '../../utils/formatStatus';

import { useTranslation } from 'react-i18next';
const ADMIN_ROLES = ['SuperAdministrateur', 'Administrateur'];

export function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const role = user?.role;

  const canManageUsers = ADMIN_ROLES.includes(role);
  const isSuperAdmin = role === 'SuperAdministrateur';
  const isAdministrateur = role === 'Administrateur';
  const isEmployeur = role === 'Employeur';
  const isEtudiant = role === 'Etudiant';
  const isResponsableStage = role === 'ResponsableStage';

  return (
    <AppLayout>
      <section className="dashboard-hero">
        <div>
          <p className="page-kicker">{t('Tableau de bord')}</p>
          <h1>{t('Bienvenue,')} {user?.prenom}</h1>
          <p>
            {t('Consultez rapidement les sections disponibles selon votre rôle dans le système de placement.')}
          </p>
        </div>

        {!isEtudiant && (
          <div className="dashboard-role-card">
            <span>{t('Rôle actif')}</span>
            <strong>{formatRole(user?.role)}</strong>
          </div>
        )}
      </section>

      <section className="dashboard-grid">
        {canManageUsers && (
          <Link className="dashboard-card dashboard-link" to="/admin/users">
           
            <h2>{t('Gestion des utilisateurs')}</h2>
            <p>
              {t('Créer, modifier, activer ou désactiver les comptes de la plateforme.')}
            </p>
          </Link>
        )}

        

        {isSuperAdmin && (
          <Link className="dashboard-card dashboard-link" to="/admin/colleges">
            
            <h2>{t('Gestion des cégeps')}</h2>
            <p>
              {t('Créer, modifier ou désactiver les cégeps participants de la plateforme.')}
            </p>
          </Link>
        )}

        {(isSuperAdmin || isAdministrateur) && (
          <Link
            className="dashboard-card dashboard-link"
            to="/admin/domaines-etudes" >
            
            <h2>{t('Domaines d’études')}</h2>
            <p>
              {t('Ajouter, modifier ou désactiver les domaines d’études du cégep.')}
            </p>
          </Link>
        )}

        {isEmployeur && (
          <Link
            className="dashboard-card dashboard-link"
            to="/employeur/profil-entreprise"
          >
            
            <h2>{t('Profil entreprise')}</h2>
            <p>{t('Compléter ou modifier les informations de votre entreprise.')}</p>
          </Link>
        )}

        {isEmployeur && (
          <Link className="dashboard-card dashboard-link" to="/employeur/offres">
           
            <h2>{t('Mes offres')}</h2>
            <p>{t('Créer et modifier vos offres d’emploi ou de stage.')}</p>
          </Link>
        )}

        {isEmployeur && (
          <Link
            className="dashboard-card dashboard-link"
            to="/employeur/candidatures"
          >
           
            <h2>{t('Candidatures reçues')}</h2>
            <p>
              {t('Consulter les candidats, changer leur statut et voir les documents.')}
            </p>
          </Link>
        )}

        {isEmployeur && (
          <Link
            className="dashboard-card dashboard-link"
            to="/employeur/demandes-stage"
          >
            
            <h2>{t('Demandes de stage')}</h2>
            <p>{t('Consulter les demandes de stage des étudiants.')}</p>
          </Link>
        )}

        {isEmployeur && (
          <Link
            className="dashboard-card dashboard-link"
            to="/employeur/offres-stage-directes"
          >
           
            <h2>{t('Offres de stage directes')}</h2>
            <p>{t('Proposer un stage directement à un étudiant.')}</p>
          </Link>
        )}

        {isEmployeur && (
          <Link
            className="dashboard-card dashboard-link"
            to="/stages/confirmations"
          >
           
            <h2>{t('Confirmations de stage')}</h2>
            <p>{t('Confirmer ou refuser un stage afin d’officialiser le placement.')}</p>
          </Link>
        )}

        {isEmployeur && (
          <Link className="dashboard-card dashboard-link" to="/notifications">
            
            <h2>{t('Notifications')}</h2>
            <p>{t('Être averti des nouvelles candidatures et réponses reçues.')}</p>
          </Link>
        )}

        {isEmployeur && (
  <Link
    className="dashboard-card dashboard-link"
    to="/employeur/recommandations-recues"
  >
    <h2>{t('Recommandations reçues')}</h2>
    <p>
      {t('Consultez les étudiants recommandés par les responsables de stage.')}
    </p>
  </Link>
)}

        {isEtudiant && (
          <Link className="dashboard-card dashboard-link" to="/recherche-offres">
            
            <h2>{t('Rechercher des offres')}</h2>
            <p>{t('Trouver un emploi ou un stage et postuler.')}</p>
          </Link>
        )}

        {isEtudiant && (
          <Link className="dashboard-card dashboard-link" to="/statut-offre">
           
            <h2>{t('Statut d’une offre')}</h2>
            <p>{t('Consulter les offres et leur statut actuel.')}</p>
          </Link>
        )}

        {isEtudiant && (
          <Link className="dashboard-card dashboard-link" to="/mes-candidatures">
            
            <h2>{t('Mes candidatures')}</h2>
            <p>{t('Voir les offres auxquelles vous avez postulé.')}</p>
          </Link>
        )}

        {isEtudiant && (
          <Link className="dashboard-card dashboard-link" to="/demande-stage">
            
            <h2>{t('Demande de stage')}</h2>
            <p>{t('Formuler une demande de stage dans un domaine d’études.')}</p>
          </Link>
        )}

        {isEtudiant && (
          <Link
            className="dashboard-card dashboard-link"
            to="/offres-stage-recues"
          >
           
            <h2>{t('Offres de stage reçues')}</h2>
            <p>{t('Consulter les offres de stage directes et y répondre.')}</p>
          </Link>
        )}

        {isEtudiant && (
          <Link className="dashboard-card dashboard-link" to="/mes-demarches">
            
            <h2>{t('Mes démarches')}</h2>
            <p>{t('Voir les suivis, appels ou rencontres ajoutés par le responsable.')}</p>
          </Link>
        )}

        {isEtudiant && (
          <Link className="dashboard-card dashboard-link" to="/notifications">
            
            <h2>{t('Notifications')}</h2>
            <p>{t('Consulter les confirmations liées aux emplois et les avis reçus.')}</p>
          </Link>
        )}

        {isResponsableStage && (
          <Link
            className="dashboard-card dashboard-link"
            to="/responsable/suivi-etudiants"
          >
            
            <h2>{t('Suivi des étudiants')}</h2>
            <p>{t('Consulter les étudiants et suivre leurs démarches.')}</p>
          </Link>
        )}

         {isResponsableStage && (
          <Link
            className="dashboard-card dashboard-link"
            to="/responsable/recommandations"
          >
            
            <h2>{t('Recommandation')}</h2>
            <p>{t('Rédiger ou consulter les recommandations destinées aux étudiants.')}</p>
          </Link>
        )}

        {isResponsableStage && (
          <Link
            className="dashboard-card dashboard-link"
            to="/stages/confirmations"
          >

            <h2>{t('Confirmations de stage')}</h2>
            <p>{t('Confirmer ou refuser un stage afin d’officialiser le placement.')}</p>
          </Link>
        )}

        {isResponsableStage && (
          <Link className="dashboard-card dashboard-link" to="/notifications">
            <h2>{t('Notifications')}</h2>
            <p>{t('Consulter les avis et évènements liés au suivi des stages.')}</p>
          </Link>
        )}


      </section>
    </AppLayout>
  );
}
