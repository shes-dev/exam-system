import { createSubmission, getSubmission, updateSubmissionGrading } from '../../dist/dal/mongodbDAL.js';

async function runTest() {
  const submission = {
    studentId: 'test-student',
    answers: [{ questionId: 1, answer: 'test' }],
    submittedAt: new Date(),
    status: 'pending'
  };

  const createResult = await createSubmission(submission);
  const { id } = createResult;

  const stored = await getSubmission(id);
  console.log('Stored submission:', stored);

  await updateSubmissionGrading(id, {
    status: 'graded',
    gradingResult: {
      questionId: 1,
      score: 85,
      maxScore: 100,
      feedback: 'Good explanation'
    }
  });

  const updated = await getSubmission(id);
  console.log('Grading result:', updated.gradingResult);
  console.log('Updated submission:', updated);
}

runTest()
  .then(() => {
    console.log('Test finished successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Test failed:', err);
    process.exit(1);
  });
