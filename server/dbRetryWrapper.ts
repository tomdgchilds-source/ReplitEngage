import { Pool } from '@neondatabase/serverless';

interface RetryOptions {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffFactor?: number;
}

class DatabaseConnectionManager {
  private pool: Pool;
  private isConnected: boolean = false;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private retryOptions: Required<RetryOptions>;

  constructor(connectionString: string, options: RetryOptions = {}) {
    this.retryOptions = {
      maxRetries: options.maxRetries ?? 5,
      initialDelay: options.initialDelay ?? 1000,
      maxDelay: options.maxDelay ?? 30000,
      backoffFactor: options.backoffFactor ?? 2,
    };

    this.pool = new Pool({
      connectionString,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    this.setupEventHandlers();
    this.checkConnection();
  }

  private setupEventHandlers() {
    this.pool.on('error', (err) => {
      console.error('Database pool error:', err.message);
      if (err.message.includes('endpoint has been disabled')) {
        this.isConnected = false;
        this.scheduleReconnect();
      }
    });

    this.pool.on('connect', () => {
      console.log('Database connection established');
      this.isConnected = true;
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
    });
  }

  private async checkConnection(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      this.isConnected = true;
      console.log('Database connection verified');
      return true;
    } catch (err: any) {
      console.error('Database connection check failed:', err.message);
      this.isConnected = false;
      if (err.message?.includes('endpoint has been disabled')) {
        this.scheduleReconnect();
      }
      return false;
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;

    let delay = this.retryOptions.initialDelay;
    let retryCount = 0;

    const attemptReconnect = async () => {
      if (retryCount >= this.retryOptions.maxRetries) {
        console.error('Max reconnection attempts reached. Database remains disconnected.');
        console.log('Please reactivate your Neon database at console.neon.tech');
        return;
      }

      console.log(`Attempting to reconnect to database (attempt ${retryCount + 1}/${this.retryOptions.maxRetries})...`);
      
      const connected = await this.checkConnection();
      if (connected) {
        console.log('Successfully reconnected to database');
        this.reconnectTimer = null;
        return;
      }

      retryCount++;
      delay = Math.min(delay * this.retryOptions.backoffFactor, this.retryOptions.maxDelay);
      
      this.reconnectTimer = setTimeout(attemptReconnect, delay);
    };

    this.reconnectTimer = setTimeout(attemptReconnect, this.retryOptions.initialDelay);
  }

  async executeWithRetry<T>(
    operation: () => Promise<T>,
    operationName: string = 'database operation'
  ): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= this.retryOptions.maxRetries; attempt++) {
      try {
        // Check connection before attempting operation
        if (!this.isConnected) {
          await this.checkConnection();
        }
        
        return await operation();
      } catch (err: any) {
        lastError = err;
        
        if (err.message?.includes('endpoint has been disabled')) {
          console.error(`Database endpoint is disabled for ${operationName}`);
          this.isConnected = false;
          this.scheduleReconnect();
          
          // For disabled endpoint, throw immediately with helpful message
          throw new Error('Database is temporarily unavailable. Please wait while we attempt to reconnect.');
        }
        
        if (attempt < this.retryOptions.maxRetries) {
          const delay = Math.min(
            this.retryOptions.initialDelay * Math.pow(this.retryOptions.backoffFactor, attempt),
            this.retryOptions.maxDelay
          );
          console.log(`Retrying ${operationName} after ${delay}ms (attempt ${attempt + 1}/${this.retryOptions.maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError || new Error(`Failed to execute ${operationName} after ${this.retryOptions.maxRetries} attempts`);
  }

  getPool(): Pool {
    return this.pool;
  }

  isConnectionActive(): boolean {
    return this.isConnected;
  }

  async close() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    await this.pool.end();
  }
}

export { DatabaseConnectionManager };