# Resumind - AI Resume Analyzer

A full-stack web app that scores a resume for ATS readiness, detects technical skills, compares it with a job description and suggests improvements.

![Resume review](screenshots/review.png)

## Features

- Upload a resume as **PDF or DOCX** (up to 5 MB)
- Optionally upload a **job description** to see matched and missing skills
- **ATS score** out of 100
- **Skill detection** based on an editable list in `skills.json`
- **Section check** for Education, Skills, Projects and Experience

- **Suggestions** on measurable impact, action verbs, keywords and length
- **Review views** for Full, Recruiter and Hiring Manager
- **History** of recent submissions, stored in MySQL

![Home page](screenshots/home.png)

## How the ATS Score Works

| Component | Weight | How it is measured |
|---|---|---|
| Job description match | 50% | TF-IDF (single words and word pairs) with cosine similarity |
| Sections | 30% | How many of Education, Skills, Projects and Experience are found |
| Measurable impact | 20% | 25 points per number such as `30%`, `500+` or `2x`, up to 100 |

Without a job description, the match component is set to a fixed value of 75.

## Tech Stack

| Part | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI, Uvicorn |
| NLP and scoring | spaCy, scikit-learn, regular expressions |
| File parsing | pdfplumber, python-docx |
| Database | MySQL |

## Project Structure

```
resume-analyzer/
├── backend/
│   ├── main.py          # API routes and file size limits
│   ├── parser.py        # PDF and DOCX text extraction
│   ├── analyzer.py      # Skills, scoring and suggestions
│   ├── database.py      # MySQL storage and history
│   ├── skills.json      # Skill names and their variants
│   └── requirements.txt
└── frontend/
    ├── src/
    └── package.json
```

## Getting Started

### Prerequisites

- Python 3.10 (recommended)
- Node.js and npm
- MySQL server

### 1. Clone the repository

```bash
git clone https://github.com/SparshSahni/resume-analyzer.git
cd resume-analyzer
```

### 2. Create the database

Run this in the MySQL shell (`mysql -u root -p`):

```sql
CREATE DATABASE resume_analyzer;
USE resume_analyzer;

CREATE TABLE candidates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE resumes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    candidate_id INT NOT NULL,
    file_name VARCHAR(255),
    raw_text MEDIUMTEXT,
    ats_score DECIMAL(5,2),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id)
);

CREATE TABLE resume_skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resume_id INT NOT NULL,
    skill VARCHAR(100),
    FOREIGN KEY (resume_id) REFERENCES resumes(id)
);
```

### 3. Set up the backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

This also installs the spaCy model `en_core_web_sm`.

Create `backend/.env`:

```
DB_PASSWORD="your_mysql_password"
```

The app connects as `root` on `127.0.0.1`. Change `database.py` if your setup differs. Then start the server:

```bash
uvicorn main:app --reload
```

API docs are at `http://127.0.0.1:8000/docs`.

### 4. Set up the frontend

In a second terminal, from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analyze` | Form fields: `file` (required), `jd_file` (optional) |
| GET | `/api/history` | The 10 most recent submissions |

## Limitations

- Scanned (image-only) PDFs are not supported.
- Text inside DOCX tables is not read.
- Scoring is rule-based and is only a guide, not a real ATS result.
- There is no login, and resume text and emails are stored in the database, so run it locally only.

## Author

**Sparsh Sahni** - [GitHub](https://github.com/SparshSahni) · [LinkedIn](https://linkedin.com/in/sparsh-sahni786)
