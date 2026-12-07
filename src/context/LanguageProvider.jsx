import React, { useCallback, useEffect, useState } from 'react';
import { LanguageContext } from './LanguageContext';
import { translate } from '../utils/translations';

const STORAGE_KEY = 'callbreak_language';

function initialLanguage() {
  const requested = new URLSearchParams(window.location.search).get('lang');
  if (requested === 'hi' || requested === 'en') return requested;
  return localStorage.getItem(STORAGE_KEY) === 'hi' ? 'hi' : 'en';
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage);
  const t = useCallback((key, variables) => translate(language, key, variables), [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
    document.title = t('Call Break Online | Play Lakdi and Turap With Friends');
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url);
    }
  }, [language, t]);

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}
