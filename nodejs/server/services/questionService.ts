import { getQuestions } from '../dal/mongodbDAL.js';
import { QuestionResponseDTO } from '../dto/questionDTO.js';

export async function getAllQuestions(): Promise<QuestionResponseDTO> {
  try {
    const questions = await getQuestions();
    return {
      success: true,
      questions
    };
  } catch (error) {
    throw new Error(`Failed to fetch questions: ${error instanceof Error ? error.message : String(error)}`);
  }
}
