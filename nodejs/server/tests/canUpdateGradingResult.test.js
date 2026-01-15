import { createSubmission, getSubmission, updateSubmissionGrading } from '../dal/mongodbDAL.js';

const submission = {
  studentId: 'test-student',
  answers: [{ questionId: 1, answer: 'test' }],
  status: 'pending'
};

async function runTest() {
const { id } = await createSubmission(submission);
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
  return updated;
}

const updated = await runTest();
console.log('Updated submission:', updated);