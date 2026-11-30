import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.database import Base
from app.data.seed_benchmarks import seed_benchmarks
from app.services.pricing_engine import pricing_engine
from app.services.repair_explainer import repair_explainer
from app.services.bill_comparator import bill_comparator

@pytest_asyncio.fixture
async def db_session():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", echo=False)
    async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        await seed_benchmarks(session)
        yield session

    await engine.dispose()

@pytest.mark.asyncio
async def test_pricing_evaluation(db_session):
    # Kitchen sink pipe benchmark range is ~₹650 to ₹1,400
    # A quote of ₹2,500 must be classified as above_range
    eval_2500 = await pricing_engine.evaluate_quote(
        session=db_session,
        category="plumbing",
        repair_type="kitchen_sink_waste_pipe",
        quoted_amount=2500
    )
    assert eval_2500["classification"] == "above_range"
    assert eval_2500["price_difference"] == 2500 - eval_2500["indicative_high"]
    assert eval_2500["indicative_high"] == 1400

    # A quote of ₹900 must be within_range
    eval_900 = await pricing_engine.evaluate_quote(
        session=db_session,
        category="plumbing",
        repair_type="kitchen_sink_waste_pipe",
        quoted_amount=900
    )
    assert eval_900["classification"] == "within_range"
    assert eval_900["price_difference"] == 0

def test_repair_explainer():
    pricing_data = {
        "indicative_low": 650,
        "indicative_high": 1400,
        "classification": "above_range"
    }
    explanation = repair_explainer.explain_repair(
        category="plumbing",
        repair_type="kitchen_sink_waste_pipe",
        problem_description="Sink leaking",
        technician_recommendation="Change pipe",
        quoted_amount=2500,
        pricing_data=pricing_data
    )
    assert len(explanation["questions_to_ask"]) >= 3
    assert "necessity_assessment" in explanation
    assert "alternatives" in explanation

def test_bill_comparator():
    # Exactly matching agreement
    res_exact = bill_comparator.compare_bill(agreed_amount=1500, final_amount=1500)
    assert res_exact["verdict"] == "matches_agreement"
    assert res_exact["difference"] == 0

    # Minor variance (less than 10%)
    res_minor = bill_comparator.compare_bill(agreed_amount=1500, final_amount=1600)
    assert res_minor["verdict"] == "minor_variance"
    assert res_minor["difference"] == 100

    # Significant discrepancy (>10%)
    res_discrepancy = bill_comparator.compare_bill(agreed_amount=1500, final_amount=2400)
    assert res_discrepancy["verdict"] == "significant_discrepancy"
    assert res_discrepancy["difference"] == 900
    assert len(res_discrepancy["discrepancies"]) > 0
