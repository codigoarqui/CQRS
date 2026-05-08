import { connectMongo } from "../infrastructure/mongoClient";

export class GetTaskReportQuery {

    async execute(){
        const mongo = await connectMongo()
        return await mongo.collection('reports').findOne(
            { report_name: 'main-report' }
        )
    }
}