import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';

import { FastifyInstance } from 'fastify';
import { Product } from '../types/Product.js';

describe('Scn 1: Create and Get Product', () => {
  let app: FastifyInstance;
  let createdProduct: Product;

  beforeAll(async () => {
    app = createApp(false);
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should create a product', async () => {
    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/products',
      payload: {
        name: 'Test Product',
        description: 'Test Description',
        price: 100,
        category: 'Test Category',
        inStock: true,
      },
    });

    expect(createResponse.statusCode).toBe(201);
    createdProduct = JSON.parse(createResponse.payload);
    expect(createdProduct).toHaveProperty('id');
    expect(createdProduct.name).toBe('Test Product');
    expect(createdProduct.description).toBe('Test Description');
    expect(createdProduct.price).toBe(100);
    expect(createdProduct.category).toBe('Test Category');
    expect(createdProduct.inStock).toBe(true);
  });

  it('should get the created product', async () => {
    const getResponse = await app.inject({
      method: 'GET',
      url: `/api/products/${createdProduct.id}`,
    });

    expect(getResponse.statusCode).toBe(200);
    const product = JSON.parse(getResponse.payload);
    expect(product.id).toBe(createdProduct.id);
    expect(product.name).toBe('Test Product');
    expect(product.description).toBe('Test Description');
    expect(product.price).toBe(100);
    expect(product.category).toBe('Test Category');
    expect(product.inStock).toBe(true);
  });
});

describe('Scn 2: Update and Get Product', () => {
  let app: FastifyInstance;
  let createdProduct: Product;

  beforeAll(async () => {
    app = createApp(false);
    await app.ready();

    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/products',
      payload: {
        name: 'Test Product',
        description: 'Test Description',
        price: 100,
        category: 'Test Category',
        inStock: true,
      },
    });

    createdProduct = JSON.parse(createResponse.payload);
  });

  afterAll(async () => {
    await app.close();
  });

  it('should update a product', async () => {
    const updateResponse = await app.inject({
      method: 'PUT',
      url: `/api/products/${createdProduct.id}`,
      payload: {
        name: 'Updated Product',
        description: 'Updated Description',
        price: 200,
        category: 'Updated Category',
        inStock: false,
      },
    });

    expect(updateResponse.statusCode).toBe(200);
    const updatedProduct = JSON.parse(updateResponse.payload);
    expect(updatedProduct.id).toBe(createdProduct.id);
    expect(updatedProduct.name).toBe('Updated Product');
    expect(updatedProduct.description).toBe('Updated Description');
    expect(updatedProduct.price).toBe(200);
    expect(updatedProduct.category).toBe('Updated Category');
    expect(updatedProduct.inStock).toBe(false);
  });

  it('should get the updated product', async () => {
    const getResponse = await app.inject({
      method: 'GET',
      url: `/api/products/${createdProduct.id}`,
    });

    expect(getResponse.statusCode).toBe(200);
    const product = JSON.parse(getResponse.payload);
    expect(product.id).toBe(createdProduct.id);
    expect(product.name).toBe('Updated Product');
    expect(product.description).toBe('Updated Description');
    expect(product.price).toBe(200);
    expect(product.category).toBe('Updated Category');
    expect(product.inStock).toBe(false);
  });
});

describe('Scn 3: Delete and Get Product', () => {
  let app: FastifyInstance;
  let createdProduct: Product;

  beforeAll(async () => {
    app = createApp(false);
    await app.ready();

    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/products',
      payload: {
        name: 'Test Product',
        description: 'Test Description',
        price: 100,
        category: 'Test Category',
        inStock: true,
      },
    });

    createdProduct = JSON.parse(createResponse.payload);
  });

  afterAll(async () => {
    await app.close();
  });

  it('should delete a product', async () => {
    const deleteResponse = await app.inject({
      method: 'DELETE',
      url: `/api/products/${createdProduct.id}`,
    });

    expect(deleteResponse.statusCode).toBe(204);
  });

  it('should not get the deleted product', async () => {
    const getResponse = await app.inject({
      method: 'GET',
      url: `/api/products/${createdProduct.id}`,
    });

    expect(getResponse.statusCode).toBe(404);
  });
});
