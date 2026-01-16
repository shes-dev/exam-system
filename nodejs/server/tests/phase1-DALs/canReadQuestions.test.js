import { getQuestions } from '../../dist/dal/mongodbDAL.js';

async function runTest() {
  const questions = await getQuestions();
  console.log('Questions:', questions);
}

runTest()
  .then(() => {
    console.log('Test finished');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Test failed:', err);
    process.exit(1);
  });
