// أوضاع الاستخدام المفيدة. كل وضع: open() يرسم اللوحة، draw() كل فريم، key() للأسهم.
{
const A=window.HFX,$=i=>document.getElementById(i),pn=$('panel'),cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('hfx.'+k))??d}catch{return d}},store=(k,v)=>{try{localStorage.setItem('hfx.'+k,JSON.stringify(v));return true}catch{return false}};
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};

// ---------- قياسات الإيد (من النقط ثلاثية الأبعاد) ----------
const sub=(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z],len=v=>Math.hypot(...v),d3=(a,b)=>len(sub(a,b));
const ang=(u,v)=>Math.acos(cl((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(len(u)*len(v)+1e-9),-1,1))*180/Math.PI;
const bend=(w,a,b,c)=>ang(sub(w[b],w[a]),sub(w[c],w[b]));
const FING=[5,9,13,17],flex=(w,m)=>bend(w,0,m,m+1)+bend(w,m,m+1,m+2)+bend(w,m+1,m+2,m+3);
const fist=w=>FING.reduce((s,m)=>s+flex(w,m),0)/4;
const spread=w=>ang(sub(w[8],w[5]),sub(w[20],w[17]));
const tilt=h=>Math.atan2(h.pts[9].x-h.pts[0].x,h.pts[0].y-h.pts[9].y)*180/Math.PI;
const count=w=>FING.filter(m=>bend(w,m,m+1,m+2)+bend(w,m+1,m+2,m+3)<65).length+(bend(w,1,2,3)+bend(w,2,3,4)<55&&d3(w[4],w[17])>d3(w[2],w[17])*1.12?1:0);
const main=hs=>hs.filter(h=>h.w).sort((a,b)=>b.s-a.s)[0];
function tag(c,t,x,y,bg='#08090ad8',fg='#fff',z=22){c.save();c.font=`600 ${z}px "Readex Pro",Tahoma`;c.direction='rtl';c.textAlign='center';const w=c.measureText(t).width+z;x=cl(x,w/2,A.W-w/2);c.fillStyle=bg;c.fillRect(x-w/2,y-z*1.05,w,z*1.5);c.fillStyle=fg;c.fillText(t,x,y);c.restore()}
function ring(c,x,y,r,k,s='#fff'){c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*k);c.lineWidth=7;c.strokeStyle=s;c.stroke()}
const bones=(c,h)=>[[0,1,2,3,4],[0,5,6,7,8],[5,9,13,17],[9,10,11,12],[13,14,15,16],[0,17,18,19,20]].forEach(q=>A.line(c,q.map(i=>A.X(h.pts[i])),3,'#ffffffb0'));

// ---------- ١) مدرّب التمارين ----------
const EX={fist:['فتح وقفل الكف','اقفل قبضتك على الآخر، وبعدين افرد صوابعك','°'],thumb:['لمس الإبهام للصوابع','المس بالإبهام السبابة، الوسطى، البنصر، الخنصر بالترتيب',''],spread:['فتح الصوابع عن بعض','باعد بين صوابعك على الآخر، وبعدين ضمّها','°'],tilt:['ميل الرسغ','ثبّت دراعك لفوق، وميّل كفك يمين وبعدين شمال','°']};
const LV={'.6':'خفيف','.8':'متوسط','1':'كامل'};
const R={ex:'fist',lv:.8,goal:10,reset(){Object.assign(R,{n:0,st:0,max:-1e9,min:1e9,roms:[],v:0,t0:0,done:false,say:''})},
 // بترجع true لما تكتمل عدّة
 step(h,now){if(R.done||!h?.w)return false;const w=h.w,L=R.lv;let ok=false;
  if(R.ex=='thumb'){const sc=d3(w[0],w[9]),q=[8,12,16,20][R.st],d=d3(w[4],w[q])/sc;R.p=cl(1-(d-.3)/.9,0,1);R.v=R.st;R.say='المس '+['السبابة','الوسطى','البنصر','الخنصر'][R.st];if(d<.3+(1-L)*.35){R.st++;A.note(R.st);if(R.st>3){R.st=0;ok=true;R.roms.push(4)}}}
  else{const raw=R.ex=='fist'?fist(w):R.ex=='spread'?spread(w):tilt(h);R.v=R.fresh?R.v*.6+raw*.4:raw;R.fresh=1;R.max=Math.max(R.max,R.v);R.min=Math.min(R.min,R.v);
   const[hi,lo]=R.ex=='fist'?[210*L,130-60*L]:R.ex=='spread'?[45*L,27*L]:[25*L,-25*L];
   R.p=R.st?cl((hi-R.v)/(hi-lo),0,1):cl((R.v-lo)/(hi-lo),0,1);R.say=R.ex=='fist'?(R.st?'افرد أكتر':'اقفل أكتر'):R.ex=='spread'?(R.st?'ضمّ صوابعك':'باعد أكتر'):(R.st?'ميّل شمال':'ميّل يمين');
   if(!R.st&&R.v>=hi)R.st=1;else if(R.st&&R.v<=lo){R.st=0;ok=true;R.roms.push(R.max-R.min);R.max=R.min=R.v}}
  if(ok){R.t0||=now;R.n++;R.hand=h.hd;if(R.n>=R.goal)R.finish()}return ok},
 finish(){if(!R.n||R.done)return;R.done=true;const l=load('log',[]);l.push({d:Date.now(),ex:R.ex,h:R.hand,n:R.n,lv:R.lv,rom:Math.round(R.roms.reduce((a,b)=>a+b,0)/R.roms.length)});R.saved=store('log',l.slice(-400))}};
