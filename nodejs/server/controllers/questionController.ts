import { Request, Response } from 'express';
import { getAllQuestions } from '../services/questionService.js';
import { asyncHandler } from './controllerWrapper.js';

export const getQuestions = asyncHandler(async (req: Request, res: Response) => {
  const result = await getAllQuestions();
  res.status(200).json(result);
});
