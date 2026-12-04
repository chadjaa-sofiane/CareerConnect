import { existsSync, promises as fsp } from "fs";
import path from "path";
import {
  DeleteObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import config from "../configs";

/**
 * Where uploaded images live.
 *
 * Images are referenced in MongoDB by a storage *key* such as `profiles/ouss_1631518128028.jpeg`
 * (never by a full URL), so the public host can change without touching the data.
 *
 *  - S3ImageStorage    : new uploads -> S3-compatible bucket (SeaweedFS in docker-compose)
 *  - LocalImageStorage : legacy behaviour, files under `<PUBLIC_DIR>/images/<key>`; used when
 *                        S3_ENDPOINT is not configured (e.g. `yarn dev` without the compose stack)
 *
 * `resolveImageUrl()` turns a key back into something a browser can load, and keeps the images
 * that were uploaded before the S3 switch (still sitting in `<PUBLIC_DIR>/images`) working.
 */
export interface ImageStorage {
  readonly name: string;
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  remove(key: string): Promise<void>;
  url(key: string): string;
  /** connectivity check at start-up, throws with a readable message */
  check(): Promise<void>;
}

/** encode each path segment but keep the slashes */
const encodeKey = (key: string) =>
  key.split("/").map(encodeURIComponent).join("/");

const localPathFor = (key: string) =>
  path.join(config.publicDir, "images", key);

export class LocalImageStorage implements ImageStorage {
  readonly name = "local disk";

  async put(key: string, body: Buffer) {
    const target = localPathFor(key);
    await fsp.mkdir(path.dirname(target), { recursive: true });
    await fsp.writeFile(target, body);
  }

  async remove(key: string) {
    await fsp.unlink(localPathFor(key)).catch((e) => {
      if (e.code !== "ENOENT") throw e;
    });
  }

  url(key: string) {
    return `/images/${encodeKey(key)}`;
  }

  async check() {
    await fsp.mkdir(path.join(config.publicDir, "images"), { recursive: true });
  }
}

export interface S3Settings {
  endpoint: string;
  publicUrl: string;
  bucket: string;
  region: string;
  accessKey: string;
  secretKey: string;
}

export class S3ImageStorage implements ImageStorage {
  readonly name: string;
  private client: S3Client;

  constructor(private settings: S3Settings) {
    this.name = `s3 bucket "${settings.bucket}" @ ${settings.endpoint}`;
    this.client = new S3Client({
      endpoint: settings.endpoint,
      region: settings.region,
      // SeaweedFS / MinIO style: http://host:port/<bucket>/<key>
      forcePathStyle: true,
      credentials: {
        accessKeyId: settings.accessKey,
        secretAccessKey: settings.secretKey,
      },
    });
  }

  async put(key: string, body: Buffer, contentType: string) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.settings.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        ContentLength: body.length,
        // keys contain a timestamp, so a given key never changes -> cache forever
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
  }

  async remove(key: string) {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.settings.bucket, Key: key })
    );
  }

  url(key: string) {
    return `${this.settings.publicUrl}/${this.settings.bucket}/${encodeKey(key)}`;
  }

  async check() {
    await this.client.send(
      new HeadBucketCommand({ Bucket: this.settings.bucket })
    );
  }
}

/** Pick the backend from the configuration (see configs/index.ts). */
export const createImageStorage = (): ImageStorage => {
  const s3: Partial<S3Settings> | undefined = config.s3;
  if (s3?.endpoint) {
    const missing = (["accessKey", "secretKey"] as const).filter((k) => !s3[k]);
    if (missing.length)
      throw new Error(
        `S3_ENDPOINT is set but ${missing
          .map((k) => (k === "accessKey" ? "S3_ACCESS_KEY" : "S3_SECRET_KEY"))
          .join(", ")} is missing`
      );
    return new S3ImageStorage(s3 as S3Settings);
  }
  return new LocalImageStorage();
};

export const imageStorage: ImageStorage = createImageStorage();

/**
 * Images uploaded before the S3 switch still live in `<PUBLIC_DIR>/images`. Those keys are
 * served by express.static exactly as before. The set of such files is static (nothing writes
 * there while S3 is enabled), so the lookups are memoised.
 */
const legacyFileCache = new Map<string, boolean>();
export const isLegacyLocalFile = (key: string): boolean => {
  let hit = legacyFileCache.get(key);
  if (hit === undefined) {
    hit = existsSync(localPathFor(key));
    legacyFileCache.set(key, hit);
  }
  return hit;
};

/**
 * Storage key (as stored in MongoDB) -> URL the browser can load.
 * Returns null for empty values so GraphQL nullable fields stay null.
 */
export const resolveImageUrl = (key?: string | null): string | null => {
  if (!key) return null;
  if (/^https?:\/\//i.test(key)) return key; // already a URL, nothing to do
  if (isLegacyLocalFile(key)) return `/images/${encodeKey(key)}`;
  return imageStorage.url(key);
};

/** Delete wherever the file actually lives (legacy disk file or bucket object). */
export const removeImage = async (key?: string | null): Promise<void> => {
  if (!key || /^https?:\/\//i.test(key)) return;
  if (isLegacyLocalFile(key)) {
    await new LocalImageStorage().remove(key);
    legacyFileCache.delete(key);
    return;
  }
  await imageStorage.remove(key);
};
