// canSubmitAndGetStatusRoute.test.ts

const BASE_URL = 'http://127.0.0.1:5000'; // adjust if needed

const sleep = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

async function pollUntilGraded(
  submissionId,
  {
    intervalMs = 5000,
    timeoutMs = 30000,
  } = {}
) {
  const start = Date.now();

  while (true) {
    const res = await fetch(
      `${BASE_URL}/submissions/${submissionId}/status`
    );
    const body = await res.json();

    console.log('Polling status:', body.status);

    if (res.status !== 200) {
      throw new Error(`Unexpected status code ${res.status}`);
    }

    if (body.submissionId !== submissionId) {
      throw new Error('Submission ID mismatch');
    }

    if (body.status === 'graded') {
      return body;
    }

    if (Date.now() - start > timeoutMs) {
      throw new Error('Polling timed out waiting for graded status');
    }

    await sleep(intervalMs);
  }
}

async function runTest() {
  // --- 1. Submit answers ---
  const submitPayload = {
    studentId: 'test-student',
    answers: [
      { questionId: 1, answer: 'Polymorphism allows objects...' },
      { questionId: 2, answer: 'Hello World!' },
      { questionId: 3, answer: 'GET and POST are the two main HTTP methods.' },
      { questionId: 4, answer: 'GET and POST are the two main HTTP methods.' },
      { questionId: 5, answer: 'GET and POST are the two main HTTP methods.' }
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

  // --- 2. Poll grading status until graded ---
  const finalStatus = await pollUntilGraded(submissionId);

  if (finalStatus.status !== 'graded') {
    throw new Error(`Expected graded status, got ${finalStatus.status}`);
  }

  console.log('Final grading status:', finalStatus.status);
  console.log('✅ canSubmitAndGetStatusRoute test passed');
}

runTest()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Test failed:', err);
    process.exit(1);
  });
