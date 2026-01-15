/**
 * GradingResult domain model
 * Internal domain representation - no I/O, no DB, no HTTP
 */

/**
 * @typedef {Object} GradingResult
 * @property {number} questionId - Question identifier
 * @property {number} score - Score achieved (0-100)
 * @property {number} maxScore - Maximum possible score (fixed at 100)
 * @property {string} feedback - Grading feedback
 */

/**
 * Create a GradingResult domain object
 * @param {Object} data - Grading result data
 * @param {number} data.questionId
 * @param {number} data.score
 * @param {number} [data.maxScore=100] - Default maxScore is 100
 * @param {string} data.feedback
 * @returns {GradingResult}
 */
export function createGradingResult({ questionId, score, maxScore = 100, feedback }) {
  return {
    questionId,
    score,
    maxScore,
    feedback
  };
}
