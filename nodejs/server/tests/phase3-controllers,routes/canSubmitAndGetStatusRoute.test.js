
const BASE_URL = 'http://127.0.0.1:5000'; // adjust if needed

async function runTest() {
  // --- 1. Submit answers ---
  const submitPayload = {
    studentId: 'test-student',
    answers: [
      { questionId: 1, answer: 'Polymorphism allows objects...' }
    ]
  };

  const submitRes = await fetch(`${BASE_URL}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submitPayload)
  });

  const submitBody = await submitRes.json();

  console.log('Submit response:', submitRes.status, submitBody);

  if (submitRes.status !== 201) {
    throw new Error(`Expected status 201, got ${submitRes.status}`);
  }

  if (!submitBody.success || !submitBody.submissionId) {
    throw new Error('Expected success === true and submissionId');
  }

  const submissionId = submitBody.submissionId;

  // --- 2. Get grading status ---
  const statusRes = await fetch(
    `${BASE_URL}/submissions/${submissionId}/status`
  );

  const statusBody = await statusRes.json();

  console.log('Status response:', statusRes.status, statusBody);

  if (statusRes.status !== 200) {
    throw new Error(`Expected status 200, got ${statusRes.status}`);
  }

  if (statusBody.submissionId !== submissionId) {
    throw new Error('Submission ID mismatch');
  }

  if (!statusBody.status) {
    throw new Error('Expected status field');
  }

  console.log(`Initial grading status: ${statusBody.status}`);
  console.log('✅ canSubmitAndGetStatusRoute test passed');
}

runTest()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Test failed:', err);
    process.exit(1);
  });
