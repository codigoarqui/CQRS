import { connectMongo } from "../infrastructure/mongoClient";
import { SqlClient } from "../infrastructure/sqlClient";
import { AnalyticsService } from "../services/analyticsService";

async function syncAnalytics() {
    const repo = new SqlClient('./seed.db')
    const service = new AnalyticsService(repo)
    const mongo = await connectMongo()

    service.getFullReport(async (data) => {
        try {
            await mongo.collection('reports').updateOne(
                { report_name: 'main-report' },
                {
                    $set: {
                        ...data,
                        last_updated_at: Date.now()
                    }
                },
                { upsert: true }
            )
        } catch (error) {
            throw error
        }
    })
}

syncAnalytics()