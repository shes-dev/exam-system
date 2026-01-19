import { createSubmission as createSubmissionDAL, getSubmission } from '../dal/mongodbDAL.js';
import { gradeSubmissionAsync } from './gradingService.js';
import { SubmissionRequestDTO, SubmissionResponseDTO } from '../dto/submissionDTO.js';
import { GradingStatusResponseDTO } from '../dto/gradingDTO.js';

export async function createSubmission(dto: SubmissionRequestDTO): Promise<SubmissionResponseDTO> {
  if (!dto.studentId || !dto.answers) {
    throw new Error('Missing required fields: studentId and answers');
  }

  if (!Array.isArray(dto.answers)) {
    throw new Error('Answers must be an array');
  }

  const submission = await createSubmissionDAL({
    studentId: dto.studentId,
    answers: dto.answers,
    submittedAt: new Date(),
    status: 'pending'
  });

  gradeSubmissionAsync(submission.id).catch(error => {
    console.error(`Failed to grade submission ${submission.id}:`, error);
  });
  console.log('Submission created with id :', submission.id);
  
  return {
    success: true,
    message: 'Answers submitted successfully',
    submissionId: submission.id
  };
}

export async function getSubmissionStatus(submissionId: string): Promise<GradingStatusResponseDTO> {
  const submission = await getSubmission(submissionId);
  
  if (!submission) {
    throw new Error(`Submission not found: ${submissionId}`);
  }

  const result: GradingStatusResponseDTO = {
    submissionId: submission.id,
    status: submission.status
  };

  if (submission.gradingResult && submission.gradingResult.length > 0) {
    const totalScore = submission.gradingResult.reduce((sum, r) => sum + r.score, 0);
    const maxScore = submission.gradingResult.reduce((sum, r) => sum + r.maxScore, 0);

    result.gradingResult = {
      totalScore,
      maxScore,
      questionResults: submission.gradingResult
    };
  }

  return result;
}
