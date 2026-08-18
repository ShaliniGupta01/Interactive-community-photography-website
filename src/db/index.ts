import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required");

const globalForMongo = globalThis as typeof globalThis & { __mongoClientPromise?: Promise<MongoClient> };
const clientPromise = globalForMongo.__mongoClientPromise ?? new MongoClient(uri).connect();
if (process.env.NODE_ENV !== "production") globalForMongo.__mongoClientPromise = clientPromise;

export const db = clientPromise.then((client) => client.db(process.env.MONGODB_DB || "PhotographyDB"));
