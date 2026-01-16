/**
 * Submission domain model
 * Internal domain representation - no I/O, no DB, no HTTP
 */

import { GradingResult } from './GradingResult.js';

export type SubmissionStatus = 'pending' | 'grading' | 'graded' | 'error';

export interface SubmissionAnswer {
  questionId: number;
  answer: string;
}

export interface Submission {
  id: string;
  studentId: string;
  answers: Array<SubmissionAnswer>;
  submittedAt: Date;
  status: SubmissionStatus;
  gradingResult?: Array<GradingResult>;
}

/**
 * Create a Submission domain object
 * @param {Object} data - Submission data
 * @param {string} data.id
 * @param {string} data.studentId
 * @param {Array<{questionId: number, answer: string}>} data.answers
 * @param {Date} data.submittedAt
 * @param {SubmissionStatus} data.status
 * @param {Array<import('./GradingResult.js').GradingResult>} [data.gradingResult]
 * @returns {Submission}
 */
export function createSubmission({ id, studentId, answers, submittedAt, status, gradingResult }: { id: string; studentId: string; answers: Array<SubmissionAnswer>; submittedAt: Date; status: SubmissionStatus; gradingResult?: Array<GradingResult> }): Submission {
  return {
    id,
    studentId,
    answers,
    submittedAt,
    status,
    ...(gradingResult && { gradingResult })
  };
}