R.reset();
A.modes.rehab={name:'تمارين',fx:['xray'],hint:'حط إيدك قدام الكاميرا وابدأ',
 open(){R.reset();R.fresh=0;const s=el('select',{id:'rex',ariaLabel:'التمرين'},...Object.entries(EX).map(([k,v])=>el('option',{value:k,textContent:v[0],selected:k==R.ex}))),l=el('select',{id:'rlv',ariaLabel:'المدى المطلوب'},...Object.entries(LV).map(([k,v])=>el('option',{value:k,textContent:'مدى '+v,selected:+k==R.lv})));
  s.onchange=()=>{R.ex=s.value;this.open()};l.onchange=()=>{R.lv=+l.value;this.open()};
  this.n=el('div',{className:'big'});this.say=el('p');this.bar=el('i');const again=el('button',{className:'main',textContent:'من الأول',onclick:()=>this.open()}),end=el('button',{textContent:'خلّصت',onclick:()=>{R.finish();this.log()}});this.h=el('div');
  pn.replaceChildren(el('h2',{textContent:'مدرّب تمارين الإيد'}),s,l,el('p',{textContent:EX[R.ex][1]}),this.n,el('div',{className:'meter'},this.bar),this.say,el('div',{className:'row'},again,end),this.h,el('p',{textContent:'القياس تقريبي ومش بديل عن أخصائي علاج طبيعي. لو حسيت بألم وقّف.'}));this.log();this.show()},
 show(){this.n.textContent=`${R.n} من ${R.goal}`;this.bar.style.width=(R.done?100:(R.p||0)*100)+'%';this.say.textContent=R.done?(R.saved?'برافو، التمرين اتسجل':'خلصت، بس المتصفح مانع الحفظ'):A.vis().length?R.say:'مش شايف إيدك'},
 log(){const u=EX[R.ex][2],l=load('log',[]).filter(x=>x.ex==R.ex),r=l.slice(-10);if(!r.length)return this.h.replaceChildren(el('p',{textContent:'تقدّمك هيظهر هنا بعد أول تمرين.'}));const f=x=>u?x.rom:x.n,m=Math.max(...r.map(f)),dt=x=>new Date(x.d).toLocaleDateString('ar-EG',{day:'numeric',month:'short'});
  const ch=el('div',{className:'hist'},...r.map(x=>{const b=el('div',{title:`${dt(x)}: ${f(x)}${u}، ${x.n} عدّات`});b.style.height=f(x)/m*100+'%';return b}));ch.setAttribute('role','img');ch.setAttribute('aria-label','آخر التمارين: '+r.map(x=>f(x)+u).join('، '));
  const cp=el('button',{textContent:'انسخ التقرير',onclick:async()=>{const t='تقرير تمارين الإيد (قياس تقريبي)\n'+load('log',[]).slice(-60).map(x=>`${new Date(x.d).toLocaleString('ar-EG')} | ${EX[x.ex][0]}${x.h?` | ${x.h=='Left'?'الشمال':'اليمين'}`:''} | ${x.n} عدّات | مدى ${LV[x.lv]}${EX[x.ex][2]?` | متوسط الحركة ${x.rom}°`:''}`).join('\n');try{await navigator.clipboard.writeText(t);cp.textContent='اتنسخ'}catch{cp.textContent='النسخ ممنوع هنا'}}});
  this.h.replaceChildren(el('p',{textContent:`${u?'متوسط مدى الحركة':'عدد العدّات'} في آخر ${r.length} تمرين. آخر مرة: ${f(r.at(-1))}${u}`}),ch,el('p',{textContent:`${dt(r[0])} ← ${dt(r.at(-1))}`}),cp)},
 draw(c,now,dt,fresh){const h=main(A.vis());if(fresh&&h){const was=R.done;if(R.step(h,now))A.note(R.n%8);if(R.done&&!was){[0,3,5,7].forEach((n,i)=>setTimeout(()=>A.note(n),i*130));this.log()}}this.show();
  if(h&&!R.done){const p=A.X(A.palm(h));ring(c,p[0],p[1],h.s*A.H*.75,R.p||0);if(R.ex=='thumb')ring(c,...A.X(h.pts[[8,12,16,20][R.st]]),20,1)}}};

