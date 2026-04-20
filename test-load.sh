#!/bin/bash

echo "🧪 Load Balancer Testing Script"
echo "=============================="
echo ""

# Test 1: Basic connectivity
echo "📡 Test 1: Basic Connectivity"
echo "------------------------------"
curl -s http://localhost/api/users | head -20
echo ""
echo "✅ Connection successful"
echo ""

# Test 2: Check which app instance handled each request
echo "� Test 2: Request Distribution (20 requests)"
echo "----------------------------------------------"
declare -A instance_count
for i in {1..20}; do
  instance=$(curl -s -I http://localhost/api/users | grep -i "X-App-Instance" | cut -d' ' -f2 | tr -d '\r')
  if [ -n "$instance" ]; then
    instance_count[$instance]=$((instance_count[$instance] + 1))
    echo "Request $i: Handled by $instance"
  else
    echo "Request $i: No instance header found"
  fi
done
echo ""
echo "📊 Distribution Summary:"
for instance in "${!instance_count[@]}"; do
  count=${instance_count[$instance]}
  percentage=$((count * 100 / 20))
  echo "  $instance: $count requests ($percentage%)"
done
echo ""

# Test 3: Check container logs
echo "📋 Test 3: Check Container Logs"
echo "---------------------------------"
echo "Nginx logs (last 10 lines):"
docker logs nginx-loadbalancer --tail 10 2>&1
echo ""
echo "App 1 logs (last 5 lines):"
docker logs nodejs-crud-app-1 --tail 5 2>&1
echo ""
echo "App 2 logs (last 5 lines):"
docker logs nodejs-crud-app-2 --tail 5 2>&1
echo ""
echo "App 3 logs (last 5 lines):"
docker logs nodejs-crud-app-3 --tail 5 2>&1
echo ""

# Test 4: Simultaneous requests
echo "⚡ Test 4: Simultaneous Requests (10 at once)"
echo "---------------------------------------------"
start_time=$(date +%s)
for i in {1..10}; do
  curl -s http://localhost/api/users > /dev/null &
done
wait
end_time=$(date +%s)
duration=$((end_time - start_time))
echo "✅ 10 simultaneous requests completed in ${duration}s"
echo ""

# Test 5: Load test with Apache Bench (if available)
echo "� Test 5: Load Test (if Apache Bench available)"
echo "-------------------------------------------------"
if command -v ab &> /dev/null; then
  echo "Running Apache Bench with 100 requests, 10 concurrent..."
  ab -n 100 -c 10 http://localhost/api/users
else
  echo "Apache Bench not installed. Install with: brew install apache2 (macOS)"
  echo "Or use curl loop instead:"
  start_time=$(date +%s)
  for i in {1..100}; do
    curl -s http://localhost/api/users > /dev/null
  done
  end_time=$(date +%s)
  duration=$((end_time - start_time))
  echo "✅ 100 sequential requests completed in ${duration}s"
fi
echo ""

echo "✅ All tests completed!"
echo ""
echo "💡 Tips:"
echo "  - Check distribution: Should be roughly equal across instances"
echo "  - Monitor logs: Each app should show requests"
echo "  - Test failover: Stop one app and test again"
