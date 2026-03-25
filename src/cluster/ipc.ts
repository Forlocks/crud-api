import { IPCResponse } from "../types/Ipc.js";

let requestId = 0;
const pending = new Map();

export function sendToMaster(type: string, data?: unknown): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const id = requestId++;

    pending.set(id, { resolve, reject });

    process.send?.({ type, data, requestId: id });
  });
}

process.on('message', (msg: IPCResponse) => {
  const { requestId, result, error } = msg;
  const handler = pending.get(requestId);

  if (!handler) {
    return;
  }

  pending.delete(requestId);

  if (error) {
    handler.reject(error);
    return;
  }

  handler.resolve(result);
});
