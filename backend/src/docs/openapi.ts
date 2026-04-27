/**
 * OpenAPI 3.0 definition for Swagger UI (`/api/docs`).
 */
export const openApiDocument: Record<string, unknown> = {
  openapi: '3.0.3',
  info: {
    title: 'Meera Jen Jewels — Marketplace API',
    description:
      'Multi-vendor jewelry marketplace: auth, catalog, orders, Razorpay payments, seller & super-admin operations. Click **Authorize** and paste the JWT from POST /api/auth/login (value only; Swagger adds the Bearer prefix).',
    version: '1.0.0',
    contact: { name: 'API support' },
  },
  servers: [{ url: '/', description: 'Same origin as this server' }],
  tags: [
    { name: 'Health', description: 'Service health' },
    { name: 'Auth', description: 'Registration & login' },
    { name: 'Shops', description: 'Seller storefronts' },
    { name: 'Products', description: 'Catalog & seller inventory' },
    { name: 'Categories', description: 'Product categories' },
    { name: 'Orders', description: 'Checkout & order history' },
    { name: 'Reviews', description: 'Product reviews' },
    { name: 'Upload', description: 'Image uploads (multipart)' },
    { name: 'Payments', description: 'Razorpay & payment config' },
    { name: 'Admin', description: 'SUPER_ADMIN only' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT returned by POST /api/auth/login',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          success: { type: 'boolean' },
          error: { type: 'object', properties: { message: { type: 'string' } } },
        },
      },
      RegisterBody: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          role: { type: 'string', enum: ['CUSTOMER', 'SELLER'], default: 'CUSTOMER' },
        },
      },
      LoginBody: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string' },
          password: { type: 'string' },
        },
      },
      CreateShopBody: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
        },
      },
      CreateProductBody: {
        type: 'object',
        required: ['title', 'description', 'price', 'categoryId'],
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          price: { type: 'number' },
          comparePrice: { type: 'number' },
          costPerItem: { type: 'number' },
          weight: { type: 'number' },
          sku: { type: 'string' },
          trackQuantity: { type: 'boolean' },
          stockCount: { type: 'integer' },
          images: { type: 'array', items: { type: 'string' } },
          tags: { type: 'array', items: { type: 'string' } },
          categoryId: { type: 'integer' },
        },
      },
      CreateOrderBody: {
        type: 'object',
        required: ['items'],
        properties: {
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['productId', 'quantity'],
              properties: {
                productId: { type: 'integer' },
                quantity: { type: 'integer', minimum: 1 },
              },
            },
          },
        },
      },
      CreateReviewBody: {
        type: 'object',
        required: ['productId', 'rating'],
        properties: {
          productId: { type: 'integer' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          title: { type: 'string' },
          content: { type: 'string' },
          images: { type: 'array', items: { type: 'string' } },
        },
      },
      CreateCategoryBody: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          image: { type: 'string' },
        },
      },
      RazorpayOrderBody: {
        type: 'object',
        required: ['orderId'],
        properties: {
          orderId: { type: 'integer', description: 'Internal DB order id (status PENDING)' },
        },
      },
      RazorpayVerifyBody: {
        type: 'object',
        required: [
          'orderId',
          'razorpay_order_id',
          'razorpay_payment_id',
          'razorpay_signature',
        ],
        properties: {
          orderId: { type: 'integer' },
          razorpay_order_id: { type: 'string' },
          razorpay_payment_id: { type: 'string' },
          razorpay_signature: { type: 'string' },
        },
      },
      UpdateOrderStatusBody: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: [
              'PENDING',
              'CONFIRMED',
              'PROCESSING',
              'SHIPPED',
              'DELIVERED',
              'CANCELLED',
              'REFUNDED',
            ],
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'OK' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register (CUSTOMER or SELLER; SUPER_ADMIN not allowed)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterBody' } } },
        },
        responses: {
          '201': { description: 'User registered' },
          '400': { description: 'User exists or invalid' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login — returns JWT + role',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginBody' } } },
        },
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    token: { type: 'string' },
                    role: { type: 'string' },
                  },
                },
              },
            },
          },
          '401': { description: 'Invalid credentials' },
        },
      },
    },

    '/api/shops/my-shop': {
      get: {
        tags: ['Shops'],
        summary: 'Get my shop (SELLER)',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Shop' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'No shop registered' },
        },
      },
    },
    '/api/shops': {
      post: {
        tags: ['Shops'],
        summary: 'Create shop (SELLER; pending approval)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateShopBody' } } },
        },
        responses: {
          '201': { description: 'Created' },
          '400': { description: 'Already has shop' },
        },
      },
    },

    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'List products (public)',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'category', in: 'query', schema: { type: 'string', description: 'Category slug' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', default: 'createdAt' } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
        ],
        responses: { '200': { description: 'Paginated list' } },
      },
      post: {
        tags: ['Products'],
        summary: 'Create product (SELLER, approved shop)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateProductBody' } } },
        },
        responses: { '201': { description: 'Created' }, '403': { description: 'Shop not approved' } },
      },
    },
    '/api/products/my-products': {
      get: {
        tags: ['Products'],
        summary: 'My products (SELLER)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Paginated products' } },
      },
    },
    '/api/products/{idOrSlug}': {
      get: {
        tags: ['Products'],
        summary: 'Product detail by numeric id or slug',
        parameters: [{ name: 'idOrSlug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Product' }, '404': { description: 'Not found' } },
      },
      put: {
        tags: ['Products'],
        summary: 'Update product (SELLER, own catalog)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'idOrSlug', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          content: { 'application/json': { schema: { type: 'object', additionalProperties: true } } },
        },
        responses: { '200': { description: 'Updated' }, '404': { description: 'Not found' } },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete product (SELLER)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'idOrSlug', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Deleted' } },
      },
    },

    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List categories',
        responses: { '200': { description: 'Categories' } },
      },
      post: {
        tags: ['Categories'],
        summary: 'Create category (SUPER_ADMIN)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateCategoryBody' } } },
        },
        responses: { '201': { description: 'Created' } },
      },
    },
    '/api/categories/{slug}': {
      get: {
        tags: ['Categories'],
        summary: 'Category by slug (with products)',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Category' }, '404': { description: 'Not found' } },
      },
    },

    '/api/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Create order from cart items (CUSTOMER)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateOrderBody' } } },
        },
        responses: { '201': { description: 'Order created (PENDING)' }, '400': { description: 'Invalid / stock' } },
      },
    },
    '/api/orders/my-orders': {
      get: {
        tags: ['Orders'],
        summary: 'My orders (CUSTOMER)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Orders array' } },
      },
    },
    '/api/orders/seller-orders': {
      get: {
        tags: ['Orders'],
        summary: 'Orders containing my SKUs (SELLER)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Orders' } },
      },
    },
    '/api/orders/{id}/confirm-payment': {
      post: {
        tags: ['Orders'],
        summary: 'Demo payment confirm — marks PAID + deducts stock (CUSTOMER)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Confirmed' }, '400': { description: 'Already processed' } },
      },
    },

    '/api/reviews/product/{productId}': {
      get: {
        tags: ['Reviews'],
        summary: 'Reviews for a product',
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Reviews' } },
      },
    },
    '/api/reviews': {
      post: {
        tags: ['Reviews'],
        summary: 'Create review (authenticated)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateReviewBody' } } },
        },
        responses: { '201': { description: 'Created' } },
      },
    },
    '/api/reviews/my-reviews': {
      get: {
        tags: ['Reviews'],
        summary: 'My reviews',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Reviews' } },
      },
    },

    '/api/upload/images': {
      post: {
        tags: ['Upload'],
        summary: 'Upload images (multipart form, field name `images`, max 5)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  images: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                  },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'URLs or upload result' } },
      },
    },

    '/api/payments/config': {
      get: {
        tags: ['Payments'],
        summary: 'Payment mode — razorpay vs demo',
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    mode: { type: 'string', enum: ['razorpay', 'demo'] },
                    keyId: { type: 'string', nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/payments/razorpay/order': {
      post: {
        tags: ['Payments'],
        summary: 'Create Razorpay order for a PENDING internal order (CUSTOMER)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RazorpayOrderBody' } } },
        },
        responses: { '200': { description: 'Razorpay order + key' }, '503': { description: 'Razorpay not configured' } },
      },
    },
    '/api/payments/razorpay/verify': {
      post: {
        tags: ['Payments'],
        summary: 'Verify Razorpay signature & fulfill order (CUSTOMER)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RazorpayVerifyBody' } } },
        },
        responses: { '200': { description: 'Verified' }, '400': { description: 'Bad signature' } },
      },
    },

    '/api/admin/dashboard': {
      get: {
        tags: ['Admin'],
        summary: 'Dashboard stats (SUPER_ADMIN)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Stats + recent orders' } },
      },
    },
    '/api/admin/shops': {
      get: {
        tags: ['Admin'],
        summary: 'List shops — optional filter',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'filter',
            in: 'query',
            schema: { type: 'string', enum: ['pending', 'approved', 'all'] },
          },
        ],
        responses: { '200': { description: 'Shops' } },
      },
    },
    '/api/admin/shops/{id}/approve': {
      patch: {
        tags: ['Admin'],
        summary: 'Approve shop',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Approved' } },
      },
    },
    '/api/admin/shops/{id}/reject': {
      patch: {
        tags: ['Admin'],
        summary: 'Revoke approval',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Updated' } },
      },
    },
    '/api/admin/orders': {
      get: {
        tags: ['Admin'],
        summary: 'List all orders',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'status', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Orders' } },
      },
    },
    '/api/admin/orders/{id}/status': {
      patch: {
        tags: ['Admin'],
        summary: 'Update order status',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UpdateOrderStatusBody' } },
          },
        },
        responses: { '200': { description: 'Updated' } },
      },
    },
    '/api/admin/users': {
      get: {
        tags: ['Admin'],
        summary: 'List users',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'role', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Users' } },
      },
    },
  },
};
