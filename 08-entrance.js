'use strict';
const gate=$('#entrance'),pad=$('#hold'),label=$('#holdLabel'),ring=$('#meter'),chant=$('#chant');
let voiced=read('voiced',true);
let started=0, pointer=null, keyHeld='', holdTimer, progressFrame, transitionTimer, arrived=false, retryVoice=false;
const duration=1000;
function audioOption(){
 const mute=$('#voice');
 mute.setAttribute('aria-pressed',String(voiced));
 mute.setAttribute('aria-label',voiced?sfText("입장 음성 끄기"):sfText("입장 음성 켜기"))
}
audioOption();
$('#voice').onclick=()=>{voiced=!voiced;save('voiced',voiced);audioOption()};
function playCall(){
 if(!voiced)return;
 retryVoice=false;
 chant.volume=.82;
 chant.play().catch(()=>{retryVoice=true})
}
function resumeCall(){
 if(!retryVoice||!arrived||!voiced)return;
 retryVoice=false;
 chant.play().catch(()=>{if(!gate.hidden)retryVoice=true});
}
function showEntrance(){
 if(!track.paused)music(false);
 if(location.hash&&location.hash!=='#home')location.hash='home';
 clearTimeout(transitionTimer);cancelHold();
 arrived=false;retryVoice=false;
 chant.pause();chant.currentTime=0;
 document.body.classList.add('entryMode');
 drawer(false);$('header').inert=true;main.inert=true;
 gate.classList.remove('complete','scanning');gate.hidden=false;
 ring.setAttribute('stroke-dashoffset',100);
 label.textContent=sfText("지문을 1초간 눌러 입장");pad.focus({preventScroll:true})
}
function enter(){
 if(arrived||!started||document.hidden)return;
 arrived=true;started=0;clearTimeout(holdTimer);cancelAnimationFrame(progressFrame);
 ring.setAttribute('stroke-dashoffset','0');
 label.textContent=sfText("스텔라포스!");
 playCall();
 gate.classList.remove('scanning');gate.classList.add('complete');
 document.body.classList.add('entering');
 window.scrollTo(0,0);
 transitionTimer=setTimeout(()=>{
   gate.hidden=true;main.inert=false;$('header').inert=false;
   document.body.classList.remove('entryMode','entering');
   main.focus({preventScroll:true});
   opening();
 },motion?530:80)
}
function tick(){
 if(!started||arrived)return;
 let elapsed=Math.min(1,(performance.now()-started)/duration);
 ring.setAttribute('stroke-dashoffset',100-elapsed*100);
 if(elapsed>=1)enter();else progressFrame=requestAnimationFrame(tick)
}
function startHold(){
 if(arrived||started||gate.hidden||gate.classList.contains('picking'))return;
 started=performance.now();gate.classList.add('scanning');
 label.textContent=sfText("인식 중 · 계속 눌러 주세요");
 holdTimer=setTimeout(enter,duration);
 progressFrame=requestAnimationFrame(tick)
}
function cancelHold(){
 pointer=null;keyHeld='';clearTimeout(holdTimer);cancelAnimationFrame(progressFrame);
 started=0;
 if(arrived)return;
 gate.classList.remove('scanning');
 label.textContent=sfText("지문을 1초간 눌러 입장");
 ring.setAttribute('stroke-dashoffset','100')
}
function endHold(){
 if(started&&performance.now()-started>=duration)enter();
 cancelHold();resumeCall()
}
pad.addEventListener('pointerdown',e=>{
 if(arrived||!e.isPrimary||e.button!==0||started)return;
 e.preventDefault();pointer=e.pointerId;
 try{pad.setPointerCapture(pointer)}catch{}
 startHold()
});
pad.addEventListener('pointermove',e=>{
 if(pointer!==e.pointerId||arrived)return;
 const rc=pad.getBoundingClientRect();
 if(e.clientX<rc.left-24||e.clientX>rc.right+24||e.clientY<rc.top-24||e.clientY>rc.bottom+24)cancelHold()
});
window.addEventListener('pointerup',e=>{if(e.pointerId===pointer)endHold();else resumeCall()},true);
for(const event of ['pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(e.pointerId===pointer)cancelHold()});
pad.addEventListener('contextmenu',e=>e.preventDefault());
pad.addEventListener('keydown',e=>{
 if(!['Enter',' '].includes(e.key))return;
 e.preventDefault();if(e.repeat||started||arrived)return;
 keyHeld=e.key;startHold()
});
window.addEventListener('keyup',e=>{if(e.key===keyHeld)endHold()});
window.addEventListener('touchend',resumeCall,{passive:true});
window.addEventListener('blur',cancelHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
pad.addEventListener('click',e=>{
 if(e.detail===0&&!arrived&&!started){startHold();return}
 if(arrived)resumeCall()
});
