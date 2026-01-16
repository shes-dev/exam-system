import React, { useState } from 'react';
import { useGradingStatus } from '../hooks/useGradingStatus';

function TestUseGradingStatus() {
  const [testSubmissionId, setTestSubmissionId] = useState('');
  const { status, gradingResult, error, isPolling } = useGradingStatus(testSubmissionId || null);

  const handleClear = () => {
    setTestSubmissionId('');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1>Test useGradingStatus Hook</h1>

      {/* Input Section */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Submission ID:
        </label>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            value={testSubmissionId}
            onChange={(e) => setTestSubmissionId(e.target.value)}
            placeholder="Enter submission ID to start polling"
            style={{
              padding: '8px',
              width: '400px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
          />
          {testSubmissionId && (
            <button
              onClick={handleClear}
              style={{
                padding: '8px 16px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Clear
            </button>
          )}
        </div>
        <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
          Polling will start automatically when a submission ID is entered.
        </div>
      </div>

      {/* State Display Section */}
      <div style={{
        border: '1px solid #ccc',
        padding: '15px',
        borderRadius: '5px',
        marginBottom: '20px',
        backgroundColor: '#f9f9f9'
      }}>
        <h3>Current State:</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '14px' }}>
          <div>
            <strong>Status:</strong>{' '}
            <span style={{
              color: status === 'graded' ? 'green' : status === 'error' ? 'red' : status === 'grading' ? 'orange' : 'blue'
            }}>
              {status || '(not polling)'}
            </span>
          </div>
          <div>
            <strong>Polling:</strong>{' '}
            <span style={{ color: isPolling ? 'green' : 'gray' }}>
              {isPolling ? 'Active' : 'Inactive'}
            </span>
          </div>
          {error && (
            <div style={{ gridColumn: '1 / -1', color: 'red' }}>
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      {/* Polling Indicator */}
      {isPolling && (
        <div style={{
          border: '1px solid #ffc107',
          padding: '10px',
          borderRadius: '4px',
          marginBottom: '20px',
          backgroundColor: '#fff3cd',
          color: '#856404'
        }}>
          <strong>⏳ Polling active...</strong> Checking status every 2.5 seconds
        </div>
      )}

      {/* Grading Results Section */}
      {gradingResult && (
        <div style={{
          border: '2px solid #28a745',
          padding: '20px',
          borderRadius: '5px',
          backgroundColor: '#d4edda',
          marginBottom: '20px'
        }}>
          <h3 style={{ color: '#155724', marginTop: 0 }}>Grading Results:</h3>
          
          <div style={{ marginBottom: '15px', fontSize: '16px' }}>
            <strong>Total Score:</strong>{' '}
            <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#155724' }}>
              {gradingResult.totalScore} / {gradingResult.maxScore}
            </span>
            {' '}
            <span style={{ fontSize: '14px', color: '#666' }}>
              ({Math.round((gradingResult.totalScore / gradingResult.maxScore) * 100)}%)
            </span>
          </div>

          {gradingResult.questionResults && gradingResult.questionResults.length > 0 && (
            <div>
              <h4 style={{ color: '#155724', marginTop: '20px', marginBottom: '10px' }}>
                Question Results:
              </h4>
              {gradingResult.questionResults.map((result, index) => (
                <div
                  key={result.questionId || index}
                  style={{
                    border: '1px solid #c3e6cb',
                    padding: '15px',
                    marginBottom: '10px',
                    borderRadius: '4px',
                    backgroundColor: '#fff'
                  }}
                >
                  <div style={{ marginBottom: '10px' }}>
                    <strong>Question {result.questionId}:</strong>{' '}
                    <span style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: result.score >= 70 ? '#28a745' : result.score >= 50 ? '#ffc107' : '#dc3545'
                    }}>
                      {result.score} / {result.maxScore}
                    </span>
                  </div>
                  {result.feedback && (
                    <div style={{
                      padding: '10px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '4px',
                      fontSize: '14px',
                      whiteSpace: 'pre-wrap',
                      wordWrap: 'break-word'
                    }}>
                      <strong>Feedback:</strong> {result.feedback}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Raw Data Display */}
      {(status || error) && (
        <div style={{
          border: '1px solid #ccc',
          padding: '15px',
          borderRadius: '5px',
          marginBottom: '20px',
          backgroundColor: '#fff'
        }}>
          <h3>Raw Response Data:</h3>
          <pre style={{
            background: '#f5f5f5',
            padding: '10px',
            overflow: 'auto',
            fontSize: '12px',
            maxHeight: '400px'
          }}>
            {JSON.stringify({ status, gradingResult, error, isPolling }, null, 2)}
          </pre>
        </div>
      )}

      {/* Instructions */}
      <div style={{ marginTop: '30px', fontSize: '14px', color: '#666', borderTop: '1px solid #ddd', paddingTop: '20px' }}>
        <p><strong>How to use:</strong></p>
        <ol>
          <li>Get a submission ID from the Test useExamSubmission page or Exam page</li>
          <li>Paste the submission ID in the input field above</li>
          <li>Polling will start automatically</li>
          <li>Watch the status transition: pending → grading → graded</li>
          <li>View grading results when status becomes 'graded'</li>
          <li>Click "Clear" to stop polling and reset</li>
        </ol>
        <p style={{ marginTop: '10px', fontStyle: 'italic' }}>
          <strong>Note:</strong> Polling stops automatically when status is 'graded' or 'error'.
        </p>
      </div>
    </div>
  );
}

export default TestUseGradingStatus;
