import * as Secure from "expo-secure-store";
import * as Crypto from "expo-crypto";
import Storage from "@react-native-async-storage/async-storage";
import { toByteArray as decode, fromByteArray as encode } from "base64-js";
import nacl from "tweetnacl";
import { fresh } from "./core";
const keyId = "monbela.v1.key",
  dataId = "monbela.v1.data";
let key;
export async function read() {
  const raw = await Storage.getItem(dataId);
  const k = await Secure.getItemAsync(keyId);
  if (raw && !k) throw Error("locked");
  key = k ? decode(k) : await Crypto.getRandomBytesAsync(32);
  if (!k)
    await Secure.setItemAsync(keyId, encode(key), {
      keychainAccessible: Secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  if (!raw) return fresh();
  const data = decode(raw);
  const bytes = nacl.secretbox.open(data.slice(24), data.slice(0, 24), key);
  if (!bytes) throw Error("locked");
  return JSON.parse(new TextDecoder().decode(bytes));
}
export async function write(db) {
  const nonce = await Crypto.getRandomBytesAsync(24);
  const box = nacl.secretbox(
    new TextEncoder().encode(JSON.stringify(db)),
    nonce,
    key,
  );
  if (box.length > 1300000) throw Error("full");
  await Storage.setItem(dataId, encode(nonce) + encode(box));
}
export async function clear() {
  await Storage.removeItem(dataId);
  await Secure.deleteItemAsync(keyId);
  return read();
}
