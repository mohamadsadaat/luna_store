# Luna Store

A complete e-commerce platform for children's clothing with admin panel and customer-facing storefront.

## Features

### Frontend (Next.js)
- 🛍️ Product catalog with filtering and search
- 🛒 Shopping cart functionality
- 🔐 Admin authentication
- 📱 Responsive design
- 🌐 Arabic language support
- ⚡ Fast and modern UI

### Backend (Laravel)
- 📦 Product management
- 📦 Inventory tracking
- 📦 Order processing
- 📦 Category management
- 📦 Collection management
- 📦 Stock management
- 📦 API endpoints

## Project Structure

```
luna server/
├── front-luna/
│   └── luna_store-version-1.1.3.3/    # Next.js frontend
└── kids-store-api/                         # Laravel backend
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- PHP 8.1+
- Composer
- MySQL/MariaDB

### Frontend Setup
```bash
cd front-luna/luna_store-version-1.1.3.3
npm install
npm run dev
```

### Backend Setup
```bash
cd kids-store-api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

## Environment Configuration

### Frontend (.env)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (.env)
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=luna_store
DB_USERNAME=root
DB_PASSWORD=
```

## Features

### Admin Panel
- Product management with variants
- Inventory tracking
- Order management
- Category management
- Collection management
- Stock movements tracking

### Customer Experience
- Product browsing
- Shopping cart
- Checkout process
- Order tracking
- Arabic language support

## Technologies

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Lucide Icons

### Backend
- Laravel 10
- PHP 8.1
- MySQL
- Sanctum (Authentication)

## API Endpoints

### Authentication
- POST `/api/login` - Admin login
- POST `/api/logout` - Admin logout

### Products
- GET `/api/products` - List products
- GET `/api/products/{id}` - Get product
- POST `/api/products` - Create product
- PUT `/api/products/{id}` - Update product
- DELETE `/api/products/{id}` - Delete product

### Categories
- GET `/api/categories` - List categories
- POST `/api/categories` - Create category
- PUT `/api/categories/{id}` - Update category
- DELETE `/api/categories/{id}` - Delete category

### Orders
- GET `/api/orders` - List orders
- GET `/api/orders/{id}` - Get order
- POST `/api/orders` - Create order
- PATCH `/api/orders/{id}/status` - Update order status

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Commit your changes
5. Push to the branch
6. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact:
- Email: mohamadsadaat@example.com
- GitHub: @mohamadsadaat
