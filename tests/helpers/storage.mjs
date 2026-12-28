export class MemoryStorage{
 #data=new Map();
 getItem(key){return this.#data.has(String(key))?this.#data.get(String(key)):null;}
 setItem(key,value){this.#data.set(String(key),String(value));}
 removeItem(key){this.#data.delete(String(key));}
 clear(){this.#data.clear();}
}
function createTestLocks(){
 const queues=new Map();
 return{
  request(name,_options,callback){
   const previous=queues.get(name)||Promise.resolve();
   const result=previous.then(()=>callback());
   const tail=result.then(()=>undefined,()=>undefined);
   queues.set(name,tail);
   return result.finally(()=>{if(queues.get(name)===tail)queues.delete(name);});
  }
 };
}
export function resetStorage(){
 Object.defineProperty(globalThis,"localStorage",{configurable:true,writable:true,value:new MemoryStorage()});
 Object.defineProperty(globalThis,"navigator",{configurable:true,writable:true,value:{locks:createTestLocks()}});
}
