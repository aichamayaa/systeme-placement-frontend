import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from '../locales/en.json';
import fr from '../locales/fr.json';

// The French text is the translation key: t('Annuler') returns "Cancel" in English.
// French is the source language, so a missing English entry simply shows the French text.
export const CLE_LANGUE = 'placement-langue';

export function langueCourante() {
  return i18n.language?.startsWith('en') ? 'en' : 'fr';
}

function appliquerLangue() {
  const code = langueCourante();
  document.documentElement.lang = code;
  document.title = i18n.t('Système de placement – Cégep');
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, fr: { translation: fr } },
    fallbackLng: 'fr',
    supportedLngs: ['fr', 'en'],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    keySeparator: false,
    nsSeparator: false,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    detection: { order: ['localStorage', 'navigator'], lookupLocalStorage: CLE_LANGUE, caches: ['localStorage'] },
  });

i18n.on('initialized', appliquerLangue);
i18n.on('languageChanged', appliquerLangue);
appliquerLangue();

export default i18n;
