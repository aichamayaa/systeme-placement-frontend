import { useTranslation } from 'react-i18next';
export function OffreFilters({ filtreType, filtreStatut, onTypeChange, onStatutChange }) {
  const { t } = useTranslation();
  return (
    <div className="offre-filters">
      <label className="offre-filters__label">
        {t('Type')}
        <select
          className="offre-filters__select"
          value={filtreType}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          <option value="">{t('Tous')}</option>
          <option value="Emploi">{t('Emploi')}</option>
          <option value="Stage">{t('Stage')}</option>
        </select>
      </label>

      <label className="offre-filters__label">
        {t('Statut')}
        <select
          className="offre-filters__select"
          value={filtreStatut}
          onChange={(e) => onStatutChange(e.target.value)}
        >
          <option value="">{t('Tous')}</option>
          <option value="Active">{t('Active')}</option>
          <option value="Fermee">{t('Fermée')}</option>
          <option value="Brouillon">{t('Brouillon')}</option>
          <option value="Expiree">{t('Expirée')}</option>
        </select>
      </label>
    </div>
  );
}
