(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fmt = n => Number(n).toLocaleString('en-US');

  // Demo 2: synthetic data table. Data is derived from row IDs; only edited
  // values are stored, and only viewport rows are inserted into the DOM.
  const t = {
    size: $('table-size'), filter: $('table-filter'), sort: $('table-sort'),
    viewport: $('table-viewport'), spacer: $('table-spacer'), rows: $('table-rows'),
    matches: $('table-matches'), mounted: $('table-mounted'), duration: $('table-duration'),
    inspector: $('table-inspector'), edits: $('table-edits'), clear: $('table-clear')
  };
  const statuses=['Queued','Active','Review','Done'];
  const s={size:20000,ids:[],edited:new Map(),selected:null,sort:'id',query:'', lastDuration:0};
  const height=39;
  const priority=id=>(id*17+11)%7;
  const baseStatus=id=>statuses[(id*11+3)%statuses.length];
  const status=id=>s.edited.get(id)??baseStatus(id);
  const title=id=>`Workflow ${String(id).padStart(6,'0')}`;
  const team=id=>`Team ${((id*7)%12)+1}`;
  function matches(id){
    if(!s.query)return true;
    const term=s.query;
    return title(id).toLowerCase().includes(term)||status(id).toLowerCase().includes(term)||team(id).toLowerCase().includes(term);
  }
  function updateTable(){
    const start=performance.now();
    const filtered=[];
    for(let id=0;id<s.size;id++)if(matches(id))filtered.push(id);
    if(s.sort==='priority') filtered.sort((a,b)=>priority(b)-priority(a)||a-b);
    else if(s.sort==='status') filtered.sort((a,b)=>statuses.indexOf(status(a))-statuses.indexOf(status(b))||a-b);
    s.ids=filtered;
    s.lastDuration=performance.now()-start;
    t.duration.textContent=`${s.lastDuration.toFixed(1)} ms`;
    t.matches.textContent=fmt(s.ids.length);
    t.viewport.scrollTop=0;
    t.spacer.style.height=`${Math.max(s.ids.length*height,310)}px`;
    renderTable();
  }
  function renderTable(){
    const first=Math.max(0,Math.floor(t.viewport.scrollTop/height)-3);
    const end=Math.min(s.ids.length,first+Math.ceil(t.viewport.clientHeight/height)+8);
    const frag=document.createDocumentFragment();
    t.rows.style.transform=`translateY(${first*height}px)`;
    for(let idx=first;idx<end;idx++){
      const id=s.ids[idx];
      const button=document.createElement('button');
      button.type='button';
      button.className='data-row'+(s.selected===id?' chosen':'');
      button.setAttribute('aria-label',`Inspect ${title(id)}`);
      const cols=[String(id),title(id),status(id),String(priority(id)+1),team(id)];
      for(const [j,value] of cols.entries()){
        const cell=document.createElement('span');
        cell.textContent=value;
        if(j===2)cell.className='status-pill status-'+value.toLowerCase();
        button.append(cell);
      }
      button.addEventListener('click',()=>selectTableRow(id));
      frag.append(button);
    }
    t.rows.replaceChildren(frag);
    t.mounted.textContent=fmt(end-first);
  }
  function selectTableRow(id){
    s.selected=id;
    t.inspector.replaceChildren();
    const heading=document.createElement('strong');heading.textContent=title(id);
    const caption=document.createElement('p');caption.textContent=`${team(id)} · priority ${priority(id)+1}`;
    const label=document.createElement('label');label.htmlFor='edit-row-status';label.textContent='Status (synthetic state)';
    const select=document.createElement('select');select.id='edit-row-status';
    for(const name of statuses){const opt=document.createElement('option');opt.value=name;opt.textContent=name;select.append(opt);}
    select.value=status(id);
    const save=document.createElement('button');save.type='button';save.className='action-inline';save.textContent='Save change';
    const feedback=document.createElement('p');feedback.className='edit-feedback';feedback.setAttribute('role','status');
    save.addEventListener('click',()=>{
      if(select.value===baseStatus(id))s.edited.delete(id);else s.edited.set(id,select.value);
      t.edits.textContent=fmt(s.edited.size);
      feedback.textContent=`Row ${id} updated in local demo state.`;
      if(s.query || s.sort==='status') updateTable(); else renderTable();
    });
    t.inspector.append(heading,caption,label,select,save,feedback);
    renderTable();
  }
  t.size.addEventListener('change',()=>{s.size=Number(t.size.value);s.selected=null;s.edited.clear();t.edits.textContent='0';t.inspector.textContent='Choose a row to inspect and edit its status.';updateTable();});
  t.filter.addEventListener('input',()=>{s.query=t.filter.value.trim().toLowerCase();updateTable();});
  t.sort.addEventListener('change',()=>{s.sort=t.sort.value;updateTable();});
  t.clear.addEventListener('click',()=>{s.edited.clear();t.edits.textContent='0';s.selected=null;t.inspector.textContent='Choose a row to inspect and edit its status.';updateTable();});
  let pending=false;
  t.viewport.addEventListener('scroll',()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;renderTable();});},{passive:true});
  const details = $('table-experiment');
  details.addEventListener('toggle', () => {
    if (details.open) renderTable();
  });
  updateTable();
})();
