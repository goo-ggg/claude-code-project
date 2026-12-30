{
const $=i=>document.getElementById(i),TAU=Math.PI*2,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mixn=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const FX=[['xray','أشعة X','قرّب كفك من الكاميرا وافرد صوابعك'],['fire','نار','حرّك إيدك بالراحة وسيب النار تطلع'],['orb','كرة طاقة','قرّب كفوفك من بعض وبعّدهم'],['portal','بوابة','اعمل إطار بالإبهام والسبابة في إيديك الاتنين'],
['hole','ثقب أسود','كفك بيبلع الصورة اللي حواليه'],['cloak','إخفاء','اتحرك يمين وشمال لحد ما يحفظ الخلفية، وبعدها تختفي'],['clones','نسخ','اتحرك، ونسخك هتيجي وراك متأخرة'],['draw','رسم','لمّ الإبهام والسبابة وارسم في الهوا. إبهام لتحت يمسح'],
['music','مزيكا','المس إبهامك بأي صباع، كل صباع نغمة'],['holo','هولوجرام','جسمك بقى إشارة'],['face','وش رقمي','افتح بوقك'],['spark','شرار','حرّك صوابعك بسرعة'],['heat','حراري','كاميرا حرارية تقريبية'],['mist','ضباب','ابعد الضباب بإيدك'],['rain','مطر','امسح الإزاز بإيدك'],['hud','تتبّع','بيقرا حركة إيدك']];
const SH=['xray','fire','portal','cloak','clones','hole','holo','heat','mist','rain'],BODY=['cloak','clones','holo','heat'];
const COL={'#9fe3ff':'أزرق','#ff5a3c':'أحمر','#c7ff4a':'ليموني','#ff7ad9':'وردي','#ffffff':'أبيض'};
const GN={Closed_Fist:'قبضة',Open_Palm:'كف مفتوح',Pointing_Up:'إشارة لفوق',Thumb_Down:'إبهام لتحت',Thumb_Up:'إبهام لفوق',Victory:'نصر',ILoveYou:'روك'};
const CH=[[0,1,2,3,4],[0,5,6,7,8],[0,9,10,11,12],[0,13,14,15,16],[0,17,18,19,20]],TIPS=[4,8,12,16,20];
const on=new Set(['xray']);let color='#9fe3ff',rgb=[.62,.89,1],power=1,mix=false,W=1280,H=720,mirror=1,facing='user';
const out=$('view'),cx=out.getContext('2d'),gc=document.createElement('canvas');
const gl=gc.getContext('webgl2',{alpha:false,preserveDrawingBuffer:true});
const pad=document.createElement('canvas'),pc=pad.getContext('2d');

const mk=()=>({k:0,seen:0,pts:Array.from({length:21},()=>({x:0,y:0,vx:0,vy:0})),s:.2,g:'',gh:'',gt:0,fired:'',pinch:[0,0,0,0],last:null,side:0});
const hands=[mk(),mk()];
// الواجهة اللي أوضاع modes.js بتستخدمها
const HFX=window.HFX={mode:'play',modes:{},hands,out,pad,X:p=>X(p),palm:h=>palm(h),vis:()=>vis(),note:i=>note(i),hint:(s,m)=>hint(s,m),line:(...a)=>line(...a),neon:(...a)=>neon(...a),get W(){return W},get H(){return H},get cam(){return gc},
 wantFace:false,wantBody:false,back:0,FX,get faces(){return faces},get ac(){return ac},get bus(){return bus},get cur(){return cur},need:()=>{if(V)need()},show:(b,n)=>show(b,n),flash:()=>$('flash').animate([{opacity:.9},{opacity:0}],350),
 setBack(c){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx.g);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)},setFx(l){on.clear();l.forEach(k=>on.add(k));paint();if(V)need()},restore(){this.setFx([cur])},clearPad(){pc.clearRect(0,0,W,H)}};

// ---------- WebGL ----------
let P={},tx={},fb={},hist=[],hi=0,lastHist=0,bgi=0;
function prog(fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}}
function tex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
function target(w,h){const t=tex(w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h}}
function initGL(){if(!gl)throw Error('WebGL2');P={i:prog(FS_IN),c:prog(FS_COPY),b:prog(FS_BG),m:prog(FS)};const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);tx.g=tex(1,1);tx.v=tex(1,1);tx.m=tex(1,1)}
let maxSide=1280,slow=0;function resize(w,h){const s=Math.min(1,maxSide/Math.max(w,h));w=Math.round(w*s/2)*2;h=Math.round(h*s/2)*2;W=w;H=h;for(const c of[out,gc,pad]){c.width=w;c.height=h}
 for(const o of[fb.f,fb.b0,fb.b1,...hist])if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}
 fb={f:target(w,h),b0:target(w,h),b1:target(w,h)};hist=[...Array(24)].map(()=>target(w>>1,h>>1));fit()}
const fit=()=>out.classList.toggle('fit',(innerWidth>innerHeight)!==(W>H));addEventListener('resize',fit);
function pass(pr,dst,texs,set){gl.useProgram(pr.p);gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k]);gl.uniform1i(pr.u[k],i++)}set&&set(pr.u);gl.drawArrays(gl.TRIANGLES,0,3)}

