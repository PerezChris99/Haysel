const MARKET_ORIGINS=["https://haysel.pages.dev","https://perez.haysel.pages.dev"];
const STORAGE_KEY="haysel.haul.action-state.v1";
const DEMO_TRUCKS=[
{id:"TRK-MAS-010",capacityTonnes:3,origin:"Masindi",destination:"Kampala",pricePerTrip:900000,availableDate:"2027-01-10",status:"available"},
{id:"TRK-KYA-014",capacityTonnes:5,origin:"Kiryandongo",destination:"Kampala",pricePerTrip:1300000,availableDate:"2027-01-11",status:"available"}
];
const copy=value=>JSON.parse(JSON.stringify(value));
const makeId=prefix=>`${prefix}-${globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
const isRecord=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
function readStore(){try{const parsed=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");if(parsed&&Array.isArray(parsed.trucks)&&Array.isArray(parsed.receipts)&&Number.isInteger(parsed.version)&&isRecord(parsed.idempotency))return parsed;}catch{}return{version:0,trucks:copy(DEMO_TRUCKS),receipts:[],idempotency:{}};}
function saveStore(s){localStorage.setItem(STORAGE_KEY,JSON.stringify(s));}
const RESERVED_REQUEST_IDS=new Set(["__proto__","prototype","constructor"]);
const validRequestId=id=>typeof id==="string"&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(id)&&!RESERVED_REQUEST_IDS.has(id);
const isRecord=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
function argsKey(args){return JSON.stringify(Object.fromEntries(Object.keys(args).sort().map(k=>[k,args[k]])));}
async function withLock(fn){
 const locks=globalThis.navigator?.locks;
 if(typeof locks?.request!=="function"){
  return{ok:false,code:"LOCKING_UNAVAILABLE",reason:"This browser does not support the Web Locks API required to safely serialize sample reservations. No reservation was made."};
 }
 return locks.request("haysel-haul-fleet-v1",{mode:"exclusive"},fn);
}
export const HaulOperations={
 quoteTruck({origin="",destination="",minCapacity=0,availableBy=""}={}){const s=readStore();const trucks=s.trucks.filter(t=>t.status==="available"&&(!origin||t.origin.toLowerCase()===origin.toLowerCase())&&(!destination||t.destination.toLowerCase()===destination.toLowerCase())&&t.capacityTonnes>=minCapacity&&(!availableBy||t.availableDate<=availableBy));return{ok:true,publisher:"Haysel Haul",catalogueKind:"browser-local-demo",version:s.version,quotes:copy(trucks)};},
 async reserveTruck(args,{requestId,callerOrigin}={}){
  if(callerOrigin&&!MARKET_ORIGINS.includes(callerOrigin))return{ok:false,code:"CALLER_NOT_ALLOWED",reason:"This haulage action is not available to the calling origin."};
  if(!validRequestId(requestId))return{ok:false,code:"REQUEST_ID_REQUIRED",reason:"A stable action request ID is required."};
  if(typeof args.truckId!=="string"||typeof args.buyerRef!=="string"||!Number.isInteger(args.expectedVersion)||!Number.isFinite(args.expectedPricePerTrip)||args.expectedPricePerTrip<=0||!Number.isFinite(args.quantityTonnes))return{ok:false,code:"INVALID_INPUT",reason:"The reservation input is incomplete."};
  if(args.quantityTonnes<0.1||args.quantityTonnes>100||Math.abs(args.quantityTonnes*1000-Math.round(args.quantityTonnes*1000))>1e-7)return{ok:false,code:"INVALID_QUANTITY",reason:"The shipment quantity must be between 0.1 and 100 tonnes in increments of 0.001 tonne."};
  if(!/^REQ-[A-Za-z0-9-]{3,76}$/.test(args.buyerRef))return{ok:false,code:"INVALID_BUYER_REFERENCE",reason:"Use a generated REQ- reference with only ASCII letters, digits and hyphens. Do not send names or contact details."};
  return withLock(async()=>{
   const s=readStore(),fingerprint=argsKey(args),previous=Object.hasOwn(s.idempotency,requestId)?s.idempotency[requestId]:undefined;
   if(previous){if(previous.fingerprint!==fingerprint)return{ok:false,code:"REQUEST_ID_REUSE_MISMATCH",reason:"This request ID was already used with different truck details."};return copy(previous.result);}
   if(args.expectedVersion!==s.version)return{ok:false,code:"STALE_FLEET",reason:"The fleet catalogue changed after it was read. Read the current quote before proposing another reservation.",version:s.version};
   const truck=s.trucks.find(t=>t.id===args.truckId);
   if(!truck)return{ok:false,code:"TRUCK_NOT_FOUND",reason:"That truck does not exist in the fleet catalogue."};
   if(truck.status!=="available")return{ok:false,code:"TRUCK_UNAVAILABLE",reason:"That truck is no longer available."};
   if(!Number.isSafeInteger(truck.pricePerTrip)||truck.pricePerTrip<=0)return{ok:false,code:"INVALID_PRICE",reason:"The stored trip quote is not a safe positive UGX integer."};
   if(truck.pricePerTrip!==args.expectedPricePerTrip)return{ok:false,code:"PRICE_CHANGED",reason:"The trip quote changed. Read the current fleet and ask the visitor to review the updated total."};
   if(args.quantityTonnes>truck.capacityTonnes+1e-9)return{ok:false,code:"LOAD_EXCEEDS_CAPACITY",reason:`This truck is limited to ${truck.capacityTonnes} tonnes.`};
   truck.status="reserved";truck.reservedFor=args.buyerRef;s.version+=1;
   const reservation={receiptId:makeId("HAUL"),truckId:truck.id,buyerRef:args.buyerRef,quantityTonnes:args.quantityTonnes,capacityTonnes:truck.capacityTonnes,pricePerTrip:truck.pricePerTrip,origin:truck.origin,destination:truck.destination,status:"reserved_on_this_browser_origin",reservedAt:new Date().toISOString()};
   const result={ok:true,reservation,version:s.version,scope:"browser-local-demo"};
   s.receipts.unshift(reservation);s.idempotency[requestId]={fingerprint,result};saveStore(s);return copy(result);
  });
 }
};
function registerActionDefinitions(actions,bridge){
 const bridgeCallerAllowed=context=>typeof context?.callerOrigin==="string"&&MARKET_ORIGINS.includes(context.callerOrigin);
 const deniedBridgeCaller=()=>({ok:false,code:"CALLER_NOT_ALLOWED",reason:"The bridge did not receive an approved caller origin. No action was performed."});
 actions.register({name:"quote_truck",description:"Read available trucks for an exact origin, destination, requested capacity and latest delivery date. Returns trip prices, capacities, dates and fleet version. Call before discussing a quote and again before reservation. This is browser-local demonstration fleet data, not a live dispatch system.",effect:"read",...(bridge?{availability:"bridge",callerOrigins:MARKET_ORIGINS}:{}),inputSchema:{type:"object",additionalProperties:false,properties:{origin:{type:"string",maxLength:80},destination:{type:"string",maxLength:80},minCapacity:{type:"number",minimum:0,maximum:1000},availableBy:{type:"string",format:"date"}}},execute:(args,context)=>bridge&&!bridgeCallerAllowed(context)?deniedBridgeCaller():HaulOperations.quoteTruck(args)});
 actions.register({name:"reserve_truck",description:"Reserve a selected available truck for the exact requested shipment quantity after the visitor has reviewed and confirmed its ID, route, capacity and trip price. Read quote_truck in the same turn first and pass its latest version and quote. The owner-origin runtime shows its confirmation dialog. Returns a haul receipt with the exact load quantity. Unknown outcomes must not be retried automatically. This is browser-local demo state only.",effect:"irreversible",...(bridge?{availability:"bridge",callerOrigins:MARKET_ORIGINS}:{}),inputSchema:{type:"object",additionalProperties:false,required:["truckId","buyerRef","quantityTonnes","expectedVersion","expectedPricePerTrip"],properties:{truckId:{type:"string",minLength:1,maxLength:60},buyerRef:{type:"string",minLength:3,maxLength:80},quantityTonnes:{type:"number",minimum:0.1,maximum:100,description:"Tonnes in increments of 0.001."},expectedVersion:{type:"integer",minimum:0},expectedPricePerTrip:{type:"integer",minimum:1}}},execute:(args,context)=>bridge&&!bridgeCallerAllowed(context)?deniedBridgeCaller():HaulOperations.reserveTruck(args,context)});
}

export function registerActions(actions){registerActionDefinitions(actions,false);}
export function registerBridgeActions(actions){registerActionDefinitions(actions,true);}
