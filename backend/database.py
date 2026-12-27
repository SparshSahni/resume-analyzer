import os
from dotenv import load_dotenv

load_dotenv()


import mysql.connector

DB_CONFIG = {
    "host": "127.0.0.1",
    "use_pure": True,
    "connection_timeout": 5,
    "user": "root",
    "password": os.getenv("DB_PASSWORD"),
    "database": "resume_analyzer",
}


def save_analysis(email: str, filename: str, raw_text: str, score: float, skills: list):
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()

    try:
        cursor.execute(
            "INSERT IGNORE INTO candidates (name, email) VALUES (%s, %s)",
            (email.split("@")[0], email),
        )
        cursor.execute("SELECT id FROM candidates WHERE email = %s", (email,))
        candidate_id = cursor.fetchone()[0]

        cursor.execute(
            "INSERT INTO resumes (candidate_id, file_name, raw_text, ats_score) VALUES (%s, %s, %s, %s)",
            (candidate_id, filename, raw_text, score),
        )
        resume_id = cursor.lastrowid

        for skill in skills:
            cursor.execute(
                "INSERT INTO resume_skills (resume_id, skill) VALUES (%s, %s)",
                (resume_id, skill),
            )

        conn.commit()
        return resume_id
    finally:
        cursor.close()
        conn.close()


def get_recent_history(limit: int = 10):
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            """
            SELECT r.id, c.email, r.file_name, r.ats_score, r.uploaded_at
            FROM resumes r
            JOIN candidates c ON r.candidate_id = c.id
            ORDER BY r.uploaded_at DESC
            LIMIT %s
            """,
            (limit,),
        )
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()