// ---------- الموديلات ----------
let V,FL,rec,seg,face,busy={},buf={},src,stream,started=false;
const SIZE={'models/gesture.bin':8373440,'lib/vision_wasm_internal.wasm':13793926};
async function get(u,prg){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),a=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;prg&&prg(n)}const b=new Uint8Array(n);let o=0;for(const x of a){b.set(x,o);o+=x.length}return b}
async function make(C,buf,opt){let e;for(const delegate of['GPU','CPU'])try{return await C.createFromOptions(FL,{baseOptions:{modelAssetBuffer:buf.slice(),delegate},runningMode:'VIDEO',...opt})}catch(x){e=x}throw e}
let loading;
function load(){return loading??=(async()=>{const got={},tot=Object.values(SIZE).reduce((a,b)=>a+b);$('prog').hidden=false;const pr=k=>n=>{got[k]=n;$('prog').value=Object.values(got).reduce((a,b)=>a+b,0)/tot};
 const ks=Object.keys(SIZE),[mod,g,w]=await Promise.all([import('./lib/vision.js'),...ks.map(k=>get(k,pr(k)))]);V=mod;
 let wasmBinaryPath=new URL(ks[1],document.baseURI).href;const bu=URL.createObjectURL(new Blob([w],{type:'application/wasm'}));try{await(await fetch(bu)).arrayBuffer();wasmBinaryPath=bu}catch{}
 FL={wasmLoaderPath:new URL('lib/vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath};
 rec=await make(V.GestureRecognizer,g,{numHands:2,minHandDetectionConfidence:.5,minTrackingConfidence:.5});$('prog').hidden=true})().catch(e=>{loading=null;$('prog').hidden=true;throw e})}
async function need(){const want=[];if(!seg&&!busy.s&&(HFX.wantBody||BODY.some(k=>on.has(k))))want.push(['s','models/body.bin','ImageSegmenter',{outputConfidenceMasks:true,outputCategoryMask:false}]);if(!face&&!busy.f&&(HFX.wantFace||on.has('face')))want.push(['f','models/face.bin','FaceLandmarker',{numFaces:2}]);
 for(const[k,u,c,o]of want){busy[k]=1;hint('بحمّل التأثير...',1e4);try{const m=await make(V[c],await get(u),o);if(k=='s')seg=m;else face=m;HFX.mode=='play'?showHint():hint('جاهز',1200)}catch(e){console.error(e);hint('التأثير ده محمّلش. اختاره تاني',4000);busy[k]=0}}}

// ---------- المصدر ----------
function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null}
async function camera(){stop();if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});
 stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30},facingMode:facing}});const v=document.createElement('video');v.muted=v.playsInline=true;v.srcObject=stream;await v.play();mirror=facing=='user'?1:0;return v}
async function begin(getSrc,btn){$('msg').textContent='';if(btn)btn.disabled=true;audio();try{const s=await getSrc();src=s;await load();resize(s.videoWidth||s.naturalWidth,s.videoHeight||s.naturalHeight);started=true;$('start').hidden=true;$('ui').hidden=$('top').hidden=false;$('flip').hidden=!stream;for(const h of hands)h.k=0;need();HFX.mode=='play'?showHint():0;HFX.ready?.()}
 catch(e){console.error(e);if(!started)src=null;stop();const n=e.name;$('msg').textContent=n=='NotAllowedError'?'الكاميرا مقفولة هنا. اسمح بيها من المتصفح، ولو فاتح من تطبيق Claude افتح اللينك في كروم على الكمبيوتر.':n=='NotFoundError'?'مفيش كاميرا متوصلة. وصّل واحدة أو جرّب بصورة.':n=='NotReadableError'?'الكاميرا مستخدمة في برنامج تاني. اقفله وجرّب تاني.':'التحميل موقفش صح. اتأكد من النت وجرّب تاني.'}
 if(btn)btn.disabled=false}
$('cam').onclick=()=>begin(camera,$('cam'));
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;begin(async()=>{stop();mirror=0;const u=URL.createObjectURL(f);if(f.type.startsWith('image')){const i=new Image;i.src=u;await i.decode();return i}const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=u;await v.play();return v})};

