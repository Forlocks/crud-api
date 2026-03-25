import { createApp } from '../app.js';

const app = createApp();

const PORT = Number(process.env.PORT);

if (!PORT) {
  console.error('PORT is not defined');
  process.exit(1);
}

app.listen({ port: PORT }, (err, address) => {
  if (err) {
    console.error('Failed to start worker:', err);
    process.exit(1);
  }

  console.log(`Worker ${process.pid} running at ${address}`);
});