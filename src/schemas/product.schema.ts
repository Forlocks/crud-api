import { z } from 'zod';

export const productSchema = z.object({
  name: z.string({
    error: 'Name is mandatory and must be a string',
  }).min(1, 'Name must not be empty'),
  description: z.string({
    error: 'Description is mandatory and must be a string',
  }).min(1, 'Description must not be empty'),
  price: z.number({
    error: 'Price is mandatory and must be a number',
  }).positive('Price must be greater than 0'),
  category: z.string({
    error: 'Category is mandatory and must be a string',
  }).min(1, 'Category must not be empty'),
  inStock: z.boolean({
    error: 'In stock is mandatory and must be a boolean'
  }),
});