// ---------- تتبع الإيدين ----------
const waves=[{x:0,y:0,t:-9},{x:0,y:0,t:-9}];let wi=0,faces=[],lastV=-1,ts=0,maskW=0;
function track(now){const isV=src.tagName=='VIDEO';if(isV&&(src.readyState<2||src.currentTime===lastV))return false;lastV=src.currentTime;ts=Math.max(ts+1,Math.round(now));
 const r=rec.recognizeForVideo(src,ts),a=W/H,ds=r.landmarks.map((l,i)=>({p:l.map(q=>({x:(mirror?1-q.x:q.x)*a,y:q.y})),g:r.gestures[i]?.[0]?.categoryName||'',w:r.worldLandmarks[i],hd:r.handedness[i]?.[0]?.categoryName||''}));
 // المطابقة مع الإيد اللي كانت في نفس المكان عشان ميتبدلوش
 const free=new Set([0,1]);ds.map(d=>({d,c:[0,1].map(i=>hands[i].k>.05?dist(hands[i].pts[9],d.p[9]):5+(i==(d.p[9].x>a/2?1:0)?0:.1))})).sort((x,y)=>Math.min(...x.c)-Math.min(...y.c)).forEach(({d,c})=>{const i=[...free].sort((x,y)=>c[x]-c[y])[0];if(i===undefined)return;free.delete(i);const h=hands[i],fresh=h.k<.05,dt=Math.max(.008,(now-h.seen)/1000);
  const size=Math.max(dist(d.p[0],d.p[9]),dist(d.p[5],d.p[17])*1.25,.03);h.s=fresh?size:mixn(h.s,size,.35);
  h.pts.forEach((o,j)=>{const n=d.p[j];if(fresh){o.x=n.x;o.y=n.y;o.vx=o.vy=0;return}const m=Math.hypot(n.x-o.x,n.y-o.y),al=cl(.28+m*22,.28,.95),x=mixn(o.x,n.x,al),y=mixn(o.y,n.y,al);o.vx=mixn(o.vx,(x-o.x)/dt,.5);o.vy=mixn(o.vy,(y-o.y)/dt,.5);o.x=x;o.y=y});
  h.seen=now;h.w=d.w;h.hd=d.hd;gesture(h,d.g,now)});
 if(seg&&(HFX.wantBody||BODY.some(k=>on.has(k))))seg.segmentForVideo(src,ts,q=>{const m=q.confidenceMasks[0],f=m.getAsFloat32Array(),n=f.length,b=new Uint8Array(n);for(let i=0;i<n;i++)b[i]=f[i]*255;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx.m);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,m.width,m.height,0,gl.RED,gl.UNSIGNED_BYTE,b);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);maskW=m.width});
 faces=face&&(HFX.wantFace||on.has('face'))?face.detectForVideo(src,ts).faceLandmarks.map(f=>f.map(q=>({x:(mirror?1-q.x:q.x)*W,y:q.y*H}))):[];return true}
function gesture(h,g,now){if(g=='None')g='';if(g&&g!==h.g){if(HFX.mode=='play'&&h.g=='Closed_Fist'&&g=='Open_Palm'&&now-h.gt>180){const p=palm(h);waves[wi]={x:p.x,y:p.y,t:now};wi^=1}h.g=g;h.gt=now;h.fired=''}h.gh=g;h.gs=g?now:h.gs;
 if(HFX.mode=='play'&&!h.fired&&g===h.g&&now-h.gt>750&&src.tagName=='VIDEO'){h.fired=g;if(g=='ILoveYou')step(1);if(g=='Victory')shoot(3);if(g=='Thumb_Down'){pc.clearRect(0,0,W,H);hint('اتمسح',1200)}}}
const palm=h=>({x:(h.pts[0].x+h.pts[5].x+h.pts[17].x+h.pts[9].x)/4,y:(h.pts[0].y+h.pts[5].y+h.pts[17].y+h.pts[9].y)/4}),X=p=>[p.x*H,p.y*H],vis=()=>hands.filter(h=>h.k>.05);

// ---------- الرسم فوق الصورة ----------
const rgba=a=>`rgba(${rgb.map(x=>x*255|0)},${a})`;
function line(c,ps,w,s){c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=w;c.strokeStyle=s;c.stroke()}
function neon(c,ps,w,a=1){line(c,ps,w*5,rgba(.10*a));line(c,ps,w*2.4,rgba(.28*a));line(c,ps,w,rgba(.9*a));line(c,ps,w*.4,`rgba(255,255,255,${.9*a})`)}
// عضمة واحدة: طرفين عراض ووسط رفيع، والحواف أنور من النص زي الأشعة الحقيقية
function bone(c,a,b,w0,w1,tip){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<2)return;const g=Math.min(L*.07,w0*.3),l=L-g*2,m=Math.min(w0,w1)*.52;c.save();c.translate(a[0],a[1]);c.rotate(Math.atan2(dy,dx));c.translate(g,0);
 const e=tip?w1*.55:w1;c.beginPath();c.moveTo(w0*.12,-w0*.5);c.bezierCurveTo(l*.2,-w0*.5,l*.25,-m*.5,l*.5,-m*.5);c.bezierCurveTo(l*.78,-m*.5,l*.8,-e*.5,l-e*.18,-e*.5);c.bezierCurveTo(l+e*.16,-e*.42,l+e*.16,e*.42,l-e*.18,e*.5);c.bezierCurveTo(l*.8,e*.5,l*.78,m*.5,l*.5,m*.5);c.bezierCurveTo(l*.25,m*.5,l*.2,w0*.5,w0*.12,w0*.5);c.bezierCurveTo(-w0*.12,w0*.3,-w0*.12,-w0*.3,w0*.12,-w0*.5);
 const q=c.createLinearGradient(0,-w0*.5,0,w0*.5);q.addColorStop(0,'#e2f3fbe0');q.addColorStop(.35,'#a9c7d6a0');q.addColorStop(.5,'#8fb0c288');q.addColorStop(.65,'#a9c7d6a0');q.addColorStop(1,'#e2f3fbe0');c.fillStyle=q;c.fill();
 c.save();c.clip();for(const[x,r]of[[0,w0],[l,e]]){const z=c.createRadialGradient(x,0,0,x,0,r*.95);z.addColorStop(0,'#f4fbffb8');z.addColorStop(1,'#f4fbff00');c.fillStyle=z;c.fillRect(x-r,-r,r*2,r*2)}c.restore();
 c.lineWidth=Math.max(1,w0*.07);c.strokeStyle='#f3fbffd8';c.stroke();c.restore()}
