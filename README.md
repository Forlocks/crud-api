# Product Catalog CRUD API

Fastify-based Product Catalog API.

## Requirements

- Node.js 24.10+
- npm

## Setup
```
git clone <repository-url>
cd crud-api
git checkout crud-api
npm install
cp .env.example .env
```

## Running

**Development**:
```
npm run start:dev
```

**Production**:
```
npm run start:prod
```

**Cluster mode**:
```
npm run start:multi
```

## Tests
```
npm run test
```

## API

Base URL: `http://localhost:4000`

| Method | Endpoint               | Description          |
|--------|------------------------|----------------------|
| GET    | /api/products          | Get all products     |
| GET    | /api/products/:id      | Get product by id    |
| POST   | /api/products          | Create product       |
| PUT    | /api/products/:id      | Update product       |
| DELETE | /api/products/:id      | Delete product       |

### Product schema
```
{
  "id": "uuid (generated)",
  "name": "string, mandatory",
  "description": "string, mandatory",
  "price": "number, mandatory, must be > 0",
  "category": "string, mandatory",
  "inStock": "boolean, mandatory"
}
```

## API Usage Examples

### Create a Product

```bash
curl -X POST http://localhost:4000/api/products \
-H "Content-Type: application/json" \
-d '{
  "name": "Smartphone",
  "description": "Latest model with advanced features",
  "price": 699.99,
  "category": "electronics",
  "inStock": true
}'
```

### Get All Products

```bash
curl http://localhost:4000/api/products
```

### Get Product by ID

(Use the actual USER_PRODUCT_ID received after creating a product)

```bash
curl http://localhost:4000/api/products/USER_PRODUCT_ID
```

### Update a Product

```bash
curl -X PUT http://localhost:4000/api/products/USER_PRODUCT_ID \
-H "Content-Type: application/json" \
-d '{
  "price": 599.99,
  "inStock": true
}'
```

### Delete a Product

```bash
curl -X DELETE http://localhost:4000/api/products/USER_PRODUCT_ID
```

## Error Examples

### 400 - Invalid UUID

```bash
curl http://localhost:4000/api/products/invalid-uuid
```

### 404 - Product Not Found

```bash
curl http://localhost:4000/api/products/0b6dfa9a-2aa8-4423-9a2b-8137999b78c6
```

### 404 - Unknown Route

```bash
curl http://localhost:4000/api/products/unknown/route
```

### 400 - Missing Required Fields

```bash
curl -X POST http://localhost:4000/api/products \
-H "Content-Type: application/json" \
-d '{
  "name": "Smartphone",
  "price": 699.99
}'
```

### 400 - Invalid Price

```bash
curl -X POST http://localhost:4000/api/products \
-H "Content-Type: application/json" \
-d '{
  "name": "Smartphone",
  "description": "Latest model with advanced features",
  "price": -1,
  "category": "electronics",
  "inStock": true
}'
```

### 400 - Empty Name

```bash
curl -X POST http://localhost:4000/api/products \
-H "Content-Type: application/json" \
-d '{
  "name": "",
  "description": "Latest model with advanced features",
  "price": 699.99,
  "category": "electronics",
  "inStock": true
}'
```

### 400 - Invalid inStock Type

```bash
curl -X POST http://localhost:4000/api/products \
-H "Content-Type: application/json" \
-d '{
  "name": "Smartphone",
  "description": "Latest model with advanced features",
  "price": 699.99,
  "category": "electronics",
  "inStock": "yes"
}'
```

## Project structure
```
src/
├── cluster/                # Cluster-related files for handling multiple processes
│   ├── ipc.ts              # Inter-Process Communication utilities
│   ├── master.ts           # Master process logic for cluster management
│   └── worker.ts           # Worker process logic for handling requests
├── schemas/                # Schema definitions for data validation
│   ├── product.schema.ts   # Schema for product data validation
│   └── productId.schema.ts # Schema for product ID validation
├── tests/                  # Test files
│   └── server.test.ts      # Server-related test cases
├── types/                  # TypeScript type definitions
│   ├── Product.ts          # Type definitions for Product objects
│   └── Ipc.ts              # Type definitions for IPC communication
├── app.ts                  # Main application logic and route definitions
└── server.ts               # Server initialization and startup logic
```