// ---------- ٢) علّمه إشارة: k-NN على إيد واحدة ----------
const vec=h=>{const w=h.w,s=d3(w[0],w[9])||1,f=h.hd=='Left'?-1:1;return w.flatMap(p=>[(p.x-w[0].x)/s*f,(p.y-w[0].y)/s,(p.z-w[0].z)/s*.6].map(x=>Math.round(x*100)/100))};
const vd=(a,b)=>{let s=0;for(let i=0;i<63;i++)s+=(a[i]-b[i])**2;return Math.sqrt(s/21)};
const S={signs:load('signs',{}),classify(v){const a=[];for(const k in S.signs)for(const x of S.signs[k])a.push([vd(v,x),k]);a.sort((p,q)=>p[0]-q[0]);const t=a.slice(0,5);if(!t.length||t[0][0]>.22)return null;const k=t[0][1];return t.filter(x=>x[1]==k).length>=Math.min(4,t.length)?k:null}};
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ar-EG';const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ar'));if(v)u.voice=v;speechSynthesis.speak(u)}catch{}}
A.modes.sign={name:'علّمه إشارة',fx:[],hint:'اكتب معنى الإشارة وسجّلها، وبعدها هيتعرف عليها',txt:[],
 open(){this.rec=null;this.inp=el('input',{type:'text',id:'sname',maxLength:30,placeholder:'مثلًا: مياه',ariaLabel:'معنى الإشارة'});this.b=el('button',{className:'main',textContent:'سجّل الإشارة',onclick:()=>{const n=this.inp.value.trim();if(!n)return this.inp.focus();this.rec={n,t:performance.now()+3000,a:[]}}});this.inp.onkeydown=e=>e.key=='Enter'&&this.b.click();
  this.o=el('div',{className:'big'});this.o.style.fontSize='26px';this.l=el('div');pn.replaceChildren(el('h2',{textContent:'علّمه إشارتك'}),el('p',{textContent:'إيد واحدة وثابتة. لو الإشارة قريبة من غيرها سجّلها مرتين. بتتحفظ على جهازك.'}),this.inp,this.b,this.o,el('div',{className:'row'},el('button',{textContent:'انطق',onclick:()=>speak(this.txt.join(' '))}),el('button',{textContent:'امسح الجملة',onclick:()=>{this.txt=[];this.say()}})),this.l);this.say();this.list()},
 say(){this.o.textContent=this.txt.join(' ')||'...'},
 list(){this.l.replaceChildren(...Object.keys(S.signs).map(k=>el('div',{className:'sg'},el('span',{textContent:k}),el('button',{textContent:'شيل',ariaLabel:'شيل '+k,onclick:()=>{delete S.signs[k];store('signs',S.signs);this.list()}}))))},
 draw(c,now,dt,fresh){const h=main(A.vis());if(h)bones(c,h);const r=this.rec;if(r){const x=A.W/2,y=A.H*.2;if(now<r.t)tag(c,`جهّز "${r.n}" · ${Math.ceil((r.t-now)/1000)}`,x,y,undefined,undefined,34);else{tag(c,`ثبّت وحرّك إيدك حاجة بسيطة · ${r.a.length}/30`,x,y,undefined,undefined,34);if(h&&fresh)r.a.push(vec(h));if(r.a.length>=30||now-r.t>15000){this.rec=null;if(r.a.length>=15){S.signs[r.n]=[...(S.signs[r.n]||[]),...r.a].slice(-60);A.hint(store('signs',S.signs)?`اتعلمت "${r.n}"`:'اتعلمها، بس المتصفح مانع الحفظ');this.inp.value='';this.list()}else A.hint('مشفتش إيدك كفاية. جرّب تاني')}}return}
  if(!h){this.k=this.last=null;return}const k=fresh?S.classify(vec(h)):this.k;if(k!==this.k){this.k=k;this.t=now}if(!k){if(now-this.t>300)this.last=null;return}const p=A.X(A.palm(h));tag(c,k,p[0],p[1]-h.s*A.H*1.3,'#fff','#08090a',32);if(k!==this.last){ring(c,p[0],p[1],42,cl((now-this.t)/600,0,1));if(now-this.t>600){this.last=k;this.txt.push(k);this.txt=this.txt.slice(-12);this.say();speak(k)}}}};

