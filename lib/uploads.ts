import { createHash, createHmac, randomUUID } from "node:crypto";

type StorageConfig = {
  endpoint: string;
  bucket: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
};

function getConfig(): StorageConfig {
  const endpoint = process.env.STORAGE_ENDPOINT;
  const bucket = process.env.STORAGE_BUCKET;
  const region = process.env.STORAGE_REGION || "auto";
  const accessKeyId = process.env.STORAGE_ACCESS_KEY_ID;
  const secretAccessKey = process.env.STORAGE_SECRET_ACCESS_KEY;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error("Private file storage is not configured");
  }
  const parsedEndpoint = new URL(endpoint);
  if (parsedEndpoint.protocol !== "https:" || parsedEndpoint.username || parsedEndpoint.password) {
    throw new Error("Private file storage endpoint is invalid");
  }
  return { endpoint, bucket, region, accessKeyId, secretAccessKey };
}

function sha256(value: Buffer | string) {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value).digest();
}

function encodePath(value: string) {
  return value.split("/").map((part) =>
    encodeURIComponent(part).replace(/[!'()*]/g, (char) =>
      "%" + char.charCodeAt(0).toString(16).toUpperCase()
    )
  ).join("/");
}

function objectUrl(config: StorageConfig, key: string) {
  const endpoint = new URL(config.endpoint);
  endpoint.hostname = config.bucket + "." + endpoint.hostname;
  endpoint.pathname = "/" + encodePath(key);
  endpoint.search = "";
  endpoint.hash = "";
  return endpoint;
}

async function requestObject(method: "PUT" | "GET" | "DELETE", key: string, body?: Buffer, contentType?: string) {
  const config = getConfig();
  const url = objectUrl(config, key);
  const payloadHash = sha256(body ?? Buffer.alloc(0));
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (contentType) headers["content-type"] = contentType;
  const signedHeaders = Object.keys(headers).sort().join(";");
  const canonicalHeaders = Object.keys(headers).sort().map((name) => name + ":" + headers[name].trim() + "\n").join("");
  const canonicalRequest = [method, url.pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = dateStamp + "/" + config.region + "/s3/aws4_request";
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const dateKey = hmac("AWS4" + config.secretAccessKey, dateStamp);
  const regionKey = hmac(dateKey, config.region);
  const serviceKey = hmac(regionKey, "s3");
  const signingKey = hmac(serviceKey, "aws4_request");
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  const authorization = "AWS4-HMAC-SHA256 Credential=" + config.accessKeyId + "/" + scope +
    ", SignedHeaders=" + signedHeaders + ", Signature=" + signature;

  const response = await fetch(url, {
    method,
    headers: {
      ...(contentType ? { "content-type": contentType } : {}),
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      authorization,
    },
    ...(body ? { body: new Uint8Array(body) } : {}),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok && !(method === "DELETE" && response.status === 404)) {
    throw new Error("Private file storage request failed (" + response.status + ")");
  }
  return response;
}

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
  "application/pdf": ".pdf",
};

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

function detectFileType(bytes: Buffer): string | null {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (bytes.length >= 12 && bytes.toString("ascii", 4, 8) === "ftyp" &&
    ["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(bytes.toString("ascii", 8, 12))) return "image/heic";
  if (bytes.length >= 5 && bytes.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  return null;
}

function isSafeStorageKey(key: string) {
  const parts = key.split("/");
  if (parts.length !== 4 || parts.some((part) => !part || part === "." || part === ".." || part.includes("\\") || part.includes("\0"))) return false;
  if (!parts[0] || !parts[1] || !["photos", "records", "documents", "knowledge"].includes(parts[2])) return false;
  return /^[0-9a-f-]{36}\.(jpg|png|webp|heic|pdf)$/.test(parts[3]);
}

export async function saveUpload(file: File, orgId: string, siteId: string, kind: "photos" | "records" | "documents" | "knowledge") {
  const extension = EXTENSIONS[file.type];
  if (!extension) throw new Error("Unsupported file type");
  if (!file.size) throw new Error("The selected file is empty");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("File exceeds 12MB");
  if (!orgId || !siteId || orgId.includes("/") || siteId.includes("/") || orgId.includes("\\") || siteId.includes("\\")) {
    throw new Error("Invalid upload destination");
  }

  const body = Buffer.from(await file.arrayBuffer());
  const detectedType = detectFileType(body);
  if (detectedType !== file.type) throw new Error("File content does not match its declared type");

  const key = [orgId, siteId, kind, randomUUID() + extension].join("/");
  await requestObject("PUT", key, body, detectedType);
  return buildPrivateFileUrl(key);
}

export function buildPrivateFileUrl(key: string) {
  if (!isSafeStorageKey(key)) throw new Error("Invalid private file key");
  return "/api/files/" + encodePath(key);
}

export function storageKeyFromUrl(value: string | null | undefined) {
  if (!value?.startsWith("/api/files/")) return null;
  try {
    const key = value.slice("/api/files/".length).split("/").map((part) => decodeURIComponent(part)).join("/");
    return isSafeStorageKey(key) ? key : null;
  } catch {
    return null;
  }
}

export async function readStoredUpload(key: string) {
  if (!isSafeStorageKey(key)) throw new Error("Invalid private file key");
  const response = await requestObject("GET", key);
  const body = Buffer.from(await response.arrayBuffer());
  return { body, contentType: response.headers.get("content-type") || "application/octet-stream" };
}

export async function deleteStoredUpload(value: string | null | undefined) {
  const key = storageKeyFromUrl(value);
  if (!key) return;
  await requestObject("DELETE", key);
}
