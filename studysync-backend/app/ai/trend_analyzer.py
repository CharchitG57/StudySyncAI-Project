"""
Analyzes previous-year exam papers to surface which topics recur most often.
Deliberately a "trend analyzer", not a "predictor" — it reports historical
patterns, not a forecast of the next paper.
"""
from collections import Counter
from typing import List, Dict

from app.ai.llm import generate_json
from app.ai.prompts import build_trend_extraction_prompt


def analyze_trends(paper_texts: List[str]) -> Dict:
    topic_counter = Counter()

    for text in paper_texts:
        result = generate_json(build_trend_extraction_prompt(text[:6000]))
        if not isinstance(result, dict) or not isinstance(result.get("topics"), list):
            raise ValueError("AI returned an invalid exam-trend response. Please try again.")
        for topic in result["topics"]:
            if isinstance(topic, str) and topic.strip():
                topic_counter[topic.strip()] += 1

    ranked = topic_counter.most_common()
    return {
        "papers_analyzed": len(paper_texts),
        "frequent_topics": [{"topic": t, "appeared_in": c} for t, c in ranked],
    }
