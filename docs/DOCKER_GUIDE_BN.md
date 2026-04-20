# Docker গাইড (বাংলা)

এই ডকুমেন্টে আমরা ধাপে ধাপে Dockerfile এবং docker-compose.yml এর প্রতিটি অংশ বুঝবো।

---

## Dockerfile ব্যাখ্যা

Dockerfile হলো একটি টেক্সট ফাইল যা Docker ইমেজ তৈরির নির্দেশাবলী ধারণ করে।

### পুরো Dockerfile কোড:

```dockerfile
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install pnpm
RUN npm install -g pnpm

# Install all dependencies (including dev for build)
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript
RUN pnpm build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile

# Copy built application
COPY --from=builder /app/dist ./dist

# Copy Prisma files (schema and migrations)
COPY --from=builder /app/prisma ./prisma

# Generate Prisma Client in production
RUN npx prisma generate

# Copy entrypoint script
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Create directory for database
RUN mkdir -p /app/prisma

# Expose port
EXPOSE 3000

# Set environment to production
ENV NODE_ENV=production

# Use entrypoint script
ENTRYPOINT ["docker-entrypoint.sh"]
```

### ধাপে ধাপে ব্যাখ্যা:

#### ১. Build Stage (নির্মাণ পর্যায়)

```dockerfile
FROM node:20-alpine AS builder
```
- **কি করে:** Node.js এর ২০ ভার্সনের Alpine Linux ইমেজ ব্যবহার করে একটি নির্মাণ পর্যায় তৈরি করে
- **কেন করে:** Alpine Linux খুব ছোট এবং হালকা, তাই ইমেজ সাইজ কম থাকে
- **AS builder:** এই পর্যায়ের নাম "builder" রাখা হলো পরে ব্যবহারের জন্য

```dockerfile
WORKDIR /app
```
- **কি করে:** ওয়ার্কিং ডিরেক্টরি `/app` সেট করে
- **কেন করে:** সব কমান্ড এই ডিরেক্টরিতে চলবে

```dockerfile
COPY package.json pnpm-lock.yaml* ./
```
- **কি করে:** package.json এবং pnpm-lock.yaml ফাইল কপি করে কন্টেইনারে
- **কেন করে:** প্রথমে শুধু এই ফাইলগুলো কপি করা হয় Docker এর ক্যাশিং সুবিধার জন্য
- **সুবিধা:** যদি শুধু dependencies পরিবর্তন হয়, তবে পুরো কোড আবার কপি করতে হয় না

```dockerfile
RUN npm install -g pnpm
```
- **কি করে:** pnpm প্যাকেজ ম্যানেজার গ্লোবালি ইনস্টল করে
- **কেন করে:** আমরা pnpm ব্যবহার করছি প্যাকেজ ম্যানেজমেন্টের জন্য

```dockerfile
RUN pnpm install --frozen-lockfile
```
- **কি করে:** সব dependencies ইনস্টল করে
- **--frozen-lockfile:** লকফাইল পরিবর্তন করতে দেয় না, নির্দিষ্ট ভার্সন ইনস্টল করে
- **কেন করে:** একই dependencies নিশ্চিত করতে

```dockerfile
COPY . .
```
- **কি করে:** বাকি সব সোর্স কোড কপি করে
- **কেন করে:** অ্যাপ্লিকেশন বিল্ড করতে সব কোড প্রয়োজন

```dockerfile
RUN npx prisma generate
```
- **কি করে:** Prisma Client জেনারেট করে
- **কেন করে:** ডাটাবেস কাজ করার জন্য Prisma Client প্রয়োজন

```dockerfile
RUN pnpm build
```
- **কি করে:** TypeScript কোডকে JavaScript এ কনভার্ট করে
- **কেন করে:** Node.js সরাসরি TypeScript চালাতে পারে না

#### ২. Production Stage (উৎপাদন পর্যায়)

```dockerfile
FROM node:20-alpine AS production
```
- **কি করে:** একটি নতুন পরিচ্ছন্ন পর্যায় শুরু করে
- **কেন করে:** শুধু প্রয়োজনীয় ফাইল থাকবে, ইমেজ ছোট হবে
- **সুবিধা:** Dev dependencies থাকবে না, নিরাপদ এবং ছোট ইমেজ

```dockerfile
WORKDIR /app
```
- **কি করে:** ওয়ার্কিং ডিরেক্টরি সেট করে

```dockerfile
RUN npm install -g pnpm
```
- **কি করে:** pnpm ইনস্টল করে

```dockerfile
COPY package.json pnpm-lock.yaml* ./
```
- **কি করে:** প্যাকেজ ফাইল কপি করে

