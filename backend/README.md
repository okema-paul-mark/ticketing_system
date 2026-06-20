# 🎫 Bookutu Tickets - Event Ticketing Platform

A full-stack event ticketing platform built with Fastify.js backend and React frontend.

## 📁 Project Structure

```
node_Fastify/
├── bookutu-frontend/          # React + Vite Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Page components
│   │   └── utils/            # Utility functions
│   └── package.json
├── controllers/              # Fastify.js controllers
├── middleware/              # Custom middleware
├── models/                  # Data models
├── routes/                  # API routes
├── server.js               # Fastify.js server
└── package.json
```

## 🚀 Getting Started

### Backend (Fastify.js API)

1. **Install backend dependencies:**
   ```bash
   npm install
   ```

2. **Start the backend server:**
   ```bash
   npm start
   # or for development
   node server.js
   ```

   The API will be available at `http://localhost:3001`

### Frontend (React + Vite)

1. **Navigate to frontend directory:**
   ```bash
   cd bookutu-frontend
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Contact/Feedback
- `POST /api/contact/feedback` - Submit feedback
- `GET /api/contact/feedback` - Get all feedback (requires auth)

### Products (Sample CRUD)
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (requires auth)
- `PUT /api/products/:id` - Update product (requires auth)
- `DELETE /api/products/:id` - Delete product (requires auth)

## 🎨 Frontend Features

### Pages
- **Home** - Landing page with featured events and categories
- **Events** - Browse and filter events
- **Event Details** - Detailed event information with booking
- **Login/Register** - User authentication
- **Profile** - User dashboard with tickets and history

### Components
- **Navbar** - Navigation with search functionality
- **EventCard** - Display event information
- **CategoryCard** - Event category browsing
- **Footer** - Site footer with links

## 🛠️ Technologies Used

### Backend
- **Fastify.js** - Web framework
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **Node.js** - Runtime environment

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Lucide React** - Icons
- **Framer Motion** - Animations
- **Axios** - HTTP client

## 🔧 Development Commands

### Backend
```bash
# Start server
npm start

# Start with nodemon (if installed)
npx nodemon server.js
```

### Frontend
```bash
cd bookutu-frontend

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📱 Features Implemented

### Current Features
- ✅ User authentication (register/login)
- ✅ Event browsing and filtering
- ✅ Event details with booking interface
- ✅ Contact form for feedback
- ✅ Responsive design
- ✅ Product CRUD operations
- ✅ User profile dashboard

### Planned Features
- 🔄 Payment integration (Stripe/PayPal)
- 🔄 QR code ticket generation
- 🔄 Real-time notifications (Socket.io)
- 🔄 Email confirmations
- 🔄 Admin dashboard
- 🔄 Event creation for vendors
- 🔄 Seat selection interface

## 🎯 Usage Examples

### Testing Authentication
```bash
# Register a new user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Testing Products API
```bash
# Get all products
curl http://localhost:3001/api/products

# Create a product (requires auth token)
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"name":"Concert Ticket","price":2500,"category":"Music"}'
```

## 🌟 Design Features

- **Modern UI** - Clean, professional design
- **Mobile-First** - Responsive across all devices
- **Accessibility** - WCAG compliant components
- **Performance** - Optimized loading and interactions
- **User Experience** - Intuitive navigation and workflows

## 📄 License

This project is for educational purposes. Feel free to use and modify as needed.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Happy Coding! 🚀**