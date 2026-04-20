# Load Balancer গাইড (বাংলা)

এই গাইডে Docker দিয়ে Load Balancer সেটআপ সম্পর্কে বুঝানো হয়েছে।

---

## Load Balancer কী?

Load Balancer হলো একটি সিস্টেম যা আসা রিকোয়েস্টগুলোকে একাধিক সার্ভারের মধ্যে ভাগ করে দেয়।

### উদাহরণ:

**Load Balancer ছাড়া:**
```
ক্লায়েন্ট → সার্ভার (একটি সার্ভারে সব রিকোয়েস্ট)
```

**Load Balancer সহ:**
```
ক্লায়েন্ট → Load Balancer → সার্ভার ১
                        → সার্ভার ২
                        → সার্ভার ৩
```

---

## কেন Load Balancer দরকার?

### ১. **উচ্চ পারফরম্যান্স**
- একাধিক সার্ভার একসাথে কাজ করে
- রিকোয়েস্ট দ্রুত প্রসেস হয়

### ২. **স্কেলেবিলিটি**
- ট্রাফিক বাড়লে আরও সার্ভার যোগ করা যায়
- লোড কমানোর জন্য সার্ভার কমানো যায়

### ৩. **হাই অ্যাভেইলেবিলিটি**
- এক সার্ভার ডাউন হলে অন্যরা কাজ চালিয়ে যায়
- সার্ভিস বন্ধ হয় না

### ৪. **লোড ডিস্ট্রিবিউশন**
- রিকোয়েস্ট সমানভাবে বণ্টন হয়
- কোনো সার্ভার ওভারলোড হয় না

---

## আমাদের সেটআপ

### আর্কিটেকচার:

```
                    ┌─────────────┐
                    │   Nginx     │
                    │ Load Balancer│
                    │   (Port 80)  │
                    └──────┬──────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
      ┌─────▼─────┐  ┌────▼────┐  ┌────▼────┐
      │  App 1    │  │  App 2  │  │  App 3  │
      │ (Port 3000)│  │(Port 3000)│  │(Port 3000)│
      └───────────┘  └─────────┘  └─────────┘
            │              │              │
            └──────────────┼──────────────┘
                           │
                    ┌──────▼──────┐
                    │ Shared      │
                    │ Database    │
                    │ (Volume)    │
                    └─────────────┘
```

---

## ফাইলসমূহ

### ১. nginx.conf

