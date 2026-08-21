"""Seed talent pool for KriyaHub: student innovators + skilled-trade workers."""

STUDENTS = [
    {
        "id": "s1", "type": "student", "name": "Aarav Menon", "initials": "AM",
        "role": "Embedded Systems Student", "org": "IIT Bombay", "location": "Mumbai",
        "skills": ["Arduino", "PCB Design", "Embedded C++"], "rate": 800,
        "availability": "Available now", "verified": True, "score": 94,
        "bio": "Final-year student who designs low-cost control boards; built a solar irrigation controller now used by 3 farms.",
        "image": "https://images.unsplash.com/photo-1745571479662-54a2ad1c747f?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
    {
        "id": "s2", "type": "student", "name": "Diya Sharma", "initials": "DS",
        "role": "Full-Stack Developer", "org": "VJTI", "location": "Pune",
        "skills": ["React", "Node.js", "MongoDB"], "rate": 900,
        "availability": "Available now", "verified": True, "score": 92,
        "bio": "Ships operator-friendly dashboards and apps; shipped 3 campus tools with real daily users.",
        "image": "https://images.pexels.com/photos/7869047/pexels-photo-7869047.jpeg?auto=compress&cs=tinysrgb&w=800",
    },
    {
        "id": "s3", "type": "student", "name": "Kabir Reddy", "initials": "KR",
        "role": "IoT & Robotics Builder", "org": "BITS Pilani", "location": "Hyderabad",
        "skills": ["ESP32", "IoT Sensors", "Python"], "rate": 850,
        "availability": "Available in 3 days", "verified": False, "score": 90,
        "bio": "Turns machines into connected devices with telemetry dashboards for shop-floor monitoring.",
        "image": "https://images.unsplash.com/photo-1736955637246-353cc1ecd548?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
    {
        "id": "s4", "type": "student", "name": "Ananya Iyer", "initials": "AI",
        "role": "ML & Data Engineer", "org": "IISc", "location": "Bengaluru",
        "skills": ["Python", "TensorFlow", "Data Viz"], "rate": 950,
        "availability": "Available now", "verified": True, "score": 93,
        "bio": "Builds predictive models and clean data pipelines; turns raw sensor logs into decisions.",
        "image": "https://images.unsplash.com/photo-1596496050756-93ba991aae15?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
    {
        "id": "s5", "type": "student", "name": "Rohan Gupta", "initials": "RG",
        "role": "Product & UX Designer", "org": "NID Ahmedabad", "location": "Ahmedabad",
        "skills": ["Figma", "UX Research", "Prototyping"], "rate": 750,
        "availability": "Available in 1 week", "verified": False, "score": 88,
        "bio": "Designs interfaces people on the floor actually want to use, grounded in field research.",
        "image": "https://images.unsplash.com/photo-1581092157699-83c90752400a?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
    {
        "id": "s6", "type": "student", "name": "Sara Khan", "initials": "SK",
        "role": "Firmware Engineer", "org": "COEP", "location": "Pune",
        "skills": ["Embedded C", "RTOS", "Debugging"], "rate": 880,
        "availability": "Available now", "verified": True, "score": 91,
        "bio": "Writes rock-solid firmware for time-critical hardware; loves squashing hard-to-find bugs.",
        "image": "https://images.pexels.com/photos/7869091/pexels-photo-7869091.jpeg?auto=compress&cs=tinysrgb&w=800",
    },
]

TRADES = [
    {
        "id": "t1", "type": "trade", "name": "Ravi Kulkarni", "initials": "RK",
        "role": "Fabrication Lead", "org": "Independent", "location": "Pune",
        "skills": ["MIG Welding", "CNC Basics", "Site Ops"], "rate": 950,
        "availability": "Available now", "verified": True, "score": 97,
        "bio": "8 years leading fabrication crews for industrial retrofits; specializes in rapid on-site iteration and safety-first builds.",
        "image": "https://images.unsplash.com/photo-1787008550565-912fdc7086dd?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
    {
        "id": "t2", "type": "trade", "name": "Meera Shah", "initials": "MS",
        "role": "Master Electrician", "org": "Independent", "location": "Bengaluru",
        "skills": ["Industrial Wiring", "Control Panels", "Safety Compliance"], "rate": 1000,
        "availability": "Available in 3 days", "verified": True, "score": 95,
        "bio": "Licensed electrician wiring control panels and power systems for small manufacturing units.",
        "image": "https://images.pexels.com/photos/37805995/pexels-photo-37805995.jpeg?auto=compress&cs=tinysrgb&w=800",
    },
    {
        "id": "t3", "type": "trade", "name": "Suresh Patil", "initials": "SP",
        "role": "CNC Machinist", "org": "Independent", "location": "Mumbai",
        "skills": ["Lathe", "Milling", "Tight Tolerancing"], "rate": 1100,
        "availability": "Available now", "verified": True, "score": 96,
        "bio": "Precision machinist producing tight-tolerance parts and jigs from a single drawing.",
        "image": "https://images.unsplash.com/photo-1740085565883-ceb868b9f053?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
    {
        "id": "t4", "type": "trade", "name": "Lakshmi Nair", "initials": "LN",
        "role": "Welder & Metalworker", "org": "Independent", "location": "Chennai",
        "skills": ["TIG Welding", "Sheet Metal", "Finishing"], "rate": 900,
        "availability": "Available now", "verified": True, "score": 93,
        "bio": "Clean-finish TIG welder and sheet-metal fabricator with an eye for durable, beautiful joints.",
        "image": "https://images.pexels.com/photos/5845916/pexels-photo-5845916.jpeg?auto=compress&cs=tinysrgb&w=800",
    },
    {
        "id": "t5", "type": "trade", "name": "Imran Sheikh", "initials": "IS",
        "role": "Carpenter & Joiner", "org": "Independent", "location": "Delhi",
        "skills": ["Woodworking", "Cabinetry", "CAD Cutlists"], "rate": 820,
        "availability": "Available in 1 week", "verified": False, "score": 89,
        "bio": "Bespoke carpenter turning CAD cutlists into precise enclosures, fixtures, and displays.",
        "image": "https://images.unsplash.com/photo-1645564977352-10a805bbdc1b?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
    {
        "id": "t6", "type": "trade", "name": "Ganesh Rao", "initials": "GR",
        "role": "Plumbing & Pipefitting", "org": "Independent", "location": "Pune",
        "skills": ["Pipefitting", "Hydraulics", "Installations"], "rate": 780,
        "availability": "Available now", "verified": True, "score": 90,
        "bio": "Handles fluid systems, hydraulics, and clean installs for workshop machinery and utilities.",
        "image": "https://images.unsplash.com/photo-1783323260502-e32dd5005a37?crop=entropy&cs=srgb&fm=jpg&w=800&q=85",
    },
]

ALL_TALENT = STUDENTS + TRADES
TALENT_BY_ID = {t["id"]: t for t in ALL_TALENT}
