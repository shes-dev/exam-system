import express from 'express';
import { submitAnswers, getGradingStatus } from '../controllers/submissionController.js';

const router = express.Router();

router.post('/submit', submitAnswers);
router.get('/submissions/:id/status', getGradingStatus);

export default router;

