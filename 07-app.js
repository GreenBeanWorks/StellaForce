'use strict';
const $=s=>document.querySelector(s);
const main=$('#main'), overlay=$('#overlay'), track=$('#track');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('sf-'+k))??d}catch{return d}};
function save(k,v){try{localStorage.setItem('sf-'+k,JSON.stringify(v))}catch{}}
let motion=read('motion',!reduced.matches), sfx=read('sfx',false);
let sound, suited=false, state={}, viewerItems=[], zoomIndex=0, timer;
track.volume=read('volume',.47);
motionSetting(motion);
const icons={
  settings:'<path d="m9 4 1-2h4l1 2 2 1 2-.2 2 3.5L19.5 11v2l1.5 2.7-2 3.5-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3.5L4.5 13v-2L3 8.3l2-3.5L7 5z"/><circle cx="12" cy="12" r="3.5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="M5 5l14 14M19 5 5 19"/>',
  play:'<path fill="currentColor" stroke="none" d="M5 3 Q5 1 7 2L21 11Q22.6 12 21 13L7 22Q5 23 5 21Z"/>',
  members:'<circle cx="10" cy="8" r="3.7"/><path d="M3 20v-1.5A5 5 0 0 1 8 14h4a5 5 0 0 1 5 5V20M16 4.7a3.5 3.5 0 0 1 0 6.6M19 14.7a4.4 4.4 0 0 1 2.5 4.6"/>',
  sparkle:'<path d="M11 2 13 10 21 12 13 14 11 22 9 14 1 12 9 10ZM19 2v5M16.5 4.5h5"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/>',
  link:'<path d="M12 4 3 18 21 18z"/><g fill="#0c162a"><circle cx="12" cy="4" r="3"/><circle cx="3.5" cy="18" r="3"/><circle cx="20.5" cy="18" r="3"/></g>',
  check:'<path d="M4 12l5 5L20 6"/>',replay:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1.6 8"/>'
};
const icon=(name)=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[name]+'</svg>';

