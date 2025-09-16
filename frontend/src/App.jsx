import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import HomePage from './components/HomePage';
import StartPage from './components/StartPage';
import QuizPage from './components/QuizPage';
import ResultsPage from './components/ResultsPage';
import AdminPage from './components/AdminPage';
import QuizUploader from './components/QuizUploader';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/start" element={<StartPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/results/:sessionId" element={<ResultsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/upload" element={<QuizUploader />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
