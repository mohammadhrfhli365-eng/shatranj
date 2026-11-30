
const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
const names={k:'شاه',q:'وزیر',r:'رخ',b:'فیل',n:'اسب',p:'پیاده'};
let game=null,human='w',selected=null,legalTargets=[],localTwoPlayer=false;
const defaultSettings={theme:'samurai',board:'wood',sound:false,hints:true,hand:'normal',time:300};
let gameSettings={...defaultSettings};
function openSettings(){const s=loadSettings();document.getElementById('themeSetting').value=s.theme;document.getElementById('boardSetting').value=s.board;document.getElementById('soundSetting').checked=s.sound;document.getElementById('hintsSetting').checked=s.hints;document.getElementById('handSetting').value=s.hand;show('settings')}
function loadSettings(){try{gameSettings={...defaultSettings,...JSON.parse(localStorage.getItem('shatranjSettings')||'{}')}}catch(e){gameSettings={...defaultSettings}}return gameSettings}
function applySettings(showMessage=false){gameSettings={theme:document.getElementById('themeSetting').value,board:document.getElementById('boardSetting').value,sound:document.getElementById('soundSetting').checked,hints:document.getElementById('hintsSetting').checked,hand:document.getElementById('handSetting').value,time:300};try{localStorage.setItem('shatranjSettings',JSON.stringify(gameSettings))}catch(e){};document.body.classList.remove('theme-beach','theme-dark','board-wood','board-ocean');if(gameSettings.theme==='beach')document.body.classList.add('theme-beach');if(gameSettings.theme==='dark')document.body.classList.add('theme-dark');if(gameSettings.board==='wood')document.body.classList.add('board-wood');if(gameSettings.board==='ocean')document.body.classList.add('board-ocean');document.documentElement.style.setProperty('--hand-speed',gameSettings.hand==='fast'?'.16s':gameSettings.hand==='slow'?'.55s':'.32s');if(showMessage)document.getElementById('settingsSaved').textContent='✓ تنظیمات ذخیره شد!';if(game&&document.getElementById('game').classList.contains('active'))render()}
function resetSettings(){gameSettings={...defaultSettings};try{localStorage.removeItem('shatranjSettings')}catch(e){};openSettings();applySettings(true);document.getElementById('settingsSaved').textContent='تنظیمات به حالت پیش‌فرض برگشت.'}
function playMoveSound(){if(!gameSettings.sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=520;g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.09);o.start();o.stop(c.currentTime+.1);o.onended=()=>c.close()}catch(e){}}

