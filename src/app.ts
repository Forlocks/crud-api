import Fastify, { FastifyError } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

import { productSchema } from './schemas/product.schema.js';
import { productIdSchema } from './schemas/productId.schema.js';
import { sendToMaster } from './cluster/ipc.js';

import { Product } from './types/Product.js';

const products: Product[] = [];
const isMulti = !!process.send;

export function createApp(useCluster = isMulti) {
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
    if (!useCluster) {
      return reply.status(200).send(products);
    }

    const result = await sendToMaster('GET_ALL');
    return reply.status(200).send(result);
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

    if (!useCluster) {
      const product = products.find(p => p.id === productId);

      if (!product) {
        return reply.status(404).send({
          message: 'Product not found',
        });
      }

      return reply.status(200).send(product);
    }

    const product = await sendToMaster('GET_ONE', { id: productId });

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

    if (!useCluster) {
      products.push(newProduct);
      return reply.status(201).send(newProduct);
    }

    const created = await sendToMaster('CREATE', newProduct);

    return reply.status(201).send(created);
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

    const bodyResult = productSchema.safeParse(request.body);

    if (!bodyResult.success) {
      return reply.status(400).send({
        message: 'Validation error',
        errors: bodyResult.error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    if (!useCluster) {
      const index = products.findIndex(p => p.id === productId);

      if (index === -1) {
        return reply.status(404).send({
          message: 'Product not found',
        });
      }

      const updated = {
        id: productId,
        ...bodyResult.data,
      };

      products[index] = updated;

      return reply.status(200).send(updated);
    }

    const updated = await sendToMaster('UPDATE', {
      id: productId,
      ...bodyResult.data,
    });

    if (!updated) {
      return reply.status(404).send({
        message: 'Product not found',
      });
    }

    return reply.status(200).send(updated);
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

    if (!useCluster) {
      const index = products.findIndex(p => p.id === productId);

      if (index === -1) {
        return reply.status(404).send({
          message: 'Product not found',
        });
      }

      products.splice(index, 1);

      return reply.status(204).send();
    }

    const deleted = await sendToMaster('DELETE', { id: productId });

    if (!deleted) {
      return reply.status(404).send({
        message: 'Product not found',
      });
    }

    return reply.status(204).send();
  });

  return app;
}
