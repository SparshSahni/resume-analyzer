import re
import json
import os
import spacy
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

nlp = spacy.load("en_core_web_sm")

skills_path = os.path.join(os.path.dirname(__file__), "skills.json")
with open(skills_path, "r") as f:
    SKILLS_MAP = json.load(f)

STRONG_ACTION_VERBS = {
    "built", "developed", "engineered", "designed", "implemented", "created",
    "optimized", "improved", "reduced", "automated", "deployed", "architected",
    "led", "launched", "integrated", "analyzed", "streamlined", "trained"
}


def clean_text(text: str) -> str:
    doc = nlp(text.lower())
    tokens = [
        token.lemma_
        for token in doc
        if not token.is_stop and not token.is_punct and token.is_alpha
    ]
    return " ".join(tokens)


def extract_skills(text: str) -> list:
    lower_text = text.lower()
    found = set()
    for canonical, variants in SKILLS_MAP.items():
        for variant in variants:
            pattern = r"(?<!\w)" + re.escape(variant) + r"(?!\w)"
            if re.search(pattern, lower_text):
                found.add(canonical)
    return sorted(list(found))


def compute_tfidf_similarity(resume_clean: str, jd_clean: str) -> float:
    if not jd_clean.strip():
        return 75.0
    vectorizer = TfidfVectorizer(ngram_range=(1, 2))
    tfidf_matrix = vectorizer.fit_transform([resume_clean, jd_clean])
    similarity = cosine_similarity(tfidf_matrix[0], tfidf_matrix[1])[0][0]
    return float(similarity * 100)


def build_overall_suggestions(
    raw_text: str,
    sections_found: list,
    resume_skills: list,
    missing_skills: list,
    tfidf_score: float,
    has_jd: bool,
    metrics_matches: list,
) -> list:
    suggestions = []
    word_count = len(raw_text.split())
    lower_words = set(re.findall(r"\b[a-z]+\b", raw_text.lower()))
    found_verbs = sorted(list(lower_words.intersection(STRONG_ACTION_VERBS)))

    # 1. Structure & Section Completeness
    expected_sections = ["education", "skills", "projects", "experience"]
    missing_sections = [s.title() for s in expected_sections if s not in sections_found]
    if missing_sections:
        suggestions.append({
            "category": "Structure & Sections",
            "priority": "High",
            "advice": f"Add clear section headings for: {', '.join(missing_sections)}. ATS parsers and recruiters scan for standard headings to locate key qualifications quickly.",
            "example": "Example: Add a 'Projects' section listing 2–3 key builds with your tech stack and what problem each solved.",
        })
    else:
        suggestions.append({
            "category": "Structure & Sections",
            "priority": "Good",
            "advice": "All four core sections (Education, Skills, Projects, Experience) are present. Keep headings clean and consistent without graphics or multi-column tables that confuse parsers.",
            "example": None,
        })

    # 2. Quantifiable Impact & Metrics
    if len(metrics_matches) < 2:
        suggestions.append({
            "category": "Quantifiable Impact",
            "priority": "High",
            "advice": "Your resume has very few measurable numbers, percentages, or scale metrics. Hiring managers look for concrete evidence of outcome rather than task descriptions alone.",
            "example": "Example: Rewrite 'Worked on backend APIs and database queries' to 'Optimized SQL queries and API responses, reducing average latency by 32% across 500+ test requests.'",
        })
    elif len(metrics_matches) < 4:
        suggestions.append({
            "category": "Quantifiable Impact",
            "priority": "Medium",
            "advice": f"You included {len(metrics_matches)} metric(s). Aim to attach numbers (latency %, accuracy gain, dataset size, time saved, or user count) to at least one bullet point in every project or role.",
            "example": "Example: Mention dataset size, model/pipeline accuracy, or runtime improvements alongside your project outcomes.",
        })

    # 3. Action Verbs & Bullet Framing
    if len(found_verbs) < 3:
        suggestions.append({
            "category": "Impact & Action Verbs",
            "priority": "Medium",
            "advice": "Start project and experience bullet points with strong engineering action verbs (such as 'Built', 'Engineered', 'Automated', 'Optimized', or 'Deployed') rather than passive phrasing.",
            "example": "Example: 'Engineered a RESTful FastAPI service with automated validation instead of 'Was responsible for creating backend endpoints.'",
        })

    # 4. Job Description Alignment (when a JD file is uploaded)
    if has_jd:
        if missing_skills:
            suggestions.append({
                "category": "JD Keyword Alignment",
                "priority": "High",
                "advice": f"If you have hands-on familiarity with {', '.join(missing_skills)}, weave those exact terms naturally into your project descriptions or skills section—only include skills you can genuinely defend in an interview.",
                "example": f"Example: Mention '{missing_skills[0]}' inside a project bullet showing how and why you used it.",
            })
        if tfidf_score < 45:
            suggestions.append({
                "category": "Role Tailoring (TF-IDF)",
                "priority": "Medium",
                "advice": f"Your overall text similarity to the Job Description is {round(tfidf_score, 1)}%. Mirror key domain phrases, tools, and problem types from the JD in your project summaries so your resume speaks the role's exact language.",
                "example": None,
            })

    # 5. Technical Skill Breadth
    if len(resume_skills) < 5:
        suggestions.append({
            "category": "Technical Breadth",
            "priority": "Medium",
            "advice": f"Only {len(resume_skills)} skill(s) from the taxonomy were detected. Group your languages, frameworks, databases, and tools (like Git or SQL) clearly so technical screeners see your stack at a glance.",
            "example": None,
        })

    # 6. Resume Length & Detail Balance
    if word_count < 160:
        suggestions.append({
            "category": "Depth & Detail",
            "priority": "Medium",
            "advice": f"Your resume is quite concise (~{word_count} words). Expand on your top projects by explaining the architecture, key trade-offs, and measurable results.",
            "example": None,
        })
    elif word_count > 900:
        suggestions.append({
            "category": "Conciseness",
            "priority": "Low",
            "advice": f"Your resume is fairly long (~{word_count} words). Trim filler phrases and keep bullet points crisp (1–2 lines each) so the strongest impact stands out in a quick scan.",
            "example": None,
        })

    return suggestions


