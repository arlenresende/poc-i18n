# Guia de Internacionalização (i18n)

## Arquitetura

Nossa solução de internacionalização utiliza as seguintes bibliotecas:

- `i18next`: Core da solução de internacionalização
- `react-i18next`: Integração do i18next com React
- `i18next-http-backend`: Carregamento assíncrono de traduções
- `i18next-browser-languagedetector`: Detecção automática de idioma

## Estrutura de Arquivos

```
src/
  i18n/
    config.ts           # Configuração do i18next
    translate.ts        # Wrapper personalizado de tradução
    locales/
      pt-BR/
        translation.json # Traduções gerais em português
        home.json       # Traduções específicas da página inicial
      en/
        translation.json # Traduções gerais em inglês
        home.json       # Traduções específicas da página inicial
  eslint/
    rules/
      no-literal-strings.js    # Regra ESLint para prevenir strings literais
      require-use-translate.js # Regra ESLint para garantir uso do hook useTranslate
scripts/
  check-i18n.js        # Script de verificação de strings não traduzidas
```

## Configurações Principais

- Idioma padrão (fallback): Inglês
- Detecção de idioma: Via URL e navegador
- Suporte a ICU para pluralização
- Lazy loading por namespace

## Organização das Traduções

- Namespace principal: `translation`
- Namespaces específicos por rota: `home`, etc.
- Chaves organizadas por funcionalidade
- Suporte a pluralização via sufixo `_plural`, `_0`, `_1`, etc.

## Uso no Código

```typescript
import { useTranslate } from '../i18n/translate'

function MyComponent() {
  const translate = useTranslate()

  // Tradução simples
  translate('chave.mensagem')

  // Tradução com namespace específico
  translate('mensagem', { ns: 'home' })

  // Tradução com pluralização
  translate('counter.button', { count: 2 })
}
```

## Regras ESLint e Verificação de i18n

O projeto inclui duas regras ESLint personalizadas para garantir o uso correto de traduções:

### 1. no-literal-strings

Previne o uso de strings literais em JSX:

```javascript
// ❌ Errado
function Component() {
  return <div>Texto literal</div>
}

// ✅ Correto
function Component() {
  const translate = useTranslate()
  return <div>{translate('chave.texto')}</div>
}
```

A regra verifica:
- Texto literal dentro de elementos JSX
- Strings literais em atributos JSX (exceto para atributos técnicos como id, className, etc.)

### 2. require-use-translate

Garante que o hook `useTranslate` seja importado e usado quando há strings literais no JSX:

```javascript
// ❌ Errado
function Component() {
  return <div>Texto sem tradução</div>
}

// ✅ Correto
function Component() {
  const translate = useTranslate() // Hook importado automaticamente
  return <div>{translate('texto')}</div>
}
```

### Script de Verificação

O projeto inclui um script para verificar se todas as strings estão traduzidas:

```bash
npm run check:i18n
```

O script retorna:
- ✅ Código 0: Todas as strings estão traduzidas
- ❌ Código 1: Existem strings não traduzidas

Este script pode ser usado localmente durante o desenvolvimento ou integrado ao pipeline de CI para garantir que nenhuma string não traduzida seja enviada para produção.

## Lazy Loading

O carregamento das traduções é feito de forma assíncrona por namespace:

```typescript
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

function Page() {
  const { i18n } = useTranslation()

  useEffect(() => {
    i18n.loadNamespaces('namespace-especifico')
  }, [])
}
```

## Boas Práticas

1. Use o wrapper `translate` ao invés de `t` para consistência
2. Organize traduções por namespace para otimizar o carregamento
3. Mantenha as chaves de tradução descritivas e organizadas
4. Use pluralização quando necessário
5. Evite strings literais no JSX, use sempre o sistema de tradução

## Próximos Passos

- [x] Implementar verificação automatizada de strings não traduzidas
- [x] Configurar regras ESLint para garantir uso correto de traduções
- [ ] Configurar pipeline de tradução com serviços externos
- [ ] Implementar testes automatizados para traduções