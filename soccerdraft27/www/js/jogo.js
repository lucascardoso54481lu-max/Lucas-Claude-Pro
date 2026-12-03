const VERSAO='Beta 15.1';
/* ===== MOTOR DE ÁUDIO (Web Audio API) =====
   Sons gravados em arquivo (pasta sons/, Opus 48 kHz), mixados em quatro canais:
   música (só nos menus), efeitos, torcida e o volume geral, que passa por um limitador
   para nada estourar quando o gol, a torcida e o apito tocam juntos.
   Se algum arquivo não carregar, o som sintetizado antigo entra no lugar. */
const SFX=(()=>{
  let ctx=null,master=null,limiter=null,musicBus=null,sfxBus=null,crowdBus=null,cfx=null,noiseBuf=null;
  let musicOn=true,sfxOn=true,inMatch=false,visible=true,tension=0,bootWant=false;
  let musicSrc=null,crowdSrc=null,crowdGain=null,crowdLp=null,loading=null,hinoAtual=null;
  const VOL={geral:85,musica:80,efeitos:100,torcida:90};
  try{Object.assign(VOL,JSON.parse(localStorage.getItem('sd27_vol')||'{}'))}catch(e){}
  const BUF={};
  const NAMES=['boot','music','crowd','goal','goalopp','sting','oooh','applause','kickoff','cheer','whistle','whistle_long','whistle_end','kick','shot','post','save','click','whoosh','card','coin','hino'];   // 11.0: 'hino' é opcional (sons/hino.ogg)
  const AC=window.AudioContext||window.webkitAudioContext;
  // curva de volume: o ouvido percebe em escala logarítmica, então o slider segue um quadrado
  const vg=k=>{const v=Math.max(0,Math.min(100,+VOL[k]||0))/100;return v*v};
  const ensure=()=>{
    if(!ctx){
      if(!AC)return null;
      try{ctx=new AC({latencyHint:'interactive'})}catch(e){ctx=new AC()}
      limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-6;limiter.knee.value=4;limiter.ratio.value=12;limiter.attack.value=.002;limiter.release.value=.18;
      limiter.connect(ctx.destination);
      master=ctx.createGain();master.gain.value=vg('geral')*1.25;master.connect(limiter);
      musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(master);
      sfxBus=ctx.createGain();sfxBus.gain.value=sfxOn?vg('efeitos'):0;sfxBus.connect(master);
      crowdBus=ctx.createGain();crowdBus.gain.value=0;crowdBus.connect(master);
      // reações da torcida (gol, uuuh, aplauso): seguem o volume da torcida, dentro ou fora da partida
      cfx=ctx.createGain();cfx.gain.value=sfxOn?vg('torcida')*1.25:0;cfx.connect(master);
      noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      load();
    }
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  };
  // carrega a música e a torcida primeiro (são as que tocam sozinhas), depois o resto
  function load(){
    if(loading)return loading;
    const one=n=>fetch('sons/'+n+'.ogg').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})
      .then(ab=>new Promise((ok,no)=>{const p=ctx.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)}))
      .then(b=>{BUF[n]=b;if(n==='music'||n==='crowd')update()}).catch(()=>{});
    loading=one('boot').then(()=>{if(bootWant&&BUF.boot&&visible)play('boot',{gain:.5})}).then(()=>one('music')).then(()=>one('click')).then(()=>Promise.all(NAMES.filter(n=>n!=='music'&&n!=='click').map(one)));
    return loading;
  }
  const now=()=>ctx?ctx.currentTime:0;
  // toca um arquivo; devolve false se ele ainda não carregou (aí entra o som sintetizado)
  function play(n,o={}){
    const b=BUF[n];if(!b)return false;
    const s=ctx.createBufferSource();s.buffer=b;
    if(o.rate)s.playbackRate.value=o.rate;
    const g=ctx.createGain();g.gain.value=o.gain==null?1:o.gain;
    let last=g;s.connect(g);
    if(o.pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=o.pan;g.connect(p);last=p}
    last.connect(o.bus||sfxBus);
    s.start(o.when||now());
    return true;
  }
  const rnd=(a,b)=>a+Math.random()*(b-a);
  /* ----- sons sintetizados (reserva, caso um arquivo falhe) ----- */
  const tone=(freq,t,dur,type,vol,bus,att=.01,rel)=>{
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur+(rel||0));
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+(rel||0)+.05);
    return o;
  };
  const noise=(t,dur,vol,type,freq,q,bus,att=.02)=>{
    const s=ctx.createBufferSource();s.buffer=noiseBuf;
    const f=ctx.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(freq,t);f.Q.value=q||1;
    const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(bus);
    s.start(t,Math.random()*Math.max(0,1.9-dur));s.stop(t+dur+.05);
    return f;
  };
  function drumKick(t,bus,vol){
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+.17);
  }
  const roarSynth=(t,dur,vol)=>{noise(t,dur,vol,'bandpass',650,.5,sfxBus,.18);noise(t,dur*.9,vol*.6,'bandpass',1400,.7,sfxBus,.25)};
  const sfxReady=()=>sfxOn&&visible&&ensure();

  // liga/desliga música e torcida conforme a cena, com transição suave
  function update(fast){
    if(!ctx)return;
    const t=now(),wantMusic=musicOn&&visible&&!inMatch,wantCrowd=sfxOn&&visible&&inMatch;
    musicBus.gain.cancelScheduledValues(t);musicBus.gain.setValueAtTime(musicBus.gain.value,t);
    musicBus.gain.linearRampToValueAtTime(wantMusic?vg('musica')*1.6:0,t+(fast?.08:wantMusic?1.4:.6));
    if(wantMusic&&!musicSrc&&BUF.music){
      musicSrc=ctx.createBufferSource();musicSrc.buffer=BUF.music;musicSrc.loop=true;musicSrc.connect(musicBus);musicSrc.start(t+.05);
    }
    if(!wantMusic&&musicSrc){const ms=musicSrc;musicSrc=null;setTimeout(()=>{try{ms.stop()}catch(e){}},900)}
    sfxBus.gain.setTargetAtTime(sfxOn&&visible?vg('efeitos'):0,t,.05);
    cfx.gain.setTargetAtTime(sfxOn&&visible?vg('torcida')*1.25:0,t,.05);
    // torcida de fundo em loop; com a bola perto do gol ela fica mais alta e mais aberta
    if(wantCrowd&&!crowdSrc&&BUF.crowd){
      crowdSrc=ctx.createBufferSource();crowdSrc.buffer=BUF.crowd;crowdSrc.loop=true;
      crowdLp=ctx.createBiquadFilter();crowdLp.type='lowpass';crowdLp.frequency.value=2200;crowdLp.Q.value=.5;
      crowdGain=ctx.createGain();crowdGain.gain.value=.0001;
      crowdSrc.connect(crowdLp);crowdLp.connect(crowdGain);crowdGain.connect(crowdBus);
      crowdSrc.start(t,Math.random()*BUF.crowd.duration);
    }
    crowdBus.gain.cancelScheduledValues(t);crowdBus.gain.setValueAtTime(crowdBus.gain.value,t);
    crowdBus.gain.linearRampToValueAtTime(wantCrowd?vg('torcida')*1.5:0,t+(fast?.08:wantCrowd?1.5:.8));
    if(crowdGain)crowdGain.gain.setTargetAtTime(wantCrowd?.7+tension*.3:.0001,t,.6);
    if(crowdLp)crowdLp.frequency.setTargetAtTime(2200+tension*6000,t,.8);
    if(!wantCrowd&&crowdSrc){const cs=crowdSrc;crowdSrc=null;crowdGain=null;crowdLp=null;setTimeout(()=>{try{cs.stop()}catch(e){}},900)}
  }
  function setVol(k,v){
    if(!(k in VOL))return;
    VOL[k]=Math.max(0,Math.min(100,Math.round(+v)));
    if(ctx){
      const t=now();
      if(k==='geral')master.gain.setTargetAtTime(vg('geral')*1.25,t,.03);
      else update(true);
    }
  }
  function saveVol(){try{localStorage.setItem('sd27_vol',JSON.stringify(VOL))}catch(e){}}
  // amostra curta para ouvir o volume escolhido no slider
  function preview(k){
    if(!ensure()||!sfxOn)return;
    if(k==='torcida')play('cheer',{bus:cfx,gain:.8});
    else if(k!=='musica')play('kick',{gain:.8})||tone(660,now(),.06,'sine',.08,sfxBus);
  }

  return{
    unlock(){ensure();update()},
    // som da abertura: toca assim que o arquivo carregar (enquanto a logo gira)
    boot(){bootWant=true;if(!sfxOn)return;const c=ensure();if(c&&BUF.boot)play('boot',{gain:.5});setTimeout(()=>{bootWant=false},1200)},
    setHome(){ensure();update()},
    setMatch(v){if(inMatch===!!v)return;inMatch=!!v;tension=0;if(ctx)update()},
    setVisible(v){visible=!!v;if(ctx){update();if(visible&&ctx.state==='suspended')ctx.resume()}},
    setTension(x){x=Math.max(0,Math.min(1,x||0));if(Math.abs(x-tension)<.05)return;tension=x;if(ctx&&inMatch&&crowdGain){const t=now();crowdGain.gain.setTargetAtTime(.7+tension*.3,t,.8);crowdLp.frequency.setTargetAtTime(2200+tension*6000,t,.8)}},
    setMusic(v){musicOn=!!v;if(ctx)update()},
    setSfx(v){sfxOn=!!v;if(ctx)update()},
    musicOn:()=>musicOn,sfxOn:()=>sfxOn,
    loaded:()=>Object.keys(BUF).length,
    vol:k=>VOL[k],setVol,saveVol,
    preview,
    toggleMute(){const m=!(musicOn||sfxOn);musicOn=sfxOn=m;ensure();update();return !m},
    isMuted:()=>!musicOn&&!sfxOn,
    click(){if(!sfxReady())return;play('click',{gain:.7,rate:rnd(.97,1.03)})||tone(660,now(),.06,'sine',.05,sfxBus)},
    card(){if(!sfxReady())return;if(play('card',{gain:.75}))return;const t=now();tone(440,t,.08,'triangle',.06,sfxBus);tone(660,t+.05,.12,'triangle',.06,sfxBus);tone(990,t+.1,.14,'sine',.035,sfxBus)},
    whoosh(){if(!sfxReady())return;if(play('whoosh',{gain:.55,rate:rnd(.9,1.15)}))return;const f=noise(now(),.28,.06,'bandpass',600,1.2,sfxBus,.05);f.frequency.exponentialRampToValueAtTime(2400,now()+.25)},
    coin(){if(!sfxReady())return;if(play('coin',{gain:.6}))return;const t=now();tone(988,t,.08,'square',.03,sfxBus);tone(1319,t+.08,.22,'square',.03,sfxBus)},
    whistle(long=false){
      if(!sfxReady())return;
      if(play(long?'whistle_long':'whistle',{gain:long?.16:.2,rate:rnd(.98,1.02)}))return;
      const t=now(),dur=long?.65:.28,o=ctx.createOscillator(),lfo=ctx.createOscillator(),lg=ctx.createGain(),g=ctx.createGain();
      o.type='sine';o.frequency.setValueAtTime(2850,t);lfo.frequency.value=38;lg.gain.value=110;lfo.connect(lg);lg.connect(o.frequency);
      g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.03,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur);
      o.connect(g);g.connect(sfxBus);o.start(t);lfo.start(t);o.stop(t+dur+.02);lfo.stop(t+dur+.02);
    },
    whistleEnd(){
      if(!sfxReady())return;
      if(play('whistle_end',{gain:.18})){if(inMatch)play('applause',{bus:cfx,gain:.9,when:now()+.9});return}
      this.whistle(false);setTimeout(()=>this.whistle(false),340);setTimeout(()=>this.whistle(true),680);
    },
    kick(){if(!sfxReady())return;if(play('kick',{gain:.8,rate:rnd(.9,1.12),pan:rnd(-.2,.2)}))return;const t=now();drumKick(t,sfxBus,.18);noise(t,.06,.08,'bandpass',700,1.2,sfxBus,.005)},
    // GOL: a torcida explode (vozes, aplausos, cornetas) com a vinheta por cima; gol do adversário soa de longe
    goal(mine=true){
      if(!sfxReady())return;
      const t=now();
      play('shot',{gain:.9,rate:rnd(.95,1.05)})||this.kick();
      if(mine){
        if(!play('goal',{bus:cfx,gain:1.15,when:t+.04})){roarSynth(t,3.4,.32)}
        play('sting',{gain:.5,when:t+.12});
      }else if(!play('goalopp',{bus:cfx,gain:1,when:t+.05}))roarSynth(t,2,.12);
    },
    // chance perdida: "uuuuh" do estádio inteiro
    oooh(){if(!sfxReady())return;if(play('oooh',{bus:cfx,gain:1}))return;const t=now(),f=noise(t,1.3,.13,'bandpass',950,.9,sfxBus,.12);f.frequency.exponentialRampToValueAtTime(380,t+1.2)},
    save(){if(!sfxReady())return;const t=now();if(!play('save',{gain:.9})){this.kick()}play('applause',{bus:cfx,gain:.7,when:t+.12})||roarSynth(t+.05,1.2,.1)},
    post(){if(!sfxReady())return;if(!play('post',{gain:.75})){const t=now();tone(980,t,.28,'square',.05,sfxBus);tone(620,t+.03,.32,'triangle',.06,sfxBus)}if(inMatch)this.oooh()},
    crowd(){if(!sfxReady())return;play('cheer',{bus:cfx,gain:.7,rate:rnd(.95,1.05)})||roarSynth(now(),.7,.07)},
    /* 11.0: hino da entrada em campo. Se existir sons/hino.ogg, toca o arquivo (é só colocar o seu áudio na pasta
       sons com esse nome); senão, uma fanfarra original sintetizada aqui (acordes de metais e melodia, sem música
       de terceiros). hinoDur() diz quanto tempo os jogadores ficam parados (o arquivo, até 45 s; a fanfarra, 7 s). */
    hinoDur(){return BUF.hino?Math.min(45,Math.max(3,BUF.hino.duration)):7},
    hino(){
      if(!sfxReady())return;this.hinoPara();
      const t0=now(),hg=ctx.createGain();hg.gain.value=1;hg.connect(sfxBus);
      const nodes=[];hinoAtual={hg,nodes};
      if(BUF.hino){const s=ctx.createBufferSource();s.buffer=BUF.hino;s.connect(hg);s.start(t0);nodes.push(s);return}
      // fanfarra: 8 compassos de ~0,85 s (I–IV–V–I–vi–IV–V7–I em dó) com melodia de trompete por cima
      const C=[[261.6,329.6,392],[349.2,440,523.3],[392,493.9,587.3],[261.6,329.6,392],[220,261.6,329.6],[349.2,440,523.3],[392,493.9,587.3,698.5],[261.6,329.6,392,523.3]];
      const MEL=[[523.3,1],[587.3,.5],[659.3,.5],[698.5,1],[659.3,.5],[587.3,.5],[587.3,1],[523.3,1],[440,1],[523.3,.5],[587.3,.5],[659.3,1],[587.3,1],[659.3,.5],[698.5,.5],[784,2]];
      const B=.85,lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;lp.connect(hg);
      const nota=(f,t,d,tipo,v,dest)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=tipo;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+Math.max(.07,d-.12));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.05);nodes.push(o)};
      C.forEach((ac,i)=>ac.forEach(f=>{nota(f,t0+i*B,B*.98,'sawtooth',.012,lp);nota(f/2,t0+i*B,B*.98,'triangle',.02,hg)}));
      let t=t0;MEL.forEach(([f,d])=>{nota(f,t,d*B*.5*.96,'triangle',.05,hg);nota(f*2,t,d*B*.5*.9,'sine',.008,hg);t+=d*B*.5});
      // tímpano no começo de cada compasso
      for(let i=0;i<8;i++)drumKick(t0+i*B,hg,i%4===0?.14:.08);
    },
    hinoPara(){if(!hinoAtual||!ctx)return;const {hg,nodes}=hinoAtual;hinoAtual=null;const t=now();try{hg.gain.setTargetAtTime(0,t,.12);setTimeout(()=>{nodes.forEach(n=>{try{n.stop()}catch(e){}});try{hg.disconnect()}catch(e){}},700)}catch(e){}},
    // começo de partida: torcida explode com o apito
    kickoff(){if(!sfxReady())return;play('kickoff',{bus:cfx,gain:1})||roarSynth(now(),2,.16)}
  };
})();

const FORM={"4-3-3":[4,3,3],"4-2-4":[4,2,4],"4-4-2":[4,4,2],"3-5-2":[3,5,2],"3-4-3":[3,4,3],"5-3-2":[5,3,2],"4-2-3-1":[4,2,3,1]};
const ROLE={GOL:"Goleiro",DEF:"Defensor",MEI:"Meia",ATA:"Atacante"};
const RAW={
GOL:"Dudu Paredão:5,Caio Mãozona:4,Bento Luvas:3,Tonho Peneira:2,Zeca Frango:1",
DEF:"Brutus Muralha:5,Rafa Cortez:4,Léo Trancado:4,Nino Barreira:3,Vitor Garra:3,Gil Escudeiro:3,Jão Tropeço:2,Beto Cabeção:2,Totó Derrapa:1,Ney Machado:4,Davi Ferrolho:3,Cacá Tijolo:2",
MEI:"Matteo Maestro:5,Enzo Visão:4,Lucas Armador:4,Pedrinho Giro:4,Hugo Passe:3,Fabi Ritmo:3,Dani Ponteiro:3,Kaká Lento:2,Juca Cansado:2,Rui Bolinha:1,Théo Cérebro:4,Xandi Corre:3",
ATA:"Zé Foguete:5,Rômulo Canhão:5,Dinho Gol:4,Vini Drible:4,Mateus Faro:4,Bruno Oportuno:3,Tião Chutão:3,Nando Raspão:2,Léo Perdido:2,Chico Cabeceio:3,Pardal Veloz:3,Bóris Travado:1"};
const P=[];let id=0;
for(const r in RAW)RAW[r].split(",").forEach(x=>{const[n,s]=x.split(":");P.push({id:id++,name:n,role:r,s:+s,stam:100})});
const byId=i=>P[i];
let form="4-3-3",lineup={},cur=null;
let kit={a:"#dc2626",b:"#ffffff",pattern:'liso'};
let _jc=0;const jersey=k=>{const cid='sc'+(_jc++);const pat=k.pattern||'liso';let detail='';if(pat==='listras')detail=`<path d="M9 4V21M12 3.5V21M15 4V21" stroke="${k.b}" stroke-width="1.4"/>`;else if(pat==='faixas')detail=`<path d="M7 9H17M7 14H17M7 19H17" stroke="${k.b}" stroke-width="1.6"/>`;else if(pat==='diagonal')detail=`<path d="M6 20L17 4M10 21L18 9" stroke="${k.b}" stroke-width="2"/>`;else if(pat==='faixa')detail=`<path d="M10 4H14V21H10Z" fill="${k.b}"/>`;return `<svg viewBox="0 0 24 24" stroke="#0007" stroke-width=".8" stroke-linejoin="round"><defs><clipPath id="${cid}"><path d="M8 3C9 5 15 5 16 3L17 9V21H7V9Z"/></clipPath></defs><path d="M8 3C9 5 15 5 16 3L17 9V21H7V9Z" fill="${k.a}"/><g clip-path="url(#${cid})" stroke="none">${detail}</g><path d="M8 3L3 6L5 10L7 9Z" fill="${k.b}"/><path d="M16 3L21 6L19 10L17 9Z" fill="${k.b}"/></svg>`};
const $=s=>document.querySelector(s);
// O Manager manda força fracionada (estr(ovr), ex.: 2,7): sem arredondar, a classe virava "t2.7" (cartão sem cor) e as estrelas saíam 4 no lugar de 5.
const stars=n=>{if(!Number.isInteger(n))n=Math.max(1,Math.min(5,Math.round(n)||1));return n>5?'★★★★★★':"★".repeat(n)+"☆".repeat(5-n)};
const tier=s=>"t"+(Number.isInteger(s)?s:Math.max(1,Math.min(5,Math.round(s)||1)));

/* ===== ESTAMINA =====
   10.2: o cansaço saiu do Draft. O Manager nunca teve cansaço (os jogadores entram com 100% em toda partida),
   então o valor fica sempre em 100 e nada desconta. As funções continuam porque a partida e o save chamam. */
const stVal=p=>p.stam==null?100:Math.max(0,Math.min(100,Math.round(p.stam)));
const stColor=v=>v>65?'#22c55e':v>35?'#facc15':'#ef4444';