// ---------- ٣) تشريح الإيد ----------
const FN=['الإبهام','السبابة','الوسطى','البنصر','الخنصر'],BN=[['عظام الرسغ',0,9,.13]];
FN.forEach((f,i)=>{const b=1+i*4;if(i){BN.push([`مشط ${f}`,0,b,.62],[`السلامية القريبة (${f})`,b,b+1,.5],[`السلامية الوسطى (${f})`,b+1,b+2,.5],[`السلامية البعيدة (${f})`,b+2,b+3,.5])}else BN.push([`مشط ${f}`,1,2,.5],[`السلامية القريبة (${f})`,2,3,.5],[`السلامية البعيدة (${f})`,3,4,.5])});
const at=(h,[,a,b,t])=>A.X({x:h.pts[a].x+(h.pts[b].x-h.pts[a].x)*t,y:h.pts[a].y+(h.pts[b].y-h.pts[a].y)*t});
const near=(h,p)=>BN.map(b=>{const q=at(h,b);return[Math.hypot(q[0]-p[0],q[1]-p[1]),b]}).sort((a,b)=>a[0]-b[0])[0];
A.modes.anatomy={name:'تشريح',fx:['xray'],hint:'شاور بسبابة إيدك التانية على أي عضمة، أو دوس عليها',quiz:false,score:0,
 open(){this.q=null;this.t=0;this.cur=null;this.tx=el('p');this.sc=el('div',{className:'big'});pn.replaceChildren(el('h2',{textContent:'عضم الإيد'}),el('p',{textContent:'27 عضمة: 8 في الرسغ، 5 أمشاط، و14 سلامية. الإبهام مالوش سلامية وسطى.'}),el('button',{className:'main',textContent:this.quiz?'ارجع للتعلّم':'اختبرني',onclick:()=>{this.quiz=!this.quiz;this.score=0;this.open()}}),this.tx,this.sc);if(this.quiz)this.next();else this.tx.textContent='شاور على عضمة يظهر اسمها.'},
 next(){let b;do b=BN[Math.random()*BN.length|0];while(b===this.q);this.q=b;this.tx.textContent=`فين ${b[0]}؟`;this.sc.textContent=this.score},
 choose(b){if(!this.quiz)return;if(b===this.q){this.score++;A.note(this.score%8);this.next()}else A.hint(`دي ${b[0]}. دوّر على ${this.q[0]}`,2500)},
 tap(p){let best;for(const h of A.vis()){const n=near(h,p);if(n[0]<h.s*A.H*.3&&(!best||n[0]<best[0]))best=[...n,h]}if(best){this.pin=[best[2],best[1],performance.now()];this.choose(best[1])}},
 draw(c,now){const hs=A.vis();let hit=null;if(hs.length==2)for(const[a,b]of[[hs[0],hs[1]],[hs[1],hs[0]]]){const p=A.X(a.pts[8]),n=near(b,p);if(n[0]<b.s*A.H*.13&&(!hit||n[0]<hit[2]))hit=[b,n[1],n[0]]}
  if(this.quiz)tag(c,`فين ${this.q[0]}؟`,A.W/2,A.H*.16,'#fff','#08090a',32);
  if(!hit){this.cur=null;if(this.pin&&now-this.pin[2]<2500&&hs.includes(this.pin[0]))hit=this.pin;else return}else if(hit[1]!==this.cur){this.cur=hit[1];this.t=now;this.did=0}else if(now-this.t>800&&!this.did){this.did=1;this.choose(hit[1])}
  const p=at(hit[0],hit[1]);ring(c,p[0],p[1],24,this.quiz&&this.cur?cl((now-this.t)/800,0,1):1);if(!this.quiz)tag(c,hit[1][0],p[0],p[1]-44,'#fff','#08090a',26)}};

