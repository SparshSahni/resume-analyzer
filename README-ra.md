# Resumind - AI Resume Analyzer

A full-stack web app that reviews your resume, gives it an ATS score out of 100, and suggests how to improve it.

![Resume review](screenshots/review.png)

## Features

- **ATS score** out of 100, with TF-IDF keyword matching
- **Category scores** for Tone & Style, Content, Structure and Skills
- **Skill detection** that lists the technical skills found, with matched and missing skills
- **Section check** for Education, Skills, Projects and Experience
- **Actionable feedback**, such as adding measurable results to project bullets
- **Review views** for Full, Recruiter and Hiring Manager
- **Resume preview** shown next to the results
- **History** of past submissions and their scores, stored in MySQL

![Home page](screenshots/home.png)

## Tech Stack

| Part | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI, Uvicorn |
| Text processing | spaCy, TF-IDF |
| Database | MySQL |

## How It Works

1. Upload your resume.
2. The backend extracts and processes the text.
3. It detects skills and sections and calculates the scores.
4. The result is saved to MySQL and shown with suggestions.

## Project Structure

```
resume-analyzer/
├── backend/
│   ├── main.py          # API routes
│   ├── analyzer.py      # Scoring and advice
│   ├── parser.py        # Resume text extraction
│   ├── database.py      # MySQL connection and history
│   ├── skills.json      # Skills list
│   └── requirements.txt
└── frontend/
    ├── src/
    └── package.json
```

## Getting Started

### Prerequisites

- Python 3
- Node.js and npm
- A running MySQL server

### 1. Clone the repository

```bash
git clone https://github.com/SparshSahni/resume-analyzer.git
cd resume-analyzer
```

### 2. Set up the backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

Create `backend/.env`:

```
DB_PASSWORD="your_mysql_password"
```

Check the other MySQL settings in `database.py`, then start the server:

```bash
uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`, with interactive docs at `/docs`.

### 3. Set up the frontend

In a second terminal, from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analyze` | Analyze a resume |
| GET | `/api/history` | Get past analyses |

## Author

**Sparsh Sahni** - [GitHub](https://github.com/SparshSahni) · [LinkedIn](https://linkedin.com/in/sparsh-sahni786)
