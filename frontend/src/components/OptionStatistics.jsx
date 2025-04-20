import React, { useEffect, useState } from 'react';
import { getResults } from '../services/api';

export default function OptionStatistics({ quizId, sessionId }) {
  const [results, setResults] = useState({});

  useEffect(() => {
    const fetch = () =>
      getResults(quizId, sessionId)
        .then(res => setResults(res.data))
        .catch(err => console.error("Error loading stats:", err));
    fetch();
    const iv = setInterval(fetch, 1000);
    return () => clearInterval(iv);
  }, [quizId, sessionId]);

  const totalVotes = Object.values(results).reduce((acc, voters) => acc + voters.length, 0);

  const getColorByUserId = (userId) => {
    const colors = [
      "#e57373", "#64b5f6", "#81c784", "#ffd54f",
      "#4db6ac", "#ba68c8", "#ff8a65", "#a1887f",
      "#90a4ae", "#f06292"
    ];
    // 用 userId 的 hash 映射颜色
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };
  

  return (
    <div className="stat-section">
      <h3 className="stat-title">Answer Statistics</h3>
      <div className="stat-list">
        {Object.entries(results).map(([option, voters]) => {
          const percent = totalVotes ? (voters.length / totalVotes) * 100 : 0;
          return (
            <div key={option} className="stat-card">
              <div className="stat-bar" style={{ width: `${percent}%` }} />
              <div className="stat-header">
                <span className="stat-option">{option}</span>
                <span className="stat-count">{voters.length} {voters.length === 1 ? 'vote' : 'votes'}</span>
              </div>
              <div className="stat-avatars">
                {voters.map((voter, i) => (
                  <div
                    key={voter.userId + i}
                    className="stat-avatar"
                    title={voter.userId}
                    style={{
                      marginLeft: i === 0 ? 0 : -12,
                      border: `2px solid ${getColorByUserId(voter.userId)}` // ✅ 颜色映射
                    }}
                  >
                    <img
                      src={`/avatar/${voter.avatar}`}
                      alt={voter.userId}
                      className="avatar-img-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
