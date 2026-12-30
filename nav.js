// قائمة الأوضاع والتبديل بينها
{
const A=window.HFX,{$,pn,el}=A.kit,ov=$('ov');
const G={'مرح':{play:'16 تأثير على إيدك',games:'فقاعات، فاكهة، حجر ورقة مقص',drums:'درامز وثيرمين في الهوا',booth:'شريط 4 صور'},'صحة ومساعدة':{rehab:'تمارين إيد وسجل تقدّم',focus:'قعدتك، عينك، والنعاس',talk:'اختار كلام بإيدك أو براسك وينطقه',sign:'علّمه إشاراتك'},'تعليم':{anatomy:'عضم الإيد واختبار',math:'حساب بالصوابع',board:'اكتب في الهوا'},'شغل ومحتوى':{prompt:'اقرا وإنت باصص للكاميرا',backdrop:'غبّش أو غيّر الخلفية',slides:'PDF وصور من غير لمس',ruler:'قيس حاجة بصوابعك'}};
const ic=k=>`<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;const label=k=>{const b=$('menu');b.innerHTML=ic(k)+'<span></span>'+ic('down');b.children[1].textContent=name(k);b.setAttribute('aria-label',`الوضع: ${name(k)}. كل الأوضاع`)};
const name=k=>k=='play'?'لعب':A.modes[k].name;
A.setMode=m=>{A.modes[A.mode]?.close?.();A.clearPad();A.mode=m;document.body.dataset.m=m;const M=A.modes[m];ov.hidden=true;ov.className='';ov.replaceChildren();A.back=0;A.wantFace=!!M?.face;A.wantBody=!!M?.body;pn.hidden=!M;pn.scrollTop=0;if(M){A.setFx(M.fx||[]);M.open();A.hint(M.hint)}else A.restore();label(m);document.body.classList.remove('folded');$('fold').hidden=!M;for(const b of $('modes').querySelectorAll('button'))b.setAttribute('aria-current',b.dataset.m==m)};
$('modes').append(...Object.entries(G).flatMap(([t,o])=>[el('h3',{textContent:t}),el('div',{className:'g g-'+['a','b','c','d'][Object.keys(G).indexOf(t)]},...Object.entries(o).map(([k,d])=>{const b=el('button',{onclick:()=>{$('md').close();A.setMode(k)}},el('i',{innerHTML:ic(k)}),el('span',{},el('b',{textContent:name(k)}),el('small',{textContent:d})));b.dataset.m=k;b.setAttribute('aria-current',k=='play');return b}))]));
label('play');$('fold').hidden=true;$('fold').onclick=()=>document.body.classList.toggle('folded');$('menu').onclick=()=>$('md').showModal();$('mc').onclick=()=>$('md').close();
A.out.addEventListener('click',e=>{const M=A.modes[A.mode];if(M?.tap)M.tap(A.kit.toCanvas(e.clientX,e.clientY))});
}