Nginx কনফিগারেশন ফাইল:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream nodejs_backend {
        # Load balancing algorithm
        least_conn;

        # Multiple instances
        server app1:3000;
        server app2:3000;
        server app3:3000;
    }

    server {
        listen 80;

        location / {
            proxy_pass http://nodejs_backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}
```

**ব্যাখ্যা:**

- **upstream nodejs_backend:** ব্যাকএন্ড সার্ভারগুলোর গ্রুপ
- **least_conn:** কম কানেকশন আছে এমন সার্ভারে রিকোয়েস্ট পাঠাবে
- **server app1:3000:** প্রতিটি অ্যাপ ইনস্ট্যান্স
- **proxy_pass:** রিকোয়েস্ট ব্যাকএন্ডে ফরোয়ার্ড করে

### ২. docker-compose.yml

তিনটি অ্যাপ ইনস্ট্যান্স এবং একটি Nginx:

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - app1
      - app2
      - app3

  app1:
    build: .
    # ... configuration

  app2:
    build: .
    # ... configuration

  app3:
    build: .
    # ... configuration
```

---

## Load Balancing Algorithms

### ১. **Round Robin (ডিফল্ট)**
```nginx
upstream backend {
    server app1:3000;
    server app2:3000;
    server app3:3000;
}
```
- রিকোয়েস্ট সমানভাবে ভাগ করে
- ১→২→৩→১→২→৩...

### ২. **Least Connections**
```nginx
upstream backend {
    least_conn;
    server app1:3000;
    server app2:3000;
    server app3:3000;
}
```
- কম কানেকশন আছে এমন সার্ভারে পাঠায়
- ব্যস্ত সার্ভার এড়ায়

### ৩. **IP Hash**
```nginx
upstream backend {
    ip_hash;
    server app1:3000;
    server app2:3000;
    server app3:3000;
}
```
- একই IP থেকে আসা রিকোয়েস্ট একই সার্ভারে যায়
- সেশন পার্সিস্টেন্সের জন্য

---

## কিভাবে চালাবেন

### ১. বর্তমান কন্টেইনার স্টপ করুন:

```bash
docker-compose down
```

### ২. নতুন কনফিগারেশন দিয়ে চালান:

```bash
docker-compose up -d --build
```

### ৩. সব কন্টেইনার চেক করুন:

```bash
docker ps
```

আপনি দেখবেন:
- `nginx-loadbalancer` (Port 80)
- `nodejs-crud-app-1`
- `nodejs-crud-app-2`
- `nodejs-crud-app-3`

### ৪. অ্যাক্সেস করুন:

```bash
curl http://localhost
```

অথবা ব্রাউজারে: `http://localhost`

---

## টেস্টিং

### ১. লোড ব্যালেন্সিং টেস্ট:

```bash
# একাধিক রিকোয়েস্ট পাঠান
for i in {1..10}; do
  curl http://localhost/api/users
  echo ""
done
```

### ২. কন্টেইনার লগ দেখুন:

```bash
# Nginx লগ
docker logs nginx-loadbalancer

# App 1 লগ
docker logs nodejs-crud-app-1

# App 2 লগ
docker logs nodejs-crud-app-2

# App 3 লগ
docker logs nodejs-crud-app-3
```

### ৩. একটি অ্যাপ স্টপ করে দেখুন:

```bash
docker stop nodejs-crud-app-2
curl http://localhost
```

এখনও কাজ করবে, কারণ অন্য দুটি অ্যাপ চলছে!

---

## স্কেলিং

### আরও ইনস্ট্যান্স যোগ করতে:

docker-compose.yml এ যোগ করুন:

```yaml
app4:
  build: .
  container_name: nodejs-crud-app-4
  # ... same configuration
```

nginx.conf এ যোগ করুন:

```nginx
upstream nodejs_backend {
    least_conn;
    server app1:3000;
    server app2:3000;
    server app3:3000;
    server app4:3000;  # New instance
}
```

তারপর:

```bash
docker-compose up -d --build
```

---

## মনিটরিং

### সব কন্টেইনারের স্ট্যাটাস:

```bash
docker ps
```

### রিসোর্স ব্যবহার:

```bash
docker stats
```

### নেটওয়ার্ক ট্রাফিক:

```bash
docker network inspect node-js-loadbalance_default
```

---

## উন্নত কনফিগারেশন

### ১. হেলথ চেক সহ:

nginx.conf এ:

```nginx
upstream nodejs_backend {
    least_conn;
    server app1:3000 max_fails=3 fail_timeout=30s;
    server app2:3000 max_fails=3 fail_timeout=30s;
    server app3:3000 max_fails=3 fail_timeout=30s;
}
```

- **max_fails:** ৩ বার ফেইল করলে সার্ভার মার্ক করা হবে
- **fail_timeout:** ৩০ সেকেন্ড পর আবার চেক করবে

### ২. ওয়েটেড লোড ব্যালেন্সিং:

```nginx
upstream nodejs_backend {
    server app1:3000 weight=3;  # বেশি রিকোয়েস্ট
    server app2:3000 weight=2;
    server app3:3000 weight=1;  # কম রিকোয়েস্ট
}
```

---

## সমস্যা সমাধান

### সমস্যা: কন্টেইনার একে অপরকে খুঁজে পাচ্ছে না

**সমাধান:** Docker network চেক করুন

```bash
docker network ls
docker network inspect node-js-loadbalance_default
```

### সমস্যা: ডাটাবেস লক

**সমাধান:** SQLite একাধিক ইনস্ট্যান্সে লক হতে পারে। PostgreSQL ব্যবহার করুন।

### সমস্যা: পোর্ট কনফ্লিক্ট

**সমাধান:** অন্য পোর্ট ব্যবহার করুন

```yaml
ports:
  - "8080:80"  # পরিবর্তন করুন
```

---

## প্রোডাকশন টিপস

### ১. SSL সেটআপ

nginx.conf এ SSL কনফিগারেশন যোগ করুন

### ২. রেট লিমিটিং

```nginx
limit_req_zone $binary_remote_addr zone=one:10m rate=10r/s;
```

### ৩. ক্যাশিং

```nginx
proxy_cache_path /path/to/cache levels=1:2 keys_zone=my_cache:10m;
```

### ৪. লগ অ্যানালিটিক্স

```nginx
access_log /var/log/nginx/access.log;
error_log /var/log/nginx/error.log;
```

---

## সারসংক্ষেপ

**আপনার সেটআপে:**
- ১টি Nginx Load Balancer
- ৩টি Node.js App Instance
- ১টি Shared Database (Volume)
- Port 80 এ অ্যাক্সেস

**সুবিধাসমূহ:**
- ✅ উচ্চ পারফরম্যান্স
- ✅ হাই অ্যাভেইলেবিলিটি
- ✅ সহজ স্কেলিং
- ✅ লোড ডিস্ট্রিবিউশন

**চালানোর কমান্ড:**
```bash
docker-compose up -d --build
```

এখন আপনার অ্যাপ Load Balanced! 🚀
