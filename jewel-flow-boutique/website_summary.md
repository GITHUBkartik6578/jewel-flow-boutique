# Jewel Flow Boutique - Website Summary

## Overview
Jewel Flow Boutique is a modern e-commerce platform specializing in premium jewelry products. It offers a full-stack web application for browsing, purchasing, and managing jewelry items, including user authentication, product catalogs, shopping cart, wishlist, and order management. The site features a responsive design with a focus on user experience, payment integration via Razorpay, and support for both online and cash-on-delivery payments.

## Technologies Used

### Frontend
- **Framework**: React 18 with TypeScript for type-safe development.
- **Build Tool**: Vite for fast development and building.
- **Styling**: Tailwind CSS with Shadcn/ui components for responsive and modern UI.
- **Routing**: React Router DOM for client-side navigation.
- **State Management**: React Context API (AuthContext, CartContext, WishlistContext).
- **Forms**: React Hook Form with Zod validation for form handling.
- **Icons**: Lucide React for UI icons.
- **Notifications**: Sonner for toast notifications.
- **Query Management**: TanStack React Query for data fetching.
- **Payment Integration**: Razorpay SDK for payment processing.
- **Other Libraries**: Date-fns for date handling, Recharts for charts, and various Radix UI components.

### Backend
- **Runtime**: Node.js with Express.js for RESTful API development.
- **Database**: MongoDB Atlas (NoSQL cloud database).
- **Authentication**: JWT (JSON Web Tokens) with bcrypt for password hashing.
- **CORS**: Enabled for frontend-backend communication.
- **Payment**: Razorpay Node SDK for order creation and verification.
- **Environment Management**: dotenv for handling environment variables.

### Database
- **Type**: NoSQL (MongoDB).
- **Collections**: Users, Profiles, Addresses, Orders.
- **Connection**: MongoDB Atlas cloud database.

### Development Tools
- **Linting**: ESLint for code quality.
- **TypeScript**: Configured for both app and node environments.
- **PostCSS**: For CSS processing.
- **Tailwind**: Configured with custom themes.

## Key Features
- **User Authentication**: Registration, login, and secure token-based authentication.
- **User Profile Management**: View and update user profiles and addresses.
- **Product Browsing**: Extensive catalog of jewelry products with detailed descriptions, images, ratings, and reviews.
- **Shopping Cart**: Add, update, and remove items from the cart.
- **Wishlist**: Save favorite products for later.
- **Checkout Process**: Multi-step checkout with shipping information and payment selection.
- **Payment Integration**: Support for Razorpay online payments and Cash on Delivery.
- **Order Management**: Place orders, view order history, and generate invoices.
- **Responsive Design**: Mobile-friendly interface using Tailwind CSS.
- **Search and Filtering**: Product search and category-based filtering.
- **Invoice Generation**: Printable invoices for orders.

## Project Structure
```
jewel-flow-boutique/
├── src/                    # Frontend React app
│   ├── components/         # Reusable UI components (e.g., Header, Footer, ProductCard)
│   ├── pages/             # Page components (e.g., Index, Shop, ProductDetail)
│   ├── contexts/          # React contexts for state management
│   ├── data/              # Static data (products.ts with product catalog)
│   ├── assets/            # Images and static files
│   ├── hooks/             # Custom React hooks
│   ├── integrations/      # Third-party integrations (e.g., Supabase)
│   └── lib/               # Utility functions
├── backend/               # Node.js backend
│   ├── routes/            # API route handlers (auth, contact, orders, etc.)
│   ├── src/               # Backend source code
│   │   ├── controllers/   # Business logic controllers
│   │   ├── entities/      # Data models (User, Order, etc.)
│   │   ├── middleware/    # Auth and other middleware
│   │   └── storage.js     # Database operations
│   └── server.js          # Main server file
├── images/                # Product images (PNG files for jewelry items)
├── public/                # Static assets (favicon, robots.txt)
├── components.json        # Shadcn/ui configuration
├── package.json           # Frontend dependencies and scripts
├── vite.config.ts         # Vite configuration
├── tailwind.config.ts     # Tailwind CSS configuration
├── tsconfig.json          # TypeScript configuration
└── README.md              # Project documentation
```

## Products
The website features a catalog of 21 jewelry products across categories including Rings, Necklaces, Earrings, Bracelets, and Charms. Key products include:
- **Rings**: Diamond Hearted Gold Ring, Infinity Gold Ring, Criss Cross Silver Diamond Gold Ring, Vanki Ring.
- **Necklaces**: Gold Chain Choker, Double Gold Chain Choker, Mini Heart Gold Chain, Emerald Gold Chain, Cherry Charm Gold Chain, Double Teardrop Necklace.
- **Earrings**: Heart Stud Earrings, Mini Cubic Zirconia Earring, Oval-Shaped Hoops, Holographic Stud Hoops, Waterdrop Crystal Earring, Round Tube Click Tops.
- **Bracelets**: Golden Bracelet Bangle, Adjustable Gold Cuff Bracelet Bangle, White Pearl Beaded Bracelet Bangle, Korean Style Cuff Gold Plated Bracelet Bangle.
- **Charms**: Milly Mini Heart.

Each product includes details such as price, original price, description, images, category, tags, stock status, rating, reviews, material, dimensions, weight, SKU, brand, warranty, return policy, shipping info, care instructions, features, and variants (size, color, style).

## API Endpoints
### Authentication
- `POST /api/auth/register` - User registration.
- `POST /api/auth/login` - User login.

### Profile Management
- `GET /api/profile/:userId` - Get user profile.
- `POST /api/profile` - Create/update profile.

### Address Management
- `GET /api/addresses/:userId` - Get user addresses.
- `POST /api/addresses` - Add address.
- `PUT /api/addresses/:id` - Update address.
- `DELETE /api/addresses/:id` - Delete address.

### Orders
- `POST /api/orders` - Create order.
- `GET /api/orders/:orderId` - Get order details.
- `GET /api/user/orders/:userId` - Get user orders.
- `DELETE /api/orders/:orderId` - Cancel order.

## Environment Variables
### Frontend (.env)
- `VITE_RAZORPAY_KEY_ID`: Razorpay Key ID for frontend payment integration.

### Backend (backend/.env)
- `MONGODB_URI`: MongoDB connection string.
- `RAZORPAY_KEY_ID`: Razorpay Key ID for backend.
- `RAZORPAY_KEY_SECRET`: Razorpay Key Secret for backend.
- `JWT_SECRET`: Secret key for JWT token signing.

## How to Run
### Prerequisites
- Node.js (v16+).
- MongoDB Atlas account.

### Setup
1. **Backend**:
   - Navigate to `backend/`.
   - Install dependencies: `npm install`.
   - Add environment variables in `.env`.
   - Start the server: `node server.js` or `npm start` (runs on port 4000).

2. **Frontend**:
   - Navigate to root directory.
   - Install dependencies: `npm install`.
   - Add environment variables in `.env`.
   - Start development server: `npm run dev` (runs on port 5173).

3. **Access the Application**:
   - Frontend: http://localhost:5173.
   - Backend: http://localhost:4000.

## Development Notes
- Frontend uses hot reload for development.
- Backend connects to MongoDB Atlas for data persistence.
- Razorpay integration requires valid API keys.
- The site is fully responsive and optimized for mobile devices.
- Invoice generation hides header and footer for clean printing.
- Toast notifications provide user feedback on actions.

This summary covers the core content, technologies, and structure of the Jewel Flow Boutique website.
