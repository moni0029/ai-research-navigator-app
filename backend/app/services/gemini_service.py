import json
import os
import re

from dotenv import load_dotenv
from google import genai
from google.genai import types


# ---------------------------------------------------------
# CONFIGURATION
# ---------------------------------------------------------

load_dotenv()

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")


def get_gemini_client():
    """Create Gemini API client."""

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is missing. "
            "Add it to your backend/.env file."
        )

    return genai.Client(api_key=api_key)


def generate_ai_text(
    prompt: str,
    max_output_tokens: int = 1500
) -> str:
    """Generate text using Gemini."""

    if not prompt or not prompt.strip():
        raise ValueError("The AI prompt cannot be empty.")

    client = get_gemini_client()

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.3,
            max_output_tokens=max_output_tokens,
        ),
    )

    generated_text = response.text

    if not generated_text or not generated_text.strip():
        raise RuntimeError(
            "Gemini returned an empty response."
        )

    return generated_text.strip()


# ---------------------------------------------------------
# JSON HELPER
# ---------------------------------------------------------

def _parse_ai_json(response: str, label: str) -> dict:
    """Safely parse JSON returned by Gemini."""

    cleaned = (response or "").strip()

    if cleaned.startswith("```"):
        cleaned = re.sub(
            r"^```(?:json)?\s*",
            "",
            cleaned,
            flags=re.IGNORECASE
        )

        cleaned = re.sub(
            r"\s*```$",
            "",
            cleaned
        )

    try:
        result = json.loads(cleaned)

    except json.JSONDecodeError as exc:
        raise RuntimeError(
            f"Gemini returned an invalid {label} format."
        ) from exc

    if not isinstance(result, dict):
        raise RuntimeError(
            f"Gemini returned an invalid {label} response."
        )

    return result


# ---------------------------------------------------------
# AI SUMMARY
# ---------------------------------------------------------

def summarize_text(text: str) -> str:

    if not text or not text.strip():
        raise ValueError(
            "No paper text was provided for summarization."
        )

    prompt = f"""
You are an academic research assistant.

Summarize the following research paper information.

Use these sections:

## Research Problem

## Proposed Method

## Main Findings

## Conclusion

Rules:
- Use only information from the supplied text.
- Do not invent experimental results.
- Do not invent datasets or findings.
- If information is unavailable, say it is not specified.
- Use clear academic language.

Research paper:
{text}
"""

    return generate_ai_text(
        prompt,
        max_output_tokens=1200
    )


# ---------------------------------------------------------
# RESEARCH GAP ANALYSIS
# ---------------------------------------------------------

def find_research_gap(text: str) -> str:

    if not text or not text.strip():
        raise ValueError(
            "No paper text was provided for research-gap analysis."
        )

    prompt = f"""
You are an academic AI research assistant.

Analyze the following research paper information.

Return Markdown using these sections:

## Existing Work

## Current Limitations

## Research Gaps

## Future Directions

## Suggested Research Projects

Instructions:
- Base your analysis on the supplied information.
- Distinguish stated limitations from inferred gaps.
- Do not invent experiments, datasets, or results.
- Explain when information is unavailable.
- Suggest specific and feasible research projects.
- Return only the Markdown analysis.

Research paper:
{text}
"""

    return generate_ai_text(
        prompt,
        max_output_tokens=1800
    )


# ---------------------------------------------------------
# LITERATURE REVIEW GENERATOR
# ---------------------------------------------------------

def generate_literature_review(papers) -> str:

    if not papers:
        raise ValueError(
            "At least one paper is required."
        )

    paper_sections = []

    for index, paper in enumerate(papers, start=1):

        title = paper.get("title") or "Unknown"

        authors = paper.get("authors", [])

        if isinstance(authors, list):
            authors = ", ".join(
                str(author) for author in authors
            )

        published = (
            paper.get("published")
            or paper.get("year")
            or "Unknown"
        )

        abstract = (
            paper.get("summary")
            or paper.get("abstract")
            or ""
        )

        paper_sections.append(
            f"""
PAPER {index}

Title:
{title}

Authors:
{authors}

Publication year:
{published}

Abstract:
{abstract}

----------------------------------------
"""
        )

    paper_context = "\n".join(paper_sections)

    prompt = f"""
You are an academic research assistant helping a
Computer Science student prepare a scientific literature review.

Analyze only the research papers supplied below.

Do not invent:
- Datasets
- Results
- Methods
- Citations
- Authors
- Publication details
- Research findings

If information is unavailable, write:
"Not specified in the available paper information."

Use exactly these sections:

# Literature Review

## 1. Research Context

## 2. Research Problems

## 3. Methodological Landscape

## 4. Dataset and Experimental Analysis

## 5. Key Findings

## 6. Comparative Analysis

## 7. Limitations

## 8. Research Gaps

## 9. Future Research Directions

## 10. Conclusion

Additional instructions:
- Write in academic language.
- Do not create fake citations.
- Refer to papers as Paper 1, Paper 2, etc.
- Do not claim findings absent from the supplied information.
- Return only the literature review.

PAPERS:

{paper_context}
"""

    return generate_ai_text(
        prompt,
        max_output_tokens=3500
    )


