const swaggerJsdoc = require('swagger-jsdoc');
const env = require('./env');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'PK Hair Salon — Production Backend API',
      version: '1.0.0',
      description:
        'Complete REST API for PK Hair Salon (Website, WhatsApp Booking, Walk-in, Admin & Staff Dashboards, Payments, Analytics).',
    },
    servers: [
      {
        url: env.apiPrefix,
        description: 'Primary API Base Path',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
