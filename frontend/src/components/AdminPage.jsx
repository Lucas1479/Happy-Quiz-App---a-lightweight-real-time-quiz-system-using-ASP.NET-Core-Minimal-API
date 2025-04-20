import React, { useEffect, useState } from 'react';
import {
  getGroups,
  createGroup,
  deleteGroup,
  startSession
} from '../services/api';
import QuizUploader from './QuizUploader';

export default function AdminPage() {
  const [groups, setGroups] = useState([]);
  const [showUploader, setShowUploader] = useState(false);
  const [starting, setStarting] = useState(null);

  const fetchGroups = async () => {
    const res = await getGroups();
    setGroups(res.data);
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleDelete = async (id) => {
    await deleteGroup(id);
    fetchGroups();
  };

  const handleStartSession = async (groupId) => {
    setStarting(groupId);
    const res = await startSession(groupId);
    alert(`Session ${res.data.sessionId} started at ${res.data.startTime}`);
    setStarting(null);
  };

  const handleUploaded = () => {
    setShowUploader(false);
    fetchGroups();
  };

  return (
    <div className="admin-container">
      <h2 className="admin-title">Admin - Quiz Groups</h2>

      <div className="group-card-container">
        {groups.map((g) => (
          <div key={g.id} className="group-card">
            <div className="group-name">{g.name}</div>
            <div className="group-actions">
              <button
                className="btn start-btn"
                onClick={() => handleStartSession(g.id)}
                disabled={starting === g.id}
              >
                {starting === g.id ? 'Starting...' : '▶ Start Quiz'}
              </button>
              <button
                className="btn delete-btn"
                onClick={() => handleDelete(g.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="upload-toggle">
        <button
          className="btn add-btn"
          onClick={() => setShowUploader(!showUploader)}
        >
          {showUploader ? '✖ Close Uploader' : 'Create Quizzes'}
        </button>
      </div>

      {showUploader && (
        <div className="uploader-wrapper">
          <QuizUploader onUploadSuccess={handleUploaded} />
        </div>
      )}
    </div>
  );
}