function nav(){
 const items=Object.entries(routes).map(([k,v])=>'<a href="#'+k+'" '+(state.page===k?'aria-current="page"':'')+'>'+v+'</a>').join('');
 $('#drawer').innerHTML=items;$('#desktop').innerHTML=items;
}
function drawer(show){
 const toggle=$('#menu');
 $('#drawer').hidden=!show;$('#dim').hidden=!show;
 main.inert=show||document.body.classList.contains('entryMode');
 toggle.setAttribute('aria-expanded',String(show));
 toggle.setAttribute('aria-label',show?sfText("메뉴 닫기"):sfText("메뉴 열기"));
 document.body.classList.toggle('drawerOpen',show);
}
$('#settings').innerHTML=icon('settings');
$('#menu').innerHTML=icon('menu')+icon('close');
$('#menu').addEventListener('click',e=>{
 e.stopPropagation();
 drawer($('#drawer').hidden);
});
function toast(text){
 $('#notice').textContent=text;$('#notice').classList.add('shown');clearTimeout(timer);timer=setTimeout(()=>{$('#notice').classList.remove('shown');$('#notice').textContent=''},2700)
}
function ping(index=0){
 if(!sfx)return;
 try{
   sound=sound||new (window.AudioContext||window.webkitAudioContext)();
   if(sound.state==='suspended')sound.resume().catch(()=>{});
   [0,7].forEach((n,i)=>{
     const v=sound.createOscillator(),g=sound.createGain(),start=sound.currentTime+i*.055;
     v.frequency.value=442*2**((n+index)/12);
     g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.038,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+.26);
     v.connect(g);g.connect(sound.destination);v.start(start);v.stop(start+.3)
   })
 }catch{}
}
function musicState(){
 const on=!track.paused;
 $('#music b').textContent=on?'ON':'OFF';$('#music').setAttribute('aria-pressed',on);
 $('#music').setAttribute('aria-label',on?sfText("배경음악 끄기"):sfText("배경음악 켜기"));
 if($('#sound'))$('#sound').checked=on
}
async function music(on){
 try{if(on){if(!track.volume){track.volume=.47;save('volume',.47);if($('#volume'))$('#volume').value=47}await track.play()}else track.pause()}catch{toast(sfText("음악을 재생할 수 없어요. 소리 설정을 확인해 주세요."))}
 musicState()
}
track.onplay=track.onpause=musicState;
$('#music').onclick=()=>music(track.paused);
function modal(html,kind){
 overlay.className=kind;overlay.innerHTML='<button type="button" class="close iconBtn" aria-label="'+sfText("닫기")+'" data-act="close">'+icon('close')+'</button>'+html;
 overlay.setAttribute('aria-labelledby','dialogTitle');if(!overlay.open)overlay.showModal();
 document.body.classList.add('dialog-open');
}
overlay.onclose=()=>{document.body.classList.remove('dialog-open');overlay.innerHTML=''};
overlay.addEventListener('click',e=>{if(e.target===overlay&&overlay.className==='viewer')overlay.close()});
function settings(){
 const toggle=(k,label,on)=>'<label class="option">'+label+'<input type="checkbox" role="switch" id="'+k+'" '+(on?'checked':'')+'></label>';
 modal('<small>SETTINGS</small><h2 id="dialogTitle">'+sfText("환경 설정")+'</h2>'+toggle('sound',sfText("배경음악"),!track.paused)+'<label class="option volume">'+sfText("음량")+'<input type="range" id="volume" aria-label="'+sfText("음량")+'" min="0" max="100" value="'+Math.round(track.volume*100)+'"></label>'+toggle('sfx',sfText("터치 효과음"),sfx)+toggle('motion',sfText("화면 애니메이션"),motion)+'<button class="textBtn" data-act="intro">'+icon('replay')+sfText("오프닝 다시 보기")+'</button>','prefs');
 $('#sound').onchange=e=>music(e.target.checked);
 $('#volume').oninput=e=>{track.volume=e.target.value/100;save('volume',track.volume)};
 $('#sfx').onchange=e=>{sfx=e.target.checked;save('sfx',sfx);ping()};
 $('#motion').onchange=e=>{motion=e.target.checked;save('motion',motion);motionSetting(motion)}
}
$('#settings').onclick=settings;
const theme=m=>'--accent:'+m.accent+';--tone:'+m.tone+';--eye:'+m.eye+'%;--face:'+m.face+'%';
const aButton=(to,label,type='ghost',img='')=>'<a class="btn '+type+'" href="#'+to+'">'+(img?icon(img):'')+label+'</a>';
const tabs=(prefix,options,i,cl='')=>'<div class="tabs '+cl+'">'+options.map((v,j)=>'<a href="#'+prefix+'/'+j+'" '+(i===j?'aria-current="true"':'')+'>'+v+'</a>').join('')+'</div>';
const head=(en,ko)=>'<div class="chapterHead"><small>'+en+'</small><h1>'+ko+'</h1></div>';
function panelCrew(mode='home',picked=-1){
 return '<div class="roster '+mode+'">'+crew.map((m,i)=>{
 let href=mode==='system'?'system/'+i:mode==='bond'?'members/'+i+'/2':'members/'+i;
 return '<a class="tile" style="'+theme(m)+'" href="#'+href+'" aria-label="'+m.name+' '+sfText("스텔라 ")+m.color+'" '+(i===picked?'aria-current="true"':'')+'><span class="tileArt"><img src="'+m.photo+'" alt="" draggable="false"></span><span class="tileName"><em>'+m.id+'</em><b>'+sfTileName(m)+'</b></span></a>'
 }).join('')+'</div>'
}
function localizedBrand(){
 const title=sfText("우주전대 스텔라포스");
 if(sfLocale==='ko')return '<img src="'+sfArt['logo.png']+'" alt="'+title+'" fetchpriority="high">';
 const ja=sfLocale==='ja',top=ja?'宇宙戦隊':'SPACE SQUADRON',text=ja?'ステラフォース':'STELLA FORCE';
 const wide=ja?790:831;
 return `<svg class="international" viewBox="0 0 960 366" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="sfRim" x2="0%" y2="100%">
   <stop stop-color="#fffdef"/><stop offset=".29" stop-color="#ffb23b"/><stop offset=".47" stop-color="#fff7d6"/><stop offset=".61" stop-color="#cd5a06"/><stop offset=".88" stop-color="#ffde85"/><stop offset="1" stop-color="#fff8b3"/>
  </linearGradient>
  <linearGradient id="sfPaint" x2="0%" y2="100%">
   <stop stop-color="#fffbe3"/><stop offset=".21" stop-color="white"/><stop offset=".46" stop-color="#ffdea3"/><stop offset=".485" stop-color="#d13c10"/><stop offset=".62" stop-color="#ff6b21"/><stop offset=".83" stop-color="#eb1c12"/><stop offset="1" stop-color="#90081a"/>
  </linearGradient>
  <linearGradient id="sfSteel" x2="0%" y2="100%">
   <stop stop-color="white"/><stop offset=".5" stop-color="#c8d5f8"/><stop offset=".51" stop-color="#8590b6"/><stop offset="1" stop-color="#fff"/>
  </linearGradient>
  <radialGradient id="sfFlare">
   <stop stop-color="#fff"/><stop offset=".25" stop-color="#ffc455" stop-opacity=".75"/><stop offset="1" stop-color="#ff6b00" stop-opacity="0"/>
  </radialGradient>
  <path id="sfGlimmer" d="M0 -48 5 -6 62 0 5 5 0 47 -5 5 -62 0 -5 -6Z" stroke="#ffc461" stroke-width="2" fill="white"/>
  <text id="sfTitle" x="0" y="0" font-size="${ja?127:131}" textLength="${wide}" lengthAdjust="spacingAndGlyphs" text-anchor="middle" letter-spacing="${ja?-8:-6}" font-weight="900">${text}</text>
 </defs>
 <ellipse cx="480" cy="198" rx="470" ry="85" transform="rotate(-9 480 198)" fill="none" stroke="url(#sfRim)" stroke-width="6"/>
 <path d="M56 292 123 230 837 230 904 292 635 271 480 305 325 271Z" stroke="#210919" stroke-width="13" fill="#8c1621"/>
 <path d="M56 292 123 230 837 230 904 292 635 271 480 305 325 271Z" stroke="url(#sfRim)" stroke-width="6" fill="url(#sfPaint)"/>
 <path d="M182 77 H290 L313 55 H647 L670 77 H778 L706 142 H254Z" fill="#050a25" stroke="url(#sfRim)" stroke-width="6"/>
 <path d="M291 77 H669 L698 101 669 129 H291 L262 101Z" fill="#111e40" stroke="#d1843e" stroke-width="2"/>
 <text x="480" y="119" text-anchor="middle" transform="translate(15 0) skewX(-8)" font-size="${ja?51:45}" font-weight="900" textLength="${ja?282:375}" lengthAdjust="spacingAndGlyphs" letter-spacing="${ja?10:2}" fill="url(#sfSteel)" stroke="#00051a" stroke-width="4" paint-order="stroke">${top}</text>
 <g transform="translate(469 251) skewX(-12)" stroke-linejoin="round">
  <use href="#sfTitle" y="9" stroke="#070716" stroke-width="27"/><use href="#sfTitle" y="6" stroke="#952c09" stroke-width="21"/>
  <use href="#sfTitle" stroke="url(#sfRim)" stroke-width="17"/><use href="#sfTitle" stroke="#41101a" stroke-width="10"/>
  <use href="#sfTitle" fill="url(#sfPaint)" stroke="#ffefb7" stroke-width="2.3"/>
 </g>
 <g transform="translate(480 55)"><ellipse rx="109" ry="22" fill="url(#sfFlare)"/><use href="#sfGlimmer"/></g>
 <g transform="translate(480 294)"><ellipse rx="169" ry="37" fill="url(#sfFlare)"/><use href="#sfGlimmer" transform="scale(1.35 1.42)"/></g>
 <use href="#sfGlimmer" transform="translate(114 156) scale(.54)"/><use href="#sfGlimmer" transform="translate(839 230) scale(.64)"/>
 </svg>`;
}

