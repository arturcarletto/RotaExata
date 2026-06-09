# RotaExata

API backend para cadastro de usuários, autenticação JWT e gerenciamento de endereços por usuário.

O projeto foi feito para um teste técnico backend em Node.js. A ideia foi manter uma arquitetura simples, cobrir os pontos pedidos no desafio e adicionar alguns diferenciais úteis.

## Escopo

- Cadastro de usuário.
- Login com JWT.
- CRUD autenticado de endereços.
- Busca de endereços por palavra-chave.
- Isolamento de endereços por usuário.
- Logs de alteração em `PUT` e `DELETE`.
- Compartilhamento temporário de endereço via token.
- Testes de integração.
- Docker para API e PostgreSQL.
- Swagger em `/docs`.

## Stack

- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma
- JWT
- bcrypt
- Zod
- Jest
- Supertest
- Docker

## Rodando com Docker

```bash
cp .env.example .env
docker compose up --build
```

API:

```text
http://localhost:3333
```

Swagger:

```text
http://localhost:3333/docs
```

OpenAPI JSON:

```text
http://localhost:3333/docs.json
```

Health check:

```bash
curl http://localhost:3333/health
```

## Rodando Local

Suba só o banco:

```bash
docker compose up -d postgres
```

Instale dependências:

```bash
npm install
```

Rode as migrations:

```bash
npm run prisma:migrate
```

Suba a API em desenvolvimento:

```bash
npm run dev
```

## Variáveis de Ambiente

Veja `.env.example`.

Principais variáveis:

- `PORT`: porta da API.
- `DATABASE_URL`: conexão com PostgreSQL.
- `JWT_SECRET`: segredo do token de login.
- `JWT_EXPIRES_IN`: expiração do token de login.
- `JWT_SHARE_SECRET`: segredo separado para links compartilhados.
- `APP_URL`: URL usada para montar o link público de compartilhamento.
- `CORS_ORIGIN`: origem liberada no CORS.

## Scripts

```bash
npm run dev
npm run build
npm start
npm run lint
npm run format
npm run test
npm run test:coverage
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:studio
```

## Testes

Os testes são de integração HTTP usando Jest e Supertest.

Eles usam `.env.test` e o schema `test` no PostgreSQL:

```text
DATABASE_URL=postgresql://rotaexata:rotaexata@localhost:5432/rotaexata?schema=test
```

O script de teste reseta somente esse schema. Se a URL não tiver `schema=test`, ele recusa rodar o reset.

Rodar:

```bash
docker compose up -d postgres
npm run test
```

## Endpoints

| Método | Rota | Auth | Descrição |
| --- | --- | --- | --- |
| `GET` | `/health` | Não | Status da API |
| `GET` | `/docs` | Não | Swagger UI |
| `GET` | `/docs.json` | Não | OpenAPI JSON |
| `POST` | `/user` | Não | Cadastra usuário |
| `POST` | `/login` | Não | Login e JWT |
| `POST` | `/addresses` | Sim | Cria endereço |
| `GET` | `/addresses` | Sim | Lista endereços do usuário |
| `GET` | `/addresses?search=texto` | Sim | Busca por palavra-chave |
| `PUT` | `/addresses/:id` | Sim | Atualiza endereço |
| `DELETE` | `/addresses/:id` | Sim | Remove endereço |
| `POST` | `/addresses/:id/share` | Sim | Gera link temporário |
| `GET` | `/shared/:token` | Não | Acessa endereço compartilhado |

## Exemplos

Criar usuário:

```bash
curl -X POST http://localhost:3333/user \
  -H "Content-Type: application/json" \
  -d '{"name":"Artur Carletto","email":"artur@email.com","password":"123456"}'
```

Login:

```bash
curl -X POST http://localhost:3333/login \
  -H "Content-Type: application/json" \
  -d '{"email":"artur@email.com","password":"123456"}'
```

Criar endereço:

```bash
curl -X POST http://localhost:3333/addresses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{"title":"Casa","zipCode":"89200000","street":"Rua Exemplo","number":"123","complement":"Apartamento 401","neighborhood":"Centro","city":"Joinville","state":"SC","country":"Brasil"}'
```

Buscar endereço:

```bash
curl "http://localhost:3333/addresses?search=joinville" \
  -H "Authorization: Bearer <accessToken>"
```

A busca considera:

- título
- CEP
- rua
- número
- complemento
- bairro
- cidade
- estado
- país

Atualizar endereço:

```bash
curl -X PUT http://localhost:3333/addresses/<addressId> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{"title":"Casa atualizada","number":"456"}'
```

Deletar endereço:

```bash
curl -X DELETE http://localhost:3333/addresses/<addressId> \
  -H "Authorization: Bearer <accessToken>"
```

Gerar link temporário:

```bash
curl -X POST http://localhost:3333/addresses/<addressId>/share \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{"expiresInSeconds":900}'
```

Acessar link público:

```bash
curl http://localhost:3333/shared/<shareToken>
```

## Logs de Alteração

`PUT /addresses/:id` e `DELETE /addresses/:id` gravam logs em `AddressChangeLog`.

No `UPDATE`, o log salva:

- usuário que fez a alteração;
- endereço afetado;
- dados antes;
- dados depois;
- campos alterados.

No `DELETE`, o log salva o snapshot do endereço antes de apagar.

As operações rodam em transação com Prisma. Ou altera endereço e grava log, ou não faz nada.

## 

- Usei JWT stateless para manter o login simples.
- Usei outro segredo para compartilhamento: `JWT_SHARE_SECRET`.
- O endpoint público `/shared/:token` valida expiração e `purpose`.
- Endereço de outro usuário retorna `404`, não `403`, para não revelar existência.
- Senha é salva com bcrypt.
- `passwordHash` não é retornado nas respostas.
- Controller sem acessar Prisma.
- Service concentra regra de negócio.
- Repository concentra banco.
- Swagger como apoio.

##


## Status Codes

- `200`: sucesso.
- `201`: criado.
- `204`: removido sem body.
- `400`: validação inválida.
- `401`: token ausente, inválido ou expirado.
- `404`: recurso inexistente ou de outro usuário.
- `409`: e-mail duplicado.
- `500`: erro inesperado.

## Estrutura

```text
src/
  config/
  docs/
  infra/database/
  modules/
    address-change-logs/
    addresses/
    auth/
    shared-addresses/
    users/
  shared/
tests/
  helpers/
  integration/
prisma/
  migrations/
  schema.prisma
```

## Referências

- Express: https://expressjs.com/
- Prisma: https://www.prisma.io/docs
- PostgreSQL: https://www.postgresql.org/docs/
- Jest: https://jestjs.io/
- Supertest: https://github.com/ladjs/supertest
- Docker Node.js: https://docs.docker.com/guides/nodejs/containerize/
- OpenAPI: https://spec.openapis.org/oas/latest.html