/* ===== Progressão, lesões e cartinhas de treino ===== */
const TIERS={
 BRONZE:{nome:'Bronze',ordem:1,xpParaProximo:30,riscoBaseLesao:1.35},
 PRATA:{nome:'Prata',ordem:2,xpParaProximo:60,riscoBaseLesao:1.15},
 OURO:{nome:'Ouro',ordem:3,xpParaProximo:110,riscoBaseLesao:1},
 DIAMANTE:{nome:'Diamante',ordem:4,xpParaProximo:220,riscoBaseLesao:.8},
 PRETO:{nome:'Preto',ordem:5,xpParaProximo:999,riscoBaseLesao:.65}
};
const ORDEM_TIERS=['BRONZE','PRATA','OURO','DIAMANTE','PRETO'];
const TIER_POR_ESTRELA={1:'BRONZE',2:'PRATA',3:'OURO',4:'DIAMANTE',5:'PRETO',6:'PRETO'};
let cartinhasTreino=[];
let moedas=0;
try{moedas=Math.max(0,Number(localStorage.getItem('sd27_moedas')||0)||0)}catch(e){}
function salvarMoedas(){try{localStorage.setItem('sd27_moedas',String(moedas))}catch(e){}}
const moedasJogo=()=>Math.round(50*(MODO==='draft'?multDraft():1));
function ganharMoedasPorJogo(){moedas+=moedasJogo();salvarMoedas();}
// 10.2: a loja de energéticos saiu junto com o cansaço do Draft
function prepararProgressao(j){
 if(!j.tier)j.tier=TIER_POR_ESTRELA[Math.max(1,Math.min(6,j.s||1))]||'BRONZE';
 if(j.xpTreino==null)j.xpTreino=0;
 if(j.jogosFora==null)j.jogosFora=0;
 return j;
}
function calcularRiscoLesao(j){
 prepararProgressao(j);
 const excesso=Math.max(0,(100-stVal(j))-60);
 return Number(Math.min(45,excesso*.45*TIERS[j.tier].riscoBaseLesao).toFixed(1));
}
function sortearLesaoSeOcorrer(j){
 const chance=calcularRiscoLesao(j);
 if(Math.random()*100>=chance)return null;
 const peso=(100-stVal(j))+(6-TIERS[j.tier].ordem)*8;
 if(peso>=115)return {tipo:'Lesão grave',jogosFora:6};
 if(peso>=85)return {tipo:'Lesão muscular',jogosFora:3};
 return {tipo:'Estiramento leve',jogosFora:1};
}
function gerarCartinhaTreinoPosJogo(venceu){
 if(!venceu)return null;
 return {id:'halter-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),titulo:'Treino Físico',icone:'🏋️',xpGanho:30,usada:false};
}
function aplicarCartinhaTreino(j,card){
 if(MODO==='draft')return {ok:false,motivo:'As cartinhas de treino agora são usadas no modo Manager.'};
 prepararProgressao(j);
 if(!card||card.usada)return {ok:false,motivo:'Cartinha inválida ou já utilizada.'};
 let idx=ORDEM_TIERS.indexOf(j.tier);
 card.usada=true;
 if(idx===ORDEM_TIERS.length-1){card.usada=false;return {ok:false,motivo:'Jogadores Preta e Lenda já estão no nível máximo de treino. A Lenda só aparece por sorteio.'};}
 j.xpTreino+=card.xpGanho;
 let subiuTier=false;
 while(idx<ORDEM_TIERS.length-1&&j.xpTreino>=TIERS[ORDEM_TIERS[idx]].xpParaProximo){
  j.xpTreino-=TIERS[ORDEM_TIERS[idx]].xpParaProximo;idx++;j.tier=ORDEM_TIERS[idx];j.s=Math.min(6,(j.s||1)+1);subiuTier=true;
 }
 return {ok:true,subiuTier,novoTier:j.tier,xpAtual:j.xpTreino,xpNecessario:TIERS[j.tier].xpParaProximo};
}
/* 10.2: partida de torneio do Draft (mata-mata ou Liga + Copa) em andamento. Fica gravada no save enquanto
   a partida roda; se o jogo for fechado no meio, ao voltar ela conta como derrota por W.O. (0 x 3, sem prêmio).
   Antes dava para fechar o jogo quando estava perdendo e jogar a mesma partida de novo. */
let jogoTorneio=null,semPremio=false;
const torneioDraft=()=>!!lgCtx&&!lgCtx.mgr&&!lgCtx.car&&!lgCtx.ami&&!lgCtx.arena&&(lgCtx.kind==='ko'||!!league);
function marcaJogoTorneio(){if(!torneioDraft())return;jogoTorneio={kind:lgCtx.kind,oi:lgCtx.oi,label:lgCtx.label};if(typeof draftSalvar==='function')draftSalvar()}
// apito final: o placar já fica gravado. Se o jogo fechar na tela de resumo, ao voltar vale o placar real, não W.O.
function fimJogoTorneio(){if(jogoTorneio&&opp&&opp.res){jogoTorneio.res=opp.res;if(typeof draftSalvar==='function')draftSalvar()}}
function processarFimDePartida(venceu,idsAtuaram){
 if(!semPremio)ganharMoedasPorJogo();
 const avisos=[];
 // 10.2: sem cansaço não há mais lesão (o risco vinha da falta de energia); lesão antiga só vai acabando
 new Set([...Object.values(lineup),...Object.values(bench)]).forEach(id=>{const j=byId(id);if(!j)return;prepararProgressao(j);if(j.jogosFora>0)j.jogosFora--});
 // 10.3: as cartinhas de treino saíram do Draft e agora são ganhas no modo Manager
 return {avisos,card:null};
}
function abrirCartinhas(){
 const ids=[...Object.values(lineup),...Object.values(bench)];
 const jogadores=[...new Set(ids)].map(byId).filter(Boolean);
 $('#sheet').innerHTML=`<h2>🏋️ Cartinhas de treino <button class='chip' id='x'>Fechar</button></h2>`+
 (cartinhasTreino.length?`<p>Você tem <b>${cartinhasTreino.length}</b> cartinha(s). Cada uma concede 30 XP de treino.</p>`:`<p>Você ainda não tem cartinhas. Vença uma partida para ganhar uma!</p>`)+
 cartinhasTreino.map((c,i)=>`<div class='item2'><span style='font-size:1.6rem'>${c.icone}</span><span class='nm'><b>${c.titulo}</b><small>+${c.xpGanho} XP</small></span><button class='chip on' data-card='${i}' ${jogadores.length?'':'disabled'}>Usar</button></div>`).join('')+
 `<div class='lbl' style='margin:10px 0'>Escolha o jogador depois de selecionar uma cartinha.</div>`;
 $('#modal').classList.add('open');
}
function escolherAlvoCartinha(i){
 const c=cartinhasTreino[i];if(!c)return;
 const ids=[...new Set([...Object.values(lineup),...Object.values(bench)])];
 $('#sheet').innerHTML=`<h2>🏋️ Aplicar treino <button class='chip' id='bkc'>Voltar</button></h2>`+ids.map(id=>{const j=prepararProgressao(byId(id));return `<button class='item2 pickb' data-traintarget='${id}' ${j.tier==='PRETO'?'disabled style="opacity:.45"':''}><span class='nm'><b>${esc(j.name)}</b><small>${TIERS[j.tier].nome} · ${stars(j.s)} · XP ${j.xpTreino||0} · ${j.jogosFora?'🚑 '+j.jogosFora+' jogo(s) fora':'Disponível'}</small></span></button>`}).join('');
 $('#sheet').dataset.cardIndex=String(i);
}

// 10.2: sem barra de energia e sem perda de estrelas por cansaço no Draft
const stBarHTML=()=>'';
function stPen(p){return (p.jogosFora||0)>0?2:0}
function effStars(p,slotRole){
  const posP=slotRole?posPen(p.role,slotRole):0;
  const fatP=stPen(p);
  return Math.max(1,(p.s||1)-posP-fatP);
}
// Desgaste por partida de acordo com a qualidade (estrelas base):
// Jogadores mais fracos (1-2★) cansam bem mais rápido; estrelas/lendas (5-6★) têm melhor condicionamento físico
const DRAIN_BY_STAR={1:22,2:18,3:14,4:11,5:8,6:6};
const RECOVER_BENCH={1:14,2:16,3:18,4:20,5:22,6:24};

function drainSeasonStamina(){}   // 10.2: não desgasta mais (cansaço só existia no Draft e saiu)
function resetAllStamina(){
  P.forEach(p=>{p.stam=100});
}

function slots(f){const rows=FORM[f],out=[{k:"G",role:"GOL",row:rows.length+1}];
 rows.forEach((n,ri)=>{const role=ri==0?"DEF":ri==rows.length-1?"ATA":"MEI";
 for(let i=0;i<n;i++)out.push({k:ri+"-"+i,role,row:rows.length-ri})});
 return out}

// 12.2: nome nas cartinhas pequenas: inicial + sobrenome quando o nome completo não cabe (ex.: "V. Pinheiro")
function nomeCarta(n,max){n=String(n||'');max=max||12;if(n.length<=max)return n;const w=n.split(/\s+/).filter(Boolean);if(w.length<2)return n;const ab=w[0][0]+'. '+w.slice(1).join(' ');if(ab.length<=max+1)return ab;return w[0][0]+'. '+w[w.length-1]}
function renderMain(){
 $("#forms").innerHTML=Object.keys(FORM).map(f=>`<button class="chip ${f==form?"on":""}" data-f="${f}">${f}</button>`).join("");
 const sl=slots(form),rows={};
 sl.forEach(s=>(rows[s.row]=rows[s.row]||[]).push(s));
 const order=Object.keys(rows).map(Number).sort((a,b)=>b-a);
 $("#pitch").innerHTML=order.map(r=>`<div class="row">${rows[r].map(s=>{
 const p0=lineup[s.k]!=null?byId(lineup[s.k]):null;
 const penPos=p0?posPen(p0.role,s.role):0;
 const penFat=p0?stPen(p0):0;
 const totPen=penPos+penFat;
 const effS=p0?effStars(p0,s.role):0;
 return p0?`<div class="pc ${tier(p0.s)}" data-k="${s.k}" data-r="${s.role}">${totPen?`<span class='pen'>−${totPen}★</span>`:''}<span class="r">${p0.jogosFora>0?'🚑 ':''}${p0.role}${penPos?' ➜ '+s.role:''}</span><span class="ic">${face(p0,kit)}</span><span class="n" title="${esc(p0.name)}">${nomeCarta(p0.name)}</span><span class="st">${stars(effS)}</span>${stBarHTML(p0)}</div>`
 :`<div class="slot" data-k="${s.k}" data-r="${s.role}"><b>+</b>${s.role}</div>`}).join("")}</div>`).join("");
 const ps=starters();
 $("#cnt").textContent=ps.length;
 $("#avg").textContent=ps.length?(ps.reduce((a,p)=>a+p.s,0)/ps.length).toFixed(1)+" ★":"–";
}

function genPlayer(role){
 const r=Math.random()*100,s=r<DF[diff][0]?1:r<DF[diff][1]?2:r<DF[diff][2]?3:r<DF[diff][3]?4:5;
 const lg=role=='ATA'&&Math.random()<DF[diff][4]&&![...Object.values(lineup),...Object.values(bench)].some(i=>P[i].name==LEGEND)&&!P.slice(-2).some(q=>q.name==LEGEND);
 const p={id:P.length,name:lg?LEGEND:uname(),role,s:lg?6:s,stam:100};P.push(p);return p;
}
function openPick(k,role,all,rand){
 if(lineup[k]!=null||bench[k]!=null)return;
 cur=k;$("#sheet").dataset.role=role;
 if(admin&&!rand)return adminPick(k,role,all);
 if(!pend[k]||pend[k].role!=role)pend[k]={role,ids:[genPlayer(role).id,genPlayer(role).id,genPlayer(role).id]};
 const cs=pend[k].ids.map(byId);pickLock=true;
 SFX.card();
 $("#sheet").innerHTML=`<h2>Escolha 1 de 3 · ${ROLE[role]}</h2>
 <div class="pick">${cs.map(p=>`<div class="pc pk t${p.s}" data-p="${p.id}"><i class="cback"><svg viewBox="0 0 240 280"><use href="#sdlogo"/></svg></i><span class="r">${p.role}</span><span class="ic">${face(p,kit)}</span><span class="n">${p.name}</span><span class="st">${stars(p.s)}</span>${stBarHTML(p)}</div>`).join("")}</div>`;
 $("#modal").classList.add("open");
}
const close=()=>{if(lgCtx||pickLock)return;clearInterval(timer);live=null;stopEngine();$("#modal").classList.remove("open")};

/* ===== TROCA DE FORMAÇÃO A QUALQUER MOMENTO (REALOCANDO JOGADORES) ===== */
function changeFormation(newForm){
 if(!newForm||newForm===form)return;
 const oldIds=Object.values(lineup);
 form=newForm;
 lineup={};
 
 const pool=oldIds.map(byId);
 const newSlots=slots(newForm);
 // 1ª passada: encaixa jogadores na posição exata
 newSlots.forEach(s=>{
   const idx=pool.findIndex(p=>p.role===s.role);
   if(idx>=0){
     lineup[s.k]=pool[idx].id;
     pool.splice(idx,1);
   }
 });
 // 2ª passada: encaixa os restantes nos slots que sobraram (ex: trocar 4-3-3 por 4-2-4 coloca um MEI no ATA)
 newSlots.forEach(s=>{
   if(lineup[s.k]==null&&pool.length>0){
     const p=pool.shift();
     lineup[s.k]=p.id;
   }
 });
 Object.keys(pend).forEach(k=>{if(k[0]=='B')return;const sl=newSlots.find(x=>x.k===k);if(!sl||sl.role!==pend[k].role||lineup[k]!=null)delete pend[k]});
 sel=null;
 render();
}

$("#forms").onclick=e=>{
 const f=e.target.dataset.f;if(!f||f===form)return;
 SFX.click();
 changeFormation(f);
};
$("#pitch").onclick=e=>{const el=e.target.closest("[data-k]");if(el)cardTap(el)};
$("#modal").onclick=e=>{
 if(e.target.id=="modal"||e.target.id=="x")return close();
 const it=e.target.closest(".pk");
 if(it){
  const pid=+it.dataset.p;
  const alreadyUsed=[...Object.entries(lineup),...Object.entries(bench)].some(([kk,v])=>kk!=cur&&v==pid);
  if(!alreadyUsed&&!it.classList.contains('chosen')){
   SFX.card();
   it.classList.add('chosen');document.querySelectorAll('.pick .pk').forEach(c=>{if(c!==it)c.classList.add('gone')});
   const k0=cur;
   setTimeout(()=>{(k0[0]=='B'?bench:lineup)[k0]=pid;delete pend[k0];pickLock=false;justPlaced=k0;close();render()},170);
  }
 }
};
const KITS=[["#dc2626","#ffffff"],["#2563eb","#ffffff"],["#16a34a","#facc15"],["#111111","#f59e0b"],["#ffffff","#111111"],["#7c3aed","#ffffff"],["#f97316","#1e3a8a"]];
$("#sw").innerHTML=KITS.map((k,i)=>`<button class="sw" data-i="${i}" style="background:linear-gradient(135deg,${k[0]} 50%,${k[1]} 50%)"></button>`).join("");
$("#sw").onclick=e=>{const i=e.target.dataset.i;if(i==null)return;SFX.click();kit={...kit,a:KITS[i][0],b:KITS[i][1]};$("#k1").value=kit.a;$("#k2").value=kit.b;render()};
let renderRq=0;const renderSoon=()=>{if(renderRq)return;renderRq=requestAnimationFrame(()=>{renderRq=0;render()})};
$("#k1").oninput=e=>{kit.a=e.target.value;renderSoon()};
$("#k2").oninput=e=>{kit.b=e.target.value;renderSoon()};
$("#kitPattern").onchange=e=>{kit.pattern=e.target.value;render()};

const pick=a=>a[Math.random()*a.length|0];
const FN=["Aurélio","Bino","Cleiton","Dorival","Fausto","Gabi","Heitor","Ícaro","Josué","Kleber","Lauro","Murilo","Nelsinho","Otávio","Paulão","Quico","Renan","Silas","Jorge","Tavinho","Marcão","Ítalo","Cauã","Reno","Dudão","Fael","Sandro","Yuri","Lalo","Wesley","Adriano","Alan","Alex","André","Antônio","Breno","Caíque","Cássio","Danilo","Davi","Diego","Edson","Elias","Emerson","Enzo","Estevão","Felipe","Fernando","Francisco","Gabriel","Gerson","Guilherme","Hélio","Hugo","Igor","Jair","João","Jonas","Leandro","Leonardo","Lucas","Manoel","Matheus","Miguel","Nathan","Nicolas","Paulo","Pedro","Rafael","Ramon","Raul","Ricardo","Roberto","Samuel","Sérgio","Thiago","Valter","Vinícius","Vitor","Wallace","William","Zeca","Abel","Bento","Dênis","Everaldo","Iuri","Maicon","Natan","Ruan","Túlio","Ubirajara","Vanderlei"];
const LN=["Cabeçada","Dribla","Esquerdinha","Foguetão","Hélice","Jacaré","Lasca","Matador","Nocaute","Passarinho","Relâmpago","Sapeca","Tornado","Zagueirão","Chute","Ferrão","Pioneiro","Trovejo","Ligeiro","Sombra","Martelo","Pivete","Bicudo","Raio","Tesoura","Gambeta","Almeida","Andrade","Barbosa","Barros","Batista","Campos","Cardoso","Carvalho","Castro","Costa","Dias","Duarte","Esteves","Ferreira","Freitas","Garcia","Gomes","Lima","Lopes","Machado","Marques","Martins","Mendes","Moraes","Moreira","Nascimento","Nogueira","Oliveira","Pereira","Ramos","Reis","Ribeiro","Rocha","Santos","Silva","Souza","Teixeira","Vieira","Azevedo","Macedo","Monteiro","Peixoto","Queiroz","Santana","Tavares","Viana","Falcão","Pacheco","Moura","Prado","Rezende","Siqueira","Xavier","Cavalcante","Medeiros","Amaral","Borges","Cunha","Dantas","Lacerda","Paiva","Porto","Rangel","Serra","Valente"];
let opp=null;let teamName="Meu time";
const SKIN=['#f5d0b0','#e8b48a','#c68642','#8d5524','#5c3a21'],HAIR=['#1a1a1a','#4b2e16','#a0522d','#e6c34a','#d94f1a','#9ca3af'];
function face(p,k){
 const r=(i,n)=>Math.abs((Math.sin((p.fid!==undefined?p.fid:p.id)*12.9898+i*78.233)*43758.5453)|0)%n;
 const lk=p.look,sk=lk?lk.sk:SKIN[r(1,5)],hc=lk?lk.hc:HAIR[r(2,6)],hs=lk?lk.hs:r(3,5),ms=lk?0:r(4,3),bd=lk?!!lk.bd:r(5,4)==0,ec=lk&&lk.ec||'#1f2937';
 // 9.3: cabelo de trás fica atrás da camisa e do pescoço (o comprido cobria o pescoço)
 const back=hs==2?`<path d='M6.8 16.5C3.4 .8 28.6 .8 25.2 16.5C25.4 19.8 26.4 22.4 27.2 24.2C24.8 25.2 22.2 24.4 20.8 22.8H11.2C9.8 24.4 7.2 25.2 4.8 24.2C5.6 22.4 6.6 19.8 6.8 16.5Z' fill='${hc}' stroke='#0006' stroke-width='.6'/>`:hs==4?`<circle cx='16' cy='11' r='10' fill='${hc}' stroke='#0006' stroke-width='.6'/>`:hs==7?`<g stroke-linecap='round' fill='none'><path d='M7.8 9Q6.6 15 7.6 21.6M10.4 6.4Q9.4 14 10.2 22.6M21.6 6.4Q22.6 14 21.8 22.6M24.2 9Q25.4 15 24.4 21.6' stroke='#0006' stroke-width='3.1'/><path d='M7.8 9Q6.6 15 7.6 21.6M10.4 6.4Q9.4 14 10.2 22.6M21.6 6.4Q22.6 14 21.8 22.6M24.2 9Q25.4 15 24.4 21.6' stroke='${hc}' stroke-width='2.4'/></g>`:hs==8?`<path d='M21 8.5C28.5 8.5 29 18 25.2 22.5C25.6 17 24.6 12.8 21 11Z' fill='${hc}'/>`:hs==9?`<circle cx='16' cy='3.4' r='3.1' fill='${hc}'/>`:hs==10?(c=>`<g fill='none' stroke='#0006' stroke-width='1.1'>${c}</g><g fill='${hc}'>${c}</g>`)([[7.4,15.2,2.4],[6.6,11.4,2.7],[8,7.6,2.9],[11.2,4.9,3],[16,3.9,3.1],[20.8,4.9,3],[24,7.6,2.9],[25.4,11.4,2.7],[24.6,15.2,2.4]].map(([x,y,r])=>`<circle cx='${x}' cy='${y}' r='${r}'/>`).join('')):'';
 const hair=[`<path d='M8.1 13.4C7.1 1.4 24.9 1.4 23.9 13.4C23.2 10.6 21.8 9.5 19.8 9.3C17.2 10.3 13.6 9.1 11.4 9.8C9.9 10.4 8.8 11.6 8.1 13.4Z' fill='${hc}'/>`,`<path d='M8.5 12.2C7.7 1.6 24.3 1.6 23.5 12.2C21.2 9.4 10.8 9.4 8.5 12.2Z' fill='${hc}' opacity='.88'/>`,`<path d='M8 14C7 1.2 25 1.2 24 14C22.5 9.5 18 8.6 16 8.8C13.5 8.6 9.5 9.5 8 14Z' fill='${hc}'/>`,`<rect x='14' y='1.5' width='4' height='8.5' rx='2' fill='${hc}'/>`,`<path d='M8.1 12.8C7.1 .8 24.9 .8 23.9 12.8C21.5 9.4 10.5 9.4 8.1 12.8Z' fill='${hc}'/>`,'',`<path d='M8.1 12.6C7.4 4 11 2.4 14 2.6C15.5 .4 21.8 .2 23 3.6C24.7 5.6 24.4 9.5 23.9 12.6C22.6 9.2 19 8.6 16 9C12.8 8.6 9.6 9.3 8.1 12.6Z' fill='${hc}'/>`,`<path d='M8.1 13.4C7.1 1.4 24.9 1.4 23.9 13.4C22 9.8 19 9.2 16 9.4C13 9.2 10 9.8 8.1 13.4Z' fill='${hc}'/><path d='M11 9.6V12.2M14 9.3V11.6M18 9.3V11.6M21 9.6V12.2' stroke='${hc}' stroke-width='1.6' stroke-linecap='round'/>`,`<path d='M8.3 12.4C7.6 1.8 24.4 1.8 23.7 12.4C21 8.6 11 8.6 8.3 12.4Z' fill='${hc}'/>`,`<path d='M8.3 12.4C7.6 1.8 24.4 1.8 23.7 12.4C21 8.6 11 8.6 8.3 12.4Z' fill='${hc}'/>`,`<path d='M8.2 12.8C7.4 2.6 24.6 2.6 23.8 12.8C21.5 9.8 10.5 9.8 8.2 12.8Z' fill='${hc}'/><g fill='${hc}'><circle cx='9.6' cy='10.6' r='1.7'/><circle cx='12.4' cy='9.4' r='1.8'/><circle cx='15.6' cy='9' r='1.8'/><circle cx='18.8' cy='9.3' r='1.8'/><circle cx='21.8' cy='10.4' r='1.7'/></g><path d='M11.4 5.6a1.2 1.2 0 1 1 1.6 1.4M17.6 4.6a1.2 1.2 0 1 1 1.6 1.4M14.4 6.6a1.1 1.1 0 1 1 1.4 1.2' stroke='#0004' stroke-width='.5' fill='none'/>`,`<path d='M8.3 12.6C7.4 1.6 24.6 1.6 23.7 12.6C21 9.2 11 9.2 8.3 12.6Z' fill='${hc}' opacity='.45'/><path d='M10.2 9.8C9.8 2.4 22.2 2.4 21.8 9.8C19.2 8.6 12.8 8.6 10.2 9.8Z' fill='${hc}'/>`][hs]||'';
 // 10.0: penteados relacionados de cada corte (lk.hv; 0 = desenho de antes)
 const hv=lk&&lk.hv|0;let hair2=hair,back2=back;
 if(hv){const F=(d,o)=>`<path d='${d}' fill='${hc}'${o!=null?` opacity='${o}'`:''}/>`,P1='M8.5 12.2C7.7 1.6 24.3 1.6 23.5 12.2C21.2 9.4 10.8 9.4 8.5 12.2Z',CAP='M8.1 13.4C7.1 1.4 24.9 1.4 23.9 13.4C23.2 10.6 21.8 9.5 19.8 9.3C17.2 10.3 13.6 9.1 11.4 9.8C9.9 10.4 8.8 11.6 8.1 13.4Z',
  LONGO=w=>`<path d='${w?'M6.8 16.5C3.4 .8 28.6 .8 25.2 16.5C26.4 18 25.4 19.6 26.6 21.2C27.4 22.4 26.8 23.8 27.2 24.2C24.8 25.2 22.2 24.4 20.8 22.8H11.2C9.8 24.4 7.2 25.2 4.8 24.2C5.2 23.8 4.6 22.4 5.4 21.2C6.6 19.6 5.6 18 6.8 16.5Z':'M6.8 16.5C3.4 .8 28.6 .8 25.2 16.5C25.4 19.8 26.4 22.4 27.2 24.2C24.8 25.2 22.2 24.4 20.8 22.8H11.2C9.8 24.4 7.2 25.2 4.8 24.2C5.6 22.4 6.6 19.8 6.8 16.5Z'}' fill='${hc}' stroke='#0006' stroke-width='.6'/>`,
  FRANJA='M8.1 13.6C7.1 1.4 24.9 1.4 23.9 13.6C23.4 11.2 22.6 10.6 21.6 11L20.4 9.8L19 11.2L17.6 9.9L16.2 11.3L14.8 10L13.3 11.3L12 10L10.6 11.2C9.4 10.9 8.6 11.8 8.1 13.6Z',
  CACHOS=(L)=>(c=>`<g fill='none' stroke='#0006' stroke-width='1.1'>${c}</g><g fill='${hc}'>${c}</g>`)(L.map(([x,y,r])=>`<circle cx='${x}' cy='${y}' r='${r}'/>`).join('')),
  C10=[[7.4,15.2,2.4],[6.6,11.4,2.7],[8,7.6,2.9],[11.2,4.9,3],[16,3.9,3.1],[20.8,4.9,3],[24,7.6,2.9],[25.4,11.4,2.7],[24.6,15.2,2.4]],
  COQUE=(x,y,r)=>`<circle cx='${x}' cy='${y}' r='${r}' fill='${hc}' stroke='#0006' stroke-width='.5'/>`;
  const V={
   0:[null,F(CAP)+`<path d='M12.6 4.4Q11.2 6.6 11.1 9.6' stroke='#0005' stroke-width='.6' fill='none'/>`+F('M11 4.6C13 2.2 20.6 2 22.6 5.4C19 3.8 14.6 4 11 4.6Z'),F(FRANJA),F('M9 8.5L9.6 3.6L11.6 6.2L12.6 1.8L14.6 5L16 .9L17.4 5L19.4 1.8L20.4 6.2L22.4 3.6L23 8.5Z')+F(CAP)],
   1:[null,F(P1,.42),F(P1,.32)+F('M10.6 8.4C10.4 3 21.6 3 21.4 8.4C19 7.4 13 7.4 10.6 8.4Z',.95),F(P1,.88)+`<path d='M9.4 9.8L12.6 6.4' stroke='${sk}' stroke-width='.8' stroke-linecap='round'/>`],
   2:[null,F('M8 14.4C7 1.2 25 1.2 24 14.4C23 10.2 19.6 7.4 16 6.4C12.4 7.4 9 10.2 8 14.4Z')+`<path d='M16 3.4V6.6' stroke='#0005' stroke-width='.6'/>`,null,F(FRANJA)],
   3:[null,F(P1,.5)+`<rect x='14.2' y='3.6' width='3.6' height='6' rx='1.8' fill='${hc}'/>`,F(P1,.3)+F('M13.6 10L13 3.6L14.6 4.8L15.4 .4L16.6 4.4L18 1.2L18.4 5L19.2 4L18.4 10Z')],
   5:[null,F('M8 15.6C7.5 12 8 10.2 9.1 9.6C9.7 11.6 9.5 13.4 9.9 15.1ZM24 15.6C24.5 12 24 10.2 22.9 9.6C22.3 11.6 22.5 13.4 22.1 15.1Z'),F(P1,.2)],
   6:[null,F('M8.1 12.6C7.4 4 10 1.4 13.6 1.2C15.4 -.2 23.4 -.4 24.4 3.4C25.6 6 24.6 9.5 23.9 12.6C22.6 9.2 19 8.6 16 9C12.8 8.6 9.6 9.3 8.1 12.6Z'),F('M8.1 12.6C7.4 5 11 3.6 14 3.6C16 2.4 21.8 2.4 23 4.8C24.2 6.4 24.4 9.5 23.9 12.6C22.6 9.2 19 8.6 16 9C12.8 8.6 9.6 9.3 8.1 12.6Z')],
   9:[null,null,COQUE(16,4.4,2.3)+hair]
  };
  const B={
   2:{2:LONGO(1)},
   4:{1:`<path d='M7.2 13V5.4Q7.2 .4 12 .4H20Q24.8 .4 24.8 5.4V13Z' fill='${hc}' stroke='#0006' stroke-width='.6'/>`,2:`<circle cx='16' cy='12' r='8.7' fill='${hc}' stroke='#0006' stroke-width='.6'/>`},
   7:{1:`<g stroke-linecap='round' fill='none'><path d='M7.8 9Q7 12 7.6 15.6M10.4 6.4Q9.8 11 10.2 16M21.6 6.4Q22.2 11 21.8 16M24.2 9Q25 12 24.4 15.6' stroke='#0006' stroke-width='3.1'/><path d='M7.8 9Q7 12 7.6 15.6M10.4 6.4Q9.8 11 10.2 16M21.6 6.4Q22.2 11 21.8 16M24.2 9Q25 12 24.4 15.6' stroke='${hc}' stroke-width='2.4'/></g>`,2:''},
   8:{1:`<path d='M21 4.5C29 4.5 29.5 14 25.6 19C26 13.5 25 8.8 21 7Z' fill='${hc}'/>`,2:`<g fill='${hc}' stroke='#0006' stroke-width='.4'>${[[24.2,10.6],[25,13],[25.4,15.4],[25.6,17.8],[25.6,20.2]].map(([x,y],i)=>`<ellipse cx='${x}' cy='${y}' rx='1.9' ry='1.35' transform='rotate(${i%2?20:-20} ${x} ${y})'/>`).join('')}</g><path d='M21 8.5C23.5 8.5 24.4 9.4 24.4 10.4L22 11Z' fill='${hc}'/>`},
   9:{1:COQUE(23.4,18.4,2.7),2:LONGO(0)},
   10:{1:CACHOS(C10.map(([x,y,r])=>[16+(x-16)*.9,12+(y-12)*.9,r-.7])),2:CACHOS(C10.slice(2,7)),3:CACHOS(C10.concat([[6.6,19,2.5],[25.4,19,2.5],[7.4,22.4,2.3],[24.6,22.4,2.3]]))}
  };
  if(V[hs]&&V[hs][hv]!=null)hair2=V[hs][hv];
  if(hs===7&&hv===2)hair2=hair+COQUE(16,3.2,3.3)+`<path d='M14.6 1.6V5M16 .8V5.4M17.4 1.6V5' stroke='#fff3' stroke-width='.6'/>`;
  if(hs===10&&hv===2)hair2=F(P1,.4)+hair;
  if(hs===11){const T=['M10.2 9.8C9.8 2.4 22.2 2.4 21.8 9.8C19.2 8.6 12.8 8.6 10.2 9.8Z',P1,'M11.4 7.4C11.4 2.8 20.6 2.8 20.6 7.4C18.6 6.6 13.4 6.6 11.4 7.4Z',P1,'M10.2 9.8C9.8 2.4 22.2 2.4 21.8 9.8C19.2 8.6 12.8 8.6 10.2 9.8Z'],O=[.45,.7,.25,.75,.12];hair2=F('M8.3 12.6C7.4 1.6 24.6 1.6 23.7 12.6C21 9.2 11 9.2 8.3 12.6Z',O[hv]||.45)+F(T[hv]||T[0])}
  if(B[hs]&&B[hs][hv]!=null)back2=B[hs][hv];
 }
 const faixa=lk&&lk.faixa?`<path d='M8.1 10.6Q16 7.2 23.9 10.6L24 12.6Q16 9.2 8 12.6Z' fill='${lk.faixa}'/>`:'';
 const beard=bd?`<path d='M8.6 14.5C9 21.5 23 21.5 23.4 14.5C21.5 18 19 18.4 16 18.4C13 18.4 10.5 18 8.6 14.5Z' fill='${hc}' opacity='.85'/>`:'';
 const mouth=[`<path d='M13 17.3Q16 20 19 17.3' stroke='#7a1f1f' stroke-width='1.1' fill='none' stroke-linecap='round'/>`,`<path d='M13.5 18.2H18.5' stroke='#7a1f1f' stroke-width='1.1' stroke-linecap='round'/>`,`<path d='M12.8 17Q16 21 19.2 17Z' fill='#fff' stroke='#7a1f1f' stroke-width='.8'/>`][ms];
 const brow=`<path d='M10.8 11.2Q12.6 10.2 14.4 11M17.6 11Q19.4 10.2 21.2 11.2' stroke='${hc}' stroke-width='.9' fill='none' stroke-linecap='round'/>`;
 const shirtPattern=(k.pattern==='listras'?`<path d='M10 23V32M16 22.5V32M22 23V32' stroke='${k.b}' stroke-width='2'/>`:k.pattern==='faixas'?`<path d='M5 26H27M4 30H28' stroke='${k.b}' stroke-width='2'/>`:k.pattern==='diagonal'?`<path d='M7 32L18 22M15 33L26 22' stroke='${k.b}' stroke-width='2'/>`:k.pattern==='faixa'?`<path d='M14 22H18V32H14Z' fill='${k.b}'/>`:'');
 return `<svg viewBox='0 0 32 32' stroke-linejoin='round'>${back2}<path d='M3 32C3 25 9.5 22.2 16 22.2S29 25 29 32Z' fill='${k.a}' stroke='#0007' stroke-width='.7'/>${shirtPattern}<path d='M12.2 22.4L16 27.2L19.8 22.4' fill='none' stroke='${k.b}' stroke-width='1.7' stroke-linecap='round'/><rect x='13.3' y='18.5' width='5.4' height='5' rx='1.5' fill='${sk}'/><rect x='13.3' y='20.5' width='5.4' height='3' fill='#0003'/><circle cx='8.4' cy='14' r='1.7' fill='${sk}' stroke='#0006' stroke-width='.5'/><circle cx='23.6' cy='14' r='1.7' fill='${sk}' stroke='#0006' stroke-width='.5'/><ellipse cx='16' cy='13.2' rx='7.6' ry='8.3' fill='${sk}' stroke='#0007' stroke-width='.7'/>${beard}${hair2}${faixa}<ellipse cx='12.6' cy='13.4' rx='1.7' ry='1.4' fill='#fff'/><ellipse cx='19.4' cy='13.4' rx='1.7' ry='1.4' fill='#fff'/><circle cx='12.8' cy='13.5' r='.95' fill='${ec}'/><circle cx='19.6' cy='13.5' r='.95' fill='${ec}'/><circle cx='13.1' cy='13.2' r='.3' fill='#fff'/><circle cx='19.9' cy='13.2' r='.3' fill='#fff'/>${brow}<path d='M16 14.4Q15 16.3 16.6 16.4' stroke='#0005' stroke-width='.6' fill='none' stroke-linecap='round'/><circle cx='10.8' cy='16.2' r='1.3' fill='#ff6b6b' opacity='.2'/><circle cx='21.2' cy='16.2' r='1.3' fill='#ff6b6b' opacity='.2'/>${mouth}</svg>`;
}
// aparência do jogador (pele, cabelo, barba): a mesma da carta, usada também no campo
function aparencia(p){if(p.look)return p.look;const r=(i,n)=>Math.abs((Math.sin((p.fid!==undefined?p.fid:p.id)*12.9898+i*78.233)*43758.5453)|0)%n;return {sk:SKIN[r(1,5)],hc:HAIR[r(2,6)],hs:r(3,5),bd:r(5,4)==0}}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const T1=["Real","Atlético","Sporting","Inter","Estrela","União","Racing","Alvorada","Deportivo","Nacional","Furacão","Olímpico","Acadêmico","Associação","Aurora","Bela Vista","Botafogo","Central","Comercial","Cruzeiro","Democrata","Esportivo","Ferroviário","Fluminense","Guarani","Independente","Juventude","Liberdade","Metropolitano","Monte Azul","Operário","Palmeiras","Portuguesa","Progresso","Santa Cruz","São Bento","São José","Vila Nova","América","Atlântico","Bandeirante","Brasiliense","Cascavel","Corinthians","Noroeste","Paraná","Primavera","Vitória","Náutico","Pioneiro","River","Barcelona","Milan","Borussia","Chelsea","Leicester","Sevilla","Valencia","Roma","Porto","Benfica","Ajax"];
const T2=["Cajuína","da Esquina","Trovão","Lobos","Tubarões","Bola Murcha","Vulcão","Esmeralda","Capivaras","Pitangueira","Tapioca","Chimarrão","Jaguatirica","Marmitex","Cometas","Pamonha","Falcões","Leões","Panteras","Águias","Dragões","Guerreiros","Feras","Relâmpagos","Estrelas","Gigantes","Imperadores","Titãs","Vingadores","Raízes","Sertão","Vale","Montanha","Litoral","Horizonte","Esperança","União","Bons Amigos","Pé de Serra","Riacho","Cerrado","Pampas","Amazonas","Diamantes","Prateados","Dourados","Azuis","Verdes","Vermelhos","Bravos","Invictos","Velozes","Fênix","Tempestade","Meteoro","Raio","Pioneiros","Canários","Gaviões","Araras","Tigres","Raposas","Lendas","Campeões","Atléticos"];
const T3=["FC","EC","SC","United","Clube","AC","Esporte Clube","Futebol Clube","Athletic",""] ;
function rndTeam(avoid){let n;do{n=(pick(T1)+" "+pick(T2)+" "+pick(T3)).trim()}while(n==avoid);return n}
$("#tn").oninput=e=>{teamName=e.target.value.trim()||"Meu time";if(league)league.teams[0].name=teamName};
$("#tnr").onclick=()=>{SFX.click();teamName=rndTeam(teamName);$("#tn").value=teamName;if(league)league.teams[0].name=teamName};
const avgOf=a=>a.reduce((x,s)=>x+s,0)/a.length;
function mkOpp(){
 const t=1.8+Math.random()*3,ps=[];
 for(let i=0;i<11;i++)ps.push({id:1000+(Math.random()*1e5|0),name:uname(),s:Math.max(1,Math.min(5,Math.round(t+Math.random()*2.4-1.2)))});
 const k=pick(KITS.filter(k=>k[0]!=kit.a));
 opp={name:rndTeam(teamName),form:pick(Object.keys(FORM)),players:ps,avg:avgOf(ps.map(p=>p.s)),kit:{a:k[0],b:k[1]},res:null};
}
const poisson=l=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1};
const W={GOL:0,DEF:1,MEI:2,ATA:4};
function pickW(ps){const w=ps.map(p=>W[p.role]*p.s),tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(let i=0;i<ps.length;i++){r-=w[i];if(r<=0)return ps[i].name}return ps[ps.length-1].name}
function play(usedIdsOut){
 const me=starters(),d=effAvg(me,usedIdsOut)-opp.avg;
 const Tq=tacQ(),gm=poisson(Math.max(.3,1.4+d*.55)*Tq.a),go=poisson(Math.max(.3,1.4-d*.55)*Tq.o);
 const min=()=>1+Math.random()*90|0;
 const ev=[...Array(gm)].map(()=>({m:min(),n:pickW(me),me:1})).concat([...Array(go)].map(()=>({m:min(),n:pick(opp.players.slice(1)).name,me:0}))).sort((a,b)=>a.m-b.m);
 opp.res={gm,go,ev};
}
function showMatch(){
 const me=starters(),ma=avgOf(me.map(p=>p.s)),r=opp.res;
 const strip=a=>`<div class="strip">${a.map(s=>`<i class="t${s}">${s}</i>`).join("")}</div>`;
 let h=`<h2>⚔️ Amistoso <button class="chip" id="x">Fechar</button></h2>
 <div class="vs"><div class="tm">${meBadge()}<b>${esc(teamName)}</b><span>${form} · ${ma.toFixed(1)} ★</span></div><div class="vsx">VS</div><div class="tm">${oppBadge()}<b>${esc(opp.name)}</b><span>${opp.form} · ${opp.avg.toFixed(1)} ★</span></div></div>
 <div class="lbl">Meu elenco (estrelas efetivas)</div>${strip(me.map(p=>p.s))}<div class="lbl">Elenco rival</div>${strip(opp.players.map(p=>p.s))}`;
 if(r){
 h+=`<div class="score">${r.gm} x ${r.go}</div><div class="lbl" style="font-size:1rem;margin-bottom:8px">${r.gm>r.go?"🏆 Vitória!":r.gm==r.go?"🤝 Empate":"😕 Derrota"}</div>`;
 h+=r.ev.length?r.ev.map(e=>`<div class="ev">${e.m}º min · ⚽ ${e.n} <small style="color:var(--mut)">(${e.me?esc(teamName):opp.name})</small></div>`).join(""):`<div class="ev">Jogo sem gols.</div>`;
 }
 h+=`<div class="lbl" style="margin-top:8px">Tática</div>${tacChips()}<div class="modes"><button class="chip play wide" id="jogar">🎮 ${r?"Revanche jogando":"Jogar a partida"}</button><button class="chip on" id="live">📺 ${r?"Revanche em campo":"Assistir em campo"}</button><button class="chip on" id="play">${r?"🔁 Revanche rápida":"⚡ Simular rápido"}</button><button class="chip wide" id="newopp">🎲 Outro adversário</button></div>`;
 $("#sheet").innerHTML=h;$("#modal").classList.add("open");
}
$("#match").onclick=()=>{
 SFX.click();if(blockInjured())return;
 const n=Object.keys(lineup).length;
 if(n<11){$("#sheet").innerHTML=`<h2>Escalação incompleta <button class="chip" id="x">Fechar</button></h2><p>Você precisa de 11 jogadores (tem ${n}). Toque nas posições vazias para sortear cartas.</p>`;$("#modal").classList.add("open");return}
 mkOpp();showMatch();
};
$("#modal").addEventListener("click",e=>{
 if(e.target.id=="play"){SFX.whistle();play();if(opp.res.gm>opp.res.go)SFX.goal(true);else SFX.whistleEnd();showMatch()}
 else if(e.target.id=="newopp"){SFX.click();mkOpp();showMatch()}
});
let timer=null,live=null;
const LEGEND='O Rei';
const seen=new Set(P.map(p=>p.name));
function uname(){
 let n,t=0;
 do{n=pick(FN)+' '+pick(LN);t++}while(seen.has(n)&&t<500);
 const b=n;let k=2;
 while(seen.has(n))n=b+' '+(k++);
 seen.add(n);return n;
}
$('#modal').addEventListener('click',e=>{
 const id=e.target.id;
 if(id=='live'){showLive()}
 else if(id=='jogar'){SFX.click();showPlay()}
 else if(id=='spd'&&live){SFX.click();live.spd()}
 else if(id=='skip'&&live){SFX.click();live.skip()}
});