function show(id){document.body.classList.toggle('local-mode',id==='game'&&localTwoPlayer);document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');if(id!=='game')clearInterval(clockInterval)}
loadSettings();
if(document.getElementById('themeSetting')){document.getElementById('themeSetting').value=gameSettings.theme;document.getElementById('boardSetting').value=gameSettings.board;document.getElementById('soundSetting').checked=gameSettings.sound;document.getElementById('hintsSetting').checked=gameSettings.hints;document.getElementById('handSetting').value=gameSettings.hand;applySettings();}
let clockInterval=null,remaining=300,clockStarted=false;
function drawClock(){
 const el=document.getElementById('clock');if(!el)return;
 const mm=String(Math.floor(remaining/60)).padStart(2,'0'),ss=String(remaining%60).padStart(2,'0');
 el.textContent=mm+':'+ss;
}
function startClock(){
 clearInterval(clockInterval);loadSettings();remaining=300;clockStarted=true;drawClock();
 clockInterval=setInterval(()=>{
  if(!game||game.game_over()){clearInterval(clockInterval);return;}
  remaining=Math.max(0,remaining-1);drawClock();
  if(remaining===0){clearInterval(clockInterval);document.getElementById('status').textContent='⏰ زمان ۵ دقیقه‌ای تمام شد!';game=null;}
 },1000);
}
async function startGame(color){localTwoPlayer=false;document.getElementById('blackPlayer').style.display='none';document.getElementById('whitePlayer').style.display='none';document.getElementById('localHint').style.display='none';document.getElementById('handCursor').style.display='none';document.getElementById('gameTitle').textContent='بازی با ربات';if(!(await window.ensureChessLib())){alert('برای اجرای بازی، اتصال اینترنت را روشن کن و دوباره تلاش کن.');return;}human=color;robotThinking=false;game=new Chess();selected=null;startClock();show('game');document.getElementById('turninfo').textContent='تو: '+(human==='w'?'سفید':'سیاه');render();if(human==='b')setTimeout(robotMove,450)}
async function startLocalGame(){
 if(!(await window.ensureChessLib())){alert('برای اجرای بازی، اتصال اینترنت را روشن کن و دوباره تلاش کن.');return;}
 localTwoPlayer=true;human='w';robotThinking=false;game=new Chess();selected=null;legalTargets=[];startClock();show('game');
 document.getElementById('gameTitle').textContent='بازی با دوستان';document.getElementById('turninfo').textContent='دو بازیکن — یک گوشی';
 document.getElementById('blackPlayer').style.display='flex';document.getElementById('whitePlayer').style.display='flex';document.getElementById('localHint').style.display='block';document.getElementById('handCursor').style.display='block';render();
}
function resetGame(){if(!game)return;robotThinking=false;game=new Chess();selected=null;startClock();render();if(human==='b')setTimeout(robotMove,450)}
function render(){
 const board=document.getElementById('board');board.innerHTML='';const viewColor=localTwoPlayer?'w':human; /* جهت صفحه در بازی دونفره ثابت می‌ماند */const rows=viewColor==='w'?'abcdefgh':'hgfedcba';const ranks=viewColor==='w'?'87654321':'12345678';const targets=legalTargets;board.style.transform='none';
 for(let ri=0;ri<8;ri++)for(let fi=0;fi<8;fi++){let sq=rows[fi]+ranks[ri],piece=game.get(sq),el=document.createElement('div');el.className='sq '+(((ri+fi)%2===0)?'light':'dark');if(selected===sq)el.classList.add('selected');if(targets.includes(sq))el.classList.add(piece?'capture':'target');if(piece){el.textContent=glyph[piece.color+piece.type];el.classList.add(piece.color==='w'?'whitepiece':'blackpiece');el.title=names[piece.type]+' '+(piece.color==='w'?'سفید':'سیاه')}el.onclick=()=>tap(sq);board.appendChild(el)}
 document.getElementById('status').textContent=game.in_checkmate()?'کیش و مات! '+(game.turn()==='w'?'سیاه':'سفید')+' برنده شد.':game.in_draw()?'بازی مساوی شد.':(game.turn()==='w'?'نوبت سفید':'نوبت سیاه')+(game.in_check()?' — کیش!':'');
 if(localTwoPlayer){const turnName=game.turn()==='w'?'سفید':'سیاه';document.getElementById('localHint').textContent=game.game_over()?'بازی به پایان رسید':('نوبت بازیکن '+turnName+' — از سمت خودش حرکت بدهد');document.getElementById('blackPlayer').classList.toggle('active-player',game.turn()==='b'&&!game.game_over());document.getElementById('whitePlayer').classList.toggle('active-player',game.turn()==='w'&&!game.game_over());}
}
function animateHand(fromSq,toSq,mover){const hand=document.getElementById('handCursor');if(!localTwoPlayer||!hand)return;const findCenter=(sq)=>{const rows='abcdefgh',ranks='87654321'; /* مختصات دست روی صفحه ثابت */const f=rows.indexOf(sq[0]),r=ranks.indexOf(sq[1]);const el=document.getElementById('board').children[r*8+f];return el?{x:el.offsetLeft+el.offsetWidth/2,y:el.offsetTop+el.offsetHeight/2}:null};const a=findCenter(fromSq),b=findCenter(toSq);if(!a||!b)return;hand.textContent=mover==='w'?'✋':'🤚';hand.style.left=a.x+'px';hand.style.top=(mover==='w'?a.y+22:a.y-22)+'px';hand.classList.add('show','grab');setTimeout(()=>{hand.style.left=b.x+'px';hand.style.top=(mover==='w'?b.y+22:b.y-22)+'px';},170);setTimeout(()=>hand.classList.remove('show','grab'),560);}
function tap(sq){if(!game||game.game_over()||(!localTwoPlayer&&game.turn()!==human)||robotThinking)return;let p=game.get(sq);if(selected){const from=selected,mover=game.turn();let m=game.move({from:selected,to:sq,promotion:'q'});if(m){playMoveSound();if(localTwoPlayer)animateHand(from,sq,mover);selected=null;legalTargets=[];render();if(!localTwoPlayer&&!game.game_over())setTimeout(robotMove,450);return}}
 const canSelect=p&&p.color===(localTwoPlayer?game.turn():human);if(canSelect){selected=sq;legalTargets=gameSettings.hints?game.moves({square:sq,verbose:true}).map(m=>m.to):[]}else{selected=null;legalTargets=[]}render()}
let robotThinking=false;
function robotMove(){
 if(!game || game.game_over() || game.turn()===human || robotThinking) return;
 robotThinking=true;
 document.getElementById('status').textContent='🤖 ربات در حال انتخاب حرکت است...';
 setTimeout(function(){
  if(!game || game.game_over() || game.turn()===human){robotThinking=false;return;}
  try{
   const legalMoves=game.moves({verbose:true});
   if(!legalMoves.length){render();robotThinking=false;return;}
   // اولویت: مات فوری، سپس کیش، سپس گرفتن مهره؛ در غیر این صورت هر حرکت قانونی.
   let chosen=null;
   for(const m of legalMoves){
    if(!m.san || !m.san.includes('#')) continue;
    const test=game.move(m.san);
    if(test && game.in_checkmate()){chosen=m;game.undo();break;}
    if(test)game.undo();
   }
   if(!chosen){
    const checks=legalMoves.filter(m=>m.san && m.san.includes('+'));
    const captures=legalMoves.filter(m=>m.captured);
    const pool=checks.length?checks:captures.length?captures:legalMoves;
    chosen=pool[Math.floor(Math.random()*pool.length)];
   }
   // اجرای حرکت با نشانه SAN؛ اگر نشد، خانه مبدا و مقصد را امتحان می‌کند.
   let played=game.move(chosen.san);
   if(!played) played=game.move({from:chosen.from,to:chosen.to,promotion:'q'});
   if(!played) throw new Error('No legal robot move could be applied');
   selected=null;legalTargets=[];render();
  }catch(err){
   console.error(err);
   // آخرین راه پشتیبان: اولین حرکت قانونی را اجرا کن.
   try{
    const fallback=game.moves({verbose:true});
    if(fallback.length){
     const m=fallback[0];
     let result=game.move(m.san);
     if(!result) result=game.move({from:m.from,to:m.to,promotion:'q'});
     if(result){selected=null;legalTargets=[];render();}
    }
   }catch(e){console.error(e);}
  }
  robotThinking=false;
 },500);
}
