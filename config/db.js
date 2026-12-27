import mongoose from "mongoose";

let connectionPromise = null;

export function getMongoUri() {
    return process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL || "";
}

export async function connectMongo() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    const uri = getMongoUri();
    if (!uri) {
        throw new Error("Missing MongoDB connection URI (set MONGODB_URI in environment variables).");
    }

    if (!connectionPromise) {
        mongoose.set("strictQuery", false);

        const options = {
            maxPoolSize: Number(process.env.MONGO_POOL_MAX || 10),
            serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 10000),
            ...(process.env.MONGO_DB_NAME ? { dbName: process.env.MONGO_DB_NAME } : {}),
        };

        connectionPromise = mongoose
            .connect(uri, options)
            .then((m) => m.connection)
            .catch((err) => {
                connectionPromise = null;
                throw err;
            });
    }

    return connectionPromise;
}

export async function disconnectMongo() {
    connectionPromise = null;
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}

export default {
    getMongoUri,
    connectMongo,
    disconnectMongo,
};
