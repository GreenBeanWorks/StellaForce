(()=>{
'use strict';
const languageButtons=$('#languageSelect'),headerButton=$('#headerLang'),gateButton=$('#gateLang');
const options=['ko','ja','en'];
function applyInterface(){
 document.documentElement.lang=sfLocale;
 document.querySelector('meta[name="description"]').content=sfText('북극성의 힘을 받은 초대 스텔라포스 이샛별. 그녀의 빛을 이어받은 다섯 별의 아이들이 지구를 지킨다.');
 for(const [sel,key] of [['.brand','스텔라포스 홈'],['#desktop','메인 메뉴'],['#settings','소리 및 화면 설정'],['#drawer','모바일 메뉴'],['#hold','지문을 1초간 눌러 입장'],['#entrance','우주전대 스텔라포스 입장']]){
   $(sel).setAttribute('aria-label',sfText(key))
 }
 for(const btn of [headerButton,gateButton]){
   btn.setAttribute('aria-label',sfText('언어 변경'));btn.title=sfText('언어 변경');
   btn.querySelector('b').textContent=sfLocale.toUpperCase();
 }

 $('#entrance .logo img').alt=sfText('우주전대 스텔라포스');
 label.textContent=sfText('지문을 1초간 눌러 입장');
 audioOption();musicState();
 clearTimeout(timer);$('#notice').textContent='';$('#notice').classList.remove('shown');
}
// Refresh labels without tearing down the 3D scene, its camera or the loaded cart.
function translateStation(){
 const copy=document.createElement('template');
 copy.innerHTML=system();
 const fresh=copy.content;
 for(const sel of ['.chapterHead','.sf-hint','.sf-name','.sf-name+p']){
  main.querySelector(sel).innerHTML=fresh.querySelector(sel).innerHTML;
 }
 for(const sel of ['.sf-original','.sf-mesh','.cartSlot','.sf-dialog','.sf-zoom','[data-view]','.cartBtn']){
  const localized=fresh.querySelectorAll(sel);
  main.querySelectorAll(sel).forEach((el,i)=>{
   for(const attr of ['aria-label','alt','title']){
    if(localized[i].hasAttribute(attr))el.setAttribute(attr,localized[i].getAttribute(attr));
   }
  });
 }
 const spin=main.querySelector('[data-view=spin]'),caption=sfText(spin.getAttribute('aria-pressed')==='true'?'회전 정지':'자동 회전');
 spin.setAttribute('aria-label',caption);spin.querySelector('span').textContent=caption;
 const result=main.querySelector('.changeResult');
 if(!result.hidden&&result.dataset.color)presentCart(result,crew.find(m=>m.id===result.dataset.color));
 const text=main.querySelector('.changeWord');
 if(text)text.textContent=sfText('성좌강림!');
 drawer(false);nav();document.title=routes.system+' | '+sfText('우주전대 스텔라포스');
}
function changeLanguage(code){
 if(!options.includes(code))return;
 const changed=sfLocale!==code,scroll=window.scrollY;
 sfLocale=code;
 if(changed)localizeData();
 applyInterface();
 if(overlay.open)overlay.close();
 if(changed){
  if(state.page==='system'&&main.querySelector('.sf-station'))translateStation();
  else render(false);
  window.scrollTo(0,scroll);
 }
}
window.sfPickLanguage=function(code){
 if(!options.includes(code)||!gate.classList.contains('picking')||gate.hidden)return;
 languageButtons.removeAttribute('aria-busy');
 for(const b of languageButtons.querySelectorAll('button'))b.classList.remove('pending');
 changeLanguage(code);
 gate.classList.remove('picking');
 pad.focus({preventScroll:true});
};
gateButton.onclick=()=>{
 if(arrived||gate.hidden)return;
 cancelHold();
 gate.classList.add('picking');
 gate.setAttribute('aria-label','언어 선택 · 言語を選択 · Choose a language');
 languageButtons.querySelector('[data-locale="'+sfLocale+'"]').focus({preventScroll:true});
};
headerButton.onclick=()=>{
 drawer(false);
 modal('<h2 id="dialogTitle">'+sfText('언어 선택')+'</h2><div class="languageList">'+languageButtons.querySelector('.languageList').innerHTML+'</div>','prefs languageDialog');
 const current=overlay.querySelector('[data-locale="'+sfLocale+'"]');
 current.setAttribute('aria-current','true');current.focus({preventScroll:true});
};
overlay.addEventListener('click',e=>{
 const button=e.target.closest('[data-locale]');
 if(!button||!overlay.classList.contains('languageDialog'))return;
 changeLanguage(button.dataset.locale);headerButton.focus({preventScroll:true});
});
if(sfQueuedLanguage)window.sfPickLanguage(sfQueuedLanguage);
})();
