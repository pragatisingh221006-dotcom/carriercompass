from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Request, Response, Cookie, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import io
import json
import uuid
import logging
import httpx
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import List, Optional

from pydantic import BaseModel, Field, ConfigDict
from pypdf import PdfReader
from docx import Document as DocxDocument
from emergentintegrations.llm.chat import LlmChat, UserMessage

from careers import CAREERS, list_careers, get_career

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
LLM_MODEL = "claude-haiku-4-5-20251001"
LLM_PROVIDER = "anthropic"

app = FastAPI(title="Career Compass API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("career-compass")


# ----------------------- Models -----------------------
class ProfileBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    education_level: str
    field_of_study: str
    skills: List[str] = []
    interests: List[str] = []
    career_goal: Optional[str] = None
    location: Optional[str] = None
    country: Optional[str] = None


class Profile(ProfileBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    resume: Optional[dict] = None
    analysis: Optional[dict] = None
    roadmap: Optional[dict] = None
    progress: dict = Field(default_factory=dict)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ProfileCreate(ProfileBase):
    pass


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    education_level: Optional[str] = None
    field_of_study: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    career_goal: Optional[str] = None
    location: Optional[str] = None
    country: Optional[str] = None


class AnalyzeRequest(BaseModel):
    profile_id: str
    career_id: str
    custom_career_title: Optional[str] = None


class ProgressUpdate(BaseModel):
    step_id: str
    completed: bool


# ----------------------- LLM Helper -----------------------
async def llm_json(system: str, user: str) -> dict:
    """Call Claude and parse JSON response."""
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="EMERGENT_LLM_KEY missing")
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"cc-{uuid.uuid4()}",
        system_message=system,
    ).with_model(LLM_PROVIDER, LLM_MODEL)
    resp = await chat.send_message(UserMessage(text=user))
    text = resp if isinstance(resp, str) else str(resp)
    # Try to extract JSON
    text = text.strip()
    if text.startswith("```"):
        text = text.split("```", 2)[1]
        if text.startswith("json"):
            text = text[4:]
    text = text.strip().strip("`").strip()
    # Find first { and last }
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1:
        raise HTTPException(status_code=500, detail=f"LLM did not return JSON: {text[:200]}")
    try:
        return json.loads(text[start : end + 1])
    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error: {e}; text={text[:500]}")
        raise HTTPException(status_code=500, detail="Failed to parse LLM response")


# ----------------------- Routes -----------------------
@api_router.get("/")
async def root():
    return {"service": "Career Compass API", "status": "ok"}


@api_router.get("/careers")
async def get_careers():
    return list_careers()


@api_router.get("/careers/{career_id}")
async def get_career_detail(career_id: str):
    c = get_career(career_id)
    if not c:
        raise HTTPException(status_code=404, detail="Career not found")
    return c


@api_router.post("/profile", response_model=Profile)
async def create_profile(payload: ProfileCreate):
    profile = Profile(**payload.model_dump())
    doc = profile.model_dump()
    doc["_id"] = doc["id"]
    await db.profiles.insert_one(doc)
    return profile


