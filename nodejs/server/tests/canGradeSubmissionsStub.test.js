import { gradeSubmission } from '../dal/llmDAL.js';

const result = await gradeSubmission(
  'What is polymorphism?',
  'Explain inheritance and overriding',
  'Polymorphism allows...'
);

console.log(result);