function skeleton(c,h){const p=h.pts.map(X),s=h.s*H,k=.92*h.k,wr=p[0],md=p[9],L=Math.hypot(md[0]-wr[0],md[1]-wr[1])||1,u=[(md[0]-wr[0])/L,(md[1]-wr[1])/L];let n=[-u[1],u[0]];if((p[5][0]-p[17][0])*n[0]+(p[5][1]-p[17][1])*n[1]<0)n=[-n[0],-n[1]];
 const wide=Math.max(.35,Math.hypot(p[5][0]-p[17][0],p[5][1]-p[17][1])/s/.75),at=(x,y)=>[wr[0]+u[0]*x*s+n[0]*y*s*wide,wr[1]+u[1]*x*s+n[1]*y*s*wide];
 c.save();c.globalAlpha=k*Math.min(1,power);c.globalCompositeOperation='screen';c.shadowColor='#8fd0ee';c.shadowBlur=s*.05;
 bone(c,at(-1.5,.17),at(-.05,.16),s*.17,s*.27);bone(c,at(-1.5,-.18),at(-.05,-.19),s*.17,s*.16);
 for(const[x,y,a,b,r]of[[.06,.19,.085,.07,.5],[.07,.03,.08,.075,0],[.08,-.12,.07,.075,0],[.13,-.17,.04,.045,0],[.22,.25,.075,.065,.4],[.22,.13,.05,.055,0],[.21,.01,.08,.065,0],[.21,-.14,.08,.07,-.2]]){const q=at(x,y);c.beginPath();c.ellipse(q[0],q[1],a*s,b*s*Math.min(1,wide+.1),Math.atan2(u[1],u[0])+r,0,TAU);const z=c.createRadialGradient(q[0],q[1],0,q[0],q[1],a*s);z.addColorStop(0,'#9dbccb80');z.addColorStop(1,'#dff2fbd0');c.fillStyle=z;c.fill();c.lineWidth=Math.max(1,s*.008);c.strokeStyle='#f3fbffb0';c.stroke()}
 bone(c,p[1],p[2],s*.145,s*.14);bone(c,p[2],p[3],s*.13,s*.115);bone(c,p[3],p[4],s*.115,s*.1,1);
 [[5,.17],[9,.05],[13,-.08],[17,-.19]].forEach(([i,y],j)=>{const f=[1,1.04,.95,.85][j];bone(c,at(.3,y),p[i],s*.125*f,s*.145*f);bone(c,p[i],p[i+1],s*.125*f,s*.115*f);bone(c,p[i+1],p[i+2],s*.108*f,s*.098*f);bone(c,p[i+2],p[i+3],s*.094*f,s*.085*f,1)});c.restore()}
function box(c,h,label){const xs=h.pts.map(p=>p.x*H),ys=h.pts.map(p=>p.y*H),m=h.s*H*.28,x=Math.min(...xs)-m,y=Math.min(...ys)-m,w=Math.max(...xs)-x+m,z=Math.max(...ys)-y+m,l=Math.min(w,z)*.1;c.save();c.globalAlpha=h.k;for(const[a,b,i,j]of[[x,y,1,1],[x+w,y,-1,1],[x,y+z,1,-1],[x+w,y+z,-1,-1]])line(c,[[a+l*i,b],[a,b],[a,b+l*j]],3,'#edf5f5');c.setLineDash([2,6]);c.lineWidth=1;c.strokeStyle='#edf5f580';c.strokeRect(x,y,w,z);c.setLineDash([]);if(label){c.font='600 19px "Readex Pro",Tahoma';c.textAlign='center';c.fillStyle='#08090ac0';const t=c.measureText(label).width+22;c.fillRect(x+w/2-t/2,Math.max(y,40)-38,t,30);c.fillStyle='#fff';c.fillText(label,x+w/2,Math.max(y,40)-16)}c.restore()}
function bolt(c,a,b,j,w){let s=[a,b];for(let i=0;i<5;i++){const n=[s[0]];for(let k=1;k<s.length;k++){const p=s[k-1],q=s[k];n.push([(p[0]+q[0])/2+(Math.random()-.5)*j,(p[1]+q[1])/2+(Math.random()-.5)*j],q)}s=n;j*=.52}neon(c,s,w)}
function orb(c,x,y,r,t){c.save();c.globalCompositeOperation='lighter';let g=c.createRadialGradient(x,y,0,x,y,r*2.6);g.addColorStop(0,rgba(.6));g.addColorStop(.35,rgba(.22));g.addColorStop(1,rgba(0));c.fillStyle=g;c.fillRect(x-r*3,y-r*3,r*6,r*6);g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.35,rgba(.85));g.addColorStop(.85,rgba(.25));g.addColorStop(1,rgba(0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
 for(let i=0;i<4;i++){c.beginPath();c.ellipse(x,y,r*(1.05+.1*i),r*(.25+.2*Math.abs(Math.sin(t*.9+i))),t*(i%2?1:-1)*.8+i,0,TAU);c.lineWidth=2;c.strokeStyle=rgba(.55);c.stroke()}
 for(let i=0;i<5;i++){const a=Math.random()*TAU;bolt(c,[x,y],[x+Math.cos(a)*r*1.35,y+Math.sin(a)*r*1.35],r*.5,1.4)}c.restore()}
const parts=[];function emit(x,y,vx,vy,l,s){if(parts.length<900)parts.push({x,y,vx,vy,l,m:l,s})}
function drawParts(c,dt){c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=parts.length;i--;){const p=parts[i];p.l-=dt;if(p.l<=0){parts[i]=parts[parts.length-1];parts.pop();continue}p.vy+=420*dt;p.vx*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=p.l/p.m;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.lineWidth=p.s*a+.5;c.strokeStyle=a>.7?`rgba(255,255,255,${a})`:rgba(a);c.stroke()}c.restore()}
const pin=(h,t)=>dist(h.pts[4],h.pts[t])/h.s;

