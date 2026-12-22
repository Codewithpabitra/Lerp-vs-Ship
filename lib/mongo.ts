import { MongoClient, Collection } from "mongodb";

let ready: Promise<Collection> | null = null;

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing");
  const client = await new MongoClient(uri).connect();
  const col = client.db("larpvsship").collection("runs");
  await col.createIndex({ nicknameKey: 1 }, { unique: true });
  return col;
}

export function runs() {
  ready ??= connect().catch((e) => { ready = null; throw e; });
  return ready;
}