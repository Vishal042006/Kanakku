from fastapi import APIRouter

router = APIRouter(prefix="/api/categories", tags=["categories"])

CATEGORIES_INFO = [
    {
        "id": "plumbing",
        "name": "Plumbing",
        "name_local": {
            "ta": "பிளம்பிங் & குழாய் வேலை",
            "hi": "प्लंबिंग और नल मरम्मत",
            "te": "ప్లంబింగ్ & పైప్ రిపేర్"
        },
        "icon": "Wrench",
        "repairs": [
            {"id": "kitchen_sink_waste_pipe", "name": "Kitchen Sink Waste Pipe Replacement"},
            {"id": "tap_replacement", "name": "Tap / Faucet Replacement"},
            {"id": "flush_tank_repair", "name": "Flush Tank Mechanism Repair"},
            {"id": "drain_unclog", "name": "Drain & Sink Clog Removal"}
        ]
    },
    {
        "id": "electrical",
        "name": "Electrical",
        "name_local": {
            "ta": "மின்சார வேலை",
            "hi": "इलेक्ट्रिकल मरम्मत",
            "te": "ఎలక్ట్రికల్ పనులు"
        },
        "icon": "Zap",
        "repairs": [
            {"id": "switchboard_replacement", "name": "Modular Switchboard Replacement"},
            {"id": "fan_capacitor_replacement", "name": "Ceiling Fan Speed / Capacitor Fix"},
            {"id": "mcb_replacement", "name": "MCB / Breaker Replacement"},
            {"id": "geyser_element_replacement", "name": "Geyser Element & Thermostat"}
        ]
    },
    {
        "id": "ac_refrigeration",
        "name": "AC & Refrigeration",
        "name_local": {
            "ta": "ஏசி & பிரிட்ஜ் பழுது",
            "hi": "एसी और फ्रिज मरम्मत",
            "te": "ఏసీ & ఫ్రిజ్ రిపేర్"
        },
        "icon": "Snowflake",
        "repairs": [
            {"id": "ac_service_deep_clean", "name": "Split AC Foam Jet Deep Clean"},
            {"id": "ac_gas_refill", "name": "AC Gas Leakage Fix & Refill"},
            {"id": "ac_pcb_repair", "name": "Inverter AC PCB Motherboard Repair"},
            {"id": "fridge_thermostat_relay", "name": "Refrigerator Relay & Thermostat"}
        ]
    },
    {
        "id": "washing_machine",
        "name": "Washing Machine",
        "name_local": {
            "ta": "வாஷிங் மெஷின் பழுது",
            "hi": "वॉशिंग मशीन मरम्मत",
            "te": "వాషింగ్ మెషిన్ రిపేర్"
        },
        "icon": "Layers",
        "repairs": [
            {"id": "wm_drain_pump_replacement", "name": "Drain Pump Replacement"},
            {"id": "wm_motor_replacement", "name": "Wash / Spin Motor Replacement"}
        ]
    },
    {
        "id": "carpentry",
        "name": "Carpentry",
        "name_local": {
            "ta": "மர வேலை / தச்சு",
            "hi": "बढ़ईगीरी व फर्नीचर",
            "te": "వడ్రంగి పనులు"
        },
        "icon": "Hammer",
        "repairs": [
            {"id": "door_lock_replacement", "name": "Mortise Door Lock Replacement"},
            {"id": "hydraulic_hinge_replacement", "name": "Cabinet Hydraulic Hinge Pair"}
        ]
    },
    {
        "id": "automobile",
        "name": "Automobile & Two-Wheeler",
        "name_local": {
            "ta": "இருசக்கர வாகனம் / பைக்",
            "hi": "बाइक व स्कूटी मरम्मत",
            "te": "బైక్ & స్కూటర్ సర్వీస్"
        },
        "icon": "Bike",
        "repairs": [
            {"id": "two_wheeler_general_service", "name": "Periodic General Service"},
            {"id": "two_wheeler_brake_shoe", "name": "Brake Shoe / Pad Replacement"}
        ]
    },
    {
        "id": "painting",
        "name": "Painting & Maintenance",
        "name_local": {
            "ta": "பெயிண்டிங்",
            "hi": "पुताई व पेंटिंग",
            "te": "పెయింటింగ్"
        },
        "icon": "Paintbrush",
        "repairs": [
            {"id": "single_room_repaint", "name": "Single Room 2-Coat Emulsion"}
        ]
    },
    {
        "id": "appliance_installation",
        "name": "Appliance Installation",
        "name_local": {
            "ta": "டிவி & ஃபில்டர் பொருத்துதல்",
            "hi": "उपकरण इंस्टॉलेशन",
            "te": "హోమ్ అప్లయన్స్ ఇన్‌స్టాలేషన్"
        },
        "icon": "Tv",
        "repairs": [
            {"id": "tv_wall_mount_installation", "name": "LED TV Wall Mount Installation"},
            {"id": "ro_service_filter_change", "name": "RO Purifier Filter Kit Change"}
        ]
    }
]

@router.get("")
async def get_categories():
    return CATEGORIES_INFO
