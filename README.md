# Radar de Licitações: interface

Next.js 16, React 19, TypeScript, Tailwind 4 e componentes Radix (shadcn/ui). Consome a API do repositório `licitacoes-backend`, que também traz o Docker Compose para rodar tudo junto.

## Rodar

O jeito mais simples é pelo Compose do backend, com os dois repositórios lado a lado. Ele constrói esta interface e a serve na mesma origem da API.

Sem a API, dá para navegar com dados inventados:

```bash
npm ci
npm run build
node tests/e2e/api-falsa.mjs &                               # http://localhost:4010
API_INTERNAL_URL=http://127.0.0.1:4010 npx next start -p 4011
```

Entre com qualquer e-mail e a senha `senha-de-teste`.

## Verificar

```bash
npm run lint
npm run typecheck
npm test               # Vitest e Testing Library
npm run build && npm run e2e
```

Para rodar os testes de ponta a ponta contra um ambiente completo, use uma conta de teste: eles gravam uma anotação, mexem no perfil e criam e removem uma participação e um documento. A API aceita 5 logins por minuto: rode um projeto por vez.

```bash
E2E_URL=http://localhost:8080 E2E_EMAIL=... E2E_SENHA=... npm run e2e -- --project=computador   # depois, --project=celular
```

Os testes usam as portas 4010 e 4011. Para rodar computador e celular ao mesmo tempo, dê outra porta a um deles com `E2E_PORTA=4020`.

## Organização

| Pasta | Conteúdo |
|---|---|
| `app` | Rotas. As páginas são Server Components e buscam os dados no servidor |
| `features` | Partes de cada assunto: licitações, participações, painel, contratos, configurações |
| `components/base` | Componentes próprios: nota, régua de prazo, estados vazios, navegação |
| `components/ui` | Componentes gerados pelo shadcn/ui |
| `lib/api` | Tipos da API e os dois clientes: `servidor.ts` e `cliente.ts` |

Regras de negócio ficam na API. Aqui, a validação só evita envios obviamente incompletos.

## Publicação

O workflow de produção testa e publica a imagem no GHCR. O deploy só roda com a variável `DEPLOY_ENABLED` igual a `true`, usando os secrets `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY` e `SSH_KNOWN_HOSTS` e a variável `DEPLOY_PATH`. O passo a passo está na documentação do backend.

| Variável | Uso |
|---|---|
| `API_INTERNAL_URL` | Endereço da API visto pelo servidor do Next.js |
