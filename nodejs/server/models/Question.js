/**
 * Question domain model
 * Internal domain representation - no I/O, no DB, no HTTP
 */

/**
 * @typedef {Object} Question
 * @property {number} id - Question identifier
 * @property {string} text - Question text
 * @property {string} rubric - Grading rubric
 */

/**
 * Create a Question domain object
 * @param {Object} data - Question data
 * @param {number} data.id
 * @param {string} data.text
 * @param {string} data.rubric
 * @returns {Question}
 */
export function createQuestion({ id, text, rubric }) {
  return {
    id,
    text,
    rubric
  };
}
