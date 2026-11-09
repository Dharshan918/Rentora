import math
import json
from typing import List, Dict, Any, Optional

def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    """Calculates cosine similarity between two float vectors."""
    if not v1 or not v2 or len(v1) != len(v2):
        return 0.0
    dot = sum(a * b for a, b in zip(v1, v2))
    norm_a = math.sqrt(sum(a * a for a in v1))
    norm_b = math.sqrt(sum(b * b for b in v2))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)

def compute_text_relevance(query: str, text: str, title: str = "") -> float:
    """
    Computes lexical relevance score based on token overlap, title boosts, and term frequency.
    """
    query_tokens = set(re_tokenize(query.lower()))
    if not query_tokens:
        return 0.0
    
    text_tokens = re_tokenize(text.lower())
    title_tokens = set(re_tokenize(title.lower()))
    
    if not text_tokens:
        return 0.0

    matches = 0
    for q in query_tokens:
        count = text_tokens.count(q)
        if count > 0:
            matches += 1 + min(count, 3) * 0.2
        if q in title_tokens:
            matches += 2.0  # title match boost

    return matches / (len(query_tokens) + 1.0)

def re_tokenize(text: str) -> List[str]:
    import re
    return [t for t in re.findall(r"\b[a-zA-Z0-9_§]+\b", text) if len(t) > 1]

def reciprocal_rank_fusion(
    vector_ranked: List[Dict[str, Any]],
    text_ranked: List[Dict[str, Any]],
    k: int = 60
) -> List[Dict[str, Any]]:
    """
    Combines vector rankings and text rankings via Reciprocal Rank Fusion (RRF).
    RRF Score = 1 / (k + rank_vector) + 1 / (k + rank_text)
    """
    item_scores: Dict[str, float] = {}
    item_data: Dict[str, Dict[str, Any]] = {}

    for rank, item in enumerate(vector_ranked):
        item_id = str(item.get("chunk_id") or item.get("citation_reference"))
        item_data[item_id] = item
        item_scores[item_id] = item_scores.get(item_id, 0.0) + 1.0 / (k + rank + 1)

    for rank, item in enumerate(text_ranked):
        item_id = str(item.get("chunk_id") or item.get("citation_reference"))
        item_data[item_id] = item
        item_scores[item_id] = item_scores.get(item_id, 0.0) + 1.0 / (k + rank + 1)

    # Sort items by RRF score descending
    sorted_items = sorted(item_scores.items(), key=lambda x: x[1], reverse=True)
    
    results = []
    for item_id, rrf_score in sorted_items:
        res = dict(item_data[item_id])
        res["rrf_score"] = round(rrf_score, 5)
        results.append(res)

    return results

def hybrid_retrieve(
    query: str,
    query_vector: List[float],
    candidate_chunks: List[Dict[str, Any]],
    top_k: int = 8,
    min_score: float = 0.015
) -> List[Dict[str, Any]]:
    """
    Performs hybrid retrieval combining dense vector similarity with lexical text scores.
    """
    if not candidate_chunks:
        return []

    # 1. Vector Ranking
    scored_vector = []
    for chunk in candidate_chunks:
        emb = chunk.get("embedding")
        if isinstance(emb, str):
            try:
                emb = json.loads(emb)
            except Exception:
                emb = []
        vec_sim = cosine_similarity(query_vector, emb) if emb else 0.0
        c = dict(chunk)
        c["vector_score"] = round(vec_sim, 4)
        scored_vector.append(c)
    
    vector_ranked = sorted(scored_vector, key=lambda x: x["vector_score"], reverse=True)

    # 2. Text Ranking
    scored_text = []
    for chunk in candidate_chunks:
        text_score = compute_text_relevance(
            query=query,
            text=chunk.get("content") or chunk.get("chunk_text") or "",
            title=chunk.get("title") or chunk.get("section_title") or ""
        )
        c = dict(chunk)
        c["text_score"] = round(text_score, 4)
        scored_text.append(c)

    text_ranked = sorted(scored_text, key=lambda x: x["text_score"], reverse=True)

    # 3. Reciprocal Rank Fusion
    fused = reciprocal_rank_fusion(vector_ranked, text_ranked)

    # 4. Filter by minimum RRF score & take top_k
    filtered = [item for item in fused if item["rrf_score"] >= min_score]
    return filtered[:top_k]
