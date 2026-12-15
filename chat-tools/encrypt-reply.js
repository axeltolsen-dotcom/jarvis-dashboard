#!/usr/bin/env node
// Usage: node chat-tools/encrypt-reply.js <id> <key-base64> <reply-file>
// Writes replies/<id>.json = {"iv": base64(12 bytes), "ct": base64(ciphertext||16-byte GCM tag)}
// (same layout WebCrypto AES-GCM produces/consumes). No dependencies.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

function fail(msg) { console.error("encrypt-reply: " + msg); process.exit(1); }

const [id, keyB64, replyFile] = process.argv.slice(2);
if (!id || !keyB64 || !replyFile) fail("usage: encrypt-reply.js <id> <key-base64> <reply-file>");
if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) fail("bad id");
const key = Buffer.from(keyB64, "base64");
if (key.length !== 32) fail("key must be 32 bytes (base64)");
let text;
try { text = fs.readFileSync(replyFile, "utf8"); } catch (e) { fail("cannot read reply file"); }

const iv = crypto.randomBytes(12);
const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const ct = Buffer.concat([cipher.update(text, "utf8"), cipher.final(), cipher.getAuthTag()]);

const dir = path.join(__dirname, "..", "replies");
fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, id + ".json");
fs.writeFileSync(out, JSON.stringify({ iv: iv.toString("base64"), ct: ct.toString("base64") }) + "\n");
console.log("wrote replies/" + id + ".json");