// ---------- ٤) حساب بالصوابع ----------
A.modes.math={name:'حساب',fx:[],hint:'ورّيني الإجابة بصوابعك وثبّت ثانية',score:0,
 open(){this.score=0;this.qe=el('div',{className:'big',dir:'ltr'});this.sc=el('p');pn.replaceChildren(el('h2',{textContent:'حساب بالصوابع'}),el('p',{textContent:'للأطفال: ارفع عدد الصوابع اللي بيساوي الإجابة، بإيد أو بالاتنين.'}),this.qe,this.sc,el('button',{textContent:'سؤال تاني',onclick:()=>this.next()}));this.next()},
 next(){const a=1+(Math.random()*9|0),plus=a<10&&Math.random()<.5||a==1,b=plus?1+(Math.random()*(10-a)|0):1+(Math.random()*(a-1)|0);this.a=plus?a+b:a-b;this.q=plus?`${a} + ${b}`:`${a} − ${b}`;this.n=-1;this.sc.textContent='إجابات صح: '+this.score},
 draw(c,now){const hs=A.vis().filter(h=>h.w);let n=0;hs.forEach(h=>{const k=count(h.w),p=A.X(A.palm(h));n+=k;tag(c,String(k),p[0],p[1]+14,'#fff','#08090a',36)});const t=this.q+' = '+(hs.length?n:'؟');if(this.qe.textContent!=t)this.qe.textContent=t;
  if(!hs.length){this.n=-1;return}if(n!==this.n){this.n=n;this.t=now}if(n===this.a){hs.forEach(h=>ring(c,...A.X(A.palm(h)),58,cl((now-this.t)/1000,0,1)));if(now-this.t>1000){this.score++;A.note(this.score%8);A.hint('صح!',1500);this.next()}}}};

// ---------- ٥) سبورة ----------
A.modes.board={name:'سبورة',fx:['draw'],hint:'لمّ الإبهام والسبابة واكتب. اقفل قبضتك وامسح',dark:false,un:[],
 open(){this.un=[];A.onPen=()=>this.snap();pn.replaceChildren(el('h2',{textContent:'سبورة في الهوا'}),el('p',{textContent:'اكتب بالقرصة، وامسح بالقبضة. اللون من الشريط اللي تحت.'}),el('div',{className:'row'},el('button',{textContent:this.dark?'فوق الكاميرا':'سبورة سودا',onclick:()=>{this.dark=!this.dark;const u=this.un;this.open();this.un=u}}),el('button',{textContent:'تراجع',onclick:()=>{const i=this.un.pop();if(i&&i.width==A.pad.width&&i.height==A.pad.height)A.pad.getContext('2d').putImageData(i,0,0)}}),el('button',{textContent:'امسح الكل',onclick:()=>{this.snap();A.clearPad()}})))},
 snap(){this.un.push(A.pad.getContext('2d').getImageData(0,0,A.pad.width,A.pad.height));if(this.un.length>8)this.un.shift()},
 close(){A.onPen=null;this.un=[]},
 under(c){if(this.dark){c.fillStyle='#101514';c.fillRect(0,0,A.W,A.H)}},
 draw(c,now,dt,fresh){A.vis().forEach(h=>{const f=h.gh=='Closed_Fist';if(f&&now-h.gt>250){if(!h.er)this.snap();h.er=1;const p=A.X(A.palm(h)),r=h.s*A.H*.5,x=A.pad.getContext('2d');x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(...p,r,0,7);x.fill();x.restore();ring(c,...p,r,1)}else h.er=0})}};

