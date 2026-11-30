import pytest
from app.services.ai_extractor import ai_extractor, extract_indian_price, detect_category_and_repair

def test_extract_indian_price():
    assert extract_indian_price("Plumber is asking ₹2,500") == 2500
    assert extract_indian_price("He says 1800 bol raha hai") == 1800
    assert extract_indian_price("charging Rs. 3000") == 3000
    assert extract_indian_price("2.5k for service") == 2500
    assert extract_indian_price("Anna 2500 kekkuraaru") == 2500

def test_detect_category_and_repair():
    cat, rep = detect_category_and_repair("kitchen sink pipe leak aagudhu full pipe change")
    assert cat == "plumbing"
    assert rep == "kitchen_sink_waste_pipe"

    cat, rep = detect_category_and_repair("AC servicing ke liye technician")
    assert cat == "ac_refrigeration"
    assert rep == "ac_service_deep_clean"

    cat, rep = detect_category_and_repair("electrician switchboard replacement")
    assert cat == "electrical"
    assert rep == "switchboard_replacement"

@pytest.mark.asyncio
async def test_ai_extractor_demonstration_scenario():
    text = "Anna, kitchen sink pipe leak aagudhu. Plumber vandhu full pipe change pannanum nu solraaru. ₹2,500 kekkuraaru. Is that reasonable?"
    result = await ai_extractor.extract_details(text)

    assert result["category"] == "plumbing"
    assert result["repair_type"] == "kitchen_sink_waste_pipe"
    assert result["quoted_amount"] == 2500
    assert "leak" in result["problem_description"].lower()
    assert "replacement" in result["technician_recommendation"].lower()
