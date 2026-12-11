import { useEffect, useState, useCallback } from "react";

const TRANSLATIONS = {
  en: {
    "nav.language": "Language",
    "nav.english": "English",
    "nav.spanish": "Spanish",
    "books.title": "Books Catalog",
    "books.addHeading": "Add a New Book",
    "books.titlePlaceholder": "Book title",
    "books.authorPlaceholder": "Author name",
    "books.addButton": "Add Book",
    "books.saving": "Saving...",
  },
  es: {
    "nav.language": "Idioma",
    "nav.english": "Inglés",
    "nav.spanish": "Español",
    "books.title": "Catálogo de Libros",
    "books.addHeading": "Agregar un Nuevo Libro",
    "books.titlePlaceholder": "Título del libro",
    "books.authorPlaceholder": "Nombre del autor",
    "books.addButton": "Agregar Libro",
    "books.saving": "Guardando...",
  },
};

const listeners = new Set();

const i18n = {
  language: "en",
  async changeLanguage(lng) {
    const normalized = lng === "es" ? "es" : "en";
    this.language = normalized;
    if (typeof window !== "undefined") {
      window.localStorage.setItem("app_lang", normalized);
      fetch(`/locales/${normalized}/common.json`).catch(() => {});
    }
    listeners.forEach((fn) => fn(normalized));
  },
};

export function getActiveLanguage() {
  if (typeof window !== "undefined") {
    return window.localStorage.getItem("app_lang") || i18n.language || "en";
  }
  return i18n.language || "en";
}

export function useTranslation() {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const saved = getActiveLanguage();
    i18n.language = saved;
    setLanguage(saved);

    const handler = (nextLng) => setLanguage(nextLng);
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  const setLang = useCallback((nextLng) => {
    i18n.changeLanguage(nextLng);
  }, []);

  const t = useCallback(
    (key, fallback) => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
      return dict[key] || TRANSLATIONS.en[key] || fallback || key;
    },
    [language]
  );

  return { t, i18n: { ...i18n, language, changeLanguage: setLang }, language };
}