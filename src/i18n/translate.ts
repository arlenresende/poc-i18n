import { useTranslation } from 'react-i18next'

type TranslateOptions = {
  ns?: string
  [key: string]: any
}

export function useTranslate() {
  const { t } = useTranslation()

  const translate = (key: string, options?: TranslateOptions) => {
    const { ns, ...rest } = options || {}
    return t(key, { ns, ...rest })
  }

  return translate
}
