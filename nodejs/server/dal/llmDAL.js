/**
 * LLM Data Access Layer
 * Encapsulates Azure OpenAI SDK usage - no domain logic, no persistence
 */

import { OpenAIClient } from '@azure/openai';
import dotenv from 'dotenv';

dotenv.config();

let client = null;

/**
 * Get or create Azure OpenAI client
 * @returns {OpenAIClient}
 */
function getClient() {
  if (client === null) {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
    
    if (!endpoint || !apiKey || !deploymentName) {
      throw new Error('Missing Azure OpenAI configuration. Required: AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, AZURE_OPENAI_DEPLOYMENT_NAME');
    }
    
    // In @azure/openai v2.0.0, the API key can be passed directly as a string
    // or as an object with key property
    client = new OpenAIClient(endpoint, { apiKey });
  }
  return client;
}

/**
 * Grade a single question answer using Azure OpenAI
 * @param {string} question - Question text
 * @param {string} rubric - Grading rubric
 * @param {string} answer - Student's answer
 * @returns {Promise<{score: number, feedback: string}>}
 */
export async function gradeSubmission(question, rubric, answer) {
  const openaiClient = getClient();
  const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
  
  // TODO: Refine prompt logic for better grading accuracy
  const prompt = `You are an expert grader evaluating a student's answer to an exam question.

Question: ${question}

Grading Rubric: ${rubric}

Student's Answer: ${answer}

Please evaluate the student's answer based on the rubric. Provide:
1. A numerical score from 0 to 100
2. Detailed feedback explaining what the student did well and what could be improved

Respond in JSON format:
{
  "score": <number between 0 and 100>,
  "feedback": "<detailed feedback string>"
}`;

  try {
    const response = await openaiClient.getChatCompletions(deploymentName, [
      {
        role: 'system',
        content: 'You are an expert academic grader. Always respond with valid JSON only.'
      },
      {
        role: 'user',
        content: prompt
      }
    ]);
    
    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from Azure OpenAI');
    }
    
    // Parse JSON response
    const parsed = JSON.parse(content);
    
    // Validate and normalize score (ensure it's between 0-100)
    const score = Math.max(0, Math.min(100, Math.round(parsed.score || 0)));
    const feedback = parsed.feedback || 'No feedback provided.';
    
    return {
      score,
      feedback
    };
  } catch (error) {
    // Re-throw with context
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse LLM response: ${error.message}`);
    }
    throw new Error(`LLM grading failed: ${error.message}`);
  }
}
