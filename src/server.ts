import dotenv from 'dotenv';
import { createApp } from './app.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 4000;

const start = async () => {
  try {
    const app = createApp();
    await app.listen({ port: PORT });

    console.log(`Server running at http://localhost:${PORT}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
