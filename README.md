# Happy Quiz App

A real-time quiz and voting system demo project built with **ASP.NET Core Minimal API**. Features a React frontend for interactive, multi-user participation with live statistics and engaging UI.

## 📋 Project Overview

Happy Quiz App is a lightweight real-time quiz system that demonstrates how to build efficient backend services using ASP.NET Core Minimal API. The project adopts a frontend-backend separation architecture, supporting admin quiz creation, real-time user participation, and dynamic statistical result display.

## ✨ Key Features

- 🎯 **Real-time Multi-user Quiz Sessions** - Support for multiple users participating simultaneously
- 📊 **Dynamic Statistics Display** - Real-time answer statistics with animated results
- 👤 **Custom Avatar Selection** - Users can choose personalized avatars
- 🎨 **Modern UI Design** - Mentimeter-style visual interface
- ⚙️ **Admin Interface** - Create quizzes and manage sessions
- 🤖 **Automated Testing Script** - Simulate multi-user voting for testing

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Backend** | ASP.NET Core Minimal API | .NET 9 |
| **Frontend** | React + CSS | 18+ |
| **Database** | Entity Framework Core + SQLite | 9.0 |
| **UI Animation** | Framer Motion | Latest |
| **HTTP Client** | Axios | Latest |
| **Runtime** | Node.js | 18+ |

## 🔧 Technical Highlights

### ASP.NET Core Minimal API Features
- **Minimal API Architecture** - Concise and readable route definitions
- **Zero-configuration JSON Handling** - Built-in `System.Text.Json` automatic serialization
- **Entity Framework Integration** - SQLite database with code-first migrations
- **Dependency Injection** - Automatic injection of `DbContext`, logging, and other services
- **Single-file Architecture** - Complete functionality in `Program.cs`
- **Concurrency Testing** - Custom scripts to simulate multi-user requests

## 📋 Prerequisites

- ✅ [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- ✅ [Node.js 18+](https://nodejs.org/)
- ✅ SQLite (via Entity Framework Core)

Verify .NET SDK installation:
```bash
dotnet --version
```

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/UOA-CS732-S1-2025/cs732-assignment-Lucas1479.git
cd MinimalApiDemo
```

### 2. Backend Setup
```bash
cd backend
dotnet restore
dotnet ef database update
dotnet run
```
Backend will start at `http://localhost:5005`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend will start at `http://localhost:3000`

### 4. Environment Configuration
Create `.env` file in `frontend` directory:
```env
REACT_APP_API_URL=http://localhost:5005
```

### 5. Simulate Voting Test
```bash
cd frontend
API_URL=http://localhost:5005 NUM_USERS=10 node simulate-votes.js
```

## 📚 API Documentation

### Quiz Endpoints
- `GET /api/quizzes` - Get all quizzes
- `POST /api/quizzes` - Create new quiz
- `GET /api/quizzes/{id}` - Get specific quiz
- `POST /api/quizzes/{id}/start` - Start quiz session

### Voting Endpoints
- `POST /api/votes` - Submit vote
- `GET /api/votes/{quizId}/statistics` - Get voting statistics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details

## 👨‍💻 Author

**Lucas1479** - [GitHub](https://github.com/Lucas1479)

## 🙏 Acknowledgments

- ASP.NET Core team for the Minimal API framework
- React community for excellent component libraries
- Entity Framework Core for database support