/* ===== SALVAR / CARREGAR TIMES ===== */
const SK='sd27_teams';let memTeams=[];
function getSaved(){try{const v=JSON.parse(localStorage.getItem(SK)||'null');if(Array.isArray(v))return v}catch(e){}return memTeams}
function putSaved(a){memTeams=a;try{localStorage.setItem(SK,JSON.stringify(a));return true}catch(e){return false}}
function saveTeam(){
 const ps=starters();
 if(ps.length<11)return '⚠️ Escale os 11 jogadores';
 const mk2=([k,i])=>{const p=prepararProgressao(byId(i));return {k,name:p.name,role:p.role,s:p.s,f:p.fid!==undefined?p.fid:p.id,stam:stVal(p),tier:p.tier,xpTreino:p.xpTreino,jogosFora:p.jogosFora}};
 const snap={bench:Object.entries(bench).map(mk2),name:teamName,form,kit:{...kit},avg:+avgOf(ps.map(p=>p.s)).toFixed(1),slots:Object.entries(lineup).map(([k,i])=>{const p=prepararProgressao(byId(i));return {k,name:p.name,role:p.role,s:p.s,f:p.fid!==undefined?p.fid:p.id,stam:stVal(p),tier:p.tier,xpTreino:p.xpTreino,jogosFora:p.jogosFora}})};
 const a=getSaved().filter(t=>t.name!=snap.name);a.unshift(snap);
 return putSaved(a.slice(0,12))?'✅ Time salvo!':'⚠️ Salvo só nesta sessão';
}
function loadTeam(i){
 if(league)return msg('Liga em andamento','Não dá para trocar de time no meio da temporada. Abandone a liga primeiro.');const t=getSaved()[i];if(!t)return;
 lineup={};bench={};pend={};pickLock=false;sel=null;form=t.form;kit={a:t.kit.a,b:t.kit.b,pattern:t.kit.pattern||'liso'};teamName=t.name;
 t.slots.forEach(x=>{const p={id:P.length,fid:x.f,name:x.name,role:x.role,s:x.s,stam:x.stam??100,tier:x.tier,xpTreino:x.xpTreino??0,jogosFora:x.jogosFora??0};P.push(p);seen.add(x.name);lineup[x.k]=p.id});
 (t.bench||[]).forEach(x=>{const p={id:P.length,fid:x.f,name:x.name,role:x.role,s:x.s,stam:x.stam??100,tier:x.tier,xpTreino:x.xpTreino??0,jogosFora:x.jogosFora??0};P.push(p);seen.add(x.name);bench[x.k]=p.id});
 $('#k1').value=kit.a;$('#k2').value=kit.b;$('#kitPattern').value=kit.pattern||'liso';$('#tn').value=teamName=='Meu time'?'':teamName;
 enterGame();close();render();
}
function msg(t,x){$('#sheet').innerHTML=`<h2>${t} <button class='chip' id='x'>Fechar</button></h2><p>${x}</p>`;$('#modal').classList.add('open')}
function showSaved(){
 const a=getSaved();
 $('#sheet').innerHTML=`<h2>📂 Meus times <button class='chip' id='x'>Fechar</button></h2>`+(a.length?a.map((t,i)=>`<div class='item2'><div class='nm'><b>${esc(t.name)}</b><small>${t.form} · ${t.avg} ★ · ${t.slots.length} jogadores</small></div><button class='chip on' data-ld='${i}'>Carregar</button><button class='chip' data-dl='${i}'>🗑</button></div>`).join(''):`<p>Nenhum time salvo ainda. Monte 11 jogadores e toque em “Salvar time”.</p>`);
 $('#modal').classList.add('open');
}
function resetAll(){
 clearInterval(timer);league=null;lgCtx=null;opp=null;cartinhasTreino=[];lineup={};bench={};pend={};pickLock=false;sel=null;diff='normal';form='4-3-3';kit={a:'#dc2626',b:'#ffffff',pattern:'liso'};teamName='Meu time';
 resetAllStamina();
 $('#k1').value=kit.a;$('#k2').value=kit.b;$('#kitPattern').value=kit.pattern||'liso';$('#tn').value='';
 $('#lg').classList.remove('open');close();render();
}
$('#svbtn').onclick=()=>{SFX.click();msg('Salvar time',saveTeam())};
$('#ldbtn').onclick=()=>{SFX.click();showSaved()};

/* ===== LIGA ===== */
let league=null,lgCtx=null,lgConf=false;
let tecnico={nome:'',partidas:0,vitorias:0,derrotas:0,empates:0,gp:0,gc:0,maiorAplicada:null,maiorSofrida:null,titulosLiga:0,titulosCopa:0};
let aguardandoInicioLiga=false;
try{const tp=JSON.parse(localStorage.getItem('sd27_tecnico')||'null');if(tp&&typeof tp==='object')tecnico={...tecnico,...tp}}catch(e){}
function salvarTecnico(){try{localStorage.setItem('sd27_tecnico',JSON.stringify(tecnico))}catch(e){}}
function abrirPerfil(){
 $('#sheet').innerHTML=`<h2>🧢 Perfil do técnico</h2><p class="lbl">Antes de iniciar a liga, crie seu perfil de treinador.</p><label class="lbl">Nome do técnico</label><input id="coachName" maxlength="24" placeholder="Digite seu nome" value="${esc(tecnico.nome)}"><div class="acts"><button class="chip on" id="saveCoach">Salvar perfil</button><button class="chip" id="closeCoach">Cancelar</button></div>`;
 $('#modal').classList.add('open');
}
function abrirPersonalizarTemporada(){
 $('#sheet').innerHTML=`<h2>👕 Personalizar time</h2><p class="lbl">Nova temporada! Ajuste o uniforme antes de começar.</p><div class="kit" style="display:flex;flex-wrap:wrap"><label>Camisa <input type="color" id="seasonK1" value="${kit.a}"></label><label>Detalhes <input type="color" id="seasonK2" value="${kit.b}"></label><label>Estampa <select id="seasonPattern"><option value="liso">Liso</option><option value="listras">Listras verticais</option><option value="faixas">Faixas horizontais</option><option value="diagonal">Diagonal</option><option value="faixa">Faixa central</option></select></label></div><div id="seasonPreview" style="display:flex;justify-content:center;align-items:center;gap:10px;padding:16px">${jersey(kit)} <b>${esc(teamName)}</b></div><div class="acts"><button class="chip on" id="seasonStart">Começar temporada</button><button class="chip" id="seasonCancel">Agora não</button></div>`;
 $('#sheet').dataset.pattern=kit.pattern||'liso';$('#seasonPattern').value=kit.pattern||'liso';$('#modal').classList.add('open');
 const upd=()=>{kit={a:$('#seasonK1').value,b:$('#seasonK2').value,pattern:$('#seasonPattern').value};$('#seasonPreview').innerHTML=jersey(kit)+` <b>${esc(teamName)}</b>`};
 $('#seasonK1').oninput=upd;$('#seasonK2').oninput=upd;$('#seasonPattern').onchange=upd;
}
function iniciarNovaTemporada(){resetAllStamina();abrirPersonalizarTemporada();}

const nm=i=>league.teams[i].name;
const L1=(a,b,ga,gb,pen)=>`${esc(nm(a))} <b>${ga} x ${gb}</b> ${esc(nm(b))}${pen?` <small style='color:var(--mut)'>(pên. ${pen[0]}–${pen[1]})</small>`:''}`;
function syncLeagueTeam(){
 if(!league)return;
 const me=starters();
 league.teams[0].name=teamName;
 league.teams[0].kit={...kit};
 league.teams[0].form=form;
 league.teams[0].players=me;
 league.teams[0].avg=me.length?avgOf(me.map(p=>p.s)):1;
}
function mkTeam(used){
 const t=1.6+Math.random()*3.2,ps=[];
 for(let i=0;i<11;i++)ps.push({id:1000+(Math.random()*1e5|0),name:uname(),s:Math.max(1,Math.min(5,Math.round(t+Math.random()*2.4-1.2)))});
 let name;do{name=rndTeam('')}while(used.has(name));
 const k=pick(KITS.filter(k=>k[0]!=kit.a));
 return {name,form:pick(Object.keys(FORM)),players:ps,avg:avgOf(ps.map(p=>p.s)),kit:{a:k[0],b:k[1]},res:null};
}
const lgScore=(a,b)=>{const d=league.teams[a].avg-league.teams[b].avg;return [poisson(Math.max(.3,1.4+d*.55)),poisson(Math.max(.3,1.4-d*.55))]};
function lgApply(a,b,ga,gb){
 const A=league.st[a],B=league.st[b];A.j++;B.j++;A.gf+=ga;A.ga+=gb;B.gf+=gb;B.ga+=ga;
 if(ga>gb){A.v++;A.p+=3;B.d++}else if(ga<gb){B.v++;B.p+=3;A.d++}else{A.e++;B.e++;A.p++;B.p++}
}
function lgSimRound(r){
 const out=[];
 league.rounds[r].forEach(([a,b])=>{if(a==0||b==0)return;const [ga,gb]=lgScore(a,b);lgApply(a,b,ga,gb);artAdd('liga',a,ga);artAdd('liga',b,gb);out.push([a,b,ga,gb])});
 league.last=out;
}
function lgSkipByes(){
 while(league.phase=='league'){
 if(league.round>=11){lgEndLeague();break}
 if(league.rounds[league.round].some(p=>p.includes(0)))break;
 lgSimRound(league.round);league.round++;
 }
}
function lgKO(a,b,comp){
 let [ga,gb]=lgScore(a,b),pen=null,w=ga>gb?a:b;
 if(comp){artAdd(comp,a,ga);artAdd(comp,b,gb)}
 if(ga==gb){
 const pa=Math.random()<Math.min(.7,Math.max(.3,.5+(league.teams[a].avg-league.teams[b].avg)*.06)),x=3+(Math.random()*3|0);
 w=pa?a:b;pen=pa?[x+1,x]:[x,x+1];
 }
 return {a,b,ga,gb,pen,w};
}
function lgEndLeague(){
 const L=league,tb=lgTable(),top=tb.slice(0,4).map(r=>r.i),semi=[[top[0],top[3]],[top[1],top[2]]];
 L.ko={semi,log:[],final:null};
 if(top.includes(0)){L.phase='semi';return}
 const pos=tb.findIndex(r=>r.i==0)+1,s1=lgKO(...semi[0],'liga'),s2=lgKO(...semi[1],'liga'),f=lgKO(s1.w,s2.w,'liga');
 [['Semifinal',s1],['Semifinal',s2],['Final',f]].forEach(([n,x])=>L.ko.log.push(n+': '+L1(x.a,x.b,x.ga,x.gb,x.pen)));
 L.champ=f.w;L.phase='out';L.elim=`Você terminou em ${pos}º e ficou fora do mata-mata.`;
}
function lgTableHTML(){
 const rows=lgTable().map((r,n)=>`<tr class='${r.i==0?'me':''}${n<4?' q':''}'><td>${n+1}</td><td class='tn'>${r.t.crest?ID.escudoSVG(r.t.crest,'escudo mini'):`<span class='mj' style='background:linear-gradient(135deg,${r.t.kit.a} 50%,${r.t.kit.b} 50%)'></span>`}${esc(r.t.name)}</td><td>${r.j}</td><td>${r.v}</td><td>${r.e}</td><td>${r.d}</td><td>${r.sg>0?'+':''}${r.sg}</td><td><b>${r.p}</b></td></tr>`).join('');
 return `<div class='tw'><table class='lt'><tr><th>#</th><th style='text-align:left'>Time</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th></tr>${rows}</table></div>`;
}
function lgFinish(){
 fimJogoTorneio();
 const r=opp.res,ko=lgCtx.kind!='league';
 if(ko&&r.gm==r.go&&!r.pen){
 return startShootout(p=>{r.pen=p});
 }
 const txt=r.gm>r.go?'🏆 Vitória!':r.gm<r.go?'😕 Derrota':r.pen?(r.pen.w?`🏆 Vitória nos pênaltis ${r.pen.me}–${r.pen.op}!`:`😕 Derrota nos pênaltis ${r.pen.me}–${r.pen.op}`):'🤝 Empate (+1 ponto)';
 $('#lc').innerHTML=`<div class='lbl' style='font-size:1rem;width:100%;margin-bottom:6px'>${txt}</div><button class='chip on' id='lgnext' style='flex-basis:100%'>➡ Continuar</button>`;
}
function lgAfterKO(won,oi){
 const L=league,ko=L.ko;
 if(L.phase=='semi'){
 const o=ko.semi.find(p=>!p.includes(0)),s=lgKO(o[0],o[1],'liga');
 ko.log.push('Semifinal: '+L1(s.a,s.b,s.ga,s.gb,s.pen));
 if(won){ko.final=[0,s.w];L.phase='final'}
 else{const f=lgKO(oi,s.w,'liga');ko.log.push('Final: '+L1(f.a,f.b,f.ga,f.gb,f.pen));L.champ=f.w;L.phase='out';L.elim='Você foi eliminado na semifinal.'}
 }else{
 if(won){L.champ=0;L.phase='champ';tecnico.titulosLiga=(tecnico.titulosLiga||0)+1;salvarTecnico()}else{L.champ=oi;L.phase='out';L.elim='Você perdeu a grande final.'}
 }
}
$('#lg').addEventListener('click',e=>{
 const id=e.target.id;
 if(id=='lgq')lgPlay('quick');
 else if(id=='lgl')lgPlay('live');
 else if(id=='lgp')lgPlay('play');
 else if(id=='lgedit'){SFX.click();$('#lg').classList.remove('open');render()}
 else if(id=='lgsave'){SFX.click();e.target.textContent=saveTeam()}
 else if(id=='lgreset'){SFX.click();resetAll()}
 else if(id=='lgagain'){SFX.click();iniciarNovaTemporada()}
 else if(id=='lgab'){SFX.click();if(!lgConf){lgConf=true;e.target.textContent='Tem certeza? Toque de novo'}else{league=null;lgCtx=null;cartinhasTreino=[];$('#lg').classList.remove('open');lgConf=false;render()}}
});
$('#modal').addEventListener('click',e=>{
 if(e.target.id=='saveCoach'){const n=$('#coachName').value.trim();if(!n){$('#coachName').focus();return msg('Nome obrigatório','Digite seu nome para salvar o perfil do técnico.')}tecnico.nome=n;salvarTecnico();const wait=aguardandoInicioLiga;aguardandoInicioLiga=false;const back=voltarPerfil;voltarPerfil=false;close();render();if(back){abrirPerfilTecnico();return}if(wait&&!league){const count=Object.keys(lineup).length;if(count>=11)lgStart();else msg('Perfil salvo','Agora monte uma escalação com 11 titulares e inicie a liga.')}return}
 if(e.target.id=='closeCoach'){aguardandoInicioLiga=false;if(voltarPerfil){voltarPerfil=false;abrirPerfilTecnico()}else close();return}
 if(e.target.id=='seasonStart'){kit={a:$('#seasonK1').value,b:$('#seasonK2').value,pattern:$('#seasonPattern').value};$('#k1').value=kit.a;$('#k2').value=kit.b;$('#kitPattern').value=kit.pattern;close();lgStart();return}
 if(e.target.id=='seasonCancel'){$('#k1').value=kit.a;$('#k2').value=kit.b;$('#kitPattern').value=kit.pattern||'liso';close();render();return}
 if(e.target.id=='lgnext'){SFX.click();lgAfterMatch()}
 const ld=e.target.closest('[data-ld]'),dl=e.target.closest('[data-dl]');
 if(ld){SFX.click();loadTeam(+ld.dataset.ld)}
 else if(dl){SFX.click();const a=getSaved();a.splice(+dl.dataset.dl,1);putSaved(a);showSaved()}
});

