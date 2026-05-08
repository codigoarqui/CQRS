import { SqlClient } from '../infrastructure/sqlClient';

export class AnalyticsService {
    private db: ReturnType<SqlClient['getDb']>;

    constructor(sqlClient: SqlClient) {
        this.db = sqlClient.getDb();
    }

    getFullReport(callback: (result: any) => void): void {
        const query = `
            WITH priority_stats AS (
                SELECT
                    priority,
                    COUNT(*) as task_count
                FROM tasks
                GROUP BY priority
            ),
            category_stats AS (
                SELECT
                    category,
                    COUNT(*) as task_count
                FROM tasks
                GROUP BY category
            ),
            top_priority AS (
                SELECT priority, task_count
                FROM priority_stats
                ORDER BY task_count DESC
                LIMIT 1
            ),
            bottom_priority AS (
                SELECT priority, task_count
                FROM priority_stats
                ORDER BY task_count ASC
                LIMIT 1
            )
            SELECT
                'priority_stats' as section,
                json_group_array(json_object('priority', priority, 'task_count', task_count)) as data
            FROM priority_stats

            UNION ALL

            SELECT
                'category_stats' as section,
                json_group_array(json_object('category', category, 'task_count', task_count)) as data
            FROM category_stats

            UNION ALL

            SELECT
                'top_priority' as section,
                json_group_array(json_object('priority', priority, 'task_count', task_count)) as data
            FROM top_priority

            UNION ALL

            SELECT
                'bottom_priority' as section,
                json_group_array(json_object('priority', priority, 'task_count', task_count)) as data
            FROM bottom_priority;
        `;

        this.db.all(query, [], (err, rows: any[]) => {
            if (err) {
                console.error('Error in analytics query:', err);
                callback({ error: err.message });
                return;
            }

            const result: any = {};
            rows.forEach(row => {
                const key = row.section;
                result[key] = JSON.parse(row.data);
            });
            callback(result);
        });
    }
}
