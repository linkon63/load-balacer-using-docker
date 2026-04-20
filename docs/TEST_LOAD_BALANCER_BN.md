# Load Balancer টেস্টিং গাইড (বাংলা)

এই গাইডে Load Balancer কাজ করছে কিনা কিভাবে বুঝবেন এবং লোড বাড়িয়ে টেস্ট করবেন তা বুঝানো হয়েছে।

---

## প্রথমে সেটআপ করুন

### ১. অ্যাপ আপডেট করুন

আমি `src/app.ts` এ একটি মিডলওয়্যার যোগ করেছি যা প্রতিটি রেসপন্সে `X-App-Instance` হেডার যোগ করে। এটি দিয়ে বুঝবেন কোন ইনস্ট্যান্স রিকোয়েস্ট হ্যান্ডেল করেছে।

```typescript
// Add middleware to identify which instance handled the request
app.use((req, res, next) => {
  const hostname = require('os').hostname();
  res.setHeader('X-App-Instance', hostname);
  next();
});
```

### ২. কন্টেইনার রিবিল্ড করুন

```bash
# বর্তমান কন্টেইনার স্টপ করুন
docker-compose down

# আবার বিল্ড করুন
docker-compose up -d --build
```

### ৩. চেক করুন সব কন্টেইনার চলছে

```bash
docker ps
```

আপনি দেখবেন:
- `nginx-loadbalancer`
- `nodejs-crud-app-1`
- `nodejs-crud-app-2`
- `nodejs-crud-app-3`

---

## Load Balancer টেস্টিং পদ্ধতি

### পদ্ধতি ১: অটোমেটেড টেস্ট স্ক্রিপ্ট (সহজ)

আমি `test-load.sh` স্ক্রিপ্ট তৈরি করেছি:

```bash
./test-load.sh
```

এটি স্বয়ংক্রিয়ভাবে:
- বেসিক কানেক্টিভিটি টেস্ট করবে
- ২০টি রিকোয়েস্ট পাঠিয়ে ডিস্ট্রিবিউশন দেখাবে
- কন্টেইনার লগ দেখাবে
- সিমুলটেনিয়াস রিকোয়েস্ট টেস্ট করবে
- লোড টেস্ট করবে

---

### পদ্ধতি ২: ম্যানুয়াল টেস্ট

#### টেস্ট ১: বেসিক কানেক্টিভিটি

```bash
curl http://localhost/api/users
```

যদি ডাটা আসে, তাহলে Load Balancer কাজ করছে।

---

#### টেস্ট ২: কোন ইনস্ট্যান্স হ্যান্ডেল করছে দেখুন

```bash
curl -I http://localhost/api/users
```

আউটপুটে দেখুন:
```
HTTP/1.1 200 OK
X-App-Instance: nodejs-crud-app-1
...
```

একাধিকবার চালালে ভিন্ন ইনস্ট্যান্স দেখবেন।

---

#### টেস্ট ৩: রিকোয়েস্ট ডিস্ট্রিবিউশন চেক

```bash
for i in {1..10}; do
  echo "Request $i:"
  curl -I http://localhost/api/users 2>&1 | grep "X-App-Instance"
done
```

**আশা করা আউটপুট:**
```
Request 1: X-App-Instance: nodejs-crud-app-1
Request 2: X-App-Instance: nodejs-crud-app-2
Request 3: X-App-Instance: nodejs-crud-app-3
Request 4: X-App-Instance: nodejs-crud-app-1
...
```

তিনটি ইনস্ট্যান্সে রিকোয়েস্ট সমানভাবে ভাগ হবে।

---

#### টেস্ট ৪: কন্টেইনার লগ চেক

```bash
# Nginx লগ
docker logs nginx-loadbalancer -f

# App 1 লগ
docker logs nodejs-crud-app-1 -f

# App 2 লগ
docker logs nodejs-crud-app-2 -f

# App 3 লগ
docker logs nodejs-crud-app-3 -f
```

