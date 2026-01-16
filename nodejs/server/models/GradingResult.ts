/**
 * GradingResult domain model
 * Internal domain representation - no I/O, no DB, no HTTP
 */

export interface GradingResult {
  questionId: number;
  score: number;
  maxScore: number;
  feedback: string;
}

/**
 * Create a GradingResult domain object
 * @param {Object} data - Grading result data
 * @param {number} data.questionId
 * @param {number} data.score
 * @param {number} [data.maxScore=100] - Default maxScore is 100
 * @param {string} data.feedback
 * @returns {GradingResult}
 */
export function createGradingResult({ questionId, score, maxScore = 100, feedback }: { questionId: number; score: number; maxScore?: number; feedback: string }): GradingResult {
  return {
    questionId,
    score,
    maxScore,
    feedback
  };
}
