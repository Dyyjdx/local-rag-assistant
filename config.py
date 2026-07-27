import os

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))

# 向量库指向原项目（不复制数据）
CHROMA_PATH = os.path.join(
    os.path.dirname(PROJECT_DIR),
    "\u672c\u5730ai\u77e5\u8bc6\u5e93\u95ee\u7b54\u6a21\u578b",
    "chroma_store"
)

RAW_DOCS_DIR = os.path.join(PROJECT_DIR, "raw_docs")

EMBEDDING_MODEL = "bge-m3"
LLM_MODEL = "deepseek-r1:8b"
RERANK_MODEL = "dengcao/Qwen3-Reranker-4B:Q5_K_M"

RETRIEVER_K = 20
FINAL_K = 3
RERANK_ENABLED = False
HYBRID_SEARCH = True   # 混合搜索：向量 + BM25 关键词，防短文本搜不出

CHUNK_SIZE = 800
CHUNK_OVERLAP = 0

API_HOST = "0.0.0.0"
API_PORT = 8000
