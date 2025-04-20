// simulate-votes.js
// Usage:
//   node simulate-votes.js
// Or with custom settings:
//   API_URL=http://localhost:5005 NUM_USERS=10 node simulate-votes.js

import axios from 'axios';

const API           = process.env.API_URL    || 'http://localhost:5005';
const NUM_USERS     = Number(process.env.NUM_USERS  || 10);
const AVATAR_COUNT  = 5;
// The quiz phase on the frontend lasts 7 seconds, review phase lasts 8 seconds,
// totaling 15 seconds per question.
const ANSWER_WINDOW = 7_000;   // ms
const TOTAL_WINDOW  = 15_000;  // ms

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  // 1. Get the latest session and quizzes
  const { data: cur } = await axios.get(`${API}/current-session`);
  const sessionId = cur.sessionId;
  console.log(`✔️ Current sessionId = ${sessionId}`);
  console.log(`Total questions: ${cur.quizzes.length}\n`);

  // 2. Iterate through each quiz question
  for (const quiz of cur.quizzes) {
    console.log(`—— Quiz ${quiz.id}: ${quiz.question}`);
    console.log(`Options: ${quiz.options.join(', ')}\n`);

    const start = Date.now();

    // 2.1 For each user, schedule a vote with a random delay
    const tasks = Array.from({ length: NUM_USERS }, (_, i) => {
      const userId = `user_${i + 1}`;
      const avatar = `avatar${((i) % AVATAR_COUNT) + 1}.png`;
      const choice = quiz.options[Math.floor(Math.random() * quiz.options.length)];
      const delay  = Math.random() * ANSWER_WINDOW;

      return sleep(delay).then(async () => {
        process.stdout.write(` [${userId}] ${choice} `);
        try {
          await axios.post(`${API}/answer`, {
            quizId:         quiz.id,
            sessionId,
            selectedOption: choice,
            userId,
            avatar
          });
          process.stdout.write('✔️\n');
        } catch (e) {
          process.stdout.write(`❌ ${e.response?.data || e.message}\n`);
        }
      });
    });

    // Wait for all users to finish answering
    await Promise.all(tasks);

    // 2.2 Wait for the remaining time of the review phase
    const used = Date.now() - start;
    const wait = TOTAL_WINDOW - used;
    if (wait > 0) {
      console.log(`\n(All votes submitted. Waiting ${Math.round(wait / 1000)}s for next question)\n`);
      await sleep(wait);
    }
  }

  console.log('🎉 All questions completed!');
}

main().catch(err => {
  console.error('Script execution error:', err);
  process.exit(1);
});