function home(){
 return '<section class="homeScreen"><div class="keyVisual"><img class="heroes" src="'+sfArt['team.png']+'" alt="'+sfText("별의 문장 앞에 모인 스텔라포스의 다섯 전사")+'" fetchpriority="high"></div>'+
 '<div class="hero"><div class="heroCopy"><h1 class="logo">'+localizedBrand()+'</h1>'+
 '<div class="actions">'+aButton('story',sfText("스토리 보기"),'gold','play')+aButton('members',sfText("대원 소개"),'ghost','members')+'</div></div></div>'+
 '</section>'
}
const limit=(x,n)=>Number.isInteger(+x)&&+x>=0&&+x<n?+x:0;
function specimen(i){
 return '<div class="beast" data-rank="'+i+'" role="img" aria-label="'+ranks[i][5]+'"><div class="specimen"></div></div>'
}
function polaris(){
 return '<div class="polaris" aria-hidden="true"><div class="orbit"></div><div class="orbit inner"></div><i></i><i></i><b></b></div>'
}
function story(){
 const i=limit(state.a,chapters.length),c=chapters[i];
 const art=['<img src="assets/story/light-and-dark.gif" alt="'+sfText("지구로 쇄도하는 암흑물질 군단")+'">','<img src="assets/story/first-white.gif" alt="'+sfText("검격을 날리는 이샛별")+'">','<img src="assets/story/children-of-stars.gif" alt="'+sfText("지구로 강림하는 별빛")+'">','<div class="successorSky" aria-hidden="true"><i></i></div>'][i];
 const navPages=chapters.map((chapter,j)=>'<a aria-label="'+chapter[0]+'" href="#story/'+j+'" '+(i===j?'aria-current="true"':'')+'></a>').join('');
 return '<section class="page scene '+c[2]+'"><div class="storyArt">'+art+'</div><div class="reading"><small>STORY &nbsp; / &nbsp; '+c[0]+'</small><h1>'+c[1]+'</h1><p>'+c[3]+'</p><p>'+c[4]+'</p><blockquote>'+c[5]+'</blockquote><div class="storyFoot"><div class="pages">'+navPages+'</div>'+aButton(i<chapters.length-1?'story/'+(i+1):'members',i<chapters.length-1?sfText("다음 이야기"):sfText("대원 소개"),'gold',i<chapters.length-1?'play':'members')+'</div></div></section>'
}
function signMap(m){
 return '<svg class="sign" viewBox="0 0 100 65" aria-hidden="true"><polyline points="'+m.sign+'" fill="none" stroke="currentColor" stroke-width=".4"/>'+m.sign.split(' ').map(v=>{const [x,y]=v.split(',');return '<circle cx="'+x+'" cy="'+y+'" r="1.3" fill="white"/>'}).join('')+'</svg>'
}
function world(){
 const i=limit(state.a,4), item=records[i];
 const atlas='<div class="atlas"><div class="orbit"></div><div class="orbit inner"></div><div class="globe">'+['<i class="eclipse"></i>',polaris(),signMap(crew[0]),'<img src="'+sfArt['mark.svg']+'" alt="">'][i]+'</div>'+records.map((r,j)=>'<a href="#world/'+j+'" class="pin p'+j+'" '+(i===j?'aria-current="true"':'')+'>'+r[0]+'</a>').join('')+'</div>';
 return '<section class="page">'+head('WORLD',sfText("세계관"))+'<div class="split world">'+atlas+'<div class="reading"><small>'+item[1]+'</small><h2>'+item[0]+'</h2><h3>'+item[2]+'</h3><p>'+item[3]+'</p><p>'+item[4]+'</p>'+aButton(i===3?'members':'world/'+(i+1),i===3?sfText("대원 소개"):sfText("다음 기록"),'ghost','sparkle')+'</div></div></section>'
}
function radar(m){
 const cats=[sfText("출력"),sfText("방어"),sfText("기동"),sfText("분석"),sfText("지원")];
 const points=(v)=>v.map((n,i)=>[126+Math.sin(2*Math.PI*i/5)*n*9.5,120-Math.cos(2*Math.PI*i/5)*n*9.5]);
 const poly=(p,a='')=>'<polygon points="'+p.map(t=>t.join(',')).join(' ')+'" '+a+'/>';
 const p=points(m.stats);
 return '<div class="radar"><svg viewBox="0 0 252 226" role="img" aria-label="'+sfText("능력치 그래프")+'">'+[2,4,6,8,10].map(n=>poly(points(Array(5).fill(n)))).join('')+points(Array(5).fill(10)).map(t=>'<line x1="126" y1="120" x2="'+t[0]+'" y2="'+t[1]+'"/>').join('')+poly(p,'class="score"')+p.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>').join('')+'</svg><div>'+m.stats.map((n,i)=>'<div class="stat"><span>'+cats[i]+'</span><div class="meter"><i style="width:'+10*n+'%"></i></div><b>'+n+'</b></div>').join('')+'</div></div>'
}
function connections(i){
 const k=state.c==null?(i+1)%5:limit(state.c,5),j=k===i?(i+1)%5:k;
 const bond=bonds[[i,j].sort().join('')], m=crew[j];
 return '<div class="relations"><div class="chart"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 50 18 19 M50 50 82 19 M50 50 18 81 M50 50 82 81" /></svg>'+crew.map((p,x)=>'<a '+(i===x?'tabindex="-1" aria-disabled="true"':'')+' aria-label="'+p.name+'" class="node '+(i===x?'hub':'')+'" style="'+theme(p)+'" href="#members/'+i+'/2/'+x+'" '+(x===j?'aria-current="true"':'')+'><img src="'+p.photo+'" alt=""><span>'+sfShortName(p)+'</span></a>').join('')+'</div><div class="bond"><small>'+crew[i].name+' × '+m.name+'</small><h3>'+bond[0]+'</h3><p>'+bond[1]+'</p>'+'</div></div>'
}
function profile(){
 const i=limit(state.a,5),m=crew[i],t=limit(state.b,3);
 let body;
 if(t===0)body='<p class="traits">'+m.trait+'</p><p>'+m.daily+(sfLocale==='ja'?'':' ')+m.story+'</p><p class="look">'+m.look+'</p>';
 if(t===1)body='<h3>'+m.gift+'</h3><p>'+m.power+'</p>'+radar(m);
 if(t===2)body=connections(i);
 return '<section class="page profile" style="'+theme(m)+'">'+panelCrew(t===2?'bond':'select',i)+'<div class="split dossier"><div class="profileVisual"><button class="portrait" data-act="portrait" aria-label="'+sfText("일러스트 확대")+'"><img id="profileImg" src="'+m.photo+'" alt="'+m.name+'"><i>'+icon('zoom')+'</i></button><div class="switch"><button data-act="civil" aria-pressed="true">'+sfText("평상복")+'</button><button data-act="suit" aria-pressed="false">'+icon('sparkle')+sfText("변신")+'</button></div></div><div class="info"><div class="bioTop">'+signMap(m)+'<small>STELLA '+m.id.toUpperCase()+' &nbsp; / &nbsp; '+m.latin+'</small><h1>'+m.name+'<span>'+m.role+'</span></h1><div class="basic"><b>'+m.age+sfText("세")+'</b><b>'+m.height+(sfLocale==='en'?' cm':'cm')+'</b><b>'+m.star+'</b></div></div><blockquote>'+sfQuote(m.quote)+'</blockquote>'+tabs('members/'+i,[sfText("프로필"),sfText("능력치"),sfText("관계도")],t)+'<div class="detail">'+body+'</div></div></div></section>'
}
function switchSuit(active,animate=true){
 const m=crew[limit(state.a,5)],el=$('#profileImg');
 if(el.classList.contains('isSuit')===active)return;
 suited=active;
 el.classList.toggle('isSuit',active);
 el.alt=active?sfText("스텔라 ")+m.color:m.name;el.src=active?m.preview:m.photo;
 $('.portrait').classList.toggle('transformed',active);
 document.querySelectorAll('.switch button').forEach((b,i)=>b.setAttribute('aria-pressed',!!i===active));
 if(motion&&animate)el.animate([{opacity:.1,clipPath:'inset(0 49%)'},{opacity:1,clipPath:'inset(0 0)'}],{duration:450,easing:'cubic-bezier(.2,.8,.3,1)'})
}