// ---------- ٦) عرض من غير لمس ----------
A.modes.slides={name:'عرض',fx:[],hint:'افتح صور أو PDF، وحرّك كفك للشمال للشريحة اللي بعدها',s:[],i:0,cool:0,
 open(){const f=el('input',{type:'file',id:'sfile',accept:'image/*,application/pdf',multiple:true});f.style.cssText='position:absolute;opacity:0;width:1px';f.onchange=()=>this.add([...f.files]);this.p=el('div',{className:'big'});this.m=el('p',{textContent:'كف مفتوح للشمال: التالي. لليمين: اللي قبله. ارفع السبابة لوحدها: مؤشر ليزر. الملفات بتفضل على جهازك.'});pn.replaceChildren(el('h2',{textContent:'عرض من غير لمس'}),el('label',{className:'btn'},'افتح صور أو PDF',f),this.p,el('div',{className:'row'},el('button',{textContent:'اللي قبله',onclick:()=>this.key(-1)}),el('button',{textContent:'التالي',onclick:()=>this.key(1)})),this.m);this.show()},
 show(){this.p.textContent=this.s.length?`${this.i+1} من ${this.s.length}`:''},
 async add(fs){const out=[];try{for(const f of fs){if(f.type=='application/pdf'){if(!window.pdfjsLib)await new Promise((y,n)=>document.head.append(el('script',{src:'lib/pdf.min.js',onload:y,onerror:n})));pdfjsLib.GlobalWorkerOptions.workerSrc=new URL('lib/pdf.worker.min.js',document.baseURI).href;const d=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;for(let i=1;i<=Math.min(d.numPages,80);i++){A.hint(`بفتح صفحة ${i} من ${d.numPages}`);const g=await d.getPage(i),v0=g.getViewport({scale:1}),v=g.getViewport({scale:1280/Math.max(v0.width,v0.height)}),c=el('canvas',{width:v.width,height:v.height});await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise;out.push(c)}if(d.numPages>80)A.hint('اتفتح أول 80 صفحة بس')}else out.push(await createImageBitmap(f))}}catch(e){console.error(e);A.hint('ملف منهم مفتحش. جرّب PDF أو صور تانية')}if(out.length){this.s=out;this.i=0;this.show()}},
 key(d){if(!this.s.length)return;const n=cl(this.i+d,0,this.s.length-1);if(n!=this.i){this.i=n;A.note(d>0?3:1)}this.show()},
 draw(c,now){const W=A.W,H=A.H,s=this.s[this.i],hs=A.vis();if(s){const pw=W*.2,ph=pw*H/W;c.fillStyle='#08090a';c.fillRect(0,0,W,H);const k=Math.min(W/s.width,H/s.height);c.drawImage(s,(W-s.width*k)/2,(H-s.height*k)/2,s.width*k,s.height*k);c.drawImage(A.cam,W-pw-14,14,pw,ph);c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(W-pw-14,14,pw,ph)}else hs.forEach(h=>bones(c,h));
  for(const h of hs){if(!h.w)continue;const p=A.palm(h),n=count(h.w),one=n<=2&&bend(h.w,5,6,7)<35&&bend(h.w,9,10,11)>50;(h.tr||=[]).push([now,p.x]);while(h.tr.length&&now-h.tr[0][0]>350)h.tr.shift();if(n<4)h.tr.length=0;
   if(one){const q=h.pts[8],a=W/H,x=((q.x/a-.5)*1.4+.5)*W,y=((q.y-.5)*1.4+.5)*H,g=c.createRadialGradient(x,y,0,x,y,26);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ff2a1a');g.addColorStop(1,'#ff2a1a00');c.fillStyle=g;c.fillRect(x-26,y-26,52,52)}
   if(h.tr.length>2&&now>this.cool){const m=h.tr.at(-1)[1]-h.tr[0][1];if(Math.abs(m)>Math.max(.32,h.s*1.3)){this.cool=now+1000;h.tr.length=0;this.key(m<0?1:-1)}}}}};

// ---------- التبديل ----------
const NAV={play:'لعب'};for(const k in A.modes)NAV[k]=A.modes[k].name;
A.setMode=m=>{A.modes[A.mode]?.close?.();A.clearPad();A.mode=m;document.body.dataset.m=m;const M=A.modes[m];pn.hidden=!M;if(M){A.setFx(M.fx);M.open();A.hint(M.hint)}else A.restore();for(const b of $('modes').children)b.setAttribute('aria-current',b.dataset.m==m)};
$('modes').append(...Object.entries(NAV).map(([k,n])=>{const b=el('button',{textContent:n,onclick:()=>A.setMode(k)});b.dataset.m=k;b.setAttribute('aria-current',k=='play');return b}));
A.out.addEventListener('click',e=>{const M=A.modes[A.mode];if(!M?.tap)return;const r=A.out.getBoundingClientRect(),k=(A.out.classList.contains('fit')?Math.min:Math.max)(r.width/A.W,r.height/A.H);M.tap([(e.clientX-r.width/2)/k+A.W/2,(e.clientY-r.height/2)/k+A.H/2])});
A._={R,S,fist,spread,count,vec};
}
