"""检索器 + BM25混合搜索 + 可选Rerank"""

from langchain_chroma import Chroma
from langchain_ollama.embeddings import OllamaEmbeddings
from langchain_community.retrievers import BM25Retriever
from langchain_core.documents import Document
from chromadb.config import Settings
import requests

from config import (
    CHROMA_PATH, EMBEDDING_MODEL,
    RETRIEVER_K, FINAL_K,
    RERANK_ENABLED, RERANK_MODEL,
    HYBRID_SEARCH
)

_bm25 = None


def _get_chroma():
    embeddings = OllamaEmbeddings(model=EMBEDDING_MODEL)
    return Chroma(
        persist_directory=CHROMA_PATH,
        embedding_function=embeddings,
        client_settings=Settings(anonymized_telemetry=False)
    )


def _get_bm25(k=RETRIEVER_K):
    global _bm25
    if _bm25 is None:
        print("Loading BM25 keyword retriever...")
        chroma = _get_chroma()
        all_data = chroma._collection.get(include=["documents", "metadatas"])
        docs = [
            Document(page_content=t, metadata=m)
            for t, m in zip(all_data["documents"], all_data["metadatas"])
        ]
        _bm25 = BM25Retriever.from_documents(docs)
        _bm25.k = k
        print(f"  BM25 loaded: {len(docs)} docs")
    return _bm25


def retrieve(question, k=RETRIEVER_K):
    """向量检索 + 可选 BM25 关键词混合"""
    chroma = _get_chroma()
    vector_docs = chroma.similarity_search(question, k=k)

    if not HYBRID_SEARCH:
        return vector_docs

    bm25 = _get_bm25(k)
    bm25_docs = bm25.invoke(question)

    # 合并结果：去重 + 交错排列
    seen = set()
    merged = []
    for docs in zip(vector_docs, bm25_docs + [None] * max(0, k - len(bm25_docs))):
        for d in (docs[0], docs[1]):
            if d is None:
                continue
            key = d.page_content[:50]
            if key not in seen:
                seen.add(key)
                merged.append(d)
            if len(merged) >= k:
                return merged
    return merged[:k]


def rerank(query, documents, top_k=FINAL_K):
    if not RERANK_ENABLED:
        return documents[:top_k]
    payload = {"model": RERANK_MODEL, "query": query,
               "documents": [d.page_content for d in documents]}
    try:
        resp = requests.post("http://localhost:11434/api/rerank", json=payload)
        results = resp.json().get("results", [])
        results.sort(key=lambda x: x["score"], reverse=True)
        return [documents[r["index"]] for r in results[:top_k]]
    except Exception as e:
        print(f"Rerank failed ({e}), fallback to original order")
        return documents[:top_k]


def retrieve_and_rerank(question, k=RETRIEVER_K):
    docs = retrieve(question, k)
    return rerank(question, docs)
