/**
 * MongoDB Data Access Layer
 * Pure data access only - no business logic
 */

import { getDb } from '../db/database.js';
import { ObjectId } from 'mongodb';
import { Question } from '../models/Question.js';
import { Submission, SubmissionAnswer, SubmissionStatus } from '../models/Submission.js';
import { GradingResult } from '../models/GradingResult.js';

interface CreateSubmissionInput {
  studentId: string;
  answers: Array<SubmissionAnswer>;
  submittedAt: Date;
  status: SubmissionStatus;
  id?: string;
}

interface GradingData {
  status?: SubmissionStatus;
  gradingResult?: Array<GradingResult>;
}

interface UpdateDoc {
  status?: SubmissionStatus;
  gradingResult?: Array<GradingResult>;
}

function toObjectId(id: string | ObjectId): ObjectId {
  if (id instanceof ObjectId) {
    return id;
  }
  
  if (!id) {
    throw new Error('ID cannot be null or undefined');
  }
  
  try {
    const objectId = new ObjectId(id);
    return objectId;
  } catch (error) {
    throw new Error(`Invalid ID format: ${id}`);
  }
}

function mapDocument<T extends { _id?: ObjectId }>(doc: T | null): (Omit<T, '_id'> & { id?: string }) | null {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return {
    id: _id ? _id.toString() : undefined,
    ...rest
  };
}

export async function getQuestions(): Promise<Question[]> {
  const db = await getDb();
  const questionsCollection = db.collection('questions');
  
  const questions = await questionsCollection
    .find({})
    .project({ _id: 0 })
    .toArray();
  
  return questions as Question[];
}

export async function createSubmission(submission: CreateSubmissionInput): Promise<Submission> {
  const db = await getDb();
  const submissionsCollection = db.collection('submissions');
  
  const { id, ...submissionDoc } = submission;
  
  const result = await submissionsCollection.insertOne(submissionDoc);
  const created = await submissionsCollection.findOne({ _id: result.insertedId });
  
  return mapDocument(created) as Submission;
}

export async function getSubmission(id: string | ObjectId): Promise<Submission | null> {
  const db = await getDb();
  const submissionsCollection = db.collection('submissions');
  
  let objectId;
  try {
    objectId = toObjectId(id);
  } catch (error) {
    return null;
  }
  
  const submission = await submissionsCollection.findOne({ _id: objectId });
  
  return mapDocument(submission) as Submission | null;
}

export async function updateSubmissionGrading(
  id: string | ObjectId,
  gradingData: GradingData
): Promise<Submission> {
  const db = await getDb();
  const submissionsCollection = db.collection('submissions');
  
  let objectId;
  try {
    objectId = toObjectId(id);
  } catch (error) {
    throw new Error(`Invalid submission ID: ${id}`);
  }
  
  const updateDoc: UpdateDoc = {};
  
  if (gradingData.status !== undefined) {
    updateDoc.status = gradingData.status;
  }
  
  if (gradingData.gradingResult) {
    updateDoc.gradingResult = gradingData.gradingResult;
  }
  
  let result;
  if (Object.keys(updateDoc).length === 0) {
    const doc = await submissionsCollection.findOne({ _id: objectId });
    if (!doc) {
      throw new Error(`Submission not found: ${id}`);
    }
    result = doc;
  } else {
    result = await submissionsCollection.findOneAndUpdate(
      { _id: objectId },
      { $set: updateDoc },
      { returnDocument: 'after' }
    );
  }
  
  if (!result) {
    throw new Error(`Submission not found: ${id}`);
  }
  
  return mapDocument(result)! as Submission;
}
