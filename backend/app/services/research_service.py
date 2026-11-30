from typing import List, Dict
import re


def clean_text(text: str) -> str:
    if not text:
        return ""

    return re.sub(r"\s+", " ", text).strip()


def extract_methodology(summary: str) -> str:
    """
    Extract methodology-related sentences from the paper abstract.
    This is intentionally abstract-based, not full-PDF extraction.
    """

    if not summary:
        return "Not available from abstract."

    sentences = re.split(r"(?<=[.!?])\s+", summary)

    keywords = [
        "method",
        "approach",
        "model",
        "algorithm",
        "architecture",
        "framework",
        "network",
        "trained",
        "training",
        "classification",
        "regression",
        "transformer",
        "neural",
        "embedding",
        "fine-tuning",
    ]

    selected = []

    for sentence in sentences:
        lower = sentence.lower()

        if any(keyword in lower for keyword in keywords):
            selected.append(sentence.strip())

    if not selected:
        return "Methodology not explicitly identified from abstract."

    return " ".join(selected[:3])


def extract_dataset(summary: str) -> str:
    if not summary:
        return "Not identified"

    patterns = [
        r"(?:dataset|datasets)\s+(?:called|named)?\s*([A-Z][A-Za-z0-9_-]+)",
        r"(?:on|using|from)\s+the\s+([A-Z][A-Za-z0-9_-]+)\s+dataset",
        r"([A-Z][A-Za-z0-9_-]+)\s+dataset",
    ]

    for pattern in patterns:
        match = re.search(pattern, summary)

        if match:
            return match.group(1)

    return "Not explicitly identified"


def extract_metrics(summary: str) -> str:
    if not summary:
        return "Not identified"

    metric_keywords = [
        "accuracy",
        "precision",
        "recall",
        "f1",
        "f1-score",
        "auc",
        "roc",
        "bleu",
        "rouge",
        "map",
        "mean squared error",
        "rmse",
        "mae",
    ]

    found = []

    lower = summary.lower()

    for metric in metric_keywords:
        if metric in lower:
            found.append(metric.upper())

    if not found:
        return "Not explicitly identified"

    return ", ".join(dict.fromkeys(found))


def compare_papers(papers: List[Dict]) -> Dict:

    comparison = []

    for paper in papers:

        summary = clean_text(
            paper.get("summary")
            or paper.get("abstract")
            or ""
        )

        comparison.append({
            "title": paper.get("title", "Unknown"),
            "authors": paper.get("authors", []),
            "published": paper.get("published", "Unknown"),
            "methodology": extract_methodology(summary),
            "dataset": extract_dataset(summary),
            "metrics": extract_metrics(summary),
            "abstract": summary,
            "pdf": paper.get("pdf", "")
        })

    return {
        "papers_compared": len(comparison),
        "papers": comparison
    }

def find_research_gap(text: str) -> str:
    """
    Identify potential research gaps from the supplied research text.

    This function uses evidence from the provided text only.
    It does not invent specific datasets, models, results, or claims.
    """

    if not text:
        return "No research text was provided for gap analysis."

    text = clean_text(text)

    sentences = re.split(r"(?<=[.!?])\s+", text)

    limitation_keywords = [
        "limitation",
        "limitations",
        "challenge",
        "challenges",
        "future work",
        "future research",
        "drawback",
        "drawbacks",
        "shortcoming",
        "shortcomings",
        "lack",
        "lacks",
        "limited",
        "limitation",
        "problem",
        "problems",
        "issue",
        "issues",
        "remain",
        "remains",
        "uncertain",
        "uncertainty",
        "not addressed",
        "not explored",
        "not considered",
    ]

    limitation_sentences = []

    for sentence in sentences:
        sentence_clean = sentence.strip()

        if not sentence_clean:
            continue

        lower = sentence_clean.lower()

        if any(keyword in lower for keyword in limitation_keywords):
            limitation_sentences.append(sentence_clean)

    # Remove duplicate sentences while preserving order
    limitation_sentences = list(
        dict.fromkeys(limitation_sentences)
    )

    if limitation_sentences:
        explicit_gaps = "\n".join(
            f"{index + 1}. {sentence}"
            for index, sentence in enumerate(
                limitation_sentences[:5]
            )
        )

        return (
            "## Research Gap Analysis\n\n"
            "### Evidence Identified in the Provided Research\n\n"
            f"{explicit_gaps}\n\n"
            "### Interpretation\n\n"
            "The statements above indicate limitations, challenges, "
            "or areas requiring further investigation in the provided "
            "research material. These are evidence-based observations "
            "from the supplied text and should be validated against "
            "the full papers before being treated as established "
            "research gaps."
        )

    return (
        "## Research Gap Analysis\n\n"
        "No explicit research limitations or future-work statements "
        "were identified in the supplied text.\n\n"
        "This does not mean that no research gap exists. The abstracts "
        "or summaries provided do not contain enough explicit evidence "
        "to establish a reliable research gap. Full-paper analysis "
        "would be required."
    )