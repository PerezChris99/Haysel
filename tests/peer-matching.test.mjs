import test from "node:test";
import assert from "node:assert/strict";
import {compareOffers,isPeerUnavailableError} from "../sites/market/src/services/peerClient.js";

const lots=[
 {id:"LOT-A",crop:"maize",quantityTonnes:2.5,grade:"A",pricePerTonne:1200000,location:"Masindi",harvestDate:"2027-01-09",status:"available"},
 {id:"LOT-B",crop:"maize",quantityTonnes:4,grade:"B",pricePerTonne:1100000,location:"Kiryandongo",harvestDate:"2027-01-10",status:"available"},
 {id:"LOT-C",crop:"beans",quantityTonnes:2,grade:"A",pricePerTonne:2400000,location:"Masindi",harvestDate:"2027-01-10",status:"available"}
];
const trucks=[
 {id:"TRK-A",capacityTonnes:3,origin:"Masindi",destination:"Kampala",pricePerTrip:900000,availableDate:"2027-01-10",status:"available"},
 {id:"TRK-B",capacityTonnes:5,origin:"Kiryandongo",destination:"Kampala",pricePerTrip:1300000,availableDate:"2027-01-11",status:"available"},
 {id:"TRK-C",capacityTonnes:1,origin:"Masindi",destination:"Kampala",pricePerTrip:400000,availableDate:"2027-01-10",status:"available"},
 {id:"TRK-D",capacityTonnes:6,origin:"Kiryandongo",destination:"Gulu",pricePerTrip:500000,availableDate:"2027-01-10",status:"available"}
];
test("offer comparison uses only compatible route, quantity, date and crop data",()=>{
 const result=compareOffers({lots,trucks,publisherFarm:"Farm",publisherHaul:"Haul",crop:"maize",quantity:2,destination:"Kampala",deadline:"2027-01-15",sourceMode:"unit_test"});
 assert.equal(result.offers.length,2);
 assert.deepEqual(result.offers.map(x=>x.lot.id),["LOT-A","LOT-B"]);
 assert.equal(result.offers[0].total,3300000);
 assert.equal(result.offers[1].total,3500000);
 assert.equal(result.sourceMode,"unit_test");
});
test("offer comparison does not invent an offer when a route or capacity does not match",()=>{
 const result=compareOffers({lots,trucks,crop:"maize",quantity:4,destination:"Gulu",deadline:"2027-01-09",sourceMode:"unit_test"});
 assert.equal(result.offers.length,0);
});
test("offer comparison rejects malformed peer catalogue data",()=>{
 assert.throws(()=>compareOffers({lots:[{id:"LOT-X",crop:"maize",quantityTonnes:"two",grade:"A",pricePerTonne:1200000,location:"Masindi",harvestDate:"2027-01-09",status:"available"}],trucks,crop:"maize",quantity:2,destination:"Kampala",deadline:"2027-01-15"}),/invalid lot quantity/i);
});

test("the guided demo fallback is limited to peer availability failures",()=>{
 assert.equal(isPeerUnavailableError({code:"ERR_NETWORK"}),true);
 assert.equal(isPeerUnavailableError({code:"ECONNABORTED"}),true);
 assert.equal(isPeerUnavailableError({response:{status:404}}),true);
 assert.equal(isPeerUnavailableError({response:{status:503}}),true);
 assert.equal(isPeerUnavailableError({response:{status:429}}),false);
 assert.equal(isPeerUnavailableError({response:{status:403}}),false);
 assert.equal(isPeerUnavailableError({response:{status:400}}),false);
 assert.equal(isPeerUnavailableError(new Error("Peer catalogue contains an invalid lot quantity.")),false);
 assert.equal(isPeerUnavailableError({code:"ERR_CANCELED"}),false);
 assert.equal(isPeerUnavailableError({code:"ERR_CANCELED"},{timedOut:true}),true);
});

test("offer comparison rejects unsupported tonnage precision",()=>{
 assert.throws(()=>compareOffers({lots,trucks,crop:"maize",quantity:0.333333,destination:"Kampala",deadline:"2027-01-15"}),/incomplete or invalid/i);
});
test("offer comparison rejects totals outside the safe UGX integer range",()=>{
 const expensiveLots=[{...lots[0],pricePerTonne:Number.MAX_SAFE_INTEGER}];
 assert.throws(()=>compareOffers({lots:expensiveLots,trucks,crop:"maize",quantity:2,destination:"Kampala",deadline:"2027-01-15"}),/safe UGX integer range/i);
});