/* ===== v2 ===== */
const DF={xeasy:[3,12,38,72,.008],easy:[5,17,45,78,.006],normal:[14,38,70,92,.003],hard:[30,62,87,97,.0015],astro:[40,72,92,99,.001]};
/* 11.1: nível da IA da partida (1 = Extra fácil ... 5 = Astro mundial). No Draft vem do Nível do Torneio (diff);
   nos outros modos, das Opções (opts.nivel). A simulação rápida não usa a IA, então não muda nada nela. */
const NIVEL_DIFF={xeasy:1,easy:2,normal:3,hard:4,astro:5};
const NIVEL_NOME={1:'Extra fácil',2:'Fácil',3:'Médio',4:'Difícil',5:'Astro mundial'};
function nivelPartida(){return MODO==='draft'?(NIVEL_DIFF[diff]||3):(+opts.nivel||3)}
// recompensa extra só para quem joga nos níveis difíceis (nada diminui nos fáceis)
const multDraft=()=>({hard:1.5,astro:2})[diff]||1;
const multNivel=n=>({4:1.25,5:1.5})[n]||1;
let diff='normal',bench={};
const TAC={off:{n:'⚔️ Ofensiva',a:1.35,o:1.3},bal:{n:'⚖️ Equilibrada',a:1,o:1},def:{n:'🛡️ Defensiva',a:.7,o:.6},cnt:{n:'⚡ Contra-ataque',a:.9,o:.75}};
let tactic='bal';
const tacChips=()=>`<div class='tac'>${Object.entries(TAC).map(([k,t])=>`<button class='chip ${k==tactic?'on':''}' data-t='${k}'>${t.n}</button>`).join('')}</div>`;
const ORD={GOL:0,DEF:1,MEI:2,ATA:3};
const posPen=(nat,slot)=>nat==slot?0:(nat=='GOL'||slot=='GOL')?3:Math.abs(ORD[nat]-ORD[slot]);
function starters(){
 return slots(form).filter(s=>lineup[s.k]!=null).map(s=>{
 const p=byId(lineup[s.k]),pen=posPen(p.role,s.role),fpen=stPen(p);
 return {...p,role:s.role,nat:p.role,base:p.s,pen:pen+fpen,s:effStars(p,s.role)};
 });
}
let sel=null;
function tapCard(k){
 SFX.click();
 if(sel===k){
  sel=null;
 }else if(sel==null){
  sel=k;
 }else{
  // Permite trocar livremente: titular <-> titular, titular <-> reserva, ou reserva <-> reserva!
  const A=sel[0]=='B'?bench:lineup;
  const B=k[0]=='B'?bench:lineup;
  const a=sel;
  [A[a],B[k]]=[B[k],A[a]];
  // nunca deixa chave com valor vazio (contaria como jogador escalado)
  if(A[a]==null)delete A[a];if(B[k]==null)delete B[k];
  sel=null;
  if(league)syncLeagueTeam();
 }
 render();
}
function cardTap(el){
 if(el.classList.contains('slot')){sel=null;render();openPick(el.dataset.k,el.dataset.r)}
 else tapCard(el.dataset.k);
}
function injuredStarters(){return Object.values(lineup).map(byId).filter(p=>p&&p.jogosFora>0)}
function blockInjured(){const l=injuredStarters();if(!l.length)return false;SFX.post();msg('Jogador lesionado escalado','Mova para o banco: '+l.map(p=>esc(p.name)+' ('+p.jogosFora+' jogo(s) fora)').join(', ')+'. Lesionados não podem jogar.');return true}
const BSL=['GOL','DEF','DEF','DEF','MEI','MEI','MEI','ATA','ATA'];
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function effAvg(me,usedIdsOut){
 const a0=avgOf(me.map(p=>p.s)),cur=[...me];let subs=0;
 if(usedIdsOut)me.forEach(p=>usedIdsOut.add(p.id));
 Object.values(bench).map(byId).sort((x,y)=>effStars(y,y.role)-effStars(x,x.role)).forEach(b=>{
 if(subs>=3||stVal(b)<35||b.jogosFora>0)return;let wi=-1;
 const bs=effStars(b,b.role);
 cur.forEach((p,i)=>{if(p.role==b.role&&p.s<bs&&(wi<0||p.s<cur[wi].s))wi=i});
 if(wi>=0){cur[wi]={...b,s:bs};if(usedIdsOut)usedIdsOut.add(b.id);subs++}
 });
 return (a0*60+avgOf(cur.map(p=>p.s))*30)/90;
}
function renderBench(){
 $('#bench').innerHTML=BSL.map((role,i)=>{
 const k='B'+i,p=bench[k]!=null?byId(bench[k]):null;
 const fatP=p?stPen(p):0;
 const effS=p?effStars(p,p.role):0;
 return p?`<div class='pc ${tier(p.s)}' data-k='${k}' data-r='${role}'>${fatP?`<span class='pen'>−${fatP}★</span>`:''}<span class='r'>${p.jogosFora>0?'🚑 ':''}${p.role}</span><span class='ic'>${face(p,kit)}</span><span class='n' title='${esc(p.name)}'>${nomeCarta(p.name)}</span><span class='st'>${stars(effS)}</span>${stBarHTML(p)}</div>`
 :`<div class='slot' data-k='${k}' data-r='${role}'><b>+</b>${role}</div>`}).join('');
 $('#bcnt').textContent=Object.keys(bench).length+'/'+BSL.length;
}
function lockUI(){
 const st=Object.keys(lineup).length,used=st+Object.keys(bench).length>0;
 document.querySelectorAll('#dif .chip').forEach(b=>{b.classList.toggle('on',b.dataset.d==diff);b.disabled=used&&b.dataset.d!=diff});
 // Formação nunca trava mais: pode mudar quando quiser!
 document.querySelectorAll('#forms .chip').forEach(b=>{b.disabled=false});
 $('#lockhint').style.display=used?'block':'none';
 $('#admtag').style.display=admin?'block':'none';
 $('#lgret').style.display=league?'flex':'none';
 $('#lgbtn').textContent=league?'🏆 Voltar para a Liga':'🏆 Iniciar Liga';
}
let justPlaced=null;
function render(){
 $('#cardCount').textContent=cartinhasTreino.length;
 $('#coinCount').textContent=moedas;
 if(sel&&lineup[sel]==null&&bench[sel]==null)sel=null;
 renderMain();renderBench();lockUI();
 $('#coachSummary').innerHTML=tecnico.nome?`🧢 Técnico: <b>${esc(tecnico.nome)}</b> · Partidas: ${tecnico.partidas} · Vitórias: ${tecnico.vitorias} · Derrotas: ${tecnico.derrotas}`:'🧢 Perfil do técnico ainda não preenchido. Preencha antes de iniciar a liga.';
 document.querySelectorAll('#pitch [data-k],#bench [data-k]').forEach(e=>{e.tabIndex=0;e.setAttribute('role','button')});
 if(sel)document.querySelectorAll('[data-k="'+sel+'"]').forEach(e=>e.classList.add('sel'));
 if(justPlaced){document.querySelectorAll('[data-k="'+justPlaced+'"]').forEach(e=>e.classList.add('placed'));justPlaced=null}
}
$('#bench').onclick=e=>{const el=e.target.closest('[data-k]');if(el)cardTap(el)};
// 10.3: as cartinhas de treino agora são do modo Manager (o botão do Draft fica escondido)
$('#trainingBtn').onclick=()=>{SFX.click();msg('Cartinhas de treino','As cartinhas de treino agora são do <b>modo Manager</b>. As que você tinha no Draft foram para lá, sem perder nenhuma.')};
$('#modal').addEventListener('click',e=>{
 if(e.target.id=='bkc'){SFX.click();abrirCartinhas();return}const c=e.target.closest('[data-card]');if(c){SFX.click();escolherAlvoCartinha(+c.dataset.card);return;}
 const target=e.target.closest('[data-traintarget]');if(target){const idx=+$('#sheet').dataset.cardIndex,j=byId(+target.dataset.traintarget),card=cartinhasTreino[idx];const result=aplicarCartinhaTreino(j,card);if(result.ok){cartinhasTreino.splice(idx,1);SFX.post();$('#sheet').innerHTML=`<h2>🏋️ Treino aplicado <button class='chip' id='x'>Fechar</button></h2><p>${esc(j.name)} recebeu o treino.${result.subiuTier?` Subiu para <b>${TIERS[j.tier].nome}</b>!`:` Progresso: ${j.xpTreino||0} XP.`}</p>`;render();}else{SFX.post();msg('Treino indisponível',result.motivo)}return;}
});
$('#dif').onclick=e=>{const d=e.target.dataset.d;if(!d||e.target.disabled)return;SFX.click();diff=d;lockUI()};

/* ===== Partida no campo (motor Campo): simulação visual e modo jogável ===== */
let eng=null,engMute=false;
function stopEngine(){if(eng){eng.destroy();eng=null}syncMusic()}
function teamDef(isMe){
 if(isMe){const me=starters();return {name:teamName,kit:{...kit},rows:FORM[form],tactic,tacX:tacExtra,gkColor:kit.a.toLowerCase()=='#facc15'?'#a3e635':'#facc15',players:me.map(p=>({name:p.name,s:p.s,ref:p}))}}
 return {name:opp.name,kit:kitPartida(opp.kit,kit),rows:FORM[opp.form]||[4,4,2],tactic:opp.tac||'bal',gkColor:'#22d3ee',players:opp.players.map(p=>({name:p.name,s:p.s,ref:p}))};
}
function engSounds(ev,mine){
 if(ev.type=='hinoFim'||ev.type=='entradaFim'){SFX.hinoPara();return}
 if(engMute)return;
 if(ev.type=='goal')SFX.goal(ev.team==0);
 else if(ev.type=='save')SFX.save();
 else if(ev.type=='post')SFX.post();
 else if(ev.type=='wide')SFX.oooh();
 else if(ev.type=='shot'){SFX.kick();SFX.whoosh()}
 else if(ev.type=='treino'){if(ev.res=='gol')SFX.goal(true);else if(ev.res=='defesa')SFX.save();else SFX.oooh()}
 else if(ev.type=='half'){SFX.whistle(true);SFX.crowd()}
 else if(ev.type=='whistle')SFX.whistle(false);
 else if(ev.type=='start')SFX.kickoff();
 else if(ev.type=='hino')SFX.hino();
 else if(ev.type=='falta'||ev.type=='penalti')SFX.whistle(ev.type=='penalti');
 else if(ev.type=='troca'){SFX.whistle(false);setTimeout(entradaUI,0)}
 else if(ev.type=='end')SFX.whistleEnd();
 else if(ev.type=='tackle'&&mine)SFX.crowd();
}
/* 11.0: botão "Pular" da entrada em campo e da substituição (tocar no campo também pula). Some sozinho quando a
   animação acaba; se a partida for fechada no meio da entrada, o hino para. */
/* 11.2: cutscenes antes da partida: escudos -> entrada -> hino -> transição. Durante elas:
   - a cutscene dos escudos é desenhada aqui, por cima do campo (escudo da casa x escudo do visitante, com os nomes);
   - os controles (joystick e botões) e o placar do canto somem, fica só o PULAR (e a pausa);
   - PULAR (ou tocar no campo) pula tudo de uma vez e vai direto para a saída de bola.
   Time sem escudo (alguns adversários do Draft) ganha um, feito pelo gerador de escudos do jogo com as cores do
   uniforme e a sigla do nome, e guardado no próprio time (fica sempre igual). */
function escudoDe(t,ehMeu){
 if(ehMeu){const c=typeof meCrest==='function'?meCrest():null;if(c)return c}
 if(!t)return null;
 if(!t.crest&&t.kit&&window.ID){const a=t.kit.a||'#334155',b=t.kit.b&&t.kit.b!==a?t.kit.b:(ID.lum(a)>.5?'#0b1220':'#ffffff');t.crest=ID.novoEscudo({p:a,s:b,a:ID.lum(a)>.55?'#0b1220':'#fde047'},t.name||'Time')}
 return t.crest;
}
function entradaUI(){
 const e=eng;if(!e||!e.emEntrada||!e.emEntrada())return;
 const cv=e.M.cv,box=cv&&cv.parentElement;if(!box)return;
 box.classList.add('cutscene');
 let bt=box.querySelector('.pularEnt');if(!bt){bt=document.createElement('button');bt.className='chip on pularEnt';bt.innerHTML='⏭ Pular';box.appendChild(bt)}
 let ce=null;
 if(e.faseEntrada&&e.faseEntrada()==='escudos'){
  const meuK=kit,outro=opp,cA=escudoDe(null,true),cB=escudoDe(outro,false);
  const lado=(c,nome,k,cls)=>`<div class='ce ${cls}'>${c?ID.escudoSVG(c,'escudo ceimg'):`<div class='ceimg'>${jersey(k)}</div>`}<b>${esc(nome)}</b></div>`;
  ce=document.createElement('div');ce.className='cutEsc';
  ce.innerHTML=`<div class='cebar'></div>${lado(cA,teamName,meuK,'a')}<div class='cex'>×</div>${lado(cB,outro?outro.name:'',outro?outro.kit:meuK,'b')}`;
  box.appendChild(ce);
 }
 const ativo=()=>e.emEntrada();
 const pula=ev=>{if(ev)ev.preventDefault();if(eng===e&&ativo()){SFX.click();e.pular()}};
 bt.onclick=pula;cv.addEventListener('pointerdown',pula);
 const t=setInterval(()=>{
  if(ce&&(eng!==e||e.faseEntrada()!=='escudos')){const c=ce;ce=null;c.classList.add('sai');setTimeout(()=>c.remove(),420)}
  if(eng!==e||!ativo()){clearInterval(t);bt.remove();box.classList.remove('cutscene');cv.removeEventListener('pointerdown',pula);if(eng!==e)SFX.hinoPara()}
 },100);
}
/* 11.1: escolha do nível da IA antes da partida e no menu de pausa. No Draft só mostra o Nível do Torneio (ele é
   escolhido na tela do Draft e fica travado durante o torneio). */
