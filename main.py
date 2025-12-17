import os
import shutil
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from groq import Groq


from langchain_groq import ChatGroq
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS


from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


groq_key = os.getenv("GROQ_API_KEY")

if not groq_key:
    print("fail")


embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

try:
    llm = ChatGroq(
        groq_api_key=groq_key,
        model_name="llama-3.3-70b-versatile",
        temperature=0.3
    )
except Exception as e:
    print(f"Error initializing Groq LLM: {e}")
    llm = None


groq_client = Groq(api_key=groq_key)

vector_store = None
rag_chain = None

@app.get("/")
def home():
    return {"status": "Backend running with Llama 3.3 (Groq)!"}

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

@app.post("/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):
    global vector_store, rag_chain
    file_location = f"temp_{file.filename}"
    
    try:
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        loader = PyPDFLoader(file_location)
        docs = loader.load()
        
        
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        chunks = text_splitter.split_documents(docs)
        
        vector_store = FAISS.from_documents(chunks, embeddings)
        retriever = vector_store.as_retriever()

        
        template = """Answer the question based only on the following context.
        If the answer is not in the context, say "I don't know based on this document".
        
        Context:
        {context}

        Question: {question}
        
        Answer:"""
        
        prompt = ChatPromptTemplate.from_template(template)

        
        rag_chain = (
            {"context": retriever | format_docs, "question": RunnablePassthrough()}
            | prompt
            | llm
            | StrOutputParser()
        )
        
        return {"message": "PDF processed with Llama 3.3! Ready."}
        
    except Exception as e:
        print(f"Processing Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(file_location):
            os.remove(file_location)

class ChatRequest(BaseModel):
    question: str

@app.post("/chat")
async def chat(request: ChatRequest):
    global rag_chain
    if not rag_chain:
        raise HTTPException(status_code=400, detail="Please upload a PDF first.")
    
    try:
        if not llm:
             raise HTTPException(status_code=500, detail="LLM not initialized.")
             
        response = rag_chain.invoke(request.question)
        return {"response": response}
    except Exception as e:
        print(f"Chat Error: {e}")
        
        raise HTTPException(status_code=500, detail=f"Groq Error: {str(e)}")

@app.post("/whisper")
async def whisper(file: UploadFile = File(...)):
    temp_audio = f"temp_{file.filename}"
    try:
        with open(temp_audio, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        with open(temp_audio, "rb") as file_obj:
            transcription = groq_client.audio.transcriptions.create(
                file=(temp_audio, file_obj.read()),
                model="whisper-large-v3",
                response_format="json"
            )
        return {"text": transcription.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_audio):
            os.remove(temp_audio)