import Fastify, { FastifyError } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

import { products } from './store/db';
import { productSchema } from './schemas/product.schema';
import { productIdSchema } from './schemas/productId.schema';

export function createApp() {
  const app = Fastify();

  app.setNotFoundHandler((_, reply) => {
    return reply.status(404).send({
      message: 'Route not found',
    });
  });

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

  app.get('/api/products/:productId', async (request, reply) => {
    const { productId } = request.params as { productId: string };
    const result = productIdSchema.safeParse(productId);

    if (!result.success) {
      return reply.status(400).send({
        message: 'Validation error',
        errors: result.error.issues.map(issue => ({
          param: 'productId',
          message: issue.message,
        })),
      });
    }

    const product = products.find(prod => prod.id === productId);

    if (!product) {
      return reply.status(404).send({
        message: 'Product not found',
      });
    }

    return reply.status(200).send(product);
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

  app.put('/api/products/:productId', async (request, reply) => {
    const { productId } = request.params as { productId: string };
    const idResult = productIdSchema.safeParse(productId);

    if (!idResult.success) {
      return reply.status(400).send({
        message: 'Validation error',
        errors: idResult.error.issues.map(issue => ({
          param: 'productId',
          message: issue.message,
        })),
      });
    }

    const productIndex = products.findIndex(prod => prod.id === productId);

    if (productIndex === -1) {
      return reply.status(404).send({
        message: 'Product not found',
      });
    }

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

    const product = products[productIndex];
    const updatedProduct = {
      id: product.id,
      ...result.data,
    }

    products[productIndex] = updatedProduct

    return reply.status(200).send(updatedProduct);
  });

  app.delete('/api/products/:productId', async (request, reply) => {
    const { productId } = request.params as { productId: string };
    const result = productIdSchema.safeParse(productId);

    if (!result.success) {
      return reply.status(400).send({
        message: 'Validation error',
        errors: result.error.issues.map(issue => ({
          param: 'productId',
          message: issue.message,
        })),
      });
    }

    const productIndex = products.findIndex(prod => prod.id === productId);

    if (productIndex === -1) {
      return reply.status(404).send({
        message: 'Product not found',
      });
    }

    products.splice(productIndex, 1);

    return reply.status(204).send();
  });

  return app;
}
