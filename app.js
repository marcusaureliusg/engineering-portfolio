(() => {
  'use strict';
  // Synthetic complete 5-ary heap, truncated at the selected node count.
  // The demo deliberately uses no proprietary data or implementation.
  const fanout = 5;
  const rowHeight = 34;
  const maxScrollHeight = 8_000_000;
  const types = ['Workflow', 'Component', 'Layout', 'Rule', 'Service', 'Document', 'Action'];
  const $ = (id) => document.getElementById(id);
  const el = {
    size: $('size'), search: $('search'), searchButton: $('search-button'),
    reset: $('reset'), expandSample: $('expand-sample'), expandAll: $('expand-all'), collapseAll: $('collapse-all'),
    statTotal: $('stat-total'), statVisible: $('stat-visible'), statMounted: $('stat-mounted'), statSearch: $('stat-search'),
    viewport: $('tree-viewport'), spacer: $('tree-spacer'), rows: $('tree-rows'), inspector: $('inspector-body'),
    results: $('results'), treeStatus: $('tree-status'), compare: $('compare'), compareResult: $('compare-result')
  };
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const labelFor = (id) => `${types[id % types.length]} ${id}`;
  const typeFor = (id) => types[id % types.length];
  const parentOf = (id) => id === 0 ? null : Math.floor((id - 1) / fanout);
  const depthOf = (id) => { let d=0; while (id>0) { id=parentOf(id); d++; } return d; };
  const state = {
    size: 50000, expanded: new Set(), collapsed: new Set(), allExpanded: false,
    visible: [], visibleCount: 0, fullSubtreeSizes: null, dirtyAncestors: new Set(),
    selected: null, worker: null, request: 0, compressedScroll: false
  };
  const hasChildren = (id) => id * fanout + 1 < state.size;
  const isExpanded = (id) => hasChildren(id) && (state.allExpanded ? !state.collapsed.has(id) : state.expanded.has(id));
  function childrenOf(id) {
    const first = id * fanout + 1;
    const end = Math.min(state.size, first + fanout);
    return {first, end};
  }
  function ensureSubtreeSizes() {
    if (state.fullSubtreeSizes) return;
    const size = new Uint32Array(state.size);
    for (let id=state.size-1;id>=0;id--) {
      let total=1;
      const {first,end}=childrenOf(id);
      for(let child=first;child<end;child++) total+=size[child];
      size[id]=total;
    }
    state.fullSubtreeSizes=size;
  }
  function rebuildAffected() {
    state.dirtyAncestors.clear();
    for (const id of state.collapsed) {
      for(let p=parentOf(id);p!==null;p=parentOf(p)) state.dirtyAncestors.add(p);
    }
  }
  // When all branches are expanded, full subtrees have known sizes.
  // Only ancestors of explicitly collapsed branches need recomputation.
  function expandedSubtreeSize(id) {
    if (!isExpanded(id)) return 1;
    if (!state.dirtyAncestors.has(id)) return state.fullSubtreeSizes[id];
    let count=1;
    const {first,end}=childrenOf(id);
    for(let child=first;child<end;child++) count+=expandedSubtreeSize(child);
    return count;
  }
  function nodeAtPosition(position) {
    if(!state.allExpanded) return state.visible[position];
    let id=0;
    let offset=position;
    while(offset>0){
      if (!isExpanded(id)) return null;
      offset--;
      const {first,end}=childrenOf(id);
      let found=false;
      for(let child=first;child<end;child++){
        const weight=expandedSubtreeSize(child);
        if(offset < weight){id=child;found=true;break;}
        offset-=weight;
      }
      if(!found)return null;
    }
    return id;
  }
  function positionOfNode(target){
    if(!state.allExpanded) return state.visible.indexOf(target);
    const chain=[];
    for(let p=target;p!==null;p=parentOf(p))chain.push(p);
    chain.reverse();
    let rank=0;
    for(let i=1;i<chain.length;i++){
      const parent=chain[i-1], child=chain[i];
      if(!isExpanded(parent))return -1;
      rank++; // parent in preorder
      const {first}=childrenOf(parent);
      for(let sibling=first;sibling<child;sibling++)rank+=expandedSubtreeSize(sibling);
    }
    return rank;
  }
  function recomputeVisible(){
    if(state.allExpanded){
      state.visible=[];
      rebuildAffected();
      ensureSubtreeSizes();
      state.visibleCount=expandedSubtreeSize(0);
    } else {
      const list=[], stack=[0];
      while(stack.length){
        const id=stack.pop();list.push(id);
        if(!isExpanded(id))continue;
        const {first,end}=childrenOf(id);
        for(let child=end-1;child>=first;child--)stack.push(child);
      }
      state.visible=list;
      state.visibleCount=list.length;
    }
    state.compressedScroll = state.visibleCount * rowHeight > maxScrollHeight;
    const scrollHeight=state.compressedScroll ? maxScrollHeight : Math.max(state.visibleCount * rowHeight, 340);
    el.spacer.style.height=`${scrollHeight}px`;
    el.statTotal.textContent=fmt(state.size);
    el.statVisible.textContent=fmt(state.visibleCount);
    renderRows();
  }
  function windowInfo(){
    const visibleH = el.viewport.clientHeight || 340;
    const bufferCount = Math.ceil(visibleH / rowHeight)+9;
    if(state.compressedScroll){
      const scrollRange=Math.max(1,el.spacer.offsetHeight-visibleH);
      const ratio=el.viewport.scrollTop/scrollRange;
      const first=Math.min(Math.max(0,state.visibleCount-bufferCount),Math.floor(ratio*Math.max(0,state.visibleCount-bufferCount)));
      return {first, end:Math.min(state.visibleCount,first+bufferCount), top:el.viewport.scrollTop};
    }
    const first=Math.max(0,Math.floor(el.viewport.scrollTop/rowHeight)-4);
    return {first,end:Math.min(state.visibleCount,first+bufferCount),top:first*rowHeight};
  }
  function renderRows(){
    const {first,end,top}=windowInfo();
    el.rows.style.transform=`translateY(${top}px)`;
    const frag=document.createDocumentFragment();
    for(let i=first;i<end;i++){
      const id=nodeAtPosition(i);
      if(id===null||id===undefined)continue;
      const row=document.createElement('div');
      row.className='tree-row'+(id===state.selected?' selected':'');
      row.style.paddingLeft=`${10+depthOf(id)*17}px`;
      row.setAttribute('role','treeitem');
      row.setAttribute('aria-level',String(depthOf(id)+1));
      const expand=document.createElement('button');
      expand.type='button';expand.className='expander';
      expand.textContent=hasChildren(id)?(isExpanded(id)?'▾':'▸'):'·';
      expand.disabled=!hasChildren(id);
      expand.setAttribute('aria-label',`${isExpanded(id)?'Collapse':'Expand'} ${labelFor(id)}`);
      if(hasChildren(id))expand.setAttribute('aria-expanded',String(isExpanded(id)));
      expand.addEventListener('click',()=>{
        const wasExpanded=isExpanded(id);
        if(state.allExpanded){
          if(wasExpanded)state.collapsed.add(id);else state.collapsed.delete(id);
        }else{
          if(wasExpanded)state.expanded.delete(id);else state.expanded.add(id);
        }
        recomputeVisible();
        el.treeStatus.textContent=`${labelFor(id)} ${wasExpanded?'collapsed':'expanded'}`;
      });
      const select=document.createElement('button');
      select.type='button';select.className='node-select';
      select.setAttribute('aria-label',`Inspect ${labelFor(id)}`);
      const name=document.createElement('span');name.className='node-name';name.textContent=labelFor(id);
      const nodeId=document.createElement('span');nodeId.className='node-id';nodeId.textContent=`#${id}`;
      select.append(name,nodeId);select.addEventListener('click',()=>selectNode(id));
      row.append(expand,select);frag.append(row);
    }
    el.rows.replaceChildren(frag);
    el.statMounted.textContent=fmt(end-first);
  }
  function selectNode(id){
    state.selected=id;
    const parent=parentOf(id);
    el.inspector.innerHTML=`<dl><dt>ID</dt><dd>${fmt(id)}</dd><dt>Type</dt><dd>${typeFor(id)}</dd><dt>Depth</dt><dd>${depthOf(id)}</dd><dt>Parent</dt><dd>${parent===null?'none':fmt(parent)}</dd><dt>Children</dt><dd>${hasChildren(id)?'yes':'no'}</dd></dl>`;
    el.treeStatus.textContent=`Selected ${labelFor(id)}`;
    renderRows();
  }
  function navigateTo(id){
    if(!state.allExpanded){
      for(let p=parentOf(id);p!==null;p=parentOf(p))state.expanded.add(p);
      recomputeVisible();
    }else{
      for(let p=parentOf(id);p!==null;p=parentOf(p))state.collapsed.delete(p);
      recomputeVisible();
    }
    const idx=positionOfNode(id);
    if(idx>=0){
      if(state.compressedScroll){
        const count=Math.ceil((el.viewport.clientHeight||340)/rowHeight)+9;
        const portion=idx/Math.max(1,state.visibleCount-count);
        el.viewport.scrollTop=portion*Math.max(1,el.spacer.offsetHeight-el.viewport.clientHeight);
      } else {
        el.viewport.scrollTop=Math.max(0,idx*rowHeight-(el.viewport.clientHeight/2));
      }
      selectNode(id);
    }
  }
  const workerSource=`
    const types=['Workflow','Component','Layout','Rule','Service','Document','Action'];
    self.onmessage=(e)=>{
      const {size,query,request}=e.data;
      const start=performance.now(),q=query.trim().toLowerCase();
      let total=0;const ids=[];
      for(let id=0;id<size;id++){
        const label=(types[id%types.length]+' '+id).toLowerCase();
        if(label.includes(q)){total++;if(ids.length<8)ids.push(id);}
      }
      self.postMessage({request,total,ids,elapsed:performance.now()-start});
    };`;
  try{
    const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));
    state.worker=new Worker(url);URL.revokeObjectURL(url);
    state.worker.addEventListener('message',({data})=>{
      if(data.request!==state.request)return;
      el.searchButton.disabled=false;
      el.statSearch.textContent=`${data.elapsed.toFixed(1)} ms`;
      el.results.replaceChildren();
      const p=document.createElement('p');p.className='result-summary';p.textContent=`${fmt(data.total)} matches across ${fmt(state.size)} synthetic nodes`;el.results.append(p);
      if(!data.ids.length){const none=document.createElement('p');none.textContent='No matches. Try another component type or node ID.';el.results.append(none);}
      for(const id of data.ids){
        const b=document.createElement('button');b.type='button';b.className='result-link';b.textContent=`${labelFor(id)} · depth ${depthOf(id)}`;
        b.addEventListener('click',()=>navigateTo(id));el.results.append(b);
      }
    });
    state.worker.addEventListener('error',()=>{el.statSearch.textContent='Unavailable';el.results.textContent='Search worker could not be started in this browser.';el.searchButton.disabled=false;});
  }catch(err){el.statSearch.textContent='Unavailable';el.results.textContent='This browser does not support the search worker used by this demonstration.';}
  function doSearch(){
    const query=el.search.value.trim();
    if(!query){el.results.innerHTML='<p>Enter a type such as Workflow, or a node ID such as 1042.</p>';el.statSearch.textContent='Not run';return;}
    if(!state.worker){el.results.textContent='This environment does not support search workers.';return;}
    state.request++;el.searchButton.disabled=true;
    el.statSearch.textContent='Running…';el.results.textContent='Searching the full synthetic dataset in a Worker…';
    state.worker.postMessage({size:state.size,query,request:state.request});
  }
  function clearSelection(){
    state.selected=null;
    el.inspector.innerHTML='<p>Select a node to inspect its ID, depth, and parent.</p>';
  }
  function reset(){
    state.request++;state.allExpanded=false;state.expanded=new Set([0,1,2,3]);state.collapsed.clear();clearSelection();
    el.viewport.scrollTop=0;el.statSearch.textContent='Not run';
    el.treeStatus.textContent='Choose a row or expand a branch.';
    el.results.innerHTML='<p>Search runs against all synthetic nodes, not just the expanded tree.</p>';
    el.compareResult.textContent='Compare the full dataset with the nodes visited to prepare the expanded view.';
    recomputeVisible();
  }
  el.size.addEventListener('change',()=>{state.size=Number(el.size.value);state.fullSubtreeSizes=null;el.search.value='';reset();});
  el.searchButton.addEventListener('click',doSearch);
  el.search.addEventListener('keydown',(event)=>{if(event.key==='Enter'){event.preventDefault();doSearch();}});
  el.expandSample.addEventListener('click',()=>{
    state.allExpanded=false;state.collapsed.clear();state.expanded=new Set();
    for(let id=0;id<=155&&id<state.size;id++)state.expanded.add(id);
    el.viewport.scrollTop=0;recomputeVisible();
    el.treeStatus.textContent='Expanded sample: scroll to inspect virtualization';
  });
  el.expandAll.addEventListener('click',()=>{
    state.allExpanded=true;state.expanded.clear();state.collapsed.clear();
    el.viewport.scrollTop=0;recomputeVisible();
    el.treeStatus.textContent=`All ${fmt(state.size)} nodes logically expanded. Only visible rows are mounted.`;
  });
  el.collapseAll.addEventListener('click',()=>{
    state.allExpanded=false;state.expanded.clear();state.collapsed.clear();
    clearSelection();el.viewport.scrollTop=0;recomputeVisible();
    el.treeStatus.textContent='All branches collapsed to the root.';
  });
  el.reset.addEventListener('click',()=>{el.search.value='';reset();});
  el.compare.addEventListener('click',()=>{
    const visited=state.visibleCount, skipped=state.size-visited;
    el.compareResult.textContent=`Dataset: ${fmt(state.size)} nodes. Expanded view: ${fmt(visited)} nodes. ${fmt(skipped)} collapsed descendants excluded from traversal. This compares work scope, not execution time.`;
  });
  let scrollPending=false;
  el.viewport.addEventListener('scroll',()=>{
    if(scrollPending)return;
    scrollPending=true;
    requestAnimationFrame(()=>{scrollPending=false;renderRows();});
  },{passive:true});
  const details = $('tree-experiment');
  details.addEventListener('toggle', () => {
    if (details.open) renderRows();
  });
  reset();
})();
