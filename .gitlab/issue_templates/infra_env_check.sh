echo "=== System Information ==="
echo "OS: $(cat /etc/os-release | grep PRETTY_NAME | cut -d'=' -f2 | tr -d '"')"
echo "Kernel: $(uname -r)"
echo "Architecture: $(uname -m)"
echo "CPU: $(cat /proc/cpuinfo | grep 'model name' | head -1 | cut -d':' -f2 | xargs)"
echo "Memory: $(free -h | grep Mem | awk '{print $2}')"
echo "Disk Usage: $(df -h / | awk 'NR==2 {print $5}')"


echo -e "
=== Network Information ==="
ip addr show
netstat -tulpn 2>/dev/null || ss -tulpn


echo -e "
=== Docker Information ==="
docker --version 2>/dev/null
if command -v docker &> /dev/null; then
  docker info | grep -E "Server Version|Containers|Images|Storage Driver"
  docker ps -a
else
  echo "Docker is not installed"
fi


echo -e "
=== Docker Compose Information ==="
docker compose version 2>/dev/null
if command -v docker compose &> /dev/null; then
  cd ~/jenkins-data/workspace/E107 || { echo "Directory not found: ~/jenkins-data/workspace/E107"; exit 1; }
  docker compose ps
  cd ~
else
  echo "Docker Compose is not installed"
fi


echo -e "
=== Nginx Information ==="
nginx -v 2>/dev/null
systemctl status nginx 2>/dev/null | head -20
nginx -t 2>/dev/null


echo -e "
=== Database Information ==="
psql --version 2>/dev/null
systemctl status postgresql 2>/dev/null | head -20
mysql --version 2>/dev/null
systemctl status mysql 2>/dev/null | head -20


echo -e "
=== SSL Certificate Information ==="
openssl version
DOMAIN="j13e107.p.ssafy.io"
CERT_PATH="/etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
if sudo test -f "$CERT_PATH"; then
  sudo openssl x509 -in "$CERT_PATH" -noout -subject -issuer -dates
else
  echo "SSL certificate not found for ${DOMAIN}"
fi


echo -e "
=== Security Information ==="
cat /etc/ssh/sshd_config | grep -E "Port|PermitRootLogin|PasswordAuthentication"
iptables -L -n
ufw status


echo -e "
=== Logs and Monitoring ==="
echo "Recent System Events (excluding firewall blocks):"
journalctl -xe --no-pager | grep -v "UFW BLOCK" | head -15
echo "Web Services Activity (Last Hour):"
journalctl -u nginx -u docker --no-pager --since "1 hour ago" | tail -10


echo -e "
=== CI/CD Environment ==="
systemctl status jenkins | head -20
curl -I http://localhost:8080 2>/dev/null


echo -e "
=== AWS Environment ==="
aws --version
aws sts get-caller-identity
curl -s http://169.254.169.254/latest/meta-data/instance-id
curl -s http://169.254.169.254/latest/meta-data/instance-type


echo -e "
=== Environment Variables ==="
env | grep -E "PATH|HOME|USER|PWD|JAVA_HOME|NODE_ENV|DOCKER" | sort