let nvUsado=3;
function nivelChips(){
 if(MODO==='draft')return `<div class='lbl'>Nível do Torneio</div><div class='lbl' style='margin:0 0 6px;color:var(--fg)'>🏆 ${NIVEL_NOME[nivelPartida()]}</div>`;
 const n=+opts.nivel||3;
 return `<div class='lbl'>Nível da IA</div><div class='tac' id='aniv'>${[1,2,3,4,5].map(k=>`<button class='chip ${k===n?'on':''}' data-niv='${k}'>${NIVEL_NOME[k]}</button>`).join('')}</div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-niv]');if(!b||MODO==='draft')return;
 SFX.click();opts.nivel=+b.dataset.niv;saveOpts();if(eng&&eng.setNivel)eng.setNivel(opts.nivel);
 document.querySelectorAll('[data-niv]').forEach(x=>x.classList.toggle('on',+x.dataset.niv===opts.nivel));
});
/* 11.1: fila de substituições do jogador. A troca escolhida fica pendente até a próxima parada (o motor faz a troca
   e avisa com 'subFeita'). Enquanto isso, um aviso discreto no campo mostra "Substituição na próxima parada" com um
   botão para cancelar. O contador de trocas e o reserva só ficam gastos de vez quando a troca acontece.
   o = { cur, bn, usados (Set de ids), resta(), gasta(d), feita(txt) } */
function subFila(o){
 const pend=[];
 let el=null;
 const desenha=()=>{
  const e=eng,box=e&&e.M.cv&&e.M.cv.parentElement;
  if(!pend.length){if(el){el.remove();el=null}return}
  if(!box)return;
  if(!el||el.parentElement!==box){if(el)el.remove();el=document.createElement('div');el.className='subPend';box.appendChild(el);
   el.onclick=ev=>{if(ev.target.closest('[data-spx]')){ev.stopPropagation();SFX.click();cancela()}}}
  const t=pend.length===1?`Entra <b>${esc(pend[0].b.p.name)}</b>, sai <b>${esc(pend[0].old.name)}</b>`:`${pend.length} substituições`;
  el.innerHTML=`<span>🔄 ${t} · na próxima parada</span><button class='spx' data-spx='1' title='Cancelar'>✕</button>`;
 };
 const desfaz=k=>{const x=pend[k];o.cur[x.ci]=x.old;x.b.used=false;o.usados.delete(x.b.p.id);o.gasta(-1);pend.splice(k,1)};
 const cancela=()=>{while(pend.length){const x=pend[pend.length-1];if(eng)eng.cancelaSub(0,x.ci);desfaz(pend.length-1)}desenha()};
 return {
  pedir(bi,ci){
   const k=pend.findIndex(x=>x.ci===ci);if(k>=0)desfaz(k);   // trocar de novo a mesma posição: vale o último pedido
   const old=o.cur[ci],b=o.bn[bi],effS=effStars(b.p,old.role);
   o.cur[ci]={...b.p,role:old.role,base:b.p.s,s:effS};
   b.used=true;o.usados.add(b.p.id);o.gasta(1);
   pend.push({ci,b,old});
   if(eng)eng.sub(0,ci,{name:b.p.name,s:effS,ref:o.cur[ci]});
   desenha();
  },
  feita(ev){
   if(ev.team!==0)return;const k=pend.findIndex(x=>x.ci===ev.i);if(k<0)return;
   const x=pend[k];pend.splice(k,1);if(o.feita)o.feita(`🔄 Entra ${esc(x.b.p.name)}, sai ${esc(x.old.name)}`);desenha();
  },
  desenha,cancela,pendentes:()=>pend.length,
  fim(){pend.length=0;if(el){el.remove();el=null}}
 };
}
/* 11.0: substituições da IA. Antes o adversário nunca trocava (nem tinha banco). Agora ele faz de 1 a 3 trocas entre
   os 60 e os 88 minutos, tirando o jogador de linha mais fraco e pondo um reserva da mesma posição.
   Banco: no Manager, o elenco do clube adversário (quem não começou jogando); nos outros modos, reservas gerados com
   força parecida com a do time. Cada troca passa pela mesma animação da troca do jogador (partida parada). */
function iaBanco(){
 if(!opp||!Array.isArray(opp.players))return [];
 if(lgCtx&&lgCtx.mgr&&typeof MG!=='undefined'&&MG&&opp.cid!=null&&mgClub(opp.cid)){
  const xi=new Set(opp.players.map(p=>p.mid));
  return mgClub(opp.cid).squad.map(mgPl).filter(p=>p&&!xi.has(p.id)).sort((a,b)=>b.ovr-a.ovr).slice(0,7).map(p=>({name:p.nome,s:estr(p.ovr),role:p.pos,fid:p.fid,mid:p.id}));
 }
 const avg=opp.players.reduce((a,p)=>a+(p.s||1),0)/opp.players.length;
 return ['DEF','MEI','MEI','ATA','ATA'].map(role=>({name:uname(),role,s:Math.max(1,Math.min(5,Math.round(avg-.6+Math.random()))),fid:Math.random()*1e6|0}));
}
function iaSubs(e,aviso){
 if(!e||!e.M||e.M.treino||(lgCtx&&lgCtx.arena))return;
 const banco=iaBanco();if(!banco.length)return;
 const n=Math.min(banco.length,1+(Math.random()*3|0)),mins=[...Array(n)].map((_,k)=>60+k*9+(Math.random()*7|0));
 const saiu=new Set(),entrou=new Set();let feitos=0;
 const t=setInterval(()=>{
  if(eng!==e||e.ended()){clearInterval(t);return}
  if(feitos>=n){clearInterval(t);return}
  if(e.minute()<mins[feitos]||e.emEntrada()||e.isPaused()||e.subPendentes(1).length)return;
  const T=e.M.teams[1];
  const cand=T.players.filter(p=>p.role!=='GOL'&&!saiu.has(p.i)).sort((a,b)=>a.st.s-b.st.s);
  const sai=cand[0];if(!sai){clearInterval(t);return}
  const livres=banco.filter(b=>!entrou.has(b));
  const ent=livres.find(b=>b.role===sai.role)||livres.find(b=>b.role!=='GOL');if(!ent){clearInterval(t);return}
  entrou.add(ent);saiu.add(sai.i);feitos++;
  const nomeSai=sai.name;
  e.sub(1,sai.i,{name:ent.name,s:ent.s,ref:ent});   // 11.1: fica na fila até a próxima parada (o aviso vem do evento subFeita)
 },400);
}
// cena de partida (torcida) x menus (música)
function syncMusic(){SFX.setMatch(!!eng||!!SO)}
// torcida esquenta quando a bola chega perto de qualquer gol
function crowdTension(){if(!eng||!eng.M)return;const x=eng.M.ball.x;SFX.setTension(1-Math.min(1,Math.min(x,105-x)/32))}
/* 10.2: tela de substituição. É a tela de tática da partida: táticas em cima, banco de um lado e o campo com os
   titulares na formação, com os mesmos cartões da escalação. Toque no reserva, depois em quem sai: a troca
   acontece, a tela fecha e o jogo volta.
   o = { cur: titulares em campo (mesma ordem de starters()), bn: [{p, used}], sobra(): trocas restantes,
         onTroca(bi, ci), onTatica(t), onFechar() } */
function subTela(o){
 let el=$('#subtela');if(!el){el=document.createElement('div');el.id='subtela';document.body.appendChild(el)}
 let esc1=null;
 const sl=slots(form).filter(s=>lineup[s.k]!=null);
 const cartao=(p,attrs,on)=>`<div class='pc ${tier(Math.min(6,p.base||p.s))}${on?' sel':''}' ${attrs}><span class='r'>${p.role}</span><span class='ic'>${face(p,kit)}</span><span class='n'>${esc(nomeCarta(p.name))}</span><span class='st'>${stars(Math.max(1,Math.min(6,p.s)))}</span></div>`;
 const fecha=()=>{el.classList.remove('open');el.innerHTML='';el.onclick=null;if(o.onFechar)o.onFechar()};
 const desenha=()=>{
  const rows={};sl.forEach((s,i)=>{if(o.cur[i])(rows[s.row]=rows[s.row]||[]).push(i)});
  const ordem=Object.keys(rows).map(Number).sort((a,b)=>b-a),sobra=o.sobra();
  const disp=o.bn.map((b,i)=>({b,i})).filter(x=>!x.b.used&&!(x.b.p.jogosFora>0));
  const dica=!sobra?'Você já fez as 3 substituições.':!disp.length?'Ninguém disponível no banco.':esc1==null?'<b>1.</b> Toque em quem entra (banco).':'<b>2.</b> Agora toque em quem sai (campo).';
  el.innerHTML=`<div class='subw'><div class='subtop'><b>🔄 Substituições</b><span class='subn'>${sobra} restante${sobra==1?'':'s'}</span><button class='chip on' data-st='fecha'>▶ Voltar ao jogo</button></div>
  <div class='subtac'>${tacChips()}</div><div class='subdica'>${dica}</div>
  <div class='subcols'><div><div class='bhead'><span>🪑 Banco</span></div><div class='bench subbanco'>${sobra&&disp.length?disp.map(x=>cartao(x.b.p,`data-sb2='${x.i}'`,esc1===x.i)).join(''):`<div class='ev'>—</div>`}</div></div>
  <div class='pitch subcampo ${esc1!=null?'escolhe':''}'>${ordem.map(r=>`<div class='row'>${rows[r].map(ci=>cartao(o.cur[ci],`data-so2='${ci}'`)).join('')}</div>`).join('')}</div></div></div>`;
  el.classList.add('open');
 };
 el.onclick=e=>{
  const t=e.target;
  const tb=t.closest('[data-t]');if(tb){if(o.onTatica)o.onTatica(tb.dataset.t);desenha();return}
  if(t.closest('[data-st=fecha]')){SFX.click();fecha();return}
  const sb=t.closest('[data-sb2]');if(sb&&o.sobra()){SFX.click();esc1=esc1===+sb.dataset.sb2?null:+sb.dataset.sb2;desenha();return}
  const so=t.closest('[data-so2]');if(so){if(esc1==null){SFX.post();return}const bi=esc1;esc1=null;o.onTroca(bi,+so.dataset.so2);fecha()}
 };
 desenha();
}
function showLive(){
 clearInterval(timer);stopEngine();
 const meS=starters();climaAtual=sorteiaClima();
 let cur=[...meS],subsLeft=3,sp=1,ended=false;
 const usedIds=new Set(meS.map(p=>p.id));
 const bn=Object.values(bench).map(i=>({p:byId(i),used:false}));
 const fila=subFila({cur,bn,usados:usedIds,gasta:d=>{subsLeft-=d;const sb=$('#subb');if(sb)sb.textContent=`🔄 Substituições (${subsLeft})`},feita:txt=>add(eng?eng.minute():1,`${txt.replace('🔄 ','🔄 '+T(1)+': ')}`,1,0)});
 const T=m=>m?esc(teamName):esc(opp.name);
 const evs=[],SP=[1,2,4,8];
 const add=(m,txt,mine,goal,pl)=>{
 const k=mine==null?null:mine?kit:opp.kit,st=k?'border-left-color:'+k.a:'';
 const h=goal?`<div class='fi gl' style='${st}'><span class='fm'>${m}º</span>${face(pl,k)}<span>⚽ GOL! <b>${esc(pl.name)}</b><br><small style='color:var(--mut)'>${T(mine)}</small></span></div>`:`<div class='fi' style='${st}'><span class='fm'>${m}º</span><span>${txt}</span></div>`;
 const fd=$('#feed');if(fd)fd.insertAdjacentHTML('afterbegin',h);
 };
 const end=r=>{
 if(ended)return;ended=true;clearInterval(timer);fila.fim();
 const sm=r.gm,so=r.go;
 add(90,'🏁 Fim de jogo!',null,0);$('#clk').textContent='FIM DE JOGO';$('#pg').style.width='100%';
 opp.res={gm:sm,go:so,ev:evs,usedIds:[...usedIds],nv:nvUsado};fimJogoTorneio();$('#tw').style.display='none';
 const e2=eng;eng=null;syncMusic();setTimeout(()=>e2&&e2.destroy(),400);live=null;
 {const st=$('#subtela');if(st){st.innerHTML='';st.className=''}}   // 15.0: a janela de substituição fecha no apito final
 if(lgCtx){lgFinish();return}
 $('#lc').innerHTML=`<div class='lbl' style='font-size:1rem;width:100%;margin-bottom:6px'>${sm>so?'🏆 Vitória!':sm==so?'🤝 Empate':'😕 Derrota'}</div><div class='modes' style='width:100%'><button class='chip play wide' id='jogar'>🎮 Revanche jogando</button><button class='chip on' id='live'>📺 Revanche em campo</button><button class='chip on' id='play'>⚡ Revanche rápida</button><button class='chip wide' id='newopp'>🎲 Outro adversário</button></div>`;
 };
 const onEvent=ev=>{
 const mine=ev.team===0;
 engSounds(ev,mine);
 if(ev.type=='subFeita'){if(mine)fila.feita(ev);else add(ev.min,`🔄 ${esc(opp.name)}: entra ${esc(ev.name)}, sai ${esc(ev.sai)}`,0,0)}
 else if(ev.type=='falta')add(ev.min,`⚠️ Falta de ${esc(ev.autor)} em ${esc(ev.vitima)}. Cobrança para ${T(mine)}.`,mine?1:0,0);
 else if(ev.type=='penalti')add(ev.min,`🎯 Pênalti para ${T(mine)}! Falta em ${esc(ev.vitima)}.`,mine?1:0,0);
 if(ev.type=='goal'){const pl=ev.p||{name:ev.name,id:0};evs.push({m:ev.min,me:mine?1:0,n:ev.name});add(ev.min,'',mine?1:0,1,pl);const ls=$('#lsc');ls.textContent=ev.score[0]+' x '+ev.score[1];ls.classList.remove('bump');void ls.offsetWidth;ls.classList.add('bump')}
 else if(ev.type=='save')add(ev.min,`🧤 ${esc(ev.gk)} defende o chute de ${esc(ev.shooter)}!`,mine?1:0,0);
 else if(ev.type=='wide')add(ev.min,`🎯 ${esc(ev.name)} finaliza para fora!`,mine?1:0,0);
 else if(ev.type=='post')add(ev.min,'🥅 Na trave!',null,0);
 else if(ev.type=='corner')add(ev.min,`⛳ Escanteio para ${T(mine)}.`,mine?1:0,0);
 else if(ev.type=='half')add(45,'⏸ Intervalo',null,0);
 };
 const subClose=()=>{$('#subp').innerHTML='';if(eng)eng.pause(false)};
 const cancel=`<button class='chip' data-sc='1' style='width:100%'>Cancelar</button>`;
 live={
 spd(){sp=(sp+1)%SP.length;if(eng)eng.setSpeed(SP[sp]);$('#spd').textContent='⏩ Velocidade: '+SP[sp]+'x'},
 skip(){
  if(!eng||eng.skipping())return;engMute=true;
  const sb=$('#skip'),sp=$('#spd');if(sp)sp.disabled=true;
  const e1=eng;
  e1.skipAsync(()=>{engMute=false;if(!ended)end({gm:e1.score()[0],go:e1.score()[1]})},f=>{if(sb){sb.disabled=true;sb.textContent='⏭ Simulando… '+Math.round(f*100)+'%'}});
 },
 tac(t){SFX.click();tactic=t;if(eng)eng.setTactic(0,t);document.querySelectorAll('#tac [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==t));add(eng?eng.minute():1,`📋 Nova tática: ${TAC[t].n}`,1,0)},
 subOpen(){
 SFX.click();if(eng)eng.pause(true);
 subTela({cur,bn,sobra:()=>subsLeft,onTroca:(bi,ci)=>{if(live)live.subDo(bi,ci)},onTatica:t=>{if(live)live.tac(t)},onFechar:()=>{if(eng)eng.pause(false)}});
 },
 subOpenAntigo(){
 const av=bn.map((b,i)=>({b,i})).filter(x=>!x.b.used&&!(x.b.p.jogosFora>0));
 $('#subp').innerHTML=`<div class='card2'><div class='lbl' style='margin:0 0 6px'>⏸ Jogo pausado · Quem entra? (${subsLeft} restantes)</div>`+(subsLeft&&av.length?av.map(x=>`<button class='item2 pickb' data-sb='${x.i}'><span class='nm'><b>${esc(x.b.p.name)}</b><small>${x.b.p.role} · ${stars(effStars(x.b.p,x.b.p.role))}</small></span></button>`).join(''):`<div class='ev'>Sem substituições disponíveis.</div>`)+cancel+`</div>`;
 },
 sub2(bi){
 SFX.click();const b=bn[bi].p;
 $('#subp').innerHTML=`<div class='card2'><div class='lbl' style='margin:0 0 6px'>Entra ${esc(b.name)}. Quem sai?</div>`+cur.map((p,i)=>({p,i})).map(x=>`<button class='item2 pickb' data-so='${bi}:${x.i}'><span class='nm'><b>${esc(x.p.name)}</b><small>${x.p.role} · ${stars(x.p.s)}</small></span></button>`).join('')+cancel+`</div>`;
 },
 subDo(bi,ci){
 fila.pedir(bi,ci);
 $('#subb').textContent=`🔄 Substituições (${subsLeft})`;subClose();
 },
 subClose
 };
 $('#sheet').innerHTML=`<h2>📺 ${lgCtx?lgCtx.label:'Partida em campo'} ${lgCtx?'':`<button class='chip' id='x'>Fechar</button>`}</h2>
 <div class='vs'><div class='tm'>${meBadge()}<b>${esc(teamName)}</b></div><div class='tm'><div class='score' id='lsc'>0 x 0</div><div class='lbl' id='clk' style='font-size:1.1rem;font-weight:700;color:var(--fg);margin:0'>00:00</div><div class='lbl' style='margin:2px 0 0;font-size:.72rem'>${climaTxt(climaAtual)}</div></div><div class='tm'>${oppBadge()}<b>${esc(opp.name)}</b></div></div>
 <div class='lv'><div class='lvL'>
 <div class='simwrap'><canvas id='simcv'></canvas></div>
 <div class='prog'><i id='pg'></i></div>
 </div><div class='lvR'>
 <div id='tw'><div id='tac'>${tacChips()}</div><div class='acts' style='margin:4px 0'><button class='chip' id='subb' style='flex-basis:100%'>🔄 Substituições (3)</button></div><div id='subp'></div></div>
 <div class='acts' id='lc' style='margin-top:6px;flex-wrap:wrap'><button class='chip' id='spd'>⏩ Velocidade: 2x</button><button class='chip' id='skip'>⏭ Pular para o fim</button></div>
 <div class='feed' id='feed'></div>
 </div></div>`;
 $('#modal').classList.add('open');
 add(0,'🏁 Começa o jogo!',null,0);
 SFX.whistle(true);
 marcaJogoTorneio();
 eng=Campo.create({canvas:$('#simcv'),home:teamDef(true),away:teamDef(false),duration:120,clima:climaAtual,ritmo:ritmoAtual(),radar:opts.radar!==false,maxDpr:gfxDpr(),autoQ:gfxAuto(),orcPx:gfxOrc(),hino:SFX.hinoDur(),nivel:nivelPartida(),anim:opts.anim||'auto',onEvent,onEnd:r=>{nvUsado=eng&&eng.nivelMin?eng.nivelMin():nivelPartida();end(r)}});
 eng.setSpeed(SP[sp]);eng.start();syncMusic();entradaUI();iaSubs(eng,txt=>add(eng?eng.minute():1,txt,0,0));
 timer=setInterval(()=>{if(!eng)return;crowdTension();$('#clk').textContent=eng.clock();$('#pg').style.width=(eng.M.t/eng.M.dur*100)+'%'},150);
}

/* ===== Modo jogável ===== */
const PLAYDUR=[[2,'2 min'],[4,'4 min'],[6,'6 min'],[10,'10 min']];
let playMin=4;try{playMin=+localStorage.getItem('sd27_playmin')||4}catch(e){}
const isTouch=()=>matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
let arenaKeys=null,arenaPadRaf=0,arenaHud=0,padOn=false;
window.addEventListener('gamepadconnected',()=>{padOn=true});
window.addEventListener('gamepaddisconnected',()=>{try{padOn=[...navigator.getGamepads()].some(Boolean)}catch(e){padOn=false}});

/* ----- Gráficos (Alta = nitidez total, Leve = menos pixels, mais FPS em celular fraco) ----- */
let gfx='auto';try{gfx=localStorage.getItem('sd27_gfx')||'auto'}catch(e){}
// 10.1: Auto e Alta deixam a densidade sair do tamanho da tela (orçamento de pixels); Alta tem orçamento 60% maior
const gfxDpr=()=>gfx=='leve'?1:4;
const gfxOrc=()=>gfx=='alta'&&window.Campo?Campo.orcPadrao()*1.6:0;
// 10.1: quantos metros de campo cabem na largura, pelo tamanho da tela (celular pequeno vê mais de perto, tablet vê mais)
const zoomTela=()=>clampN(Math.max(innerWidth,innerHeight)/15.6,50,70);
const gfxAuto=()=>gfx=='auto';
const gfxChips=()=>`<div class='tac' id='agfx'><button class='chip ${gfx=='auto'?'on':''}' data-gfx='auto'>⚙️ Auto</button><button class='chip ${gfx=='alta'?'on':''}' data-gfx='alta'>✨ Alta</button><button class='chip ${gfx=='leve'?'on':''}' data-gfx='leve'>🔋 Leve</button></div>`;

/* ----- Configuração do HUD (posição e tamanho dos controles) ----- */
const HUD_KEY='sd27_hud';
const HUD_BASE={joy:150,bshot:112,bpass:96,bspr:74,bsw:74};
const HUD_NAME={joy:'Joystick',bshot:'Chute',bpass:'Passe',bspr:'Correr',bsw:'Trocar'};
const HUD_DEF=()=>({v:1,op:.92,g:1,vib:true,joyMode:'float',it:{joy:{x:.15,y:.7,s:1},bshot:{x:.9,y:.76,s:1},bpass:{x:.755,y:.85,s:1},bspr:{x:.77,y:.58,s:1},bsw:{x:.915,y:.45,s:1}}});
function hudLoad(){
 const c=HUD_DEF();
 try{const v=JSON.parse(localStorage.getItem(HUD_KEY)||'null');if(v&&v.it){['op','g','vib','joyMode'].forEach(k=>{if(v[k]!=null)c[k]=v[k]});for(const k in c.it)if(v.it[k])c.it[k]={...c.it[k],...v.it[k]}}}catch(e){}
 return c;
}
let hudCfg=hudLoad();
function hudSave(c){hudCfg=c;try{localStorage.setItem(HUD_KEY,JSON.stringify(c))}catch(e){}}
const clampN=(v,a,b)=>v<a?a:v>b?b:v;
const hudUnit=()=>clampN(Math.min(innerWidth,innerHeight)/390,.8,1.45);
const hudPx=(c,k)=>Math.round(HUD_BASE[k]*c.it[k].s*c.g*hudUnit());
let _ins=null;
function safeIns(){
 if(_ins)return _ins;
 const d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
 document.body.appendChild(d);const s=getComputedStyle(d);
 _ins={t:parseFloat(s.paddingTop)||0,r:parseFloat(s.paddingRight)||0,b:parseFloat(s.paddingBottom)||0,l:parseFloat(s.paddingLeft)||0};d.remove();return _ins;
}
window.addEventListener('resize',()=>{_ins=null});
// posiciona um elemento pelo centro (x,y em fração da tela), sem deixar sair da área segura
function hudPlace(el,c,k){
 const W=innerWidth,H=innerHeight,sz=hudPx(c,k),it=c.it[k],ins=safeIns();
 const x=clampN(it.x*W,sz/2+ins.l+4,W-sz/2-ins.r-4),y=clampN(it.y*H,sz/2+ins.t+4,H-sz/2-ins.b-4);
 el.style.width=el.style.height=sz+'px';el.style.left=x+'px';el.style.top=y+'px';
 return {x,y,sz};
}
const buzz=ms=>{if(!hudCfg.vib||!navigator.vibrate)return;try{navigator.vibrate(ms)}catch(e){}};

/* ----- Editor de HUD ----- */
let hudEd=null;
function openHudEditor(onDone){
 const A=$('#arena'),standalone=!A.classList.contains('open');
 if(standalone){A.innerHTML=`<div class='edbg'></div>`;A.classList.add('open')}
 A.classList.add('editing');
 const c=JSON.parse(JSON.stringify(hudCfg));
 let sel=null,barBottom=false;
 const ED=document.createElement('div');ED.className='hed';ED.id='hudEd';
 const keys=Object.keys(HUD_BASE);
 const ico={joy:'',bshot:'⚽',bpass:'➜',bspr:'»',bsw:'⇄'};
 const col={bshot:'#dc2626',bpass:'#16a34a',bspr:'#0891b2',bsw:'#7c3aed'};
 ED.innerHTML=`<div class='hed-bar' id='hedBar'>
  <div class='hed-row'><b id='hedName' class='hed-nm'>Arraste os controles · toque para selecionar</b><button class='chip' id='hedFlip' title='Mover barra'>⇅</button></div>
  <div class='hed-row hed-sl'>
   <label><span>Tamanho <b id='hedSv'>–</b></span><input type='range' id='hedS' min='50' max='180' step='5' disabled></label>
   <label><span>Todos <b id='hedGv'></b></span><input type='range' id='hedG' min='70' max='150' step='5'></label>
   <label><span>Opacidade <b id='hedOv'></b></span><input type='range' id='hedO' min='25' max='100' step='5'></label>
  </div>
  <div class='hed-row hed-bt'>
   <button class='chip' id='hedJoy'></button><button class='chip' id='hedVib'></button><button class='chip' id='hedMir'>⇄ Espelhar</button><button class='chip' id='hedDef'>↺ Padrão</button><button class='chip' id='hedCan'>✕ Cancelar</button><button class='chip on' id='hedOk'>✔ Salvar</button>
  </div></div>`+
  keys.map(k=>k=='joy'?`<div class='hed-it hed-joy' data-k='joy'><i class='hk'></i><span>MOVER</span></div>`:`<div class='hed-it ab' data-k='${k}' style='--c:${col[k]}'><i>${ico[k]}</i><span>${HUD_NAME[k].toUpperCase()}</span></div>`).join('');
 A.appendChild(ED);
 const q=s=>ED.querySelector(s);
 const placeAll=()=>{ED.style.setProperty('--hudop',c.op);keys.forEach(k=>hudPlace(q(`[data-k='${k}']`),c,k))};
 const syncUI=()=>{
  q('#hedJoy').textContent=c.joyMode=='fixed'?'🕹️ Joystick: Fixo':'🕹️ Joystick: Flutuante';
  q('#hedVib').textContent=c.vib?'📳 Vibração: Sim':'📴 Vibração: Não';
  q('#hedG').value=Math.round(c.g*100);q('#hedGv').textContent=Math.round(c.g*100)+'%';
  q('#hedO').value=Math.round(c.op*100);q('#hedOv').textContent=Math.round(c.op*100)+'%';
  const s=q('#hedS');s.disabled=!sel;s.value=sel?Math.round(c.it[sel].s*100):100;
  q('#hedSv').textContent=sel?Math.round(c.it[sel].s*100)+'%':'–';
  q('#hedName').textContent=sel?'Selecionado: '+HUD_NAME[sel]:'Arraste os controles · toque para selecionar';
  ED.querySelectorAll('.hed-it').forEach(e=>e.classList.toggle('sel',e.dataset.k===sel));
  q('#hedBar').classList.toggle('bot',barBottom);
 };
 let drag=null;
 ED.addEventListener('pointerdown',e=>{
  const it=e.target.closest('.hed-it');
  if(!it){if(!e.target.closest('.hed-bar')){sel=null;syncUI()}return}
  e.preventDefault();sel=it.dataset.k;syncUI();buzz(8);
  const r=it.getBoundingClientRect();
  drag={id:e.pointerId,k:sel,ox:e.clientX-(r.left+r.width/2),oy:e.clientY-(r.top+r.height/2)};
  try{it.setPointerCapture(e.pointerId)}catch(_){}
 });
 ED.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const it=c.it[drag.k];it.x=clampN((e.clientX-drag.ox)/innerWidth,0,1);it.y=clampN((e.clientY-drag.oy)/innerHeight,0,1);
  hudPlace(q(`[data-k='${drag.k}']`),c,drag.k);
 });
 const endDrag=e=>{if(drag&&e.pointerId===drag.id){
  // grava a posição já limitada à tela, para salvar exatamente o que se vê
  const el=q(`[data-k='${drag.k}']`),p=hudPlace(el,c,drag.k);c.it[drag.k].x=p.x/innerWidth;c.it[drag.k].y=p.y/innerHeight;drag=null}};
 ED.addEventListener('pointerup',endDrag);ED.addEventListener('pointercancel',endDrag);
 q('#hedS').oninput=e=>{if(!sel)return;c.it[sel].s=+e.target.value/100;hudPlace(q(`[data-k='${sel}']`),c,sel);syncUI()};
 q('#hedG').oninput=e=>{c.g=+e.target.value/100;placeAll();syncUI()};
 q('#hedO').oninput=e=>{c.op=+e.target.value/100;placeAll();syncUI()};
 const done=save=>{
  if(save)hudSave(c);
  ED.remove();hudEd=null;A.classList.remove('editing');
  if(standalone){A.classList.remove('open');A.innerHTML=''}
  else hudApply();
  if(onDone)onDone(save);
 };
 ED.addEventListener('click',e=>{
  const id=e.target.id;if(!id)return;
  if(id=='hedJoy'){SFX.click();c.joyMode=c.joyMode=='fixed'?'float':'fixed'}
  else if(id=='hedVib'){c.vib=!c.vib;if(c.vib&&navigator.vibrate)try{navigator.vibrate(20)}catch(_){}}
  else if(id=='hedMir'){SFX.click();keys.forEach(k=>c.it[k].x=1-c.it[k].x);placeAll()}
  else if(id=='hedDef'){SFX.click();const d=HUD_DEF();Object.assign(c,d);c.it=d.it;sel=null;placeAll()}
  else if(id=='hedFlip'){barBottom=!barBottom}
  else if(id=='hedCan'){SFX.click();return done(false)}
  else if(id=='hedOk'){SFX.click();return done(true)}
  syncUI();
 });
 const onRz=()=>{if(ED.isConnected)placeAll();else window.removeEventListener('resize',onRz)};
 window.addEventListener('resize',onRz);
 placeAll();syncUI();
 hudEd={cancel:()=>done(false)};
}
// aplica a configuração salva aos controles da partida
function hudApply(){
 const A=$('#arena');if(!A)return;const c=hudCfg;
 A.style.setProperty('--hudop',c.op);
 A.querySelectorAll('[data-hud]').forEach(el=>hudPlace(el,c,el.dataset.hud));
 const joy=$('#joy'),base=$('#jbase'),gh=$('#jghost');
 if(!joy)return;
 joy.classList.toggle('rt',c.it.joy.x>.5);
 const p=hudPlace(gh,c,'joy');
 base.style.width=base.style.height=p.sz+'px';
 const kn=$('#jknob');kn.style.width=kn.style.height=Math.round(p.sz*.42)+'px';
 if(c.joyMode=='fixed'&&!joy.dataset.act){base.style.left=p.x+'px';base.style.top=p.y+'px';base.style.display='block';gh.style.display='none'}
 else if(!joy.dataset.act){base.style.display='none';gh.style.display='flex'}
 joy._rest=p;
}

function showPlay(){
 clearInterval(timer);stopEngine();live=null;
 $('#modal').classList.remove('open');
 const A=$('#arena');
 const touch=isTouch(),car=!!(lgCtx&&lgCtx.car);climaAtual=sorteiaClima();
 A.innerHTML=`<canvas id='arcv'></canvas><div class='vigov'></div>
 <div class='hud'><span class='tn' title='${esc(teamName)}'><i style='background:${kit.a}'></i>${(typeof meCrest==='function'&&meCrest()&&meCrest().sig&&meCrest().sig.length===3)?meCrest().sig:sigla3(teamName)}</span><div class='sc' id='asc'>0 x 0</div><span class='tn' title='${esc(opp.name)}'>${opp.crest&&opp.crest.sig&&opp.crest.sig.length===3?opp.crest.sig:sigla3(opp.name)}<i style='background:${opp.kit.a}'></i></span><div class='ck' id='ack'>00:00</div><div class='ck cl' title='${climaTxt(climaAtual)}'>${climaTxt(climaAtual).split(' · ')[0].split(' ')[0]} ${climaAtual.temp}°</div></div>
 <button class='arbtn r' id='apause' title='Pausar (Esc)'>⏸</button>
 ${touch?`<div class='joy' id='joy'><div class='ghost' id='jghost'>MOVER</div><div class='base' id='jbase'><div class='knob' id='jknob'></div></div></div>
 <button class='ab' data-hud='bsw' id='bsw' style='--c:#7c3aed'><i>${car?'✋':'⇄'}</i><span>${car?'PEDIR':'TROCAR'}</span></button>
 <button class='ab' data-hud='bspr' id='bspr' style='--c:#0891b2'><i>»</i><span>CORRER</span></button>
 <button class='ab' data-hud='bpass' id='bpass' style='--c:#16a34a'><i>➜</i><span>PASSE</span><em class='abseta' aria-hidden='true'><svg viewBox='0 0 24 24'><path d='M5 15.5l7-7 7 7'/></svg></em><em class='abseta2' aria-hidden='true'><svg viewBox='0 0 24 24'><path d='M15.5 5l-7 7 7 7'/></svg></em></button>
 <button class='ab shot' data-hud='bshot' id='bshot' style='--c:#dc2626'><i>⚽</i><span>CHUTE</span><em class='abseta2' aria-hidden='true'><svg viewBox='0 0 24 24'><path d='M15.5 5l-7 7 7 7'/></svg></em></button>`
 :`<div class='kbhint'><b>WASD/Setas</b> mover · <b>Shift</b> correr · <b>J</b> passe · <b>I</b> cruzamento · <b>L</b> enfiada · <b>K/Espaço</b> chute (segure) / carrinho · <b>U</b> chute colocado · <b>Q</b> trocar · <b>Esc</b> pausa</div>`.replace('<b>Q</b> trocar',car?'<b>Q</b> pedir a bola':'<b>Q</b> trocar')}
 <div class='arov' id='aov'></div>`;
 A.classList.add('open');
 A.classList.toggle('arenaLivre',!!(lgCtx&&lgCtx.arena));A.classList.toggle('arenaPen',!!(lgCtx&&lgCtx.arena&&lgCtx.modo==='penalti'));
 if(touch)hudApply();
 const usedIds=new Set(starters().map(p=>p.id)),evs=[];
 // 10.2: substituições na partida jogável (antes só existiam no modo Assistir)
 const subCur=[...starters()],subBn=Object.values(bench).map(i=>({p:byId(i),used:false}));let subsLeft=3;
 const filaJ=subFila({cur:subCur,bn:subBn,usados:usedIds,gasta:d=>{subsLeft-=d}});
 const podeSub=()=>!(lgCtx&&(lgCtx.arena||lgCtx.car))&&subBn.length>0;
 const ov=h=>{const o=$('#aov');if(h==null){o.style.display='none';o.innerHTML=''}else{o.style.display='flex';o.innerHTML=`<div class='arcard'>${h}</div>`;o.scrollTop=0}};
 const ctrlHelp=touch?`<div class='ctrlgrid'><b>🕹️ Joystick</b><span>Arraste no lado do joystick (fixo ou flutuante, você escolhe em Controles)</span><b>PASSE</b><span>Toque para passar na direção do joystick. Arraste o botão para cima: cruzamento (bola alta na área). Arraste para a esquerda: bola enfiada, no espaço à frente do companheiro. Apertou antes da bola chegar? Sai de primeira. ${car?'</span><b>PEDIR</b><span>Você controla só o seu jogador. Toque para o companheiro com a bola passar para você':'Para trocar de jogador use TROCAR'}</span><b>CHUTE</b><span>Segure para carregar a força e solte. Sem a bola: carrinho na hora do toque</span><b>CORRER</b><span>Segure para correr mais rápido</span></div>`
 :`<div class='ctrlgrid'><b>WASD / Setas</b><span>Mover</span><b>Shift</b><span>Correr</span><b>J</b><span>Passe (apertou antes da bola chegar: sai de primeira)</span><b>I</b><span>Cruzamento: bola alta para quem está melhor na área</span><b>L</b><span>Bola enfiada: a bola vai no espaço à frente do companheiro</span><b>K / Espaço</b><span>Chute (segure para força) · sem a bola: carrinho</span><b>Q</b><span>${car?'Pedir a bola':'Trocar jogador'}</span><b>Esc / P</b><span>Pausar</span><b>🎮 Controle</b><span>Analógico move · ${typeof padResumo==='function'?padResumo(car):''} (dá para mudar em Opções → Mapear botões)</span></div>`;
 const intro=()=>ov(`<h3>🎮 Você em campo!</h3><div class='lbl' style='margin:0 0 6px'>${lgCtx?esc(lgCtx.label)+' · ':''}${esc(teamName)} x ${esc(opp.name)} · ${climaTxt(climaAtual)}</div><div class='arcols'><div>${ctrlHelp}</div><div>${lgCtx&&lgCtx.arena?`<div class='lbl'>${lgCtx.modo=='penalti'?'Pênalti':'Treino de chutes'}</div><p class='arhint'>${lgCtx.modo=='penalti'?'Mire com o direcional para a direita ou para a esquerda. Segure CHUTE para carregar a força: fraco vai rasteiro, médio sobe e forte vai no alto. Forte demais vai por cima.':'A bola aparece em lugares diferentes da entrada da área. Chute, veja o resultado e a próxima já vem.'}</p>`:`<div class='lbl'>Duração da partida</div><div class='tac' id='adur'>${PLAYDUR.map(([m,l])=>`<button class='chip ${m==playMin?'on':''}' data-dur='${m}'>${l}</button>`).join('')}</div><div class='lbl'>Tática dos companheiros</div><div id='atac'>${tacChips()}</div>${nivelChips()}`}<div class='lbl'>Gráficos</div>${gfxChips()}</div></div><div class='arfoot'><button class='btn-play' id='ago'>${lgCtx&&lgCtx.arena?'🎯 Começar treino':'⚽ Começar partida'}</button><button class='chip' id='aopts'>⚙️ Opções</button><button class='chip' id='aback'>✕ Voltar</button></div>`);
 let started=false,ended=false,menu='intro';
 const finish=r=>{filaJ.fim();
 if(ended)return;ended=true;menu='end';
 opp.res={gm:r.gm,go:r.go,ev:evs,usedIds:[...usedIds],cs:eng&&eng.carStats?eng.carStats():null,nv:eng&&eng.nivelMin?eng.nivelMin():nivelPartida()};fimJogoTorneio();
 const txt=r.gm>r.go?'🏆 Vitória!':r.gm==r.go?'🤝 Empate':'😕 Derrota';
 ov(`<h3>Fim de jogo</h3><div class='score'>${r.gm} x ${r.go}</div><div class='lbl' style='font-size:1.05rem;margin-bottom:8px'>${txt}</div>${evs.length?evs.map(e=>`<div class='ev'>${e.m}º · ⚽ ${esc(e.n)} <small style='color:var(--mut)'>(${e.me?esc(teamName):esc(opp.name)})</small></div>`).join(''):`<div class='ev'>Jogo sem gols.</div>`}<div class='acts' style='margin-top:12px'><button class='btn-play' id='aend'>➡ Continuar</button></div>`);
 };
 const leave=()=>{
 arenaOff();stopEngine();A.classList.remove('open');A.innerHTML='';
 if(lgCtx)lgQuick();else showMatch();
 };
 // sair antes de começar: volta para onde estava, sem resultado
 const back=()=>{
 arenaOff();stopEngine();A.classList.remove('open');A.innerHTML='';
 if(lgCtx){lgCtx=null;renderLeague()}else showMatch();
 };
 const pauseMenu=()=>{if(!eng||ended||!started||menu=='sim'||menu=='sub')return;eng.pause(true);menu='pause';resetTouch();ov(`<h3>⏸ Pausado</h3><div class='lbl' style='margin:0 0 6px'>${eng.clock()} · ${eng.score().join(' x ')}</div><div class='arcols'><div><div class='lbl'>Tática dos companheiros</div><div id='atac'>${tacChips()}</div>${lgCtx&&lgCtx.arena?'':nivelChips()}<div class='lbl'>Gráficos</div>${gfxChips()}<div class='arfoot'><button class='chip on' id='ares'>▶ Continuar</button>${podeSub()?`<button class='chip' id='asub'>🔄 Substituições (${subsLeft})</button>`:''}${lgCtx&&lgCtx.arena?`<button class='chip' id='aback'>🚪 Sair da arena</button>`:`<button class='chip' id='asim'>⏭ Simular o resto</button>`}<button class='chip' id='aopts'>⚙️ Opções</button></div></div><div>${ctrlHelp}</div></div>`)};
 const begin=()=>{
 started=true;menu=null;ov(null);marcaJogoTorneio();
 SFX.whistle(true);
 eng=Campo.create({canvas:$('#arcv'),human:true,treino:lgCtx&&lgCtx.arena?{modo:lgCtx.modo}:null,clima:climaAtual,ritmo:ritmoAtual(),radar:opts.radar!==false,camera:opts.camCar||'bola',maxDpr:gfxDpr(),autoQ:gfxAuto(),orcPx:gfxOrc(),vig:false,zoom:zoomTela(),home:teamDef(true),away:teamDef(false),duration:playMin*60,
 onEvent:ev=>{engSounds(ev,ev.team===0);if(ev.type=='subFeita')filaJ.feita(ev);if(ev.type=='goal'){evs.push({m:ev.min,me:ev.team===0?1:0,n:ev.name,a:ev.ast||null});if(hudCfg.vib&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(ev.team===0?[60,40,120]:80)}catch(e){}}else if(ev.type=='kick'&&ev.power<18&&!engMute)SFX.click()},
 onEnd:r=>setTimeout(()=>finish(r),1200),hino:SFX.hinoDur(),nivel:nivelPartida(),anim:opts.anim||'auto'});
 eng.start();syncMusic();entradaUI();iaSubs(eng);
 };
 let optPrev='intro';
 const backFromOpts=()=>{menu=optPrev;if(optPrev=='pause'){ov(null);pauseMenu()}else intro()};
 // menu de opções dentro da partida (mesmas opções do menu inicial)
 const optsMenu=()=>{if(menu!='opts')optPrev=menu||'pause';menu='opts';const sc=$('#aov').scrollTop;ov(`<h3>⚙️ Opções</h3>${started&&!ended?`<div class='lbl' style='margin:0 0 6px'>Jogo pausado · ${eng.clock()}</div>`:''}${optionsHTML(true)}<div class='arfoot'><button class='chip on' id='aoptback'>⬅ Voltar</button></div>`);$('#aov').scrollTop=sc};
 const editHud=()=>{SFX.click();$('#aov').style.display='none';openHudEditor(()=>{optsMenu()})};
 A.onclick=e=>{
 const t=e.target,d=t.closest('[data-dur]'),tb=t.closest('[data-t]'),gb=t.closest('[data-gfx]');
 if(d){SFX.click();playMin=+d.dataset.dur;try{localStorage.setItem('sd27_playmin',playMin)}catch(_){};A.querySelectorAll('[data-dur]').forEach(b=>b.classList.toggle('on',b===d))}
 if(tb){SFX.click();tactic=tb.dataset.t;A.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==tactic));if(eng)eng.setTactic(0,tactic)}
 if(gb){SFX.click();gfx=gb.dataset.gfx;try{localStorage.setItem('sd27_gfx',gfx)}catch(_){};A.querySelectorAll('[data-gfx]').forEach(b=>b.classList.toggle('on',b===gb));if(eng)eng.setMaxDpr(gfxDpr(),gfxAuto(),gfxOrc())}
 if(t.id=='ago')begin();
 if(t.id=='aback'){SFX.click();back()}
 if(t.id=='ahud')editHud();
 if(t.id=='aopts'){SFX.click();optsMenu()}
 if(t.id=='aoptback'){SFX.click();backFromOpts()}
 const ob=t.closest('[data-opt]');
 if(ob){SFX.click();if(ob.dataset.opt=='hud')return editHud();applyOpt(ob.dataset.opt,ob.dataset.v);if(touch)hudApply();optsMenu()}
 if(t.id=='apause')pauseMenu();
 if(t.id=='ares'){SFX.click();menu=null;ov(null);eng.pause(false)}
 if(t.id=='asub'){SFX.click();menu='sub';ov(null);
  subTela({cur:subCur,bn:subBn,sobra:()=>subsLeft,
   onTatica:k=>{SFX.click();tactic=k;if(eng)eng.setTactic(0,k)},
   onTroca:(bi,ci)=>filaJ.pedir(bi,ci),
   onFechar:()=>{if(ended)return;menu=null;if(eng)eng.pause(false)}});
 }
 if(t.id=='asim'){
  SFX.click();menu='sim';resetTouch();eng.setHuman(false);engMute=true;
  ov(`<h3>⏭ Simulando o resto da partida</h3><div class='lbl' style='margin:0 0 8px'>${esc(teamName)} x ${esc(opp.name)}</div><div class='prog skp'><i id='skp'></i></div><div class='score' id='skps'>${eng.score().join(' x ')}</div>`);
  const e1=eng;
  e1.skipAsync(()=>{engMute=false;menu='end';finish({gm:e1.score()[0],go:e1.score()[1]})},f=>{const b=$('#skp'),s2=$('#skps');if(b)b.style.width=Math.round(f*100)+'%';if(s2)s2.textContent=e1.score().join(' x ')});
 }
 if(t.id=='aend'){SFX.click();leave()}
 };
 /* 11.1: cobrança de falta desenhada: com a falta do seu time pronta, arrastar o dedo (ou o mouse) em qualquer lugar
    da tela desenha a trajetória; soltar chuta. Os botões continuam funcionando (PASSE toca curto). O traço é captado
    antes do joystick, para não mexer o jogador. */
 if(!A._faltaLn){A._faltaLn=1;
  let pts=null,pid=null;
  const cvp=e=>{const cv=$('#arcv'),r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  const ok=e=>eng&&eng.desenhaFalta&&eng.desenhaFalta()&&!e.target.closest('.ab,#apause,button,#aov');
  A.addEventListener('pointerdown',e=>{if(pid!=null||!ok(e))return;e.preventDefault();e.stopPropagation();pid=e.pointerId;pts=[cvp(e)];try{A.setPointerCapture(pid)}catch(_){}eng.linhaPrevia(pts)},true);
  A.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!pts)return;e.stopPropagation();const q=cvp(e),l=pts[pts.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>3){pts.push(q);if(eng)eng.linhaPrevia(pts)}},true);
  const fimLn=(e,chuta)=>{if(e.pointerId!==pid)return;e.stopPropagation();const P=pts;pts=null;pid=null;if(!eng)return;if(chuta&&P&&P.length>1)eng.linhaChute(P);else eng.linhaPrevia(null)};
  A.addEventListener('pointerup',e=>fimLn(e,true),true);A.addEventListener('pointercancel',e=>fimLn(e,false),true);
 }
 // ----- entrada: toque -----
 const I=()=>eng?eng.input:{};
 let jx=0,jy=0,kx=0,ky=0,padX=0,padY=0,joyId=null,jo={x:0,y:0};
 const apply=()=>{if(!eng)return;const x=jx+kx+padX,y=jy+ky+padY,[wx,wy]=eng.dir(x,y);eng.input.x=wx;eng.input.y=wy};
 let resetTouch=()=>{};
 if(touch){
 const joy=$('#joy'),base=$('#jbase'),knob=$('#jknob'),gh=$('#jghost');
 const R=()=>(joy._rest?joy._rest.sz:150)*.42,DZ=.12;
 const setKnob=(dx,dy)=>{knob.style.transform=`translate(${dx}px,${dy}px)`};
 const move=e=>{
  let dx=e.clientX-jo.x,dy=e.clientY-jo.y;const r=R(),m=Math.hypot(dx,dy);
  if(m>r){
   // flutuante: a base acompanha o dedo, então nunca "trava" na borda
   if(hudCfg.joyMode!='fixed'){jo.x+=dx*(m-r)/m;jo.y+=dy*(m-r)/m;base.style.left=jo.x+'px';base.style.top=jo.y+'px'}
   dx*=r/m;dy*=r/m;
  }
  setKnob(dx,dy);
  const n=Math.min(1,m/r);
  if(n<DZ){jx=jy=0}else{const k=(n-DZ)/(1-DZ)/(n||1);jx=dx/r*k;jy=dy/r*k}
  apply();
 };
 joy.addEventListener('pointerdown',e=>{
  if(joyId!=null)return;e.preventDefault();joyId=e.pointerId;joy.dataset.act='1';
  try{joy.setPointerCapture(e.pointerId)}catch(_){}
  if(hudCfg.joyMode=='fixed'&&joy._rest)jo={x:joy._rest.x,y:joy._rest.y};
  else{jo={x:e.clientX,y:e.clientY};base.style.left=jo.x+'px';base.style.top=jo.y+'px'}
  base.style.display='block';base.classList.add('act');gh.style.display='none';
  move(e);
 });
 joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)move(e)});
 const jend=e=>{if(e&&e.pointerId!==joyId)return;joyId=null;delete joy.dataset.act;jx=jy=0;setKnob(0,0);base.classList.remove('act');hudApply();apply()};
 joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);joy.addEventListener('lostpointercapture',jend);
 const btns=[];
 const hold=(id,down,up)=>{
  const b=$('#'+id);btns.push(b);let pid=null;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(pid!=null)return;pid=e.pointerId;try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');buzz(12);down()});
  const u=e=>{if(pid==null||(e&&e.pointerId!==pid))return;pid=null;b.classList.remove('on');up&&up()};
  b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u);
  b._rel=()=>{if(pid!=null){pid=null;b.classList.remove('on')}};
 };
 /* 11.0: PASSE: toque = passe; arrastar para CIMA = cruzamento; arrastar para a ESQUERDA = bola enfiada.
    A partir de 12 px de arrasto o botão já mostra o que vai sair (seta e texto) e soltar ali vale esse gesto; a 30 px
    ele dispara na hora, na direção que predominar. O passe automático por segurar parado (para o passe de primeira) só vale com o dedo parado,
    para não disparar um passe no meio de um arrasto lento. */
 {const b=$('#bpass');btns.push(b);let pid=null,x0=0,y0=0,usado=false,tm=null,mexeu=false,prev=null,ic0=null;const lab=b.querySelector(':scope>span'),ic=b.querySelector(':scope>i');
  const vis=k=>{b.classList.toggle('cruz',k==='cruz');b.classList.toggle('thru',k==='thru');if(lab)lab.textContent=k==='cruz'?'CRUZAR':k==='thru'?'ENFIADA':'PASSE';if(ic){if(k){if(ic0==null)ic0=ic.innerHTML;ic.textContent=k==='cruz'?'↑':'←'}else if(ic0!=null){ic.innerHTML=ic0;ic0=null}}};   // 15.1: volta o ícone original (antes virava texto para sempre)
  const fim=()=>{pid=null;b.classList.remove('on');vis(null);clearTimeout(tm)};
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(pid!=null)return;pid=e.pointerId;x0=e.clientX;y0=e.clientY;usado=false;mexeu=false;prev=null;try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');buzz(12);
   tm=setTimeout(()=>{if(pid!=null&&!usado&&!mexeu){usado=true;I().pass=true}},230)});
  b.addEventListener('pointermove',e=>{if(e.pointerId!==pid||usado)return;
   const dx=e.clientX-x0,dy=e.clientY-y0,m=Math.hypot(dx,dy);
   if(m>10)mexeu=true;
   const k=-dy>=Math.abs(dx)&&dy<0?'cruz':-dx>Math.abs(dy)&&dx<0?'thru':null;
   prev=m>12?k:null;vis(prev);
   if(m>=30&&k){usado=true;clearTimeout(tm);if(k==='cruz')I().cross=true;else I().thru=true;buzz(18)}});
  // soltou antes dos 30 px: vale o que a seta estava mostrando; sem seta (toque ou arrasto para a direita/baixo): passe normal
  const u=e=>{if(pid==null||(e&&e.pointerId!==pid))return;if(!usado){if(prev==='cruz')I().cross=true;else if(prev==='thru')I().thru=true;else I().pass=true}setTimeout(fim,usado?160:0)};
  b.addEventListener('pointerup',u);b.addEventListener('pointercancel',e=>{if(e.pointerId===pid)fim()});
  b._rel=fim;}
 hold('bsw',()=>{I().sw=true});
 hold('bspr',()=>{I().sprint=true},()=>{I().sprint=false});
 /* 15.1: CHUTE: segurar = força; arrastar para a ESQUERDA (a partir de 14 px) = chute colocado, com curva em arco
    para o canto. O botão mostra COLOCADO enquanto o dedo está lá; voltar o dedo para o meio desfaz. */
 {const b=$('#bshot');btns.push(b);let pid=null,x0=0,y0=0;const lab=b.querySelector(':scope>span'),ic=b.querySelector(':scope>i');
  let txt0=null,ic0=null;const vis=k=>{b.classList.toggle('col',k);if(k&&txt0==null&&lab)txt0=lab.textContent;if(lab&&(k||txt0!=null))lab.textContent=k?'COLOCADO':txt0;if(!k)txt0=null;if(ic){if(k&&ic0==null){ic0=ic.innerHTML;ic.textContent='↶'}else if(!k&&ic0!=null){ic.innerHTML=ic0;ic0=null}}};
  const fim=()=>{pid=null;b.classList.remove('on');setTimeout(()=>vis(false),140)};
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(pid!=null)return;pid=e.pointerId;x0=e.clientX;y0=e.clientY;try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');buzz(12);const i=I();i.colocado=false;i.shootPress=true;i.shootHeld=true});
  b.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const dx=e.clientX-x0,dy=e.clientY-y0,k=dx<-14&&-dx>Math.abs(dy)*.8,i=I();if(k!==i.colocado){i.colocado=k;vis(k);if(k)buzz(10)}});
  const u=e=>{if(pid==null||(e&&e.pointerId!==pid))return;const i=I();i.shootHeld=false;i.shoot=true;fim()};
  b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u);
  b._rel=()=>{if(pid!=null){pid=null;b.classList.remove('on');I().colocado=false;vis(false)}};}
 // ao pausar, solta tudo (evita botão "preso" ao voltar)
 resetTouch=()=>{btns.forEach(b=>b._rel());const i=I();i.sprint=false;i.shootHeld=false;if(joyId!=null){try{joy.releasePointerCapture(joyId)}catch(_){}}joyId=null;delete joy.dataset.act;jx=jy=0;setKnob(0,0);hudApply();apply()};
 }
 // ----- teclado -----
 const keys=new Set();
 const kv=()=>{kx=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);ky=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);const m=Math.hypot(kx,ky);if(m>1){kx/=m;ky/=m}apply()};
 const SHK=['KeyK','Space','KeyC','Enter','NumpadEnter'];
 const kd=e=>{
 if(!A.classList.contains('open')||hudEd)return;
 if(e.code=='Escape'||e.code=='KeyP'){e.preventDefault();if(menu=='sim')return;if(menu=='opts'){backFromOpts();return}if($('#aov').style.display=='flex'&&eng&&!ended&&started){menu=null;ov(null);eng.pause(false)}else pauseMenu();return}
 if(e.code=='Enter'&&$('#aov').style.display=='flex'){const b=$('#ago')||$('#ares')||$('#aend');if(b){e.preventDefault();b.click()}return}
 if(!eng)return;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 keys.add(e.code);kv();
 const i=eng.input;
 if(e.code=='ShiftLeft'||e.code=='ShiftRight')i.sprint=true;
 if(e.code=='KeyJ'||e.code=='KeyX')i.pass=true;
 if(e.code=='KeyL')i.thru=true;
 if(e.code=='KeyI')i.cross=true;   // 11.0: cruzamento
 if(SHK.includes(e.code)){i.shootHeld=true;i.shootPress=true;i.colocado=false}
 if(e.code=='KeyU'){i.shootHeld=true;i.shootPress=true;i.colocado=true}   // 15.1: chute colocado (segure para força)
 if(e.code=='KeyQ')i.sw=true;
 };
 const ku=e=>{
 keys.delete(e.code);kv();if(!eng)return;const i=eng.input;
 if(e.code=='ShiftLeft'||e.code=='ShiftRight')i.sprint=false;
 if((SHK.includes(e.code)||e.code=='KeyU')&&i.shootHeld){i.shootHeld=false;i.shoot=true}
 };
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
 // ----- controle (gamepad) + anel de força no botão CHUTE -----
 const pv={};let lastP=-1;
 const shotBtn=$('#bshot');
 const pad=()=>{
 arenaPadRaf=requestAnimationFrame(pad);
 if(shotBtn&&eng){const p=Math.round(eng.M.charge*20)/20;if(p!==lastP){lastP=p;shotBtn.style.setProperty('--p',p)}}
 let gp=padOn&&navigator.getGamepads?[...navigator.getGamepads()].find(g=>g):null;if(gp&&window.padStdGp)gp=padStdGp(gp);   // 14.1: botões na ordem padrão, qualquer modelo de controle
 if(!gp||!eng||$('#aov').style.display=='flex')return;
 const ax=gp.axes[0]||0,ay=gp.axes[1]||0,m=Math.hypot(ax,ay);
 padX=m>.2?ax:0;padY=m>.2?ay:0;
 if(gp.buttons[14]&&gp.buttons[14].pressed)padX=-1;if(gp.buttons[15]&&gp.buttons[15].pressed)padX=1;if(gp.buttons[12]&&gp.buttons[12].pressed)padY=-1;if(gp.buttons[13]&&gp.buttons[13].pressed)padY=1;
 apply();
 // 12.2: botões pelo mapa (Opções → Mapear botões). Padrão: X passe, Quadrado chute, Bolinha cruzamento,
 // Triângulo enfiada, R2 correr, L1 trocar (na Carreira, sem a bola, L1 pede a bola), Options pausa
 const MP=padMapa(),bt=k=>{const x=gp.buttons[k];return !!(x&&(x.pressed||x.value>.45))},b=a=>bt(MP[a]),edge=a=>{const v=b(a),w=v&&!pv[a];pv[a]=v;return w};
 const i=eng.input;
 if(edge('pass'))i.pass=true;
 if(edge('thru'))i.thru=true;
 if(edge('cross'))i.cross=true;
 if(edge('sw'))i.sw=true;
 i.sprint=b('sprint')||keys.has('ShiftLeft')||keys.has('ShiftRight')||(touch&&$('#bspr')&&$('#bspr').classList.contains('on'));
 // 15.1: botão do chute colocado (padrão R1): segura e solta como o chute, e a bola sai com curva
 const shN=b('shoot'),shC=MP.col!=null&&MP.col>=0&&bt(MP.col),sh=shN||shC;if(sh&&!pv.sh){i.shootHeld=true;i.shootPress=true;i.colocado=!shN}if(!sh&&pv.sh){i.shootHeld=false;i.shoot=true}pv.sh=sh;
 if(edge('pause'))pauseMenu();
 };
 arenaPadRaf=requestAnimationFrame(pad);
 // ----- HUD (placar e rótulos; só mexe no DOM quando muda) -----
 let lastSc='',lastCk='',lastHas=null;
 arenaHud=setInterval(()=>{
 if(!eng)return;
 crowdTension();
 const sc=eng.score().join(' x '),ck=eng.clock()+(eng.M.half==2?' · 2ºT':' · 1ºT');
 if(sc!==lastSc){const el=$('#asc');el.textContent=sc;if(lastSc){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');const hd=document.querySelector('#arena .hud');if(hd){hd.classList.remove('goalfx');void hd.offsetWidth;hd.classList.add('goalfx')}}lastSc=sc}
 if(ck!==lastCk){lastCk=ck;$('#ack').textContent=ck}
 const has=!!(eng.M.ball.owner&&eng.M.ball.owner===eng.M.ctrl);
 if(has!==lastHas){lastHas=has;const bp=$('#bpass'),bs=$('#bshot');
  if(bp){bs.querySelector(':scope>span').textContent=has?'CHUTE':'CARRINHO';bs.classList.toggle('def',!has)}}
 },120);
 const onResize=()=>{if(eng)eng.resize();if(touch)hudApply()};window.addEventListener('resize',onResize);
 arenaKeys=()=>{window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('resize',onResize)};
 A._back=()=>{
  if(hudEd)return hudEd.cancel();
  if(menu=='sim')return;
  if(menu=='opts')return backFromOpts();
  if(menu=='intro')return back();
  if(menu=='end')return leave();
  const o=$('#aov');if(o&&o.style.display=='flex'){const r=$('#ares');if(r)r.click()}else pauseMenu();
 };
 intro();
}
function arenaOff(){
 if(arenaKeys){arenaKeys();arenaKeys=null}
 cancelAnimationFrame(arenaPadRaf);clearInterval(arenaHud);
 const A=$('#arena');if(A)A._back=null;
 // a orientação fica sempre na horizontal (definida no app), então não destrava aqui
}
$('#modal').addEventListener('click',e=>{
 const t=e.target,tb=t.closest('[data-t]');
 if(tb){if(live)live.tac(tb.dataset.t);else{SFX.click();tactic=tb.dataset.t;document.querySelectorAll('#sheet [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==tactic))}}
 if(!live)return;
 if(t.id=='subb')live.subOpen();
 const sb=t.closest('[data-sb]');if(sb)live.sub2(+sb.dataset.sb);
 const so=t.closest('[data-so]');if(so){const [a,b]=so.dataset.so.split(':');live.subDo(+a,+b)}
 if(t.closest('[data-sc]'))live.subClose();
});
$('#lg').addEventListener('click',e=>{const tb=e.target.closest('[data-t]');if(tb){SFX.click();tactic=tb.dataset.t;document.querySelectorAll('#lg [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==tactic))}});

/* ===== Liga + Copa em paralelo ===== */
const CUPN=['Oitavas','Quartas','Semifinal','Final'];
function lgStart(){P.forEach(p=>{p.jogosFora=0});
 resetAllStamina();
 const me=starters(),used=new Set([teamName]);
 const teams=[{name:teamName,me:1,kit:{...kit},form,players:me,avg:avgOf(me.map(p=>p.s)),res:null}];
 for(let i=0;i<10;i++){const t=mkTeam(used);used.add(t.name);teams.push(t)}
 const idx=shuf([...Array(12).keys()]),rounds=[];
 for(let r=0;r<11;r++){const rd=[];for(let i=0;i<6;i++){const a=idx[i],b=idx[11-i];if(a<11&&b<11)rd.push([a,b])}rounds.push(rd);idx.splice(1,0,idx.pop())}
 const st=teams.map(()=>({p:0,j:0,v:0,e:0,d:0,gf:0,ga:0}));
 for(let i=0;i<5;i++){const t=mkTeam(used);used.add(t.name);teams.push(t)}
 const ci=shuf([...Array(16).keys()]);
 league={teams,rounds,round:0,up:0,st,phase:'league',last:[],ko:null,champ:null,elim:'',cup:{r:0,pairs:Array.from({length:8},(_,i)=>[ci[2*i],ci[2*i+1]]),alive:true,done:false,log:[],champ:null,out:''}};
 lgSkipByes();render();$('#lg').classList.add('open');renderLeague();
}
function lgTable(){
 return league.teams.slice(0,11).map((t,i)=>{const s=league.st[i];return {i,t,...s,sg:s.gf-s.ga}}).sort((a,b)=>b.p-a.p||b.sg-a.sg||b.gf-a.gf||a.t.name.localeCompare(b.t.name));
}
const cupDue=()=>{const C=league.cup;return !C.done&&C.alive&&league.up>=2*(C.r+1)};
function cupRound(uw){
 const C=league.cup,ws=C.pairs.map(([a,b])=>{
 if(a==0||b==0)return uw;
 const x=lgKO(a,b,'copa');C.log.push(CUPN[C.r]+': '+L1(x.a,x.b,x.ga,x.gb,x.pen));return x.w;
 });
 if(C.r==3){C.champ=ws[0];C.done=true;if(C.champ===0){tecnico.titulosCopa=(tecnico.titulosCopa||0)+1;salvarTecnico()}return}
 C.r++;C.pairs=Array.from({length:ws.length/2},(_,i)=>[ws[2*i],ws[2*i+1]]);
}
function lgProcessCup(){const C=league.cup;while(!C.done&&league.up>=2*(C.r+1)){if(C.alive)return;cupRound()}}
function lgCupUser(won,oi,r,pen){
 const C=league.cup,rnd=C.r;
 C.log.push(CUPN[rnd]+': '+L1(0,oi,r.gm,r.go,pen?[pen.me,pen.op]:null));
 if(won)cupRound(0);
 else{C.alive=false;C.out=rnd==3?'Vice-campeão da Copa':`Eliminado na Copa (${CUPN[rnd]})`;cupRound(oi)}
}
function cupStatus(){
 const C=league.cup;
 if(C.done)return C.champ==0?'🏆 Você é o campeão da Copa!':`Copa encerrada · Campeão: ${esc(nm(C.champ))}${C.out?' · '+C.out:''}`;
 return C.alive?`Você está vivo na Copa · próxima fase: ${CUPN[C.r]}`:`${C.out} · a Copa segue sem você`;
}
function lgFixture(){
 const L=league;
 if(cupDue()){const C=L.cup,f=C.pairs.find(p=>p.includes(0));return {kind:'cup',oi:f[0]==0?f[1]:f[0],label:'Copa · '+CUPN[C.r]}}
 if(L.phase=='league'){const f=L.rounds[L.round].find(p=>p.includes(0));return {kind:'league',oi:f[0]==0?f[1]:f[0],label:`Liga · Partida ${L.up+1}/10`}}
 if(L.phase=='semi'){const f=L.ko.semi.find(p=>p.includes(0));return {kind:'semi',oi:f[0]==0?f[1]:f[0],label:'Liga · Semifinal'}}
 const f=L.ko.final;return {kind:'final',oi:f[0]==0?f[1]:f[0],label:'Liga · Grande final'};
}
function renderLeague(){
 syncLeagueTeam();
 lgConf=false;const L=league,me=L.teams[0],C=L.cup;
 const stTeam=starters();
 let h=`<div class='lgw'><div class='lgt'><span class='tlogo'><svg viewBox="0 0 240 280"><use href="#sdlogo"/></svg></span>SoccerDraft 27</div><div class='lgbtns'><button class='chip' id='lgart'>⚽ Artilheiros</button><button class='chip' id='lgcoach'>🧢 Perfil do técnico</button></div><div class='lgcols'><div class='lgc'>`;
 if(['league','semi','final'].includes(L.phase)){
 const f=lgFixture(),o=L.teams[f.oi];
 h+=`<div class='card2'><div class='lbl' style='margin:0 0 8px'>${f.label}</div><div class='vs'><div class='tm'>${jersey(me.kit)}<b>${esc(me.name)}</b><span>${me.form} · ${me.avg.toFixed(1)} ★</span></div><div class='vsx'>VS</div><div class='tm'>${jersey(o.kit)}<b>${esc(o.name)}</b><span>${o.form} · ${o.avg.toFixed(1)} ★</span></div></div>
 <div class='acts' style='margin:8px 0'><button class='chip' id='lgedit' style='flex-basis:100%'>📋 Alterar escalação / formação</button></div>
 <div class='lbl' style='margin:6px 0 0'>Tática</div>${tacChips()}<div class='modes'><button class='chip play wide' id='lgp'>🎮 Jogar a partida</button><button class='chip on' id='lgl'>📺 Assistir em campo</button><button class='chip on' id='lgq'>⚡ Simular rápido</button></div></div>`;
 }else if(L.phase=='champ'){
 h+=`<div class='card2' style='text-align:center'><div class='trophy'>🏆</div><div class='big2'>Você é o campeão da liga!</div>${C.champ==0?`<div class='big2' style='color:#fde047'>🏆🏆 Dobradinha: Liga + Copa!</div>`:''}<p style='color:var(--mut);font-size:.9rem'>Salve seu time antes de recomeçar: ao tocar em Recomeçar, o time é desfeito.</p><div class='acts' style='flex-wrap:wrap'><button class='chip on' id='lgsave' style='flex-basis:100%'>💾 Salvar meu time</button><button class='chip on' id='lgagain' style='flex-basis:100%'>👕 Personalizar time e iniciar nova temporada</button><button class='chip' id='lgreset' style='flex-basis:100%'>🔄 Recomeçar (desfaz o time)</button></div></div>`;
 }else{
 h+=`<div class='card2' style='text-align:center'><div class='big2'>${L.elim}</div><p style='color:var(--mut)'>Campeão da liga: <b style='color:#fde047'>${esc(nm(L.champ))}</b></p><div class='acts' style='flex-wrap:wrap'><button class='chip on' id='lgagain' style='flex-basis:100%'>👕 Personalizar time e iniciar nova temporada</button><button class='chip' id='lgsave' style='flex-basis:100%'>💾 Salvar time</button><button class='chip' id='lgreset' style='flex-basis:100%'>🗑️ Desfazer time e recomeçar</button></div></div>`;
 }
 h+=`<div class='card2'><div class='lbl' style='margin:0 0 6px'>🏆 Copa SoccerDraft (mata-mata)</div><div class='ev'><b>${cupStatus()}</b></div>`+(C.log.length?`<div style='max-height:170px;overflow:auto'>${[...C.log].reverse().map(x=>`<div class='ev'>${x}</div>`).join('')}</div>`:`<div class='ev'>Sorteio das oitavas: ${C.pairs.map(p=>esc(nm(p[0]))+' × '+esc(nm(p[1]))).join(' · ')}</div>`)+`</div>`;
 if(L.ko)h+=`<div class='card2'><div class='lbl' style='margin:0 0 6px'>Mata-mata da liga</div>`+(L.ko.log.length?L.ko.log.map(x=>`<div class='ev'>${x}</div>`).join(''):`<div class='ev'>Semifinais: ${L.ko.semi.map(p=>esc(nm(p[0]))+' × '+esc(nm(p[1]))).join(' · ')}</div>`)+`</div>`;
 h+=`</div><div class='lgc'>`;
 h+=`<div class='card2'><div class='lbl' style='margin:0 0 6px'>Classificação da liga</div>${lgTableHTML()}<div class='lbl lgrule'>Vitória 3 pts · Empate 1 · Derrota 0 · Os 4 primeiros vão ao mata-mata</div></div>`;
 if(L.last.length)h+=`<div class='card2'><div class='lbl' style='margin:0 0 6px'>Última rodada</div>${L.last.map(([a,b,ga,gb])=>`<div class='ev'>${L1(a,b,ga,gb)}</div>`).join('')}</div>`;
 h+=`</div></div>`;
 if(['league','semi','final'].includes(L.phase))h+=`<div class='acts'><button class='chip' id='lgab'>✕ Abandonar liga</button></div>`;
 $('#lg').innerHTML=h+`</div>`;$('#lg').scrollTop=0;
}
function lgPlay(mode){if(blockInjured())return;
 syncLeagueTeam();
 const fx=lgFixture();lgCtx=fx;opp=league.teams[fx.oi];
 if(mode=='live')showLive();
 else if(mode=='play')showPlay();
 else{
   SFX.whistle();
   const usedIds=new Set();
   play(usedIds);
   opp.res.usedIds=[...usedIds];
   if(opp.res.gm>opp.res.go)SFX.goal(true);else SFX.whistleEnd();
   lgQuick();
 }
}
function lgQuick(){
 const r=opp.res,me=league?league.teams[0]:{name:teamName,kit};
 let h=`<h2>🏁 ${lgCtx.label}</h2><div class='vs'><div class='tm'>${league?jersey(me.kit):meBadge()}<b>${esc(me.name)}</b></div><div class='tm'><div class='score'>${r.gm} x ${r.go}</div></div><div class='tm'>${oppBadge()}<b>${esc(opp.name)}</b></div></div>`;
 h+=r.ev.length?r.ev.map(e=>`<div class='ev'>${e.m}º min · ⚽ ${e.n} <small style='color:var(--mut)'>(${e.me?esc(me.name):esc(opp.name)})</small></div>`).join(''):`<div class='ev'>Jogo sem gols.</div>`;
 $('#sheet').innerHTML=h+`<div class='acts' id='lc' style='margin-top:12px;flex-wrap:wrap'></div>`;
 $('#modal').classList.add('open');lgFinish();
}
function lgAfterMatch(){
 const L=league,r=opp.res,fx=lgCtx,pen=r.pen,oi=fx.oi,won=r.gm>r.go||(r.gm==r.go&&pen&&pen.w==1);
 const resultadoExtra=processarFimDePartida(won,r.usedIds||starters().map(p=>p.id));
 registrarJogoTecnico(r,won,pen,L.teams[oi].name,fx.kind=='cup'?'Copa':'Liga');
 artGolsPartida(fx.kind=='cup'?'copa':'liga',oi,r.ev||[]);
 syncLeagueTeam();
 if(fx.kind=='league'){lgApply(0,oi,r.gm,r.go);L.up++;lgSimRound(L.round);L.last.unshift([0,oi,r.gm,r.go]);L.round++;lgProcessCup();lgSkipByes()}
 else if(fx.kind=='cup'){lgCupUser(won,oi,r,pen);lgProcessCup();lgSkipByes()}
 else{L.ko.log.push((fx.kind=='semi'?'Semifinal: ':'Final: ')+L1(0,oi,r.gm,r.go,pen?[pen.me,pen.op]:null));lgAfterKO(won,oi)}
 lgCtx=null;close();render();renderLeague();
 {SFX.coin();const extra=[`<span class="coinpop">🪙 +${moedasJogo()} moedas</span>`,...resultadoExtra.avisos.map(x=>'🚑 '+x),...(resultadoExtra.card?['🏋️ Você ganhou uma cartinha de Treino Físico (+30 XP)!']:[])].join('<br>');msg('Pós-jogo',extra);}
}

/* ===== v3: bug das cartas, codigos/admin, penaltis ===== */
let pend={},pickLock=false,admin=false,SO=null;
try{admin=sessionStorage.getItem('sd27_admin')=='1'}catch(e){}
const NBASE=P.length,SECRET_HASH='b9718ec1434397b3b871acfcbd9214f81bb977b52fe3616f6dd3a3a2970cc67a';
function adminPick(k,role,all){
 const used=new Set([...Object.values(lineup),...Object.values(bench)].map(i=>P[i].name));
 const list=[...P.slice(0,NBASE),{id:-1,name:LEGEND,role:'ATA',s:6,stam:100}].filter(p=>all||p.role==role).sort((a,b)=>b.s-a.s);
 $('#sheet').innerHTML=`<h2>🛠️ Admin · ${ROLE[role]} <button class='chip' id='x'>Fechar</button></h2><div class='acts' style='margin-bottom:8px'><button class='chip ${all?'':'on'}' data-aall='0'>${ROLE[role]}</button><button class='chip ${all?'on':''}' data-aall='1'>Todas</button><button class='chip' id='arand'>🎲 Cartas</button></div>`+list.map(p=>`<button class='item2 pickb admin-rarity r${Math.min(5,p.s)}' data-adm='${p.id}' ${used.has(p.name)?'disabled':''}><span class='ic' style='width:38px;flex:none'>${face(p,kit)}</span><span class='nm'><b>${p.name}</b><small>${TIERS[TIER_POR_ESTRELA[Math.max(1,Math.min(6,p.s))]].nome} · ${ROLE[p.role]} · ${stars(p.s)}</small></span></button>`).join('');
 $('#modal').classList.add('open');
}
async function redeem(){
 const v=($('#cdin').value||'').trim(),m=$('#cdmsg');
 let ok=false;
 try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));ok=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===SECRET_HASH}catch(e){}
 if(ok){SFX.goal(true);admin=true;try{sessionStorage.setItem('sd27_admin','1')}catch(e){}m.style.color='#4ade80';m.textContent='✅ Modo administrador desbloqueado!';render()}
 else{SFX.post();m.style.color='#f87171';m.textContent=v?'❌ Código inválido.':'Digite um código.'}
}
$('#cdbtn').onclick=()=>{SFX.click();showCodes()};
$('#coachBtn').onclick=()=>{SFX.click();aguardandoInicioLiga=false;abrirPerfilTecnico()};
$('#modal').addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='cdin')redeem()});
$('#modal').addEventListener('click',e=>{
 const t=e.target,id=t.id;
 if(id=='cdok')redeem();
 const aa=t.closest('[data-aall]');if(aa)return adminPick(cur,$('#sheet').dataset.role,aa.dataset.aall=='1');
 if(id=='arand')return openPick(cur,$('#sheet').dataset.role,false,true);
 const ad=t.closest('[data-adm]');
 if(ad&&admin&&cur!=null&&lineup[cur]==null&&bench[cur]==null){
 SFX.card();
 const n=+ad.dataset.adm,b=n<0?{id:77,name:LEGEND,role:'ATA',s:6}:P[n],p={id:P.length,fid:b.id,name:b.name,role:b.role,s:b.s,stam:100};
 P.push(p);(cur[0]=='B'?bench:lineup)[cur]=p.id;close();render();return;
 }
 const z=t.closest('[data-z]');if(z&&SO&&!SO.busy&&!SO.intro)soPlay(z.dataset.z);
 if(id=='soskip'){SFX.click();soSkip()}
 if(id=='sogo'&&SO){SFX.whistle(false);SO.intro=false;drawSO()}
});
/* --- Pênaltis --- */
const sumA=a=>a.reduce((x,y)=>x+y,0),zxy=(c,h)=>[c*33.33+16.67,h*50+25];
const soTurn=()=>(SO.t%2==0)==SO.first?'me':'op';
function startShootout(done){
 const me=starters(),gk=me.find(p=>p.role=='GOL')||me[0];
 SO={done,first:Math.random()<.5,t:0,me:[],op:[],ud:[],uk:[],busy:false,intro:true,msg:'',
 ms:me.filter(p=>p!==gk).sort((a,b)=>(b.batPen?1:0)-(a.batPen?1:0)||b.s-a.s),os:opp.players.slice(1).sort((a,b)=>b.s-a.s),mg:gk.s,mgn:gk.name,og:opp.players[0].s,ogn:opp.players[0].name};
 SFX.whistle(true);syncMusic();
 drawSO();$('#modal').classList.add('open');
}
function soPlay(zs,fast){
 if(SO.busy)return;SO.busy=true;
 if(!fast)SFX.kick();
 const [c,h]=zs.split(',').map(Number),T=soTurn(),Z=[0,1,2,3,4,5].map(i=>[i%3,i/3|0]);
 const cnt=(a,i)=>a.filter(x=>x==i).length,wp=ws=>{let r=Math.random()*sumA(ws);for(let i=0;i<ws.length;i++){r-=ws[i];if(r<=0)return i}return ws.length-1};
 const kp=(T=='me'?SO.ms:SO.os)[(T=='me'?SO.me.length:SO.op.length)%(T=='me'?SO.ms:SO.os).length];
 const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
 let tz,dz,miss,save;
 if(T=='me'){
 tz=[c,h];dz=Z[wp(Z.map((_,i)=>1+1.4*cnt(SO.uk,i)))];SO.uk.push(c+h*3);
 miss=Math.random()<cl(.05+(h==0&&c!=1?.1:0)-.01*(kp.s-3),.02,.3);
 save=!miss&&dz[0]==c&&(dz[1]==h||Math.random()<cl(.35+.04*(SO.og-3),.15,.8));
 }else{
 dz=[c,h];tz=Z[wp(Z.map(([a,b],i)=>(1+(b==0&&a!=1?.7:0))/(1+.9*cnt(SO.ud,i))))];SO.ud.push(c+h*3);
 miss=Math.random()<cl(.06+(tz[1]==0&&tz[0]!=1?.08:0)-.01*(kp.s-3),.02,.3);
 save=!miss&&dz[0]==tz[0]&&(dz[1]==tz[1]||Math.random()<cl(.4+.05*(SO.mg-3),.15,.85));
 }
 const goal=!miss&&!save;(T=='me'?SO.me:SO.op).push(goal?1:0);
 if(fast){SO.t++;return}
 const vz=save?tz:dz,[kx,ky]=zxy(vz[0],vz[1]),gk=$('#gk'),bl=$('#ball');
 gk.style.left=kx+'%';gk.style.top=ky+'%';gk.style.transform=`rotate(${(vz[0]-1)*68}deg) translateY(${vz[1]==0?-8:4}px)`;gk.classList.add('dive');const kk=$('#kicker');if(kk)kk.classList.add('chuta');
 let bx,by;if(miss){bx=tz[0]==1?50:tz[0]==0?-6:106;by=-20}else[bx,by]=zxy(tz[0],tz[1]);
 bl.style.left=bx+'%';bl.style.top=by+'%';bl.style.transform='scale(.62)';
 SO.msg=goal?`⚽ GOOOL de ${kp.name}!`:miss?`😬 ${kp.name} chutou pra fora!`:`🧤 Defendeu! ${T=='me'?SO.ogn:SO.mgn} pegou!`;
 const my=SO.msg;
 setTimeout(()=>{
   const m=$('#somsg');if(m&&SO)m.innerHTML=my;
   if(goal)SFX.goal(T=='me');
   else if(miss)SFX.post();
   else SFX.save();
 },500);
 setTimeout(()=>{if(!SO)return;SO.t++;const w=soEnd();if(w!=null)return soFinish(w);SO.busy=false;if(SO.wantSkip)return soSkip();drawSO()},1900);
}
function soSkip(){
 if(!SO)return;if(SO.busy){SO.wantSkip=true;return}
 SO.intro=false;let w=soEnd(),n=0;
 while(w==null&&n++<200){SO.busy=false;soPlay((Math.random()*3|0)+','+(Math.random()*2|0),true);w=soEnd()}
 soFinish(w==null?(sumA(SO.me)>=sumA(SO.op)?1:0):w);
}
function soEnd(){
 const a=SO.me.length,b=SO.op.length,ga=sumA(SO.me),gb=sumA(SO.op);
 if(a>=5&&b>=5)return a==b&&ga!=gb?(ga>gb?1:0):null;
 if(ga>gb+Math.max(0,5-b))return 1;if(gb>ga+Math.max(0,5-a))return 0;return null;
}
function soFinish(w){
 const g=sumA(SO.me),h=sumA(SO.op),d=SO.done;
 SO=null;syncMusic();d({w:w?1:0,me:g,op:h});
 if(w)SFX.goal(true);else SFX.whistleEnd();
 $('#sheet').innerHTML=`<h2>🥅 Disputa de pênaltis</h2><div class='score'>${g} x ${h}</div><div class='lbl' style='font-size:1rem;margin-bottom:10px'>${w?'🏆 Vitória nos pênaltis!':'😕 Derrota nos pênaltis'}</div><button class='chip on' id='lgnext' style='width:100%'>➡ Continuar</button>`;
}

/* ===== CONTROLES DA TELA INICIAL E ÁUDIO ===== */
function syncSoundUI(){
 const m=SFX.isMuted();
 $('#muteBtn').textContent=m?'🔇':'🔊';
 $('#homeMute').textContent=m?'🔇 Trilha e Efeitos: Mutados':'🔊 Trilha e Efeitos: Ligados';
}
function enterGame(){
 {const L=document.querySelector('.lay');L.classList.add('enter');setTimeout(()=>L.classList.remove('enter'),450)}
 SFX.unlock();
 SFX.whistle(false);
 $('#home').classList.add('hide');
 SFX.setHome(false);
}
function showHome(){
 SFX.click();
 $('#home').classList.remove('hide');
 SFX.setHome(true);
}
$('#home').addEventListener('pointerdown',()=>SFX.unlock(),{once:true});
$('#homeCodes').onclick=()=>{SFX.unlock();showCodes()};
$('#muteBtn').onclick=()=>{SFX.toggleMute();syncSoundUI();opts.music=SFX.musicOn();opts.sfx=SFX.sfxOn();opts.mute=false;saveOpts()};
['#pitch','#bench'].forEach(q=>$(q).addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest('[data-k]');if(el){e.preventDefault();cardTap(el)}}));
$('#homeMute').onclick=()=>{SFX.unlock();SFX.toggleMute();syncSoundUI();opts.music=SFX.musicOn();opts.sfx=SFX.sfxOn();opts.mute=false;saveOpts()};
$('#hudBtn').onclick=()=>{SFX.click();openOptions()};
$('#optBtn').onclick=()=>{SFX.click();openOptions()};
$('#homeOpts').onclick=()=>{SFX.unlock();SFX.click();openOptions()};


/* ===== Artilharia e perfil do técnico ===== */
// peso de quem marca: atacante > meia > defensor; goleiro não marca
function pesoGol(t,i,p){const role=p.role||(i==0?'GOL':i<=4?'DEF':i<=7?'MEI':'ATA');return ({GOL:0,DEF:1,MEI:2,ATA:4}[role]||1)*Math.max(1,p.s||1)}
function artBase(){if(!league.art)league.art={liga:{},copa:{}};return league.art}
function artPut(comp,ti,name,n){
 if(!name||/\(contra\)$/.test(name))return;   // gol contra não conta para artilharia
 const A=artBase()[comp],k=ti+'|'+name;A[k]=(A[k]||0)+(n||1);
}
// sorteia os autores dos gols de jogos simulados entre times da IA
function artAdd(comp,ti,goals){
 if(!league||!goals)return;const T=league.teams[ti];if(!T||!T.players)return;
 const ps=T.players,w=ps.map((p,i)=>pesoGol(T,i,p)),tot=w.reduce((a,b)=>a+b,0)||1;
 for(let g=0;g<goals;g++){let r=Math.random()*tot;for(let i=0;i<ps.length;i++){r-=w[i];if(r<=0){artPut(comp,ti,ps[i].name);break}}}
}
function artGolsPartida(comp,oi,ev){ev.forEach(e=>artPut(comp,e.me?0:oi,e.n))}
function artLista(comp){
 const A=artBase()[comp]||{};
 return Object.entries(A).map(([k,g])=>{const i=k.indexOf('|');return {ti:+k.slice(0,i),name:k.slice(i+1),g}}).sort((a,b)=>b.g-a.g||a.name.localeCompare(b.name));
}
let artTab='liga';
function abrirArtilheiros(){
 if(!league)return;
 const L=artLista(artTab).slice(0,20);
 let pos=0,prev=null;
 const rows=L.map((x,n)=>{if(x.g!==prev){pos=n+1;prev=x.g}const t=league.teams[x.ti];return `<tr class='${x.ti==0?'me':''}'><td>${pos}º</td><td class='tn'><span class='mj' style='background:linear-gradient(135deg,${t.kit.a} 50%,${t.kit.b} 50%)'></span><b>${esc(x.name)}</b><small>${esc(t.name)}</small></td><td><b class='gls'>${x.g}</b></td></tr>`}).join('');
 $('#sheet').innerHTML=`<h2>⚽ Artilheiros <button class='chip' id='x'>Fechar</button></h2><div class='tac' id='arttabs'><button class='chip ${artTab=='liga'?'on':''}' data-art='liga'>🏆 Liga</button><button class='chip ${artTab=='copa'?'on':''}' data-art='copa'>🥇 Copa</button></div>`+
  (L.length?`<div class='tw'><table class='lt art'><tr><th>#</th><th style='text-align:left'>Jogador</th><th>Gols</th></tr>${rows}</table></div>`:`<p class='lbl' style='margin:16px 0'>Nenhum gol marcado ainda nesta competição.</p>`)+
  `<div class='lbl' style='margin-top:8px'>Gols contra não contam. Mostrando os 20 primeiros.</div>`;
 $('#modal').classList.add('open');
}
function registrarJogoTecnico(r,won,pen,oppName,comp){
 const T=tecnico;['empates','gp','gc','titulosLiga','titulosCopa'].forEach(k=>{if(T[k]==null)T[k]=0});
 T.partidas++;
 if(won)T.vitorias++;
 else if(r.gm<r.go||(r.gm==r.go&&pen&&pen.w!==1))T.derrotas++;
 else T.empates++;
 T.gp+=r.gm;T.gc+=r.go;
 const rec={gm:r.gm,go:r.go,opp:oppName,comp,time:teamName,data:new Date().toLocaleDateString('pt-BR')};
 const d=r.gm-r.go;
 if(d>0&&(!T.maiorAplicada||d>T.maiorAplicada.gm-T.maiorAplicada.go||(d==T.maiorAplicada.gm-T.maiorAplicada.go&&r.gm>T.maiorAplicada.gm)))T.maiorAplicada=rec;
 if(d<0&&(!T.maiorSofrida||-d>T.maiorSofrida.go-T.maiorSofrida.gm||(-d==T.maiorSofrida.go-T.maiorSofrida.gm&&r.go>T.maiorSofrida.go)))T.maiorSofrida=rec;
 salvarTecnico();
}
// foto do técnico: recortada em quadrado e guardada pequena no aparelho
let fotoTecnico=null;try{fotoTecnico=localStorage.getItem('sd27_tecnico_foto')}catch(e){}
function avatarTecnico(){
 if(fotoTecnico)return `<img src='${fotoTecnico}' alt='Foto do técnico'>`;
 let h=0;for(const c of (tecnico.nome||'Técnico'))h=(h*31+c.charCodeAt(0))|0;
 return face({id:Math.abs(h)%997},{a:'#1f2937',b:'#fde047',pattern:'liso'});
}
function trocarFoto(file){
 if(!file)return;
 // abre direto do arquivo (antes virava um texto base64 de vários MB antes de reduzir)
 const url=URL.createObjectURL(file);
 {const im=new Image();im.onload=()=>{URL.revokeObjectURL(url);
  const S=320,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),m=Math.min(im.width,im.height);
  g.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);
  fotoTecnico=c.toDataURL('image/jpeg',.85);
  try{localStorage.setItem('sd27_tecnico_foto',fotoTecnico)}catch(e){}
  abrirPerfilTecnico();
 };im.onerror=()=>{URL.revokeObjectURL(url);msg('Foto','Não foi possível abrir essa imagem.')};im.src=url}
}
let voltarPerfil=false;
function abrirPerfilTecnico(){
 const T=tecnico,J=T.partidas||0,E=T.empates||0,pts=T.vitorias*3+E,ap=J?Math.round(pts/(J*3)*100):0;
 const gol=x=>x?`<b class='gsc'>${x.gm} x ${x.go}</b><small>contra ${esc(x.opp)} · ${x.comp}${x.data?' · '+x.data:''}</small>`:`<small>Ainda não aconteceu</small>`;
 const tile=(ic,v,l,c)=>`<div class='ptile ${c||''}'><span>${ic}</span><b>${v}</b><small>${l}</small></div>`;
 $('#sheet').innerHTML=`<h2>🧢 Perfil do técnico <button class='chip' id='x'>Fechar</button></h2>
 <div class='perfil'>
  <div class='pcard'>
   <div class='pfoto'>${avatarTecnico()}</div>
   <div class='pnome'>${esc(T.nome||'Técnico sem nome')}</div>
   <div class='lbl' style='margin:2px 0 8px'>Técnico do ${esc(teamName)}</div>
   <div class='acts' style='flex-wrap:wrap'>
    <label class='chip pfbtn'>📷 ${fotoTecnico?'Trocar foto':'Colocar foto'}<input type='file' id='pfile' accept='image/*' hidden></label>
    ${fotoTecnico?`<button class='chip' id='pfrem'>🗑️ Tirar foto</button>`:''}
    <button class='chip' id='pfname'>✏️ ${T.nome?'Editar nome':'Definir nome'}</button>
   </div>
  </div>
  <div class='pstats'>
   <div class='ptiles'>${tile('🏟️',J,'Partidas')}${tile('✅',T.vitorias||0,'Vitórias','v')}${tile('🤝',E,'Empates','e')}${tile('❌',T.derrotas||0,'Derrotas','d')}${tile('📊',ap+'%','Aproveit.')}${tile('⚽',(T.gp||0)+' / '+(T.gc||0),'Gols pró / contra')}</div>
   <div class='prec v'><span>🔥 Maior goleada aplicada</span>${gol(T.maiorAplicada)}</div>
   <div class='prec d'><span>🥶 Maior goleada sofrida</span>${gol(T.maiorSofrida)}</div>
   <div class='ptiles ttl'>${tile('🏆',T.titulosLiga||0,'Ligas (Manager)')}${tile('🃏',T.titulosDraft||0,'Mata-matas (Draft)')}${T.titulosCopa?tile('🥇',T.titulosCopa,'Copas antigas'):''}</div>
   <div class='lbl' style='margin-top:6px'>Contam as partidas da liga do Manager e do mata-mata do Draft. Decisão nos pênaltis conta como vitória ou derrota.</div>
  </div>
 </div>`;
 $('#modal').classList.add('open');
 countUp($('#sheet'));
}
$('#modal').addEventListener('change',e=>{if(e.target.id=='pfile')trocarFoto(e.target.files&&e.target.files[0])});
$('#modal').addEventListener('click',e=>{
 const t=e.target,id=t.id;
 const at=t.closest('[data-art]');if(at){SFX.click();artTab=at.dataset.art;abrirArtilheiros();return}
 if(id=='pfrem'){SFX.click();fotoTecnico=null;try{localStorage.removeItem('sd27_tecnico_foto')}catch(_){}abrirPerfilTecnico();return}
 if(id=='pfname'){SFX.click();voltarPerfil=true;abrirPerfil();return}
});
$('#lg').addEventListener('click',e=>{
 if(e.target.id=='lgart'){SFX.click();abrirArtilheiros()}
 else if(e.target.id=='lgcoach'){SFX.click();abrirPerfilTecnico()}
});

