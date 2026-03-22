import Fastify from 'fastify';

export function buildApp() {
  const app = Fastify();

  app.get('/', async () => {
    return { message: 'Start api' };
  });

  return app;
}
