# REST API каталогу неврологічних захворювань

- `npm run api:reset` відновлює `api/db.json` з `api/db.seed.json`.
- `npm run api` запускає json-server з CORS та серверною фільтрацією, сортуванням і пагінацією.
- `GET /diseases?_where={...}&category=...&_sort=title&_order=asc&_page=1&_limit=6` повертає сторінку та заголовки `X-Total-Count`, `X-Total-Pages`, `X-Current-Page`.