/* ===== efeitos de interface ===== */
// números sobem de 0 até o valor (perfil do técnico)
function countUp(root){
 root.querySelectorAll('.ptile b').forEach(b=>{
  const txt=b.textContent,m=/^(\d+)(.*)$/.exec(txt);if(!m||+m[1]===0)return;
  const end=+m[1],rest=m[2],t0=performance.now();
  const f=t=>{const k=Math.min(1,(t-t0)/650),v=Math.round(end*(1-Math.pow(1-k,3)));b.textContent=v+rest;if(k<1)requestAnimationFrame(f);else b.textContent=txt};
  requestAnimationFrame(f);
 });
}
// onda de toque nos botões (só transform/opacidade: não pesa)
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.chip,.btn-play,.icbtn,.sound-pill,.pickb');if(!b||b.disabled)return;
 const r=b.getBoundingClientRect(),sz=Math.max(r.width,r.height)*2.2,i=document.createElement('i');
 i.className='rip';i.style.cssText=`width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px`;
 b.appendChild(i);setTimeout(()=>i.remove(),520);
},{passive:true});

/* ===== desempenho: o que está escondido não anima nem é desenhado ===== */
function syncLayers(){
 const B=document.body,arena=$('#arena').classList.contains('open'),modal=$('#modal').classList.contains('open'),home=!$('#home').classList.contains('hide'),lg=$('#lg').classList.contains('open');
 B.classList.toggle('playing',arena);
 B.classList.toggle('covered',arena||modal||home||lg||$('#mgr').classList.contains('open'));
 B.classList.toggle('lgcover',arena||modal);
}
{const mo=new MutationObserver(syncLayers);['#arena','#modal','#home','#lg','#mgr'].forEach(q=>mo.observe($(q),{attributes:true,attributeFilter:['class']}));}

