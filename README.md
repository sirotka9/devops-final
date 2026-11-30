# DevOps Final Project

```sh
npm ci
npm run lint
npm test
docker compose up -d
```

- Приложение доступно на http://localhost:3000. Маршрут `/health` отдаёт статус, а `/metrics` — метрики процесса и счётчик HTTP-запросов.
- Цель `app` должна быть `UP` на http://localhost:9090/targets.
- Grafana доступна на http://localhost:3001. Начальный логин и пароль — `admin`. Адрес источника Prometheus внутри Docker — `http://prometheus:9090`.

GitHub Actions проверяет синтаксис и запускает тесты. Для задания с тестами Actions поднимает PostgreSQL 16 и ждёт его готовности. После пуша в `main` образ отправляется в GHCR с тегами `latest` и SHA коммита.

## Ansible

На Ubuntu 24.04 плейбук при необходимости ставит Docker и Compose через apt. Он копирует файлы и запускает стек из `/opt/devops-final`. При повторном запуске без изменений ожидается `changed=0`.

```sh
ansible-playbook -i localhost, deploy.yml -K
```

На Mac с запущенным Docker Desktop можно развернуть стек без sudo в папку проекта. На этом Mac порты 3000 и 9090 заняты кластером kind.

```sh
APP_PORT=3100 PROMETHEUS_PORT=9190 .venv/bin/ansible-playbook -i localhost, deploy.yml -e "deploy_dir=$PWD/.deploy"
```

Для запросов в Grafana можно использовать `sum(rate(http_requests_total[5m]))` (запросы в секунду) и `process_resident_memory_bytes / 1024 / 1024` (память в МБ).
