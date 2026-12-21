const FARM_BASE=(import.meta.env.VITE_FARM_ORIGIN||"https://haysel-farm.pages.dev").replace(/\/$/,"");
const HAUL_BASE=(import.meta.env.VITE_HAUL_ORIGIN||"https://haysel-haul.pages.dev").replace(/\/$/,"");
async function readJson(url,signal){const response=await fetch(url,{method:"GET",mode:"cors",credentials:"omit",headers:{Accept:"application/json"},signal});if(!response.ok)throw new Error(`Peer returned HTTP ${response.status}`);const data=await response.json();if(!data||typeof data!=="object")throw new Error("Peer returned invalid data.");return data;}
function checkedBase(raw){const url=new URL(raw);if(url.protocol!=="https:"&&url.hostname!=="localhost"&&url.hostname!=="127.0.0.1")throw new Error("Peer URL must use HTTPS.");if(url.username||url.password)throw new Error("Credentials are not permitted in peer URLs.");return url.href.replace(/\/$/,"");}
function compareOffers({lots,trucks,publisherFarm,publisherHaul,crop,quantity,destination,deadline,sourceMode}) {
 const matches=lots.filter(x=>x.status==="available"&&x.crop.toLowerCase()===crop.toLowerCase()&&x.quantityTonnes>=quantity&&x.harvestDate<=deadline);
 const candidates=[];
 for(const lot of matches){
  const compatible=trucks.filter(t=>t.status==="available"&&t.capacityTonnes>=quantity&&t.origin.toLowerCase()===lot.location.toLowerCase()&&t.destination.toLowerCase()===destination.toLowerCase()&&t.availableDate<=deadline);
  for(const truck of compatible){
   const produceCost=lot.pricePerTonne*quantity;
   candidates.push({lot,truck,quantityTonnes:quantity,produceCost,transportCost:truck.pricePerTrip,total:produceCost+truck.pricePerTrip,deadline,destination,sourceMode,why:`The lot covers the requested ${quantity} tonnes and the carrier publishes capacity on the ${lot.location}–${destination} route before the requested date.`});
  }
 }
 return {farm:{name:publisherFarm||"Haysel Farm"},haul:{name:publisherHaul||"Haysel Haul"},sourceMode,offers:candidates.sort((a,b)=>a.total-b.total)};
}
export async function loadPeerOffers({crop,quantity,destination,deadline}) {
 const farm=checkedBase(FARM_BASE),haul=checkedBase(HAUL_BASE);
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const[farmData,haulData]=await Promise.all([readJson(`${farm}/peer-data/lots.json`,controller.signal),readJson(`${haul}/peer-data/trucks.json`,controller.signal)]);
  if(!Array.isArray(farmData.lots)||!Array.isArray(haulData.trucks))throw new Error("A peer's published catalogue has an unexpected shape.");
  return compareOffers({lots:farmData.lots,trucks:haulData.trucks,publisherFarm:farmData.publisher,publisherHaul:haulData.publisher,crop,quantity,destination,deadline,sourceMode:"live_peer_catalogues"});
 }finally{clearTimeout(timeout);}
}
export async function loadDemoSnapshot({crop,quantity,destination,deadline}) {
 const response=await fetch("/demo/market-fixtures.json",{method:"GET",cache:"no-store",headers:{Accept:"application/json"}});
 if(!response.ok)throw new Error("The local guided-demo catalogue is not available.");
 const data=await response.json();
 if(!Array.isArray(data.lots)||!Array.isArray(data.trucks))throw new Error("The local guided-demo catalogue has an invalid format.");
 return compareOffers({lots:data.lots,trucks:data.trucks,publisherFarm:"Haysel Farm · local snapshot",publisherHaul:"Haysel Haul · local snapshot",crop,quantity,destination,deadline,sourceMode:"local_demo_snapshot"});
}
