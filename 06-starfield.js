const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function motionSetting(on){
  document.documentElement.classList.toggle('still',!on);
  document.dispatchEvent(new Event('skysetting'));
}
(()=>{
const el=document.querySelector('#sky'),ctx=el.getContext('2d'),base=document.createElement('canvas'),c=base.getContext('2d');
let w,h,scale,twinkles=[],last=0,seed=2700,frame=0;
const rnd=()=> (seed=(seed*16807)%2147483647)/2147483647;
const tint=['196,220,255','175,204,255','255,227,185','251,249,232'];
function glow(p,x,y,r,col,str){
 const g=p.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba('+col+','+str+')');g.addColorStop(1,'rgba('+col+',0)');
 p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
}
function star(p,x,y,s,color,intensity){
 p.globalAlpha=intensity;
 glow(p,x,y,5*s,color,.32);
 p.beginPath();p.arc(x,y,.8*s,0,7);p.fillStyle='rgb('+color+')';p.fill();
 if(s>1.72){
   p.beginPath();p.moveTo(x-s*4.3,y);p.lineTo(x-.46*s,y-.36*s);p.lineTo(x,y-s*5.7);p.lineTo(x+.46*s,y-.36*s);p.lineTo(x+s*4.3,y);p.lineTo(x+.46*s,y+.36*s);p.lineTo(x,y+s*5.7);p.lineTo(x-.46*s,y+.36*s);p.closePath();p.fill();
 }
 p.globalAlpha=1
}
function build(){
 seed=2871;scale=Math.min(2,devicePixelRatio||1);
 w=el.clientWidth;h=el.clientHeight;
 base.width=el.width=w*scale;base.height=el.height=h*scale;
 c.scale(scale,scale);ctx.scale(scale,scale);twinkles=[];
 c.globalCompositeOperation='lighter';
 for(let i=0;i<1300;i++){
    const x=rnd()*w,y=h*(.71-.77*x/w)+(rnd()+rnd()+rnd()-1.5)*h*.23;
    const s=(rnd()**2+.02)*Math.min(157,w*.16);
    glow(c,x,y,s,i%4===0?'93,55,163':i%3?'32,79,159':'63,106,191',.012+rnd()*.026)
 }
 for(let i=0;i<w*h/345;i++){
    const sz=rnd()**5*1.04+.16, x=rnd()*w,y=rnd()*h,color=tint[Math.floor(rnd()*4)];
    if(i%32===0)twinkles.push([x,y,sz*1.4+.79,color,rnd()*7]);
    else star(c,x,y,sz,color,rnd()*.75+.14)
 }
 for(let i=0;i<18;i++){
   const x=rnd()*w,y=rnd()*h,s=25+rnd()*170;
   const g=c.createLinearGradient(x,y,x+s,y-s*.55);
   g.addColorStop(0,'rgba(190,210,255,0)');g.addColorStop(.83,'rgba(142,177,255,.32)');g.addColorStop(1,'rgba(242,211,167,0)');
   c.strokeStyle=g;c.lineWidth=.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+s,y-s*.55);c.stroke();
 }
 last=0;draw(performance.now(),true)
}
function draw(t,once=false){
 if(!once)frame=requestAnimationFrame(draw);
 if(!once&&t-last<60)return;
 last=t;
 ctx.clearRect(0,0,w,h);ctx.drawImage(base,0,0,w,h);
 for(const [x,y,s,k,d] of twinkles)star(ctx,x,y,s,k,.63+.37*Math.sin(t/770+d));
}
function run(){
 cancelAnimationFrame(frame);
 if(!document.hidden&&!document.documentElement.classList.contains('still'))frame=requestAnimationFrame(draw)
}
new ResizeObserver(build).observe(el);
document.addEventListener('skysetting',run);document.addEventListener('visibilitychange',run);build();run()
})();
