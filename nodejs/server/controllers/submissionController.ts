import { Request, Response } from 'express';
import { createSubmission, getSubmissionStatus } from '../services/submissionService.js';
import { SubmissionRequestDTO } from '../dto/submissionDTO.js';
import { asyncHandler } from './controllerWrapper.js';

export const submitAnswers = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Partial<SubmissionRequestDTO>;

  if (!body.studentId || !body.answers) {
    res.status(400).json({
      success: false,
      error: 'Missing required fields: studentId and answers'
    });
    return;
  }

  if (!Array.isArray(body.answers)) {
    res.status(400).json({
      success: false,
      error: 'Answers must be an array'
    });
    return;
  }

  if (body.answers.length === 0) {
    res.status(400).json({
      success: false,
      error: 'Answers array cannot be empty'
    });
    return;
  }

  for (const answer of body.answers) {
    if (typeof answer.questionId !== 'number' || typeof answer.answer !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Each answer must have questionId (number) and answer (string)'
      });
      return;
    }
  }

  const dto: SubmissionRequestDTO = {
    studentId: body.studentId,
    answers: body.answers
  };

  const result = await createSubmission(dto);
  res.status(201).json(result);
});

export const getGradingStatus = asyncHandler(async (req: Request, res: Response) => {
  const submissionId = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0];

  if (!submissionId) {
    const err = new Error('Missing submission ID');
    (err as any).statusCode = 400;
    throw err;
  }

  try {
    const result = await getSubmissionStatus(submissionId);
    res.status(200).json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (errorMessage.includes('not found')) {
      const err = new Error(errorMessage);
      (err as any).statusCode = 404;
      throw err;
    }

    throw error;
  }
});
