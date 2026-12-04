import { AuthenticationError } from "apollo-server-express";
import { sign, verify } from "jsonwebtoken";
import { Types } from "mongoose";
import configs from "../configs";
import User from "../models/user.model";

interface tokenPayloadI {
  _id: string;
  userType: string;
}

export const createTokens = ({ _id, userType }: tokenPayloadI) => {
  const {
    secretTokens: { accessSecretToken, refreshSecretToken },
  } = configs;

  if (!accessSecretToken || !refreshSecretToken)
    throw new Error("secret tokens most be provided");

  const accessToken = sign({ _id, userType }, accessSecretToken);

  const refreshToken = sign({ _id, userType }, refreshSecretToken);

  return [accessToken, refreshToken];
};

/**
 * Exchange a refresh token for a new access token. Besides verifying the signature, the account
 * must still exist - otherwise a browser holding a stale refresh token (e.g. after the database
 * was reset) would keep receiving access tokens for a user that is gone.
 */
export const getNewAccessToken = async (refreshToken: string) => {
  const {
    secretTokens: { accessSecretToken, refreshSecretToken },
  } = configs;
  let payload: any;
  try {
    payload = verify(refreshToken, refreshSecretToken);
  } catch {
    throw new AuthenticationError("expicted/invalid");
  }
  if (!payload?._id || !Types.ObjectId.isValid(payload._id)) {
    throw new AuthenticationError("expicted/invalid");
  }
  const user = await User.findById(Types.ObjectId(payload._id), { _id: 1, userType: 1 });
  if (!user) {
    throw new AuthenticationError("account no longer exists, please log in again");
  }
  return sign({ _id: String(user._id), userType: user.userType }, accessSecretToken);
};
