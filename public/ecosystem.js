/* Original procedural 3D ecosystem. Canvas is illustrative; HTML controls are the accessible interface. */
(() => {
  'use strict';
  const panel = document.querySelector('.network-panel');
  const widget = document.getElementById('ecosystem');
  const canvas = document.getElementById('ecosystem-canvas');
  const motionButton = document.getElementById('motion-control');
  if (!panel || !widget || !canvas || !motionButton) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const areas = [
    {title:'Agentic AI', short:'Agentic AI', description:'Designing AI agents that connect reasoning, actions and real-world workflows.', href:'#interest-ai', color:'#8ce0c5'},
    {title:'Enterprise architecture', short:'Architecture', description:'Connecting business problems, system design and thoughtful engineering.', href:'#interest-ai', color:'#b2d6ac'},
    {title:'Data & integrations', short:'Data & integrations', description:'Exploring trusted data, interoperable systems and the connections that make AI useful.', href:'#interest-ai', color:'#82c7d8'},
    {title:'Experimentation', short:'Experiments', description:'Building prototypes, testing ideas and learning through hands-on exploration.', href:'#interest-ideas', color:'#f3bc83'},
    {title:'Mentoring & learning', short:'Mentoring', description:'Sharing knowledge and helping people navigate their professional journeys.', href:'#interest-mentoring', color:'#d9c0a4'},
    {title:'Writing & community', short:'Writing', description:'Reflecting on technology, careers and everyday experiences in Arjun’s World.', href:'#writing', color:'#e5a98e'}
  ];
  const buttons = [...widget.querySelectorAll('[data-area]')];
  const title = document.getElementById('ecosystem-title');
  const description = document.getElementById('ecosystem-description');
  const explore = document.getElementById('ecosystem-link');
  const pref = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = pref.matches, visible = true, dragging = false, selected = 0, hovered = -1;
  let yaw = .12, pitch = -.12, frame = 0, last = 0, clock = 0;
  let w = 0, h = 0, ratio = 1, cx = 0, cy = 0, radius = 1, hits = [], wide = false, viewBottom = 0;
  let gesture = null;
  const tau = Math.PI * 2;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  // A six-sided constellation with independent depth and four orbiting satellites per area.
  const primary = areas.map((a,i) => {
    const theta = -Math.PI/2 + i*tau/areas.length;
    return {x:Math.cos(theta),y:Math.sin(theta),z:[.21,-.34,.35,-.16,.32,-.31][i],theta,area:i};
  });
  const satellites = primary.flatMap((p,i) => Array.from({length:4},(_,j) => {
    const a=j*tau/4+i*.29;
    const radial=.10+.10*Math.cos(a);
    const tangent=.23*Math.sin(a);
    return {x:p.x*(1+radial)-Math.sin(p.theta)*tangent,
      y:p.y*(1+radial)+Math.cos(p.theta)*tangent,
      z:p.z+.29*Math.cos(a+.45),area:i,rank:j};
  }));
  const center={x:0,y:0,z:0};
  // Perspective projection from actual 3D model coordinates, not a CSS rotation of a flat image.
  function project(point) {
    const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
    const x=point.x*ca+point.z*sa, z=point.z*ca-point.x*sa;
    const y=point.y*cb-z*sb, depth=point.y*sb+z*cb;
    const perspective=3.8/(3.8-depth);
    return {x:cx+x*radius*perspective,y:cy+y*radius*perspective,z:depth,s:perspective};
  }
  function path(points,color,width=1) {
    if(points.length<2) return;
    ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function dot(x,y,r,color) {ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();}
  function signal(a,b,t,color,r) {
    const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
    const fade=Math.sin(t*Math.PI);
    ctx.save();ctx.globalAlpha=Math.max(.08,fade);dot(x,y,r*2.9,color+'25');dot(x,y,r,color);ctx.restore();
  }
  function roundBox(x,y,width,height,r) {
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+width-r,y);ctx.quadraticCurveTo(x+width,y,x+width,y+r);
    ctx.lineTo(x+width,y+height-r);ctx.quadraticCurveTo(x+width,y+height,x+width-r,y+height);
    ctx.lineTo(x+r,y+height);ctx.quadraticCurveTo(x,y+height,x,y+height-r);
    ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
  }
  const stars=Array.from({length:46},(_,i)=>({x:((i*137.508+19)%360)/360,y:((i*91.317+34)%360)/360,r:i%7===0?1.25:.65}));
  function draw() {
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    const base=project(center);
    for(const s of stars)dot(4+s.x*(w-8),5+s.y*(viewBottom-5),s.r,'#a0cbb948');
    // A full-width peripheral constellation, with a muted field behind the headline.
    if(wide){
      const field=Array.from({length:52},(_,i)=>{
        const x=(((i*137.508+41)%360)/360)*w, y=(((i*91.317+17)%360)/360)*viewBottom;
        return {x:x+Math.cos(clock*.21+i)*9,y:y+Math.sin(clock*.18+i*.93)*9,phase:i*.19};
      });
      for(let i=0;i<field.length;i++){
        const a=field[i];
        for(let n=i+1;n<field.length;n++){
          const b=field[n],dist=Math.hypot(a.x-b.x,a.y-b.y);
          if(dist<Math.min(170,w*.14)){
            const opacity=Math.round(38*(1-dist/Math.min(170,w*.14))).toString(16).padStart(2,'0');
            path([a,b],'#a2dec5'+opacity,.85);
            if((i+n)%8===0)signal(a,b,(clock*.12+a.phase)%1,'#a2dec5',1.3);
          }
        }
        dot(a.x,a.y,i%7===0?2.2:1.2,i%7===0?'#d5dcb88c':'#a2dec56a');
      }
      // Long arcs visually connect the background field to the main model.
      for(let k=0;k<3;k++){
        const ring=Array.from({length:84},(_,n)=>{
          const a=n*tau/83;
          return {x:cx+Math.cos(a)*(radius*(1.5+k*.42)),y:cy+Math.sin(a)*(radius*(.44+k*.16))};
        });
        ctx.setLineDash([2,9]);path(ring,'#96ccb32c',.8);ctx.setLineDash([]);
      }
    }
    // Three subtle orbital planes give the constellation a stable spatial reference.
    for(let plane=0;plane<3;plane++) {
      const ring=Array.from({length:73},(_,k)=>{
        const a=k*tau/72, r=1.14;
        if(plane===0)return project({x:r*Math.cos(a),y:r*Math.sin(a),z:0});
        if(plane===1)return project({x:r*Math.cos(a),y:0,z:r*Math.sin(a)});
        return project({x:0,y:r*Math.cos(a),z:r*Math.sin(a)});
      });
      ctx.setLineDash([3,6]);path(ring,'#9cd6c02e',.75);ctx.setLineDash([]);
    }
    const ps=primary.map(project), ss=satellites.map(project);
    // Cross-branch edges and satellite branches: depth-aware strokes, independent packet timing.
    for(let i=0;i<ps.length;i++) {
      const next=(i+1)%ps.length;
      path([ps[i],ps[next]],'#94c8b32d',.8);
      path([base,ps[i]],i===selected?areas[i].color+'bd':'#83b8ab62',i===selected?1.6:.9);
      if(i===selected)path([base,ps[i]],areas[i].color+'20',6);
      for(let k=0;k<4;k++) {
        const s=ss[i*4+k];
        path([ps[i],s],areas[i].color+(i===selected?'84':'48'),.8);
        if(k<3)path([s,ss[i*4+k+1]],areas[i].color+'23',.65);
      }
      signal(base,ps[i],((clock*.33+i*.173)%1),areas[i].color,i===selected?2.5:1.65);
      signal(ps[i],ss[i*4+(i%4)],((clock*.43+i*.24+.4)%1),areas[i].color,1.6);
    }
    // Satellites and main nodes are painted from far to near.
    const renderables=ss.map((p,i)=>({...p,type:'satellite',index:i,area:satellites[i].area}))
      .concat(ps.map((p,i)=>({...p,type:'primary',index:i,area:i})))
      .concat({...base,type:'hub',area:-1,index:-1}).sort((a,b)=>a.z-b.z);
    const hubR=clamp(radius*.18,18,28);
    for(const p of renderables){
      if(p.type==='satellite'){
        const r=clamp(2.1*p.s,1.4,3.2);dot(p.x,p.y,r,areas[p.area].color+'c9');
        continue;
      }
      if(p.type==='hub'){
        const g=ctx.createRadialGradient(p.x-hubR*.25,p.y-hubR*.3,2,p.x,p.y,hubR);
        g.addColorStop(0,'#e6f1d9');g.addColorStop(1,'#a6cdb9');
        dot(p.x,p.y,hubR+9,'#c4ecce15');dot(p.x,p.y,hubR+4,'#b5dec32c');dot(p.x,p.y,hubR,g);
        ctx.fillStyle='#173c40';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic '+Math.round(hubR*1.14)+'px Georgia,serif';ctx.fillText('av.',p.x,p.y-1);
        continue;
      }
      const r=clamp(8.7*p.s,6,13),active=p.area===selected,hot=p.area===hovered;
      const color=areas[p.area].color;
      if(active||hot){dot(p.x,p.y,r+8,color+'20');ctx.beginPath();ctx.arc(p.x,p.y,r+5,0,tau);ctx.strokeStyle=color+'ac';ctx.lineWidth=1;ctx.stroke();}
      dot(p.x,p.y,r+2,color+'45');dot(p.x,p.y,r,color);dot(p.x-r*.22,p.y-r*.22,r*.29,'#f4fff0ac');
    }
    // Labels are laid out around projected nodes; suppress a lower-priority label rather than overlap it.
    ctx.font='600 '+(wide?13:w<350?10:11.5)+'px system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
    const occupied=[{x:base.x-hubR-7,y:base.y-hubR-7,w:(hubR+7)*2,h:(hubR+7)*2}];
    ps.forEach(p=>occupied.push({x:p.x-10,y:p.y-10,w:20,h:20}));
    const order=ps.map((p,i)=>({p,i})).sort((a,b)=>((b.i===selected?100:b.i===hovered?90:b.p.z)-(a.i===selected?100:a.i===hovered?90:a.p.z)));
    hits=ps.map((p,i)=>({i,x:p.x,y:p.y,r:clamp(15*p.s,14,21)}));
    const intersects=(a,b)=>a.x<b.x+b.w+3&&a.x+a.w+3>b.x&&a.y<b.y+b.h+3&&a.y+a.h+3>b.y;
    for(const {p,i} of order){
      const label=areas[i].short,lw=ctx.measureText(label).width+(wide?18:14),lh=wide?27:22;
      const dx=p.x-cx,dy=p.y-cy;
      const placements=Math.abs(dx)>Math.abs(dy)?
        (dx>=0?[[13,-lh/2],[-lw-13,-lh/2],[-lw/2,14],[-lw/2,-lh-14]]:[[-lw-13,-lh/2],[13,-lh/2],[-lw/2,14],[-lw/2,-lh-14]]):
        (dy>=0?[[-lw/2,14],[-lw/2,-lh-14],[13,-lh/2],[-lw-13,-lh/2]]:[[-lw/2,-lh-14],[-lw/2,14],[13,-lh/2],[-lw-13,-lh/2]]);
      let box=null;
      for(const [ox,oy] of placements){
        const candidate={x:clamp(p.x+ox,wide?w*.43:3,w-lw-8),y:clamp(p.y+oy,wide?54:4,viewBottom-lh-3),w:lw,h:lh};
        if(!occupied.some(b=>intersects(candidate,b))){box=candidate;break;}
      }
      if(!box)continue;
      occupied.push(box);
      const active=i===selected||i===hovered;
      roundBox(box.x,box.y,box.w,box.h,5);ctx.fillStyle=active?'#d8e9d8':'#15383de8';ctx.fill();ctx.strokeStyle=active?'#b5dcc8':'#769b8d86';ctx.lineWidth=.8;ctx.stroke();
      ctx.fillStyle=active?'#173c40':'#e7f3e9';ctx.fillText(label,box.x+box.w/2,box.y+box.h/2);
      hits.push({i,box});
    }
  }
  function resize() {
    const rect=canvas.getBoundingClientRect();
    w=rect.width;h=rect.height;
    if(!w||!h)return;
    ratio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    wide=w>850;
    viewBottom=h-(wide?181:51);
    cx=wide?w*.71:w/2;
    cy=wide?viewBottom*.52:(h-51)/2;
    radius=wide?Math.max(36,Math.min(w*.215,(viewBottom-48)*.39)):Math.max(36,Math.min(w*.31,(h-56)*.34));
    draw();
  }
  function animate(t){
    frame=0;if(paused||!visible||document.hidden){last=0;return;}
    const dt=last?Math.min((t-last)/1000,.05):0;last=t;
    clock+=dt;yaw=(yaw+dt*.13)%tau;
    draw();frame=requestAnimationFrame(animate);
  }
  function schedule(){
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(animate);
    else draw();
  }
  function setPaused(value) {
    paused=value;motionButton.textContent=paused?'Resume motion':'Pause motion';motionButton.setAttribute('aria-pressed',String(paused));schedule();
  }
  function select(i) {
    if(!areas[i])return;
    selected=i;buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.area)===i)));
    title.textContent=areas[i].title;description.textContent=areas[i].description;explore.setAttribute('href',areas[i].href);
    draw();
  }
  function hit(x,y){
    for(const p of hits.filter(h=>h.box).reverse())if(x>=p.box.x&&x<=p.box.x+p.box.w&&y>=p.box.y&&y<=p.box.y+p.box.h)return p.i;
    let near=-1,best=Infinity;for(const p of hits.filter(h=>!h.box)){const d=Math.hypot(x-p.x,y-p.y);if(d<p.r&&d<best){best=d;near=p.i;}}return near;
  }
  function pos(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||gesture)return;
    const p=pos(e);gesture={id:e.pointerId,x:p.x,y:p.y,oldX:p.x,oldY:p.y,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    const p=pos(e);
    if(!gesture){const next=hit(p.x,p.y);if(hovered!==next){hovered=next;canvas.style.cursor=next<0?'grab':'pointer';draw();}return;}
    if(gesture.id!==e.pointerId)return;
    if(!gesture.moved&&Math.hypot(p.x-gesture.x,p.y-gesture.y)>5){gesture.moved=true;dragging=true;hovered=-1;canvas.classList.add('is-dragging');canvas.style.cursor='grabbing';setPaused(true);}
    if(gesture.moved){yaw+=(p.x-gesture.oldX)*.009;pitch=clamp(pitch+(p.y-gesture.oldY)*.009,-1.32,1.32);draw();}
    gesture.oldX=p.x;gesture.oldY=p.y;
  });
  function endGesture(e,allowClick){
    if(!gesture||gesture.id!==e.pointerId)return;
    if(allowClick&&!gesture.moved){const p=pos(e);const i=hit(p.x,p.y);if(i>=0){select(i);setPaused(true);}}
    gesture=null;dragging=false;canvas.classList.remove('is-dragging');canvas.style.cursor='grab';
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  }
  canvas.addEventListener('pointerup',e=>endGesture(e,true));
  canvas.addEventListener('pointercancel',e=>endGesture(e,false));
  canvas.addEventListener('lostpointercapture',e=>endGesture(e,false));
  canvas.addEventListener('pointerleave',()=>{if(!dragging){hovered=-1;canvas.style.cursor='grab';draw();}});
  buttons.forEach(b=>b.addEventListener('click',()=>{select(Number(b.dataset.area));setPaused(true);}));
  widget.querySelectorAll('[data-turn]').forEach(b=>b.addEventListener('click',()=>{setPaused(true);yaw+=Number(b.dataset.turn)*Math.PI/6;draw();}));
  document.getElementById('ecosystem-reset').addEventListener('click',()=>{yaw=.12;pitch=-.12;hovered=-1;draw();});
  motionButton.addEventListener('click',()=>setPaused(!paused));
  pref.addEventListener('change',e=>setPaused(e.matches));
  document.addEventListener('visibilitychange',schedule);
  widget.hidden=false;motionButton.hidden=false;panel.classList.add('has-ecosystem');setPaused(paused);resize();
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe(panel);
})();
