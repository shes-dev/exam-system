import { useState, useEffect } from 'react'
import ExamPage from './pages/ExamPage'
import TestGradingStatus from './pages/TestGradingStatus'
import TestUseExamSubmission from './pages/TestUseExamSubmission'
import TestUseGradingStatus from './pages/TestUseGradingStatus'

function App() {
  const [currentPage, setCurrentPage] = useState('exam')

  // Check URL hash to determine which page to show
  useEffect(() => {
    const hash = window.location.hash
    if (hash === '#test-grading') {
      setCurrentPage('test-grading')
    } else if (hash === '#test-exam-submission') {
      setCurrentPage('test-exam-submission')
    } else if (hash === '#test-grading-status') {
      setCurrentPage('test-grading-status')
    } else {
      setCurrentPage('exam')
    }
  }, [])

  const handlePageChange = (page) => {
    setCurrentPage(page)
    if (page === 'test-grading') {
      window.location.hash = '#test-grading'
    } else if (page === 'test-exam-submission') {
      window.location.hash = '#test-exam-submission'
    } else if (page === 'test-grading-status') {
      window.location.hash = '#test-grading-status'
    } else {
      window.location.hash = ''
    }
  }

  const getButtonStyle = (page) => ({
    marginRight: '10px',
    padding: '5px 15px',
    backgroundColor: currentPage === page ? '#007bff' : '#f0f0f0',
    color: currentPage === page ? 'white' : 'black',
    border: '1px solid #ccc',
    cursor: 'pointer',
    fontSize: '12px'
  })

  const renderPage = () => {
    switch (currentPage) {
      case 'test-grading':
        return <TestGradingStatus />
      case 'test-exam-submission':
        return <TestUseExamSubmission />
      case 'test-grading-status':
        return <TestUseGradingStatus />
      default:
        return <ExamPage />
    }
  }

  return (
    <div className="App">
      <nav style={{ padding: '10px', borderBottom: '1px solid #ccc', marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
        <button onClick={() => handlePageChange('exam')} style={getButtonStyle('exam')}>
          Exam Page
        </button>
        <button onClick={() => handlePageChange('test-grading')} style={getButtonStyle('test-grading')}>
          Test API (getGradingStatus)
        </button>
        <button onClick={() => handlePageChange('test-exam-submission')} style={getButtonStyle('test-exam-submission')}>
          Test Hook (useExamSubmission)
        </button>
        <button onClick={() => handlePageChange('test-grading-status')} style={getButtonStyle('test-grading-status')}>
          Test Hook (useGradingStatus)
        </button>
      </nav>
      {renderPage()}
    </div>
  )
}

export default App

