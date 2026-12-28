import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

function getMongoUri() {
  const configuredUri = process.env.MONGODB_URI;
  if (!configuredUri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  const uri = new URL(configuredUri);
  if (uri.protocol !== "mongodb:" && uri.protocol !== "mongodb+srv:") {
    throw new Error("MONGODB_URI must use the mongodb or mongodb+srv scheme.");
  }

  const username = process.env.MONGODB_USERNAME;
  const password = process.env.MONGODB_PASSWORD;
  if ((username && !password) || (!username && password)) {
    throw new Error("Set both MongoDB username and password, or neither.");
  }
  if (username && password) {
    uri.username = username;
    uri.password = password;
  }

  return uri.toString();
}

export async function getUsersCollection() {
  if (!globalForMongo.mongoClientPromise) {
    const clientPromise = new MongoClient(getMongoUri()).connect();
    globalForMongo.mongoClientPromise = clientPromise;
    clientPromise.catch(() => {
      if (globalForMongo.mongoClientPromise === clientPromise) {
        delete globalForMongo.mongoClientPromise;
      }
    });
  }
  const client = await globalForMongo.mongoClientPromise;
  const db = client.db(process.env.MONGODB_DB || "aurelia2027");

  if (!globalForMongo.mongoUsersCollectionPromise) {
    const collectionPromise = db
      .collection("users")
      .createIndex({ phone: 1 }, { unique: true })
      .then(() => db.collection("users"));
    globalForMongo.mongoUsersCollectionPromise = collectionPromise;
    collectionPromise.catch(() => {
      if (globalForMongo.mongoUsersCollectionPromise === collectionPromise) {
        delete globalForMongo.mongoUsersCollectionPromise;
      }
    });
  }

  return globalForMongo.mongoUsersCollectionPromise;
}
