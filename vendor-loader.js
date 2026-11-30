/* Reliable chess.js loader: game actions wait for the library. */
(() => {
 const sources=['https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js','https://cdn.jsdelivr.net/npm/chess.js@0.10.3/chess.min.js','https://unpkg.com/chess.js@0.10.3/chess.min.js'];
 let promise;
 window.ensureChessLib=()=>{
  if(typeof window.Chess==='function') return Promise.resolve(true);
  if(promise) return promise;
  promise=(async()=>{for(const src of sources){try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error('load failed'))};document.head.appendChild(s)});if(typeof window.Chess==='function'){window.chessLibReady=true;return true}}catch(e){}}
   window.chessLibFailed=true;return false})();
  return promise;
 };
 window.ensureChessLib();
})();
