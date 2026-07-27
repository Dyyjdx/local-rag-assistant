import os, time
from langchain_community.document_loaders import TextLoader
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings
from chromadb.config import Settings
from config import CHROMA_PATH, EMBEDDING_MODEL
from chunker import chunk_document


def import_file(filepath):
    """增量导入单个文件到已有向量库"""
    filename = os.path.basename(filepath)
    docs = TextLoader(filepath, encoding="utf-8").load()
    meta = docs[0].metadata
    chunks = chunk_document(docs[0].page_content, filename)
    for c in chunks:
        c.metadata.update(meta)

    embeddings = OllamaEmbeddings(model=EMBEDDING_MODEL)
    vs = Chroma(
        persist_directory=CHROMA_PATH,
        embedding_function=embeddings,
        client_settings=Settings(anonymized_telemetry=False)
    )

    # 增量添加，不重建
    vs.add_documents(chunks)
    count = vs._collection.count()
    return len(chunks), count


def import_folder(folder_path):
    """批量导入整个文件夹（保持兼容）"""
    total = 0
    for filename in os.listdir(folder_path):
        if not filename.endswith(".md"):
            continue
        filepath = os.path.join(folder_path, filename)
        n, _ = import_file(filepath)
        print(f"  {filename} -> {n} 块")
        total += n

    print(f"\n共导入 {total} 个切片")


if __name__ == "__main__":
    import sys
    folder = sys.argv[1] if len(sys.argv) > 1 else input("文档文件夹路径: ")
    import_folder(folder)
