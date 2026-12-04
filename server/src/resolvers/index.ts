import userResolver from "./user";
import employerResolver from "./employer";
import jobSekeerResolver from "./jobSekeer";
import imageUrlResolvers from "./imageUrls";
import privacyResolvers from "./privacy";

const resolvers: any = [
  ...userResolver,
  ...employerResolver,
  ...jobSekeerResolver,
  ...imageUrlResolvers,
  ...privacyResolvers,
];

export default resolvers;
