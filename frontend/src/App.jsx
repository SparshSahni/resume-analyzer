import { useState, useEffect, useRef } from "react";
import ScoreGauge from "./components/ScoreGauge";
import ScoreBadge from "./components/ScoreBadge";
import Accordion from "./components/Accordion";

function ResumeSubmissionCard({ item, latestFile, latestPreviewUrl, onSelect }) {
  const safeScore = Math.max(0, Math.min(100, Number(item.ats_score) || 0));
  const radius = 26;
  const stroke = 5;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (safeScore / 100) * circumference;

  const ringColor =
    safeScore >= 70 ? "#16a34a" : safeScore >= 50 ? "#d97706" : "#8b5cf6";

  const roleSubtitle =
    item.email && item.email !== "unknown@example.com"
      ? item.email
      : "Resume Submission";

  const showPdfFrame =
    latestFile &&
    latestPreviewUrl &&
    latestFile.name?.toLowerCase().endsWith(".pdf");

  return (
    <div
      onClick={onSelect}
      className="bg-white/95 backdrop-blur rounded-3xl p-5 shadow-[0_14px_34px_-12px_rgba(30,41,59,0.12)] border border-white hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(30,41,59,0.18)] transition cursor-pointer flex flex-col gap-4"
    >
      {/* Card Header: Title + Subtitle on Left, Circular Score Ring on Right */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate">
            {item.file_name}
          </h4>
          <p className="text-sm text-slate-500 font-medium truncate mt-0.5">
            {roleSubtitle}
          </p>
        </div>

        <div className="relative inline-flex items-center justify-center w-14 h-14 shrink-0">
          <svg height={radius * 2} width={radius * 2} className="-rotate-90">
            <circle
              stroke="#e2e8f0"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke={ringColor}
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={`${circumference} ${circumference}`}
              style={{ strokeDashoffset, transition: "stroke-dashoffset 0.5s ease" }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          <span className="absolute text-[11px] font-extrabold text-slate-800">
            {Math.round(safeScore)}/100
          </span>
        </div>
      </div>

      {/* Gradient-Bordered Document Preview Frame */}
      <div className="p-2.5 rounded-2xl bg-gradient-to-br from-pink-100/80 via-purple-100/70 to-sky-100/80 border border-slate-100">
        <div className="bg-white rounded-xl h-56 overflow-hidden border border-slate-200/80 shadow-2xs relative">
          {showPdfFrame ? (
            <iframe
              src={`${latestPreviewUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
              title={item.file_name}
              className="w-full h-full border-0 pointer-events-none"
            />
          ) : (
            <div className="p-4 h-full flex flex-col justify-between text-left bg-white select-none">
              <div className="text-center border-b border-slate-100 pb-2">
                <p className="text-xs font-extrabold text-slate-800 tracking-wide">
                  {item.email && item.email !== "unknown@example.com"
                    ? item.email.split("@")[0].replace(/[._]/g, " ").toUpperCase()
                    : "CANDIDATE RESUME"}
                </p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">
                  {item.file_name}
                </p>
              </div>

              <div className="space-y-2 my-auto py-2">
                <div className="h-2 w-24 bg-slate-200 rounded" />
                <div className="space-y-1">
                  <div className="h-1.5 w-full bg-slate-100 rounded" />
                  <div className="h-1.5 w-11/12 bg-slate-100 rounded" />
                  <div className="h-1.5 w-4/5 bg-slate-100 rounded" />
                </div>
                <div className="h-2 w-20 bg-slate-200 rounded pt-1" />
                <div className="space-y-1">
                  <div className="h-1.5 w-full bg-slate-100 rounded" />
                  <div className="h-1.5 w-10/12 bg-slate-100 rounded" />
                  <div className="h-1.5 w-9/12 bg-slate-100 rounded" />
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-100 pt-1.5">
                <span>ATS Score: {Math.round(safeScore)}/100</span>
                <span>Click to inspect</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lens, setLens] = useState("all");
  const [showUploadForm, setShowUploadForm] = useState(false);

  const resumeInputRef = useRef(null);
  const formSectionRef = useRef(null);

  const API_BASE = "http://127.0.0.1:8000";

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/history`);
      const data = await res.json();
      setHistory(data.history || []);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const openUploader = () => {
    setShowUploadForm(true);
    setTimeout(() => {
      formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      resumeInputRef.current?.click();
    }, 60);
  };

  const resetToHome = () => {
    setFile(null);
    setJdFile(null);
    setResult(null);
    setError("");
    setLens("all");
    setShowUploadForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF or DOCX resume first.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    if (jdFile) {
      formData.append("jd_file", jdFile);
    }

    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Analysis failed.");
      }
      setResult(data);
      setLens("all");
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const structureScore = result?.sections_found
    ? Math.round((result.sections_found.length / 4) * 100)
    : 0;

  const skillsScore = result?.has_jd
    ? result.matched_skills.length + result.missing_skills.length > 0
      ? Math.round(
          (result.matched_skills.length /
            (result.matched_skills.length + result.missing_skills.length)) *
            100
        )
      : 0
    : Math.min(100, (result?.extracted_skills?.length || 0) * 12);

  const wordCount = result?.parsing_health?.word_count || 0;
  const skillCount = result?.extracted_skills?.length || 0;
  const standaloneContentScore = Math.max(
    25,
    Math.min(
      100,
      Math.round(
        (wordCount >= 180 && wordCount <= 850 ? 55 : wordCount >= 100 ? 35 : 20) +
          Math.min(45, skillCount * 6)
      )
    )
  );

  const contentScore = result
    ? result.has_jd
      ? Math.round(result.hybrid_similarity_score || 0)
      : standaloneContentScore
    : 0;

  const toneStyleScore = result
    ? Math.max(
        20,
        Math.min(
          100,
          100 -
            (result.parsing_health?.risk_score || 0) -
            (result.suggestions || []).filter((s) =>
              ["Quantifiable Impact", "Impact & Action Verbs"].includes(s.category)
            ).length *
              18
        )
      )
    : 0;

  const filteredSuggestions = (result?.suggestions || []).filter((item) => {
    if (lens === "recruiter") {
      return [
        "ATS Parsing & Layout",
        "Structure & Sections",
        "JD Keyword Alignment",
        "Technical Breadth",
      ].includes(item.category);
    }
    if (lens === "manager") {
      return [
        "Quantifiable Impact",
        "Impact & Action Verbs",
        "Lexical vs. Semantic Fit",
        "Depth & Detail",
        "Conciseness",
      ].includes(item.category);
    }
    return true;
  });

  const getScorePillStyle = (score) => {
    if (score >= 70) return "bg-emerald-50 text-emerald-800 border-emerald-200";
    if (score >= 50) return "bg-amber-50 text-amber-800 border-amber-200";
    return "bg-rose-50 text-rose-800 border-rose-200";
  };

  const buildCategoryFeedbackEntries = (categoryTitle, catScore, rawItems) => {
    const entries = rawItems.map((item) => {
      const isGood = item.priority === "Good";
      return {
        isGood,
        shortLabel: `${item.category}${isGood ? " looks solid" : ` (${item.priority})`}`,
        title: item.category,
        detail: item.advice,
        example: item.example,
      };
    });

    if (categoryTitle === "Content") {
      if (result?.has_jd && catScore < 40) {
        const hasOverlapWarning = entries.some((e) => !e.isGood);
        if (!hasOverlapWarning) {
          entries.unshift({
            isGood: false,
            shortLabel: "Low text overlap with Job Description",
            title: "Low text overlap with Job Description",
            detail: `Content similarity is ${catScore}/100 because your resume phrasing and TF-IDF/semantic terms have minimal overlap with the uploaded Job Description. Include role-specific responsibilities and keywords where accurate.`,
            example: null,
          });
        }
      } else if (entries.length === 0) {
        entries.push({
          isGood: true,
          shortLabel: result?.has_jd
            ? "Strong role alignment & content depth"
            : "Solid content depth & technical coverage",
          title: result?.has_jd
            ? "Strong role alignment & content depth"
            : "Solid content depth & technical coverage",
          detail: result?.has_jd
            ? `Your resume aligns well with the Job Description (${catScore}/100) across relevant terms and project context.`
            : `Your resume has ${wordCount} words and ${skillCount} detected technical skills (${catScore}/100).`,
          example: null,
        });
      }
      return entries;
    }

    if (categoryTitle === "Tone & Style" && entries.length < 2) {
      entries.unshift({
        isGood: true,
        shortLabel: "Readable language & clear phrasing",
        title: "Readable language & clear phrasing",
        detail:
          "Your text uses direct phrasing that is easy to scan quickly for both recruiters and automated parsers.",
        example: null,
      });
    }

    if (entries.length === 0) {
      entries.push({
        isGood: catScore >= 50,
        shortLabel: `${categoryTitle} checks passed`,
        title: `${categoryTitle} checks passed`,
        detail: `No critical issues detected under ${categoryTitle.toLowerCase()} for this scan.`,
        example: null,
      });
    }

    return entries;
  };

  if (result) {
    const atsCardGradient =
      result.ats_score >= 70
        ? "from-emerald-50 via-white to-white border-emerald-200"
        : result.ats_score >= 50
        ? "from-amber-50 via-white to-white border-amber-200"
        : "from-rose-50 via-white to-white border-rose-200";

    const atsHeadline =
      result.ats_score >= 70
        ? "Strong ATS Readiness"
        : result.ats_score >= 50
        ? "Good Foundation, Room to Optimize"
        : "Needs Improvement";

    const categoryRows = [
      {
        title: "Tone & Style",
        score: toneStyleScore,
        items: (result.suggestions || []).filter((s) =>
          ["Quantifiable Impact", "Impact & Action Verbs", "Conciseness"].includes(s.category)
        ),
      },
      {
        title: "Content",
        score: contentScore,
        items: (result.suggestions || []).filter((s) =>
          ["Lexical vs. Semantic Fit", "Depth & Detail"].includes(s.category)
        ),
      },
      {
        title: "Structure",
        score: structureScore,
        items: (result.suggestions || []).filter((s) =>
          ["Structure & Sections", "ATS Parsing & Layout"].includes(s.category)
        ),
      },
      {
        title: "Skills",
        score: skillsScore,
        items: (result.suggestions || []).filter((s) =>
          ["JD Keyword Alignment", "Technical Breadth"].includes(s.category)
        ),
      },
    ];

    return (
      <div className="min-h-screen bg-white">
        <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-5 sm:px-8 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={resetToHome}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 shadow-2xs transition cursor-pointer"
          >
            <span>←</span>
            <span>Back to Homepage</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-500">
              Candidate: <strong className="text-slate-800">{result.email}</strong>
            </span>
            <button
              type="button"
              onClick={resetToHome}
              className="resumind-btn text-white text-xs font-semibold px-4 py-1.5 rounded-full cursor-pointer"
            >
              Scan Another
            </button>
          </div>
        </nav>

        <div className="flex flex-col-reverse lg:flex-row min-h-[calc(100vh-3.5rem)]">
          <section className="w-full lg:w-[46%] lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] p-5 sm:p-8 flex items-center justify-center border-t lg:border-t-0 lg:border-r border-slate-200 bg-gradient-to-br from-pink-100/70 via-indigo-100/70 to-sky-100/70">
            <div className="w-full max-w-lg h-[560px] lg:h-[90%] bg-white rounded-2xl shadow-xl border border-white/90 overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 truncate">{file?.name}</span>
                {previewUrl && (
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 font-semibold hover:underline shrink-0 ml-2"
                  >
                    Open Full File ↗
                  </a>
                )}
              </div>

              {file?.name?.toLowerCase().endsWith(".pdf") && previewUrl ? (
                <iframe
                  src={`${previewUrl}#toolbar=0&navpanes=0`}
                  title="Uploaded Resume Preview"
                  className="w-full flex-1 border-0"
                />
              ) : (
                <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-3 bg-slate-50/50">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-extrabold text-sm">
                    DOCX
                  </div>
                  <p className="text-sm font-bold text-slate-800">{file?.name}</p>
                  <p className="text-xs text-slate-500 max-w-xs">
                    Parsed {wordCount} words cleanly. Upload a PDF to view an inline page render here.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="w-full lg:w-[54%] p-6 sm:p-10 space-y-6 bg-white">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Resume Review
              </h1>

              <div className="flex gap-1.5 bg-slate-100 p-1 rounded-full border border-slate-200">
                {[
                  { id: "all", label: "Full" },
                  { id: "recruiter", label: "Recruiter" },
                  { id: "manager", label: "Hiring Mgr" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLens(tab.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                      lens === tab.id
                        ? "bg-white text-indigo-700 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
              <div className="p-5 sm:p-6 flex items-center gap-5 border-b border-slate-100">
                <ScoreGauge score={result.ats_score} />
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Your Resume Score
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Calculated from hybrid fit ({result.hybrid_similarity_score}%), section structure, and measurable impact.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {categoryRows.map((row) => (
                  <div
                    key={row.title}
                    className="px-5 sm:px-6 py-3.5 flex items-center justify-between bg-slate-50/40"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-800 text-sm sm:text-base">
                        {row.title}
                      </span>
                      <ScoreBadge score={row.score} />
                    </div>
                    <span className="text-sm sm:text-base font-extrabold text-slate-800">
                      {row.score}
                      <span className="text-slate-400 font-semibold">/100</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`rounded-2xl border bg-gradient-to-b ${atsCardGradient} p-5 sm:p-6 shadow-xs space-y-3`}
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                      result.ats_score >= 70
                        ? "bg-emerald-600"
                        : result.ats_score >= 50
                        ? "bg-amber-500"
                        : "bg-rose-500"
                    }`}
                  >
                    {result.ats_score >= 70 ? "✓" : "!"}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    ATS Score - {Math.round(result.ats_score)}/100
                  </h3>
                </div>

                <div className="flex gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-bold text-slate-700">
                    TF-IDF: {result.tfidf_match_score}%
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-bold text-slate-700">
                    Semantic: {result.semantic_match_score}%
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">{atsHeadline}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  This score represents how well your resume performs in automated ATS parsing ({result.parsing_health?.status}) and role keyword alignment.
                </p>
              </div>

              <ul className="space-y-2 pt-1">
                {filteredSuggestions.slice(0, 4).map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                    <span className="text-amber-600 font-bold mt-0.5">⚠</span>
                    <span>{tip.advice}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Accordion
              title="Technical Skills Breakdown (All Detected > Matched > Missing)"
              badge={
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-900">
                  {result.extracted_skills.length} Detected
                </span>
              }
              defaultOpen={true}
            >
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                    1. All Technical Skills Detected ({result.extracted_skills.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.extracted_skills.length > 0 ? (
                      result.extracted_skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-900 border border-sky-200"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">No taxonomy skills detected.</span>
                    )}
                  </div>
                </div>

                {result.has_jd && (
                  <>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                        2. Skills Matched with Job Description ({result.matched_skills.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.matched_skills.length > 0 ? (
                          result.matched_skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-200"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">No overlapping JD skills.</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                        3. Missing Job Description Skills ({result.missing_skills.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.missing_skills.length > 0 ? (
                          result.missing_skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-900 border border-rose-200"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs font-semibold text-emerald-700">
                            All JD skills are covered in your resume!
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Accordion>

            <div className="space-y-3">
              {categoryRows.map((cat) => {
                const entries = buildCategoryFeedbackEntries(cat.title, cat.score, cat.items);
                return (
                  <Accordion
                    key={cat.title}
                    title={cat.title}
                    badge={
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getScorePillStyle(
                          cat.score
                        )}`}
                      >
                        {cat.score}/100
                      </span>
                    }
                    defaultOpen={cat.title === "Tone & Style"}
                  >
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pb-3 border-b border-slate-100">
                        {entries.slice(0, 4).map((entry, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700"
                          >
                            {entry.isGood ? (
                              <span className="text-emerald-600 font-bold shrink-0">✓</span>
                            ) : (
                              <span className="text-amber-500 font-bold shrink-0">⚠</span>
                            )}
                            <span className="truncate">{entry.shortLabel}</span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-3">
                        {entries.map((entry, idx) => (
                          <div
                            key={idx}
                            className={`p-4 rounded-xl border space-y-1.5 ${
                              entry.isGood
                                ? "bg-emerald-50/60 border-emerald-200"
                                : "bg-amber-50/60 border-amber-200"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {entry.isGood ? (
                                <span className="text-emerald-600 font-bold text-sm">✓</span>
                              ) : (
                                <span className="text-amber-500 font-bold text-sm">⚠</span>
                              )}
                              <h4
                                className={`text-sm font-bold ${
                                  entry.isGood ? "text-emerald-950" : "text-amber-950"
                                }`}
                              >
                                {entry.title}
                              </h4>
                            </div>
                            <p
                              className={`text-xs sm:text-sm leading-relaxed ${
                                entry.isGood ? "text-emerald-900/85" : "text-amber-900/85"
                              }`}
                            >
                              {entry.detail}
                            </p>
                            {entry.example && (
                              <p className="text-xs text-slate-800 bg-white/80 border border-amber-200/70 px-3 py-2 rounded-lg leading-relaxed">
                                {entry.example}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </Accordion>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  const hasSavedResumes = history.length > 0;

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-5">
        <nav className="bg-white/95 backdrop-blur-md rounded-full px-6 py-3 shadow-[0_10px_30px_-10px_rgba(30,41,59,0.12)] border border-white/80 flex items-center justify-between">
          <button
            type="button"
            onClick={resetToHome}
            className="text-lg sm:text-xl font-black tracking-wider text-slate-800 uppercase cursor-pointer"
          >
            RESUMIND
          </button>
          <button
            type="button"
            onClick={() => {
              setShowUploadForm(true);
              setTimeout(() => {
                formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
              }, 50);
            }}
            className="resumind-btn text-white text-sm font-semibold px-5 py-2.5 rounded-full cursor-pointer"
          >
            Upload Resume
          </button>
        </nav>
      </div>

      <main className="max-w-5xl mx-auto px-5 pt-14 sm:pt-16 space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-[54px] font-extrabold text-slate-800 tracking-tight leading-[1.12]">
            Track Your Applications &amp; Resume Ratings
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            {hasSavedResumes
              ? "Review your submissions and check AI-powered feedback."
              : "No resumes found. Upload your first resume to get feedback."}
          </p>

          {!showUploadForm && !hasSavedResumes && (
            <div className="pt-4">
              <button
                type="button"
                onClick={openUploader}
                className="resumind-btn text-white text-sm font-semibold px-6 py-3 rounded-full cursor-pointer"
              >
                Upload Resume
              </button>
            </div>
          )}
        </section>

        {(showUploadForm || !hasSavedResumes) && (
          <section ref={formSectionRef} className="max-w-3xl mx-auto w-full">
            <form
              onSubmit={handleSubmit}
              className="bg-white/95 backdrop-blur border border-white rounded-3xl p-6 sm:p-8 shadow-[0_14px_36px_-12px_rgba(30,41,59,0.12)] space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">
                    1. Upload Resume (Required · PDF/DOCX)
                  </label>
                  <input
                    ref={resumeInputRef}
                    type="file"
                    accept=".pdf,.docx"
                    onChange={(e) => setFile(e.target.files[0] || null)}
                    className="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-slate-200 rounded-2xl p-2 bg-slate-50/80"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-bold text-slate-800">
                      2. Job Description (Optional · PDF/DOCX)
                    </label>
                    {jdFile && (
                      <button
                        type="button"
                        onClick={() => setJdFile(null)}
                        className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Clear JD
                      </button>
                    )}
                  </div>
                  <input
                    key={jdFile ? jdFile.name : "empty-jd"}
                    type="file"
                    accept=".pdf,.docx"
                    onChange={(e) => setJdFile(e.target.files[0] || null)}
                    className="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 border border-slate-200 rounded-2xl p-2 bg-slate-50/80"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 flex-wrap gap-3">
                <span className="text-xs text-slate-500">
                  Max 5 MB per file · Parsed with pdfplumber/docx, spaCy &amp; TF-IDF
                </span>
                <button
                  type="submit"
                  disabled={loading}
                  className="resumind-btn text-white font-semibold text-sm px-6 py-2.5 rounded-full disabled:opacity-60 cursor-pointer"
                >
                  {loading ? "Analyzing Resume..." : "Analyze Resume"}
                </button>
              </div>
            </form>
          </section>
        )}

        {error && (
          <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
            <strong>Error:</strong> {error}
          </div>
        )}

        {hasSavedResumes && (
          <section className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {history.map((item, idx) => (
                <ResumeSubmissionCard
                  key={item.id}
                  item={item}
                  latestFile={idx === 0 ? file : null}
                  latestPreviewUrl={idx === 0 ? previewUrl : null}
                  onSelect={openUploader}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