def analyze_resume(raw_text: str, jd_text: str = "") -> dict:
    email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", raw_text)
    email = email_match.group(0) if email_match else "unknown@example.com"

    expected_sections = ["education", "skills", "projects", "experience"]
    sections_found = [sec for sec in expected_sections if sec in raw_text.lower()]
    section_score = (len(sections_found) / len(expected_sections)) * 100

    has_jd = bool(jd_text.strip())
    resume_skills = extract_skills(raw_text)
    jd_skills = extract_skills(jd_text) if has_jd else []

    jd_matched_skills = [s for s in resume_skills if s in jd_skills] if has_jd else []
    missing_skills = [s for s in jd_skills if s not in resume_skills] if has_jd else []

    clean_resume = clean_text(raw_text)
    clean_jd = clean_text(jd_text) if has_jd else ""
    tfidf_score = compute_tfidf_similarity(clean_resume, clean_jd)

    metrics_matches = re.findall(r"\b\d+%|\b\d+\+|\b\d+x\b", raw_text.lower())
    impact_score = min(100.0, len(metrics_matches) * 25.0)

    ats_score = round(
        (0.50 * tfidf_score) + (0.30 * section_score) + (0.20 * impact_score), 2
    )

    suggestions = build_overall_suggestions(
        raw_text=raw_text,
        sections_found=sections_found,
        resume_skills=resume_skills,
        missing_skills=missing_skills,
        tfidf_score=tfidf_score,
        has_jd=has_jd,
        metrics_matches=metrics_matches,
    )

    return {
        "email": email,
        "has_jd": has_jd,
        "ats_score": ats_score,
        "tfidf_match_score": round(tfidf_score, 2),
        "hybrid_similarity_score": round(tfidf_score, 2),
        "parsing_health": {"word_count": len(raw_text.split())},
        "extracted_skills": resume_skills,
        "matched_skills": jd_matched_skills,
        "missing_skills": missing_skills,
        "sections_found": sections_found,
        "suggestions": suggestions,
    }
