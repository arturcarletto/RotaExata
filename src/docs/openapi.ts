export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'RotaExata API',
    version: '1.0.0',
    description:
      'API para cadastro, autenticação, CRUD autenticado de endereços, logs de alterações e compartilhamento temporário.',
  },
  servers: [
    {
      url: 'http://localhost:3333',
      description: 'Ambiente local',
    },
  ],
  tags: [
    { name: 'Health', description: 'Status da aplicação' },
    { name: 'Users', description: 'Cadastro de usuários' },
    { name: 'Auth', description: 'Autenticação JWT' },
    { name: 'Addresses', description: 'CRUD autenticado de endereços' },
    { name: 'Shared Addresses', description: 'Compartilhamento temporário de endereços' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Verifica se a API está disponível',
        responses: {
          '200': {
            description: 'API disponível',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
              },
            },
          },
        },
      },
    },
    '/user': {
      post: {
        tags: ['Users'],
        summary: 'Cadastra um novo usuário',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateUserRequest' },
              example: {
                name: 'Artur Carletto',
                email: 'artur@email.com',
                password: '123456',
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Usuário criado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '409': { $ref: '#/components/responses/ConflictError' },
        },
      },
    },
    '/login': {
      post: {
        tags: ['Auth'],
        summary: 'Autentica usuário e retorna JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
              example: {
                email: 'artur@email.com',
                password: '123456',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login realizado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/addresses': {
      post: {
        tags: ['Addresses'],
        summary: 'Cria endereço para o usuário autenticado',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateAddressRequest' },
              example: {
                title: 'Casa',
                zipCode: '89200000',
                street: 'Rua Exemplo',
                number: '123',
                complement: 'Apartamento 401',
                neighborhood: 'Centro',
                city: 'Joinville',
                state: 'SC',
                country: 'Brasil',
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Endereço criado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AddressResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
      get: {
        tags: ['Addresses'],
        summary: 'Lista endereços do usuário autenticado',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'query',
            name: 'search',
            required: false,
            schema: { type: 'string' },
            description:
              'Busca case-insensitive por title, zipCode, street, number, complement, neighborhood, city, state e country.',
            example: 'joinville',
          },
        ],
        responses: {
          '200': {
            description: 'Lista de endereços',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/AddressResponse' },
                },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
        },
      },
    },
    '/addresses/{id}': {
      put: {
        tags: ['Addresses'],
        summary: 'Atualiza parcialmente um endereço do usuário autenticado',
        description:
          'A operação registra log de UPDATE com beforeData, afterData e changedFields dentro da mesma transação.',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/AddressId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateAddressRequest' },
              example: {
                title: 'Casa atualizada',
                number: '456',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Endereço atualizado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AddressResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
      delete: {
        tags: ['Addresses'],
        summary: 'Remove um endereço do usuário autenticado',
        description:
          'A operação registra log de DELETE com snapshot do endereço dentro da mesma transação.',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/AddressId' }],
        responses: {
          '204': { description: 'Endereço removido' },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
    '/addresses/{id}/share': {
      post: {
        tags: ['Shared Addresses'],
        summary: 'Gera URL temporária para compartilhar um endereço',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/AddressId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateSharedAddressRequest' },
              example: {
                expiresInSeconds: 900,
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'URL temporária gerada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateSharedAddressResponse' },
              },
            },
          },
          '400': { $ref: '#/components/responses/ValidationError' },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
    '/shared/{token}': {
      get: {
        tags: ['Shared Addresses'],
        summary: 'Acessa endereço compartilhado sem login',
        description:
          'Valida token JWT com JWT_SHARE_SECRET, expiração e purpose igual a address-share.',
        parameters: [
          {
            in: 'path',
            name: 'token',
            required: true,
            schema: { type: 'string' },
            description: 'Token temporário de compartilhamento.',
          },
        ],
        responses: {
          '200': {
            description: 'Endereço compartilhado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SharedAddressResponse' },
              },
            },
          },
          '401': { $ref: '#/components/responses/UnauthorizedError' },
          '404': { $ref: '#/components/responses/NotFoundError' },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    parameters: {
      AddressId: {
        in: 'path',
        name: 'id',
        required: true,
        schema: {
          type: 'string',
          format: 'uuid',
        },
        description: 'ID do endereço.',
      },
    },
    responses: {
      ValidationError: {
        description: 'Erro de validação',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      UnauthorizedError: {
        description: 'Token ausente, inválido ou expirado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      NotFoundError: {
        description: 'Recurso inexistente ou não pertencente ao usuário autenticado',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
      ConflictError: {
        description: 'Conflito de regra de negócio',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
          },
        },
      },
    },
    schemas: {
      HealthResponse: {
        type: 'object',
        required: ['status'],
        properties: {
          status: { type: 'string', example: 'ok' },
        },
      },
      CreateUserRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'Artur Carletto' },
          email: { type: 'string', format: 'email', example: 'artur@email.com' },
          password: { type: 'string', minLength: 6, example: '123456' },
        },
      },
      UserResponse: {
        type: 'object',
        required: ['id', 'name', 'email', 'createdAt'],
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'artur@email.com' },
          password: { type: 'string', example: '123456' },
        },
      },
      LoginResponse: {
        type: 'object',
        required: ['accessToken'],
        properties: {
          accessToken: { type: 'string' },
        },
      },
      CreateAddressRequest: {
        type: 'object',
        required: ['title', 'zipCode', 'street', 'number', 'neighborhood', 'city', 'state', 'country'],
        properties: {
          title: { type: 'string', example: 'Casa' },
          zipCode: { type: 'string', example: '89200000' },
          street: { type: 'string', example: 'Rua Exemplo' },
          number: { type: 'string', example: '123' },
          complement: { type: 'string', nullable: true, example: 'Apartamento 401' },
          neighborhood: { type: 'string', example: 'Centro' },
          city: { type: 'string', example: 'Joinville' },
          state: { type: 'string', example: 'SC' },
          country: { type: 'string', example: 'Brasil' },
        },
      },
      UpdateAddressRequest: {
        type: 'object',
        minProperties: 1,
        properties: {
          title: { type: 'string', example: 'Casa atualizada' },
          zipCode: { type: 'string', example: '89200000' },
          street: { type: 'string', example: 'Rua Exemplo' },
          number: { type: 'string', example: '456' },
          complement: { type: 'string', nullable: true, example: 'Apartamento 401' },
          neighborhood: { type: 'string', example: 'Centro' },
          city: { type: 'string', example: 'Joinville' },
          state: { type: 'string', example: 'SC' },
          country: { type: 'string', example: 'Brasil' },
        },
      },
      AddressResponse: {
        allOf: [
          { $ref: '#/components/schemas/CreateAddressRequest' },
          {
            type: 'object',
            required: ['id', 'userId', 'createdAt', 'updatedAt'],
            properties: {
              id: { type: 'string', format: 'uuid' },
              userId: { type: 'string', format: 'uuid' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
      SharedAddressResponse: {
        allOf: [
          { $ref: '#/components/schemas/CreateAddressRequest' },
          {
            type: 'object',
            required: ['id', 'createdAt', 'updatedAt'],
            properties: {
              id: { type: 'string', format: 'uuid' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
      CreateSharedAddressRequest: {
        type: 'object',
        required: ['expiresInSeconds'],
        properties: {
          expiresInSeconds: {
            type: 'integer',
            minimum: 5,
            maximum: 604800,
            example: 900,
          },
        },
      },
      CreateSharedAddressResponse: {
        type: 'object',
        required: ['url', 'expiresInSeconds'],
        properties: {
          url: {
            type: 'string',
            format: 'uri',
            example: 'http://localhost:3333/shared/<shareToken>',
          },
          expiresInSeconds: { type: 'integer', example: 900 },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'Validation failed' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    path: { type: 'string', example: 'email' },
                    message: { type: 'string', example: 'Email must be valid' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;
