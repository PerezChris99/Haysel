const KEY="haysel.market.demo-receipts.v1";
const makeId=()=>globalThis.crypto?.randomUUID?.()||`demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const fingerprint=deal=>JSON.stringify({crop:deal.lot?.crop||"",lotId:deal.lot?.id||"",truckId:deal.truck?.id||"",quantity:deal.quantityTonnes,destination:deal.destination,deadline:deal.deadline,total:deal.total});
export function recordDemoReceipt(deal){
 if(!deal||typeof deal.lot?.id!=="string"||typeof deal.truck?.id!=="string"||!Number.isFinite(deal.total)||deal.total<=0)throw new Error("The demonstration deal is incomplete.");
 let entries=[];
 try{entries=JSON.parse(localStorage.getItem(KEY)||"[]");}catch{entries=[];}
 if(!Array.isArray(entries))entries=[];
 const key=fingerprint(deal);
 const existing=entries.find(x=>x.fingerprint===key);
 if(existing)return existing;
 const receipt={id:makeId(),fingerprint:key,status:"demo_only",createdAt:new Date().toISOString(),crop:deal.lot.crop,lotId:deal.lot.id,truckId:deal.truck.id,quantityTonnes:deal.quantityTonnes,destination:deal.destination,deadline:deal.deadline,total:deal.total,sourceMode:deal.sourceMode||"unknown"};
 entries=[receipt,...entries].slice(0,20);
 localStorage.setItem(KEY,JSON.stringify(entries));
 return receipt;
}
