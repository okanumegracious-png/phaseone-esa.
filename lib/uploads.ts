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
  // Railway's S3 endpoint advertises virtual-host addressing.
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

export async function saveUpload(file: File, orgId: string, siteId: string, kind: "photos" | "records") {
  const extension = EXTENSIONS[file.type];
  if (!extension) throw new Error("Unsupported file type");
  if (!file.size) throw new Error("The selected file is empty");
  if (file.size > 12 * 1024 * 1024) throw new Error("File exceeds 12MB");
  const key = [orgId, siteId, kind, randomUUID() + extension].join("/");
  await requestObject("PUT", key, Buffer.from(await file.arrayBuffer()), file.type);
  return buildPrivateFileUrl(key);
}

export function buildPrivateFileUrl(key: string) {
  return "/api/files/" + encodePath(key);
}

export function storageKeyFromUrl(value: string | null | undefined) {
  if (!value?.startsWith("/api/files/")) return null;
  return value.slice("/api/files/".length).split("/").map((part) => decodeURIComponent(part)).join("/");
}

export async function readStoredUpload(key: string) {
  const response = await requestObject("GET", key);
  const body = Buffer.from(await response.arrayBuffer());
  return { body, contentType: response.headers.get("content-type") || "application/octet-stream" };
}

export async function deleteStoredUpload(value: string | null | undefined) {
  const key = storageKeyFromUrl(value);
  if (!key) return;
  await requestObject("DELETE", key);
}
