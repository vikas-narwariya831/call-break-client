import React from 'react';
import clsx from 'clsx';
import { useLanguage } from '../context/LanguageContext';

export function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t('Language')} className="flex items-center gap-0.5 rounded-full border border-amber-700/50 bg-black/50 p-0.5">
      {[['en', 'English'], ['hi', 'हिन्दी']].map(([value, label]) => (
        <button key={value} type="button" lang={value} aria-pressed={language === value} onClick={() => setLanguage(value)}
          className={clsx('rounded-full px-2 py-1.5 text-xs outline-offset-2 focus-visible:outline-2',
            language === value ? 'bg-amber-300 font-bold text-stone-950' : 'text-stone-200 hover:text-amber-200')}>
          {label}
        </button>
      ))}
    </div>
  );
}
