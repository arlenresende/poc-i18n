import { useTranslate } from '../i18n/translate'

export function Home() {
  const translate = useTranslate()

  return (
    <div className="home">
      <h1>{translate('welcome', { ns: 'home' })}</h1>
      <p>{translate('home')}</p>
      <p>{translate('description', { ns: 'home' })}</p>
    </div>
  )
}
