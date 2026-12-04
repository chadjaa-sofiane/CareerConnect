import { verify } from "jsonwebtoken";
import { Types } from "mongoose";
import configs from "../configs";
import ContextType from "../interfaces/ContextType";
import User from "../models/user.model";
import Post from "../models/postAppReq.model";

export interface Viewer {
  _id: string;
  userType: string;
}

/**
 * Per-request caches, keyed by the GraphQL context object (one per HTTP request), so a query
 * that returns many users/posts resolves the viewer and each relationship only once.
 */
const viewerCache = new WeakMap<object, Promise<Viewer | null>>();
const applicantCache = new WeakMap<object, Map<string, Promise<boolean>>>();

const resolveViewer = async (ctx: ContextType): Promise<Viewer | null> => {
  // @Authorized() resolvers already verified the caller
  if (ctx.payload?._id) return ctx.payload;

  const header = ctx.req?.headers?.authorization;
  const token = header?.split("bearer ")[1];
  if (!token) return null;
  let payload: any;
  try {
    payload = verify(token, configs.secretTokens.accessSecretToken);
  } catch {
    return null; // public queries stay public: a bad/stale token just means "anonymous"
  }
  if (!payload?._id || !Types.ObjectId.isValid(payload._id)) return null;
  const user = await User.findById(Types.ObjectId(payload._id), { _id: 1, userType: 1 });
  if (!user) return null;
  return { _id: String(user._id), userType: user.userType };
};

/**
 * Who is asking? Works on public queries too (optional auth): returns null for anonymous
 * callers, invalid tokens and deleted accounts instead of throwing.
 */
export const getViewer = (ctx: ContextType): Promise<Viewer | null> => {
  let viewer = viewerCache.get(ctx);
  if (!viewer) {
    viewer = resolveViewer(ctx);
    viewerCache.set(ctx, viewer);
  }
  return viewer;
};

/** id of a ref that may or may not be populated (`post.employer`, `request.jobSekeer`, ...) */
export const refId = (ref: any): string | null =>
  ref == null ? null : String(ref._id ?? ref);

/** true when `viewer` is the employer who owns `post` (only they may see its applications) */
export const isPostOwner = (viewer: Viewer | null, post: { employer?: any }) =>
  !!viewer && refId(post.employer) === viewer._id;

/**
 * true when `employerId` owns at least one post that `jobSekeerId` applied to. Applying is what
 * shares a job seeker's contact details (email, phone, address) with that employer.
 */
export const hasAppliedTo = (
  ctx: ContextType,
  jobSekeerId: string,
  employerId: string
): Promise<boolean> => {
  let cache = applicantCache.get(ctx);
  if (!cache) {
    cache = new Map();
    applicantCache.set(ctx, cache);
  }
  const key = `${employerId}:${jobSekeerId}`;
  let result = cache.get(key);
  if (!result) {
    result = Post.exists({ employer: employerId, "requests.jobSekeer": jobSekeerId });
    cache.set(key, result);
  }
  return result;
};
