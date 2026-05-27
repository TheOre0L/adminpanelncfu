#!/bin/bash

# ============================================
# Скрипт деплоя на VPS сервер
# ============================================
# Использование: ./deploy-vps.sh user@host
# Пример: ./deploy-vps.sh root@192.168.1.100

set -e

if [ -z "$1" ]; then
    echo "Использование: ./deploy-vps.sh user@host"
    echo "Пример: ./deploy-vps.sh root@192.168.1.100"
    exit 1
fi

SERVER="$1"
APP_DIR="/opt/admin-panel"
SERVICE_NAME="admin-panel"

echo "============================================"
echo "  Деплой Admin Panel на $SERVER"
echo "============================================"
echo ""

# 1. Сборка Docker образа локально
echo "[1/5] Сборка Docker образа..."
docker build -t admin-panel:latest .

# 2. Сохранение образа в файл
echo "[2/5] Экспорт Docker образа..."
docker save admin-panel:latest | gzip > admin-panel.tar.gz

# 3. Копирование на сервер
echo "[3/5] Копирование на сервер..."
scp admin-panel.tar.gz $SERVER:/tmp/
scp docker-compose.yml $SERVER:/tmp/
scp .env $SERVER:/tmp/admin-panel.env

# 4. Деплой на сервере
echo "[4/5] Развертывание на сервере..."
ssh $SERVER << 'ENDSSH'
set -e

# Создаём директорию
mkdir -p /opt/admin-panel

# Определяем команду docker-compose или docker compose
if command -v docker-compose &> /dev/null; then
    COMPOSE="docker-compose"
elif docker compose version &> /dev/null; then
    COMPOSE="docker compose"
else
    echo "Ошибка: docker-compose не установлен"
    exit 1
fi

echo "Использую: $COMPOSE"

# Останавливаем старый контейнер
cd /opt/admin-panel
$COMPOSE down 2>/dev/null || true

# Перемещаем файлы
mv /tmp/admin-panel.tar.gz /opt/admin-panel/
mv /tmp/docker-compose.yml /opt/admin-panel/
mv /tmp/admin-panel.env /opt/admin-panel/.env

cd /opt/admin-panel

# Загружаем новый образ
docker load < admin-panel.tar.gz
rm admin-panel.tar.gz

# Запускаем контейнеры
$COMPOSE up -d

# Очистка старых образов
docker image prune -f

echo "✅ Деплой завершён!"
ENDSSH

# 5. Очистка локальных файлов
echo "[5/5] Очистка..."
rm -f admin-panel.tar.gz

echo ""
echo "============================================"
echo "  Готово! Приложение запущено на $SERVER:3000"
echo "============================================"