// ---------- صوت ----------
let ac,bus,rd;function audio(){try{if(!ac){ac=new AudioContext;bus=ac.createDynamicsCompressor();const d=ac.createDelay(1),f=ac.createGain();d.delayTime.value=.27;f.gain.value=.32;bus.connect(ac.destination);bus.connect(d);d.connect(f);f.connect(d);f.connect(ac.destination);rd=ac.createMediaStreamDestination();bus.connect(rd);f.connect(rd)}ac.resume()}catch{}}
function note(i){if(!ac)return;const f=220*2**([0,3,5,7,12,15,17,19][i]/12),t=ac.currentTime;[[1,.22,'triangle'],[2.005,.07,'sine'],[3.01,.03,'sine']].forEach(([m,v,ty])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+1.6/m);o.connect(g);g.connect(bus);o.start(t);o.stop(t+1.7)})}
const rings=[],strum=[0,0,0,0,0];

function overlay(c,now,dt,fresh){const t=now/1000,hs=vis(),two=hs.length==2;c.lineJoin=c.lineCap='round';
 if(on.has('xray'))hs.forEach(h=>{skeleton(c,h);box(c,h)});
 if(on.has('orb')){if(two&&dist(palm(hs[0]),palm(hs[1]))<1.25){const a=X(palm(hs[0])),b=X(palm(hs[1])),d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],r=cl(d*.24,18,H*.24)*power*(1+.04*Math.sin(t*14));orb(c,...m,r,t);c.save();c.globalCompositeOperation='lighter';hs.forEach(h=>TIPS.forEach(i=>{if(Math.random()<.55)bolt(c,X(h.pts[i]),m,d*.22,1.8)}));c.restore()}
  else hs.forEach(h=>{const p=X(palm(h)),r=h.s*H*.34*power;orb(c,p[0],p[1],r*(h.g=='Closed_Fist'?.45:1),t);c.save();c.globalCompositeOperation='lighter';TIPS.forEach(i=>Math.random()<.4&&bolt(c,X(h.pts[i]),p,r*.7,1.5));c.restore()})}
 if(on.has('draw')){hs.forEach(h=>{const d=pin(h,8),m={x:(h.pts[4].x+h.pts[8].x)/2,y:(h.pts[4].y+h.pts[8].y)/2},p=X(m);const was=h.pen;h.pen=h.pen?d<.38:d<.25;if(h.pen&&!was)HFX.onPen?.();if(h.pen&&fresh){if(h.last){pc.lineCap='round';const w=6*power;line(pc,[h.last,p],w*3,rgba(.14));line(pc,[h.last,p],w,rgba(1));line(pc,[h.last,p],w*.4,'#fff')}h.last=p}if(!h.pen)h.last=null;c.beginPath();c.arc(p[0],p[1],h.pen?7*power:14,0,TAU);c.lineWidth=3;c.strokeStyle='#fff';h.pen?(c.fillStyle='#fff',c.fill()):c.stroke()});c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.35;c.filter='blur(9px)';c.drawImage(pad,0,0);c.restore();c.drawImage(pad,0,0)}
 if(on.has('music')){c.save();c.globalCompositeOperation='lighter';hands.forEach((h,hi)=>{if(h.k<.05)return;[8,12,16,20].forEach((i,j)=>{const d=pin(h,i),hit=d<.24;if(hit&&!h.pinch[j]){const m=X(h.pts[i]);note(hi*4+j);rings.push({x:m[0],y:m[1],t:0});strum[j+1]=1}h.pinch[j]=hit||(h.pinch[j]&&d<.36)?1:0;const a=X(h.pts[4]),b=X(h.pts[i]);neon(c,[a,b],h.pinch[j]?4:1.2,h.pinch[j]?1:.45)})});
  if(two)TIPS.forEach((i,j)=>{const a=X(hs[0].pts[i]),b=X(hs[1].pts[i]),ps=[],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;for(let k=0;k<=36;k++){const q=k/36,w=Math.sin(q*Math.PI)*Math.sin(q*Math.PI*(4+j)+t*28)*(4+34*strum[j])*power;ps.push([mixn(a[0],b[0],q)+nx*w,mixn(a[1],b[1],q)+ny*w])}neon(c,ps,2)});
  strum.forEach((s,i)=>strum[i]=s*Math.exp(-dt*3));for(let i=rings.length;i--;){const r=rings[i];r.t+=dt;if(r.t>.9){rings.splice(i,1);continue}c.beginPath();c.arc(r.x,r.y,20+r.t*230,0,TAU);c.lineWidth=7*(1-r.t);c.strokeStyle=rgba(1-r.t/.9);c.stroke()}c.restore()}
 if(on.has('spark'))hs.forEach(h=>TIPS.forEach(i=>{const p=h.pts[i],sp=Math.hypot(p.vx,p.vy),n=cl(sp*5*power,.6,14);for(let k=0;k<n;k++){const a=Math.random()*TAU,v=60+Math.random()*190;emit(p.x*H,p.y*H,p.vx*H*.45+Math.cos(a)*v,p.vy*H*.45+Math.sin(a)*v,.35+Math.random()*.8,2+Math.random()*3)}}));
 if(parts.length)drawParts(c,dt);
 if(on.has('face')&&V)faces.forEach(f=>{const FLm=V.FaceLandmarker,dr=(set,w,s)=>{c.beginPath();for(const e of set){const a=f[e.start],b=f[e.end];c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)}c.lineWidth=w;c.strokeStyle=s;c.stroke()};c.save();c.globalCompositeOperation='lighter';dr(FLm.FACE_LANDMARKS_TESSELATION,1,rgba(.34*power));dr(FLm.FACE_LANDMARKS_CONTOURS,6,rgba(.2));dr(FLm.FACE_LANDMARKS_CONTOURS,2,rgba(.95));
  const fh=dist(f[10],f[152]),open=dist(f[13],f[14])/fh,sy=mixn(f[10].y,f[152].y,(Math.sin(t*1.8)+1)/2);const g=c.createLinearGradient(0,sy-fh*.1,0,sy+fh*.1);g.addColorStop(0,rgba(0));g.addColorStop(.5,rgba(.4));g.addColorStop(1,rgba(0));c.fillStyle=g;c.fillRect(f[234].x-9,sy-fh*.1,f[454].x-f[234].x+18,fh*.2);
  if(open>.09){const nx=f[1].x-(f[234].x+f[454].x)/2;for(const i of[468,473]){const e=f[i];neon(c,[[e.x,e.y],[e.x+nx*22,e.y+H*(nx?.9:1.1)]],10+Math.sin(t*50)*2);orb(c,e.x,e.y,fh*.05,t)}}c.restore()});
 if(on.has('hud')){hs.forEach(h=>{const n=[8,12,16,20].filter(i=>dist(h.pts[i],h.pts[0])>dist(h.pts[i-2],h.pts[0])*1.08).length+(dist(h.pts[4],h.pts[17])>dist(h.pts[3],h.pts[17])*1.06?1:0);CH.forEach(q=>line(c,q.map(i=>X(h.pts[i])),2,rgba(.9)));h.pts.forEach(p=>{const q=X(p);c.fillStyle='#fff';c.fillRect(q[0]-4,q[1]-4,8,8)});box(c,h,`${GN[h.gh]||'إيد'} · ${n} صوابع`)});if(two){const a=X(palm(hs[0])),b=X(palm(hs[1]));c.setLineDash([8,8]);line(c,[a,b],2,'#fff');c.setLineDash([]);c.font='600 22px "Readex Pro",Tahoma';c.textAlign='center';c.fillStyle='#fff';c.fillText((dist(palm(hs[0]),palm(hs[1]))/((hs[0].s+hs[1].s)/2)*9|0)+' سم تقريبًا',(a[0]+b[0])/2,(a[1]+b[1])/2-14)}}
 // حلقة تقدم وإنت مثبّت حركة تحكم
 if(HFX.mode=='play'&&src?.tagName=='VIDEO')hs.forEach(h=>{if(['ILoveYou','Victory','Thumb_Down'].includes(h.gh)&&!h.fired){const p=X(palm(h));c.beginPath();c.arc(p[0],p[1],38,-TAU/4,-TAU/4+TAU*cl((now-h.gt)/750,0,1));c.lineWidth=7;c.strokeStyle='#fff';c.stroke()}})}

