import { createSubmission, getSubmission } from '../dal/mongodbDAL.js';

const submission = {
  studentId: 'test-student',
  answers: [{ questionId: 1, answer: 'test' }],
  status: 'pending'
};

const { id } = await createSubmission(submission);
const stored = await getSubmission(id);
console.log(stored);
