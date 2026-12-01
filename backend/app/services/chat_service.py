import logging

from app.services.gemini_service import generate_ai_text

logger = logging.getLogger(__name__)


def chat_with_paper(paper: str, question: str) -> str:
    """
    Answer questions about a research paper using Gemini.
    Uses only the supplied research paper information.
    """

    if not paper or not paper.strip():
        raise ValueError("Research paper information is empty.")

    if not question or not question.strip():
        raise ValueError("Please enter a question.")

    prompt = f"""
You are an expert academic research assistant.

Your task is to answer questions about a research paper.

RESEARCH PAPER:
{paper}

USER QUESTION:
{question}

INSTRUCTIONS:

1. Answer using ONLY the information provided in the research paper.
2. Do not invent facts, methods, datasets, or results.
3. If the answer is not available in the paper, say:
   "This information is not mentioned in the paper."
4. Explain technical concepts clearly.
5. Use professional but understandable academic language.
6. Keep the answer relevant to the user's question.
7. Use bullet points when they improve readability.

Provide your answer:
"""

    try:
        answer = generate_ai_text(
            prompt,
            max_output_tokens=700
        )

        if not answer or not answer.strip():
            raise RuntimeError("Gemini returned an empty response.")

        return answer.strip()

    except Exception:
        logger.exception("Gemini paper-chat request failed.")
        raise