import { Client } from 'pg';
import mysql from 'mysql2/promise';

export interface ConnectionTestResult {
  success: boolean;
  message: string;
  error?: string;
}

export async function testDatabaseConnection(
  connectionUrl: string,
  type: 'postgres' | 'mysql'
): Promise<ConnectionTestResult> {
  try {
    if (type === 'postgres') {
      return await testPostgresConnection(connectionUrl);
    } else if (type === 'mysql') {
      return await testMysqlConnection(connectionUrl);
    } else {
      return {
        success: false,
        message: 'Unsupported database type',
        error: `Database type "${type}" is not supported`,
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'Connection test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function testPostgresConnection(connectionUrl: string): Promise<ConnectionTestResult> {
  const client = new Client({ connectionString: connectionUrl });

  try {
    // Set a connection timeout
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Connection timeout after 10 seconds')), 10000);
    });

    await Promise.race([client.connect(), timeoutPromise]);

    // Run a simple test query
    const result = await client.query('SELECT 1 as test');

    if (result.rows[0]?.test === 1) {
      return {
        success: true,
        message: 'PostgreSQL connection successful',
      };
    } else {
      return {
        success: false,
        message: 'Connection established but test query failed',
        error: 'Test query did not return expected result',
      };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Provide more specific error messages
    if (errorMessage.includes('timeout')) {
      return {
        success: false,
        message: 'Connection timeout',
        error: 'Database server did not respond within 10 seconds',
      };
    } else if (errorMessage.includes('ENOTFOUND') || errorMessage.includes('ECONNREFUSED')) {
      return {
        success: false,
        message: 'Connection failed',
        error: 'Could not reach database server - check host and port',
      };
    } else if (errorMessage.includes('authentication failed') || errorMessage.includes('password authentication failed')) {
      return {
        success: false,
        message: 'Authentication failed',
        error: 'Invalid username or password',
      };
    } else if (errorMessage.includes('database') && errorMessage.includes('does not exist')) {
      return {
        success: false,
        message: 'Database not found',
        error: 'The specified database does not exist',
      };
    } else {
      return {
        success: false,
        message: 'Connection failed',
        error: errorMessage,
      };
    }
  } finally {
    try {
      await client.end();
    } catch {
      // Ignore cleanup errors
    }
  }
}

async function testMysqlConnection(connectionUrl: string): Promise<ConnectionTestResult> {
  let connection: mysql.Connection | null = null;

  try {
    // Set a connection timeout
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Connection timeout after 10 seconds')), 10000);
    });

    connection = await Promise.race([
      mysql.createConnection({
        uri: connectionUrl,
        connectTimeout: 10000,
        acquireTimeout: 10000,
      }),
      timeoutPromise
    ]);

    // Run a simple test query
    const [rows] = await connection.execute('SELECT 1 as test');
    const result = Array.isArray(rows) ? rows[0] : rows;

    if ((result as any)?.test === 1) {
      return {
        success: true,
        message: 'MySQL connection successful',
      };
    } else {
      return {
        success: false,
        message: 'Connection established but test query failed',
        error: 'Test query did not return expected result',
      };
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Provide more specific error messages
    if (errorMessage.includes('timeout')) {
      return {
        success: false,
        message: 'Connection timeout',
        error: 'Database server did not respond within 10 seconds',
      };
    } else if (errorMessage.includes('ENOTFOUND') || errorMessage.includes('ECONNREFUSED')) {
      return {
        success: false,
        message: 'Connection failed',
        error: 'Could not reach database server - check host and port',
      };
    } else if (errorMessage.includes('Access denied')) {
      return {
        success: false,
        message: 'Authentication failed',
        error: 'Invalid username or password',
      };
    } else if (errorMessage.includes('Unknown database')) {
      return {
        success: false,
        message: 'Database not found',
        error: 'The specified database does not exist',
      };
    } else {
      return {
        success: false,
        message: 'Connection failed',
        error: errorMessage,
      };
    }
  } finally {
    if (connection) {
      try {
        await connection.end();
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}