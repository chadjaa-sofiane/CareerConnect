import userResolver from "./user";
import employerResolver from "./employer";
import jobSekeerResolver from "./jobSekeer";
import imageUrlResolvers from "./imageUrls";

const resolvers: any = [
  ...userResolver,
  ...employerResolver,
  ...jobSekeerResolver,
  ...imageUrlResolvers,
];

export default resolvers;
