import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { File } from "node:buffer";
import { saveUpload, readStoredUpload, storageKeyFromUrl, deleteStoredUpload } from "../lib/uploads";

async function main() {
  const orgId = "phaseone-stage4-smoke";
  const siteId = randomUUID();
  const original = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 80, 104, 97, 115, 101, 79, 110, 101]);
  const file = new File([original], "storage-smoke.png", { type: "image/png" });
  let url: string | null = null;

  try {
    const spoofed = new File([Buffer.from("not an image")], "spoof.png", { type: "image/png" });
    await assert.rejects(() => saveUpload(spoofed as unknown as globalThis.File, orgId, siteId, "photos"), /content does not match/);
    const oversized = new File([Buffer.alloc(12 * 1024 * 1024 + 1)], "large.png", { type: "image/png" });
    await assert.rejects(() => saveUpload(oversized as unknown as globalThis.File, orgId, siteId, "photos"), /exceeds 12MB/);
    assert.equal(storageKeyFromUrl("/api/files/../../secret"), null);
    console.log("STORAGE_SMOKE: spoofed content, oversized upload and unsafe key checks passed");
    console.log("STORAGE_SMOKE: starting upload");
    url = await saveUpload(file as unknown as globalThis.File, orgId, siteId, "photos");
    console.log("STORAGE_SMOKE: upload completed");
    const key = storageKeyFromUrl(url);
    assert.ok(key, "uploaded file should have a private storage key");
    const downloaded = await readStoredUpload(key);
    console.log("STORAGE_SMOKE: download completed");
    assert.equal(downloaded.contentType, "image/png");
    assert.deepEqual(downloaded.body, original);
    await deleteStoredUpload(url);
    url = null;
    console.log("PASS: private bucket upload, download, content-type preservation, byte-for-byte integrity and object deletion.");
  } finally {
    if (url) await deleteStoredUpload(url).catch((error) => console.error("Cleanup failed", error));
  }
}

main().catch((error) => {
  console.error("FAIL: private object storage smoke test", error);
  process.exitCode = 1;
});
