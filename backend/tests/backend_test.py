"""Backend API tests for George & Milton (FastAPI + MongoDB).

Covers:
- GET /api/ health/root
- POST /api/contact - happy path (persists to Mongo, email_sent=False since RESEND_API_KEY empty)
- GET /api/contact - list ordering (most recent first)
- POST /api/contact - validation (invalid email, short message)
"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL')
if not BASE_URL:
    # Fallback: read directly from /app/frontend/.env
    try:
        with open('/app/frontend/.env') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    BASE_URL = line.split('=', 1)[1].strip().strip('"').strip("'")
                    break
    except FileNotFoundError:
        pass

assert BASE_URL, "REACT_APP_BACKEND_URL is required for backend tests"
BASE_URL = BASE_URL.rstrip('/')


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------------- Root ----------------
class TestRoot:
    def test_root_returns_expected_message(self, api):
        r = api.get(f"{BASE_URL}/api/", timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data == {"message": "George & Milton API"}


# ---------------- Contact: happy path & persistence ----------------
class TestContactCreateAndList:
    unique_marker = f"TEST_{uuid.uuid4().hex[:10]}"
    created_id = None

    def test_create_contact_inquiry_persists(self, api):
        payload = {
            "name": f"{self.unique_marker} Tester",
            "email": f"tester+{self.unique_marker.lower()}@example.com",
            "company": "TEST_Acme Corp",
            "message": f"Hello, this is a test message {self.unique_marker} with sufficient length.",
        }
        r = api.post(f"{BASE_URL}/api/contact", json=payload, timeout=20)
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
        data = r.json()

        # Structure
        for key in ("id", "name", "email", "company", "message", "created_at", "email_sent"):
            assert key in data, f"missing key {key} in response {data}"

        # id is a uuid string
        assert isinstance(data["id"], str)
        uuid.UUID(data["id"])  # will raise if invalid

        # Values
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["company"] == payload["company"]
        assert data["message"] == payload["message"]

        # email_sent must be False because RESEND_API_KEY is empty
        assert data["email_sent"] is False, "email_sent should be False when RESEND_API_KEY is empty"

        # created_at ISO string
        assert isinstance(data["created_at"], str) and "T" in data["created_at"]

        # persist id for next test
        TestContactCreateAndList.created_id = data["id"]

    def test_list_contact_inquiries_includes_created(self, api):
        assert TestContactCreateAndList.created_id, "previous create test must have succeeded"
        r = api.get(f"{BASE_URL}/api/contact", timeout=20)
        assert r.status_code == 200, r.text
        items = r.json()
        assert isinstance(items, list) and len(items) >= 1

        ids = [i.get("id") for i in items]
        assert TestContactCreateAndList.created_id in ids, "created inquiry not returned by GET /api/contact"

        # Most recent first — top item created_at >= second's
        if len(items) >= 2:
            assert items[0]["created_at"] >= items[1]["created_at"], "list not sorted desc by created_at"

        # No _id (Mongo ObjectId) leakage
        for i in items[:5]:
            assert "_id" not in i


# ---------------- Contact: validation ----------------
class TestContactValidation:
    def test_invalid_email_returns_422(self, api):
        payload = {
            "name": "TEST_ValidatorUser",
            "email": "not-an-email",
            "company": "TEST_Co",
            "message": "This is a message with sufficient length for validation.",
        }
        r = api.post(f"{BASE_URL}/api/contact", json=payload, timeout=15)
        assert r.status_code == 422, f"Expected 422 for invalid email, got {r.status_code}: {r.text}"

    def test_short_message_returns_422(self, api):
        payload = {
            "name": "TEST_ShortMsgUser",
            "email": "valid@example.com",
            "company": "TEST_Co",
            "message": "short",  # < 10 chars
        }
        r = api.post(f"{BASE_URL}/api/contact", json=payload, timeout=15)
        assert r.status_code == 422, f"Expected 422 for short message, got {r.status_code}: {r.text}"

    def test_missing_required_fields_returns_422(self, api):
        r = api.post(f"{BASE_URL}/api/contact", json={"name": "Only Name"}, timeout=15)
        assert r.status_code == 422

    def test_optional_company_allowed(self, api):
        payload = {
            "name": "TEST_NoCompanyUser",
            "email": "nocompany@example.com",
            "message": "Message without a company field, but long enough.",
        }
        r = api.post(f"{BASE_URL}/api/contact", json=payload, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["company"] in (None, "")
        assert data["email_sent"] is False
