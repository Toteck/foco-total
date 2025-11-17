const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Foco Total API',
      version: '1.0.0',
      description: 'API de gerenciamento de tarefas e metas - Foco Total',
      contact: {
        name: 'API Support',
        email: 'support@focototal.com'
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Servidor de Desenvolvimento'
      },
      {
        url: 'https://api.focototal.com',
        description: 'Servidor de Produção'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Insira o token JWT obtido no endpoint de login'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'ID único do usuário'
            },
            name: {
              type: 'string',
              description: 'Nome do usuário'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email do usuário'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de criação'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de atualização'
            }
          }
        },
        Task: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'ID único da tarefa'
            },
            title: {
              type: 'string',
              description: 'Título da tarefa'
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Descrição da tarefa'
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'COMPLETED'],
              description: 'Status da tarefa'
            },
            dueDate: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Data de vencimento'
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'ID do usuário proprietário'
            },
            goalId: {
              type: 'string',
              format: 'uuid',
              nullable: true,
              description: 'ID da meta associada'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de criação'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de atualização'
            }
          }
        },
        Goal: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'ID único da meta'
            },
            title: {
              type: 'string',
              description: 'Título da meta'
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Descrição da meta'
            },
            target: {
              type: 'integer',
              description: 'Valor alvo da meta'
            },
            current: {
              type: 'integer',
              description: 'Progresso atual'
            },
            deadline: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Prazo da meta'
            },
            completed: {
              type: 'boolean',
              description: 'Se a meta foi concluída'
            },
            userId: {
              type: 'string',
              format: 'uuid',
              description: 'ID do usuário proprietário'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de criação'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Data de atualização'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Mensagem de erro'
            },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string'
                  },
                  message: {
                    type: 'string'
                  }
                }
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Auth',
        description: 'Endpoints de autenticação'
      },
      {
        name: 'Tasks',
        description: 'Gerenciamento de tarefas'
      },
      {
        name: 'Goals',
        description: 'Gerenciamento de metas'
      }
    ]
  },
  apis: ['./routes/*.js', './controllers/*.js', './docs/*.js'], // Caminho para os arquivos com anotações
};

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
  // Swagger UI
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Foco Total API Docs'
  }));

  // JSON endpoint
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  console.log('📚 Documentação Swagger disponível em /api-docs');
};

module.exports = setupSwagger;
