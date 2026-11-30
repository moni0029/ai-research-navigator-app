import os
import requests

API_KEY = os.getenv("SEMANTIC_SCHOLAR_API_KEY")

HEADERS = {
    "x-api-key": API_KEY
}

BASE_URL = "https://api.semanticscholar.org/graph/v1"


def get_related_papers(title):
    search_url = (
        f"{BASE_URL}/paper/search?"
        f"query={title}"
        f"&limit=6"
        f"&fields=title,authors,year,url,abstract,citationCount"
    )

    response = requests.get(search_url, headers=HEADERS)

    if response.status_code != 200:
        return []

    papers = response.json().get("data", [])

    results = []

    for paper in papers:
        results.append({
            "title": paper.get("title"),
            "authors": [
                a["name"] for a in paper.get("authors", [])
            ],
            "year": paper.get("year"),
            "citations": paper.get("citationCount"),
            "url": paper.get("url"),
            "abstract": paper.get("abstract")
        })

    return results