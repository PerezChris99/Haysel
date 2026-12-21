export class MemoryStorage{
 #data=new Map();
 getItem(key){return this.#data.has(String(key))?this.#data.get(String(key)):null;}
 setItem(key,value){this.#data.set(String(key),String(value));}
 removeItem(key){this.#data.delete(String(key));}
 clear(){this.#data.clear();}
}
export function resetStorage(){Object.defineProperty(globalThis,"localStorage",{configurable:true,writable:true,value:new MemoryStorage()});}