রিকোয়েস্ট পাঠালে প্রতিটি অ্যাপের লগে রিকোয়েস্ট দেখতে পাবেন।

---

## লোড বাড়িয়ে টেস্ট করা

### পদ্ধতি ১: Apache Bench (প্রফেশনাল)

#### ইনস্টল করুন:

**macOS:**
```bash
brew install apache2
```

**Ubuntu/Debian:**
```bash
sudo apt-get install apache2-utils
```

#### টেস্ট চালান:

```bash
# ১০০০ রিকোয়েস্ট, ১০ কনকারেন্ট
ab -n 1000 -c 10 http://localhost/api/users

# ১০০০০ রিকোয়েস্ট, ৫০ কনকারেন্ট
ab -n 10000 -c 50 http://localhost/api/users

# ৩০ সেকেন্ড ধরে লোড টেস্ট
ab -t 30 -c 20 http://localhost/api/users
```

**আউটপুট ব্যাখ্যা:**
- `Requests per second`: প্রতি সেকেন্ডে কত রিকোয়েস্ট হ্যান্ডেল হয়েছে
- `Time per request`: প্রতি রিকোয়েস্টে কত সময় লেগেছে
- `Failed requests`: কতগুলো রিকোয়েস্ট ফেইল হয়েছে

---

### পদ্ধতি ২: wrk (আরও উন্নত)

#### ইনস্টল করুন:

**macOS:**
```bash
brew install wrk
```

**Ubuntu/Debian:**
```bash
sudo apt-get install wrk
```

#### টেস্ট চালান:

```bash
# ১২ থ্রেড, ৪০০ কানেকশন, ৩০ সেকেন্ড
wrk -t12 -c400 -d30s http://localhost/api/users

# ৪ থ্রেড, ১০০ কানেকশন, ১০ সেকেন্ড
wrk -t4 -c100 -d10s http://localhost/api/users
```

---

### পদ্ধতি ৩: hey (সহজ এবং আধুনিক)

#### ইনস্টল করুন:

```bash
go install github.com/rakyll/hey@latest
```

#### টেস্ট চালান:

```bash
# ১০০ রিকোয়েস্ট, ১০ কনকারেন্ট
hey -n 100 -c 10 http://localhost/api/users

# ৫০০০ রিকোয়েস্ট, ৫০ কনকারেন্ট
hey -n 5000 -c 50 http://localhost/api/users
```

---

### পদ্ধতি ৪: curl লুপ (সহজ)

```bash
# ১০০ সিকোয়েনশিয়াল রিকোয়েস্ট
for i in {1..100}; do
  curl -s http://localhost/api/users > /dev/null
done

# টাইম সহ
time for i in {1..1000}; do
  curl -s http://localhost/api/users > /dev/null
done

# ব্যাকগ্রাউন্ডে (সিমুলটেনিয়াস)
for i in {1..50}; do
  curl -s http://localhost/api/users > /dev/null &
done
wait
```

---

## ফেইলওভার টেস্ট

### টেস্ট: একটি অ্যাপ স্টপ করুন

```bash
# App 2 স্টপ করুন
docker stop nodejs-crud-app-2

# টেস্ট করুন
for i in {1..10}; do
  curl -I http://localhost/api/users 2>&1 | grep "X-App-Instance"
done
```

**ফলাফল:** শুধু App 1 এবং App 3 দেখবেন, App 2 দেখবেন না।

```bash
# App 2 আবার চালু করুন
docker start nodejs-crud-app-2
```

---

## মনিটরিং টুলস

### ১. Docker Stats

```bash
docker stats
```

এটি দেখাবে:
- CPU ব্যবহার
- Memory ব্যবহার
- Network I/O
- Block I/O

### ২. রিয়েল-টাইম লগ

```bash
# সব কন্টেইনারের লগ একসাথে
docker-compose logs -f

# নির্দিষ্ট সার্ভিসের লগ
docker-compose logs -f nginx
docker-compose logs -f app1
```

