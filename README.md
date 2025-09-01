# API Library

## Funcionalidades

- ✨ Cliente HTTP com Axios
- 🔒 Interceptors para autenticação e erros
- 📝 Validação com Zod
- 🚀 Cache e estado com TanStack Query
- 🧪 Ambiente de testes com MSW
- 📦 Suporte a TypeScript

## Instalação

```bash
npm install
```

## Estrutura do Projeto

```
src/
  config/
    queryClient.ts     # Configuração do TanStack Query
  lib/
    http/
      client.ts       # Cliente HTTP base com Axios
      auth.ts         # Lógica de autenticação
      errors.ts       # Tratamento de erros
      interceptors.ts # Interceptors do Axios
      logger.ts       # Logging com redação de dados sensíveis
  api/
    schemas/
      user.ts        # Schema de usuário
      order.ts       # Schema de pedido
      index.ts       # Exportação de schemas
    endpoints/
      users.ts       # Endpoints de usuário
      orders.ts      # Endpoints de pedido
  features/
    user/
      queries.ts     # Queries de usuário
      mutations.ts   # Mutations de usuário
    orders/
      queries.ts     # Queries de pedidos
  examples/
    api-poc/
      App.tsx        # Exemplo de uso
      main.tsx       # Entrada da aplicação
      routes.tsx     # Rotas do exemplo
  test/
    setup/
      msw.ts         # Configuração do MSW
      server.ts      # Servidor de mock
    handlers/
      users.ts       # Handlers de usuário
      orders.ts      # Handlers de pedido
    http.client.test.ts    # Testes do cliente HTTP
    queries.mutation.test.ts # Testes de queries/mutations
```

## Uso

### 1. Definindo Schemas

```typescript
import { z } from 'zod';

export const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
});

export type User = z.infer<typeof userSchema>;
```

### 2. Criando Endpoints

```typescript
import { createEndpoint } from '../lib/http';

export const getUser = createEndpoint<{ id: string }, User>('GET', '/users/:id', {
  schema: {
    response: (data) => userSchema.parse(data),
  },
});
```

### 3. Queries e Mutations

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function useUser(id: string) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => getUser({ id }),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: (data) => {
      queryClient.invalidateQueries(['user', data.id]);
    },
  });
}
```

### 4. Componentes

```typescript
import { useUser } from './queries';

export function UserDetails({ id }: { id: string }) {
  const { data: user, isLoading, error } = useUser(id);

  if (isLoading) return <Loading />;
  if (error) return <Error error={error} />;
  if (!user) return <NotFound />;

  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  );
}
```

## Desenvolvimento

### Scripts

- `npm run dev`: Inicia servidor de desenvolvimento
- `npm run test`: Executa testes
- `npm run build`: Gera build de produção
- `npm run lint`: Executa linter

### Ambiente de Testes

```typescript
// src/mocks/handlers.ts
import { rest } from 'msw';

export const handlers = [
  rest.get('/api/users/:id', (req, res, ctx) => {
    return res(ctx.json({
      id: req.params.id,
      name: 'John Doe',
      email: 'john@example.com',
    }));
  }),
];
```

## Boas Práticas

1. **Schemas**
   - Defina schemas para todas as entidades
   - Valide tanto request quanto response
   - Use tipos inferidos do Zod

2. **Endpoints**
   - Use URLs semânticas
   - Mantenha consistência nos padrões de URL
   - Documente parâmetros e retornos

3. **Queries**
   - Configure staleTime apropriado
   - Use prefetch quando possível
   - Mantenha queryKeys consistentes

4. **Mutations**
   - Atualize cache otimisticamente
   - Trate erros adequadamente
   - Invalide queries relacionadas

5. **Testes**
   - Teste schemas
   - Mock requisições HTTP
   - Verifique tratamento de erros

