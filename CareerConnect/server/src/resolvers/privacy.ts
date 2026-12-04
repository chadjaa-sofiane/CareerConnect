import { Ctx, FieldResolver, Resolver, Root } from "type-graphql";
import ContextType from "../interfaces/ContextType";
import { PostApplicationRequest, Request } from "../models/postAppReq.model";
import { Phone, User } from "../models/user.model";
import { UserType } from "../enums";
import { getViewer, hasAppliedTo, isPostOwner, refId } from "../lib/viewer";

/**
 * Access rules for applications and users' private data. They are enforced as field resolvers,
 * so they apply wherever a Post / User is returned: every query and mutation, and populated refs
 * (Post.employer, Request.jobSekeer, Comment.User, Blogs.user, User.dealWith ...).
 *
 * NOTE: `@Root() doc: any` on purpose - typing it as the model class would make type-graphql copy
 * the mongoose document into a plain instance and lose its getter-backed fields (see imageUrls.ts).
 */

/** Applications of a post are visible to the post's owner only; everyone else gets []. */
@Resolver(() => PostApplicationRequest)
export class PostRequestsResolver {
  @FieldResolver(() => [Request])
  async requests(@Root() post: any, @Ctx() ctx: ContextType) {
    if (!isPostOwner(await getViewer(ctx), post)) return [];
    return post.requests ?? [];
  }
}

/**
 * - ipAdrresses: the user themself only.
 * - email, phone, adress of a job seeker: the user themself, and employers who own a post the
 *   job seeker applied to (applying shares contact details with that employer). Null otherwise.
 * - email, phone, adress of an employer: unchanged (public) - the post page shows the employer's
 *   email as the contact for the job.
 */
@Resolver(() => User)
export class UserPrivacyResolver {
  private async canSeeContact(user: any, ctx: ContextType): Promise<boolean> {
    if (user.userType === UserType.employer) return true;
    const viewer = await getViewer(ctx);
    if (!viewer) return false;
    const userId = refId(user);
    if (viewer._id === userId) return true;
    if (viewer.userType !== UserType.employer || !userId) return false;
    return hasAppliedTo(ctx, userId, viewer._id);
  }

  @FieldResolver(() => String, { nullable: true })
  async email(@Root() user: any, @Ctx() ctx: ContextType) {
    return (await this.canSeeContact(user, ctx)) ? user.email : null;
  }

  @FieldResolver(() => Phone, { nullable: true })
  async phone(@Root() user: any, @Ctx() ctx: ContextType) {
    return (await this.canSeeContact(user, ctx)) ? user.phone : null;
  }

  @FieldResolver(() => String, { nullable: true })
  async adress(@Root() user: any, @Ctx() ctx: ContextType) {
    return (await this.canSeeContact(user, ctx)) ? user.adress : null;
  }

  @FieldResolver(() => [String], { nullable: true })
  async ipAdrresses(@Root() user: any, @Ctx() ctx: ContextType) {
    const viewer = await getViewer(ctx);
    return viewer && viewer._id === refId(user) ? user.ipAdrresses : null;
  }
}

export default [PostRequestsResolver, UserPrivacyResolver];
