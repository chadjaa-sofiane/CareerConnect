import dotenv from "dotenv";
import path from "path";
import normalizePort from "../lib/normalizePort";
dotenv.config();
const env: string = process.env.NODE_ENV || "development";
const port = normalizePort(process.env.PORT || 3000);

/**
 * Directory that holds static assets and user uploads (`<publicDir>/images/...`).
 * Resolved relative to this file so it points to `server/public` whether the code
 * runs from `src/` (ts-node-dev) or from `dist/` (compiled). Override with PUBLIC_DIR
 * (used by docker-compose to mount a persistent volume).
 */
const publicDir = process.env.PUBLIC_DIR
  ? path.resolve(process.env.PUBLIC_DIR)
  : path.resolve(__dirname, "..", "..", "public");

/**
 * S3-compatible storage for uploaded images (SeaweedFS in docker-compose, or any S3 endpoint).
 * Enabled when S3_ENDPOINT is set; otherwise uploads fall back to `<publicDir>/images` (local dev).
 *  - S3_ENDPOINT    URL the API uses to talk to the bucket          (http://seaweedfs:8333 in compose)
 *  - S3_PUBLIC_URL  URL *browsers* use to load the images; defaults to S3_ENDPOINT
 *                   (http://localhost:8333 in compose, since the browser is outside the network)
 */
const s3Endpoint = process.env.S3_ENDPOINT?.replace(/\/+$/, "");
const s3 = s3Endpoint
  ? {
      endpoint: s3Endpoint,
      publicUrl: (process.env.S3_PUBLIC_URL || s3Endpoint).replace(/\/+$/, ""),
      bucket: process.env.S3_BUCKET || "careerconnect-images",
      region: process.env.S3_REGION || "us-east-1",
      accessKey: process.env.S3_ACCESS_KEY,
      secretKey: process.env.S3_SECRET_KEY,
    }
  : undefined;

const common = { publicDir, s3 };
const production = {
  port,
  secretTokens: {
    accessSecretToken: process.env.ACCESS_SECRET_TOKEN,
    refreshSecretToken: process.env.REFRESH_SECRET_TOKEN,
  },
};
const development = {
  port: normalizePort(process.env.PORT || 5000),
  secretTokens: {
    accessSecretToken: "SECRET_TOKEN",
    refreshSecretToken: "SECRET_REFRESH_TOKEN",
  },
};
const test = {
  port: 5000,
  secretTokens: {
    accessSecretToken: "SECRET_TOKEN",
    refreshSecretToken: "SECRET_REFRESH_TOKEN",
  },
};
const config: any = {
  production,
  development,
  test,
};

export default { env, ...common, ...config[env] };