const capsuleArt=['assets/transformation/cart-red.webp', 'assets/transformation/cart-blue.webp', 'assets/transformation/cart-yellow.webp', 'assets/transformation/cart-black.webp', 'assets/transformation/cart-pink.webp'];
function system(){return '<section class="page sys">'+head('STELLA SYSTEM',sfText("변신 시스템"))+'<div class="changeRig"><div class="sf-station"><div class="sf-stage"><div class="sf-instrument"><div class="sf-topline"><span class="sf-mark"><svg viewBox="0 0 24 24"><path d="M3 7l9-5 9 5v10l-9 5-9-5zm0 0l9 5 9-5m-9 5v10"/></svg>360°</span><span class="sf-hint">'+sfText("드래그로 회전")+'</span><button type="button" data-view="full" title="'+sfText("크게 보기")+'" aria-label="'+sfText("크게 보기")+'"><svg viewBox="0 0 24 24"><path d="M8 4H4v4m12-4h4v4M8 20H4v-4m12 4h4v-4"/></svg></button></div><div class="changeGun"><img src="assets/transformation/stella-revolver.webp" alt="'+sfText("스텔라 리볼버")+'" draggable="false" class="sf-original"><canvas class="sf-mesh" tabindex="0" role="img" aria-label="'+sfText("스텔라 리볼버 3D 모델. 드래그 또는 방향키로 회전하고 두 손가락이나 확대 버튼으로 확대하세요.")+'"></canvas><span class="cartSlot" aria-label="'+sfText("장전 슬롯")+'">＋</span></div><div class="sf-rail"><button type="button" data-view="spin" aria-label="'+sfText("자동 회전")+'" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M8 16.4C4.5 15.6 2 14 2 12c0-2.8 4.5-5 10-5s10 2.2 10 5-4.5 5-10 5m3-3-3 3 3 3"/></svg><span>'+sfText("자동 회전")+'</span></button><i></i><button type="button" data-view="minus" aria-label="'+sfText("축소")+'" title="'+sfText("축소")+'"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><output class="sf-zoom" aria-label="'+sfText("확대 비율")+'" aria-live="off">100%</output><button type="button" data-view="plus" aria-label="'+sfText("확대")+'" title="'+sfText("확대")+'"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button><i></i><button type="button" data-view="reset" aria-label="'+sfText("처음 각도로")+'" title="'+sfText("처음 각도로")+'"><svg viewBox="0 0 24 24"><path d="M3 5v5h5M3.5 10A8.6 8.6 0 1 1 5 17"/></svg></button></div></div></div><dialog class="sf-dialog" aria-label="'+sfText("스텔라 리볼버 크게 보기")+'"></dialog></div><h2 class="sf-name">'+sfText("스텔라 리볼버")+'</h2><p>'+sfText("스타 카트를 드래그하여<br>빛나는 장전 슬롯에 넣으세요.")+'</p><div class="cartRow">'+crew.map((m,i)=>'<button class="cartBtn" aria-label="'+sfText("스텔라 ")+m.color+'" data-index="'+i+'" style="'+theme(m)+'"><span class="cartBody"><img draggable="false" src="'+capsuleArt[i]+'" alt=""></span></button>').join('')+'</div><div class="changeResult" hidden aria-live="polite"></div></div><div class="changeCut" hidden></div></section>'}

