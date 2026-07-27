"""文档切分策略 — 从原项目提取"""

from langchain_text_splitters import RecursiveCharacterTextSplitter, MarkdownHeaderTextSplitter
from config import CHUNK_SIZE, CHUNK_OVERLAP


def chunk_recursive(text, chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP):
    """递归字符切分，适用于 LeetCode 题等"""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "###", "##", "#", "```", ";"]
    )
    return splitter.split_text(text)


def chunk_by_markdown_headers(text):
    """按标题层级切分，适用于笔记类文档"""
    splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=[("#", "h1"), ("##", "h2"), ("###", "h3"), ("####", "h4")],
        strip_headers=False
    )
    return splitter.split_text(text)


def chunk_document(text, filename=""):
    if "Leetcode" in filename or "LeetCode" in filename:
        return chunk_recursive(text)
    try:
        return chunk_by_markdown_headers(text)
    except Exception:
        return chunk_recursive(text)
