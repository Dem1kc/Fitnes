const DB_NAME='fitness-coach-db'; const DB_VERSION=3;
const STORES=['exercises','programs','workouts','sets','profile','settings','waterLogs','sleepLogs','mealLogs','performanceLogs'];
let dbPromise;
export function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;for(const name of STORES){if(!d.objectStoreNames.contains(name)){const s=d.createObjectStore(name,{keyPath:'id'});if(name==='exercises'){s.createIndex('category','category');s.createIndex('name','name')}if(name==='workouts')s.createIndex('date','date')}}};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});return dbPromise}
export async function all(store){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction(store).objectStore(store).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function get(store,id){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction(store).objectStore(store).get(id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function put(store,value){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).put(value);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
export async function remove(store,id){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
export async function seed(exercises,programs){
  const existingExercises=await all('exercises');
  const exerciseIds=new Set(existingExercises.map(x=>x.id));
  for(const item of exercises){if(!exerciseIds.has(item.id))await put('exercises',item)}
  const existingPrograms=await all('programs');
  const programIds=new Set(existingPrograms.map(x=>x.id));
  for(const item of programs){if(!programIds.has(item.id))await put('programs',{...item,isCustom:false})}
}
export async function exportAll(){const result={schemaVersion:DB_VERSION,exportedAt:new Date().toISOString(),data:{}};for(const s of STORES)result.data[s]=await all(s);return result}
export async function importAll(payload){if(!payload?.data||!payload.schemaVersion)throw new Error('Некорректная резервная копия');const d=await db();const names=STORES.filter(s=>Array.isArray(payload.data[s]));if(!names.length)throw new Error('В копии нет поддерживаемых данных');await new Promise((resolve,reject)=>{const tx=d.transaction(names,'readwrite');for(const s of names){const store=tx.objectStore(s);store.clear();payload.data[s].forEach(v=>store.put(v))}tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});}
