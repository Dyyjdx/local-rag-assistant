"""检索测试"""

from retriever import retrieve, retrieve_and_rerank


def test_retrieve():
    q = "什么是设计模式"
    print(f"=== 检索测试: {q} ===")
    for i, d in enumerate(retrieve(q)):
        print(f"{i+1}. {d.page_content[:80]}...")


def test_rerank():
    q = "什么是虚拟内存"
    print(f"=== 检索+Rerank测试: {q} ===")
    docs = retrieve_and_rerank(q)
    print(f"返回 {len(docs)} 段")
    for i, d in enumerate(docs):
        print(f"{i+1}. {d.page_content[:80]}...")


if __name__ == "__main__":
    test_retrieve()
    print()
    test_rerank()
