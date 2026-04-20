# Node.js CRUD Application with Prisma

A Node.js REST API application using SQLite database, Prisma ORM, and Repository/Service pattern.

## Features

- User CRUD operations
- Product CRUD operations
- User-Product relationship (One-to-Many)
- Repository pattern for data access
- Service pattern for business logic
- SQLite database with Prisma ORM
- TypeScript
- Docker support with Load Balancer (Nginx)

## Project Structure

```
src/
├── repositories/       # Data access layer (function-based)
│   ├── UserRepository.ts
│   └── ProductRepository.ts
├── services/          # Business logic layer (function-based)
│   ├── UserService.ts
│   └── ProductService.ts
├── routes/            # API routes
│   ├── userRoutes.ts
│   └── productRoutes.ts
└── app.ts            # Main application file
prisma/
├── schema.prisma      # Database schema
├── seed.ts            # Database seeder with fake data
└── migrations/        # Database migration files
```

## Installation

1. Install dependencies:

```bash
npm install
```

2. Generate Prisma client:

```bash
npm run prisma:generate
```

3. Run database migrations:

```bash
npm run prisma:migrate
```

4. Seed database with fake data (optional):

```bash
npm run seed
```

This will create 10 fake users with 3-5 products each using Faker.js.

## Running the Application

### Local Development

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm run build
npm start
```

### Docker

#### Using Docker Compose (Recommended)

**Production Mode:**

Build and run with Docker Compose:

```bash
docker-compose up -d --build
```

This will:

- Build optimized production images
- Run 3 app instances with Nginx load balancer
- Apply database migrations automatically
- No hot reload (requires rebuild on code changes)

**Development Mode (Hot Reload):**

For development with automatic hot reload:

```bash
docker-compose -f docker-compose.dev.yml up -d --build
```

This will:

- Mount source code as volumes
- Auto-reload on code changes (no rebuild needed)
- Use tsx watch for hot reloading
- Run 3 app instances with Nginx load balancer

**Note:** Development mode is for local development only. Use production mode for deployment.

For detailed development setup guide in Bengali, see [docs/DEV_SETUP_BN.md](docs/DEV_SETUP_BN.md)

View logs:

```bash
docker-compose logs -f
```

Stop the container:

```bash
docker-compose down
```

To remove the volume and delete all data:

```bash
docker-compose down -v
```

#### Using Docker directly

Build the Docker image:

```bash
docker build -t nodejs-crud-app .
```

Run the container:

```bash
docker run -d -p 3000:3000 --name nodejs-crud-app nodejs-crud-app
```

This will automatically run database migrations on startup.

View logs:

```bash
docker logs -f nodejs-crud-app
```

Stop the container:

```bash
docker stop nodejs-crud-app
docker rm nodejs-crud-app
```

#### Seeding Database in Docker

To seed the database with fake data when using Docker, you can run the seed command inside the container:

```bash
docker-compose exec app npx tsx prisma/seed.ts
```

Or with docker run:

```bash
docker exec -it nodejs-crud-app npx tsx prisma/seed.ts
```

### Load Balancer Setup

The project includes a Nginx load balancer setup with 3 app instances for high availability and better performance.

**Architecture:**

```
Nginx (Port 80) → App 1 (Port 3000)
                → App 2 (Port 3000)
                → App 3 (Port 3000)
```

**To use load balancer:**

```bash
# Stop existing containers
docker-compose down

# Start with load balancer
docker-compose up -d --build

# Access via port 80
curl http://localhost
```

**Benefits:**

- High availability (if one app fails, others continue)
- Better performance (requests distributed across instances)
- Easy scaling (add more instances as needed)
- Load balancing using least connections algorithm

For detailed explanation in Bengali, see [docs/LOAD_BALANCER_BN.md](docs/LOAD_BALANCER_BN.md)

### Testing Load Balancer

To test if the load balancer is working correctly:

```bash
# Automated test script
./test-load.sh

# Manual test - check which instance handles the request
curl -I http://localhost/api/users

# Check distribution (should show different instances)
for i in {1..10}; do
  curl -I http://localhost/api/users 2>&1 | grep "X-App-Instance"
done

# Load test with Apache Bench (if installed)
ab -n 1000 -c 50 http://localhost/api/users
```

The app now includes a custom header `X-App-Instance` in each response to identify which instance handled the request.

For detailed testing guide in Bengali, see [docs/TEST_LOAD_BALANCER_BN.md](docs/TEST_LOAD_BALANCER_BN.md)

### Viewing Request Logs

The app now logs each request showing which instance handled it:

```bash
# View logs for a specific app instance
docker logs nodejs-crud-app-1 -f
docker logs nodejs-crud-app-2 -f
docker logs nodejs-crud-app-3 -f

# View all logs
docker-compose logs -f
```

Each request shows:

- When the request was received
- Which app instance received it
- HTTP method and path
- Status code
- Response time
- Which app instance handled it

For detailed log guide in Bengali, see [docs/LOG_GUIDE_BN.md](docs/LOG_GUIDE_BN.md)

## Deployment

### Free Deployment Options

You can deploy this project for free on:

- **Render** (Recommended) - Easy setup, free tier with Docker support
- **Railway** - $5 credit, good performance
- **Fly.io** - Global CDN, 3 free VMs

### Quick Deploy to Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com)
3. Create a new Web Service
4. Connect your GitHub repository
5. Select Docker as runtime
6. Deploy

**Note:** Free tiers have limitations (512MB RAM, sleep mode). For production, consider paid plans.

For detailed deployment guide in Bengali, see [docs/DEPLOYMENT_BN.md](docs/DEPLOYMENT_BN.md)

### Demo Dashboard

The project includes a demo dashboard to visualize load balancing:

```bash
# Start development mode
docker-compose -f docker-compose.dev.yml up -d

# Open in browser
http://localhost
```

The dashboard shows:

- Real-time request statistics
- Instance distribution
- Response times
- Request logs

For detailed demo guide in Bengali, see [docs/DEMO_GUIDE_BN.md](docs/DEMO_GUIDE_BN.md)

## API Endpoints

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/:id/products` - Get user with their products
- `POST /api/users` - Create a new user
  - Body: `{ "email": "string", "name": "string" }`
- `PUT /api/users/:id` - Update a user
  - Body: `{ "email": "string", "name": "string" }`
- `DELETE /api/users/:id` - Delete a user

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/:id/user` - Get product with user
- `GET /api/products/user/:userId` - Get all products for a user
- `POST /api/products` - Create a new product
  - Body: `{ "name": "string", "price": number, "userId": number }`
- `PUT /api/products/:id` - Update a product
  - Body: `{ "name": "string", "price": number, "userId": number }`
- `DELETE /api/products/:id` - Delete a product

## Database Schema

### User

- id (auto-increment)
- email (unique)
- name
- createdAt
- updatedAt

### Product

- id (auto-increment)
- name
- price
- userId (foreign key to User)
- createdAt
- updatedAt

## Seeding Database

To populate the database with fake data for testing:

```bash
npm run seed
```

This will:

- Clear existing data
- Create 10 fake users with random names and emails
- Create 3-5 fake products for each user
- Display progress with emoji indicators

You can also run the seed directly:

```bash
npx tsx prisma/seed.ts
```
# load-balacer-using-docker
