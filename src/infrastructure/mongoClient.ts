import { MongoClient } from "mongodb"

const url = 'mongodb://admin:password@localhost:27017'
const client = new MongoClient(url)
const dbName = 'task_analytics'

export const connectMongo = async () => {
    await client.connect()
    return client.db(dbName)
}