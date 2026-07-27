"""RAG 链路：检索 -> 拼 Prompt -> 调 LLM"""

from langchain_ollama.llms import OllamaLLM
from config import LLM_MODEL
from retriever import retrieve_and_rerank
from prompt import get_prompt


def ask(question):
    docs = retrieve_and_rerank(question)
    context = "\n\n".join([d.page_content for d in docs])
    prompt = get_prompt()
    full_prompt = prompt.format(context=context, question=question)
    llm = OllamaLLM(model=LLM_MODEL)
    answer = llm.invoke(full_prompt)
    sources = [d.page_content[:100] for d in docs]
    return {"answer": answer, "sources": sources}


if __name__ == "__main__":
    import sys
    q = sys.argv[1] if len(sys.argv) > 1 else "什么是虚拟内存"
    r = ask(q)
    print(f"问题：{q}")
    print(f"回答：{r['answer']}")
    print(f"\n参考了 {len(r['sources'])} 段资料：")
    for i, s in enumerate(r['sources']):
        print(f"  {i+1}. {s[:60]}...")
