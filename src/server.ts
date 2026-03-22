import { buildApp } from './app';
import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT) || 4000;

const start = async () => {
  const app = buildApp();

  await app.listen({ port: PORT });
  console.log(`Server running on http://localhost:${PORT}`);
};

start();
