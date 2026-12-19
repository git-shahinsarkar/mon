// Run only the storage logic in Node. Native adapters are stand-ins.
import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {randomBytes} from "node:crypto"
import nacl from "tweetnacl"
import {toByteArray,fromByteArray} from "base64-js"
import {fresh} from "../core.js"
test("Native storage logic round trips Bengali notes, clears data and handles missing keys",async()=>{
 const memory=new Map()
 const store={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}
 const secure={getItemAsync:store.getItem,setItemAsync:store.setItem,deleteItemAsync:store.removeItem}
 const code=readFileSync(new URL("../vault.js",import.meta.url),"utf8").replace(/^import .*$/gm,"").replaceAll("export async","async")
 const vault=Function('Secure','Storage','Crypto','nacl','decode','encode','fresh',code+'\nreturn {read,write,clear}')(secure,store,{getRandomBytesAsync:randomBytes},nacl,toByteArray,fromByteArray,fresh)
 const state=await vault.read()
 state.safe=['আজ একটু কথা বলি 🌱']
 await vault.write(state)
 assert.deepEqual(await vault.read(),state)
 memory.delete('monbela.v1.key')
 await assert.rejects(vault.read(),/locked/)
 assert.deepEqual(await vault.clear(),fresh())
})
