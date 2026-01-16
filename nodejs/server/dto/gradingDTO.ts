import { SubmissionStatus } from '../models/Submission.js';
import { GradingResult } from '../models/GradingResult.js';

export interface GradingStatusResponseDTO {
  submissionId: string;
  status: SubmissionStatus;
  gradingResult?: {
    totalScore: number;
    maxScore: number;
    questionResults: Array<GradingResult>;
  };
}
