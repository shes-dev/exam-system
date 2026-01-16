import { getAllQuestions } from '../../dist/services/questionService.js';

async function runTest() {
  const result = await getAllQuestions();

  console.log('Service result:', result);

  if (result.success !== true) {
    throw new Error('Expected success === true');
  }

  if (!Array.isArray(result.questions)) {
    throw new Error('Expected questions to be an array');
  }

  console.log(`Retrieved ${result.questions.length} questions`);
}

runTest()
  .then(() => {
    console.log('✅ canGetAllQuestions test passed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Test failed:', err);
    process.exit(1);
  });
