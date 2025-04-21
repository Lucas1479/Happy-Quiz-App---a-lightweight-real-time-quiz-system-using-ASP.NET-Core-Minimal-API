import axios from 'axios';

const API = process.env.REACT_APP_API_URL;

export const getGroups = () => axios.get(`${API}/groups`);
export const createGroup = (group) => axios.post(`${API}/group`, group);
export const deleteGroup = (id) => axios.delete(`${API}/group/${id}`);
export const startSession = (groupId) => axios.post(`${API}/group/${groupId}/session/start`);
export const getSession = (sessionId) => axios.get(`${API}/session/${sessionId}`);
export const getCurrentSession = () => axios.get(`${API}/current-session`);


export const submitAnswer = (answer) => axios.post(`${API}/answer`, answer);
export const getResults = (quizId, sessionId) =>
  axios.get(`${API}/quiz/${quizId}/results`, {
    params: { sessionId }
  });

export const getSessionSummary = (sessionId) =>
  axios.get(`${API}/session/${sessionId}/summary`);

export const uploadQuizzesToGroup = (groupId, quizzes) =>
  axios.post(`${API}/group/${groupId}/quizzes`, quizzes);


export const simulateVote = (sessionId) =>
 axios.post(`${API}/simulate-vote`, { sessionId });