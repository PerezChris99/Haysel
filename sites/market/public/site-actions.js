const STORAGE_KEY="haysel.market.action-state.v1";
const copy=value=>JSON.parse(JSON.stringify(value));
const makeId=prefix=>`${prefix}-${globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
function readStore(){try{const s=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");if(s&&Number.isInteger(s.version)&&isRecord(s.idempotency))return s;}catch{}return{version:0,request:null,deal:null,idempotency:{}};}
function writeStore(s){localStorage.setItem(STORAGE_KEY,JSON.stringify(s));}
const RESERVED_REQUEST_IDS=new Set(["__proto__","prototype","constructor"]);
const validRequestId=id=>typeof id==="string"&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(id)&&!RESERVED_REQUEST_IDS.has(id);
const isRecord=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
function validDate(value){if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const parsed=new Date(`${value}T00:00:00.000Z`);return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;}
function argsKey(args){return JSON.stringify(Object.fromEntries(Object.keys(args).sort().map(k=>[k,args[k]])));}
function refuse(code,reason){return{ok:false,code,reason};}
const createRequest=(args,{requestId}={})=>{
 if(!validRequestId(requestId))return refuse("REQUEST_ID_REQUIRED","A stable action request ID is required.");
 if(!["maize","beans","rice","coffee","sorghum"].includes(args.crop))return refuse("UNSUPPORTED_CROP","Choose a crop supported by this demonstration.");
 if(!Number.isFinite(args.quantity)||args.quantity<0.1||args.quantity>100||Math.abs(args.quantity*1000-Math.round(args.quantity*1000))>1e-7)return refuse("INVALID_QUANTITY","Quantity must be 0.1–100 tonnes in increments of 0.001 tonne.");
 if(typeof args.destination!=="string"||!args.destination.trim()||args.destination.length>80)return refuse("INVALID_DESTINATION","Enter a valid delivery destination.");
 if(!validDate(args.deadline))return refuse("INVALID_DEADLINE","Use a valid calendar delivery date in YYYY-MM-DD format.");
 const s=readStore(),fingerprint=argsKey(args),previous=Object.hasOwn(s.idempotency,requestId)?s.idempotency[requestId]:undefined;
 if(previous){if(previous.fingerprint!==fingerprint)return refuse("REQUEST_ID_REUSE_MISMATCH","This request ID was already used with different request details.");return copy(previous.result);}
 s.version+=1;
 s.request={requestRef:makeId("REQ"),crop:args.crop,quantity:args.quantity,destination:args.destination.trim(),deadline:args.deadline,createdAt:new Date().toISOString(),version:s.version};
 s.deal=null;
 const result={ok:true,request:copy(s.request),version:s.version};
 s.idempotency[requestId]={fingerprint,result};writeStore(s);return copy(result);
};
const confirmDeal=(args,{requestId}={})=>{
 if(!validRequestId(requestId))return refuse("REQUEST_ID_REQUIRED","A stable action request ID is required.");
 const s=readStore(),fingerprint=argsKey(args),old=Object.hasOwn(s.idempotency,requestId)?s.idempotency[requestId]:undefined;
 if(old){if(old.fingerprint!==fingerprint)return refuse("REQUEST_ID_REUSE_MISMATCH","This action request ID has already been used with different deal details.");return copy(old.result);}
 if(!s.request||args.requestRef!==s.request.requestRef||args.expectedVersion!==s.version)return refuse("STALE_REQUEST","The buyer request changed. Read the current market state and confirm the updated deal.");
 if(!/^FARM-[0-9a-f-]{20,}$/i.test(args.farmReceiptId)||!/^HAUL-[0-9a-f-]{20,}$/i.test(args.haulReceiptId))return refuse("MISSING_PEER_RECEIPTS","Both owner-origin Farm and Haul reservation receipts are required.");
 if(typeof args.lotId!=="string"||typeof args.truckId!=="string"||!Number.isFinite(args.quantityTonnes)||!Number.isFinite(args.pricePerTonne)||!Number.isFinite(args.transportCost)||!Number.isFinite(args.total))return refuse("INVALID_DEAL","The deal summary is incomplete.");
 if(Math.abs(args.quantityTonnes-s.request.quantity)>1e-9)return refuse("REQUEST_QUANTITY_MISMATCH","The proposed deal quantity does not match the buyer's request.");
 if(args.quantityTonnes<0.1||args.quantityTonnes>100||Math.abs(args.quantityTonnes*1000-Math.round(args.quantityTonnes*1000))>1e-7||!Number.isSafeInteger(args.pricePerTonne)||args.pricePerTonne<=0||!Number.isSafeInteger(args.transportCost)||args.transportCost<0||!Number.isSafeInteger(args.total)||args.total<=0)return refuse("INVALID_PRICING","The quantity, unit price, transport cost or total is invalid.");
 const produceCost=Math.round(args.quantityTonnes*args.pricePerTonne);
 if(!Number.isSafeInteger(produceCost))return refuse("INVALID_PRICING","The produce cost exceeds the safe UGX integer range.");
 const expectedTotal=produceCost+args.transportCost;
 if(!Number.isSafeInteger(expectedTotal))return refuse("INVALID_PRICING","The combined deal total exceeds the safe UGX integer range.");
 if(args.total!==expectedTotal)return refuse("TOTAL_MISMATCH",`The submitted total does not match the line items. Expected UGX ${expectedTotal.toLocaleString("en-UG")}.`);
 const result={ok:true,deal:{dealRef:makeId("HAY"),requestRef:s.request.requestRef,lotId:args.lotId,truckId:args.truckId,farmReceiptId:args.farmReceiptId,haulReceiptId:args.haulReceiptId,quantityTonnes:args.quantityTonnes,pricePerTonne:args.pricePerTonne,produceCost,transportCost:args.transportCost,total:expectedTotal,destination:s.request.destination,deliveryDeadline:s.request.deadline,status:"peer_receipts_reported",recordedAt:new Date().toISOString()},note:"Market recorded the receipts reported by the two owning sites. This summary is not a distributed atomic transaction."};
 s.version+=1;s.deal=result.deal;s.idempotency[requestId]={fingerprint,result};writeStore(s);return copy(result);
};
export const MarketOperations={getState:()=>{const s=readStore();return{ok:true,version:s.version,request:copy(s.request),deal:copy(s.deal)}},createRequest,confirmDeal};
export function registerActions(actions){
 actions.register({name:"get_market_state",description:"Read the current buyer request, version and any recorded deal summary. Call before creating or confirming a request. Browser-local demonstration state only.",effect:"read",inputSchema:{type:"object",additionalProperties:false,properties:{}},execute:()=>MarketOperations.getState()});
 actions.register({name:"create_request",description:"Store the buyer's crop, quantity, destination and delivery deadline. Call first for each new harvest request. Returns a request reference and new version. This does not contact peers or reserve inventory. The handler deduplicates using the runtime requestId.",effect:"write",inputSchema:{type:"object",additionalProperties:false,required:["crop","quantity","destination","deadline"],properties:{crop:{type:"string",minLength:2,maxLength:40},quantity:{type:"number",minimum:0.1,maximum:100,description:"Tonnes in increments of 0.001."},destination:{type:"string",minLength:2,maxLength:80},deadline:{type:"string",format:"date"}}},execute:(args,context)=>MarketOperations.createRequest(args,context)});
 actions.register({name:"confirm_deal",description:"Record a deal only after the Farm and Haul owner sites each returned successful reservation receipts. Pass the exact peer receipt IDs, requested quantity, farm unit price, carrier trip quote, computed total and current request version. Market independently verifies the quantity and recomputes the total; a mismatch is refused. This action records reported receipts, not a distributed atomic transaction. The browser asks the visitor to confirm this local record.",effect:"irreversible",inputSchema:{type:"object",additionalProperties:false,required:["requestRef","expectedVersion","lotId","truckId","farmReceiptId","haulReceiptId","quantityTonnes","pricePerTonne","transportCost","total"],properties:{requestRef:{type:"string",minLength:10,maxLength:80},expectedVersion:{type:"integer",minimum:1},lotId:{type:"string",minLength:1,maxLength:60},truckId:{type:"string",minLength:1,maxLength:60},farmReceiptId:{type:"string",minLength:10,maxLength:100},haulReceiptId:{type:"string",minLength:10,maxLength:100},quantityTonnes:{type:"number",minimum:0.1,maximum:100,description:"Tonnes in increments of 0.001."},pricePerTonne:{type:"integer",minimum:1},transportCost:{type:"integer",minimum:0},total:{type:"integer",minimum:1}}},execute:(args,context)=>MarketOperations.confirmDeal(args,context)});
}
