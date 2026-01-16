const BASE_URL = 'http://127.0.0.1:5000'; // change if your server uses a different port

async function runTest() {
  const res = await fetch(`${BASE_URL}/questions`);
  const body = await res.json();

  console.log('Response status:', res.status);
  console.log('Response body:', body);

  if (res.status !== 200) {
    throw new Error(`Expected status 200, got ${res.status}`);
  }

  if (body.success !== true) {
    throw new Error('Expected success === true');
  }

  if (!Array.isArray(body.questions)) {
    throw new Error('Expected questions to be an array');
  }

  console.log(`Retrieved ${body.questions.length} questions`);
  console.log('✅ canGetQuestionsRoute test passed');
}

runTest()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Test failed:', err);
    process.exit(1);
  });
