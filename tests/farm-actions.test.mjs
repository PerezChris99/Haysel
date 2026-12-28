import test from "node:test";
import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {FarmOperations,registerActions as registerFarmActions,registerBridgeActions as registerFarmBridgeActions} from "../sites/farm/public/site-actions.js";
import {resetStorage} from "./helpers/storage.mjs";
globalThis.crypto??=webcrypto;
const MARKET="https://haysel.pages.dev";
const MARKET_PREVIEW="https://perez.haysel.pages.dev";
test("farm list returns matching available lots and a version",()=>{resetStorage();const result=FarmOperations.listLots({crop:"maize",minQuantity:2});assert.equal(result.ok,true);assert.equal(result.version,0);assert.deepEqual(result.lots.map(x=>x.id),["LOT-MAS-001","LOT-KYA-002"]);});
test("farm reserves the requested quantity and idempotently replays one request",async()=>{resetStorage();const lot=FarmOperations.listLots().lots[0];const args={lotId:lot.id,buyerRef:"REQ-TEST-100",quantityTonnes:2,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne};const first=await FarmOperations.reserveLot(args,{requestId:"farm-request-1",callerOrigin:MARKET});const replay=await FarmOperations.reserveLot(args,{requestId:"farm-request-1",callerOrigin:MARKET});assert.equal(first.ok,true);assert.equal(first.reservation.quantityTonnes,2);assert.equal(first.reservation.remainingTonnes,0.5);assert.deepEqual(replay,first);assert.equal(FarmOperations.listLots().version,1);});
test("farm refuses idempotency-key mismatch, stale versions and insufficient remainder",async()=>{resetStorage();const lot=FarmOperations.listLots().lots[0];const args={lotId:lot.id,buyerRef:"REQ-TEST-100",quantityTonnes:2,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne};await FarmOperations.reserveLot(args,{requestId:"farm-request-2",callerOrigin:MARKET});const mismatch=await FarmOperations.reserveLot({...args,buyerRef:"REQ-TEST-101"},{requestId:"farm-request-2",callerOrigin:MARKET});assert.equal(mismatch.code,"REQUEST_ID_REUSE_MISMATCH");const stale=await FarmOperations.reserveLot({...args,buyerRef:"REQ-TEST-102"},{requestId:"farm-request-3",callerOrigin:MARKET});assert.equal(stale.code,"STALE_INVENTORY");const excess=await FarmOperations.reserveLot({...args,buyerRef:"REQ-TEST-103",quantityTonnes:1,expectedVersion:1},{requestId:"farm-request-4",callerOrigin:MARKET});assert.equal(excess.code,"INSUFFICIENT_QUANTITY");});
test("farm rejects an unapproved caller origin",async()=>{resetStorage();const lot=FarmOperations.listLots().lots[0];const result=await FarmOperations.reserveLot({lotId:lot.id,buyerRef:"REQ-TEST-100",quantityTonnes:1,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne},{requestId:"farm-request-5",callerOrigin:"https://evil.example"});assert.equal(result.code,"CALLER_NOT_ALLOWED");});

test("Farm accepts the supplied Market deployment origin for owner-origin actions",async()=>{
 resetStorage();
 const lot=FarmOperations.listLots().lots[0];
 const result=await FarmOperations.reserveLot({lotId:lot.id,buyerRef:"REQ-PREVIEW-100",quantityTonnes:1,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne} ,{requestId:"preview-origin-farm",callerOrigin:MARKET_PREVIEW});
 assert.equal(result.ok,true);
});
test("Farm registers local actions locally and shares only Market-allowlisted bridge actions",()=>{
 const local=[],remote=[];
 registerFarmActions({register:definition=>local.push(definition)});
 registerFarmBridgeActions({register:definition=>remote.push(definition)});
 assert.deepEqual(local.map(x=>x.name),["list_lots","reserve_lot"]);
 assert.ok(local.every(x=>!x.availability||x.availability==="local-only"));
 assert.ok(remote.every(x=>x.availability==="bridge"));
 assert.ok(remote.every(x=>JSON.stringify(x.callerOrigins?.slice().sort())===JSON.stringify([MARKET,MARKET_PREVIEW].sort())));
});

test("farm rejects quantities with more precision than the inventory ledger supports",async()=>{resetStorage();const lot=FarmOperations.listLots().lots[0];const result=await FarmOperations.reserveLot({lotId:lot.id,buyerRef:"REQ-TEST-110",quantityTonnes:0.333333,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne},{requestId:"farm-precision",callerOrigin:MARKET});assert.equal(result.code,"INVALID_QUANTITY");});

