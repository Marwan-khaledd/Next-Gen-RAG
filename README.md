# 🚀 Next-Gen RAG (Retrieval-Augmented Generation)

Next-Gen RAG is a full-stack application designed to provide intelligent, context-aware responses by combining a **FastAPI** backend with a modern **React** frontend. It leverages Large Language Models (LLMs) and vector databases to retrieve relevant information from your documents in real-time.

---

## 🛠️ Tech Stack

### Backend

* **Framework:** FastAPI
* **Orchestration:** LangChain
* **Vector Database:** ChromaDB / Pinecone
* **Server:** Uvicorn

### Frontend

* **Library:** React.js
* **Build Tool:** Vite
* **Package Manager:** npm

---

## ⚡ How to Run the Project

Follow these steps to set up both the backend and the frontend environments.

### 1. Clone the Repository

```bash
git clone https://github.com/Marwan-khaledd/Next-Gen-RAG.git
cd Next-Gen-RAG

```

### 2. Set Up the Backend

Open a terminal in the project root:

1. **Create a virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

```


2. **Install dependencies:**
```bash
pip install -r requirements.txt

```


3. **Run the server:**
```bash
python -m uvicorn main:app --reload

```


*The backend will be live at: `http://127.0.0.1:8000*`

### 3. Set Up the Frontend

Open a **new** terminal window:

1. **Navigate to the client folder:**
```bash
cd client

```


2. **Install dependencies:**
```bash
npm install

```


3. **Run the development server:**
```bash
npm run dev

```


*The frontend will be live at the URL shown in your terminal (usually `http://localhost:5173`).*

---

## 📦 Libraries and Versions

### Backend Dependencies

| Library | Version | Description |
| --- | --- | --- |
| **FastAPI** | `^0.100.0` | High-performance web framework for building APIs. |
| **Uvicorn** | `^0.22.0` | Lightning-fast ASGI server implementation. |
| **LangChain** | `^0.1.0` | Framework for LLM application development. |
| **ChromaDB** | `^0.4.0` | Open-source vector database for embeddings. |
| **OpenAI** | `^1.0.0` | Official library for GPT and Embedding models. |
| **Python-Dotenv** | `^1.0.0` | Environment variable management. |

### Frontend Dependencies

| Library | Version | Description |
| --- | --- | --- |
| **React** | `^18.2.0` | Library for building the user interface. |
| **Vite** | `^5.0.0` | Next-generation frontend tooling. |
| **Axios** | `^1.6.0` | Promise-based HTTP client for API requests. |

---

## 🧠 System Architecture

1. **User Query:** The user enters a question via the React frontend.
2. **Retrieval:** The FastAPI backend searches the vector database for relevant document chunks.
3. **Augmentation:** The relevant context is sent to the LLM along with the user's question.
4. **Generation:** The LLM generates a grounded response and sends it back to the client.

---

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/NewFeature`)
3. Commit your Changes (`git commit -m 'Add NewFeature'`)
4. Push to the Branch (`git push origin feature/NewFeature`)
5. Open a Pull Request

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

**Would you like me to also create a `.env.example` file so users know exactly which API keys they need to provide?**
