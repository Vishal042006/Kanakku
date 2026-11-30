import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database import init_db, async_session_maker
from app.data.seed_benchmarks import seed_benchmarks

@pytest_asyncio.fixture(autouse=True)
async def setup_test_db():
    await init_db()
    async with async_session_maker() as session:
        await seed_benchmarks(session)

@pytest.mark.asyncio
async def test_health_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

@pytest.mark.asyncio
async def test_categories_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/categories")
        assert response.status_code == 200
        cats = response.json()
        assert len(cats) >= 8
        cat_ids = [c["id"] for c in cats]
        assert "plumbing" in cat_ids
        assert "electrical" in cat_ids
        assert "ac_refrigeration" in cat_ids

@pytest.mark.asyncio
async def test_chat_query_demonstration_scenario():
    payload = {
        "message": "Anna, kitchen sink pipe leak aagudhu. Plumber vandhu full pipe change pannanum nu solraaru. ₹2,500 kekkuraaru. Is that reasonable?",
        "language": "ta",
        "city": "Chennai"
    }
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.post("/api/chat/query", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        # Verify extraction and analysis
        assert "conversation_id" in data
        assert data["extracted_data"]["category"] == "plumbing"
        assert data["extracted_data"]["quoted_amount"] == 2500
        
        # Verify pricing analysis report
        analysis = data["analysis"]
        assert analysis is not None
        assert analysis["quoted_amount"] == 2500
        assert analysis["price_classification"] == "above_range"
        assert analysis["indicative_high"] == 1400
        assert analysis["price_difference"] == 1100
        assert len(analysis["questions_to_ask"]) >= 3

@pytest.mark.asyncio
async def test_agreements_crud_and_bill_comparison():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # 1. Create Agreement
        agr_payload = {
            "provider_name": "Murugan Plumbing Works",
            "provider_phone": "+91 98401 23456",
            "category": "plumbing",
            "repair_summary": "Kitchen sink waste pipe and bottle trap replacement",
            "agreed_amount": 1200,
            "labour_included": True,
            "materials_included": True,
            "date": "2026-11-30",
            "warranty_period": "3 months"
        }
        res_create = await client.post("/api/agreements", json=agr_payload)
        assert res_create.status_code == 200
        agr = res_create.json()
        agr_id = agr["id"]
        assert agr["agreed_amount"] == 1200

        # 2. Compare Final Bill with Discrepancy (e.g. ₹1,800 instead of ₹1,200)
        bill_payload = {
            "agreement_id": agr_id,
            "final_amount": 1800,
            "line_items": [
                {"name": "Waste pipe & trap", "cost": 1200},
                {"name": "Emergency visit fee", "cost": 600}
            ],
            "notes": "Technician charged extra ₹600 for visit."
        }
        res_compare = await client.post("/api/agreements/compare-bill", json=bill_payload)
        assert res_compare.status_code == 200
        comp = res_compare.json()
        assert comp["agreed_amount"] == 1200
        assert comp["final_amount"] == 1800
        assert comp["difference"] == 600
        assert comp["verdict"] == "significant_discrepancy"
        assert len(comp["discrepancies"]) > 0
