import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { useTranslate } from './i18n/translate'

function App() {
  const [count, setCount] = useState(0)
  const translate = useTranslate()
  const { lang } = useParams()

  return (
    <>
      <Link
        to={`/${lang}`}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: '#646cff',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '4px',
          display: 'inline-block',
          marginBottom: '1rem',
        }}
      >
        {translate('nav.home')}
      </Link>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>{translate('title')}</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          {translate('counter.button', { count })}
        </button>
        <p>{translate('edit', { file: 'src/App.tsx' })}</p>
      </div>
      <p className="read-the-docs">{translate('docs')}</p>
    </>
  )
}

export default App
