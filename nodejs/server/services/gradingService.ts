import { getSubmission, getQuestions, updateSubmissionGrading } from '../dal/mongodbDAL.js';
import { gradeSubmission as defaultGradeSubmission } from '../dal/llmDAL.js';
import { SubmissionStatus } from '../models/Submission.js';
import { GradingResult } from '../models/GradingResult.js';
import { createGradingResult } from '../models/GradingResult.js';
import pLimit from 'p-limit';

interface GradingResponse {
  score: number;
  feedback: string;
}

// Bounded concurrency: limit to 2-3 concurrent LLM calls to avoid Azure rate limits
// Sequential await would be too slow (~30-55s total), raw Promise.all would risk rate limits
const GRADING_CONCURRENCY_LIMIT = parseInt(process.env.GRADING_CONCURRENCY_LIMIT || '2', 10);

export async function gradeSubmissionAsync(
  submissionId: string,
  gradeFunction?: (question: string, rubric: string, answer: string) => Promise<GradingResponse>
): Promise<void> {
  const gradeSubmission = gradeFunction || defaultGradeSubmission;
  const startTime = performance.now();
  const limit = pLimit(GRADING_CONCURRENCY_LIMIT);
  try {
    const submission = await getSubmission(submissionId);
    if (!submission) {
      throw new Error(`Submission not found: ${submissionId}`);
    }

    await updateSubmissionGrading(submissionId, { status: 'grading' });

    const questions = await getQuestions();

    // Process all questions in parallel with bounded concurrency
    // Using Promise.all preserves order, limit() prevents rate limit issues
    const gradingResults = await Promise.all(
      submission.answers.map(async (answer) => {
        const question = questions.find(q => q.id === answer.questionId);
        if (!question) {
          throw new Error(`Question not found: ${answer.questionId}`);
        }

        const questionStartTime = performance.now();
        const gradingResponse = await limit(() => gradeSubmission(
          question.text,
          question.rubric,
          answer.answer
        ));
        const questionElapsedTime = (performance.now() - questionStartTime) / 1000;
        console.log(`Question ${answer.questionId} graded in ${questionElapsedTime.toFixed(2)}s`);

        return createGradingResult({
          questionId: answer.questionId,
          score: gradingResponse.score,
          maxScore: 100,
          feedback: gradingResponse.feedback
        });
      })
    );

    const totalTime = (performance.now() - startTime) / 1000;
    console.log(`Total grading time: ${totalTime.toFixed(2)}s`);

    await updateSubmissionGrading(submissionId, {
      status: 'graded',
      gradingResult: gradingResults
    });
  } catch (error) {
    const totalTime = (performance.now() - startTime) / 1000;
    console.log(`Total grading time (with error): ${totalTime.toFixed(2)}s`);
    try {
      await updateSubmissionGrading(submissionId, { status: 'error' });
    } catch (updateError) {
      console.error(`Failed to update submission status to error: ${updateError}`);
    }
    throw error;
  }
}
