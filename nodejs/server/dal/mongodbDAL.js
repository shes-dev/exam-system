/**
 * MongoDB Data Access Layer
 * Pure data access only - no business logic
 */

import { getDb } from '../db/database.js';
import { ObjectId } from 'mongodb';
import { writeFileSync, appendFileSync } from 'fs';

// #region agent log
const LOG_PATH = '/home/fiveminutes/exam-system/nodejs/.cursor/debug.log';
function logDebug(location, message, data, hypothesisId) {
  try {
    const logEntry = JSON.stringify({location,message,data:{...data},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId}) + '\n';
    appendFileSync(LOG_PATH, logEntry, 'utf8');
  } catch (e) {}
}
// #endregion

/**
 * Safely convert an ID (string, ObjectId, or other) to MongoDB ObjectId
 * @param {string|ObjectId|any} id - ID to convert
 * @returns {ObjectId} MongoDB ObjectId instance
 * @throws {Error} If ID cannot be converted
 */
function toObjectId(id) {
  // #region agent log
  logDebug('mongodbDAL.js:toObjectId', 'toObjectId entry', {id, idType: typeof id, isObjectId: id instanceof ObjectId, idString: String(id)}, 'A,B,C');
  // #endregion
  
  if (id instanceof ObjectId) {
    // #region agent log
    logDebug('mongodbDAL.js:toObjectId', 'Already ObjectId', {id: String(id)}, 'B');
    // #endregion
    return id;
  }
  
  if (!id) {
    // #region agent log
    logDebug('mongodbDAL.js:toObjectId', 'Null/undefined ID', {id}, 'C');
    // #endregion
    throw new Error('ID cannot be null or undefined');
  }
  
  try {
    const objectId = new ObjectId(id);
    // #region agent log
    logDebug('mongodbDAL.js:toObjectId', 'Converted to ObjectId', {originalId: String(id), objectId: String(objectId)}, 'A');
    // #endregion
    return objectId;
  } catch (error) {
    // #region agent log
    logDebug('mongodbDAL.js:toObjectId', 'Conversion failed', {id, error: error.message}, 'A,C');
    // #endregion
    throw new Error(`Invalid ID format: ${id}`);
  }
}

/**
 * Map MongoDB document to domain object (convert _id to id, exclude _id)
 * @param {Object} doc - MongoDB document
 * @returns {Object} Domain object with id instead of _id
 */
function mapDocument(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return {
    id: _id ? _id.toString() : undefined,
    ...rest
  };
}

/**
 * Get all questions from database
 * @returns {Promise<Array<{id: number, text: string, rubric: string}>>}
 */
export async function getQuestions() {
  const db = await getDb();
  const questionsCollection = db.collection('questions');
  
  const questions = await questionsCollection
    .find({})
    .project({ _id: 0 })
    .toArray();
  
  return questions;
}

/**
 * Create a new submission
 * @param {Object} submission - Submission object with {studentId, answers, submittedAt, status}
 * @returns {Promise<Object>} Created submission with MongoDB _id converted to string id
 */
export async function createSubmission(submission) {
  // #region agent log
  logDebug('mongodbDAL.js:44', 'createSubmission entry', {hasId: 'id' in submission, submissionKeys: Object.keys(submission)}, 'D');
  // #endregion
  
  const db = await getDb();
  const submissionsCollection = db.collection('submissions');
  
  // Prepare document for insertion (exclude id if present, MongoDB will generate _id)
  const { id, ...submissionDoc } = submission;
  
  // #region agent log
  logDebug('mongodbDAL.js:52', 'Before insertOne', {submissionDocKeys: Object.keys(submissionDoc)}, 'D');
  // #endregion
  
  const result = await submissionsCollection.insertOne(submissionDoc);
  
  // #region agent log
  logDebug('mongodbDAL.js:56', 'After insertOne', {insertedId: result.insertedId.toString(), insertedIdType: typeof result.insertedId}, 'D');
  // #endregion
  
  // Fetch and return the created document with mapped id
  const created = await submissionsCollection.findOne({ _id: result.insertedId });
  
  // #region agent log
  logDebug('mongodbDAL.js:60', 'After findOne', {createdId: created?._id?.toString(), mappedId: mapDocument(created)?.id}, 'D');
  // #endregion
  
  return mapDocument(created);
}

