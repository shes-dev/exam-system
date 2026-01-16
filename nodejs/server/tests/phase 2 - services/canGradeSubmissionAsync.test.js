import { createSubmission, getSubmission } from '../../dist/dal/mongodbDAL.js';
import { gradeSubmissionAsync } from '../../dist/services/gradingService.js';

// --- TEST DATA ---
const submission = {
  studentId: 'test-student',
  answers: [
    { questionId: 1, answer: 'Polymorphism allows...' }
  ],
  submittedAt: new Date(),
  status: 'pending'
};

async function runTest() {
  console.log('Creating submission...');
  const { id } = await createSubmission(submission);

  console.log('Running gradeSubmissionAsync with real LLM...');
  await gradeSubmissionAsync(id);

  const updated = await getSubmission(id);

  console.log('Updated submission:', updated);

  // --- Assertions (manual but explicit) ---
  if (updated.status !== 'graded') {
    throw new Error(`Expected status 'graded', got '${updated.status}'`);
  }

  if (!updated.gradingResult || updated.gradingResult.length !== 1) {
    throw new Error('Expected gradingResult with one entry');
  }

  const result = updated.gradingResult[0];

  if (typeof result.score !== 'number' || result.score < 0 || result.score > 100) {
    throw new Error(`Expected score between 0-100, got ${result.score}`);
  }

  if (!result.feedback || typeof result.feedback !== 'string') {
    throw new Error('Expected feedback string');
  }

  console.log(`✅ canGradeSubmissionAsync test passed - Score: ${result.score}, Feedback length: ${result.feedback.length} chars`);
}

// Run + exit cleanly
runTest()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('❌ Test failed:', err);
    process.exit(1);
  });
