import Fastify, { FastifyError } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

import { products } from './store/db';
import { productSchema } from './schemas/product.schema';

export function createApp() {
  const app = Fastify();

  app.setErrorHandler((error: FastifyError, _, reply) => {
    if (error.code === 'FST_ERR_CTP_INVALID_JSON_BODY') {
      return reply.status(400).send({
        message: 'Invalid request body',
        errors: [],
      });
    }

    return reply.status(500).send({
      message: 'Internal server error',
      errors: [],
    });
  });
  
  app.get('/api/products', async (_, reply) => {
    return reply.status(200).send(products);
  });

  app.post('/api/products', async (request, reply) => {
      const result = productSchema.safeParse(request.body);

      if (!result.success) {
        return reply.status(400).send({
          message: 'Validation error',
          errors: result.error.issues.map(issue => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        });
      }

      const newProduct = {
        id: uuidv4(),
        ...result.data,
      };

      products.push(newProduct);

      return reply.status(201).send(newProduct);
  });

  return app;
}
