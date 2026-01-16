import { Db } from 'mongodb';

export function getDb(): Promise<Db>;
export function initDb(): Promise<void>;
