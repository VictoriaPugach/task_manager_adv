# Запуск

Скопируйте `.env.example` → `.env`, `frontend/.env.example` → `frontend/.env`.

```bash
docker-compose up -d
```

Остановка
```bash
docker-compose down
```

Фронт: http://localhost:3000 · API: http://localhost:8000 


## Дамп `database_dump.sql`

Пароль — `MYSQL_ROOT_PASSWORD` из `.env`.

```bash
docker exec -i test_mysql mysql -uroot -pПАРОЛЬ < database_dump.sql
```

Windows (PowerShell): `Get-Content database_dump.sql -Raw | docker exec -i test_mysql mysql -uroot -pПАРОЛЬ`