const stellaReloadAudio = new Audio('assets/audio/reload.mp3');
function stellaSfx(){if(!sfx)return;try{stellaReloadAudio.pause();stellaReloadAudio.currentTime=0;stellaReloadAudio.play().catch(()=>{});}catch{}}

function presentCart(result,m){
 result.dataset.color=m.id;result.style.cssText=theme(m);
 result.innerHTML='<small>'+m.latin+' &nbsp; / &nbsp; '+m.name+'</small><h2>'+sfText("스텔라 ")+m.color+'</h2><div class="steps"><div><h3>'+sfText("별의 문장")+'</h3><p>'+sfCrest(m.star)+'</p></div><div><h3>'+sfText("성좌강림!")+'</h3><p>'+sfQuote(stellaSkills[m.id][0],true)+'</p></div><div><h3>'+stellaSkills[m.id][1]+'</h3><p>'+stellaSkills[m.id][2]+'</p></div><div><h3>'+stellaSkills[m.id][3]+'</h3><p>'+stellaSkills[m.id][4]+'</p></div></div>';result.hidden=false;
}
function changeCart(e){const btn=e.target.closest('[data-index]');if(!btn)return;const m=crew[Number(btn.dataset.index)],rig=$('.changeRig'),gun=$('.changeGun'),cut=$('.changeCut'),result=$('.changeResult');if(!rig||gun.classList.contains('loading'))return;stellaSfx();rig.querySelectorAll('button').forEach(b=>b.disabled=true);result.hidden=true;gun.style.cssText=theme(m);gun.classList.add('loading');gun.insertAdjacentHTML('beforeend','<img class="loadedCart" src="'+capsuleArt[Number(btn.dataset.index)]+'" alt="">');setTimeout(()=>{if(!cut.isConnected)return;cut.style.cssText=theme(m);cut.innerHTML='<div class="eyeStrip"><img src="'+m.photo+'" alt=""></div><div class="changeWord">'+sfText("성좌강림!")+'</div>';cut.hidden=false;setTimeout(()=>{if(!cut.isConnected)return;cut.hidden=true;gun.classList.remove('loading');gun.querySelector('.loadedCart')?.remove();result.style.cssText=theme(m);presentCart(result,crew.find(c=>c.id===m.id));rig.querySelectorAll('button').forEach(b=>b.disabled=false);result.scrollIntoView({behavior:'smooth',block:'nearest'});},1300)},700)}
function enemy(){
 const i=limit(state.a,4),r=ranks[i];
 return '<section class="page enemy" style="--accent:'+r[4]+'">'+head('DARK MATTER',sfText("암흑물질"))+'<div class="split matter">'+specimen(i)+'<div class="reading"><small>'+sfText("영향 범위")+' &nbsp; / &nbsp; '+r[2]+'</small><h2>'+sfClass(r[0])+' · '+r[1]+'</h2><p>'+r[3]+'</p><div class="rankList">'+ranks.map((v,j)=>'<a style="--rank:'+v[4]+'" href="#enemy/'+j+'" '+(i===j?'aria-current="true"':'')+'><i></i><b>'+sfClass(v[0])+'</b><span>'+v[1]+'</span><span>'+v[2]+'</span></a>').join('')+'</div></div></div></section>'
}
function showPic(k,items=viewerItems){
 viewerItems=items;const num=items.length;zoomIndex=(num+k)%num;
 const [src,cap]=items[zoomIndex];
 modal('<button class="bigPicture" data-act="zoom" aria-label="'+sfText("원본 크기 전환")+'" aria-pressed="false"><img src="'+src+'" alt="'+cap+'"></button><div class="viewerBar">'+(num>1?'<button data-act="prev">'+sfText("이전")+'</button>':'')+'<div id="dialogTitle">'+cap+(num>1?'<small>'+(zoomIndex+1)+' / '+num+'</small>':'')+'</div>'+(num>1?'<button data-act="next">'+sfText("다음")+'</button>':'')+'</div>','viewer')
}
function render(focus=false){
 const [key,a,b,c]=location.hash.slice(1).split('/');
 const page=Object.hasOwn(routes,key)?key:'home';
 const old=state.page, scrollY=window.scrollY, previousStoryIndex=state.a;
 const slashScene=motion&&old==='story'&&limit(state.a,chapters.length)===0&&page==='story'&&limit(a,chapters.length)===1?main.querySelector('.scene.dark'):null;
 document.querySelectorAll('.dawnSlash,.storyGlitch,.storyStarlight').forEach(el=>el.remove());
 if(slashScene){
  const rect=slashScene.getBoundingClientRect(), layer=document.createElement('div');layer.className='dawnSlash';layer.setAttribute('aria-hidden','true');layer.inert=true;
  for(const side of ['top','bottom']){const half=document.createElement('div');half.className='cutHalf '+side;const copy=slashScene.cloneNode(true);copy.style.cssText+=';left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px;';half.append(copy);layer.append(half);}
  layer.insertAdjacentHTML('beforeend','<div class="dawnGlow"></div><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><defs><linearGradient id="bladeGold"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".16" stop-color="#ffb64c"/><stop offset=".52" stop-color="#fffbe9"/><stop offset=".84" stop-color="#ffe1a0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path class="bladeAura" d="M-80 755 Q440 490 1080 245 Q520 540 -80 755Z" fill="#ffb54a"/><path class="bladeEdge" d="M-80 755 Q440 490 1080 245 Q520 520 -80 755Z" fill="url(#bladeGold)"/><path class="bladeCore" d="M-30 733 L1030 267" stroke="#fffef5" stroke-width="2.5" vector-effect="non-scaling-stroke"/><path class="bladeEcho" d="M30 745 Q490 540 970 302 M80 650 Q520 470 920 300" fill="none" stroke="#ffd88a" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.13s" d="M694 414.6 l-37 -109" stroke="#fff9df" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.16s" d="M794 370.6 l-39 -90" stroke="#fff9df" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.12s" d="M263 604.3 l-6 -86" stroke="#ffffff" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.19s" d="M598 456.9 l42 -72" stroke="#fff9df" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.11s" d="M754 388.2 l43 50" stroke="#ffcf76" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.24s" d="M134 661.0 l32 -60" stroke="#ffffff" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.10s" d="M866 339.0 l-54 83" stroke="#ffcf76" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.12s" d="M605 453.8 l10 88" stroke="#fff9df" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.24s" d="M717 404.5 l-7 25" stroke="#fff9df" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.15s" d="M324 577.4 l51 35" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.22s" d="M313 582.3 l-47 -83" stroke="#fff9df" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.14s" d="M428 531.7 l4 -102" stroke="#fff9df" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.13s" d="M881 332.4 l-57 66" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.17s" d="M937 307.7 l15 -98" stroke="#ffffff" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.22s" d="M186 638.2 l2 -46" stroke="#ffffff" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.12s" d="M804 366.2 l44 61" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.11s" d="M545 480.2 l-42 -29" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.19s" d="M472 512.3 l-49 63" stroke="#ffcf76" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.25s" d="M297 589.3 l-63 -102" stroke="#ffcf76" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.11s" d="M388 549.3 l-37 70" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.25s" d="M936 308.2 l2 -79" stroke="#ffffff" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.15s" d="M901 323.6 l64 -34" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.08s" d="M837 351.7 l-65 77" stroke="#ffcf76" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.26s" d="M285 594.6 l-51 -87" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.21s" d="M537 483.7 l-48 -31" stroke="#ffffff" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.22s" d="M311 583.2 l43 -84" stroke="#ffffff" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.20s" d="M770 381.2 l14 100" stroke="#ffcf76" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.09s" d="M502 499.1 l-35 -43" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.09s" d="M607 452.9 l-7 -15" stroke="#ffffff" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.09s" d="M274 599.4 l-48 -57" stroke="#fff9df" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.11s" d="M725 401.0 l59 -84" stroke="#ffffff" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.12s" d="M524 489.4 l-3 67" stroke="#fff9df" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.17s" d="M481 508.4 l25 67" stroke="#ffffff" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.22s" d="M729 399.2 l-40 -66" stroke="#fff9df" stroke-width="0.7" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.16s" d="M236 616.2 l-17 32" stroke="#ffcf76" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="bladeSpark" style="--delay:0.10s" d="M295 590.2 l-46 85" stroke="#ffffff" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>');document.body.append(layer);setTimeout(()=>layer.remove(),1550);
 }

 state={page,a,b,c};drawer(false);if(overlay.open)overlay.close();
 const pageFns={home,story,world,members:profile,system,enemy};
 main.innerHTML=pageFns[page]();nav();window.sfSwitchScene();
 if(motion&&page==='story'&&(old!=='story'||limit(previousStoryIndex,chapters.length)!==limit(a,chapters.length))){
  const idx=limit(a,chapters.length), scene=main.querySelector('.scene');
  if(idx===0&&scene){
   const layer=document.createElement('div');layer.className='storyGlitch';layer.setAttribute('aria-hidden','true');layer.inert=true;
   const r=scene.getBoundingClientRect();
   for(let j=0;j<7;j++){const band=document.createElement('div');band.className='glitchBand';const top=8+j*12;band.style.cssText=`--top:${top}%;--bottom:${100-top-5}%;--shift:${j%2?14:-19}px;--delay:${j*.025}s`;const copy=scene.cloneNode(true);copy.style.cssText+=`;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;band.append(copy);layer.append(band);}
   document.body.append(layer);setTimeout(()=>layer.remove(),700);
  }
  if(idx===2){const layer=document.createElement('div');layer.className='storyStarlight';layer.setAttribute('aria-hidden','true');for(let j=0;j<48;j++){const star=document.createElement('i');star.style.cssText=`--x:${Math.random()*100}%;--size:${1.5+Math.random()*3.5}px;--duration:${2.1+Math.random()*1.6}s;--delay:${Math.random()*1.1}s;--drift:${Math.random()*90-45}px;--rise:-${35+Math.random()*70}vh`;layer.append(star);}document.body.append(layer);setTimeout(()=>layer.remove(),4900);}
 }

 if(page!=='members')suited=false;
 else if(suited)switchSuit(true,false);
 document.title=(page==='home'?'':routes[page]+' | ')+sfText("우주전대 스텔라포스");
 document.body.dataset.screen=page;
 if(focus)main.focus({preventScroll:true});
 window.scrollTo(0,old===page&&['members','world','system','enemy'].includes(page)?scrollY:0);
 if(motion&&old&&page!==old)main.animate([{opacity:.36,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:325,easing:'ease-out'});

}
function opening(){
 if(state.page!=='home')return
 if(!motion)return;
 $('.heroes').animate([{transform:'scale(1.08)',opacity:.25},{transform:'scale(1)',opacity:1}],{duration:1200,easing:'cubic-bezier(.19,.85,.28,1)'});
 $('.heroCopy .logo').animate([{transform:'scale(.79)',opacity:.1},{transform:'scale(1.025)',opacity:1,offset:.65},{transform:'scale(1)',opacity:1}],{duration:880,easing:'ease-out'});
 document.querySelectorAll('.home .tile').forEach((t,i)=>t.animate([{opacity:.05,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:430,delay:125+i*70,fill:'backwards',easing:'ease-out'}))
}
const acts={
 close:()=>overlay.close(),intro:()=>{overlay.close();showEntrance()},civil:()=>switchSuit(false),suit:()=>switchSuit(true),
 portrait:()=>{const m=crew[limit(state.a,5)];showPic($('#profileImg').classList.contains('isSuit')?1:0,[[m.photo,m.name],[m.suit,sfText("스텔라 ")+m.color]])},
 suitZoom:()=>showPic(limit(state.a,5),crew.map(m=>[m.suit,sfText("스텔라 ")+m.color])),
 prev:()=>showPic(zoomIndex-1),next:()=>showPic(zoomIndex+1),
 zoom:()=>{const e=$('.bigPicture');const on=e.classList.toggle('actual');e.setAttribute('aria-pressed',on);if(on)e.scrollTo((e.scrollWidth-e.clientWidth)/2,0)},
};
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');
 if(!$('#drawer').hidden&&!e.composedPath().includes($('#menu'))){
   if(!$('#drawer').contains(e.target)||el?.matches('#drawer a'))drawer(false)
 }
 if(!el||el.closest('#entrance'))return;
 if(el.id!=='music')ping(el.classList.contains('tile')?5:0);

 if(el.dataset.act==='changeCart')changeCart(e);else if(el.dataset.act)acts[el.dataset.act]();
 if(el.getAttribute('href')===location.hash)window.scrollTo(0,0)
});
let touch;
overlay.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
overlay.addEventListener('touchend',e=>{
 if(!touch||!$('.bigPicture:not(.actual)'))return;
 const d=e.changedTouches[0].clientX-touch.clientX;
 if(Math.abs(d)>65&&Math.abs(d)>Math.abs(e.changedTouches[0].clientY-touch.clientY)*1.5)showPic(zoomIndex+(d>0?-1:1));
 touch=null
},{passive:true});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#drawer').hidden){drawer(false);$('#menu').focus()}
 if(overlay.open&&$('.bigPicture:not(.actual)')&&['ArrowLeft','ArrowRight'].includes(e.key))showPic(zoomIndex+(e.key==='ArrowLeft'?-1:1))
});
window.addEventListener('hashchange',()=>render(!document.body.classList.contains('entryMode')));
window.addEventListener('resize',()=>{if(innerWidth>1100)drawer(false)});
render()
