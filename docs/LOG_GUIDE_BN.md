# লগ দেখে বুঝুন কোন অ্যাপ রিকোয়েস্ট হ্যান্ডেল করছে

এই গাইডে প্রজেক্টের লগ দেখে কিভাবে বুঝবেন কোন অ্যাপ ইনস্ট্যান্স রিকোয়েস্ট হ্যান্ডেল করছে তা বুঝানো হয়েছে।

---

## লগ কি দেখায়

প্রতিটি রিকোয়েস্টের জন্য দুটি লগ দেখাবে:

### ১. রিকোয়েস্ট রিসিভ হলে:
```
[2026-04-17T12:30:15.123Z] GET /api/users - Received by nodejs-crud-app-1
```

### ২. রেসপন্স পাঠালে:
```
[2026-04-17T12:30:15.138Z] GET /api/users - 200 - 15ms - Handled by nodejs-crud-app-1
```

---

## লগের অংশ ব্যাখ্যা

| অংশ | উদাহরণ | অর্থ |
|------|---------|------|
| `[2026-04-17T12:30:15.123Z]` | টাইমস্ট্যাম্প | কখন রিকোয়েস্ট এসেছে |
| `GET` | HTTP মেথড | GET, POST, PUT, DELETE |
| `/api/users` | পাথ | কোন API কল হয়েছে |
| `Received by` | রিসিভ মেসেজ | রিকোয়েস্ট পেয়েছে |
| `nodejs-crud-app-1` | হোস্টনেম | কোন অ্যাপ রিকোয়েস্ট পেয়েছে |
| `200` | স্ট্যাটাস কোড | 200 = সফল |
| `15ms` | রেসপন্স টাইম | কত সময় লেগেছে |
| `Handled by` | হ্যান্ডেল মেসেজ | রিকোয়েস্ট সম্পন্ন |
| `nodejs-crud-app-1` | হোস্টনেম | কোন অ্যাপ হ্যান্ডেল করেছে |

---

## লগ দেখার কমান্ড

### ১. সব কন্টেইনারের লগ দেখুন

```bash
docker-compose logs -f
```

### ২. নির্দিষ্ট অ্যাপের লগ দেখুন

```bash
# App 1
docker logs nodejs-crud-app-1 -f

# App 2
docker logs nodejs-crud-app-2 -f

# App 3
docker logs nodejs-crud-app-3 -f
```

### ৩. শেষ কয়েক লাইন দেখুন

```bash
docker logs nodejs-crud-app-1 --tail 20
```

---

## ধাপে ধাপে লগ দেখুন

### ধাপ ১: কন্টেইনার রিবিল্ড করুন

```bash
docker-compose down
docker-compose up -d --build
```

### ধাপ ২: একটি টার্মিনালে লগ দেখুন

```bash
docker logs nodejs-crud-app-1 -f
```

### ধাপ ৩: অন্য টার্মিনালে রিকোয়েস্ট পাঠান

```bash
curl http://localhost/api/users
```

### ধাপ ৪: লগ দেখুন

**আউটপুট:**
```
[2026-04-17T12:30:15.123Z] GET /api/users - Received by nodejs-crud-app-1
[2026-04-17T12:30:15.138Z] GET /api/users - 200 - 15ms - Handled by nodejs-crud-app-1
```

**বুঝবেন:**
- রিকোয়েস্ট এসেছে ✅
- App 1 রিকোয়েস্ট পেয়েছে ✅
- App 1 রিকোয়েস্ট হ্যান্ডেল করেছে ✅
- ১৫ms এ রেসপন্স দিয়েছে ✅

---

## Load Balancing চেক করুন

### তিনটি টার্মিনাল খুলুন

**টার্মিনাল ১:** App 1 লগ
```bash
docker logs nodejs-crud-app-1 -f
```

**টার্মিনাল ২:** App 2 লগ
```bash
docker logs nodejs-crud-app-2 -f
```

**টার্মিনাল ৩:** App 3 লগ
```bash
docker logs nodejs-crud-app-3 -f
```

**টার্মিনাল ৪:** রিকোয়েস্ট পাঠান
```bash
for i in {1..10}; do
  curl http://localhost/api/users > /dev/null
  sleep 1
done
```

### আশা করা লগ

**টার্মিনাল ১ (App 1):**
```
[2026-04-17T12:30:15.123Z] GET /api/users - Received by nodejs-crud-app-1
[2026-04-17T12:30:15.138Z] GET /api/users - 200 - 15ms - Handled by nodejs-crud-app-1
[2026-04-17T12:30:16.234Z] GET /api/users - Received by nodejs-crud-app-1
[2026-04-17T12:30:16.250Z] GET /api/users - 200 - 16ms - Handled by nodejs-crud-app-1
```

**টার্মিনাল ২ (App 2):**
```
[2026-04-17T12:30:17.345Z] GET /api/users - Received by nodejs-crud-app-2
[2026-04-17T12:30:17.361Z] GET /api/users - 200 - 16ms - Handled by nodejs-crud-app-2
[2026-04-17T12:30:18.456Z] GET /api/users - Received by nodejs-crud-app-2
[2026-04-17T12:30:18.472Z] GET /api/users - 200 - 16ms - Handled by nodejs-crud-app-2
```

