import { connectMongo } from '../infrastructure/mongoClient';
import { SqlClient } from '../infrastructure/sqlClient';

export interface CreateTaskDTO {
    title: string;
    description: string;
    priority: string;
    userId: string;
    category: string;
}

export interface TaskCreated {
    id: string;
    title: string;
    description: string;
    priority: string;
    userId: string;
    category: string;
    createdAt: number;
}

export class CreateTaskCommand {
    private db: ReturnType<SqlClient['getDb']>;

    constructor(sqlClient: SqlClient) {
        this.db = sqlClient.getDb();
    }

    async createTask(dto: CreateTaskDTO): Promise<TaskCreated> {
        const id = `task-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
        const now = Date.now();
        this.db.run(`
            INSERT INTO tasks (id, title, description, completed, priority, userId, category, tags, assignedTo, createdAt, updatedAt)
            VALUES (?, ?, ?, 0, ?, ?, ?, '[]', NULL, ?, ?)
        `, [id, dto.title, dto.description, dto.priority, dto.userId, dto.category, now, now]);

        const mongo = await connectMongo()
        await mongo.collection('reports').updateOne(
            { report_name: 'main-report' },
            {
                $inc: {
                    'priority_stats.$[p].task_count' : 1,
                    'category_stats.$[c].task_count' : 1,
                },
                $set: {
                    last_updated_at: Date.now()
                }
            },
            {
                arrayFilters: [
                    {'p.priority' : dto.priority},
                    {'c.category' : dto.category}
                ]
            }
        )

        return { id, title: dto.title, description: dto.description, priority: dto.priority, userId: dto.userId, category: dto.category, createdAt: now };
    }
}
