import test from "node:test";
import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {HaulOperations,registerActions as registerHaulActions,registerBridgeActions as registerHaulBridgeActions} from "../sites/haul/public/site-actions.js";
import {resetStorage} from "./helpers/storage.mjs";
globalThis.crypto??=webcrypto;
const MARKET="https://haysel.pages.dev";
const MARKET_PREVIEW="https://perez.haysel.pages.dev";
test("haul quote filters route, capacity and availability",()=>{resetStorage();const result=HaulOperations.quoteTruck({origin:"Masindi",destination:"Kampala",minCapacity:2,availableBy:"2027-01-15"});assert.equal(result.ok,true);assert.equal(result.quotes.length,1);assert.equal(result.quotes[0].id,"TRK-MAS-010");});
test("haul refuses loads larger than capacity and idempotently records valid loads",async()=>{resetStorage();const truck=HaulOperations.quoteTruck().quotes[0];const args={truckId:truck.id,buyerRef:"REQ-TEST-200",quantityTonnes:2,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip};const over=await HaulOperations.reserveTruck({...args,quantityTonnes:4},{requestId:"haul-request-over",callerOrigin:MARKET});assert.equal(over.code,"LOAD_EXCEEDS_CAPACITY");const first=await HaulOperations.reserveTruck(args,{requestId:"haul-request-1",callerOrigin:MARKET});const replay=await HaulOperations.reserveTruck(args,{requestId:"haul-request-1",callerOrigin:MARKET});assert.equal(first.ok,true);assert.equal(first.reservation.quantityTonnes,2);assert.equal(first.reservation.capacityTonnes,3);assert.deepEqual(replay,first);assert.equal(HaulOperations.quoteTruck().quotes.some(x=>x.id===truck.id),false);});
test("haul refuses reused request IDs with different arguments and stale fleet versions",async()=>{resetStorage();const truck=HaulOperations.quoteTruck().quotes[0];const args={truckId:truck.id,buyerRef:"REQ-TEST-200",quantityTonnes:2,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip};await HaulOperations.reserveTruck(args,{requestId:"haul-request-2",callerOrigin:MARKET});const mismatch=await HaulOperations.reserveTruck({...args,buyerRef:"REQ-TEST-201"},{requestId:"haul-request-2",callerOrigin:MARKET});assert.equal(mismatch.code,"REQUEST_ID_REUSE_MISMATCH");const stale=await HaulOperations.reserveTruck({...args,buyerRef:"REQ-TEST-202"},{requestId:"haul-request-3",callerOrigin:MARKET});assert.equal(stale.code,"STALE_FLEET");});

test("Haul accepts the supplied Market deployment origin for owner-origin actions",async()=>{
 resetStorage();
 const truck=HaulOperations.quoteTruck().quotes[0];
 const result=await HaulOperations.reserveTruck({truckId:truck.id,buyerRef:"REQ-PREVIEW-100",quantityTonnes:1,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip} ,{requestId:"preview-origin-haul",callerOrigin:MARKET_PREVIEW});
 assert.equal(result.ok,true);
});
test("Haul registers local actions locally and shares only Market-allowlisted bridge actions",()=>{
 const local=[],remote=[];
 registerHaulActions({register:definition=>local.push(definition)});
 registerHaulBridgeActions({register:definition=>remote.push(definition)});
 assert.deepEqual(local.map(x=>x.name),["quote_truck","reserve_truck"]);
 assert.ok(local.every(x=>!x.availability||x.availability==="local-only"));
 assert.ok(remote.every(x=>x.availability==="bridge"));
 assert.ok(remote.every(x=>JSON.stringify(x.callerOrigins?.slice().sort())===JSON.stringify([MARKET,MARKET_PREVIEW].sort())));
});

test("haul rejects quantities with more precision than the fleet ledger supports",async()=>{resetStorage();const truck=HaulOperations.quoteTruck().quotes[0];const result=await HaulOperations.reserveTruck({truckId:truck.id,buyerRef:"REQ-TEST-210",quantityTonnes:0.333333,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip},{requestId:"haul-precision",callerOrigin:MARKET});assert.equal(result.code,"INVALID_QUANTITY");});

