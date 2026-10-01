import { MongoClient } from 'mongodb';

let cachedClient = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined in Vercel');
  }

  if (cachedClient) {
    try {
      await cachedClient.db('admin').command({ ping: 1 });
      return cachedClient;
    } catch {
      cachedClient = null;
    }
  }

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
  const dbName = process.env.MONGODB_DB || 'rise';
  return client.db(dbName).collection(collectionName);
}
