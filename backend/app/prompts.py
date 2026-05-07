import json


def build_research_prompt(prospect: str) -> str:
    return f"""
You are an AI sales research assistant for account executives.

Research this prospect using web search: {prospect}

Gather recent, specific, public information about:
- recent company news
- funding rounds or major financial events
- visible or commonly reported technology stack
- known security incidents, breaches, vulnerabilities, or cyber risk signals
- industry
- company size

If the input is a LinkedIn URL, treat it as a clue and search the public web for the company.
Do not invent facts. If a field is unknown or not publicly supported, use an empty list or "Unknown".
Prefer recent sources and include source URLs when available.
Keep the response concise: no more than 4 items per list, no more than 6 sources, and no item longer
than 25 words.

Return only valid JSON with this exact shape:
{{
  "company_name": "string",
  "industry": "string",
  "company_size": "string",
  "recent_news": ["string"],
  "funding_rounds": ["string"],
  "tech_stack": ["string"],
  "security_incidents": ["string"],
  "sources": [
    {{"title": "string", "url": "string"}}
  ]
}}
""".strip()


def build_combined_prompt(prospect: str) -> str:
    return f"""
You are an AI sales enablement assistant for account executives.

Research this prospect using web search, then generate sales content from that research:
{prospect}

Research requirements:
- recent company news
- funding rounds or major financial events
- visible or commonly reported technology stack
- known security incidents, breaches, vulnerabilities, or cyber risk signals
- industry
- company size

If the input is a LinkedIn URL, treat it as a clue and search the public web for the company.
Do not invent facts. If a field is unknown or not publicly supported, use an empty list or "Unknown".
Keep the research concise: no more than 3 items per list, no more than 4 sources, and no item longer
than 22 words.

Generation requirements:
- Write a concise personalized cold email that references real company context and positions a relevant cybersecurity solution.
- Write 5 discovery questions tailored to the company's situation.
- Write 3 likely objections this company might raise and how to handle them.
- Do not invent customer facts, breach details, funding events, or technology claims.
- If a detail is uncertain, frame it as a discovery angle.

Return only valid JSON with this exact shape:
{{
  "research": {{
    "company_name": "string",
    "industry": "string",
    "company_size": "string",
    "recent_news": ["string"],
    "funding_rounds": ["string"],
    "tech_stack": ["string"],
    "security_incidents": ["string"],
    "sources": [
      {{"title": "string", "url": "string"}}
    ]
  }},
  "outputs": {{
    "cold_email": "A concise, personalized cold email with subject line and body.",
    "discovery_questions": [
      "Question 1",
      "Question 2",
      "Question 3",
      "Question 4",
      "Question 5"
    ],
    "objections": [
      "Objection: ...\\nHandle: ...",
      "Objection: ...\\nHandle: ...",
      "Objection: ...\\nHandle: ..."
    ]
  }}
}}
""".strip()


def build_generation_prompt(prospect: str, research: dict) -> str:
    research_json = json.dumps(research, indent=2)
    return f"""
You are an AI sales enablement assistant for account executives.

Prospect input:
{prospect}

Use this research context:
{research_json}

Create personalized sales content that positions a relevant cybersecurity solution.
Use the provided research context for personalization. Do not invent customer facts, breach details,
funding events, or technology stack claims that are not in the research context. If a useful detail is
uncertain, phrase it as a hypothesis or discovery angle.
Keep the response concise and ready for a sales rep to use.

Return only valid JSON with this exact shape:
{{
  "cold_email": "A concise, personalized cold email with subject line and body.",
  "discovery_questions": [
    "Question 1",
    "Question 2",
    "Question 3",
    "Question 4",
    "Question 5"
  ],
  "objections": [
    "Objection: ...\\nHandle: ...",
    "Objection: ...\\nHandle: ...",
    "Objection: ...\\nHandle: ..."
  ]
}}
""".strip()
