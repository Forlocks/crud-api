import dotenv from 'dotenv';
import { createApp } from './app';

dotenv.config();

const PORT = Number(process.env.PORT) || 4000;

const start = async () => {
  const app = createApp();
  await app.listen({ port: PORT });
};

start();
