import re
from collections import Counter


# ---------------------------------------------------------
# Common words that should NOT become research keywords
# ---------------------------------------------------------

STOPWORDS = {
    "the", "and", "for", "with", "from", "using", "into",
    "that", "this", "are", "was", "were", "have", "has",
    "been", "their", "they", "our", "can", "may", "more",
    "than", "such", "these", "those", "which", "while",
    "where", "when", "how", "what", "why", "also",
    "based", "new", "used", "use", "approach", "method",
    "methods", "model", "models", "paper", "study",
    "results", "data", "proposed", "performance",
    "system", "learning", "research", "using"
}


# ---------------------------------------------------------
# Research domains
# ---------------------------------------------------------

DOMAIN_KEYWORDS = {
    "Artificial Intelligence": [
        "artificial intelligence",
        "ai",
        "intelligent system",
        "intelligent systems"
    ],

    "Machine Learning": [
        "machine learning",
        "classification",
        "regression",
        "prediction",
        "supervised learning",
        "unsupervised learning"
    ],

    "Deep Learning": [
        "deep learning",
        "neural network",
        "cnn",
        "rnn",
        "lstm",
        "deep neural"
    ],

    "Natural Language Processing": [
        "natural language processing",
        "nlp",
        "language model",
        "bert",
        "gpt",
        "large language model",
        "llm",
        "text classification"
    ],

    "Computer Vision": [
        "computer vision",
        "image classification",
        "object detection",
        "image segmentation",
        "visual recognition",
        "vision transformer"
    ],

    "Generative AI": [
        "generative ai",
        "generative model",
        "diffusion",
        "text generation",
        "image generation",
        "large language model"
    ],

    "Reinforcement Learning": [
        "reinforcement learning",
        "reward",
        "policy learning",
        "q-learning",
        "agent"
    ],

    "Robotics": [
        "robotics",
        "robot",
        "autonomous robot",
        "robotic"
    ],

    "Healthcare AI": [
        "healthcare",
        "medical",
        "clinical",
        "disease detection",
        "medical imaging"
    ],

    "Cybersecurity": [
        "cybersecurity",
        "cyber security",
        "intrusion detection",
        "malware",
        "network security"
    ]
}


# ---------------------------------------------------------
# Clean text
# ---------------------------------------------------------

def clean_text(text):
    if not text:
        return ""

    text = text.lower()

    text = re.sub(r"[^a-z0-9\s-]", " ", text)

    text = re.sub(r"\s+", " ", text)

    return text.strip()


# ---------------------------------------------------------
# Extract words
# ---------------------------------------------------------

def extract_words(text):

    text = clean_text(text)

    words = text.split()

    return [
        word
        for word in words
        if len(word) > 3
        and word not in STOPWORDS
        and not word.isdigit()
    ]


# ---------------------------------------------------------
# Detect research domains
# ---------------------------------------------------------

def detect_domains(papers):

    domain_scores = Counter()

    for paper in papers:

        text = clean_text(
            f"{paper.get('title', '')} "
            f"{paper.get('summary', '')} "
            f"{paper.get('abstract', '')}"
        )

        for domain, keywords in DOMAIN_KEYWORDS.items():

            score = 0

            for keyword in keywords:

                if keyword.lower() in text:
                    score += 1

            if score > 0:
                domain_scores[domain] += score

    total = sum(domain_scores.values())

    if total == 0:
        return []

    results = []

    for domain, score in domain_scores.most_common():

        percentage = round((score / total) * 100, 1)

        results.append({
            "domain": domain,
            "score": score,
            "percentage": percentage
        })

    return results


# ---------------------------------------------------------
# Trending research keywords
# ---------------------------------------------------------

def extract_trending_keywords(papers, limit=15):

    counter = Counter()

    for paper in papers:

        text = (
            f"{paper.get('title', '')} "
            f"{paper.get('summary', '')} "
            f"{paper.get('abstract', '')}"
        )

        words = extract_words(text)

        counter.update(words)

    results = []

    for word, count in counter.most_common(limit):

        results.append({
            "keyword": word,
            "count": count
        })

    return results


# ---------------------------------------------------------
# Detect important phrases
# ---------------------------------------------------------

def extract_phrases(papers, limit=10):

    phrase_counter = Counter()

    for paper in papers:

        text = clean_text(
            f"{paper.get('title', '')} "
            f"{paper.get('summary', '')}"
        )

        words = [
            word
            for word in text.split()
            if word not in STOPWORDS
            and len(word) > 3
        ]

        # Two-word phrases
        for i in range(len(words) - 1):

            phrase = f"{words[i]} {words[i + 1]}"

            phrase_counter[phrase] += 1

    return [
        {
            "phrase": phrase,
            "count": count
        }
        for phrase, count in phrase_counter.most_common(limit)
        if count >= 2
    ]


# ---------------------------------------------------------
# Detect emerging topics
# ---------------------------------------------------------

def detect_emerging_topics(papers, limit=10):

    if len(papers) < 2:
        return []

    papers_with_year = []

    for paper in papers:

        published = paper.get("published", "")

        try:
            year = int(str(published)[:4])
        except (ValueError, TypeError):
            continue

        papers_with_year.append((year, paper))

    if len(papers_with_year) < 2:
        return []

    papers_with_year.sort(key=lambda x: x[0])

    midpoint = len(papers_with_year) // 2

    older = papers_with_year[:midpoint]
    recent = papers_with_year[midpoint:]

    older_counter = Counter()
    recent_counter = Counter()

    for _, paper in older:

        text = (
            f"{paper.get('title', '')} "
            f"{paper.get('summary', '')}"
        )

        older_counter.update(extract_words(text))

    for _, paper in recent:

        text = (
            f"{paper.get('title', '')} "
            f"{paper.get('summary', '')}"
        )

        recent_counter.update(extract_words(text))

    emerging = []

    for keyword, recent_count in recent_counter.items():

        old_count = older_counter.get(keyword, 0)

        growth = recent_count - old_count

        if recent_count >= 2 and growth > 0:

            emerging.append({
                "keyword": keyword,
                "recent_count": recent_count,
                "older_count": old_count,
                "growth": growth
            })

    emerging.sort(
        key=lambda item: item["growth"],
        reverse=True
    )

    return emerging[:limit]


# ---------------------------------------------------------
# Main intelligence function
# ---------------------------------------------------------

def generate_research_intelligence(papers):

    if not papers:

        return {
            "papers_analyzed": 0,
            "domains": [],
            "trending_topics": [],
            "key_phrases": [],
            "emerging_topics": [],
            "top_research_area": None
        }

    domains = detect_domains(papers)

    trending_topics = extract_trending_keywords(papers)

    key_phrases = extract_phrases(papers)

    emerging_topics = detect_emerging_topics(papers)

    top_research_area = None

    if domains:
        top_research_area = domains[0]["domain"]

    return {
        "papers_analyzed": len(papers),

        "domains": domains,

        "trending_topics": trending_topics,

        "key_phrases": key_phrases,

        "emerging_topics": emerging_topics,

        "top_research_area": top_research_area
    }