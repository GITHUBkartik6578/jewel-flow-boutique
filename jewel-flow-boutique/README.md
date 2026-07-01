# Jewel Flow Boutique

A modern e-commerce platform for jewelry shopping, built with React, TypeScript, and Node.js.

## Overview

Jewel Flow Boutique is a full-stack e-commerce application featuring user authentication, product browsing, shopping cart, wishlist, and order management.

## Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with Shadcn/ui components
- **Routing**: React Router DOM
- **State Management**: React Context (Auth, Cart, Wishlist)
- **Forms**: React Hook Form with Zod validation

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT tokens with bcrypt password hashing
- **CORS**: Enabled for frontend-backend communication

### Database
- **Type**: NoSQL (MongoDB)
- **Collections**: Users, Profiles, Addresses, Orders
- **Connection**: MongoDB Atlas cloud database

## Languages & Technologies

- **Frontend**: TypeScript, JavaScript (React ecosystem)
- **Backend**: JavaScript (Node.js/Express)
- **Database**: MongoDB (NoSQL)
- **Styling**: CSS (Tailwind)
- **Deployment**: Local development (can be deployed to cloud platforms)

## How to Run

### Prerequisites
- Node.js (v16+)
- MongoDB Atlas account

### Setup

5. **Start the application**
   ```bash
   # Terminal 1: Backend
   cd backend
   npm run dev

   # Terminal 2: Frontend
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:4000

## Project Structure

```
jewel-flow-boutique/
├── src/                    # Frontend React app
│   ├── components/         # Reusable UI components
│   ├── pages/             # Page components
│   ├── contexts/          # React contexts for state
│   ├── data/              # Static data (products)
│   └── assets/            # Images and static files
├── backend/               # Node.js backend
│   ├── routes/            # API route handlers
│   ├── src/
│   │   ├── controllers/   # Business logic
│   │   ├── entities/      # Data models
│   │   ├── middleware/    # Auth middleware
│   │   └── storage.js     # Database operations
│   └── server.js          # Main server file
├── images/                # Product images
└── public/                # Static assets
```

## Connections & Data Flow

### Frontend ↔ Backend
- Frontend makes HTTP requests to backend API endpoints
- Authentication via JWT tokens stored in localStorage
- API calls use fetch() with Authorization headers

### Backend ↔ Database
- Backend connects to MongoDB Atlas using MongoDB driver
- CRUD operations performed through storage layer
- Data validation and business logic in controllers

### Key Integrations
- **Authentication**: JWT-based login/signup
- **File Storage**: Local image storage (can be extended to cloud)

## Important Concepts to Study

### Frontend
- React Hooks (useState, useEffect, useContext)
- TypeScript interfaces and types
- React Router for navigation
- Context API for global state
- Form handling with React Hook Form
- Responsive design with Tailwind CSS

### Backend
- RESTful API design
- JWT authentication and authorization
- Password hashing with bcrypt
- MongoDB operations (CRUD)
- Express middleware (CORS, JSON parsing)
- Payment gateway integration (Razorpay)

### Full-Stack
- Client-server architecture
- API communication (REST)
- Database design (NoSQL)
- Security best practices
- Error handling and validation

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Profile Management
- `GET /api/profile/:userId` - Get user profile
- `POST /api/profile` - Create/update profile

### Address Management
- `GET /api/addresses/:userId` - Get user addresses
- `POST /api/addresses` - Add address
- `PUT /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/:orderId` - Get order details
- `GET /api/user/orders/:userId` - Get user orders
- `DELETE /api/orders/:orderId` - Cancel order

## Development Notes

- Frontend runs on port 5173 (Vite dev server)
- Backend runs on port 4000
- MongoDB connection required for full functionality
- Hot reload enabled for both frontend and backend

