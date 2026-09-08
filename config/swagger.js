import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Ecommerce API Documentation',
      version: '1.0.0',
      description: 'API documentation for the Ecommerce Backend',
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
      {
        url: 'https://ecommerce-backend-pgic.onrender.com',
        description: 'production server',
      }
    ],
  },
  // Paths to files containing OpenAPI definitions
  apis: ['./routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