# ---------------------------------------------------------
# KEYWORD EXTRACTION
# ---------------------------------------------------------

def extract_research_keywords(text: str) -> list[str]:

    if not text or not text.strip():
        raise ValueError(
            "No paper text was provided for keyword extraction."
        )

    prompt = f"""
You are an expert academic research assistant.

Extract between 5 and 15 important research keywords.

Identify:
- Main research topics
- Technical concepts
- Algorithms and models
- Methodologies
- Application domains

Rules:
- Use only the supplied information.
- Avoid generic words.
- Avoid duplicate keywords.
- Do not invent concepts.
- Return ONLY a valid JSON array of strings.

Research paper:
{text}
"""

    response = generate_ai_text(
        prompt,
        max_output_tokens=500
    )

    cleaned = response.strip()

    if cleaned.startswith("```"):
        cleaned = re.sub(
            r"^```(?:json)?\s*",
            "",
            cleaned,
            flags=re.IGNORECASE
        )

        cleaned = re.sub(r"\s*```$", "", cleaned)

    try:
        keywords = json.loads(cleaned)

    except json.JSONDecodeError as exc:
        raise RuntimeError(
            "Gemini returned an invalid keyword format."
        ) from exc

    if not isinstance(keywords, list):
        raise RuntimeError(
            "Gemini did not return a valid keyword list."
        )

    result = []
    seen = set()

    for keyword in keywords:

        if not isinstance(keyword, str):
            continue

        keyword = keyword.strip()

        if keyword and keyword.lower() not in seen:
            result.append(keyword)
            seen.add(keyword.lower())

    if not result:
        raise RuntimeError(
            "No valid research keywords were extracted."
        )

    return result[:15]


# ---------------------------------------------------------
# METHODOLOGY DETECTION
# ---------------------------------------------------------

def extract_research_methodology(text: str) -> dict:

    if not text or not text.strip():
        raise ValueError(
            "No paper text was provided for methodology detection."
        )

    prompt = f"""
You are an expert academic research methodology analyst.

Analyze the supplied research paper information.

Return ONLY valid JSON using this structure:

{{
    "research_methodology": "Description",
    "algorithms_and_models": [],
    "frameworks_and_tools": [],
    "training_and_testing_approach": "Description",
    "evaluation_metrics": [],
    "methodology_explanation": "Explanation"
}}

Rules:
1. Use only information supported by the text.
2. Do not invent algorithms or models.
3. Do not invent frameworks or tools.
4. Do not invent training configurations.
5. Do not invent evaluation metrics.
6. Use empty arrays when information is unavailable.
7. Clearly explain missing information.
8. Return valid JSON only.

Research paper:
{text}
"""

    response = generate_ai_text(
        prompt,
        max_output_tokens=1800
    )

    result = _parse_ai_json(
        response,
        "methodology"
    )

    list_fields = [
        "algorithms_and_models",
        "frameworks_and_tools",
        "evaluation_metrics",
    ]

    string_fields = [
        "research_methodology",
        "training_and_testing_approach",
        "methodology_explanation",
    ]

    for field in list_fields:

        value = result.get(field, [])

        if not isinstance(value, list):
            value = []

        result[field] = [
            str(item).strip()
            for item in value
            if str(item).strip()
        ]

    for field in string_fields:

        if not isinstance(result.get(field), str):
            result[field] = (
                "Not specified in the available text."
            )

    return result


# ---------------------------------------------------------
# CONTRIBUTION ANALYSIS
# ---------------------------------------------------------

