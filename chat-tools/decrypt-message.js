#!/usr/bin/env node
// Usage: <issue body on stdin> | node chat-tools/decrypt-message.js [private-key-pem-path]
// Prints the decrypted JSON {id,key,message,history}. Body: {"v":1,"ek","iv","ct"} (base64),
// optionally wrapped in a code fence. ek = RSA-OAEP(SHA-256)-wrapped AES-256 key;
// ct = AES-256-GCM ciphertext||tag. No dependencies.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

function fail(m) { console.error("decrypt-message: " + m); process.exit(1); }

const keyPath = process.argv[2] || process.env.JARVIS_CHAT_PRIVATE_KEY || "/workspace/jarvis-chat-keys/private.pem";
let input = fs.readFileSync(0, "utf8");
let m = input.match(/```[a-zA-Z]*\s*([\s\S]*?)```/);
if (m) input = m[1];
const a = input.indexOf("{"), b = input.lastIndexOf("}");
if (a < 0 || b < a) fail("no JSON found in input");
let env;
try { env = JSON.parse(input.slice(a, b + 1)); } catch (e) { fail("input is not valid JSON"); }
if (env.v !== 1 || !env.ek || !env.iv || !env.ct) fail("unsupported or incomplete message");

try {
  const priv = crypto.createPrivateKey(fs.readFileSync(keyPath));
  const aesKey = crypto.privateDecrypt(
    { key: priv, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" },
    Buffer.from(env.ek, "base64"));
  if (aesKey.length !== 32) fail("bad key length");
  const all = Buffer.from(env.ct, "base64");
  if (all.length < 17) fail("ciphertext too short");
  const d = crypto.createDecipheriv("aes-256-gcm", aesKey, Buffer.from(env.iv, "base64"));
  d.setAuthTag(all.subarray(all.length - 16));
  const pt = Buffer.concat([d.update(all.subarray(0, all.length - 16)), d.final()]).toString("utf8");
  JSON.parse(pt); // must be valid JSON
  process.stdout.write(pt + "\n");
} catch (e) {
  fail("could not decrypt (" + (e && e.code ? e.code : "error") + ")");
}
