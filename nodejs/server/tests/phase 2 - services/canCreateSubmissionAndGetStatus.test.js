import {
    createSubmission,
    getSubmissionStatus
  } from '../../dist/services/submissionService.js';
  
  // --- TEST DATA ---
  const submissionDTO = {
    studentId: 'test-student',
    answers: [
      { questionId: 1, answer: 'Polymorphism allows...' }
    ]
  };
  
  async function runTest() {
    console.log('Creating submission via service...');
  
    const createResult = await createSubmission(submissionDTO);
    console.log('Create result:', createResult);
  
    if (!createResult.success) {
      throw new Error('Expected success === true');
    }
  
    if (!createResult.submissionId) {
      throw new Error('Expected submissionId');
    }
  
    const submissionId = createResult.submissionId;
  
    console.log('Fetching submission status...');
    const statusResult = await getSubmissionStatus(submissionId);
    console.log('Status result:', statusResult);
  
    if (statusResult.submissionId !== submissionId) {
      throw new Error('Submission ID mismatch');
    }
  
    if (!statusResult.status) {
      throw new Error('Expected status field');
    }
  
    console.log(`Initial status: ${statusResult.status}`);
  }
  
  runTest()
    .then(() => {
      console.log('✅ canCreateSubmissionAndGetStatus test passed');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Test failed:', err);
      process.exit(1);
    });
  