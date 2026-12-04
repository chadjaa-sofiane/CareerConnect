import { AuthenticationError } from "apollo-server-errors";
import { verify } from "jsonwebtoken";
import { Types } from "mongoose";
import { AuthChecker } from "type-graphql";
import configs from "../configs";
import ContextType from "../interfaces/ContextType";
import User from "../models/user.model";

export const customAuthChecker: AuthChecker<ContextType> = async (
  { context },
  rules
) => {
  const authHeader = context.req.headers.authorization;
  if (!authHeader) {
    throw new Error("authontication most be provided");
  }
  const token = authHeader!.split("bearer ")[1];
  if (!token) {
    throw new Error("token most be [bearer token]");
  }
  let res: any;
  try {
    res = verify(token, configs.secretTokens.accessSecretToken);
    if (!res) throw new Error();
  } catch {
    throw new AuthenticationError("expicted/invalid");
  }
  // the token is valid, but the account it belongs to may have been deleted since it was
  // issued (e.g. the database was reset). Say so explicitly instead of a generic "Access denied"
  // so the client can drop the stale session and send the user back to the login page.
  const result = await User.findById(Types.ObjectId(res._id), { _id: 1, userType: 1 });
  if (!result || String(result._id) !== String(res._id)) {
    throw new AuthenticationError("account no longer exists, please log in again");
  }
  // role check uses the *current* userType from the database, not the one baked into the token
  if (rules.length && !rules.includes(result.userType)) return false;

  context.payload = { _id: String(result._id), userType: result.userType };
  return true;
};
