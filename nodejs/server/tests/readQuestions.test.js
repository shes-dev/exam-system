import { getQuestions } from '../dal/mongodbDAL.js'

const questions = await getQuestions();
console.log(questions);