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

export async function getDatabase() {
  if (!globalForMongo.mongoClientPromise) {
    const clientPromise = new MongoClient(getMongoUri(), {
      serverSelectionTimeoutMS: 8000,
    }).connect();
    globalForMongo.mongoClientPromise = clientPromise;
    clientPromise.catch(() => {
      if (globalForMongo.mongoClientPromise === clientPromise) {
        delete globalForMongo.mongoClientPromise;
      }
    });
  }
  const client = await globalForMongo.mongoClientPromise;
  return client.db(process.env.MONGODB_DB || "aurelia2027");
}

export async function getUsersCollection() {
  const db = await getDatabase();

  if (!globalForMongo.mongoUsersCollectionPromise) {
    const collection = db.collection("users");
    const collectionPromise = collection
      .createIndex(
        { email: 1 },
        {
          name: "email_1",
          unique: true,
          partialFilterExpression: { email: { $type: "string" } },
        },
      )
      .then(async () => {
        const indexes = await collection.indexes();
        if (indexes.some((index) => index.name === "phone_1")) {
          await collection.dropIndex("phone_1");
        }
        return collection;
      });
    globalForMongo.mongoUsersCollectionPromise = collectionPromise;
    collectionPromise.catch(() => {
      if (globalForMongo.mongoUsersCollectionPromise === collectionPromise) {
        delete globalForMongo.mongoUsersCollectionPromise;
      }
    });
  }

  return globalForMongo.mongoUsersCollectionPromise;
}