test("farm fails closed when the browser has no cross-context lock support",async()=>{
 resetStorage();
 const lot=FarmOperations.listLots().lots[0];
 Object.defineProperty(globalThis,"navigator",{configurable:true,writable:true,value:{}});
 const result=await FarmOperations.reserveLot({lotId:lot.id,buyerRef:"REQ-TEST-120",quantityTonnes:1,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne},{requestId:"farm-no-lock",callerOrigin:MARKET});
 assert.equal(result.code,"LOCKING_UNAVAILABLE");
 assert.equal(FarmOperations.listLots().version,0);
 assert.equal(FarmOperations.listLots().lots[0].quantityTonnes,2.5);
});
test("farm serializes two reservations that race on the same inventory version",async()=>{
 resetStorage();
 const lot=FarmOperations.listLots().lots[0];
 const base={lotId:lot.id,quantityTonnes:1,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne};
 const results=await Promise.all([
  FarmOperations.reserveLot({...base,buyerRef:"REQ-TEST-121"},{requestId:"farm-race-a",callerOrigin:MARKET}),
  FarmOperations.reserveLot({...base,buyerRef:"REQ-TEST-122"},{requestId:"farm-race-b",callerOrigin:MARKET})
 ]);
 assert.equal(results.filter(x=>x.ok).length,1);
 assert.equal(results.filter(x=>x.code==="STALE_INVENTORY").length,1);
 assert.equal(FarmOperations.listLots().version,1);
 assert.equal(FarmOperations.listLots().lots[0].quantityTonnes,1.5);
});

test("farm refuses an unsafe produce cost before changing stock",async()=>{
 resetStorage();
 const lot=FarmOperations.listLots().lots[0];
 const state=JSON.parse(localStorage.getItem("haysel.farm.action-state.v1")||"null");
 const seed=state||{version:0,lots:[lot],receipts:[],idempotency:{}};
 seed.lots[0].pricePerTonne=Number.MAX_SAFE_INTEGER;
 localStorage.setItem("haysel.farm.action-state.v1",JSON.stringify(seed));
 const current=FarmOperations.listLots().lots[0];
 const result=await FarmOperations.reserveLot({lotId:current.id,buyerRef:"REQ-TEST-130",quantityTonnes:2,expectedVersion:0,expectedPricePerTonne:current.pricePerTonne},{requestId:"farm-unsafe-price",callerOrigin:MARKET});
 assert.equal(result.code,"PRICE_OUT_OF_RANGE");
 assert.equal(FarmOperations.listLots().version,0);
});

test("farm accepts only generated REQ references, never buyer names or contact details",async()=>{
 resetStorage();
 const lot=FarmOperations.listLots().lots[0];
 const invalid=await FarmOperations.reserveLot({lotId:lot.id,buyerRef:"Buyer One",quantityTonnes:1,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne},{requestId:"farm-personal-reference",callerOrigin:MARKET});
 assert.equal(invalid.code,"INVALID_BUYER_REFERENCE");
 assert.equal(FarmOperations.listLots().version,0);
 const valid=await FarmOperations.reserveLot({lotId:lot.id,buyerRef:"REQ-SAFE-001",quantityTonnes:1,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne},{requestId:"farm-safe-reference",callerOrigin:MARKET});
 assert.equal(valid.ok,true);
});

test("farm rejects prototype-sensitive idempotency request IDs",async()=>{
 resetStorage();
 const lot=FarmOperations.listLots().lots[0];
 const result=await FarmOperations.reserveLot({lotId:lot.id,buyerRef:"REQ-SAFE-001",quantityTonnes:1,expectedVersion:0,expectedPricePerTonne:lot.pricePerTonne},{requestId:"constructor",callerOrigin:MARKET});
 assert.equal(result.code,"REQUEST_ID_REQUIRED");
 assert.equal(FarmOperations.listLots().version,0);
});

test("farm bridge actions fail closed when caller origin is missing or denied",()=>{
 const definitions=[];
 registerFarmBridgeActions({register:definition=>definitions.push(definition)});
 const list=definitions.find(definition=>definition.name==="list_lots");
 const reserve=definitions.find(definition=>definition.name==="reserve_lot");
 assert.equal(list.execute({}).code,"CALLER_NOT_ALLOWED");
 assert.equal(reserve.execute({},{requestId:"farm-bridge-missing-origin"}).code,"CALLER_NOT_ALLOWED");
 assert.equal(list.execute({},{callerOrigin:"https://evil.example"}).code,"CALLER_NOT_ALLOWED");
});
