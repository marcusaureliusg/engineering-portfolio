(() => {
  'use strict';
  const $ = id => document.getElementById(id);

  // Demo 3: an illustrative dependency-gated startup sequence.
  // Responses are synthetic; there is no real WebSocket or authentication.
  const b={
    start:$('boot-start'), next:$('boot-next'), early:$('boot-early'), duplicate:$('boot-duplicate'), reset:$('boot-reset'),
    stage:$('boot-stage'), status:$('boot-status'), log:$('boot-log'), request:$('boot-request')
  };
  const stages=[
    {name:'Security context',key:'SECURITY_CONTEXT'},
    {name:'Preferences',key:'PREFERENCES'},
    {name:'Display properties',key:'DISPLAY_PROPERTIES'},
    {name:'Application context',key:'APPLICATION_CONTEXT'}
  ];
  let step=-1,previous=null,logs=[];
  function log(message,kind='normal'){
    logs.push({message,kind});
    if(logs.length>24)logs.shift();
  }
  function renderBoot(){
    b.stage.textContent=step<0?'Idle':step>=stages.length?'Ready':`Waiting for ${stages[step].name.toLowerCase()}`;
    b.status.textContent=step>=stages.length?'Application routes are available.':step<0?'Start the simulated connection to begin.':'Dependent initialization is gated until this response arrives.';
    b.request.textContent=step<0?'No pending request':step>=stages.length?'All prerequisites completed':`Pending response: ${stages[step].key}`;
    b.start.disabled=step>=0;
    b.next.disabled=step<0||step>=stages.length;
    b.early.disabled=step<0||step>=stages.length;
    b.duplicate.disabled=previous===null;
    b.log.replaceChildren();
    for(const item of [...logs].reverse()){
      const p=document.createElement('p');p.className='boot-log-line'+(item.kind==='ignored'?' ignored':'');p.textContent=item.message;b.log.append(p);
    }
    if(!logs.length){const p=document.createElement('p');p.textContent='No events yet.';b.log.append(p);}
  }
  function receive(kind){
    if(step<0||step>=stages.length){log(`Ignored ${kind}: application is not waiting for a response.`,'ignored');renderBoot();return;}
    const expected=stages[step].key;
    if(kind!==expected){log(`Ignored ${kind}: still waiting for ${expected}.`,'ignored');renderBoot();return;}
    previous=kind;
    log(`Received ${kind}; prerequisite satisfied.`);
    step++;
    if(step<stages.length)log(`Sent request; awaiting ${stages[step].key}.`);
    else log('All prerequisites satisfied. Marked application READY.');
    renderBoot();
  }
  b.start.addEventListener('click',()=>{step=0;previous=null;logs=[];log('Connection opened. Requested SECURITY_CONTEXT.');renderBoot();});
  b.next.addEventListener('click',()=>receive(stages[step].key));
  b.early.addEventListener('click',()=>receive(stages[stages.length-1].key));
  b.duplicate.addEventListener('click',()=>receive(previous));
  b.reset.addEventListener('click',()=>{step=-1;previous=null;logs=[];renderBoot();});
  renderBoot();
})();