/* ===== Opções (menu inicial e dentro da partida) ===== */
// 9.0: clima da partida (muda as mangas dos jogadores e, na chuva, desenha a chuva)
let climaAtual=null;
function sorteiaClima(){const r=Math.random();const t=r<.3?'calor':r<.65?'ameno':r<.85?'frio':'chuva';const g={calor:[28,35],ameno:[18,25],frio:[4,13],chuva:[12,20]}[t];return {t,temp:g[0]+Math.floor(Math.random()*(g[1]-g[0]+1))}}
const climaTxt=c=>c?({calor:'☀️ Calor',ameno:'⛅ Ameno',frio:'❄️ Frio',chuva:'🌧️ Chuva'}[c.t]+' · '+c.temp+' °C'):'';
// sigla de 3 letras para o placar (como nas transmissões)
function sigla3(n){const w=String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().split(/\s+/).filter(x=>x.length>2&&!['FC','EC','SC','DE','DA','DO','DOS','DAS','UNITED','CLUBE','FUTEBOL','ATHLETIC','ESPORTE'].includes(x));if(!w.length)return String(n||'???').slice(0,3).toUpperCase();return w.length===1?w[0].slice(0,3):(w[0].slice(0,2)+w[1][0])}
const OPT_DEF={fps:false,splash:true,mute:false,music:true,sfx:true,ctrl:'auto',narra:'texto',tema:'escuro',fonte:'montserrat',radar:true,ritmo:'rapido',camCar:'bola'};
// velocidade do jogo em campo: acelera tudo (jogadores, bola e relógio) sem encurtar a partida
// 11.1: a velocidade Turbo saiu e a Rápida ficou um pouco mais lenta (1,2 -> 1,12); save antigo com Turbo vira Rápida
const RITMOS={normal:1,rapido:1.12};const ritmoAtual=()=>RITMOS[opts.ritmo]||1;
let opts={...OPT_DEF};
try{opts={...opts,...JSON.parse(localStorage.getItem('sd27_opts')||'{}')}}catch(e){}
function saveOpts(){try{localStorage.setItem('sd27_opts',JSON.stringify(opts))}catch(e){}}
if(opts.ritmo==='turbo'){opts.ritmo='rapido';saveOpts()}
// contador de FPS: mede os quadros reais da tela e atualiza 2x por segundo
let fpsRaf=0;
function fpsSet(on){
 const el=$('#fps');cancelAnimationFrame(fpsRaf);
 if(!on){el.style.display='none';return}
 el.style.display='block';el.textContent='-- FPS';
 let n=0,t0=0,worst=0,last=0;
 const f=ts=>{
  if(!t0){t0=last=ts}
  n++;worst=Math.max(worst,ts-last);last=ts;
  if(ts-t0>=500){const v=Math.round(n*1000/(ts-t0));el.textContent=v+' FPS · '+Math.round(worst)+' ms';el.className=v>=50?'ok':v>=30?'mid':'bad';n=0;t0=ts;worst=0}
  fpsRaf=requestAnimationFrame(f);
 };
 fpsRaf=requestAnimationFrame(f);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&opts.fps)fpsSet(true)});
