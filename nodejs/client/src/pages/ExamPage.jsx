import React, { useEffect } from "react";
import QuestionList from "../components/QuestionList";
import SubmitButton from "../components/SubmitButton";
import { useExamSubmission } from "../hooks/useExamSubmission";
import { useGradingStatus } from "../hooks/useGradingStatus";
import "../styles/ExamPage.css";

function ExamPage() {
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

  // Start polling when submissionId is available
  const { status: gradingStatus, gradingResult, error: gradingError, isPolling } = 
    useGradingStatus(submissionId);

  // Auto-load questions on mount
  useEffect(() => {
    loadQuestions();
  }, []);

  const handleSubmit = async () => {
    await submit();
  };

  // Map hook status to component states
  const loading = status === 'loading';
  const submitting = status === 'submitting';
  const submitted = status === 'submitted';

  if (loading) {
    return <div className="loading">Loading questions...</div>;
  }

  if (error && questions.length === 0) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="exam-page">
      <header className="exam-header">
        <h1>Auto-Graded Exam System</h1>
        <p>Answer all questions below and submit when ready</p>
      </header>

      <div className="student-id-section">
        <label htmlFor="studentId">Student ID:</label>
        <input
          id="studentId"
          type="text"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder="Enter your student ID"
          disabled={submitting}
        />
      </div>

      <QuestionList
        questions={questions}
        answers={answers}
        onAnswerChange={handleAnswerChange}
        disabled={submitting}
      />

      <SubmitButton
        onClick={handleSubmit}
        disabled={submitting || !studentId.trim()}
        submitting={submitting}
      />

      {submitted && (
        <div className="success-message">✓ Submitted successfully!</div>
      )}

      {/* Grading status indicator */}
      {(gradingStatus === 'pending' || gradingStatus === 'grading' || isPolling) && (
        <div className="grading-status" style={{
          backgroundColor: '#fff3cd',
          color: '#856404',
          padding: '15px',
          borderRadius: '6px',
          textAlign: 'center',
          marginTop: '20px',
          fontWeight: '600'
        }}>
          {isPolling ? '⏳ Grading in progress...' : 'Waiting for grading to start...'}
        </div>
      )}

      {/* Grading results display */}
      {gradingStatus === 'graded' && gradingResult && (
        <div className="grading-results" style={{
          marginTop: '30px',
          padding: '20px',
          backgroundColor: '#f9f9f9',
          borderRadius: '8px',
          border: '2px solid #4CAF50'
        }}>
          <h2 style={{ 
            color: '#155724', 
            marginTop: 0, 
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            Grading Results
          </h2>
          
          <div className="total-score" style={{
            textAlign: 'center',
            marginBottom: '30px',
            padding: '20px',
            backgroundColor: '#d4edda',
            borderRadius: '6px'
          }}>
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>
              Total Score
            </div>
            <div style={{ 
              fontSize: '36px', 
              fontWeight: 'bold', 
              color: '#155724' 
            }}>
              {gradingResult.totalScore} / {gradingResult.maxScore}
            </div>
            <div style={{ 
              fontSize: '18px', 
              color: '#666', 
              marginTop: '5px' 
            }}>
              ({Math.round((gradingResult.totalScore / gradingResult.maxScore) * 100)}%)
            </div>
          </div>

          {gradingResult.questionResults && gradingResult.questionResults.length > 0 && (
            <div className="question-results">
              <h3 style={{ 
                color: '#333', 
                marginBottom: '20px',
                borderBottom: '2px solid #e0e0e0',
                paddingBottom: '10px'
              }}>
                Question Results
              </h3>
              {gradingResult.questionResults.map((result) => {
                const question = questions.find(q => q.id === result.questionId);
                const scorePercentage = (result.score / result.maxScore) * 100;
                const scoreColor = scorePercentage >= 70 ? '#28a745' : scorePercentage >= 50 ? '#ffc107' : '#dc3545';
                
                return (
                  <div
                    key={result.questionId}
                    className="question-result"
                    style={{
                      border: '1px solid #ddd',
                      padding: '20px',
                      marginBottom: '15px',
                      borderRadius: '6px',
                      backgroundColor: '#fff'
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '15px'
                    }}>
                      <div>
                        <strong style={{ fontSize: '16px', color: '#333' }}>
                          Question {result.questionId}
                        </strong>
                        {question && (
                          <div style={{ 
                            fontSize: '14px', 
                            color: '#666', 
                            marginTop: '5px' 
                          }}>
                            {question.text}
                          </div>
                        )}
                      </div>
                      <div style={{
                        fontSize: '24px',
                        fontWeight: 'bold',
                        color: scoreColor,
                        padding: '10px 20px',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '6px'
                      }}>
                        {result.score} / {result.maxScore}
                      </div>
                    </div>
                    
                    {result.feedback && (
                      <div style={{
                        padding: '15px',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '4px',
                        fontSize: '14px',
                        lineHeight: '1.6',
                        whiteSpace: 'pre-wrap',
                        wordWrap: 'break-word'
                      }}>
                        <strong style={{ color: '#333' }}>Feedback:</strong>{' '}
                        <span style={{ color: '#666' }}>{result.feedback}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Grading error display */}
      {gradingStatus === 'error' && gradingError && (
        <div className="error-message">
          Grading Error: {gradingError}
        </div>
      )}

      {/* Submission error display */}
      {error && questions.length > 0 && (
        <div className="error-message">{error}</div>
      )}
    </div>
  );
}

export default ExamPage;

