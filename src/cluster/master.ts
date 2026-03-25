import cluster from 'node:cluster';
import { cpus } from 'node:os';

import Fastify from 'fastify';

import type { Worker } from 'node:cluster';
import { Product } from '../types/Product.js';
import { IPCMessage } from '../types/Ipc.js';

const PORT = Number(process.env.PORT) || 4000;

const products: Product[] = [];

if (cluster.isPrimary) {
  const cpuCount = cpus().length;

  const workers: { worker: Worker; port: number }[] = [];

  for (let i = 1; i < cpuCount; i++) {
    const port = PORT + i;
    const worker = cluster.fork({
      PORT: String(PORT + i),
    });

    workers.push({ worker, port });

    worker.on('message', function(this: Worker, msg: IPCMessage) {
      const { type, data, requestId } = msg;

      let result;

      try {
        switch (type) {
          case 'GET_ALL': {
            result = products;
            break;
          }

          case 'GET_ONE': {
            result = products.find(p => p.id === data.id);
            break;
          }

          case 'CREATE': {
            products.push(data);
            result = data;
            break;
          }

          case 'UPDATE': {
            const index = products.findIndex(p => p.id === data.id);

            if (index === -1) {
              result = null;
            } else {
              products[index] = data;
              result = data;
            }

            break;
          }

          case 'DELETE': {
            const index = products.findIndex(p => p.id === data.id);

            if (index === -1) {
              result = null;
            } else {
              products.splice(index, 1);
              result = true;
            }

            break;
          }

          default: {
            throw new Error('Unknown IPC command');
          }
        }

        this.send({ requestId, result });
      } catch (error) {
        const err = error as Error;
        this.send({
          requestId,
          error: err.message || 'Internal error',
        });
      }
    });
  }

  let workerIndex = 0;

  const app = Fastify();

  app.all('/api/*', async (request, reply) => {
    const currentWorker = workers[workerIndex];

    workerIndex = (workerIndex + 1) % workers.length;

    try {
      const headers = Object.fromEntries(
        Object.entries(request.headers).filter(
          ([key, value]) =>
            typeof value === 'string' &&
            !['content-length', 'transfer-encoding', 'connection'].includes(key.toLowerCase())
        )
      ) as Record<string, string>;

      const response = await fetch(`http://localhost:${currentWorker.port}${request.url}`, {
        method: request.method,
        headers,
        ...(request.method !== 'GET' && request.method !== 'HEAD' && {
          body: JSON.stringify(request.body),
        }),
      });

      const responseBody = await response.text();

      reply.status(response.status).send(responseBody);
    } catch {
      reply.status(500).send({
        message: 'Balancer error',
      });
    }
  });

  app.listen({ port: PORT }, () => {
    console.log(`Load balancer running on http://localhost:${PORT}`);
  });
} else {
  import('./worker.js');
}
