# AI Shopping Assistant

An AI-powered shopping application built with **Rust backend** and **Android frontend** that offers product recommendations, price comparisons, and natural language Q&A.

## Tech Stack

### Backend
- **Language**: Rust
- **Web Framework**: Axum (async, modern, great DX)
- **Database**: PostgreSQL (via Supabase)
- **API**: REST
- **AI**: Anthropic Claude + Local LLM (Candle) support

### Frontend
- **Platform**: Android
- **Language**: Kotlin/Java

## Features

### MVP (Minimum Viable Product)
- ✅ User Authentication (signup, login)
- ✅ Product Management & Search
- ✅ Shopping Cart Management
- ✅ AI-Powered Recommendations
- ✅ Price Comparison
- ✅ Natural Language Q&A

## Project Structure

```
Shopping-ai-app/
├── backend/                    # Rust backend
│   ├── src/
│   │   ├── main.rs            # Entry point
│   │   ├── config.rs          # Configuration
│   │   ├── error.rs           # Error handling
│   │   ├── state.rs           # App state
│   │   ├── db/                # Database initialization
│   │   ├── models/            # Data models
│   │   │   ├── user.rs
│   │   │   ├── product.rs
│   │   │   ├── cart.rs
│   │   │   └── ai.rs
│   │   ├── handlers/          # HTTP handlers
│   │   │   ├── auth.rs
│   │   │   ├── products.rs
│   │   │   ├── cart.rs
│   │   │   ├── ai.rs
│   │   │   ├── users.rs
│   │   │   └── health.rs
│   │   ├── services/          # Business logic
│   │   │   ├── auth.rs
│   │   │   ├── products.rs
│   │   │   ├── cart.rs
│   │   │   ├── ai.rs
│   │   │   └── users.rs
│   │   ├── middleware/        # Auth middleware
│   │   └── config.rs
│   ├── migrations/            # Database migrations
│   ├── Cargo.toml
│   ├── Dockerfile
│   └── .env.example
├── android/                   # Android frontend (Kotlin)
└── README.md
```

## Getting Started

### Prerequisites
- Rust 1.70+
- PostgreSQL or Supabase account
- Anthropic API key (for Claude) or use local LLM
- Android SDK (for mobile development)

### Backend Setup

1. **Clone the repository**
```bash
git clone https://github.com/Mephisto-Von/Shopping-ai-app.git
cd Shopping-ai-app/backend
```

2. **Copy environment file**
```bash
cp .env.example .env
```

3. **Configure .env**
```bash
# Update with your Supabase credentials
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-key

# JWT Secret (generate a secure one)
JWT_SECRET=your-random-secret-key

# AI Configuration (choose one)
ANTHROPIC_API_KEY=your-api-key
# OR
USE_LOCAL_LLM=true
```

4. **Build and run**
```bash
cargo build
cargo run
```

The server will start at `http://localhost:8080`

### Health Check
```bash
curl http://localhost:8080/health
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/login` - User login

### Products
- `GET /api/v1/products` - Search products
- `POST /api/v1/products` - Create product (admin)
- `GET /api/v1/products/:id` - Get product details
- `PUT /api/v1/products/:id` - Update product
- `DELETE /api/v1/products/:id` - Delete product

### Shopping Cart
- `GET /api/v1/cart/:user_id` - Get user's cart
- `POST /api/v1/cart/:user_id/items` - Add to cart
- `PUT /api/v1/cart/:user_id/items/:item_id` - Update cart item
- `DELETE /api/v1/cart/:user_id/items/:item_id` - Remove from cart
- `DELETE /api/v1/cart/:user_id` - Clear cart

### AI Features
- `POST /api/v1/ai/recommend` - Get recommendations
- `POST /api/v1/ai/compare-prices` - Compare prices
- `POST /api/v1/ai/ask` - Ask questions about products

### Users
- `GET /api/v1/users/:id` - Get user profile
- `PUT /api/v1/users/:id` - Update user profile

## Database Schema (Supabase)

### Tables (to be created via migrations)
- `users` - User accounts and profiles
- `products` - Product database
- `carts` - Shopping carts
- `cart_items` - Items in carts
- `user_preferences` - User preferences for recommendations

## Configuration

### Anthropic Claude Integration
```rust
// In services/ai.rs
// Configure to use Anthropic API for advanced AI features
```

### Local LLM (Candle)
```rust
// Alternative: Use local LLM with Candle for on-device inference
// No API calls, privacy-first approach
```

## Development

### Running with Cargo
```bash
# Development build
cargo build

# Release build
cargo build --release

# Run tests
cargo test

# Format code
cargo fmt

# Lint
cargo clippy
```

### Docker Development
```bash
# Build Docker image
docker build -t shopping-ai-backend:latest .

# Run container
docker run -p 8080:8080 --env-file .env shopping-ai-backend:latest
```

## Next Steps

1. **Database Setup**
   - Create Supabase project
   - Set up PostgreSQL schema via migrations
   - Configure connection pooling

2. **AI Integration**
   - Implement Anthropic Claude API calls
   - Or set up local LLM inference
   - Build recommendation algorithm

3. **Android Frontend**
   - Create Kotlin/Java native app
   - Implement UI for all features
   - Test API integration

4. **Testing**
   - Unit tests for services
   - Integration tests for API endpoints
   - End-to-end tests

5. **Deployment**
   - Configure Docker for production
   - Set up CI/CD pipeline
   - Deploy to cloud platform

## Contributing

Pull requests are welcome! Please ensure code quality with `cargo fmt` and `cargo clippy`.

## License

MIT

## Support

For issues and questions, please create a GitHub issue.

---

**Built with ❤️ using Rust, Axum, and Android**
