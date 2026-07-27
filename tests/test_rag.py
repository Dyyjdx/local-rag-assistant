"""RAG 全流程测试"""

from rag import ask


def test_ask():
    for q in ["什么是单例模式", "设计模式有哪些", "你是谁"]:
        print(f"\n=== {q} ===")
        r = ask(q)
        print(f"回答：{r['answer'][:150]}...")


if __name__ == "__main__":
    test_ask()
