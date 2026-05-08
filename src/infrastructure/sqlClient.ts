import sqlite3 from 'sqlite3';

export class SqlClient {
    private db: sqlite3.Database;

    constructor(dbPath: string = './data.db') {
        this.db = new sqlite3.Database(dbPath);
        this.init();
    }

    private init() {
        this.db.serialize(() => {
            this.db.run(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT, email TEXT, department TEXT)`);
            this.db.run(`CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, title TEXT, description TEXT, completed INTEGER DEFAULT 0, priority TEXT, userId TEXT, category TEXT, tags TEXT, assignedTo TEXT, createdAt INTEGER, updatedAt INTEGER)`);
            this.db.run(`CREATE TABLE IF NOT EXISTS task_relations (task_id TEXT, related_task_id TEXT, PRIMARY KEY (task_id, related_task_id))`);
            this.db.run(`CREATE TABLE IF NOT EXISTS comments (id TEXT PRIMARY KEY, taskId TEXT, userId TEXT, content TEXT, createdAt INTEGER)`);
            this.db.run(`CREATE TABLE IF NOT EXISTS attachments (id TEXT PRIMARY KEY, taskId TEXT, filename TEXT, size INTEGER, createdAt INTEGER)`);
            this.db.run(`CREATE TABLE IF NOT EXISTS activity_log (id TEXT PRIMARY KEY, taskId TEXT, userId TEXT, action TEXT, createdAt INTEGER)`);
        });
    }

    getDb(): sqlite3.Database {
        return this.db;
    }

    close(): void {
        this.db.close();
    }
}