@api_router.get("/profile/{profile_id}", response_model=Profile)
async def get_profile(profile_id: str):
    doc = await db.profiles.find_one({"_id": profile_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    doc.pop("_id", None)
    return Profile(**doc)


@api_router.patch("/profile/{profile_id}", response_model=Profile)
async def update_profile(profile_id: str, payload: ProfileUpdate):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    update["updated_at"] = datetime.now(timezone.utc).isoformat()
    res = await db.profiles.find_one_and_update(
        {"_id": profile_id}, {"$set": update}, return_document=True
    )
    if not res:
        raise HTTPException(status_code=404, detail="Profile not found")
    res.pop("_id", None)
    return Profile(**res)


@api_router.post("/profile/{profile_id}/resume")
async def upload_resume(profile_id: str, file: UploadFile = File(...)):
    """Upload resume (PDF / DOCX / TXT) and extract structured info via LLM."""
    profile_doc = await db.profiles.find_one({"_id": profile_id})
    if not profile_doc:
        raise HTTPException(status_code=404, detail="Profile not found")

    filename = (file.filename or "").lower()
    raw = await file.read()

    text = ""
    try:
        if filename.endswith(".pdf"):
            reader = PdfReader(io.BytesIO(raw))
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        elif filename.endswith(".docx"):
            doc = DocxDocument(io.BytesIO(raw))
            text = "\n".join(p.text for p in doc.paragraphs if p.text)
            # include tables too
            for tbl in doc.tables:
                for row in tbl.rows:
                    text += "\n" + " | ".join(cell.text for cell in row.cells)
        elif filename.endswith(".txt") or filename.endswith(".md"):
            text = raw.decode("utf-8", errors="ignore")
        elif filename.endswith(".doc"):
            raise HTTPException(
                status_code=400,
                detail="Old .doc format not supported. Please save as .docx or .pdf.",
            )
        else:
            # Try decoding as text as a last resort
            try:
                text = raw.decode("utf-8")
            except UnicodeDecodeError:
                raise HTTPException(
                    status_code=400,
                    detail="Unsupported file type. Please upload PDF, DOCX, or TXT.",
                )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Resume parse error: {e}")
        raise HTTPException(status_code=400, detail="Failed to read file")

    if not text.strip():
        raise HTTPException(status_code=400, detail="File contains no extractable text")

    text = text[:12000]  # limit context

    system = (
        "You are a resume parser. Extract structured data from the resume text. "
        "Return ONLY a JSON object with keys: skills (array of strings), "
        "experience (array of {title, company, duration, summary}), "
        "certifications (array of strings), "
        "projects (array of {name, description, technologies}). "
        "Do not include any prose, only valid JSON."
    )
    user = f"Resume text:\n\n{text}\n\nExtract the structured data as JSON."
    parsed = await llm_json(system, user)

    # Merge resume skills into profile skills (dedup, case-insensitive)
    existing_skills = profile_doc.get("skills", [])
    new_skills = parsed.get("skills", [])
    merged_lower = {s.lower(): s for s in existing_skills}
    for s in new_skills:
        if s.lower() not in merged_lower:
            merged_lower[s.lower()] = s
    merged = list(merged_lower.values())

    await db.profiles.update_one(
        {"_id": profile_id},
        {
            "$set": {
                "resume": parsed,
                "skills": merged,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        },
    )
    return {"resume": parsed, "skills": merged}


@api_router.post("/analyze")
async def analyze(payload: AnalyzeRequest):
    """Compare profile skills with career requirements; produce gap analysis + roadmap."""
    profile_doc = await db.profiles.find_one({"_id": payload.profile_id})
    if not profile_doc:
        raise HTTPException(status_code=404, detail="Profile not found")

    is_custom = payload.career_id == "other" or payload.career_id not in CAREERS
    career = get_career(payload.career_id) if not is_custom else None

    if is_custom:
        custom_title = (payload.custom_career_title or "").strip()
        if not custom_title:
            raise HTTPException(status_code=400, detail="custom_career_title is required for 'other'")
        career_payload = {
            "title": custom_title,
            "core_skills": [],
            "soft_skills": [],
            "tools": [],
            "description": f"User-defined career: {custom_title}. Infer industry-standard core skills, soft skills and tools yourself.",
        }
        career_title = custom_title
    else:
        career_payload = {
            "title": career["title"],
            "core_skills": career["core_skills"],
            "soft_skills": career["soft_skills"],
            "tools": career["tools"],
            "description": career["description"],
        }
        career_title = career["title"]

    user_skills = profile_doc.get("skills", [])
    interests = profile_doc.get("interests", [])
    education = profile_doc.get("education_level", "")
    field = profile_doc.get("field_of_study", "")
    resume = profile_doc.get("resume") or {}

    system = (
        "You are an expert career coach. Compare a candidate against industry expectations "
        "for a target career and produce a structured gap analysis and a 4-6 month roadmap. "
        "For EACH roadmap step include a clear 'direction' (1-2 sentences telling the learner "
        "exactly what to do that month and why). For 'resources', return REAL, well-known, "
        "high-quality learning links (Coursera, Google Skillshop, HubSpot Academy, freeCodeCamp, "
        "Khan Academy, LinkedIn Learning, official docs, YouTube channels like CS50/Krish Naik/"
        "Ahrefs/Neil Patel, etc.). Each resource MUST be an object with title and a real https URL. "
        "For 'free_certificates', list 1-3 FREE, real certifications the learner can earn that month "
        "(Google Digital Garage, Google Analytics Certification, HubSpot, Meta Blueprint, freeCodeCamp, "
        "Microsoft Learn, IBM SkillsBuild, Cisco NetAcad, Great Learning Academy, Simplilearn Free "
        "SkillUp, LinkedIn Learning free trials). Each must be an object with title, provider, and "
        "a real https URL. "
        "Return ONLY valid JSON, no markdown, no prose. Schema: "
        '{ "readiness_score": <int 0-100>, '
        '"strengths": [<string>], '
        '"current_skills": [<string>], '
        '"missing_skills": [<string>], '
        '"strength_areas": [<string>], '
        '"improvement_areas": [<string>], '
        '"summary": <string, 2-3 sentences>, '
        '"roadmap": { "duration_months": <int>, "steps": [ '
        '  { "id": <string>, "month": <int>, "title": <string>, '
        '    "direction": <string, 1-2 sentences>, '
        '    "skills": [<string>], "projects": [<string>], '
        '    "portfolio": [<string>], '
        '    "resources": [ { "title": <string>, "url": <string, https URL> } ], '
        '    "free_certificates": [ { "title": <string>, "provider": <string>, "url": <string, https URL> } ] '
        '  } ] } }'
    )
    user = json.dumps(
        {
            "career": career_payload,
            "candidate": {
                "education_level": education,
                "field_of_study": field,
                "skills": user_skills,
                "interests": interests,
                "experience": resume.get("experience", []),
                "certifications": resume.get("certifications", []),
                "projects": resume.get("projects", []),
            },
        },
        indent=2,
    )

    result = await llm_json(system, user)

    # Ensure roadmap step ids are present
    roadmap = result.get("roadmap", {})
    for i, step in enumerate(roadmap.get("steps", [])):
        if not step.get("id"):
            step["id"] = f"step-{i+1}"

    analysis = {
        "career_id": payload.career_id,
        "career_title": career_title,
        "readiness_score": result.get("readiness_score", 0),
        "strengths": result.get("strengths", []),
        "current_skills": result.get("current_skills", user_skills),
        "missing_skills": result.get("missing_skills", []),
        "strength_areas": result.get("strength_areas", []),
        "improvement_areas": result.get("improvement_areas", []),
        "summary": result.get("summary", ""),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }

    await db.profiles.update_one(
        {"_id": payload.profile_id},
        {
            "$set": {
                "career_goal": payload.career_id,
                "analysis": analysis,
                "roadmap": roadmap,
                "progress": {},
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        },
    )

    return {"analysis": analysis, "roadmap": roadmap}


@api_router.post("/profile/{profile_id}/progress")
async def update_progress(profile_id: str, payload: ProgressUpdate):
    profile_doc = await db.profiles.find_one({"_id": profile_id})
    if not profile_doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    progress = profile_doc.get("progress") or {}
    progress[payload.step_id] = payload.completed
    await db.profiles.update_one(
        {"_id": profile_id},
        {"$set": {"progress": progress, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return {"progress": progress}


@api_router.get("/profile/{profile_id}/events")
async def get_events(profile_id: str):
    """Return upcoming webinars / programs / meetups relevant to the user's career + location."""
    profile_doc = await db.profiles.find_one({"_id": profile_id})
    if not profile_doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    career_id = profile_doc.get("career_goal")
    if not career_id:
        return {"events": []}
    career = get_career(career_id)
    career_title = career["title"] if career else (
        (profile_doc.get("analysis") or {}).get("career_title") or career_id
    )
    location = profile_doc.get("location") or "Online"
    country = profile_doc.get("country") or ""

    system = (
        "You recommend upcoming webinars, workshops, bootcamps and meetups for a learner. "
        "Return 5-7 realistic upcoming events for the given career and location. Mix online "
        "and in-person (or hybrid) events. Each event's register_url MUST be a real, useful "
        "search or listing URL on platforms like Meetup, Eventbrite, LinkedIn Events, "
        "Google Developer Groups, Coursera Live, HubSpot Academy Live, Udemy Free Live, "
        "Microsoft Reactor, Great Learning Academy, or the official platform's search page "
        "with pre-filled keywords + location. Do not fabricate specific event IDs; prefer "
        "search URLs (e.g. https://www.meetup.com/find/?keywords=digital+marketing&location=Bangalore). "
        "Return ONLY valid JSON: "
        '{ "events": [ '
        '  { "title": <string>, "date_hint": <string like "This Saturday", "Next week", "In 2 weeks">, '
        '    "mode": <"online"|"in-person"|"hybrid">, "location": <string>, '
        '    "description": <string, 1-2 sentences>, '
        '    "register_url": <string, https URL>, "cost": <"free"|"paid"> } ] }'
    )
    user = json.dumps(
        {
            "career": career_title,
            "user_location": location,
            "user_country": country,
        }
    )
    try:
        result = await llm_json(system, user)
    except HTTPException:
        return {"events": []}

    events = result.get("events", [])
    # cache on profile
    await db.profiles.update_one(
        {"_id": profile_id},
        {
            "$set": {
                "events": events,
                "events_generated_at": datetime.now(timezone.utc).isoformat(),
            }
        },
    )
    return {"events": events, "location": location}


app.include_router(api_router)

# ----------------------- Emergent Google Auth -----------------------
# REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"


async def get_current_user(
    request: Request,
    session_token: Optional[str] = Cookie(default=None),
):
    """Resolve current user via httpOnly cookie or Authorization Bearer token."""
    token = session_token
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not sess:
        raise HTTPException(status_code=401, detail="Invalid session")
    expires_at = sess["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    user = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


@api_router.post("/auth/session")
async def auth_session(request: Request, response: Response):
    """Exchange Emergent session_id (from URL fragment) for our httpOnly cookie."""
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    async with httpx.AsyncClient(timeout=15.0) as hc:
        r = await hc.get(EMERGENT_SESSION_URL, headers={"X-Session-ID": session_id})
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Emergent auth failed")
    data = r.json()
    email = data["email"]
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data.get("name"), "picture": data.get("picture")}},
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": data.get("name"),
            "picture": data.get("picture"),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    session_token = data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    response.set_cookie(
        "session_token", session_token,
        httponly=True, secure=True, samesite="none",
        path="/", max_age=7 * 24 * 3600,
    )
    return {"user_id": user_id, "email": email, "name": data.get("name"), "picture": data.get("picture")}


@api_router.get("/auth/me")
async def auth_me_route(user: dict = Depends(get_current_user)):
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user.get("name"),
        "picture": user.get("picture"),
    }


@api_router.post("/auth/logout")
async def auth_logout(response: Response, session_token: Optional[str] = Cookie(default=None)):
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# Re-register router so new /auth routes are picked up
app.router.routes = [r for r in app.router.routes if not (getattr(r, "path", "") or "").startswith("/api")]
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