/**
 * Get submission by ID
 * @param {string} id - MongoDB ObjectId as string
 * @returns {Promise<Object|null>} Submission object or null if not found
 */
export async function getSubmission(id) {
  // #region agent log
  logDebug('mongodbDAL.js:87', 'getSubmission entry', {id, idType: typeof id, isObjectId: id instanceof ObjectId}, 'A,B,C');
  // #endregion
  
  const db = await getDb();
  const submissionsCollection = db.collection('submissions');
  
  let objectId;
  try {
    objectId = toObjectId(id);
  } catch (error) {
    // #region agent log
    logDebug('mongodbDAL.js:95', 'toObjectId failed in getSubmission', {id, error: error.message}, 'A,C');
    // #endregion
    return null;
  }
  
  // #region agent log
  logDebug('mongodbDAL.js:100', 'Before findOne query', {queryId: String(objectId), queryIdType: typeof objectId}, 'E');
  // #endregion
  
  const submission = await submissionsCollection.findOne({ _id: objectId });
  
  // #region agent log
  logDebug('mongodbDAL.js:104', 'After findOne query', {found: !!submission, submissionId: submission?._id?.toString()}, 'E');
  // #endregion
  
  return mapDocument(submission);
}

/**
 * Update submission with grading results
 * @param {string} id - MongoDB ObjectId as string
 * @param {Object} gradingData - Object with {status, gradingResult?}
 * @returns {Promise<Object>} Updated submission
 */
export async function updateSubmissionGrading(id, gradingData) {
  // #region agent log
  logDebug('mongodbDAL.js:132', 'updateSubmissionGrading entry', {id, idType: typeof id, isObjectId: id instanceof ObjectId}, 'A,B,C,D');
  // #endregion
  
  const db = await getDb();
  const submissionsCollection = db.collection('submissions');
  
  let objectId;
  try {
    objectId = toObjectId(id);
  } catch (error) {
    // #region agent log
    logDebug('mongodbDAL.js:140', 'toObjectId failed in updateSubmissionGrading', {id, error: error.message}, 'A,C');
    // #endregion
    throw new Error(`Invalid submission ID: ${id}`);
  }
  
  // Build update document, filtering out undefined values
  const updateDoc = {};
  
  if (gradingData.status !== undefined) {
    updateDoc.status = gradingData.status;
  }
  
  if (gradingData.gradingResult) {
    updateDoc.gradingResult = gradingData.gradingResult;
  }
  
  // #region agent log
  logDebug('mongodbDAL.js:152', 'Before findOneAndUpdate query', {queryId: String(objectId), queryIdType: typeof objectId, objectIdConstructor: objectId.constructor.name, updateDoc}, 'E');
  // #endregion
  
  // Use updateOne if updateDoc is empty, otherwise use findOneAndUpdate
  // This ensures we can still query by ObjectId even if there's nothing to update
  let result;
  if (Object.keys(updateDoc).length === 0) {
    // Empty update - just verify document exists and return it
    // #region agent log
    logDebug('mongodbDAL.js:162', 'Empty updateDoc, using findOne instead', {}, 'E');
    // #endregion
    const doc = await submissionsCollection.findOne({ _id: objectId });
    if (!doc) {
      throw new Error(`Submission not found: ${id}`);
    }
    result = { value: doc };
  } else {
    // #region agent log
    logDebug('mongodbDAL.js:170', 'Calling findOneAndUpdate with non-empty updateDoc', {updateDocKeys: Object.keys(updateDoc)}, 'E');
    // #endregion
    result = await submissionsCollection.findOneAndUpdate(
      { _id: objectId },
      { $set: updateDoc },
      { returnDocument: 'after' }
    );
  }
  
  // #region agent log
  logDebug('mongodbDAL.js:171', 'After findOneAndUpdate query', {found: !!result.value, resultId: result.value?._id?.toString(), resultLastErrorObject: result.lastErrorObject, resultOk: result.ok, resultValue: result.value}, 'E');
  // #endregion
  
  if (!result) {
    throw new Error(`Submission not found: ${id}`);
  }
  
  return mapDocument(result);
}
