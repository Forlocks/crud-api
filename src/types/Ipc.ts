import { Product } from "./Product.js";

export type IPCMessage =
  | {
      requestId: number;
      type: 'GET_ALL';
      data: {};
    }
  | {
      requestId: number;
      type: 'GET_ONE';
      data: { id: string };
    }
  | {
      requestId: number;
      type: 'CREATE';
      data: Product;
    }
  | {
      requestId: number;
      type: 'UPDATE';
      data: Product;
    }
  | {
      requestId: number;
      type: 'DELETE';
      data: { id: string };
    };

export type IPCResponse = {
  requestId: number;
  result?: unknown;
  error?: Error;
}