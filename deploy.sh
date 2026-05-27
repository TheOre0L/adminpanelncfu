#!/bin/bash

# ============================================
# Скрипт автоматического деплоя Admin Panel
# ============================================

set -e

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}   Деплой Admin Panel НТИ (филиал) СКФУ    ${NC}"
echo -e "${BLUE}============================================${NC}"
echo ""

# Проверка наличия .env файла
check_env() {
    echo -e "${YELLOW}[1/7] Проверка переменных окружения...${NC}"
    
    if [ ! -f .env ]; then
        echo -e "${RED}Ошибка: Файл .env не найден!${NC}"
        echo -e "${YELLOW}Создайте .env файл со следующими переменными:${NC}"
        echo ""
        echo "DATABASE_URL=\"postgresql://user:password@host:5432/dbname?schema=public\""
        echo "JWT_SECRET=your-secret-key-here"
        echo "DEEPSEEK_API_KEY=your-deepseek-api-key"
        echo "ADMIN_LOGIN=admin"
        echo "ADMIN_PASSWORD=your-secure-password"
        echo ""
        echo "Или скопируйте пример:"
        echo "  cp .env.example .env"
        exit 1
    fi
    
    # Проверка обязательных переменных
    source .env
    
    if [ -z "$DATABASE_URL" ]; then
        echo -e "${RED}Ошибка: DATABASE_URL не указан в .env${NC}"
        exit 1
    fi
    
    if [ -z "$JWT_SECRET" ]; then
        echo -e "${RED}Ошибка: JWT_SECRET не указан в .env${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✓ Переменные окружения проверены${NC}"
}

# Установка зависимостей
install_deps() {
    echo -e "${YELLOW}[2/7] Установка зависимостей...${NC}"
    
    if [ -f package-lock.json ]; then
        npm ci --prefer-offline
    else
        npm install
    fi
    
    echo -e "${GREEN}✓ Зависимости установлены${NC}"
}

# Генерация Prisma клиента
setup_prisma() {
    echo -e "${YELLOW}[3/7] Настройка Prisma...${NC}"
    
    npx prisma generate
    
    echo -e "${GREEN}✓ Prisma клиент сгенерирован${NC}"
}

# Миграция базы данных
migrate_db() {
    echo -e "${YELLOW}[4/7] Миграция базы данных...${NC}"
    
    # Проверяем, нужно ли применить миграции или создать их
    if npx prisma migrate status 2>/dev/null | grep -q "Database schema is up to date"; then
        echo -e "${GREEN}✓ База данных уже актуальна${NC}"
    else
        echo -e "${BLUE}Применение миграций...${NC}"
        npx prisma migrate deploy
        echo -e "${GREEN}✓ Миграции применены${NC}"
    fi
}

# Сидинг базы данных (создание админа)
seed_db() {
    echo -e "${YELLOW}[5/7] Инициализация данных...${NC}"
    
    # Проверяем, есть ли уже пользователи
    if npx prisma db execute --stdin <<< "SELECT id FROM users LIMIT 1;" 2>/dev/null | grep -q "cmp"; then
        echo -e "${GREEN}✓ Данные уже инициализированы${NC}"
    else
        echo -e "${BLUE}Создание администратора...${NC}"
        npx prisma db seed
        echo -e "${GREEN}✓ Администратор создан${NC}"
    fi
}

# Сборка проекта
build_project() {
    echo -e "${YELLOW}[6/7] Сборка проекта...${NC}"
    
    npm run build
    
    echo -e "${GREEN}✓ Проект собран${NC}"
}

# Финальная проверка
final_check() {
    echo -e "${YELLOW}[7/7] Финальная проверка...${NC}"
    
    # Проверка, что build существует
    if [ ! -d .next ]; then
        echo -e "${RED}Ошибка: Сборка не удалась, папка .next не найдена${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✓ Все проверки пройдены${NC}"
}

# Вывод информации
show_info() {
    echo ""
    echo -e "${GREEN}============================================${NC}"
    echo -e "${GREEN}   Деплой успешно завершён!               ${NC}"
    echo -e "${GREEN}============================================${NC}"
    echo ""
    echo -e "${BLUE}Для запуска в production режиме:${NC}"
    echo "  npm start"
    echo ""
    echo -e "${BLUE}Для запуска с PM2 (рекомендуется):${NC}"
    echo "  pm2 start npm --name \"admin-panel\" -- start"
    echo ""
    echo -e "${BLUE}Данные для входа:${NC}"
    source .env
    echo "  Логин: ${ADMIN_LOGIN:-admin}"
    echo "  Пароль: ${ADMIN_PASSWORD:-admin123}"
    echo ""
    echo -e "${YELLOW}⚠ Не забудьте сменить пароль администратора!${NC}"
    echo ""
}

# Запуск всех этапов
main() {
    check_env
    install_deps
    setup_prisma
    migrate_db
    seed_db
    build_project
    final_check
    show_info
}

# Обработка аргументов
case "$1" in
    --skip-deps)
        check_env
        setup_prisma
        migrate_db
        seed_db
        build_project
        final_check
        show_info
        ;;
    --db-only)
        check_env
        setup_prisma
        migrate_db
        seed_db
        ;;
    --build-only)
        check_env
        setup_prisma
        build_project
        final_check
        ;;
    --help)
        echo "Использование: ./deploy.sh [опция]"
        echo ""
        echo "Опции:"
        echo "  --skip-deps   Пропустить установку зависимостей"
        echo "  --db-only     Только настройка базы данных"
        echo "  --build-only  Только сборка проекта"
        echo "  --help        Показать эту справку"
        echo ""
        echo "Без аргументов - полный деплой"
        ;;
    *)
        main
        ;;
esac
