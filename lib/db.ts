import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;

export type QueryResult<T = any> = {
    rows: T[];
    rowCount: number;
    command: string;
    oid: number;
    rowsAffected?: number;
};

// Mock pool and query for development without database
const mockPool = {
    on: () => {},
    query: async () => ({ rows: [], rowCount: 0, command: 'MOCK', oid: 0 })
};

const pool = connectionString ? new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
}) : mockPool as any;

if (connectionString) {
    pool.on('connect', () => {
        console.log('Connected to Neon PostgreSQL database');
    });
    pool.on('error', (err: any) => {
        console.error('Unexpected error on idle client', err);
        process.exit(-1);
    });
} else {
    console.warn('DATABASE_URL not set - database features will be unavailable');
}

export async function query<T = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
    const start = Date.now();
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (connectionString) console.log('Executed query', { text, duration, rows: res.rowCount });
    return res as QueryResult<T>;
}

export async function getClient() {
    const client = await pool.connect();
    return client;
}

export { pool };