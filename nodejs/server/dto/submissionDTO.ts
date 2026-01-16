import { SubmissionAnswer } from '../models/Submission.js';

export interface SubmissionRequestDTO {
  studentId: string;
  answers: Array<SubmissionAnswer>;
}

export interface SubmissionResponseDTO {
  success: boolean;
  message: string;
  submissionId: string;
}