**টার্মিনাল ৩ (App 3):**
```
[2026-04-17T12:30:19.567Z] GET /api/users - Received by nodejs-crud-app-3
[2026-04-17T12:30:19.583Z] GET /api/users - 200 - 16ms - Handled by nodejs-crud-app-3
[2026-04-17T12:30:20.678Z] GET /api/users - Received by nodejs-crud-app-3
[2026-04-17T12:30:20.694Z] GET /api/users - 200 - 16ms - Handled by nodejs-crud-app-3
```

**বুঝবেন:**
- তিনটি অ্যাপেই রিকোয়েস্ট যাচ্ছে ✅
- Load Balancing কাজ করছে ✅
- সমানভাবে ভাগ হচ্ছে ✅

---

## বাস্তব উদাহরণ

### উদাহরণ ১: সফল রিকোয়েস্ট

**রিকোয়েস্ট:**
```bash
curl http://localhost/api/users
```

**লগ:**
```
[2026-04-17T12:30:15.123Z] GET /api/users - Received by nodejs-crud-app-1
[2026-04-17T12:30:15.138Z] GET /api/users - 200 - 15ms - Handled by nodejs-crud-app-1
```

**বুঝবেন:**
- রিকোয়েস্ট এসেছে: 12:30:15.123
- App 1 পেয়েছে
- 15ms এ সফলভাবে হ্যান্ডেল করেছে
- স্ট্যাটাস কোড: 200 (সফল)

---

### উদাহরণ ২: POST রিকোয়েস্ট

**রিকোয়েস্ট:**
```bash
curl -X POST http://localhost/api/users -H "Content-Type: application/json" -d '{"email":"test@test.com","name":"Test User"}'
```

**লগ:**
```
[2026-04-17T12:31:20.456Z] POST /api/users - Received by nodejs-crud-app-2
[2026-04-17T12:31:20.512Z] POST /api/users - 201 - 56ms - Handled by nodejs-crud-app-2
```

**বুঝবেন:**
- POST রিকোয়েস্ট
- App 2 হ্যান্ডেল করেছে
- 201 স্ট্যাটাস (Created)
- 56ms এ সম্পন্ন

---

### উদাহরণ ৩: এরর রিকোয়েস্ট

**রিকোয়েস্ট:**
```bash
curl http://localhost/api/users/999
```

**লগ:**
```
[2026-04-17T12:32:15.789Z] GET /api/users/999 - Received by nodejs-crud-app-3
[2026-04-17T12:32:15.801Z] GET /api/users/999 - 404 - 12ms - Handled by nodejs-crud-app-3
```

**বুঝবেন:**
- রিকোয়েস্ট এসেছে
- App 3 হ্যান্ডেল করেছে
- 404 স্ট্যাটাস (Not Found)
- ইউজার পাওয়া যায়নি

---

## স্ট্যাটাস কোড ব্যাখ্যা

| কোড | অর্থ | ভালো/খারাপ |
|------|------|-------------|
| `200` | OK | ✅ সফল |
| `201` | Created | ✅ সফল (তৈরি হয়েছে) |
| `400` | Bad Request | ❌ খারাপ (রিকোয়েস্ট ভুল) |
| `404` | Not Found | ❌ খারাপ (পাওয়া যায়নি) |
| `500` | Internal Server Error | ❌ খারাপ (সার্ভার এরর) |

---

## রেসপন্স টাইম ব্যাখ্যা

| টাইম | অর্থ | রেটিং |
|------|------|--------|
| `< 50ms` | খুব দ্রুত | ⭐⭐⭐⭐⭐ |
| `50-100ms` | দ্রুত | ⭐⭐⭐⭐ |
| `100-500ms` | গ্রহণযোগ্য | ⭐⭐⭐ |
| `> 500ms` | স্লো | ⭐⭐ |

---

## দ্রুত টেস্ট

### ১. একটি রিকোয়েস্ট টেস্ট

```bash
# টার্মিনাল ১
docker logs nodejs-crud-app-1 -f

# টার্মিনাল ২
curl http://localhost/api/users
```

### ২. একাধিক রিকোয়েস্ট টেস্ট

```bash
# টার্মিনাল ১
docker logs nodejs-crud-app-1 -f

# টার্মিনাল ২
for i in {1..5}; do
  curl http://localhost/api/users
  echo ""
done
```

### ৩. তিনটি অ্যাপের লগ একসাথে

```bash
# তিনটি টার্মিনালে
docker logs nodejs-crud-app-1 -f
docker logs nodejs-crud-app-2 -f
docker logs nodejs-crud-app-3 -f

# চতুর্থ টার্মিনালে
for i in {1..10}; do
  curl http://localhost/api/users > /dev/null
  sleep 1
done
```

---

## সারসংক্ষেপ

**লগ থেকে বুঝবেন:**

1. **কোন অ্যাপ রিকোয়েস্ট পেয়েছে** - `Received by nodejs-crud-app-X`
2. **কোন অ্যাপ হ্যান্ডেল করেছে** - `Handled by nodejs-crud-app-X`
3. **স্ট্যাটাস কোড** - `200` = সফল
4. **রেসপন্স টাইম** - `15ms` = দ্রুত
5. **Load Balancing কাজ করছে কিনা** - তিনটি অ্যাপেই লগ আসলে কাজ করছে

**ভালো Load Balancing এর লক্ষণ:**
- তিনটি অ্যাপেই লগ আসছে ✅
- সমানভাবে ভাগ হচ্ছে ✅
- সব 200 স্ট্যাটাস ✅
- রেসপন্স টাইম কম ✅

এখন লগ দেখেই বুঝতে পারবেন কোন অ্যাপ রিকোয়েস্ট হ্যান্ডেল করছে! 🚀
