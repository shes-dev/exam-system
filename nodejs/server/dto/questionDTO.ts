import { Question } from '../models/Question.js';

export interface QuestionResponseDTO {
  success: boolean;
  questions: Question[];
}
