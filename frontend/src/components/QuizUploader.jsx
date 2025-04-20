import React, { useState } from 'react';
import { uploadQuizzesToGroup } from '../services/api';

export default function QuizUploader() {
  const [groupName, setGroupName] = useState('');
  const [quizzes, setQuizzes] = useState([]);

  const addQuiz = () => {
    setQuizzes([...quizzes, {
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      correctAnswer: ''
    }]);
  };

  const updateQuiz = (index, field, value) => {
    const updated = [...quizzes];
    updated[index][field] = value;
    if (field === 'correctIndex') {
      const idx = parseInt(value);
      updated[index].correctAnswer = updated[index].options[idx] ?? '';
    }
    setQuizzes(updated);
  };

  const updateOption = (quizIndex, optionIndex, value) => {
    const updated = [...quizzes];
    updated[quizIndex].options[optionIndex] = value;
    if (optionIndex === updated[quizIndex].correctIndex) {
      updated[quizIndex].correctAnswer = value;
    }
    setQuizzes(updated);
  };

  const removeQuiz = (index) => {
    const updated = quizzes.filter((_, i) => i !== index);
    setQuizzes(updated);
  };

  const handleSubmit = async () => {
    try {
      await uploadQuizzesToGroup(groupName, quizzes);
      alert('Quiz group uploaded successfully!');
      setGroupName('');
      setQuizzes([]);
    } catch (err) {
      console.error(err);
      alert('Failed to upload quiz group.');
    }
  };

  return (
    <div className="quiz-uploader">
      <h2 className="quiz-title">Create a New Quiz Group</h2>
      <input
        type="text"
        placeholder="Enter group name"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        className="group-name-input"
      />

      {quizzes.map((quiz, qIdx) => (
        <div key={qIdx} className="question-card">
          <h4>Question {qIdx + 1}</h4>
          <textarea
            placeholder="Enter question"
            value={quiz.question}
            onChange={(e) => updateQuiz(qIdx, 'question', e.target.value)}
            className="question-input"
          />

          <div className="options-list">
            {quiz.options.map((opt, oIdx) => (
              <div key={oIdx} className="option-item">
                <input
                  type="radio"
                  name={`correct-${qIdx}`}
                  checked={quiz.correctIndex === oIdx}
                  onChange={() => updateQuiz(qIdx, 'correctIndex', oIdx)}
                />
                <input
                  type="text"
                  placeholder={`Option ${oIdx + 1}`}
                  value={opt}
                  onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                  className="option-input"
                />
              </div>
            ))}
            <button className="add-button" onClick={() => updateQuiz(qIdx, 'options', [...quiz.options, ''])}>
              + Add Option
            </button>
          </div>

          <div className="action-buttons">
            <button className="delete-button" onClick={() => removeQuiz(qIdx)}>Delete</button>
          </div>
        </div>
      ))}

      <div className="action-buttons" style={{ marginTop: "2rem" }}>
        <button className="add-button" onClick={addQuiz}>Add New Question</button>
        <button className="confirm-button" onClick={handleSubmit}>Upload Group</button>
      </div>
    </div>
  );
}
