import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { File } from "node:buffer";
import { saveUpload, readStoredUpload, storageKeyFromUrl, deleteStoredUpload } from "../lib/uploads";

const orgId = "phaseone-stage4-smoke";
const siteId = randomUUID();
const original = Buffer.from("PhaseOne private object storage verification");
const file = new File([original], "storage-smoke.png", { type: "image/png" });
let url: string | null = null;

async function main() {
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
  } catch (error) {
    console.error("FAIL: private object storage smoke test", error);
    process.exitCode = 1;
  } finally {
    if (url) await deleteStoredUpload(url).catch((error) => console.error("Cleanup failed", error));
}

main().catch((error) => {
  console.error("FAIL: private object storage smoke test", error);
  process.exitCode = 1;
});