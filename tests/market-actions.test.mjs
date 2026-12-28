import test from "node:test";
import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {MarketOperations} from "../sites/market/public/site-actions.js";
import {resetStorage} from "./helpers/storage.mjs";
globalThis.crypto??=webcrypto;
const requestArgs={crop:"maize",quantity:2,destination:"Kampala",deadline:"2027-01-15"};
test("market request validates input, increments version and deduplicates by request ID",()=>{
 resetStorage();const invalid=MarketOperations.createRequest({...requestArgs,crop:"corn"},{requestId:"market-create-invalid"});assert.equal(invalid.code,"UNSUPPORTED_CROP");
 const first=MarketOperations.createRequest(requestArgs,{requestId:"market-create-1"}),replay=MarketOperations.createRequest(requestArgs,{requestId:"market-create-1"});
 assert.equal(first.ok,true);assert.equal(first.version,1);assert.deepEqual(replay,first);assert.equal(MarketOperations.getState().request.requestRef,first.request.requestRef);
 const mismatch=MarketOperations.createRequest({...requestArgs,quantity:3},{requestId:"market-create-1"});assert.equal(mismatch.code,"REQUEST_ID_REUSE_MISMATCH");assert.equal(MarketOperations.getState().version,1);
 const invalidDate=MarketOperations.createRequest({...requestArgs,deadline:"2027-02-31"},{requestId:"market-create-date"});assert.equal(invalidDate.code,"INVALID_DEADLINE");
});
test("market deal record requires both owner-origin receipts",()=>{
 resetStorage();const request=MarketOperations.createRequest(requestArgs,{requestId:"market-create-2"});
 const args={requestRef:request.request.requestRef,expectedVersion:request.version,lotId:"LOT-MAS-001",truckId:"TRK-MAS-010",quantityTonnes:2,pricePerTonne:1200000,transportCost:900000,total:3300000};
 const result=MarketOperations.confirmDeal(args,{requestId:"market-confirm-1"});assert.equal(result.code,"MISSING_PEER_RECEIPTS");
});
test("market confirmation validates arithmetic and stores a receipt-backed record idempotently",()=>{
 resetStorage();const request=MarketOperations.createRequest(requestArgs,{requestId:"market-create-3"});
 const args={requestRef:request.request.requestRef,expectedVersion:request.version,lotId:"LOT-MAS-001",truckId:"TRK-MAS-010",farmReceiptId:"FARM-00000000-0000-4000-8000-000000000000",haulReceiptId:"HAUL-00000000-0000-4000-8000-000000000000",quantityTonnes:2,pricePerTonne:1200000,transportCost:900000,total:3300000};
 const badTotal=MarketOperations.confirmDeal({...args,total:1},{requestId:"market-confirm-bad"});assert.equal(badTotal.code,"TOTAL_MISMATCH");
 const first=MarketOperations.confirmDeal(args,{requestId:"market-confirm-2"}),replay=MarketOperations.confirmDeal(args,{requestId:"market-confirm-2"});
 assert.equal(first.ok,true);assert.equal(first.deal.status,"peer_receipts_reported");assert.deepEqual(replay,first);
});

test("market rejects non-integer UGX unit prices and unsafe totals",()=>{resetStorage();const request=MarketOperations.createRequest(requestArgs,{requestId:"market-create-price"});const base={requestRef:request.request.requestRef,expectedVersion:request.version,lotId:"LOT-MAS-001",truckId:"TRK-MAS-010",farmReceiptId:"FARM-00000000-0000-4000-8000-000000000000",haulReceiptId:"HAUL-00000000-0000-4000-8000-000000000000",quantityTonnes:2,pricePerTonne:1200000.5,transportCost:900000,total:3300001};const result=MarketOperations.confirmDeal(base,{requestId:"market-price-decimal"});assert.equal(result.code,"INVALID_PRICING");});

test("market request rejects tonnage outside the supported 0.001 tonne precision",()=>{
 resetStorage();
 const result=MarketOperations.createRequest({...requestArgs,quantity:0.333333},{requestId:"market-create-precision"});
 assert.equal(result.code,"INVALID_QUANTITY");
});

test("market rejects produce-cost overflow even when line-item inputs are integers",()=>{
 resetStorage();
 const request=MarketOperations.createRequest(requestArgs,{requestId:"market-create-overflow"});
 const args={requestRef:request.request.requestRef,expectedVersion:request.version,lotId:"LOT-MAS-001",truckId:"TRK-MAS-010",farmReceiptId:"FARM-00000000-0000-4000-8000-000000000000",haulReceiptId:"HAUL-00000000-0000-4000-8000-000000000000",quantityTonnes:2,pricePerTonne:Number.MAX_SAFE_INTEGER,transportCost:0,total:Number.MAX_SAFE_INTEGER};
 const result=MarketOperations.confirmDeal(args,{requestId:"market-overflow"});
 assert.equal(result.code,"INVALID_PRICING");
});

test("market rejects prototype-sensitive idempotency request IDs",()=>{
 resetStorage();
 const result=MarketOperations.createRequest(requestArgs,{requestId:"constructor"});
 assert.equal(result.code,"REQUEST_ID_REQUIRED");
 assert.equal(MarketOperations.getState().version,0);
});
