import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import Backend from 'i18next-http-backend'
import LanguageDetector from 'i18next-browser-languagedetector'

import translationEN from './locales/en/translation.json'
import translationPTBR from './locales/pt-BR/translation.json'
import homeEN from './locales/en/home.json'
import homePTBR from './locales/pt-BR/home.json'

const resources = {
  en: {
    translation: translationEN,
    home: homeEN,
  },
  'pt-BR': {
    translation: translationPTBR,
    home: homePTBR,
  },
}

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: true,
    detection: {
      order: ['path', 'navigator'],
      lookupFromPathIndex: 0,
    },
    ns: ['translation', 'home'],
    defaultNS: 'translation',
    pluralSeparator: '_',
    nsSeparator: false,
    keySeparator: '.',
  })

export const DEFAULT_LANGUAGE = 'pt-BR'

export default i18n
