# 🎓 AI-Powered Learning Assistant

An AI-powered educational platform that transforms static study materials into an interactive learning experience.

Upload your PDF notes, textbooks, assignments, or study guides and instantly:

* 💬 Ask questions from your documents
* 📝 Generate AI flashcards
* 📄 Get document summaries
* 🔍 Search concepts using RAG
* 🤖 Chat with your study materials
* 📚 Build a personalized knowledge base

Built using React, Node.js, Python, ChromaDB, MongoDB Atlas, Cloudinary, and Google Gemini.

---

## 🚀 Features

### 📄 Smart PDF Upload

Upload study materials and automatically create a searchable knowledge base.

### 💬 AI Question Answering

Ask questions directly from uploaded documents using Retrieval-Augmented Generation (RAG).

### 📝 Flashcard Generator

Generate study flashcards automatically from uploaded content.

### 📄 AI Summarization

Create concise summaries of lengthy study materials.

### 🔍 Semantic Search

Find concepts even when exact keywords are not present.

### 👤 User Authentication

Secure signup, login, and personalized document storage.

---

## 🏗️ System Architecture

```text
┌──────────────────────────┐
│   React Frontend         │
│      Port 5173          │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ Express Backend API      │
│      Port 5002          │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ Python Vector Engine     │
│      Port 8000          │
└───────┬───────────┬──────┘
        │           │
        ▼           ▼
   ChromaDB      Gemini API
        │
        ▼
   Cloudinary
```

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS

### Backend

* Node.js
* Express.js
* MongoDB Atlas
* JWT Authentication

### AI & RAG

* Python
* ChromaDB
* Google Gemini
* Embedding Models

### Storage

* Cloudinary

---

## 🔑 Required API Keys

The project uses free-tier services.

| Service       | Purpose                   |
| ------------- | ------------------------- |
| Google Gemini | AI Responses & Embeddings |
| MongoDB Atlas | Database                  |
| Cloudinary    | PDF Storage               |

### Google Gemini

Get API Key from:
https://aistudio.google.com

### MongoDB Atlas

Create a free cluster:
https://www.mongodb.com/cloud/atlas

### Cloudinary

Create a free account:
https://cloudinary.com

---

# 🚀 Local Setup

## 1. Clone Repository

```bash
git clone https://github.com/yourusername/AI-Learning-Assistant.git
cd AI-Learning-Assistant
```

---

## 2. Start Vector Engine

```bash
cd vector_engine

python -m venv venv

# Windows
venv\Scripts\activate

# Linux / Mac
source venv/bin/activate

pip install -r requirements.txt

python app.py
```

Server runs on:

```text
http://127.0.0.1:8000
```

---

## 3. Start Backend

```bash
cd backend

npm install
```

Create `.env`

```env
PORT=5002

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_random_secret

GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:5173
CHROMA_URL=http://127.0.0.1:8000
```

Start server:

```bash
npm run dev
```

Server runs on:

```text
http://localhost:5002
```

---

## 4. Start Frontend

```bash
cd frontend

npm install

npm run dev
```

Open:

```text
http://localhost:5173
```

---

## 📁 Project Structure

```text
AI-Learning-Assistant
│
├── frontend
│
├── backend
│
├── vector_engine
│
├── screenshots
│
└── README.md
```

---

## 📸 Screenshots

### Dashboard

Add Screenshot Here

### PDF Upload

Add Screenshot Here

### AI Chat

Add Screenshot Here

### Flashcards

Add Screenshot Here

---

## ⚠️ Troubleshooting

### ModuleNotFoundError

Activate virtual environment before installing packages.

```bash
venv\Scripts\activate
```

### CORS Error

Ensure:

```env
FRONTEND_URL=http://localhost:5173
```

matches your frontend URL.

### ChromaDB Error

Install:

```bash
pip install pysqlite3-binary
```

---

## 🌟 Future Enhancements

* Voice-based learning assistant
* Quiz generation
* Study progress tracking
* Multi-document chat
* AI tutor mode
* Mobile application

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to GitHub
5. Create a Pull Request

---

## 📜 License

Distributed under the MIT License.
