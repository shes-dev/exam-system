import React, { useState } from 'react';
import { getGradingStatus } from '../api/examApi';

function TestGradingStatus() {
  const [submissionId, setSubmissionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleTest = async () => {
    if (!submissionId.trim()) {
      alert('Please enter a submission ID');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await getGradingStatus(submissionId);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch grading status');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Test getGradingStatus</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <label>
          Submission ID:
          <input
            type="text"
            value={submissionId}
            onChange={(e) => setSubmissionId(e.target.value)}
            placeholder="Enter submission ID"
            style={{ marginLeft: '10px', padding: '5px', width: '300px' }}
          />
        </label>
        <button
          onClick={handleTest}
          disabled={loading || !submissionId.trim()}
          style={{ marginLeft: '10px', padding: '5px 15px' }}
        >
          {loading ? 'Loading...' : 'Test'}
        </button>
      </div>

      {error && (
        <div style={{ color: 'red', marginBottom: '20px' }}>
          Error: {error}
        </div>
      )}

      {result && (
        <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '5px' }}>
          <h3>Result:</h3>
          <pre style={{ background: '#f5f5f5', padding: '10px', overflow: 'auto' }}>
            {JSON.stringify(result, null, 2)}
          </pre>
          
          <div style={{ marginTop: '15px' }}>
            <strong>Status:</strong> {result.status}
            {result.gradingResult && (
              <div style={{ marginTop: '10px' }}>
                <strong>Score:</strong> {result.gradingResult.totalScore} / {result.gradingResult.maxScore}
                <br />
                <strong>Questions Graded:</strong> {result.gradingResult.questionResults?.length || 0}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginTop: '30px', fontSize: '14px', color: '#666' }}>
        <p><strong>How to use:</strong></p>
        <ol>
          <li>Submit answers on the Exam page to get a submissionId</li>
          <li>Copy the submissionId from the browser console or backend logs</li>
          <li>Paste it here and click "Test"</li>
          <li>View the grading status and results</li>
        </ol>
      </div>
    </div>
  );
}

export default TestGradingStatus;
