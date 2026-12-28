const MARKET_ORIGINS=["https://haysel.pages.dev","https://perez.haysel.pages.dev"];
const STORAGE_KEY="haysel.farm.action-state.v1";
const DEMO_LOTS=[
{id:"LOT-MAS-001",crop:"maize",quantityTonnes:2.5,grade:"A",unit:"tonnes",pricePerTonne:1200000,location:"Masindi",harvestDate:"2027-01-09",status:"available"},
{id:"LOT-KYA-002",crop:"maize",quantityTonnes:4,grade:"B",unit:"tonnes",pricePerTonne:1100000,location:"Kiryandongo",harvestDate:"2027-01-10",status:"available"},
{id:"LOT-MAS-003",crop:"beans",quantityTonnes:1.8,grade:"A",unit:"tonnes",pricePerTonne:2400000,location:"Masindi",harvestDate:"2027-01-12",status:"available"}
];
const copy=value=>JSON.parse(JSON.stringify(value));
const makeId=prefix=>`${prefix}-${globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
const isRecord=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
function readStore(){try{const parsed=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");if(parsed&&Array.isArray(parsed.lots)&&Array.isArray(parsed.receipts)&&Number.isInteger(parsed.version)&&isRecord(parsed.idempotency))return parsed;}catch{}return{version:0,lots:copy(DEMO_LOTS),receipts:[],idempotency:{}};}
function saveStore(state){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
const RESERVED_REQUEST_IDS=new Set(["__proto__","prototype","constructor"]);
const validRequestId=id=>typeof id==="string"&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(id)&&!RESERVED_REQUEST_IDS.has(id);
const isRecord=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
function argsKey(args){return JSON.stringify(Object.fromEntries(Object.keys(args).sort().map(k=>[k,args[k]])));}
async function withLock(fn){
 const locks=globalThis.navigator?.locks;
 if(typeof locks?.request!=="function"){
  return{ok:false,code:"LOCKING_UNAVAILABLE",reason:"This browser does not support the Web Locks API required to safely serialize sample reservations. No reservation was made."};
 }
 return locks.request("haysel-farm-inventory-v1",{mode:"exclusive"},fn);
}
export const FarmOperations={
 listLots({crop="",minQuantity=0}={}){const s=readStore();const lots=s.lots.filter(l=>l.status==="available"&&(!crop||l.crop===crop.toLowerCase())&&l.quantityTonnes>=minQuantity);return{ok:true,publisher:"Haysel Farm",catalogueKind:"browser-local-demo",version:s.version,lots:copy(lots)};},
 async reserveLot(args,{requestId,callerOrigin}={}){
  if(callerOrigin&&!MARKET_ORIGINS.includes(callerOrigin))return{ok:false,code:"CALLER_NOT_ALLOWED",reason:"This farm action is not available to the calling origin."};
  if(!validRequestId(requestId))return{ok:false,code:"REQUEST_ID_REQUIRED",reason:"A stable action request ID is required."};
  if(typeof args.lotId!=="string"||typeof args.buyerRef!=="string"||!Number.isInteger(args.expectedVersion)||!Number.isFinite(args.expectedPricePerTonne)||args.expectedPricePerTonne<=0||!Number.isFinite(args.quantityTonnes))return{ok:false,code:"INVALID_INPUT",reason:"The reservation input is incomplete."};
  if(args.quantityTonnes<0.1||args.quantityTonnes>100||Math.abs(args.quantityTonnes*1000-Math.round(args.quantityTonnes*1000))>1e-7)return{ok:false,code:"INVALID_QUANTITY",reason:"The requested lot quantity must be between 0.1 and 100 tonnes in increments of 0.001 tonne."};
  if(!/^REQ-[A-Za-z0-9-]{3,76}$/.test(args.buyerRef))return{ok:false,code:"INVALID_BUYER_REFERENCE",reason:"Use a generated REQ- reference with only ASCII letters, digits and hyphens. Do not send names or contact details."};
  return withLock(async()=>{
   const s=readStore(),fingerprint=argsKey(args),previous=Object.hasOwn(s.idempotency,requestId)?s.idempotency[requestId]:undefined;
   if(previous){if(previous.fingerprint!==fingerprint)return{ok:false,code:"REQUEST_ID_REUSE_MISMATCH",reason:"This request ID was already used with different reservation details."};return copy(previous.result);}
   if(args.expectedVersion!==s.version)return{ok:false,code:"STALE_INVENTORY",reason:"The catalogue changed after it was read. Read the current lot list before proposing another reservation.",version:s.version};
   const lot=s.lots.find(l=>l.id===args.lotId);
   if(!lot)return{ok:false,code:"LOT_NOT_FOUND",reason:"That lot does not exist in the farm catalogue."};
   if(lot.status!=="available")return{ok:false,code:"LOT_UNAVAILABLE",reason:"That lot is no longer available."};
   if(!Number.isSafeInteger(lot.pricePerTonne)||lot.pricePerTonne<=0)return{ok:false,code:"INVALID_PRICE",reason:"The stored lot price is not a safe positive UGX integer."};
   if(lot.pricePerTonne!==args.expectedPricePerTonne)return{ok:false,code:"PRICE_CHANGED",reason:"The lot price changed. Read the current catalogue and ask the visitor to review the updated total."};
   if(args.quantityTonnes>lot.quantityTonnes+1e-9)return{ok:false,code:"INSUFFICIENT_QUANTITY",reason:`Only ${lot.quantityTonnes} tonnes remain in this sample lot.`};
   const reservedQuantity=args.quantityTonnes;
   const totalProduceCost=Math.round(reservedQuantity*lot.pricePerTonne);
   if(!Number.isSafeInteger(totalProduceCost))return{ok:false,code:"PRICE_OUT_OF_RANGE",reason:"The produce cost exceeds the safe UGX integer range; no reservation was made."};
   const remaining=Number(Math.max(0,lot.quantityTonnes-reservedQuantity).toFixed(3));
   lot.quantityTonnes=remaining;
   lot.reservedTonnes=Number(((lot.reservedTonnes||0)+reservedQuantity).toFixed(3));
   if(remaining<=1e-9){lot.quantityTonnes=0;lot.status="reserved";}
   s.version+=1;
   const reservation={receiptId:makeId("FARM"),lotId:lot.id,buyerRef:args.buyerRef,quantityTonnes:reservedQuantity,remainingTonnes:lot.quantityTonnes,grade:lot.grade,pricePerTonne:lot.pricePerTonne,totalProduceCost,status:"reserved_on_this_browser_origin",reservedAt:new Date().toISOString()};
   const result={ok:true,reservation,version:s.version,scope:"browser-local-demo"};
   s.receipts.unshift(reservation);s.idempotency[requestId]={fingerprint,result};saveStore(s);return copy(result);
  });
 }
};
function registerActionDefinitions(actions,bridge){
 const bridgeCallerAllowed=context=>typeof context?.callerOrigin==="string"&&MARKET_ORIGINS.includes(context.callerOrigin);
 const deniedBridgeCaller=()=>({ok:false,code:"CALLER_NOT_ALLOWED",reason:"The bridge did not receive an approved caller origin. No action was performed."});
 actions.register({name:"list_lots",description:"Read Haysel Farm's current available sample lots. Returns crop, remaining quantity, grade, harvest date, origin, price and inventory version. Call before discussing a lot and again before a reservation. This is browser-local demonstration inventory, not a multi-user stock service.",effect:"read",...(bridge?{availability:"bridge",callerOrigins:MARKET_ORIGINS}:{}),inputSchema:{type:"object",additionalProperties:false,properties:{crop:{type:"string",maxLength:40},minQuantity:{type:"number",minimum:0,maximum:1000}}},execute:(args,context)=>bridge&&!bridgeCallerAllowed(context)?deniedBridgeCaller():FarmOperations.listLots(args)});
 actions.register({name:"reserve_lot",description:"Reserve exactly the requested quantity from one available farm lot after the visitor has reviewed and confirmed its ID, quantity and unit price. Read list_lots in the same turn first and pass its latest version and unit price. The owner-origin runtime shows its confirmation dialog. Returns a farm receipt with the exact reserved quantity and remaining lot quantity. Unknown outcomes must not be retried automatically. This is browser-local demo state only.",effect:"irreversible",...(bridge?{availability:"bridge",callerOrigins:MARKET_ORIGINS}:{}),inputSchema:{type:"object",additionalProperties:false,required:["lotId","buyerRef","quantityTonnes","expectedVersion","expectedPricePerTonne"],properties:{lotId:{type:"string",minLength:1,maxLength:60},buyerRef:{type:"string",minLength:3,maxLength:80},quantityTonnes:{type:"number",minimum:0.1,maximum:100,description:"Tonnes in increments of 0.001."},expectedVersion:{type:"integer",minimum:0},expectedPricePerTonne:{type:"integer",minimum:1}}},execute:(args,context)=>bridge&&!bridgeCallerAllowed(context)?deniedBridgeCaller():FarmOperations.reserveLot(args,context)});
}

export function registerActions(actions){registerActionDefinitions(actions,false);}
export function registerBridgeActions(actions){registerActionDefinitions(actions,true);}
