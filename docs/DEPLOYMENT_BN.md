# ডিপ্লয়মেন্ট গাইড (বাংলা)

এই গাইডে ফ্রি প্ল্যাটফর্মে কিভাবে ডিপ্লয় করবেন তা বুঝানো হয়েছে।

---

## ফ্রি ডিপ্লয়মেন্ট অপশন

### ১. Render (সবচেয়ে সহজ)

**ফিচার:**
- ✅ Docker সাপোর্ট
- ✅ ফ্রি টিয়ার আছে
- ✅ SSL ফ্রি
- ✅ সহজ সেটআপ

**সীমা:**
- ৫১২ MB RAM
- ৭৫০ ঘন্টা/মাস
- স্লিপ মোডে যায় (১৫ মিনিট ইনঅ্যাক্টিভ পর)

---

### ২. Railway (ভালো অপশন)

**ফিচার:**
- ✅ Docker সাপোর্ট
- ✅ ফ্রি টিয়ার ($5 credit)
- ✅ সহজ সেটআপ
- ✅ অটো ডিপ্লয়

**সীমা:**
- $5 credit (প্রতি মাস)
- তারপর $5/মাস

---

### ৩. Fly.io (ভালো পারফরম্যান্স)

**ফিচার:**
- ✅ Docker সাপোর্ট
- ✅ ফ্রি টিয়ার
- ✅ গ্লোবাল CDN
- ✅ ফাস্ট

**সীমা:**
- ৩টি VM ফ্রি
- ২৫৬ MB RAM প্রতিটি
- ৩ GB bandwidth

---

## Render এ ডিপ্লয় (সবচেয়ে সহজ)

### ধাপ ১: Render এ সাইন আপ করুন

যান: https://render.com

---

### ধাপ ২: GitHub এ পুশ করুন

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/node-js-loadbalance.git
git push -u origin main
```

---

### ধাপ ৩: Render এ নতুন Web Service তৈরি করুন

১. Dashboard এ "New +" ক্লিক করুন
২. "Web Service" সিলেক্ট করুন
৩. GitHub repository কানেক্ট করুন
৪. Repository সিলেক্ট করুন

---

### ধাপ ৪: কনফিগারেশন

**Runtime:** Docker

**Docker Context:** `/`

**Environment Variables:**
```
NODE_ENV=production
DATABASE_URL=file:./prisma/prod.db
```

---

### ধাপ ৫: ডিপ্লয় করুন

"Create Web Service" ক্লিক করুন

---

## Railway এ ডিপ্লয়

### ধাপ ১: Railway এ সাইন আপ করুন

যান: https://railway.app

---

### ধাপ ২: নতুন প্রোজেক্ট তৈরি করুন

১. "New Project" ক্লিক করুন
২. "Deploy from GitHub repo" সিলেক্ট করুন
৩. Repository সিলেক্ট করুন

---

### ধাপ ৩: কনফিগারেশন

Railway অটোমেটিক Dockerfile ডিটেক্ট করবে।

**Environment Variables:**
```
NODE_ENV=production
DATABASE_URL=file:./prisma/prod.db
```

---

### ধাপ ৪: ডিপ্লয় করুন

"Deploy" ক্লিক করুন

---

## Fly.io এ ডিপ্লয়

### ধাপ ১: Fly CLI ইনস্টল করুন

```bash
# Mac
brew install flyctl

# Linux
curl -L https://fly.io/install.sh | sh
```

---

### ধাপ ২: Fly এ সাইন আপ করুন

```bash
flyctl auth signup
```

---

### ধাপ ৩: অ্যাপ তৈরি করুন

```bash
flyctl launch
```

---

### ধাপ ৪: Dockerfile আপডেট করুন

Fly.io এর জন্য পোর্ট এক্সপোজ করুন:

```dockerfile
EXPOSE 3000
CMD ["npm", "start"]
```

---

### ধাপ ৫: ডিপ্লয় করুন

```bash
flyctl deploy
```

---

## সহজ উপায় (সিঙ্গেল ইনস্ট্যান্স)

ফ্রি টিয়ারে লোড ব্যালেন্সার চালানো কঠিন। সিঙ্গেল ইনস্ট্যান্স ডিপ্লয় করুন:

### Render এ সিঙ্গেল ইনস্ট্যান্স:

১. উপরের ধাপ অনুসরণ করুন
২. শুধু একটি কন্টেইনার চালাবে
৩. লোড ব্যালেন্সিং ছাড়াই কাজ করবে

---

## সমস্যা ও সমাধান

### সমস্যা: ফ্রি টিয়ারে লোড ব্যালেন্সার চালানো যায় না

**সমাধান:**
- সিঙ্গেল ইনস্ট্যান্স ডিপ্লয় করুন
- অথবা পেইড প্ল্যান নিন ($5-10/মাস)

---

### সমস্যা: স্লিপ মোড

**সমাধান:**
- Render এ স্লিপ মোড আছে
- Railway এ নেই (কিন্তু ক্রেডিট লাগে)
- পেইড প্ল্যান নিলে স্লিপ মোড যাবে না

---

### সমস্যা: Database

**সমাধান:**
- SQLite ফ্রি প্ল্যাটফর্মে ভালো কাজ করে না
- PostgreSQL ব্যবহার করুন
- Render এ PostgreSQL ফ্রি আছে

---

## সুপারিশ

### ডেমো জন্য:
- **Render** (সবচেয়ে সহজ, ফ্রি)

### প্রোডাকশন জন্য:
- **Railway** ($5/মাস, ভালো পারফরম্যান্স)
- **Fly.io** (গ্লোবাল CDN)

### লোড ব্যালেন্সার জন্য:
- পেইড প্ল্যান প্রয়োজন
- অথবা নিজের সার্ভার (VPS)

---

## দ্রুত ডিপ্লয় (Render)

```bash
# ১. GitHub এ পুশ করুন
git push origin main

# ২. Render এ যান
# https://render.com

# ৩. New Web Service তৈরি করুন
# GitHub repo কানেক্ট করুন
# Docker সিলেক্ট করুন
# Deploy করুন
```

---

## উপসংহার

| প্ল্যাটফর্ম | সহজতা | ফ্রি | লোড ব্যালেন্সার |
|-----------|--------|------|------------------|
| **Render** | ⭐⭐⭐⭐⭐ | ✅ | ❌ (ফ্রি) |
| **Railway** | ⭐⭐⭐⭐ | ✅ ($5) | ❌ (ফ্রি) |
| **Fly.io** | ⭐⭐⭐ | ✅ | ✅ (৩ VM) |

**সুপারিশ:** ডেমো জন্য Render, প্রোডাকশন জন্য Railway

---

## এখন ডিপ্লয় করুন!

১. GitHub এ পুশ করুন
২. Render এ গিয়ে Web Service তৈরি করুন
৩. Docker সিলেক্ট করুন
৪. Deploy করুন

সহজ! 🚀
