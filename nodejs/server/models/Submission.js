/**
 * Submission domain model
 * Internal domain representation - no I/O, no DB, no HTTP
 */

/**
 * @typedef {'pending'|'grading'|'graded'|'error'} SubmissionStatus
 */

/**
 * @typedef {Object} Submission
 * @property {string} id - Submission identifier (MongoDB ObjectId as string)
 * @property {string} studentId - Student identifier
 * @property {Array<{questionId: number, answer: string}>} answers - Student answers
 * @property {Date} submittedAt - Submission timestamp
 * @property {SubmissionStatus} status - Submission status
 * @property {Array<import('./GradingResult.js').GradingResult>} [gradingResult] - Optional grading results
 */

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
export function createSubmission({ id, studentId, answers, submittedAt, status, gradingResult }) {
  return {
    id,
    studentId,
    answers,
    submittedAt,
    status,
    ...(gradingResult && { gradingResult })
  };
}
