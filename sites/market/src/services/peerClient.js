import axios from "axios";

const FARM_DEFAULT="https://haysel-farm.pages.dev";
const HAUL_DEFAULT="https://haysel-haul.pages.dev";
const FARM_BASE=(import.meta.env?.VITE_FARM_ORIGIN||FARM_DEFAULT).replace(/\/$/,"");
const HAUL_BASE=(import.meta.env?.VITE_HAUL_ORIGIN||HAUL_DEFAULT).replace(/\/$/,"");
const ALLOWED_PEER_ORIGINS=new Set([new URL(FARM_DEFAULT).origin,new URL(HAUL_DEFAULT).origin]);
const LOCAL_HOSTS=new Set(["localhost","127.0.0.1","[::1]"]);
const http=axios.create({
  timeout:12000,
  withCredentials:false,
  maxContentLength:256*1024,
  maxBodyLength:256*1024,
  headers:{Accept:"application/json"}
});

function checkedBase(raw){
  const url=new URL(raw);
  if(url.username||url.password)throw new Error("Credentials are not permitted in peer URLs.");
  const isLocal=LOCAL_HOSTS.has(url.hostname);
  if(isLocal){
    if(url.protocol!=="http:"&&url.protocol!=="https:")throw new Error("Local peer URLs must use HTTP or HTTPS.");
    if(import.meta.env?.DEV!==true)throw new Error("Local peer URLs are permitted only in a development build.");
  }else{
    if(url.protocol!=="https:")throw new Error("Peer URLs must use HTTPS.");
    if(!ALLOWED_PEER_ORIGINS.has(url.origin))throw new Error("This peer origin is not in Haysel Market's fixed peer allowlist.");
  }
  return url.href.replace(/\/$/,"");
}
function validDate(value){
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const d=new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
function requireText(value,field){
  if(typeof value!=="string"||!value.trim()||value.length>120)throw new Error(`Peer catalogue contains an invalid ${field}.`);
}
function validateLots(lots){
  if(!Array.isArray(lots)||lots.length>500)throw new Error("Farm catalogue must contain a bounded lot array.");
  for(const lot of lots){
    requireText(lot.id,"lot ID");requireText(lot.crop,"crop");requireText(lot.grade,"grade");requireText(lot.location,"lot origin");
    if(!Number.isFinite(lot.quantityTonnes)||lot.quantityTonnes<0||lot.quantityTonnes>100000)throw new Error("Farm catalogue contains an invalid lot quantity.");
    if(!Number.isSafeInteger(lot.pricePerTonne)||lot.pricePerTonne<=0)throw new Error("Farm catalogue contains an invalid unit price.");
    if(!validDate(lot.harvestDate))throw new Error("Farm catalogue contains an invalid harvest date.");
    if(!["available","reserved","unavailable"].includes(lot.status))throw new Error("Farm catalogue contains an unrecognized lot status.");
  }
  return lots;
}
function validateTrucks(trucks){
  if(!Array.isArray(trucks)||trucks.length>500)throw new Error("Haul catalogue must contain a bounded truck array.");
  for(const truck of trucks){
    requireText(truck.id,"truck ID");requireText(truck.origin,"truck origin");requireText(truck.destination,"truck destination");
    if(!Number.isFinite(truck.capacityTonnes)||truck.capacityTonnes<0||truck.capacityTonnes>100000)throw new Error("Haul catalogue contains an invalid capacity.");
    if(!Number.isSafeInteger(truck.pricePerTrip)||truck.pricePerTrip<=0)throw new Error("Haul catalogue contains an invalid trip price.");
    if(!validDate(truck.availableDate))throw new Error("Haul catalogue contains an invalid availability date.");
    if(!["available","reserved","unavailable"].includes(truck.status))throw new Error("Haul catalogue contains an unrecognized truck status.");
  }
  return trucks;
}
function compareOffers({lots,trucks,publisherFarm="Haysel Farm",publisherHaul="Haysel Haul",crop,quantity,destination,deadline,sourceMode}){
  validateLots(lots);validateTrucks(trucks);
  if(typeof crop!=="string"||!crop.trim()||!Number.isFinite(quantity)||quantity<0.1||quantity>100||Math.abs(quantity*1000-Math.round(quantity*1000))>1e-7||typeof destination!=="string"||!destination.trim()||!validDate(deadline)){
    throw new Error("The buyer request is incomplete or invalid.");
  }
  const matchingLots=lots.filter(lot=>lot.status==="available"&&lot.crop.toLowerCase()===crop.toLowerCase()&&lot.quantityTonnes>=quantity&&lot.harvestDate<=deadline);
  const offers=[];
  for(const lot of matchingLots){
    const matchingTrucks=trucks.filter(truck=>truck.status==="available"&&truck.capacityTonnes>=quantity&&truck.origin.toLowerCase()===lot.location.toLowerCase()&&truck.destination.toLowerCase()===destination.toLowerCase()&&truck.availableDate<=deadline);
    for(const truck of matchingTrucks){
      const produceCost=Math.round(quantity*lot.pricePerTonne);
      if(!Number.isSafeInteger(produceCost))throw new Error("Peer offer produce cost exceeds the safe UGX integer range.");
      const transportCost=truck.pricePerTrip;
      const total=produceCost+transportCost;
      if(!Number.isSafeInteger(total))throw new Error("Peer offer total exceeds the safe UGX integer range.");
      offers.push({
        lot:{...lot},truck:{...truck},quantityTonnes:quantity,produceCost,transportCost,total,
        deadline,destination,sourceMode,
        why:`The lot covers the requested ${quantity} tonnes and the carrier publishes capacity on the ${lot.location}–${destination} route before the requested date.`
      });
    }
  }
  return {farm:{name:publisherFarm},haul:{name:publisherHaul},sourceMode,offers:offers.sort((a,b)=>a.total-b.total)};
}
async function readJson(url,signal){
  const response=await http.get(url,{signal});
  if(!response.data||typeof response.data!=="object"||Array.isArray(response.data))throw new Error("Peer returned an invalid JSON object.");
  return response.data;
}
export function isPeerUnavailableError(error,{timedOut=false}={}){
  if(timedOut)return true;
  const status=error?.response?.status;
  if([404,408,500,502,503,504].includes(status))return true;
  if(error?.response)return false;
  return ["ERR_NETWORK","ECONNABORTED","ETIMEDOUT"].includes(error?.code);
}

export async function loadPeerOffers({crop,quantity,destination,deadline}){
  const farm=checkedBase(FARM_BASE),haul=checkedBase(HAUL_BASE);
  const controller=new AbortController();
  let timedOut=false;
  const timeout=setTimeout(()=>{timedOut=true;controller.abort();},12000);
  try{
    let farmData,haulData;
    try{
      [farmData,haulData]=await Promise.all([
        readJson(`${farm}/peer-data/lots.json`,controller.signal),
        readJson(`${haul}/peer-data/trucks.json`,controller.signal)
      ]);
    }catch(error){
      error.demoFallbackAllowed=isPeerUnavailableError(error,{timedOut});
      throw error;
    }
    return compareOffers({
      lots:farmData.lots,trucks:haulData.trucks,
      publisherFarm:farmData.publisher||"Haysel Farm",publisherHaul:haulData.publisher||"Haysel Haul",
      crop,quantity,destination,deadline,sourceMode:"published_peer_snapshots"
    });
  }finally{clearTimeout(timeout);}
}
export async function loadDemoSnapshot({crop,quantity,destination,deadline}){
  const response=await http.get("/demo/market-fixtures.json",{headers:{Accept:"application/json"}});
  const data=response.data;
  if(!data||!Array.isArray(data.lots)||!Array.isArray(data.trucks))throw new Error("The local guided-demo catalogue has an invalid format.");
  return compareOffers({
    lots:data.lots,trucks:data.trucks,
    publisherFarm:"Haysel Farm · local snapshot",publisherHaul:"Haysel Haul · local snapshot",
    crop,quantity,destination,deadline,sourceMode:"local_demo_snapshot"
  });
}
export {compareOffers};
