let atlantisSavedRecord;
function fetchAtlantis(path,options){
 if(!path.startsWith('./settlement.json'))return fetch(path,options);
 atlantisSavedRecord??=Promise.all(["e7244ada0e51-part-aa.bin", "e7244ada0e51-part-ab.bin", "e7244ada0e51-part-ac.bin", "e7244ada0e51-part-ad.bin", "e7244ada0e51-part-ae.bin", "e7244ada0e51-part-af.bin", "e7244ada0e51-part-ag.bin", "e7244ada0e51-part-ah.bin"].map(async name=>{
  const response=await fetch('./snapshot/'+name);
  if(!response.ok)throw Error('存檔片段讀取失敗');
  return response.arrayBuffer();
 })).then(parts=>new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).json())
 .catch(error=>{atlantisSavedRecord=null;throw error});
 const saved=atlantisSavedRecord;
 return Promise.resolve({ok:true,json:()=>saved});
}
