import "reflect-metadata";
import mongoose from "mongoose";
import { graphql, GraphQLSchema } from "graphql";
import { buildSchema } from "type-graphql";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import resolvers from "../src/resolvers";
import { customAuthChecker } from "../src/lib/customAuthChecker";
import { createTokens } from "../src/lib/token";
import UserModel from "../src/models/user.model";
import PostModel from "../src/models/postAppReq.model";

/**
 * Test database:
 *  - MONGO_TEST_URI set  -> use that server (e.g. mongodb://127.0.0.1:27017), with a throw-away
 *                           database per test file that is dropped afterwards
 *  - otherwise           -> start an in-memory mongod (mongodb-memory-server, downloaded on first
 *                           run; version = MONGOMS_VERSION or 5.0.19, same as docker-compose)
 */
let memoryServer: MongoMemoryServer | undefined;

export const startDb = async () => {
  const dbName = `careerconnect_test_${process.pid}_${Date.now()}`;
  let uri = process.env.MONGO_TEST_URI;
  if (!uri) {
    memoryServer = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || "5.0.19" },
    });
    uri = memoryServer.getUri();
  }
  await mongoose.connect(uri, {
    dbName,
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useCreateIndex: true,
    useFindAndModify: false,
  });
  await Promise.all([UserModel.init(), PostModel.init()]);
};

export const stopDb = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await memoryServer?.stop();
};

export const clearDb = async () => {
  await Promise.all([UserModel.deleteMany({}), PostModel.deleteMany({})]);
};

let schema: GraphQLSchema;

/** Run an operation against the real schema (resolvers + auth checker), as `token`'s owner. */
export const exec = async (
  source: string,
  variableValues: Record<string, any> = {},
  token?: string
) => {
  schema ??= await buildSchema({ resolvers, authChecker: customAuthChecker });
  return graphql({
    schema,
    source,
    variableValues,
    contextValue: {
      req: { headers: token ? { authorization: `bearer ${token}` } : {} },
      res: {},
    },
  });
};

let seq = 0;

/** Create a user straight in the database and return it together with an access token. */
export const createUser = async (
  userType: "employer" | "jobSekeer",
  overrides: Record<string, any> = {}
) => {
  seq += 1;
  const user = await UserModel.create({
    userType,
    firstName: `${userType}${seq}`,
    lastName: "test",
    gender: "male",
    phone: { number: `0555000${String(seq).padStart(3, "0")}`, visible: false },
    email: `${userType}${seq}@example.com`,
    adress: `${seq} private street`,
    ipAdrresses: ["10.0.0.1/32"],
    state: "Alger",
    jobFiled: "Science and technology",
    borthDate: new Date("1995-01-01"),
    ...(userType === "employer"
      ? { employer: { employerType: "Proprietor" } }
      : { jobSekeer: { type: "employee", jobs: ["Software engineer"] } }),
    ...overrides,
  } as any);
  const [token] = createTokens({ _id: String(user._id), userType });
  return { user, id: String(user._id), token };
};

export const createPost = async (employerId: string, overrides: Record<string, any> = {}) =>
  PostModel.create({
    employer: employerId,
    title: "Backend developer",
    body: "We are hiring",
    state: "Alger",
    jobSekeerType: "employee",
    ...overrides,
  } as any);

/** Count write operations Mongoose sends to the posts collection while `fn` runs. */
export const countPostWrites = async (fn: () => Promise<unknown>) => {
  const writes = /^(update|updateOne|updateMany|findOneAndUpdate|findAndModify|insert|insertOne)$/;
  let count = 0;
  mongoose.set("debug", (collection: string, method: string) => {
    if (collection === PostModel.collection.collectionName && writes.test(method)) count += 1;
  });
  try {
    await fn();
  } finally {
    mongoose.set("debug", false);
  }
  return count;
};
