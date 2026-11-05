import { UserInputError } from "apollo-server-errors";
import { FileUpload } from "graphql-upload";
import { imageStorage, removeImage, resolveImageUrl } from "./storage";

export enum imagePaths {
  BLOGS = "blogs",
  PROFILE = "profiles",
}

/** accepted image types, detected from the file's magic bytes (the client mimetype is not trusted) */
const signatures: { type: string; ext: string; magic: number[] }[] = [
  { type: "image/jpeg", ext: "jpeg", magic: [0xff, 0xd8, 0xff] },
  { type: "image/png", ext: "png", magic: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

const detectImageType = (buf: Buffer) =>
  signatures.find(({ magic }) => magic.every((b, i) => buf[i] === b));

const notAnImage = () =>
  new UserInputError("the file is not an image !!", {
    errors: { file: "file type should be png, jpg, jpeg " },
  });

const readAll = async (stream: NodeJS.ReadableStream): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream)
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks);
};

/** `../My Photo (1).JPG` -> `My_Photo_1` ; keeps keys URL/S3 friendly */
const safeBaseName = (filename: string) =>
  (filename.split(/[\\/]/).pop() || "")
    .replace(/\.[^.]*$/, "")
    .replace(/[^A-Za-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60) || "image";

/**
 * Store an uploaded image and return its storage key (e.g. `profiles/ouss_1631518128028.jpeg`).
 * The key, not a URL, is what gets persisted in MongoDB - see `imageUrl()`.
 */
export const addFile = async (
  imagePath: imagePaths,
  File: FileUpload
): Promise<string> => {
  // graphqlUploadExpress already caps the size (maxFileSize), so buffering is bounded
  const body = await readAll(File.createReadStream());
  const kind = detectImageType(body);
  if (!kind) throw notAnImage();

  const key = `${imagePath}/${safeBaseName(File.filename)}_${Date.now()}.${kind.ext}`;
  await imageStorage.put(key, body, kind.type);
  return key;
};

/** Remove an image by key; works for bucket objects and for pre-S3 files on disk. Never throws. */
export const deleteFile = async (key?: string | null): Promise<void> => {
  try {
    await removeImage(key);
  } catch (e: any) {
    console.warn(`could not delete image "${key}": ${e.message}`);
  }
};

/** Storage key -> URL for the browser (bucket URL, or `/images/<key>` for legacy files). */
export const imageUrl = resolveImageUrl;

/** Called once at start-up: logs which backend is used and verifies it is reachable. */
export const initImageStorage = async () => {
  try {
    await imageStorage.check();
    console.log(`image storage: ${imageStorage.name}`);
  } catch (e: any) {
    console.error(
      `image storage: ${imageStorage.name} is NOT reachable (${e.name || ""} ${e.message}). ` +
        "Uploads will fail until this is fixed."
    );
  }
};
