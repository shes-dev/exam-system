import React, { useEffect } from 'react';
import { useExamSubmission } from '../hooks/useExamSubmission';

function TestUseExamSubmission() {
  const {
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
  } = useExamSubmission();

  // Auto-load questions on mount
  useEffect(() => {
    loadQuestions();
  }, []);

  const handleSubmit = async () => {
    await submit();
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1>Test useExamSubmission Hook</h1>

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
          <div><strong>Status:</strong> <span style={{ color: status === 'submitted' ? 'green' : status === 'error' ? 'red' : 'blue' }}>{status}</span></div>
          <div><strong>Questions Count:</strong> {questions.length}</div>
          <div><strong>Student ID:</strong> {studentId || '(empty)'}</div>
          <div><strong>Submission ID:</strong> {submissionId || '(none)'}</div>
          {error && (
            <div style={{ gridColumn: '1 / -1', color: 'red' }}>
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      {/* Actions Section */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={loadQuestions}
          disabled={status === 'loading' || status === 'submitting'}
          style={{ 
            padding: '8px 16px', 
            marginRight: '10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: status === 'loading' || status === 'submitting' ? 'not-allowed' : 'pointer',
            opacity: status === 'loading' || status === 'submitting' ? 0.6 : 1
          }}
        >
          {status === 'loading' ? 'Loading...' : 'Reload Questions'}
        </button>
      </div>

      {/* Student ID Input */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          Student ID:
        </label>
        <input
          type="text"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder="Enter your student ID"
          disabled={status === 'loading' || status === 'submitting'}
          style={{
            padding: '8px',
            width: '300px',
            fontSize: '14px',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
        />
      </div>

      {/* Questions and Answers Section */}
      {questions.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h3>Questions & Answers:</h3>
          {questions.map((question) => (
            <div
              key={question.id}
              style={{
                border: '1px solid #ddd',
                padding: '15px',
                marginBottom: '15px',
                borderRadius: '4px',
                backgroundColor: '#fff'
              }}
            >
              <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>
                Question {question.id}: {question.text}
              </div>
              {question.rubric && (
                <div style={{ 
                  fontSize: '12px', 
                  color: '#666', 
                  marginBottom: '10px',
                  fontStyle: 'italic'
                }}>
                  Rubric: {question.rubric}
                </div>
              )}
              <label style={{ display: 'block', marginBottom: '5px' }}>
                Your Answer:
              </label>
              <textarea
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                placeholder="Enter your answer here..."
                disabled={status === 'loading' || status === 'submitting'}
                style={{
                  width: '100%',
                  minHeight: '80px',
                  padding: '8px',
                  fontSize: '14px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontFamily: 'inherit'
                }}
              />
              <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                Character count: {(answers[question.id] || '').length}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submit Button */}
      {questions.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <button
            onClick={handleSubmit}
            disabled={status === 'loading' || status === 'submitting' || !studentId.trim()}
            style={{
              padding: '10px 20px',
              fontSize: '16px',
              backgroundColor: status === 'submitted' ? '#28a745' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: (status === 'loading' || status === 'submitting' || !studentId.trim()) ? 'not-allowed' : 'pointer',
              opacity: (status === 'loading' || status === 'submitting' || !studentId.trim()) ? 0.6 : 1
            }}
          >
            {status === 'submitting' ? 'Submitting...' : status === 'submitted' ? '✓ Submitted' : 'Submit Answers'}
          </button>
        </div>
      )}

      {/* Results Section */}
      {submissionId && (
        <div style={{
          border: '2px solid #28a745',
          padding: '15px',
          borderRadius: '5px',
          backgroundColor: '#d4edda',
          marginTop: '20px'
        }}>
          <h3 style={{ color: '#155724', marginTop: 0 }}>✓ Submission Successful!</h3>
          <div style={{ fontSize: '14px' }}>
            <strong>Submission ID:</strong> <code style={{ 
              backgroundColor: '#fff', 
              padding: '2px 6px', 
              borderRadius: '3px',
              fontFamily: 'monospace'
            }}>{submissionId}</code>
          </div>
          <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
            Use this submission ID to test the useGradingStatus hook.
          </div>
        </div>
      )}

      {/* Instructions */}
      <div style={{ marginTop: '30px', fontSize: '14px', color: '#666', borderTop: '1px solid #ddd', paddingTop: '20px' }}>
        <p><strong>How to use:</strong></p>
        <ol>
          <li>Questions should load automatically on page load</li>
          <li>Enter your Student ID</li>
          <li>Fill in answers for each question</li>
          <li>Click "Submit Answers" to test submission</li>
          <li>Copy the submission ID to test useGradingStatus hook</li>
        </ol>
      </div>
    </div>
  );
}

export default TestUseExamSubmission;
