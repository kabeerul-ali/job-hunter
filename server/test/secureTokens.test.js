import test from"node:test";import assert from"node:assert/strict";
process.env.TOKEN_ENCRYPTION_KEY="ab".repeat(32);
const{encryptSecret,decryptSecret}=await import("../src/services/secureTokens.js");
test("OAuth token encryption round-trips without storing plaintext",()=>{const value="access-token-example";const encrypted=encryptSecret(value);assert.notEqual(encrypted,value);assert.equal(decryptSecret(encrypted),value)});
test("OAuth token encryption rejects tampering",()=>{const encrypted=encryptSecret("refresh-token");const parts=encrypted.split(".");parts[2]=Buffer.from("tampered").toString("base64");assert.throws(()=>decryptSecret(parts.join(".")))});
