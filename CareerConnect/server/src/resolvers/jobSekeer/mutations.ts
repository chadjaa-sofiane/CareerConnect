import {
  Arg,
  Authorized,
  Ctx,
  Field,
  Mutation,
  ObjectType,
  Resolver,
} from "type-graphql";
import { UserInputError } from "apollo-server-errors";
import ContextType from "../../interfaces/ContextType";
import { deleteRequestInput, RequestInput, UpdateRequestInput } from "./inputs";
import Post from "../../models/postAppReq.model";
import { Types } from "mongoose";

/** application message, trimmed; whitespace-only messages are rejected */
const requireBody = (body: string) => {
  const trimmed = (body ?? "").trim();
  if (!trimmed) {
    throw new UserInputError("the application message cannot be empty", {
      errors: { body: "the application message cannot be empty" },
    });
  }
  return trimmed;
};

// function to help our to check if the post and request exist
const findPostAndRequest = async (postId: string, requestId?: string) => {
  if (postId && requestId) {
    return await Post.findOne(
      {
        _id: postId,
        "requests._id": requestId,
      },
      { _id: 1, employer: 1 }
    );
  }
  return await Post.findById(Types.ObjectId(postId), { _id: 1, employer: 1 });
};

@ObjectType()
class Successfuly {
  @Field()
  success?: boolean;

  @Field()
  message?: string;
}

@Resolver()
class JobSekeerMutations {
  @Authorized("jobSekeer")
  @Mutation(() => Successfuly)
  async sendRequest(
    @Arg("inputs") { PostId, body }: RequestInput,
    @Ctx() { payload: { _id } }: ContextType
  ) {
    const message = requireBody(body);
    if (!Types.ObjectId.isValid(PostId)) throw new UserInputError("post not found");

    // One atomic, conditional write: the post must be open and must not already hold an
    // application from this job seeker (so concurrent double-clicks cannot add duplicates).
    const { nModified } = await Post.updateOne(
      {
        _id: PostId,
        close: { $ne: true },
        "requests.jobSekeer": { $ne: _id },
      },
      { $push: { requests: { body: message, jobSekeer: _id } } }
    );
    if (nModified === 1) {
      return {
        success: true,
        message: "you have add new request successfuly",
      };
    }

    // nothing was written - tell the caller why
    const post = await Post.findById(Types.ObjectId(PostId), { close: 1 });
    if (!post) throw new UserInputError("post not found");
    if (post.close) {
      throw new UserInputError("this post is closed and no longer accepts applications");
    }
    throw new UserInputError("you have already applied to this post");
  }
  @Authorized("jobSekeer")
  @Mutation(() => Successfuly)
  async updateRequest(
    @Arg("inputs") { PostId, requestId, body }: UpdateRequestInput,
    @Ctx() { payload: { _id } }: ContextType
  ) {
    const message = requireBody(body);
    try {
      const res = await findPostAndRequest(PostId, requestId);
      if (!res) {
        throw new Error("post or request not found");
      }
      await Post.updateOne(
        {
          _id: PostId,
        },
        {
          $set: {
            "requests.$[elem].body": message,
          },
        },
        {
          arrayFilters: [{ "elem.jobSekeer": _id, "elem._id": requestId }],
        }
      );
      return {
        success: true,
        message: "you have add new request successfuly",
      };
    } catch (e: any) {
      throw new Error(e.message);
    }
  }
  @Authorized("jobSekeer", "employer")
  @Mutation(() => Successfuly)
  async deleteRequest(
    @Arg("input") { PostId, requestId }: deleteRequestInput,
    @Ctx() { payload: { _id, userType } }: ContextType
  ) {
    try {
      //check if post and request are exist
      const res = await findPostAndRequest(PostId, requestId);
      if (!res) {
        throw new Error("post or request not found");
      }
      // onec it is exist , we're going to check if the post owner who wanted to delete it
      if (userType == "employer" && res.employer != _id) {
        throw new Error("you dont hava Access to delete this !!! ");
      }
      if (res.employer == _id) {
        await Post.findByIdAndUpdate(Types.ObjectId(PostId), {
          $pull: {
            requests: {
              _id: requestId,
            },
          },
        });
      }
      if (userType == "jobSekeer") {
        const res = await Post.findOne(
          {
            _id: PostId,
            "requests.jobSekeer": _id,
          },
          { _id: 1 }
        );
        if (!res) throw new Error("you are not have an request");
        await Post.findByIdAndUpdate(Types.ObjectId(PostId), {
          $pull: {
            requests: {
              _id: requestId,
              jobSekeer: _id,
            },
          },
        });
      }
      return {
        success: true,
        message: "delete message successfuly",
      };
    } catch (e: any) {
      throw new Error(e.message);
    }
  }
}

export default JobSekeerMutations;
