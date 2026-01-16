/**
 * LLM Data Access Layer
 * Encapsulates Azure OpenAI SDK usage - no domain logic, no persistence
 */

import dotenv from 'dotenv';

dotenv.config();

interface GradingResponse {
  score: number;
  feedback: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let client: any = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let OpenAIClientClass: any = null;

async function getClient(): Promise<any> {
  if (client === null) {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY || process.env.AZURE_OPENAI_KEY;
    const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME || process.env.AZURE_OPENAI_DEPLOYMENT;
    
    if (!endpoint || !apiKey || !deploymentName) {
      throw new Error('Missing Azure OpenAI configuration. Required: AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY (or AZURE_OPENAI_KEY), AZURE_OPENAI_DEPLOYMENT_NAME (or AZURE_OPENAI_DEPLOYMENT)');
    }
    
    if (!OpenAIClientClass) {
      try {
        const openaiModule = await import('openai');
        if (openaiModule.AzureOpenAI) {
          OpenAIClientClass = openaiModule.AzureOpenAI;
          client = new OpenAIClientClass({
            endpoint,
            apiKey,
            deployment: deploymentName,
            apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-06-01'
          });
        } else {
          throw new Error('AzureOpenAI not found in openai package');
        }
      } catch (error) {
        throw new Error(`Failed to initialize Azure OpenAI client. Please ensure the "openai" package is installed: npm install openai. Error: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }
  return client;
}

export async function gradeSubmission(question: string, rubric: string, answer: string): Promise<GradingResponse> {
  const openaiClient = await getClient();
  const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
  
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let response: any;
    if (openaiClient.chat && openaiClient.chat.completions) {
      response = await openaiClient.chat.completions.create({
        model: deploymentName!,
        messages: [
          {
            role: 'system',
            content: 'You are an expert academic grader. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      });
    } else if (openaiClient.getChatCompletions) {
      response = await openaiClient.getChatCompletions(deploymentName!, [
        {
          role: 'system',
          content: 'You are an expert academic grader. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]);
    } else {
      throw new Error('Unknown Azure OpenAI client type');
    }
    
    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from Azure OpenAI');
    }
    
    const parsed = JSON.parse(content);
    const score = Math.max(0, Math.min(100, Math.round(parsed.score || 0)));
    const feedback = parsed.feedback || 'No feedback provided.';
    
    return {
      score,
      feedback
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse LLM response: ${error.message}`);
    }
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`LLM grading failed: ${errorMessage}`);
  }
}
