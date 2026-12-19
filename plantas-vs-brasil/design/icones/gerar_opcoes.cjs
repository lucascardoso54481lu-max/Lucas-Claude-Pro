const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/jogo.html');await p.waitForTimeout(3000);
const urls=await p.evaluate(()=>{
 const I=window.__I,TAU=Math.PI*2,out={};
 function nova(fn){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const r=I.set(g);try{g.save();fn(g);g.restore();}finally{I.set(r);}return c.toDataURL();}
 function raios(g,cx,cy,n,cor){g.save();g.translate(cx,cy);for(let i=0;i<n;i++){g.rotate(TAU/n);g.beginPath();g.moveTo(0,0);g.lineTo(-45,-520);g.lineTo(45,-520);g.closePath();g.fillStyle=cor;g.fill();}g.restore();}
 // A: Açaí com solzinho (arte nova)
 out.A=nova(g=>{g.fillStyle=I.gradR(256,200,20,420,['#8be06a','#2fa84f','#0f6a30']);g.fillRect(0,0,512,512);raios(g,256,230,14,'rgba(255,240,120,0.16)');
  I.elip(256,440,170,40,0,'rgba(0,0,0,0.25)');g.save();g.translate(236,462);g.scale(3.1,3.1);I.planta('acai',0.3,{});g.restore();
  g.save();g.translate(420,96);g.scale(2.1,2.1);I.sol(0,0,22,0.4);g.restore();});
 // B: Boliche de Abóbora
 out.B=nova(g=>{g.fillStyle=I.gradR(256,256,30,400,['#ffd27a','#f08a1c','#9a4a08']);g.fillRect(0,0,512,512);raios(g,256,256,12,'rgba(255,255,255,0.13)');
  for(let k=0;k<3;k++)I.linha(60-k*10,330+k*34,190-k*14,330+k*34,'rgba(255,255,255,0.7)',10);
  I.elip(300,420,150,30,0,'rgba(0,0,0,0.25)');g.save();g.translate(290,280);g.scale(4.6,4.6);g.rotate(-0.25);I.bola('abobora',0,0.2);g.restore();});
 // C: Duelo planta x lenda
 out.C=nova(g=>{g.fillStyle=I.gradL(0,0,0,512,['#5fd06a','#1e9b4b']);g.fillRect(0,0,512,512);
  g.beginPath();g.moveTo(330,0);g.lineTo(512,0);g.lineTo(512,512);g.lineTo(190,512);g.closePath();g.fillStyle=I.gradL(0,0,0,512,['#4a2a8a','#1e1040']);g.fill();
  g.beginPath();g.moveTo(330,0);g.lineTo(190,512);g.strokeStyle='#ffd23f';g.lineWidth=14;g.stroke();
  g.save();g.translate(150,450);g.scale(2.1,2.1);I.planta('acai',0.3,{});g.restore();
  g.save();g.translate(385,460);g.scale(1.9,1.9);I.lenda('curupira',0.2,{estado:'parado'});g.restore();
  I.texto('VS',262,270,92,'#ffd23f',{contorno:'#3b2416',lw:14});});
 // D: Letreiro
 out.D=nova(g=>{g.fillStyle=I.gradR(256,240,20,420,['#3fc860','#1e9b4b','#0b4a22']);g.fillRect(0,0,512,512);raios(g,256,230,16,'rgba(255,225,77,0.14)');
  g.save();g.translate(256,128);g.scale(1.3,1.3);I.sol(0,0,22,0.4);g.restore();
  I.letreiro('Plantas',256,262,104,'#ffd84a','#2b1a12',1);I.letreiro('vs',256,330,56,'#fff6e0','#2b1a12',2);I.letreiro('Brasil',256,420,116,'#4cc96a','#2b1a12',3);});

 // E: trio de plantas
 out.E=nova(g=>{g.fillStyle=I.gradL(0,0,0,512,['#9fdcff','#5fc0ff']);g.fillRect(0,0,512,512);raios(g,256,60,14,'rgba(255,255,255,0.15)');
  g.beginPath();g.ellipse(256,560,420,230,0,0,TAU);g.fillStyle=I.gradL(0,330,0,512,['#62c06a','#2f8a3a']);g.fill();
  g.save();g.translate(120,430);g.scale(1.9,1.9);I.planta('pimenta',0.3,{});g.restore();
  g.save();g.translate(390,440);g.scale(1.9,1.9);I.planta('abobora',0.3,{estagio:2});g.restore();
  g.save();g.translate(250,470);g.scale(2.6,2.6);I.planta('acai',0.3,{});g.restore();});
 // F: Solzinho gigante
 out.F=nova(g=>{g.fillStyle='#1e9b4b';g.fillRect(0,0,512,512);
  g.beginPath();g.moveTo(256,30);g.lineTo(490,256);g.lineTo(256,482);g.lineTo(22,256);g.closePath();g.fillStyle='#ffd23f';g.fill();
  raios(g,256,256,18,'rgba(255,255,255,0.18)');
  g.save();g.translate(256,256);g.scale(6.2,6.2);I.sol(0,0,22,0.4);g.restore();});
 // G: Curupira de noite
 out.G=nova(g=>{g.fillStyle=I.gradR(256,200,20,430,['#7a4ac2','#3a1a72','#140830']);g.fillRect(0,0,512,512);
  for(let k=0;k<26;k++){I.circ((k*197)%512,(k*131)%300,2+(k%3),'rgba(255,255,220,0.7)');}
  I.circ(420,90,46,'#fff4c0');I.circ(440,78,40,'#3a1a72');
  I.elip(256,470,150,30,0,'rgba(0,0,0,0.35)');g.save();g.translate(256,478);g.scale(3.2,3.2);I.lenda('curupira',0.4,{estado:'parado'});g.restore();});
 // H: Strike de abóbora
 out.H=nova(g=>{g.fillStyle=I.gradL(0,0,0,512,['#5fd06a','#1e7a3a']);g.fillRect(0,0,512,512);raios(g,330,300,12,'rgba(255,240,150,0.13)');
  g.save();g.translate(370,440);g.rotate(0.35);g.scale(1.9,1.9);I.lenda('curupira',0.2,{estado:'parado'});g.restore();
  g.save();g.translate(450,450);g.rotate(0.6);g.scale(1.6,1.6);I.lenda('saci',0.2,{estado:'parado'});g.restore();
  for(let k=0;k<3;k++)I.linha(30,300+k*36,120-k*20,300+k*36,'rgba(255,255,255,0.75)',10);
  g.save();g.translate(200,330);g.scale(3.3,3.3);g.rotate(-0.3);I.bola('abobora',0,0.2);g.restore();
  I.texto('STRIKE!',256,92,84,'#ffd23f',{contorno:'#3b2416',lw:14});});
 return out;});
const fs=require('fs');for(const k in urls)fs.writeFileSync('icone_'+k+'.png',Buffer.from(urls[k].split(',')[1],'base64'));
await b.close();})();
