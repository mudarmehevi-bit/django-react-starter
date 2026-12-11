import React from "react";
import { useTranslation } from "../utils/i18n";

export default function LanguageSelector() {
  const { t, i18n, language } = useTranslation();

  const handleChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor="language-selector" className="font-medium text-gray-700">
        {t("nav.language")}:
      </label>
      <select
        id="language-selector"
        aria-label={t("nav.language")}
        value={language}
        onChange={handleChange}
        className="px-2.5 py-1.5 bg-white border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="en">{t("nav.english")} (en)</option>
        <option value="es">{t("nav.spanish")} (es)</option>
      </select>
    </div>
  );
}