test("haul fails closed when the browser has no cross-context lock support",async()=>{
 resetStorage();
 const truck=HaulOperations.quoteTruck().quotes[0];
 Object.defineProperty(globalThis,"navigator",{configurable:true,writable:true,value:{}});
 const result=await HaulOperations.reserveTruck({truckId:truck.id,buyerRef:"REQ-TEST-220",quantityTonnes:1,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip},{requestId:"haul-no-lock",callerOrigin:MARKET});
 assert.equal(result.code,"LOCKING_UNAVAILABLE");
 assert.equal(HaulOperations.quoteTruck().version,0);
 assert.equal(HaulOperations.quoteTruck().quotes.length,2);
});
test("haul serializes two reservations that race on the same fleet version",async()=>{
 resetStorage();
 const truck=HaulOperations.quoteTruck().quotes[0];
 const base={truckId:truck.id,quantityTonnes:1,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip};
 const results=await Promise.all([
  HaulOperations.reserveTruck({...base,buyerRef:"REQ-TEST-221"},{requestId:"haul-race-a",callerOrigin:MARKET}),
  HaulOperations.reserveTruck({...base,buyerRef:"REQ-TEST-222"},{requestId:"haul-race-b",callerOrigin:MARKET})
 ]);
 assert.equal(results.filter(x=>x.ok).length,1);
 assert.equal(results.filter(x=>x.code==="STALE_FLEET").length,1);
 assert.equal(HaulOperations.quoteTruck().version,1);
 assert.equal(HaulOperations.quoteTruck().quotes.length,1);
});

test("haul refuses an unsafe trip price before changing fleet status",async()=>{
 resetStorage();
 const state=JSON.parse(localStorage.getItem("haysel.haul.action-state.v1")||"null")||{version:0,trucks:HaulOperations.quoteTruck().quotes,receipts:[],idempotency:{}};
 state.trucks[0].pricePerTrip=Number.MAX_SAFE_INTEGER+1;
 localStorage.setItem("haysel.haul.action-state.v1",JSON.stringify(state));
 const truck=HaulOperations.quoteTruck().quotes[0];
 const result=await HaulOperations.reserveTruck({truckId:truck.id,buyerRef:"REQ-TEST-230",quantityTonnes:1,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip},{requestId:"haul-unsafe-price",callerOrigin:MARKET});
 assert.equal(result.code,"INVALID_PRICE");
 assert.equal(HaulOperations.quoteTruck().version,0);
});

test("haul accepts only generated REQ references, never buyer names or contact details",async()=>{
 resetStorage();
 const truck=HaulOperations.quoteTruck().quotes[0];
 const invalid=await HaulOperations.reserveTruck({truckId:truck.id,buyerRef:"Buyer One",quantityTonnes:1,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip},{requestId:"haul-personal-reference",callerOrigin:MARKET});
 assert.equal(invalid.code,"INVALID_BUYER_REFERENCE");
 assert.equal(HaulOperations.quoteTruck().version,0);
 const valid=await HaulOperations.reserveTruck({truckId:truck.id,buyerRef:"REQ-SAFE-001",quantityTonnes:1,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip},{requestId:"haul-safe-reference",callerOrigin:MARKET});
 assert.equal(valid.ok,true);
});

test("haul rejects prototype-sensitive idempotency request IDs",async()=>{
 resetStorage();
 const truck=HaulOperations.quoteTruck().quotes[0];
 const result=await HaulOperations.reserveTruck({truckId:truck.id,buyerRef:"REQ-SAFE-002",quantityTonnes:1,expectedVersion:0,expectedPricePerTrip:truck.pricePerTrip},{requestId:"constructor",callerOrigin:MARKET});
 assert.equal(result.code,"REQUEST_ID_REQUIRED");
 assert.equal(HaulOperations.quoteTruck().version,0);
});

test("haul bridge actions fail closed when caller origin is missing or denied",()=>{
 const definitions=[];
 registerHaulBridgeActions({register:definition=>definitions.push(definition)});
 const quote=definitions.find(definition=>definition.name==="quote_truck");
 const reserve=definitions.find(definition=>definition.name==="reserve_truck");
 assert.equal(quote.execute({}).code,"CALLER_NOT_ALLOWED");
 assert.equal(reserve.execute({},{requestId:"haul-bridge-missing-origin"}).code,"CALLER_NOT_ALLOWED");
 assert.equal(quote.execute({},{callerOrigin:"https://evil.example"}).code,"CALLER_NOT_ALLOWED");
});
