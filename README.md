# AI Sales Research

AI Sales Research is a local sales enablement demo. A rep enters a company name or LinkedIn URL, and the app uses Claude with Anthropic web search to research the prospect and generate account-specific sales content.

## Requirements

- Python 3.10+
- Node.js 18+
- An Anthropic API key with web search enabled for the workspace

## Setup

1. Create your environment file:

   ```bash
   cp .env.example .env
   ```

2. Add your Anthropic key to `.env`:

   ```text
   ANTHROPIC_API_KEY=your_key_here
   ```

3. Install backend dependencies:

   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```

4. Install frontend dependencies:

   ```bash
   cd frontend
   npm install
   ```

## Run

Start the backend:

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Start the frontend:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## Notes

- The frontend calls `http://localhost:8000/generate`.
- The backend streams newline-delimited JSON events so the UI can show research and generation progress.
- Feedback counters are stored in browser `localStorage`; no database is used.
- LinkedIn URLs are treated as research clues because public access can vary.