// ---------- الحلقة الرئيسية ----------
let prev=performance.now(),fps=0,qk=0,Q=new Float32Array(8),tick=0;
const demo=(()=>{const P=[[0,0],[.3,-.14],[.52,-.36],[.68,-.58],[.82,-.76],[.27,-.93],[.35,-1.32],[.39,-1.56],[.42,-1.78],[.02,-1],[.03,-1.46],[.03,-1.74],[.03,-1.98],[-.2,-.93],[-.27,-1.33],[-.31,-1.58],[-.34,-1.79],[-.4,-.79],[-.53,-1.08],[-.6,-1.26],[-.66,-1.43]];return(h,x,y,s,m,t)=>{h.k=1;h.s=s;P.forEach(([a,b],i)=>{const r=m*.12+Math.sin(t*.7+m)*.07,f=1+Math.sin(t*1.1+i)*.012*(i%4);a*=m;a+=Math.sin(t*.9+i*.6)*.02*Math.hypot(a,b);b*=f;h.pts[i].x=x+(a*Math.cos(r)-b*Math.sin(r))*s;h.pts[i].y=y+(a*Math.sin(r)+b*Math.cos(r))*s})}})();
function idle(t){const w=innerWidth,h=innerHeight;if(out.width!=w||out.height!=h){out.width=w;out.height=h}W=w;H=h;cx.fillStyle='#08090a';cx.fillRect(0,0,w,h);const g=cx.createRadialGradient(w/2,h*.4,0,w/2,h*.4,Math.max(w,h)*.6);g.addColorStop(0,'#1d3038');g.addColorStop(1,'#08090a');cx.fillStyle=g;cx.fillRect(0,0,w,h);const a=w/h,s=Math.min(.215,a*.21);demo(hands[0],a/2-Math.min(a*.25,.48),.5,s,-1,t);demo(hands[1],a/2+Math.min(a*.25,.48),.5,s,1,t+2);
 for(const q of hands){cx.save();cx.lineCap=cx.lineJoin='round';cx.globalCompositeOperation='lighter';for(const w2 of[.32,.24,.18]){cx.beginPath();for(const ch of[...CH,[5,9,13,17]])ch.forEach((i,k)=>{const p=X(q.pts[i]);k?cx.lineTo(...p):cx.moveTo(...p)});cx.lineWidth=w2*s*H;cx.strokeStyle='#5f9ab018';cx.stroke()}cx.restore();skeleton(cx,q)}}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-prev)/1000);prev=now;const t=now/1000;
 if(!started){if(!matchMedia('(prefers-reduced-motion:reduce)').matches||!tick++)idle(t);return}
 try{const fresh=track(now);const real=performance.now();for(const h of hands){const live=now-h.seen<(src.tagName=='IMG'?1e3:220);h.k=cl(h.k+(live?dt*8:-dt*7),0,1)}
 if(fresh){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx.v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);pass(P.i,fb.f,{uV:tx.v,uM:tx.m},u=>gl.uniform1f(u.uMir,mirror));
  if((on.has('cloak')||on.has('holo'))&&maskW){const a=bgi?fb.b1:fb.b0,b=bgi?fb.b0:fb.b1;pass(P.b,b,{uF:fb.f.t,uB:a.t});bgi^=1}
  if(on.has('clones')&&now-lastHist>60){lastHist=now;hi=(hi+1)%24;pass(P.c,hist[hi],{uF:fb.f.t})}}
 const hs=vis(),qq=hs.length==2&&on.has('portal');qk=cl(qk+(qq?dt*5:-dt*6),0,1);if(qq){const[a,b]=hs[0].pts[8].x<hs[1].pts[8].x?hs:[hs[1],hs[0]];[a.pts[8],b.pts[8],b.pts[4],a.pts[4]].forEach((p,i)=>{Q[i*2]=p.x;Q[i*2+1]=p.y})}
 const R=n=>hist[(hi-n+24)%24].t;pass(P.m,null,{uF:fb.f.t,uB:(bgi?fb.b1:fb.b0).t,uH0:R(5),uH1:R(11),uH2:R(20),uG:tx.g},u=>{gl.uniform1f(u.uT,t%1000);gl.uniform1f(u.uA,W/H);gl.uniform1f(u.uP,power);gl.uniform1f(u.back,maskW?HFX.back:0);gl.uniform3fv(u.uC,rgb);const L=[],D=[];for(const h of hands){h.pts.forEach((p,i)=>L.push(p.x,p.y,h.s*(i==0?.2:[5,9,13,17].includes(i)?.15:i<3?.14:TIPS.includes(i)?.075:.095)));const p=palm(h);D.push(p.x,p.y,h.s,h.k)}gl.uniform3fv(u.uL,L);gl.uniform4fv(u.uHand,D);gl.uniform3fv(u.uWave,waves.flatMap(w=>[w.x,w.y,(now-w.t)/1000]));gl.uniform2fv(u.uQ,Q);gl.uniform1f(u.uQk,qk);for(const k of SH)gl.uniform1f(u[k],on.has(k)?1:0)});
 cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.drawImage(gc,0,0);const md=HFX.modes[HFX.mode];md?.under?.(cx);overlay(cx,now,dt,fresh);md?.draw?.(cx,now,dt,fresh);
 }catch(e){if(!frame.err){frame.err=1;console.error(e);hint('حصلت مشكلة في التأثير. جرّب تأثير تاني',5000)}}
 fps=mixn(fps,1/Math.max(dt,.001),.06);
 // جهاز بطيء: قلل الدقة مرة واحدة
 slow=fps<17?slow+dt:0;if(slow>4&&maxSide>900&&!mr&&!on.has('draw')){maxSide=800;resize(W,H)}if(++tick%20==0)$('stat').textContent=`${Math.round(fps)} إطار في الثانية · ${['مفيش إيد','إيد واحدة','إيدين'][vis().length]}`}

