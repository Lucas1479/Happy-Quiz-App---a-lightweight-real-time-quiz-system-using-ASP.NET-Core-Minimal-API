#  Happy Quiz App

A demo project showcasing **ASP.NET Core Minimal API**  as a lightweight and efficient backend for real-time quiz and voting systems. Built with React frontend to support interactive, event-based participation.

---

## 🚀 Features

- Real-time multi-user quiz sessions
- Live answer statistics and animated result display
- Custom avatar selection and visually engaging UI
- Admin interface to create quizzes and start sessions
- Automated vote simulation script

---

## 💡 Tech Stack

| Layer    | Technology                     |
|----------|--------------------------------|
| Backend  | C# Minimal API (.NET 8)        |
| Frontend | React + CSS (Mentimeter style) |
| DB       | Entity Framework + SQLite      |
| Extras   | Framer Motion, Axios, Node.js  |

---

### 🧩 Tech Highlights (C# Minimal API)

- **Minimal API** architecture with extremely concise and readable route definitions  
-  **Zero configuration JSON handling** via built-in `System.Text.Json` (no need for manual serialization setup)  
-  Integrated with **SQLite + Entity Framework Core**, with automatic code-first DB updates  
- **Implicit dependency injection** for services like `DbContext`, logging, and route handlers  
-  Custom script to simulate **concurrent requests** for testing real-time performance  
- Single file `Program.cs` for maximum clarity and minimal template. 
---

## Environment Requirements

This project uses **ASP.NET Core Minimal API**, available in **.NET 6+**, and is tested with:

- ✅ [.NET 8 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/8.0)
- ✅ [Node.js 18+](https://nodejs.org/)
- ✅ SQLite (via Entity Framework Core)

Make sure `.NET 8 SDK` is installed and available on your system:

```bash
dotnet --version
```
---

## 🛠️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/UOA-CS732-S1-2025/cs732-assignment-Lucas1479.git
cd happy-quiz-app
```
### 2. Backend Setup
```bash
cd backend
dotnet restore
dotnet ef database update
dotnet run
```
Make sure .NET 8 SDK is installed, before this step.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Ensure `REACT_APP_API_URL` is set to your backend base URL in env file(e.g., http://localhost:5005).

### Simulate Votes
Run simulated vote script using Node.js:(Use your own port)
```bash
cd frontend
API_URL=http://localhost:5005 NUM_USERS=10 node simulate-votes.js
```
