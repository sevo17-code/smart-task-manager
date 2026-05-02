# Smart Task Manager

Full-stack task management starter project with:

- `FastAPI` backend (JWT auth, users, tasks, categories)
- `React` frontend (auth flow, dashboard, task details, categories)

## Project Structure

```text
smart_task_manager/
├── app/
│   ├── api/
│   ├── core/
│   ├── crud/
│   ├── db/
│   ├── models/
│   ├── schemas/
│   └── main.py
├── smart_task_manager_frontend/
├── tests/
├── .env
├── Dockerfile
├── requirements.txt
└── README.md
```

## Backend Setup (FastAPI)

1. Create and activate virtual environment:

```bash
python -m venv .venv
.venv\Scripts\activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

Optional (only if you use PostgreSQL instead of SQLite):

```bash
pip install -r requirements-postgres.txt
```

3. Run API:

```bash
uvicorn app.main:app --reload
```

4. Open docs:

- Swagger UI: `http://127.0.0.1:8000/docs`
- Health: `http://127.0.0.1:8000/health`

## Frontend Setup (React)

1. Open frontend folder:

```bash
cd smart_task_manager_frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start app:

```bash
npm start
```

4. Frontend URL:

- `http://localhost:3000`

## API Endpoints (v1)

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

### Users

- `GET /api/v1/users/me`
- `GET /api/v1/users/{user_id}`
- `PUT /api/v1/users/{user_id}`

### Tasks

- `POST /api/v1/tasks`
- `GET /api/v1/tasks`
- `GET /api/v1/tasks/{task_id}`
- `PUT /api/v1/tasks/{task_id}`
- `DELETE /api/v1/tasks/{task_id}`

### Categories

- `POST /api/v1/categories`
- `GET /api/v1/categories`
- `PUT /api/v1/categories/{category_id}`
- `DELETE /api/v1/categories/{category_id}`

## Notes

- Default DB is SQLite for quick local start (`DATABASE_URL` in `.env`).
- You can switch to PostgreSQL by replacing `DATABASE_URL` and installing `requirements-postgres.txt`.
- CORS is enabled for local frontend URLs.
- `tests/test_health.py` provides a quick API sanity test.
