"""Prompt 模板"""

from langchain_core.prompts import PromptTemplate


def get_prompt():
    return PromptTemplate(
        template="""你是一个知识库助手。请基于以下资料回答问题。
如果资料里没有相关信息，请说"没有找到相关信息"，不要编造。

资料：
{context}

问题：{question}

回答：""",
        input_variables=["context", "question"]
    )
