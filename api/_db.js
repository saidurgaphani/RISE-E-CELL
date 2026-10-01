import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
let cachedClient = null;

export async function connectDB() {
  if (cachedClient) return cachedClient;
  const client = new MongoClient(uri, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  });
  await client.connect();
  cachedClient = client;
  return client;
}

export async function getCollection(collectionName) {
  const client = await connectDB();
  return client.db(process.env.MONGODB_DB || 'rise').collection(collectionName);
}
