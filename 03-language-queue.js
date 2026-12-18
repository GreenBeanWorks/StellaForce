// Record early taps even while the offline illustration bundle is loading.
let sfQueuedLanguage='';
document.getElementById('languageSelect').onclick=function(e){
 const button=e.target.closest('[data-locale]');
 if(!button)return;
 if(typeof window.sfPickLanguage==='function')window.sfPickLanguage(button.dataset.locale);
 else{
   sfQueuedLanguage=button.dataset.locale;
   this.setAttribute('aria-busy','true');
   for(const b of this.querySelectorAll('button'))b.classList.toggle('pending',b===button);
 }
}
