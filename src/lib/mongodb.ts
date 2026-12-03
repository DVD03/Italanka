import { MongoClient, MongoClientOptions } from "mongodb";

const options: MongoClientOptions = {
  maxPoolSize: 10,
  minPoolSize: 1,
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 8000,
};

declare global {
  // eslint-disable-next-line no-var
  var __italankaMongoClientPromise: Promise<MongoClient> | undefined;
}

export function getMongoUri(): string | null {
  const uri = process.env.MONGODB_URI?.trim();
  return uri && uri.length > 0 ? uri : null;
}

export function getMongoDbName(): string {
  return process.env.MONGODB_DB?.trim() || "italanka";
}

export function getMongoClient(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (!globalThis.__italankaMongoClientPromise) {
    const client = new MongoClient(uri, options);
    globalThis.__italankaMongoClientPromise = client.connect().catch((err) => {
      globalThis.__italankaMongoClientPromise = undefined;
      throw err;
    });
  }

  return globalThis.__italankaMongoClientPromise;
}
