import { useState } from 'react';
import { fetchQuestions, submitAnswers } from '../api/examApi';

export function useExamSubmission() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [studentId, setStudentId] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'submitting' | 'submitted'
  const [error, setError] = useState(null);
  const [submissionId, setSubmissionId] = useState(null);

  const loadQuestions = async () => {
    try {
      setStatus('loading');
      setError(null);
      const data = await fetchQuestions();
      setQuestions(data.questions);

      // Initialize answers object
      const initialAnswers = {};
      data.questions.forEach((q) => {
        initialAnswers[q.id] = '';
      });
      setAnswers(initialAnswers);
      setStatus('idle');
    } catch (err) {
      setError('Failed to load questions. Please make sure the backend is running.');
      console.error(err);
      setStatus('idle');
    }
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const submit = async () => {
    if (!studentId.trim()) {
      setError('Please enter your Student ID');
      return null;
    }

    // Convert answers object to array format
    const answersArray = Object.entries(answers).map(
      ([questionId, answer]) => ({
        questionId: parseInt(questionId),
        answer: answer,
      })
    );

    try {
      setStatus('submitting');
      setError(null);
      const result = await submitAnswers(studentId, answersArray);
      
      if (result.success && result.submissionId) {
        setSubmissionId(result.submissionId);
        setStatus('submitted');
        return result.submissionId;
      } else {
        throw new Error('Submission failed: Invalid response from server');
      }
    } catch (err) {
      setError('Failed to submit answers. Please try again.');
      console.error(err);
      setStatus('idle');
      return null;
    }
  };

  return {
    questions,
    answers,
    studentId,
    status,
    error,
    submissionId,
    loadQuestions,
    handleAnswerChange,
    setStudentId,
    submit,
  };
}
