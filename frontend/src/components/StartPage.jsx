import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const avatars = [
  "avatar1.png",
  "avatar2.png",
  "avatar3.png",
  "avatar4.png",
  "avatar5.png"
];

export default function StartPage() {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(avatars[0]);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSession = () => {
      axios
        .get(`${process.env.REACT_APP_API_URL}/current-session`)
        .then(res => {
          const latest = res.data;
          setSessionInfo(prev =>
            !prev || prev.sessionId !== latest.sessionId ? latest : prev
          );
        })
        .catch(() => setSessionInfo(null))
        .finally(() => setLoading(false));
    };

    fetchSession();
    const interval = setInterval(fetchSession, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = () => {
    if (!name || !avatar || !sessionInfo) return;
    localStorage.setItem("userId", name);
    localStorage.setItem("avatar", avatar);
    localStorage.setItem("sessionId", sessionInfo.sessionId);
    localStorage.setItem("startTime", sessionInfo.startTime);
    localStorage.setItem("quizzes", JSON.stringify(sessionInfo.quizzes));
    navigate("/quiz");
  };

  const handleSimulate = async () => {
    if (!sessionInfo?.sessionId) return;
    setSubmitting(true);
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/simulate-vote`, {
        sessionId: sessionInfo.sessionId
      });
    } catch (err) {
      alert("Simulation failed.");
    }
    setSubmitting(false);
  };

  const handleQuickDemo = async () => {
    const groupId = 1; 
    setSubmitting(true);
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/start-session`, { groupId });
      const sessionId = res.data.sessionId;
      const startTime = res.data.startTime;
  
      localStorage.setItem("userId", name || "demo_user");
      localStorage.setItem("avatar", avatar);
      localStorage.setItem("sessionId", sessionId);
      localStorage.setItem("startTime", startTime);
  
      const groupRes = await axios.get(`${process.env.REACT_APP_API_URL}/group/${groupId}`);
      localStorage.setItem("quizzes", JSON.stringify(groupRes.data.quizzes));
  
      await axios.post(`${process.env.REACT_APP_API_URL}/simulate-vote`, { sessionId });
  
      navigate("/quiz");
    } catch (err) {
      alert("Quick demo failed.");
    }
    setSubmitting(false);
  };
  

  return (
    <div className="start-container">
      <div className="start-card">
        <h2 className="start-title">Join the Quiz</h2>

        <label className="start-label">Your Name</label>
        <input
          className="start-input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your nickname"
        />

        <label className="start-label">Choose Avatar</label>
        <div className="avatar-select">
          {avatars.map((src) => (
            <img
              key={src}
              src={`/avatar/${src}`}
              alt="avatar"
              className={`avatar-option ${avatar === src ? "selected" : ""}`}
              onClick={() => setAvatar(src)}
            />
          ))}
        </div>

        {loading ? (
          <p className="start-status">Checking for active session...</p>
        ) : sessionInfo ? (
          <div className="button-group">
            <button className="demo-button" onClick={handleQuickDemo} disabled={submitting}>
              Quick Demo
            </button>
            <button className="orange-button" onClick={handleSimulate} disabled={submitting}>
              Simulate Voting
            </button>
            <button className="primary-button" onClick={handleStart} disabled={!name}>
              Join Quiz
            </button>
          </div>
        ) : (
          <p className="start-status">No active session. Please wait for admin to start.</p>
        )}

        <div className="admin-link">
          <a href="/admin">Go to Admin Panel</a>
        </div>
      </div>
    </div>
  );
}