const optRow=(label,key,choices,cur,note)=>`<div class='oprow'><span class='opl'>${label}${note?` <small>${note}</small>`:''}</span><div class='tac'>${choices.map(([v,t])=>`<button class='chip ${String(v)===String(cur)?'on':''}' data-opt='${key}' data-v='${v}'>${t}</button>`).join('')}</div></div>`;
const creditos=()=>`<div class='credits'><div class='crlogo'><svg viewBox="0 0 240 280"><use href="#sdlogo"/></svg></div><div><div class='crt'>Créditos</div><div class='crn'>👨‍💻 Desenvolvido por <b>Lukixinin</b> &amp; <b>Fujiwara</b></div><div class='crv'>SoccerDraft 27 · ${VERSAO}</div></div></div>`;
const VOLS=[['geral','Geral'],['musica','Música'],['efeitos','Efeitos'],['torcida','Torcida']];
const volRow=()=>`<div class='oprow vol'><span class='opl'>🔉 Volume <small>arraste para ajustar</small></span><div class='vgrid'>${VOLS.map(([k,l])=>{const v=SFX.vol(k);return `<label class='vrow'><span>${l}</span><input type='range' min='0' max='100' step='1' value='${v}' data-vol='${k}' style='--p:${v}%' aria-label='Volume ${l}'><b>${v}</b></label>`}).join('')}</div></div>`;
// sliders de volume: mudam na hora enquanto arrasta e salvam quando solta
document.addEventListener('input',e=>{const r=e.target;if(!r.dataset||!r.dataset.vol)return;SFX.setVol(r.dataset.vol,r.value);r.style.setProperty('--p',r.value+'%');if(r.nextElementSibling)r.nextElementSibling.textContent=r.value});
document.addEventListener('change',e=>{const r=e.target;if(!r.dataset||!r.dataset.vol)return;SFX.saveVol();SFX.preview(r.dataset.vol)});
function optionsHTML(inGame){
 return `<div class='opgrid'>`+
  optRow('🎵 Música (nos menus)','music',[['1','Ligada'],['0','Desligada']],SFX.musicOn()?'1':'0')+
  optRow('🔊 Efeitos e torcida','sfx',[['1','Ligados'],['0','Desligados']],SFX.sfxOn()?'1':'0')+
  volRow()+
  optRow('🌓 Tema','tema',[['escuro','Escuro'],['claro','Claro']],opts.tema||'escuro')+
  (typeof temaCoresHTML==='function'?temaCoresHTML():'')+
  optRow('🔤 Fonte','fonte',[['montserrat','Montserrat'],['poppins','Poppins'],['inter','Inter'],['sistema','Do aparelho']],opts.fonte||'montserrat')+
  optRow('📈 Contador de FPS','fps',[['1','Mostrar'],['0','Esconder']],opts.fps?'1':'0')+
  optRow('✨ Gráficos','gfx',[['auto','Automático'],['alta','Alta'],['leve','Leve (mais FPS)']],gfx,'Automático ajusta a resolução ao tamanho da tela e ao desempenho do celular')+
  optRow('📳 Vibração','vib',[['1','Sim'],['0','Não']],hudCfg.vib?'1':'0')+
  optRow('🎮 Modo de controle','ctrl',[['auto','Automático'],['touch','Joystick virtual'],['pad','Controle físico']],opts.ctrl||'auto','Bluetooth ou fio. No automático, os botões da tela somem quando um controle conecta')+
  `<div class='oprow'><span class='opl'>🎮 Botões do controle <small>${typeof padResumo==='function'?padResumo(false):''}</small></span><div class='tac'><button class='chip on' data-padmapa='1'>Mapear botões</button></div></div>`+
  optRow('🕹️ Joystick','joy',[['float','Flutuante'],['fixed','Fixo']],hudCfg.joyMode)+
  optRow('🎯 Nível da IA','nivel',[[1,'Extra fácil'],[2,'Fácil'],[3,'Médio'],[4,'Difícil'],[5,'Astro mundial']],String(+opts.nivel||3),'Manager, Carreira e Amistoso (no Draft vale o Nível do Torneio). Difícil e Astro dão prêmio maior no Manager. Na partida, vale dali em diante')+
  optRow('🎞️ Animação dos jogadores','anim',[['auto','Automática'],['suave','Suave (60)'],['leve','Leve (30)']],opts.anim||'auto','Automática: 60 poses por segundo e, se o aparelho não der conta, 30 sem perder FPS')+
  optRow('⚡ Velocidade do jogo','ritmo',[['normal','Normal'],['rapido','Rápida']],opts.ritmo||'rapido','Acelera os jogadores (a bola mantém o ritmo dela)')+
  optRow('📷 Câmera na carreira','camCar',[['bola','Na bola'],['jogador','No meu jogador']],opts.camCar||'bola','Só no modo Carreira: a câmera segue a bola ou o seu jogador')+
  optRow('🗺️ Radar','radar',[['1','Mostrar'],['0','Esconder']],opts.radar!==false?'1':'0','Mapa do campo embaixo, no centro da tela')+
  optRow('📰 Narração na tela','narra',[['texto','Ligada'],['off','Desligada']],opts.narra==='off'?'off':'texto','Frases que acompanham os lances, em texto')+
  optRow('📋 Tática dos companheiros','tac',Object.entries(TAC).map(([k,t])=>[k,t.n]),tactic)+
  optRow('⏱️ Duração da partida jogável','dur',PLAYDUR.map(([m,l])=>[m,l]),playMin,inGame?'(vale na próxima)':'')+
  optRow('🎬 Abertura com a logo','splash',[['1','Sim'],['0','Não']],opts.splash?'1':'0')+
  `</div><div class='acts opacts'><button class='chip' data-opt='hud'>🎛️ Posição e tamanho dos controles</button><button class='chip' data-opt='reset' data-v='1'>↺ Restaurar padrões</button></div>`+(!inGame&&typeof errosHTML==='function'?errosHTML():'')+creditos();
}
function applyOpt(key,v){
 switch(key){
  case 'music':SFX.setMusic(v==='1');opts.music=v==='1';opts.mute=false;syncSoundUI();break;
  case 'sfx':SFX.setSfx(v==='1');opts.sfx=v==='1';opts.mute=false;syncSoundUI();break;
  case 'fps':opts.fps=v==='1';fpsSet(opts.fps);break;
  case 'gfx':gfx=v;try{localStorage.setItem('sd27_gfx',gfx)}catch(e){}if(eng)eng.setMaxDpr(gfxDpr(),gfxAuto(),gfxOrc());break;
  case 'vib':hudCfg.vib=v==='1';hudSave(hudCfg);if(hudCfg.vib)buzz(25);break;
  case 'joy':hudCfg.joyMode=v;hudSave(hudCfg);break;
  case 'tac':tactic=v;if(eng)eng.setTactic(0,v);break;
  case 'dur':playMin=+v;try{localStorage.setItem('sd27_playmin',playMin)}catch(e){}break;
  case 'splash':opts.splash=v==='1';break;
  case 'camCar':opts.camCar=v;if(eng&&eng.setCamera)eng.setCamera(v);break;
  case 'radar':opts.radar=v==='1';if(eng&&eng.setRadar)eng.setRadar(opts.radar);break;
  case 'nivel':opts.nivel=+v;if(eng&&eng.setNivel&&MODO!=='draft')eng.setNivel(+v);break;
  case 'anim':opts.anim=v;if(eng&&eng.setAnim)eng.setAnim(v);break;
  case 'ritmo':opts.ritmo=v;if(eng&&eng.setRitmo)eng.setRitmo(ritmoAtual());break;
  case 'tema':opts.tema=v;if(window.aplicaTema)aplicaTema();break;
  case 'fonte':opts.fonte=v;document.documentElement.dataset.fonte=v;break;
  case 'ctrl':opts.ctrl=v;if(window.padSync)padSync();break;
  case 'narra':opts.narra=v;break;
  case 'reset':
   opts={...OPT_DEF};if(eng&&eng.setRadar){eng.setRadar(true);eng.setRitmo(ritmoAtual())}if(window.padSync)padSync();if(window.aplicaTema)aplicaTema();document.documentElement.dataset.fonte=opts.fonte;SFX.setMusic(true);SFX.setSfx(true);[['geral',85],['musica',80],['efeitos',100],['torcida',90]].forEach(([k,v])=>SFX.setVol(k,v));SFX.saveVol();syncSoundUI();fpsSet(false);
   gfx='auto';try{localStorage.setItem('sd27_gfx',gfx)}catch(e){}if(eng)eng.setMaxDpr(gfxDpr(),gfxAuto(),gfxOrc());
   hudSave(HUD_DEF());playMin=4;try{localStorage.setItem('sd27_playmin',4)}catch(e){}tactic='bal';if(eng)eng.setTactic(0,'bal');break;
 }
 saveOpts();
}
function openOptions(){
 const sc=$('#sheet').scrollTop,was=$('#modal').classList.contains('open')&&$('#sheet').dataset.opts=='1';
 $('#sheet').innerHTML=`<h2>⚙️ Opções <button class='chip' id='x'>Fechar</button></h2>`+optionsHTML(false);
 $('#sheet').dataset.opts='1';$('#modal').classList.add('open');
 if(was)$('#sheet').scrollTop=sc;
}
$('#modal').addEventListener('click',e=>{
 const ob=e.target.closest('[data-opt]');if(!ob||$('#sheet').dataset.opts!='1')return;
 SFX.click();
 if(ob.dataset.opt=='hud'){$('#modal').classList.remove('open');openHudEditor(()=>openOptions());return}
 applyOpt(ob.dataset.opt,ob.dataset.v);openOptions();
});
// qualquer outra janela que abrir no modal deixa de ser a de opções
new MutationObserver(()=>{if(!$('#sheet').querySelector('.opgrid'))$('#sheet').dataset.opts=''}).observe($('#sheet'),{childList:true});

render();syncLayers();
$('#homeVer').textContent=VERSAO;
{const sp=$('#splash'),done=()=>{if(!sp.isConnected)return;sp.classList.add('out');setTimeout(()=>sp.remove(),460)};if(!opts.splash)sp.remove();else{$('#spVer').textContent='CARD DRAFT · MANAGER · '+VERSAO.toUpperCase();setTimeout(done,3300);sp.addEventListener('pointerdown',done)}}
SFX.setMusic(!opts.mute&&opts.music!==false);SFX.setSfx(!opts.mute&&opts.sfx!==false);syncSoundUI();
if(opts.splash&&$('#splash'))SFX.boot();
fpsSet(opts.fps);

/* ===== Mobile: audio/lifecycle/gestos ===== */
document.addEventListener('visibilitychange',()=>{
 SFX.setVisible(!document.hidden);
});
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault()));
document.addEventListener('contextmenu',e=>{if(!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault()});
/* ===== v4: partida demonstrativa na tela inicial ===== */
let demoEng=null;
function demoTeam(i){
 const k=KITS[(i*3+Math.random()*KITS.length|0)%KITS.length];
 return {name:'Demo'+i,kit:{a:k[0],b:k[1]},rows:FORM[pick(Object.keys(FORM))],players:Array.from({length:11},()=>({name:pick(FN),s:3+Math.random()*2|0,id:Math.random()*1e5|0}))};
}
function startDemo(){
 try{
 if(demoEng&&demoEng.dormir){demoEng.dormir(false);return}
 if(demoEng||!window.Campo)return;
 let a=demoTeam(0),b=demoTeam(1);if(a.kit.a==b.kit.a)b.kit={a:'#f8fafc',b:'#111111'};
 // fundo desfocado e translúcido: resolução 1x basta e poupa a GPU
 demoEng=Campo.create({canvas:$('#homecv'),home:a,away:b,duration:240,demo:true,maxDpr:1.25,fpsCap:30});
 demoEng.start();
 }catch(e){console.warn(e)}
}
// 10.1: fora da tela inicial a partida de fundo só dorme (o laço para); na volta ela continua, sem recriar nada
function stopDemo(){if(demoEng&&demoEng.dormir)demoEng.dormir(true)}
{const _eg=enterGame,_sh=showHome;
 enterGame=function(){stopDemo();_eg()};
 showHome=function(){_sh();startDemo()};
}
$('#startBtn').onclick=enterGame;$('#goHome').onclick=showHome;
document.addEventListener('visibilitychange',()=>{if(demoEng)demoEng.pause(document.hidden);if(eng&&document.hidden&&$('#arena').classList.contains('open')&&!eng.isPaused()){const b=$('#apause');if(b)b.click()}});
window.addEventListener('resize',()=>{if(demoEng)demoEng.resize()});
startDemo();

/* ===== v4: botão voltar do Android (Capacitor) ===== */
try{
 const CapApp=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;
 if(CapApp)CapApp.addListener('backButton',()=>{
  if($('#arena').classList.contains('open')){const A=$('#arena');if(hudEd)hudEd.cancel();else if(A._back)A._back();return}
  if($('#modal').classList.contains('open')){const x=$('#x');if(x)x.click();else close();return}
  if($('#lg').classList.contains('open')){const e=$('#lgedit');if(e){e.click();return}}
  if($('#home').classList.contains('hide')){showHome();return}
  CapApp.minimizeApp?CapApp.minimizeApp():CapApp.exitApp();
 });
}catch(e){}
