import { getSubmission, getQuestions, updateSubmissionGrading } from '../dal/mongodbDAL.js';
import { gradeSubmission as defaultGradeSubmission } from '../dal/llmDAL.js';
import { SubmissionStatus } from '../models/Submission.js';
import { GradingResult } from '../models/GradingResult.js';
import { createGradingResult } from '../models/GradingResult.js';

interface GradingResponse {
  score: number;
  feedback: string;
}

export async function gradeSubmissionAsync(
  submissionId: string,
  gradeFunction?: (question: string, rubric: string, answer: string) => Promise<GradingResponse>
): Promise<void> {
  const gradeSubmission = gradeFunction || defaultGradeSubmission;
  try {
    const submission = await getSubmission(submissionId);
    if (!submission) {
      throw new Error(`Submission not found: ${submissionId}`);
    }

    await updateSubmissionGrading(submissionId, { status: 'grading' });

    const questions = await getQuestions();
    const gradingResults: Array<GradingResult> = [];

    for (const answer of submission.answers) {
      const question = questions.find(q => q.id === answer.questionId);
      if (!question) {
        throw new Error(`Question not found: ${answer.questionId}`);
      }

      const gradingResponse = await gradeSubmission(
        question.text,
        question.rubric,
        answer.answer
      );

      const gradingResult = createGradingResult({
        questionId: answer.questionId,
        score: gradingResponse.score,
        maxScore: 100,
        feedback: gradingResponse.feedback
      });

      gradingResults.push(gradingResult);
    }

    await updateSubmissionGrading(submissionId, {
      status: 'graded',
      gradingResult: gradingResults
    });
  } catch (error) {
    try {
      await updateSubmissionGrading(submissionId, { status: 'error' });
    } catch (updateError) {
      console.error(`Failed to update submission status to error: ${updateError}`);
    }
    throw error;
  }
}
