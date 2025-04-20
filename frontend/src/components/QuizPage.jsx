import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession, submitAnswer } from '../services/api';
import OptionStatistics from './OptionStatistics';

export default function QuizPage() {
  const sessionId = localStorage.getItem("sessionId");
  const userId    = localStorage.getItem("userId") ?? `user_${Math.floor(Math.random() * 10000)}`;
  const avatar    = localStorage.getItem("avatar") ?? "avatar1.png";
  const auto      = new URLSearchParams(window.location.search).get("auto") === "true";

  const [quizzes,      setQuizzes]      = useState([]);
  const [startTimeMs,  setStartTimeMs]  = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft,  setSecondsLeft]  = useState(15);
  const [phase,        setPhase]        = useState("waiting");
  const [selected,     setSelected]     = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getSession(sessionId).then(res => {
      setQuizzes(res.data.quizzes);
      setStartTimeMs(new Date(res.data.startTime).getTime());
      setPhase("answering");
    });
  }, [sessionId]);

  useEffect(() => {
    if (!startTimeMs || quizzes.length === 0) return;
    const timer = setInterval(() => {
      const now = Date.now();
      if (now < startTimeMs) return;

      const elapsedSec = Math.floor((now - startTimeMs) / 1000);
      const index      = Math.floor(elapsedSec / 15);
      const offset     = elapsedSec % 15;

      if (index >= quizzes.length) {
        clearInterval(timer);
        navigate(`/results/${sessionId}`);
        return;
      }
      setCurrentIndex(index);
      setSecondsLeft(15 - offset);
    }, 500);
    return () => clearInterval(timer);
  }, [startTimeMs, quizzes, navigate, sessionId]);

  useEffect(() => {
    setSelected(null);
    setPhase("answering");
  }, [currentIndex]);

  useEffect(() => {
    if (phase === "answering" && auto && !selected) {
      const opts = quizzes[currentIndex]?.options;
      if (opts?.length) {
        const rand = opts[Math.floor(Math.random() * opts.length)];
        handleAnswer(rand);
      }
    }
  }, [phase, currentIndex]);

  const handleAnswer = (option) => {
    if (phase !== "answering" || selected) return;
    setSelected(option);
    setPhase("reviewing");
    const quiz = quizzes[currentIndex];
    submitAnswer({ quizId: quiz.id, sessionId, selectedOption: option, userId, avatar });
  };

  if (!startTimeMs || quizzes.length === 0) return <div>Loading...</div>;
  if (currentIndex >= quizzes.length)     return <div>🎉 Quiz Finished!</div>;

  const currentQuiz = quizzes[currentIndex];

  return (
    <div className="quiz-page-background">
      <div className="quiz-container card">
        <h2 className="quiz-question">{currentQuiz.question}</h2>
        <div className="quiz-meta">
          <span className="timer">⏱ {secondsLeft}s</span>
          <span className="user-info">
          <img src={`/avatar/${avatar}`} alt="avatar" className="avatar" /> |{userId}
          </span>
        </div>
        {phase === "answering" && (
          <div className="options">
            {currentQuiz.options.map(opt => (
              <button
                key={opt}
                disabled={!!selected}
                onClick={() => handleAnswer(opt)}
                className={`option-button ${selected === opt ? 'selected' : ''}`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
        {phase === "reviewing" && secondsLeft <= 5 && (
          <div className="correct-answer">✅ Correct: <strong>{currentQuiz.correctAnswer}</strong></div>
        )}
        {phase === "reviewing" && (
          <div className="review-section">
            <OptionStatistics quizId={currentQuiz.id} sessionId={sessionId} />
          </div>
        )}
      </div>
    </div>
  );
  
}
