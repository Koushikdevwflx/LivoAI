# Pronunciation Assessment Web Application

A free, open-source, and privacy-first web application designed to evaluate English pronunciation. This app accepts audio uploads (30-45 seconds), transcribes them, analyzes the speech patterns using an advanced AI model (WhisperX), and provides deterministic feedback regarding fluency, hesitation, and pronunciation clarity.

## Features
- **AI-Powered Transcription**: Leverages WhisperX for robust, fast transcription and word-level forced alignment.
- **Deterministic Scoring Engine**: Subtracts points for low-confidence words, long pauses, hesitations, and poor alignment.
- **Actionable Feedback**: Highlights specific words in the transcript where pronunciation can be improved.
- **Privacy by Design**: 100% DPDP compliant. Audio files are processed in memory/temp storage and instantly deleted. No data is stored or logged.
- **Beautiful UI**: Modern, responsive design built with Next.js 15, TailwindCSS, and Framer Motion.

## Architecture
- **Frontend**: Next.js 15 (App Router), TypeScript, TailwindCSS v4, shadcn/ui.
- **Backend**: FastAPI (Python), `pydub` (ffmpeg wrapper), `whisperx` (PyTorch).
- **Deployment**: Vercel (Frontend), Render Free Tier / Hugging Face Spaces (Backend).
For more details, see [docs/architecture.md](backend/docs/architecture.md).

## Local Development Setup

### Prerequisites
- Node.js 18+
- Python 3.9+

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# Activate virtual environment (Windows)
.\venv\Scripts\Activate.ps1
# Activate (Mac/Linux)
# source venv/bin/activate

pip install -r requirements.txt
uvicorn api.main:app --reload
```
The backend will run at `http://localhost:8000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will run at `http://localhost:3000`.

## Deployment

### Frontend (Vercel)
1. Push the repository to GitHub.
2. Import the `frontend` directory in Vercel.
3. Set the Environment Variable `NEXT_PUBLIC_API_URL` to your backend's public URL.

### Backend (Render / Hugging Face Spaces)
*Note on Render Free Tier: WhisperX requires a decent amount of RAM. Render's 512MB free tier limit will likely result in OOM errors. It is highly recommended to deploy the FastAPI app to Hugging Face Spaces using the Docker template.*
1. Create a `Dockerfile` for the backend.
2. Deploy to your chosen ML hosting provider.

## API Endpoints
- `GET /` - Health check.
- `POST /api/assess` - Accepts `multipart/form-data` with an `audio` file. Returns JSON containing score, transcript, mistakes, and suggestions.

## Known Limitations
- English language only (forced by requirements).
- Audio duration strictly enforced to 30-45 seconds.
- Uses word-level confidence and timing heuristics rather than true phoneme-level acoustic modeling.

## Future Improvements
- Phoneme-level scoring (e.g., using Montreal Forced Aligner).
- Support for multiple languages (Spanish, French, etc.).
- Accent detection and custom baseline adjustments.
- User accounts and tracking history (with explicit opt-in).
