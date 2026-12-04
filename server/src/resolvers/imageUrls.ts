import { FieldResolver, Resolver, Root } from "type-graphql";
import { User } from "../models/user.model";
import { Blogs } from "../models/Blog.model";
import { imageUrl } from "../lib/files";

/**
 * MongoDB stores image *keys* (`profiles/x_123.jpeg`); the API exposes ready-to-use URLs.
 * These field resolvers override the plain property read for every place a User or Blog is
 * returned (queries, mutations, populated refs such as Blog.user / Post.employer / Comment.User).
 *
 * NOTE: the root value is a mongoose document. `@Root() user: User` must NOT be used here:
 * type-graphql would copy the root into a fresh `User` instance with Object.assign, which drops
 * mongoose's getter-backed fields and yields `undefined`. `@Root("field")` reads the property
 * straight from the document instead.
 */
@Resolver(() => User)
export class UserImageUrlResolver {
  @FieldResolver(() => String, { nullable: true })
  profileImage(@Root("profileImage") key?: string | null): string | null {
    return imageUrl(key);
  }
}

@Resolver(() => Blogs)
export class BlogImageUrlResolver {
  @FieldResolver(() => String, { nullable: true })
  imageUrl(@Root("imageUrl") key?: string | null): string | null {
    return imageUrl(key);
  }
}

export default [UserImageUrlResolver, BlogImageUrlResolver];
