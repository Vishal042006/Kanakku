import re
import json
from typing import Optional, Any
from app.config import settings

# Categories and keyword indicators (including Tamil, Hindi, Telugu, English loanwords)
CATEGORY_PATTERNS = {
    "plumbing": [
        r"plumb", r"sink", r"pipe", r"leak", r"tap", r"water", r"drain", r"flush", r"faucet",
        r"tank", r"kuzhai", r"thanni", r"olugudhu", r"pani", r"nal", r"chhed", r"cistern"
    ],
    "electrical": [
        r"electr", r"switch", r"socket", r"fan", r"mcb", r"fuse", r"wire", r"inverter",
        r"board", r"light", r"bulb", r"geyser", r"heater", r"shock", r"current", r"karan"
    ],
    "ac_refrigeration": [
        r"\bac\b", r"air\s*condition", r"split\s*ac", r"cooling", r"gas", r"refrigerat",
        r"fridge", r"compressor", r"ice", r"chilling", r"freon", r"foam\s*jet"
    ],
    "washing_machine": [
        r"wash", r"machine", r"drain\s*pump", r"spin", r"dryer", r"drum", r"pulsator"
    ],
    "carpentry": [
        r"carpent", r"door", r"lock", r"hinge", r"wood", r"furniture", r"table", r"chair",
        r"cupboard", r"wardrobe", r"drawer", r"channel", r"handle"
    ],
    "automobile": [
        r"bike", r"scooter", r"car", r"brake", r"motorcycle", r"servicing", r"engine\s*oil",
        r"activa", r"splendor", r"mechanic", r"puncture", r"bumper", r"dent"
    ],
    "painting": [
        r"paint", r"wall", r"putty", r"primer", r"emulsion", r"color", r"coating", r"whitewash"
    ],
    "appliance_installation": [
        r"tv", r"television", r"mount", r"wall\s*mount", r"\bro\b", r"purifier", r"filter",
        r"chimney", r"install"
    ]
}

REPAIR_TYPE_MAP = {
    "plumbing": [
        ("kitchen_sink_waste_pipe", [r"sink", r"waste\s*pipe", r"kitchen", r"sink\s*pipe", r"drain\s*pipe", r"bottle\s*trap"]),
        ("tap_replacement", [r"tap", r"faucet", r"bibcock", r"pillar\s*cock", r"angle\s*valve"]),
        ("flush_tank_repair", [r"flush", r"cistern", r"syphon", r"ball\s*valve", r"toilet\s*tank"]),
        ("drain_unclog", [r"unclog", r"block", r"choke", r"drain", r"jam", r"stuck", r"adaipu"])
    ],
    "electrical": [
        ("switchboard_replacement", [r"switchboard", r"board", r"switch\s*board", r"modular"]),
        ("fan_capacitor_replacement", [r"fan", r"capacitor", r"speed", r"slow", r"regulator"]),
        ("mcb_replacement", [r"mcb", r"breaker", r"tripping", r"fuse"]),
        ("geyser_element_replacement", [r"geyser", r"water\s*heater", r"heating\s*element", r"coil"])
    ],
    "ac_refrigeration": [
        ("ac_service_deep_clean", [r"service", r"cleaning", r"foam", r"jet", r"wash"]),
        ("ac_gas_refill", [r"gas", r"leak", r"refrigerant", r"r32", r"r410", r"cooling\s*low"]),
        ("ac_pcb_repair", [r"pcb", r"board", r"circuit", r"motherboard", r"outdoor\s*unit\s*pcb"]),
        ("fridge_thermostat_relay", [r"fridge", r"refrigerator", r"relay", r"thermostat", r"clicking", r"not\s*cooling"])
    ],
    "washing_machine": [
        ("wm_drain_pump_replacement", [r"drain\s*pump", r"water\s*not\s*draining", r"oe\s*error", r"drain"]),
        ("wm_motor_replacement", [r"motor", r"spin\s*motor", r"wash\s*motor", r"not\s*spinning"])
    ],
    "carpentry": [
        ("door_lock_replacement", [r"lock", r"handle", r"mortise", r"latch", r"key"]),
        ("hydraulic_hinge_replacement", [r"hinge", r"channel", r"soft\s*close", r"cabinet", r"cupboard"])
    ],
    "automobile": [
        ("two_wheeler_general_service", [r"general\s*service", r"oil\s*change", r"periodic", r"engine\s*oil"]),
        ("two_wheeler_brake_shoe", [r"brake", r"brake\s*shoe", r"brake\s*pad", r"disc"])
    ],
    "painting": [
        ("single_room_repaint", [r"room", r"wall", r"repaint", r"bedroom", r"emulsion"])
    ],
    "appliance_installation": [
        ("tv_wall_mount_installation", [r"tv", r"television", r"bracket", r"mount", r"wall\s*mount"]),
        ("ro_service_filter_change", [r"ro", r"purifier", r"filter", r"candle", r"water\s*purifier"])
    ]
}

