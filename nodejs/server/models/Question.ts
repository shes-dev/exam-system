/**
 * Question domain model
 * Internal domain representation - no I/O, no DB, no HTTP
 */

export interface Question {
  id: number;
  text: string;
  rubric: string;
}

/**
 * Create a Question domain object
 * @param {Object} data - Question data
 * @param {number} data.id
 * @param {string} data.text
 * @param {string} data.rubric
 * @returns {Question}
 */
export function createQuestion({ id, text, rubric }: { id: number; text: string; rubric: string }): Question {
  return {
    id,
    text,
    rubric
  };
}
