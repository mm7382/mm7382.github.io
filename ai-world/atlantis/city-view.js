(()=>{
 const layout=document.querySelector('.layout');
 if(!layout)return;
 const projects={
  waterworks:['公共水道','穩定儲水'],
  granary:['公共糧站','儲備糧食'],
  workshop:['工坊','發展產業'],
  market:['市場與鋪石街','需要工坊'],
  power_grid:['發電站與電網','需要工坊與水道'],
  urban_district:['現代城市街區','需要市場、電網與糧站'],
  pottery_storehouse:['陶甕倉','完工後降低營地庫存的食物腐敗率'],
  chart_house:['海圖室','保存已驗證的航標方位與海圖']
 };
 const section=document.createElement('section');
 section.className='city-projects territory-panel';
 const title=document.createElement('h2');
 title.textContent='港城建設進度';
 const note=document.createElement('p');
 const list=document.createElement('ul');
 section.append(title,note,list);
 layout.after(section);

 function render(record){
  const state=record?.frames?.at(-1)?.snapshot??record?.initial;
  if(!state)return;
  const active=!!state.civilization;
  note.textContent=active
   ? '依居民的實際施工更新。已收到一次建材與食水補給。'
   : '下次續跑時開放，以下為可規劃的工程。';
  const ceramics=state.trials?.ceramics;
  list.replaceChildren();
  for(const [kind,[name,description]] of Object.entries(projects)){
   if(kind==='pottery_storehouse'&&!ceramics)continue;
   if(kind==='chart_house'&&!state.trials?.harborChart)continue;
   const built=state.structures.find(b=>b.kind===kind);
   const item=document.createElement('li');
   const label=document.createElement('strong');
   label.textContent=name;
   const status=document.createElement('span');
   status.textContent=built?.complete?'已完工':built?'施工 '+built.progress+'/'+built.required:'尚未施工';
   status.dataset.complete=String(!!built?.complete);
   const detail=document.createElement('small');
   detail.textContent=kind==='pottery_storehouse'&&!built
    ? ({unbuilt:'待試燒與驗證陶甕',untested:'已試燒，待工坊驗證',verified:'陶甕已驗證，可施工'})[ceramics.stage]
    : description;
   item.append(label,status,detail);
   list.append(item);
  }
 }
 window.addEventListener('atlantis-record',event=>render(event.detail),{once:false});
 fetchAtlantis('./settlement.json',{cache:'no-store'}).then(r=>r.json()).then(render)
  .catch(()=>{note.textContent='建設紀錄暫時無法讀取。';});
})();
