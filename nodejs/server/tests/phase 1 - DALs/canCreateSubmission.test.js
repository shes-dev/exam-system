import { createSubmission, getSubmission } from '../../dist/dal/mongodbDAL.js';

async function run() {
  const submission = {
    studentId: 'test-student',
    answers: [{ questionId: 1, answer: 'test' }],
    submittedAt: new Date(),
    status: 'pending'
  };

  const { id } = await createSubmission(submission);
  const stored = await getSubmission(id);

  console.log('Stored submission:', stored);
}

run()
  .then(() => {
    console.log('Test finished');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
