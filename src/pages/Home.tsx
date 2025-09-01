import { useTranslate } from '../i18n/translate'
import { Link, useParams } from 'react-router-dom'

export function Home() {
  const translate = useTranslate()
  const { lang } = useParams()

  return (
    <div className="home">
      <h1>{translate('welcome', { ns: 'home' })}</h1>
      <p>{translate('home')}</p>
      <p>{translate('description', { ns: 'home' })}</p>
      <div className="mt-4">
        <Link
          to={`/${lang}/app`}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Acessar API POC
        </Link>
      </div>
    </div>
  )
}
