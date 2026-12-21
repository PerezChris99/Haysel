import test from "node:test";
import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {MarketOperations} from "../sites/market/public/site-actions.js";
import {resetStorage} from "./helpers/storage.mjs";
globalThis.crypto??=webcrypto;
const requestArgs={crop:"maize",quantity:2,destination:"Kampala",deadline:"2027-01-15"};
test("market request validates input, increments version and deduplicates by request ID",()=>{
 resetStorage();
 const invalid=MarketOperations.createRequest({...requestArgs,crop:"corn"},{requestId:"market-create-invalid"});
 assert.equal(invalid.code,"UNSUPPORTED_CROP");
 const first=MarketOperations.createRequest(requestArgs,{requestId:"market-create-1"});
 const replay=MarketOperations.createRequest(requestArgs,{requestId:"market-create-1"});
 assert.equal(first.ok,true);assert.equal(first.version,1);assert.deepEqual(replay,first);
 assert.equal(MarketOperations.getState().request.requestRef,first.request.requestRef);
 const mismatch=MarketOperations.createRequest({...requestArgs,quantity:3},{requestId:"market-create-1"});
 assert.equal(mismatch.code,"REQUEST_ID_REUSE_MISMATCH");
 assert.equal(MarketOperations.getState().version,1);
});
test("market deal record requires both owner-origin receipts",()=>{
 resetStorage();
 const request=MarketOperations.createRequest(requestArgs,{requestId:"market-create-2"});
 const args={requestRef:request.request.requestRef,expectedVersion:request.version,lotId:"LOT-MAS-001",truckId:"TRK-MAS-010",total:3300000};
 const result=MarketOperations.confirmDeal(args,{requestId:"market-confirm-1"});
 assert.equal(result.code,"MISSING_PEER_RECEIPTS");
});
test("market confirmation stores only a receipt-backed record and replays idempotently",()=>{
 resetStorage();
 const request=MarketOperations.createRequest(requestArgs,{requestId:"market-create-3"});
 const args={requestRef:request.request.requestRef,expectedVersion:request.version,lotId:"LOT-MAS-001",truckId:"TRK-MAS-010",farmReceiptId:"FARM-00000000-0000-4000-8000-000000000000",haulReceiptId:"HAUL-00000000-0000-4000-8000-000000000000",total:3300000};
 const first=MarketOperations.confirmDeal(args,{requestId:"market-confirm-2"});
 const replay=MarketOperations.confirmDeal(args,{requestId:"market-confirm-2"});
 assert.equal(first.ok,true);assert.equal(first.deal.status,"peer_receipts_reported");assert.deepEqual(replay,first);
});