def analyze_research_contributions(text: str) -> dict:

    if not text or not text.strip():
        raise ValueError(
            "No paper text was provided for contribution analysis."
        )

    prompt = f"""
You are an academic research analyst.

Analyze only the supplied paper information.

Return ONLY valid JSON:

{{
    "primary_contribution": "...",
    "technical_contributions": [],
    "practical_contributions": [],
    "novelty_claims": [],
    "evidence_and_caveats": "..."
}}

Rules:
- Use only claims supported by the text.
- Do not assume a contribution is novel without evidence.
- Distinguish author-stated contributions from interpretation.
- Use empty arrays if information is unavailable.
- Do not invent results, comparisons, or datasets.

Paper information:
{text}
"""

    result = _parse_ai_json(
        generate_ai_text(prompt, 1500),
        "contribution analysis"
    )

    list_fields = [
        "technical_contributions",
        "practical_contributions",
        "novelty_claims",
    ]

    for field in list_fields:

        value = result.get(field, [])

        result[field] = (
            [
                str(item).strip()
                for item in value
                if str(item).strip()
            ]
            if isinstance(value, list)
            else []
        )

    for field in [
        "primary_contribution",
        "evidence_and_caveats",
    ]:

        if not isinstance(result.get(field), str):
            result[field] = (
                "Not specified in the available text."
            )

    return result


# ---------------------------------------------------------
# FUTURE SCOPE GENERATOR
# ---------------------------------------------------------

def generate_future_scope(text: str) -> dict:

    if not text or not text.strip():
        raise ValueError(
            "No paper text was provided for future-scope generation."
        )

    prompt = f"""
You are an academic research planning assistant.

Analyze only the supplied research paper information.

Return ONLY valid JSON:

{{
    "author_stated_future_work": [],
    "suggested_research_directions": [],
    "possible_extensions": [],
    "feasibility_notes": "..."
}}

Rules:
- Separate author-stated future work from your suggestions.
- Suggestions must logically follow from the text.
- Do not present inferred directions as author-stated plans.
- Do not invent datasets, results, or limitations.
- Use empty arrays when information is unavailable.
- State when the abstract lacks enough information.

Paper information:
{text}
"""

    result = _parse_ai_json(
        generate_ai_text(prompt, 1600),
        "future-scope analysis"
    )

    list_fields = [
        "author_stated_future_work",
        "suggested_research_directions",
        "possible_extensions",
    ]

    for field in list_fields:

        value = result.get(field, [])

        result[field] = (
            [
                str(item).strip()
                for item in value
                if str(item).strip()
            ]
            if isinstance(value, list)
            else []
        )

    if not isinstance(result.get("feasibility_notes"), str):
        result["feasibility_notes"] = (
            "Not specified in the available text."
        )

    return result


# ---------------------------------------------------------
# DATASET AND MODEL EXTRACTION
# ---------------------------------------------------------

def extract_datasets_and_models(text: str) -> dict:

    if not text or not text.strip():
        raise ValueError(
            "No paper text was provided for dataset and model extraction."
        )

    prompt = f"""
You are an academic paper information extraction assistant.

Extract only information explicitly present in the supplied text.

Return ONLY valid JSON:

{{
    "datasets": [
        {{
            "name": "...",
            "purpose": "...",
            "details": "..."
        }}
    ],
    "algorithms_and_models": [
        {{
            "name": "...",
            "role": "...",
            "details": "..."
        }}
    ],
    "tools_and_frameworks": [],
    "experimental_setup": "...",
    "evaluation_metrics": [],
    "reported_results": "...",
    "missing_information": []
}}

Rules:
- Never guess a dataset or model.
- Never guess a version, split, metric, or score.
- Use empty arrays when information is unavailable.
- Add missing dataset size and train/test split to missing_information
  when these details are not provided.
- Keep reported results separate from interpretation.

Paper information:
{text}
"""

    result = _parse_ai_json(
        generate_ai_text(prompt, 1800),
        "dataset/model extraction"
    )

    for field in [
        "datasets",
        "algorithms_and_models",
    ]:

        value = result.get(field, [])

        result[field] = (
            [item for item in value if isinstance(item, dict)]
            if isinstance(value, list)
            else []
        )

    for field in [
        "tools_and_frameworks",
        "evaluation_metrics",
        "missing_information",
    ]:

        value = result.get(field, [])

        result[field] = (
            [
                str(item).strip()
                for item in value
                if str(item).strip()
            ]
            if isinstance(value, list)
            else []
        )

    for field in [
        "experimental_setup",
        "reported_results",
    ]:

        if not isinstance(result.get(field), str):
            result[field] = (
                "Not specified in the available text."
            )

    return result