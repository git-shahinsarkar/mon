import { fresh } from "./core";
let state = fresh();
export async function read() {
  return state;
}
export async function write(db) {
  state = db;
}
export async function clear() {
  return (state = fresh());
}