### ৩. ctop (উন্নত মনিটরিং)

#### ইনস্টল:

```bash
brew install ctop
```

#### ব্যবহার:

```bash
ctop
```

---

## পারফরম্যান্স মেট্রিক্স

### ভালো পারফরম্যান্সের লক্ষণ:

✅ **Requests per second:** ১০০+ (সাধারণ CRUD)
✅ **Response time:** < ১০০ms (average)
✅ **Failed requests:** ০%
✅ **CPU usage:** < ৭০% (per instance)
✅ **Memory usage:** Stable

### সমস্যার লক্ষণ:

❌ **Requests per second:** < ৫০
❌ **Response time:** > ৫০০ms
❌ **Failed requests:** > ৫%
❌ **CPU usage:** > ৯০%
❌ **Memory usage:** Increasing continuously

---

## লোড বাড়ানোর ধাপ

### ধাপ ১: বেসলাইন মাপুন

```bash
ab -n 100 -c 1 http://localhost/api/users
```

বেসলাইন পারফরম্যান্স নোট করুন।

### ধাপ ২: ধীরে ধীরে লোড বাড়ান

```bash
# ১০ কনকারেন্ট
ab -n 1000 -c 10 http://localhost/api/users

# ২০ কনকারেন্ট
ab -n 1000 -c 20 http://localhost/api/users

# ৫০ কনকারেন্ট
ab -n 1000 -c 50 http://localhost/api/users

# ১০০ কনকারেন্ট
ab -n 1000 -c 100 http://localhost/api/users
```

### ধাপ ৩: সীমা খুঁজুন

কত কনকারেন্ট পর্যন্ত ভালো পারফরম্যান্স পাচ্ছেন।

### ধাপ ৪: স্কেলিং

যদি লোড বেশি হয়:
- আরও অ্যাপ ইনস্ট্যান্স যোগ করুন
- আরও Nginx যোগ করুন
- Server upgrade করুন

---

## সাধারণ সমস্যা সমাধান

### সমস্যা: সব রিকোয়েস্ট এক ইনস্ট্যান্সে যাচ্ছে

**সমাধান:**
- Nginx কনফিগ চেক করুন
- `least_conn` অ্যালগরিদম ব্যবহার করুন

### সমস্যা: অনেক রিকোয়েস্ট ফেইল হচ্ছে

**সমাধান:**
- কন্টেইনার লগ চেক করুন
- Memory/CPU লিমিট চেক করুন
- আরও ইনস্ট্যান্স যোগ করুন

### সমস্যা: রেসপন্স স্লো

**সমাধান:**
- Database query optimize করুন
- Caching যোগ করুন
- আরও ইনস্ট্যান্স যোগ করুন

---

## দ্রুত টেস্ট কমান্ড

```bash
# অটোমেটেড টেস্ট
./test-load.sh

# দ্রুত ডিস্ট্রিবিউশন চেক
for i in {1..20}; do
  curl -I http://localhost/api/users 2>&1 | grep "X-App-Instance"
done

# লোড টেস্ট
ab -n 1000 -c 50 http://localhost/api/users

# রিয়েল-টাইম মনিটরিং
docker stats

# লগ মনিটরিং
docker-compose logs -f
```

---

## সারসংক্ষেপ

**Load Balancer কাজ করছে কিনা বুঝতে:**
1. `X-App-Instance` হেডার চেক করুন
2. কন্টেইনার লগ দেখুন
3. একাধিক রিকোয়েস্ট পাঠিয়ে দেখুন

**লোড বাড়িয়ে টেস্ট করতে:**
1. Apache Bench ব্যবহার করুন
2. wrk ব্যবহার করুন
3. hey ব্যবহার করুন

**মনিটর করতে:**
1. `docker stats`
2. `docker-compose logs -f`
3. `ctop`

এখন আপনি সহজেই Load Balancer টেস্ট করতে পারবেন! 🚀
