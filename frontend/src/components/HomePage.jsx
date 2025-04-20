import React from "react";
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="home-container fade-in">
      <div className="home-background" />
      <div className="home-content">
        <h1 className="home-title">
            <span className="home-title-line">Happy</span>
            <span className="home-title-line">Quiz App</span>
        </h1>
        
        <p className="home-subtitle">
          A fun, interactive quiz app demo for classrooms and live sessions.
        </p>
        <Link to="/start" className="get-started-btn">
          Get Ready
        </Link>
      </div>
    </div>
  );
}
