# Système de placement — Frontend / Placement System — Frontend

**[🇫🇷 Français](#-français) · [🇬🇧 English](#-english)**

---

## 🇫🇷 Français

Application React du système de placement en ligne du Cégep.

L’interface s’adapte au rôle de l’utilisateur. Les étudiants peuvent rechercher des offres, soumettre et suivre leurs candidatures ou leurs demandes de stage. Les employeurs gèrent leur entreprise, leurs offres et les candidatures reçues. Les administrateurs gèrent les utilisateurs, les cégeps et les domaines d’études.

L’interface est **bilingue (français / anglais)** : un sélecteur **FR | EN** est offert dans l’en-tête et sur la page de connexion. Le choix est mémorisé, et la langue du navigateur est détectée à la première visite.

Le frontend communique avec l’API du projet backend.

### Technologies

- React, Vite, React Router, Axios, CSS
- i18next / react-i18next (internationalisation)

### Installation

```bash
npm install
npm run dev
```
### Comptes de démonstration / Demo accounts

| Rôle / Role | Utilisateur / Username | Mot de passe / Password |
|---|---|---|
| Super administrateur / Super administrator | `superadmin` | `SuperAdmin123!` |
| Administrateur (Cégep Gérald-Godin) / Administrator | `admin` | `Admin123!` |

Les comptes employeur, étudiant et responsable de stage ne sont pas créés automatiquement : l'administrateur les crée dans « Gestion des utilisateurs ».
The employer, student and internship-coordinator accounts are not created automatically: the administrator creates them in "User management".
### Configuration

Copier `.env.example` vers `.env`, puis ajuster l’URL de l’API backend au besoin.
---

## 🇬🇧 English

React application for the college's online placement system.

The interface adapts to the user's role. Students can search postings and submit and track their applications or internship requests. Employers manage their company, their postings and the applications they receive. Administrators manage users, colleges and fields of study.

The interface is **bilingual (French / English)**: an **FR | EN** switch is available in the header and on the sign-in page. The choice is remembered, and the browser language is detected on the first visit.

The frontend talks to the API of the backend project.

### Technologies

- React, Vite, React Router, Axios, CSS
- i18next / react-i18next (internationalization)

### Setup

```bash
npm install
npm run dev
```

### Configuration

Copy `.env.example` to `.env`, then adjust the backend API URL if needed.

### Translations

The French text is the translation key: `t('Annuler')`. English translations live in `src/locales/en.json` (and `fr.json` to tweak the French). To add text, use `t('My text')` in the component, then add its translation to `en.json`.
