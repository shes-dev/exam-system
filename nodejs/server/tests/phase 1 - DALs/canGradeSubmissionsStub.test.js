import { gradeSubmission } from '../../dist/dal/llmDAL.js';

async function runTest() {
  const result = await gradeSubmission(
    'What is polymorphism?',
    'Explain inheritance and overriding',
    'Polymorphism allows...'
  );

  console.log('Grading result:', result);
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
