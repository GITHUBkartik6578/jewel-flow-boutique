# Project Overview - Jewel Flow Boutique

## Project Description
Jewel Flow Boutique is an e-commerce web application focused on selling premium jewelry products. It provides users with features such as browsing collections, managing accounts, placing orders, and making payments through multiple methods including Cash on Delivery and Razorpay online payments.

---

## Technologies Used

### Frontend
- **React**: JavaScript library for building user interfaces.
- **TypeScript**: Superset of JavaScript providing static typing.
- **React Router**: For client-side routing and navigation.
- **Tailwind CSS**: Utility-first CSS framework for styling.
- **Lucide-react**: Icon library used for UI icons.
- **Sonner**: Toast notification library for user feedback.
- **Context API**: For state management (AuthContext, CartContext).
- **Vite**: Frontend build tool and development server.
- **Razorpay SDK**: For integrating Razorpay payment gateway.

### Backend
- **Node.js**: JavaScript runtime environment.
- **Express.js**: Web framework for building RESTful APIs.
- **MongoDB Atlas**: Cloud-hosted NoSQL database.
- **Mongoose**: ODM for MongoDB (assumed from usage).
- **Razorpay Node SDK**: For payment order creation and verification.
- **JWT (JSON Web Tokens)**: For user authentication and authorization.
- **dotenv**: For managing environment variables.

---

## Key Features

- **User Authentication**: Registration, login, and token-based authentication.
- **User Profile Management**: View and update profile and addresses.
- **Product Browsing**: View product collections and details.
- **Shopping Cart**: Add, update, and remove items.
- **Checkout Process**: Enter shipping info, select payment method.
- **Order Placement**: Place orders with Cash on Delivery or Razorpay.
- **Payment Integration**: Razorpay payment gateway integration with order creation and payment verification.
- **Order History**: View past orders.
- **Invoice Generation**: View and download order invoices.
- **Responsive UI**: Mobile-friendly design.

---

## Environment Variables

### Frontend (.env)
- `VITE_RAZORPAY_KEY_ID`: Razorpay Key ID for frontend payment integration.

### Backend (backend/.env)
- `MONGODB_URI`: MongoDB connection string.
- `RAZORPAY_KEY_ID`: Razorpay Key ID for backend.
- `RAZORPAY_KEY_SECRET`: Razorpay Key Secret for backend.
- `JWT_SECRET`: Secret key for JWT token signing.

---

## Running the Project

### Backend
1. Add environment variables in `backend/.env`.
2. Install dependencies: `npm install`.
3. Start the server: `node server.js` or `npm start`.

### Frontend
1. Add environment variables in `.env`.
2. Install dependencies: `npm install`.
3. Start development server: `npm run dev`.

---

## Notes

- Ensure backend and frontend environment variables are correctly set before running.
- Restart servers after adding or updating environment variables.
- Razorpay integration requires valid API keys and proper backend setup.
- Invoice printing hides header and footer for clean output.
- Toast notifications provide user feedback on actions.

---

This overview provides a concise summary of the technologies, features, and setup instructions for the Jewel Flow Boutique project.