```dockerfile
RUN pnpm install --prod --frozen-lockfile
```
- **কি করে:** শুধু production dependencies ইনস্টল করে
- **--prod:** Dev dependencies বাদ দেয় (যেমন: TypeScript, testing tools)
- **কেন করে:** ইমেজ সাইজ কমাতে এবং নিরাপত্তা বাড়াতে

```dockerfile
COPY --from=builder /app/dist ./dist
```
- **কি করে:** Builder পর্যায় থেকে বিল্ড করা ফাইল কপি করে
- **কেন করে:** শুধু বিল্ড করা JavaScript ফাইল প্রয়োজন, সোর্স কোড নয়

```dockerfile
COPY --from=builder /app/prisma ./prisma
```
- **কি করে:** Prisma schema এবং migrations কপি করে
- **কেন করে:** ডাটাবেস মাইগ্রেশনের জন্য প্রয়োজন

```dockerfile
RUN npx prisma generate
```
- **কি করে:** Production এ Prisma Client আবার জেনারেট করে
- **কেন করে:** Production dependencies এর সাথে মিলিয়ে জেনারেট করতে

```dockerfile
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh
```
- **কি করে:** এন্ট্রিপয়েন্ট স্ক্রিপ্ট কপি করে এবং এক্সিকিউটেবল করে
- **কেন করে:** কন্টেইনার শুরু হলে এই স্ক্রিপ্ট চলবে

```dockerfile
RUN mkdir -p /app/prisma
```
- **কি করে:** ডাটাবেস ফাইলের জন্য ডিরেক্টরি তৈরি করে
- **কেন করে:** SQLite ডাটাবেস ফাইল সংরক্ষণের জন্য

```dockerfile
EXPOSE 3000
```
- **কি করে:** 3000 পোর্ট খোলে বাইরের থেকে এক্সেস পাওয়ার জন্য
- **কেন করে:** অ্যাপ্লিকেশন 3000 পোর্টে চলে

```dockerfile
ENV NODE_ENV=production
```
- **কি করে:** Node.js এনভায়রনমেন্ট ভেরিয়েবল সেট করে
- **কেন করে:** প্রোডাকশন মোডে অপ্টিমাইজেশন সক্রিয় করতে

```dockerfile
ENTRYPOINT ["docker-entrypoint.sh"]
```
- **কি করে:** কন্টেইনার শুরু হলে এই স্ক্রিপ্ট প্রথমে চলবে
- **কেন করে:** মাইগ্রেশন চালানোর পর অ্যাপ চালু করতে

---

## docker-compose.yml ব্যাখ্যা

docker-compose.yml হলো একাধিক কন্টেইনার একসাথে ম্যানেজ করার কনফিগারেশন ফাইল।

### পুরো docker-compose.yml কোড:

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: nodejs-crud-app
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=file:./prisma/dev.db
    volumes:
      - prisma-data:/app/prisma
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000/"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

volumes:
  prisma-data:
    driver: local
```

### ধাপে ধাপে ব্যাখ্যা:

```yaml
version: '3.8'
```
- **কি করে:** Docker Compose ফাইল ভার্সন নির্দিষ্ট করে
- **কেন করে:** বিভিন্ন ভার্সনে বিভিন্ন ফিচার থাকে

```yaml
services:
```
- **কি করে:** সার্ভিসেস সেকশন শুরু করে
- **কেন করে:** এখানে সব কন্টেইনার ডিফাইন করা হয়

```yaml
app:
```
- **কি করে:** একটি সার্ভিসের নাম "app"
- **কেন করে:** এই নাম দিয়ে আমরা সার্ভিস চিহ্নিত করতে পারি

```yaml
build:
  context: .
  dockerfile: Dockerfile
```
- **context: .:** বিল্ড কন্টেক্সট বর্তমান ডিরেক্টরি
- **dockerfile: Dockerfile:** ব্যবহার করার Dockerfile এর নাম
- **কেন করে:** Docker কিভাবে ইমেজ বিল্ড করবে তা বলে দেয়

```yaml
container_name: nodejs-crud-app
```
- **কি করে:** কন্টেইনারের নাম সেট করে
- **কেন করে:** সহজে কন্টেইনার চিহ্নিত করতে

```yaml
ports:
  - "3000:3000"
```
- **কি করে:** পোর্ট ম্যাপিং করে
- **3000:3000:** হোস্টের 3000 পোর্ট কন্টেইনারের 3000 পোর্টে ম্যাপ করে
- **কেন করে:** বাইরে থেকে localhost:3000 এ এক্সেস পাওয়ার জন্য

```yaml
environment:
  - NODE_ENV=production
  - DATABASE_URL=file:./prisma/dev.db
