from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import asyncio
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import resend


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Resend configuration
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '').strip()
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'hello@georgeandmilton.com')

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

# Configure logging early (before route handlers reference `logger`)
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)

app = FastAPI(title="George & Milton API")
api_router = APIRouter(prefix="/api")


# --- Models ---
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class ContactInquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    company: Optional[str] = None
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    email_sent: bool = False


class ContactInquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    company: Optional[str] = Field(default=None, max_length=160)
    message: str = Field(min_length=10, max_length=4000)


# --- Routes ---
@api_router.get("/")
async def root():
    return {"message": "George & Milton API"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


def _build_inquiry_html(inquiry: ContactInquiry) -> str:
    return f"""
    <table width="100%" cellpadding="0" cellspacing="0" style="font-family: Helvetica, Arial, sans-serif; background:#0A0A0A; color:#FFFFFF; padding:32px;">
      <tr><td>
        <p style="letter-spacing:0.2em; text-transform:uppercase; color:#0055FF; font-size:12px; margin:0 0 16px;">New Inquiry — George &amp; Milton</p>
        <h2 style="font-size:24px; margin:0 0 24px; color:#FFFFFF;">Message from {inquiry.name}</h2>
        <table cellpadding="8" cellspacing="0" style="width:100%; border-collapse:collapse; color:#A3A3A3;">
          <tr><td style="border-bottom:1px solid rgba(255,255,255,0.1); width:120px;">Name</td><td style="border-bottom:1px solid rgba(255,255,255,0.1); color:#FFFFFF;">{inquiry.name}</td></tr>
          <tr><td style="border-bottom:1px solid rgba(255,255,255,0.1);">Email</td><td style="border-bottom:1px solid rgba(255,255,255,0.1); color:#FFFFFF;">{inquiry.email}</td></tr>
          <tr><td style="border-bottom:1px solid rgba(255,255,255,0.1);">Company</td><td style="border-bottom:1px solid rgba(255,255,255,0.1); color:#FFFFFF;">{inquiry.company or '—'}</td></tr>
        </table>
        <p style="margin:24px 0 8px; color:#A3A3A3; text-transform:uppercase; letter-spacing:0.2em; font-size:12px;">Message</p>
        <p style="color:#FFFFFF; line-height:1.6; white-space:pre-wrap; font-size:15px;">{inquiry.message}</p>
        <p style="margin-top:32px; color:#737373; font-size:12px;">Received {inquiry.created_at.isoformat()}</p>
      </td></tr>
    </table>
    """


@api_router.post("/contact", response_model=ContactInquiry)
async def create_contact_inquiry(payload: ContactInquiryCreate):
    inquiry = ContactInquiry(**payload.model_dump())

    email_sent = False
    if RESEND_API_KEY:
        try:
            params = {
                "from": SENDER_EMAIL,
                "to": [ADMIN_EMAIL],
                "reply_to": inquiry.email,
                "subject": f"New Inquiry — {inquiry.name}",
                "html": _build_inquiry_html(inquiry),
            }
            await asyncio.to_thread(resend.Emails.send, params)
            email_sent = True
        except Exception as e:
            logger.error(f"Resend send failed: {e}")

    inquiry.email_sent = email_sent
    doc = inquiry.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.contact_inquiries.insert_one(doc)
    return inquiry


@api_router.get("/contact", response_model=List[ContactInquiry])
async def list_contact_inquiries():
    docs = await db.contact_inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        if isinstance(d.get('created_at'), str):
            d['created_at'] = datetime.fromisoformat(d['created_at'])
    return docs


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