// ---------- الواجهة ----------
let ht;function hint(s,ms=4200){const h=$('hint');h.textContent=s;h.style.opacity=1;clearTimeout(ht);ht=setTimeout(()=>h.style.opacity=0,ms)}
let cur='xray';const showHint=()=>hint(FX.find(f=>f[0]==cur)[2]);
function paint(){for(const b of $('fx').children)b.setAttribute('aria-pressed',on.has(b.dataset.k))}
function pick(k){frame.err=0;cur=k;if(mix){on.has(k)?on.delete(k):on.add(k)}else{on.clear();on.add(k)}if(k=='cloak'&&fb.b0)for(const b of[fb.b0,fb.b1]){gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.clear(gl.COLOR_BUFFER_BIT)}paint();$('fx').querySelector(`[data-k=${k}]`).scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});showHint();if(V)need()}
const step=d=>{const i=FX.findIndex(f=>f[0]==cur),was=mix;mix=false;pick(FX[(i+d+FX.length)%FX.length][0]);mix=was};
$('fx').innerHTML=FX.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('');$('fx').onclick=e=>{const b=e.target.closest('button');b&&pick(b.dataset.k)};
$('cols').innerHTML=Object.entries(COL).map(([c,n])=>`<button data-c="${c}" aria-label="${n}" style="--c:${c}"><i></i></button>`).join('');
function setCol(c){color=c;rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);document.documentElement.style.setProperty('--fx',c);for(const b of $('cols').children)b.setAttribute('aria-pressed',b.dataset.c==c)}
$('cols').onclick=e=>{const b=e.target.closest('button');b&&setCol(b.dataset.c)};
$('mix').onclick=()=>{mix=!mix;$('mix').classList.toggle('on',mix);$('mix').setAttribute('aria-pressed',mix);hint(mix?'اختار أكتر من تأثير مع بعض':'تأثير واحد كل مرة');if(!mix&&on.size>1){on.clear();on.add(cur);paint()}};
$('pow').oninput=e=>power=+e.target.value;
let blob,name,url,counting=false;const plain=!window.claude;let dl=null;if(!plain)window.claude.use?.('downloads').then(d=>dl=d);
function show(b,n){blob=b;name=n;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const v=b.type.startsWith('video'),m=document.createElement(v?'video':'img');m.src=url;if(v)m.controls=m.loop=true;else m.alt='الصورة اللي اتصورت';$('prev').replaceChildren(m);$('save').hidden=!plain&&!dl;$('save').textContent='احفظ';$('out').open||$('out').showModal()}
$('save').onclick=async()=>{if(dl){try{await dl.save({filename:name,data:blob});$('save').textContent='اتحفظت'}catch{$('save').textContent='متحفظتش، جرّب تاني'}}else{const a=document.createElement('a');a.href=url;a.download=name;a.click()}};
$('close').onclick=()=>$('out').close();$('out').onclose=()=>$('prev').replaceChildren();$('help').onclick=()=>$('hd').showModal();$('hc').onclick=()=>$('hd').close();
async function shoot(n=0){if(counting||!started||$('out').open)return;counting=true;for(;n>0;n--){$('count').textContent=n;await new Promise(r=>setTimeout(r,1000))}$('count').textContent='';$('flash').animate([{opacity:.9},{opacity:0}],350);out.toBlob(b=>{counting=false;b&&show(b,'hand-fx.png')},'image/png')}
let mr,t0,ti;function record(){if(mr){mr.stop();return}if(!window.MediaRecorder||!started)return hint('التسجيل مش مدعوم في المتصفح ده');const st=out.captureStream(30);rd?.stream.getAudioTracks().forEach(t=>st.addTrack(t));const ty=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t)),ch=[];try{mr=new MediaRecorder(st,{mimeType:ty,videoBitsPerSecond:9e6})}catch{return hint('التسجيل مش شغال هنا')}
 mr.ondataavailable=e=>e.data.size&&ch.push(e.data);mr.onstop=()=>{const m=mr.mimeType.split(';')[0];st.getVideoTracks().forEach(t=>t.stop());mr=null;clearInterval(ti);$('rec').classList.remove('on');$('recT').textContent='تسجيل';show(new Blob(ch,{type:m}),'hand-fx.'+(m=='video/mp4'?'mp4':'webm'))};mr.start(500);t0=Date.now();$('rec').classList.add('on');const f=()=>{const s=(Date.now()-t0)/1000|0;$('recT').textContent=`${s/60|0}:${String(s%60).padStart(2,0)}`};f();ti=setInterval(f,500)}