def extract_indian_price(text: str) -> Optional[int]:
    """Extracts quoted price from Indian speech/text (handles ₹, Rs, INR, 2500, 2.5k, etc.)"""
    clean_text = text.replace(",", "")
    
    # Check for formats like "2.5k", "3k"
    k_match = re.search(r'(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*k\b', clean_text, re.IGNORECASE)
    if k_match:
        try:
            return int(float(k_match.group(1)) * 1000)
        except ValueError:
            pass

    # Check for direct price mentions: ₹2500, Rs. 2,500, 2500 rupees, 2500 kekkuraaru, etc.
    patterns = [
        r'(?:₹|rs\.?|inr)\s*(\d{2,6})\b',
        r'\b(\d{3,6})\s*(?:rupees?|rs\.?|kekkuraaru|bol\s*raha|mang\s*raha|charging|quoted)\b',
        r'\b(\d{3,6})\s*(?:/-)?\b'
    ]
    for pattern in patterns:
        matches = re.findall(pattern, clean_text, re.IGNORECASE)
        if matches:
            # Pick highest reasonable service price found (filter out years like 2026)
            for m in reversed(matches):
                val = int(m)
                if val not in [2024, 2025, 2026, 2027] and 50 <= val <= 250000:
                    return val
    return None

def detect_category_and_repair(text: str) -> tuple[str, str]:
    text_lower = text.lower()
    
    # 1. Detect Category
    category_scores = {}
    for cat, patterns in CATEGORY_PATTERNS.items():
        score = sum(1 for p in patterns if re.search(r'\b' + p + r'\b', text_lower) or re.search(p, text_lower))
        if score > 0:
            category_scores[cat] = score
            
    best_category = max(category_scores.items(), key=lambda x: x[1])[0] if category_scores else "plumbing"
    
    # 2. Detect Specific Repair Type
    repair_options = REPAIR_TYPE_MAP.get(best_category, [])
    best_repair_type = repair_options[0][0] if repair_options else f"{best_category}_general_repair"
    
    best_score = 0
    for r_type, patterns in repair_options:
        score = sum(1 for p in patterns if re.search(p, text_lower))
        if score > best_score:
            best_score = score
            best_repair_type = r_type
            
    return best_category, best_repair_type

class AIExtractor:
    async def extract_details(self, user_text: str, conversation_history: list[dict[str, Any]] = None) -> dict[str, Any]:
        """
        Extracts structured service consultation details.
        Attempts LLM (Gemini/OpenAI) if keys are provided, otherwise falls back to
        the robust native Indian NLP extraction engine.
        """
        combined_text = user_text
        if conversation_history:
            history_text = " ".join([m.get("content", "") for m in conversation_history])
            combined_text = f"{history_text} {user_text}"

        # If Gemini API key is configured, attempt real Gemini structured extraction
        if settings.GEMINI_API_KEY:
            try:
                from google import genai
                client = genai.Client(api_key=settings.GEMINI_API_KEY)
                prompt = f"""
                You are KANAKKU, an AI service-cost auditor for India.
                Extract details from this customer inquiry: "{combined_text}"
                Return strictly JSON matching this structure:
                {{
                  "category": "plumbing" | "electrical" | "ac_refrigeration" | "washing_machine" | "carpentry" | "automobile" | "painting" | "appliance_installation",
                  "repair_type": "kitchen_sink_waste_pipe" | "tap_replacement" | "switchboard_replacement" | "ac_gas_refill" | "ac_service_deep_clean" | "etc",
                  "quoted_amount": int or null,
                  "labour_charges": int or null,
                  "material_charges": int or null,
                  "labour_included": bool,
                  "problem_description": str,
                  "technician_recommendation": str,
                  "missing_information": list of str
                }}
                """
                response = client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=prompt,
                    config={'response_mime_type': 'application/json'}
                )
                if response.text:
                    data = json.loads(response.text)
                    return data
            except Exception as e:
                # Graceful fallback to native intelligent rule engine
                pass

        # Native Intelligent Indian NLP Engine
        category, repair_type = detect_category_and_repair(combined_text)
        quoted_price = extract_indian_price(combined_text)
        
        # Check missing information
        missing = []
        if quoted_price is None:
            missing.append("quoted_amount")
            
        if "full" in combined_text.lower() or "complete" in combined_text.lower() or "replace" in combined_text.lower():
            recommendation = "Full replacement of components recommended by technician"
        elif "service" in combined_text.lower() or "clean" in combined_text.lower():
            recommendation = "Cleaning and general servicing recommended"
        else:
            recommendation = "Inspection and component replacement"
            
        # Detect if parts or labour are clarified
        labour_included = True
        if "material" in combined_text.lower() and "labour" in combined_text.lower():
            pass
        elif quoted_price is not None:
            missing.append("materials_included_confirmation")
            
        problem_desc = user_text
        if "leak" in combined_text.lower():
            problem_desc = "Water leakage observed"
        elif "slow" in combined_text.lower() or "not working" in combined_text.lower() or "trip" in combined_text.lower():
            problem_desc = "Equipment malfunction or performance degradation"

        return {
            "category": category,
            "repair_type": repair_type,
            "quoted_amount": quoted_price,
            "labour_charges": None,
            "material_charges": None,
            "labour_included": labour_included,
            "problem_description": problem_desc,
            "technician_recommendation": recommendation,
            "location": "Chennai / Metro",
            "missing_information": missing
        }

ai_extractor = AIExtractor()
