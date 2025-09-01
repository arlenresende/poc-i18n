# API Guidelines

## Decisões Técnicas

### HTTP Client: Axios vs Fetch

Escolhemos o **Axios** como cliente HTTP pelos seguintes motivos:

#### Vantagens do Axios

1. **Interceptors**
   - Permite interceptar e modificar requisições e respostas
   - Facilita a implementação de autenticação e tratamento de erros
   - Possibilita logging centralizado

2. **Configuração Global**
   - Configuração de base URL
   - Headers padrão
   - Timeouts
   - Transformação automática de dados

3. **Tratamento de Erros**
   - Estrutura de erro consistente
   - Tipagem melhor para erros
   - Facilidade para identificar tipos de erro (network, timeout, etc)

4. **Cancelamento de Requisições**
   - Suporte nativo a AbortController
   - Mais simples que a implementação do Fetch

5. **Compatibilidade**
   - Funciona em navegadores antigos
   - Comportamento consistente entre ambientes

#### Desvantagens do Fetch

1. **Configuração Manual**
   - Necessidade de wrapper para configuração global
   - Mais código boilerplate

2. **Tratamento de Erros**
   - Não rejeita Promise em erros HTTP
   - Necessidade de verificar status manualmente

3. **Funcionalidades**
   - Sem interceptors nativos
   - Sem transformação automática de dados
   - Sem timeout nativo

## Arquitetura

### Camadas

1. **HTTP Client (src/lib/http)**
   - Configuração do Axios
   - Interceptors
   - Tratamento de erros
   - Tipos base

2. **Schemas (src/api/schemas)**
   - Definição de tipos com Zod
   - Validação de request/response
   - Tipos TypeScript

3. **Endpoints (src/api/endpoints)**
   - Definição de endpoints
   - Configuração de rotas
   - Validação com schemas

4. **Queries/Mutations (src/features)**
   - Hooks do TanStack Query
   - Cache e estado
   - Invalidação

### Padrões

1. **Validação**
   ```typescript
   // Schema
   const userSchema = z.object({
     id: z.string().uuid(),
     name: z.string(),
     email: z.string().email(),
   });

   // Endpoint
   const getUser = createEndpoint<{ id: string }, User>('GET', '/users/:id', {
     schema: {
       response: (data) => userSchema.parse(data),
     },
   });
   ```

2. **Tratamento de Erros**
   ```typescript
   // Interceptor
   apiClient.interceptors.response.use(
     (response) => response,
     (error) => {
       if (error.response) {
         // Erro HTTP
         return Promise.reject(new ApiError(error.response.status));
       }
       // Erro de rede
       return Promise.reject(new ApiError('NETWORK_ERROR'));
     }
   );

   // Componente
   function UserDetails() {
     const { data, error } = useUser(id);
     if (error instanceof ApiError) {
       return <ErrorMessage code={error.code} />;
     }
   }
   ```

3. **Cache**
   ```typescript
   // Query
   const useUser = (id: string) => {
     return useQuery({
       queryKey: ['user', id],
       queryFn: () => getUser({ id }),
       staleTime: 5 * 60 * 1000, // 5 minutos
     });
   };

   // Mutation
   const useUpdateUser = () => {
     const queryClient = useQueryClient();
     return useMutation({
       mutationFn: updateUser,
       onSuccess: (data) => {
         queryClient.invalidateQueries(['user', data.id]);
       },
     });
   };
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

## Exemplos

### Implementação Completa

```typescript
// Schema
import { z } from 'zod';

export const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
});

export type User = z.infer<typeof userSchema>;

// Endpoint
import { createEndpoint } from '../lib/http';

export const getUser = createEndpoint<{ id: string }, User>('GET', '/users/:id', {
  schema: {
    response: (data) => userSchema.parse(data),
  },
});

// Query
import { useQuery } from '@tanstack/react-query';

export function useUser(id: string) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => getUser({ id }),
    staleTime: 5 * 60 * 1000,
  });
}

// Componente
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