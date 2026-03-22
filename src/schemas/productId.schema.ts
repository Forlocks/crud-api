import { z } from 'zod';

export const productIdSchema = z.uuid({
  error: 'productId param is mandatory and must be a valid UUID',
});
