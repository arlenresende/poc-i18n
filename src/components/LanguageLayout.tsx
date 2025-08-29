import { Link, Outlet, useNavigate, useParams } from 'react-router-dom'
import { useTranslate } from '../i18n/translate'
import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'

export function LanguageLayout() {
  const navigate = useNavigate()
  const { lang } = useParams()
  const translate = useTranslate()
  const { i18n } = useTranslation()

  useEffect(() => {
    if (lang) {
      i18n.changeLanguage(lang)
    }
  }, [lang, i18n])

  const changeLanguage = (newLang: string) => {
    const currentPath = window.location.pathname
    const newPath = currentPath.replace(`/${lang}`, `/${newLang}`)
    i18n.changeLanguage(newLang)
    navigate(newPath)
  }

  return (
    <div>
      <nav style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button onClick={() => changeLanguage('pt-BR')}>{translate('languages.portuguese')}</button>
        <button onClick={() => changeLanguage('en')}>{translate('languages.english')}</button>
        <Link
          to={`/${lang}/app`}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#646cff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px',
          }}
        >
          {translate('nav.app')}
        </Link>
      </nav>
      <Outlet />
    </div>
  )
}
