# Onebox Backend

Feature-rich email aggregator backend (Express + Prisma + BullMQ + Elasticsearch).

## Quickstart

1. Copy env
```
cp .env.example .env
```
2. Start services
```
docker compose up -d --build
```
3. Migrate and start locally
```
npm i
npx prisma generate
npx prisma migrate dev
npm run dev
```

Open Swagger docs at http://localhost:3001/docs

## API Examples

Register/Login
```
POST /auth/register { email, password }
POST /auth/login { email, password }
```

Emails
```
GET /emails?query=foo
GET /emails/:id
POST /emails { from, to, subject, text }
PUT /emails/:id { isRead, folderId }
GET /emails/categories/list
```

## Notes
- IMAP sync uses IDLE via ImapFlow and BullMQ worker `email-sync`.
- Elasticsearch index name via `ELASTICSEARCH_INDEX`.
- Set `SLACK_WEBHOOK_URL` and `INTERESTED_WEBHOOK_URL` for Interested alerts.
- OpenAI `OPENAI_API_KEY` required for categorization and reply suggestions.