let mic=null;$('mic').onclick=async()=>{if(mic){mic.s.getTracks().forEach(t=>t.stop());mic.n.disconnect();mic=null}else try{audio();const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}),n=ac.createMediaStreamSource(s);n.connect(rd);mic={s,n};hint('المايك هيتسجل مع الفيديو')}catch(e){console.warn(e.name);hint('المايك مقفول. اسمح بيه من المتصفح')}$('mic').classList.toggle('on',!!mic);$('mic').setAttribute('aria-pressed',!!mic)};
$('shot').onclick=()=>shoot(stream?3:0);$('rec').onclick=record;
$('flip').onclick=async()=>{if(mr)return hint('وقّف التسجيل الأول');const old=facing;facing=facing=='user'?'environment':'user';try{src=await camera()}catch{facing=old;try{src=await camera()}catch{hint('الكاميرا وقفت. اعمل تحديث للصفحة',6000);return}}resize(src.videoWidth,src.videoHeight)};
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>hint('ملء الشاشة مش متاح هنا'));$('full').onclick=full;
const quiet=v=>document.body.classList.toggle('quiet',v);out.onclick=()=>quiet(false);
addEventListener('keydown',e=>{if(!started||/^(range|text|textarea)$/.test(e.target.type)||e.target.tagName=='SELECT'||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;const go=d=>HFX.mode=='play'?step(d):HFX.modes[HFX.mode].key?.(d);if(e.code=='Space'&&e.target.closest?.('button,label'))return;const f={ArrowLeft:()=>go(1),ArrowRight:()=>go(-1),KeyR:record,KeyF:full,KeyH:()=>quiet(!document.body.classList.contains('quiet')),Space:()=>shoot(stream?3:0)}[e.code];if(f){e.preventDefault();f()}});
setCol(color);paint();try{initGL()}catch(e){console.error(e);$('msg').textContent='المتصفح ده مش بيدعم WebGL2. جرّب كروم أو إيدج.';$('cam').disabled=$('file').disabled=true}
requestAnimationFrame(frame);
}
