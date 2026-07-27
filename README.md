# 本地AI知识库问答助手 v2.0

基于 RAG 的本地知识库问答系统。文档切片 -> 向量化 -> 检索 -> LLM 回答。

## 结构

```
config.py          # 统一配置
chunker.py         # 切分策略
import_docs.py     # 导入文档
retriever.py       # 检索 + 可选 Rerank
prompt.py          # Prompt 模板
rag.py             # RAG 主链路（retrieve -> prompt -> llm）
api.py             # FastAPI 服务
tests/             # 测试脚本
raw_docs/          # 原始文档
```

## 启动

```bash
pip install -r requirements.txt
python import_docs.py  # 导入文档
python api.py          # 启动 API
```
