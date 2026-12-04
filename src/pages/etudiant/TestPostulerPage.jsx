import { CandidatureForm } from '../../components/candidatures/CandidatureForm';

import { useTranslation } from 'react-i18next';
export function TestPostulerPage() {
  const { t } = useTranslation();
  return (
    <main style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
      <h1>{t('Test — Postuler (US-18)')}</h1>
      <CandidatureForm offreId={5} />
    </main>
  );
}
