# Meera Jen Jewels - Multi-Vendor Jewelry Marketplace

A comprehensive Amazon-type jewelry marketplace platform built with modern technologies.

## 🏗️ Project Structure

```
meerajenjewels/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── controllers/        # Route handlers
│   │   ├── middlewares/        # Authentication, validation, error handling
│   │   ├── routes/            # API routes
│   │   ├── services/           # Business logic
│   │   ├── models/            # Data models
│   │   ├── utils/             # Helper functions
│   │   └── types/             # TypeScript type definitions
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   ├── uploads/               # Temporary file uploads
│   └── package.json
├── frontend/                  # Next.js React application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Next.js pages
│   │   ├── lib/              # Utility libraries
│   │   ├── hooks/            # Custom React hooks
│   │   ├── types/            # TypeScript types
│   │   └── utils/            # Helper functions
│   └── package.json
├── shared/
│   └── types/                # Shared TypeScript types
└── docs/                     # Documentation
```

## 🚀 Features

### 🛍️ Customer Features
- Browse jewelry products by category
- Search and filter products
- Product reviews and ratings
- Shopping cart and wishlist
- Order tracking
- Secure checkout
- User profiles

### 🏪 Seller Features
- Shop registration and management
- Product catalog management
- Inventory tracking
- Order fulfillment
- Sales analytics
- Shop customization

### 👑 Admin Features
- User management
- Shop approval system
- Category management
- Order monitoring
- Analytics dashboard
- Content moderation

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM and database toolkit
- **PostgreSQL** - Primary database
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Cloudinary** - Image storage
- **Multer** - File uploads

### Frontend
- **Next.js** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Headless UI** - UI components
- **React Hook Form** - Form handling
- **Axios** - HTTP client

### Infrastructure
- **Rate Limiting** - DDoS protection
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Environment Variables** - Configuration

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Shops
- `POST /api/shops` - Create shop (SELLER)
- `GET /api/shops` - List all shops

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create product (SELLER)
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id` - Update product (SELLER)

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (ADMIN)

### Orders
- `POST /api/orders` - Create order (CUSTOMER)
- `GET /api/orders/my-orders` - Customer orders
- `GET /api/orders/seller-orders` - Seller orders

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/product/:productId` - Product reviews

### Upload
- `POST /api/upload/images` - Upload images

## 🗄️ Database Schema

### Core Models
- **User** - Customer, seller, admin accounts
- **Shop** - Seller storefronts
- **Product** - Jewelry items
- **Category** - Product categories
- **Order** - Purchase orders
- **Review** - Product reviews
- **Wishlist** - Customer wishlists

## 🔐 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Rate limiting
- Input validation
- CORS configuration
- Security headers with Helmet

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd meerajenjewels
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   ```bash
   # Backend .env
   DATABASE_URL="postgresql://..."
   JWT_SECRET="your-secret-key"
   CLOUDINARY_CLOUD_NAME="..."
   CLOUDINARY_API_KEY="..."
   CLOUDINARY_API_SECRET="..."
   
   # Frontend .env.local
   NEXT_PUBLIC_API_URL="http://localhost:5000/api"
   ```

5. **Database Setup**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   ```

6. **Start Development Servers**
   ```bash
   # Backend (port 5000)
   cd backend
   npm run dev
   
   # Frontend (port 3000)
   cd frontend
   npm run dev
   ```

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://username:password@localhost:5432/meerajenjewels
JWT_SECRET=your-super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
FRONTEND_URL=http://localhost:3000
PORT=5000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🔧 Development Scripts

### Backend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🎯 Business Logic

### Shop Approval Workflow
1. Seller registers and creates shop
2. Shop starts with `isApproved: false`
3. Admin reviews and approves shop
4. Seller can add products after approval

### Order Processing
1. Customer adds products to cart
2. Creates order with status `PENDING`
3. Confirms payment → status `PAID`
4. Stock is deducted from products
5. Seller processes order → status `PROCESSING`
6. Order shipped → status `SHIPPED`
7. Delivered → status `DELIVERED`

### Review System
- Only verified purchasers can review
- One review per product per customer
- Rating system (1-5 stars)
- Optional images and detailed feedback

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions:
- Email: support@meerajenjewels.com
- Documentation: `/docs`
- Issues: GitHub Issues

---

**Meera Jen Jewels** - Where Beauty Meets Commerce ✨
