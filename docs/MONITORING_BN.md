# মনিটরিং গাইড (বাংলা)

এই গাইডে রিকোয়েস্ট ফ্লো এবং মনিটরিং সম্পর্কে বুঝানো হয়েছে।

---

## রিকোয়েস্ট ফ্লো

### আপনার সেটআপে ফ্লো:

```
Client (wrk/curl)
    ↓
Nginx Load Balancer (Port 80)
    ↓
[least_conn algorithm]
    ↓
┌───────────┬───────────┬───────────┐
│ App 1     │ App 2     │ App 3     │
│ (3000)    │ (3000)    │ (3000)    │
└───────────┴───────────┴───────────┘
    ↓           ↓           ↓
Repository → Prisma → SQLite
    ↓
Response (with X-App-Instance header)
```

---

## বিল্ট-ইন মনিটরিং

### ১. মনিটরিং এন্ডপয়েন্ট:

```bash
curl http://localhost/api/monitoring
```

**আউটপুট:**
```json
{
  "requestCounts": {
    "total": 1500,
    "users": 750,
    "products": 750,
    "errors": 0
  },
  "responseTime": {
    "avg": 45.5,
    "max": 234,
    "min": 12,
    "count": 1500
  },
  "instanceDistribution": {
    "nodejs-crud-app-1": 500,
    "nodejs-crud-app-2": 500,
    "nodejs-crud-app-3": 500
  }
}
```

---

### ২. মনিটরিং লগ:

প্রতিটি রিকোয়েস্টে লগ আসবে:

```
[MONITOR] GET /api/users - Instance: nodejs-crud-app-1
[MONITOR] GET /api/users - 200 - 45ms - Instance: nodejs-crud-app-1
```

---

## মনিটরিং ডেটা ব্যাখ্যা

### requestCounts:
- `total`: মোট রিকোয়েস্ট
- `users`: Users API রিকোয়েস্ট
- `products`: Products API রিকোয়েস্ট
- `errors`: এরর রিকোয়েস্ট (4xx, 5xx)

### responseTime:
- `avg`: গড় রেসপন্স টাইম (ms)
- `max`: সর্বোচ্চ রেসপন্স টাইম (ms)
- `min`: সর্বনিম্ন রেসপন্স টাইম (ms)
- `count`: মোট রেসপন্স টাইম সংখ্যা

### instanceDistribution:
- কোন ইনস্ট্যান্স কতগুলো রিকোয়েস্ট হ্যান্ডেল করেছে

---

## কিভাবে মনিটর করবেন

### ১. মনিটরিং এন্ডপয়েন্ট চেক:

```bash
curl http://localhost/api/monitoring | jq
```

### ২. লাইভ মনিটরিং:

```bash
# প্রতি ৫ সেকেন্ডে চেক
watch -n 5 'curl -s http://localhost/api/monitoring | jq'
```

### ৩. wrk টেস্ট চলাকে মনিটর করুন:

```bash
# টার্মিনাল ১: wrk টেস্ট
wrk -t4 -c100 -d30s http://localhost/api/users

# টার্মিনাল ২: মনিটরিং
watch -n 2 'curl -s http://localhost/api/monitoring | jq'
```

---

## অ্যাডভান্সড মনিটরিং টুলস

### ১. Prometheus + Grafana

**সেটআপ:**

docker-compose.yml এ যোগ করুন:

```yaml
prometheus:
  image: prom/prometheus
  ports:
    - "9090:9090"
  volumes:
    - ./prometheus.yml:/etc/prometheus/prometheus.yml

grafana:
  image: grafana/grafana
  ports:
    - "3001:3000"
  environment:
    - GF_SECURITY_ADMIN_PASSWORD=admin
```

**ব্যবহার:**
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

---

### ২. Docker Stats

```bash
# রিয়েল-টাইম রিসোর্স মনিটরিং
docker stats

# স্ট্যাটিক
docker stats --no-stream
```

---

### ৩. Nginx লগ

```bash
# Nginx লগ
docker logs nginx-loadbalancer -f
```

---

## রিয়েল-টাইম মনিটরিং স্ক্রিপ্ট

```bash
#!/bin/bash

echo "📊 Real-time Monitoring"
echo "======================"
echo ""

while true; do
  clear
  echo "📊 Monitoring Stats"
  echo "=================="
  echo ""
  curl -s http://localhost/api/monitoring | jq
  echo ""
  echo "💻 Docker Stats"
  echo "==============="
  docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
  echo ""
  sleep 5
done
```

---

## অ্যালার্ট সেটআপ

### সহজ অ্যালার্ট স্ক্রিপ্ট:

```bash
#!/bin/bash

# মনিটরিং চেক করুন
response=$(curl -s http://localhost/api/monitoring)
error_count=$(echo $response | jq '.requestCounts.errors')
avg_response=$(echo $response | jq '.responseTime.avg')

# অ্যালার্ট
if [ $error_count -gt 10 ]; then
  echo "⚠️  HIGH ERROR COUNT: $error_count"
fi

if [ $avg_response -gt 500 ]; then
  echo "⚠️  HIGH RESPONSE TIME: ${avg_response}ms"
fi
```

---

## সারসংক্ষেপ

| টুল | কী মনিটর করে | জটিলতা |
|-----|----------------|---------|
| **বিল্ট-ইন /api/monitoring** | রিকোয়েস্ট, রেসপন্স টাইম, ইনস্ট্যান্স | কম |
| **Docker Stats** | CPU, Memory, Network | কম |
| **Prometheus + Grafana** | সব মেট্রিক্স, গ্রাফ | মাঝারি |
| **Elasticsearch + Kibana** | লগ, সার্চ | মাঝারি |

**সুপারিশ:** শুরুতে বিল্ট-ইন মনিটরিং ব্যবহার করুন, তারপর প্রয়োজনে Prometheus + Grafana যোগ করুন।

---

## এখন ব্যবহার করুন:

```bash
# মনিটরিং চেক করুন
curl http://localhost/api/monitoring

# wrk টেস্ট চালান
wrk -t4 -c100 -d30s http://localhost/api/users

# আবার মনিটরিং চেক করুন
curl http://localhost/api/monitoring
```

এখন আপনি রিয়েল-টাইমে রিকোয়েস্ট ফ্লো মনিটর করতে পারবেন! 🚀