```
- **NODE_ENV=production:** প্রোডাকশন মোড সেট করে
- **DATABASE_URL:** ডাটাবেস URL সেট করে
- **কেন করে:** এনভায়রনমেন্ট ভেরিয়েবল কন্টেইনারে পাঠাতে

```yaml
volumes:
  - prisma-data:/app/prisma
```
- **কি করে:** Docker volume মাউন্ট করে
- **prisma-data:** volume এর নাম
- **/app/prisma:** কন্টেইনারের যে ডিরেক্টরিতে মাউন্ট হবে
- **কেন করে:** কন্টেইনার ডিলিট করলেও ডাটা থাকবে (পারসিস্টেন্স)

```yaml
restart: unless-stopped
```
- **কি করে:** কন্টেইনার অটোমেটিক রিস্টার্ট করে
- **unless-stopped:** যতক্ষণ না ম্যানুয়ালি স্টপ করা হয়
- **কেন করে:** ক্র্যাশ হলে অটো রিকভারি

```yaml
healthcheck:
  test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000/"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```
- **test:** হেলথ চেক কমান্ড (অ্যাপ রান করছে কিনা চেক করে)
- **interval:** প্রতি 30 সেকেন্ডে চেক করবে
- **timeout:** 10 সেকেন্ডের মধ্যে রেসপন্স না পেলে ফেইল হবে
- **retries:** 3 বার চেক করবে ফেইল কনসিডার করার আগে
- **start_period:** শুরুর 40 সেকেন্ড হেলথ চেক বাধা দেবে না
- **কেন করে:** অ্যাপ সঠিকভাবে চলছে কিনা মনিটর করতে

```yaml
volumes:
  prisma-data:
    driver: local
```
- **কি করে:** একটি named volume ডিফাইন করে
- **driver: local:** লোকাল ড্রাইভার ব্যবহার করবে
- **কেন করে:** ডাটা পারসিস্ট করতে কন্টেইনারের বাইরে

---

## docker-entrypoint.sh ব্যাখ্যা

এন্ট্রিপয়েন্ট স্ক্রিপ্ট কন্টেইনার শুরু হলে প্রথমে চলে।

```bash
#!/bin/sh
set -e

echo "🚀 Starting application..."

# Run Prisma migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Start the application
echo "✅ Starting Node.js application..."
exec node dist/app.js
```

### ব্যাখ্যা:

```bash
#!/bin/sh
```
- **কি করে:** শেবাং শেল ব্যবহার করবে
- **কেন করে:** লাইটওয়েট শেল স্ক্রিপ্ট

```bash
set -e
```
- **কি করে:** কোনো কমান্ড ফেইল হলে স্ক্রিপ্ট বন্ধ হয়ে যাবে
- **কেন করে:** এরর হলে আর আগাবে না, নিরাপদ

```bash
echo "🚀 Starting application..."
```
- **কি করে:** লগ মেসেজ দেখায়
- **কেন করে:** বুঝতে সহজ কী হচ্ছে

```bash
npx prisma migrate deploy
```
- **কি করে:** পেন্ডিং মাইগ্রেশন চালায়
- **কেন করে:** ডাটাবেস স্কিমা আপডেট রাখতে

```bash
exec node dist/app.js
```
- **কি করে:** Node.js অ্যাপ্লিকেশন চালায়
- **exec:** এই প্রসেস কন্টেইনারের মেইন প্রসেস হবে
- **কেন করে:** সিগন্যাল সঠিকভাবে হ্যান্ডেল করতে

---

## সারসংক্ষেপ

### Dockerfile কেন ব্যবহার করি?

1. **Multi-stage build:** দুটি পর্যায়ে বিল্ড করে ইমেজ ছোট করে
2. **Alpine Linux:** ছোট এবং দ্রুত ইমেজ
3. **Separation:** বিল্ড টাইম এবং রানটাইম আলাদা
4. **Security:** শুধু production dependencies থাকে

### docker-compose.yml কেন ব্যবহার করি?

1. **Easy management:** এক কমান্ডে সব চালানো যায়
2. **Volume:** ডাটা পারসিস্ট করে
3. **Networking:** পোর্ট ম্যাপিং সহজ
4. **Health check:** অ্যাপ স্বাস্থ্য মনিটর করে
5. **Restart:** অটো রিকভারি

### কিভাবে ব্যবহার করবেন?

```bash
# বিল্ড এবং রান
docker-compose up -d

# লগ দেখুন
docker-compose logs -f

# স্টপ করুন
docker-compose down

# স্টপ এবং ডাটা ডিলিট
docker-compose down -v
```

এই সেটআপে আপনার অ্যাপ্লিকেশন Docker এ সহজে চলবে এবং ডাটাও সুরক্ষিত থাকবে!
