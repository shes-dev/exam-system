import { useState, useEffect } from 'react';
import { getGradingStatus } from '../api/examApi';

export function useGradingStatus(submissionId, pollInterval = 2500) {
  const [status, setStatus] = useState(null); // 'pending' | 'grading' | 'graded' | 'error' | null
  const [gradingResult, setGradingResult] = useState(null);
  const [error, setError] = useState(null);
  const [isPolling, setIsPolling] = useState(false);

  useEffect(() => {
    if (!submissionId) {
      // Reset state when no submissionId
      setStatus(null);
      setGradingResult(null);
      setError(null);
      setIsPolling(false);
      return;
    }

    let intervalId = null;
    let isMounted = true;

    const pollStatus = async () => {
      try {
        const result = await getGradingStatus(submissionId);
        
        if (!isMounted) return;

        setStatus(result.status);
        setGradingResult(result.gradingResult || null);
        setError(null);

        // Stop polling if terminal state
        if (result.status === 'graded' || result.status === 'error') {
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          setIsPolling(false);
        }
      } catch (err) {
        if (!isMounted) return;
        
        setError(err.message || 'Failed to fetch grading status');
        // Continue polling on error (might be transient)
        console.error('Error polling grading status:', err);
      }
    };

    // Initial poll immediately
    setIsPolling(true);
    pollStatus();

    // Set up interval for subsequent polls
    intervalId = setInterval(() => {
      pollStatus();
    }, pollInterval);

    // Cleanup function
    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
      setIsPolling(false);
    };
  }, [submissionId, pollInterval]);

  return {
    status,
    gradingResult,
    error,
    isPolling,
  };
}
