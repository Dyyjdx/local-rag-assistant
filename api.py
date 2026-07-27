import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from config import API_HOST, API_PORT, RAW_DOCS_DIR
from rag import ask
from import_docs import import_file

app = FastAPI(title="本地AI知识库问答 API v2.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])


class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[str]


@app.get("/")
def root():
    return {"message": "本地AI知识库问答 API v2.0"}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    return ChatResponse(**ask(req.question))


@app.get("/documents")
def list_documents():
    docs = []
    if os.path.exists(RAW_DOCS_DIR):
        docs = [f for f in os.listdir(RAW_DOCS_DIR) if f.endswith(".md")]
    return {"documents": docs}


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith(".md"):
        raise HTTPException(400, "仅支持 .md 文件")

    os.makedirs(RAW_DOCS_DIR, exist_ok=True)
    save_path = os.path.join(RAW_DOCS_DIR, file.filename)

    content = await file.read()
    with open(save_path, "wb") as f:
        f.write(content)

    # 同步导入（用户等结果）
    try:
        chunks, total = import_file(save_path)
        return {
            "message": f"{file.filename} 导入成功",
            "chunks": chunks,
            "total": total
        }
    except Exception as e:
        raise HTTPException(500, f"导入失败: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=API_HOST, port=API_PORT)
