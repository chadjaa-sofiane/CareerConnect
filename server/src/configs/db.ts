import dotenv from "dotenv";
dotenv.config();

const env: string = process.env.NODE_ENV || "development";

const production = {
  username: process.env.DB_USER_NAME,
  password: process.env.DB_PASSWORD,
  dbName: process.env.DB_NAME,
};
const development = {
  dbName: "devolopment",
};
const test = {
  dbName: "test",
};

const databaseconfig: any = {
  production,
  development,
  test,
};
const { username, password, dbName } = databaseconfig[env];
const dbPort = process.env.DB_PORT || 27017;

/**
 * Connection string resolution order:
 *  1. MONGO_URI  - full connection string (used by docker-compose: mongodb://mongo:27017/<db>)
 *  2. production - MongoDB Atlas cluster built from DB_USER_NAME / DB_PASSWORD / DB_CLUSTER_HOST / DB_NAME
 *  3. otherwise  - local MongoDB on 127.0.0.1:DB_PORT
 */
const connectionString =
  process.env.MONGO_URI ||
  (env === "production"
    ? `mongodb+srv://${username}:${password}@${process.env.DB_CLUSTER_HOST}/${dbName}?retryWrites=true&w=majority`
    : `mongodb://127.0.0.1:${dbPort}/${dbName}`);

export default connectionString;
