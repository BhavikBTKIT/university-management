# JWT Auth (React + FastAPI)

A minimal, working example of JWT authentication with a React (Vite) frontend and FastAPI backend.

## Quickstart

### 1) Backend (FastAPI)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt

# (optional) Configure env
cp .env.example .env

# Run API
bash run.sh
# Or:
# uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will run at http://localhost:8000

### 2) Frontend (React + Vite)
```bash
cd ../frontend
# Node 18+ recommended
npm install
# if your API isn't at localhost:8000, set VITE_API_BASE in .env.local
# echo "VITE_API_BASE=http://localhost:8000" > .env.local

npm run dev
```
The app runs at http://localhost:5173

### Test Flow
1. Visit `/login`, switch to **Register**, create a user.
2. Switch to **Login**, enter the same credentials.
3. You'll be redirected to `/protected`. Your JWT is stored in `localStorage` and sent in the `Authorization` header automatically.
4. Click **Logout** to clear the token.

## Endpoints
- `POST /auth/register` JSON: `{ "username": "...", "password": "...", "email": "..." }`
- `POST /auth/login` Form: `username`, `password` (OAuth2 password flow). Returns `{ "access_token": "...", "token_type": "bearer" }`
- `GET /me` with `Authorization: Bearer <token>`

## Notes
- Default DB is SQLite at `./app.db`.
- Change `SECRET_KEY` in `backend/.env` for production.
- CORS is enabled for localhost dev ports 5173 and 3000.
- This is a learning starter. For production, add refresh tokens, HTTPS, CSRF protection (if using cookies), stricter CORS, and proper error handling.
