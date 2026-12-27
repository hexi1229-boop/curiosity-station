/* The question owns the unit; never strip an arbitrary suffix or auto-convert it. */
(function(root){
  'use strict';
  const aliases={度:['°'],厘米:['cm','㎝'],小时:['时','h','H'],分钟:['min'],克:['g']};
  function inUnit(value,unit){
    // Fold keyboard variants only. NFKC would also turn 5⁰ into the number 50.
    const text=String(value??'').trim().replace(/[０-９．／＋－ａ-ｚＡ-Ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));
    if(!unit)return text;
    for(const suffix of [unit,...(aliases[unit]||[])])
      if(text.endsWith(suffix))return text.slice(0,-suffix.length).trimEnd();
    return text;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=inUnit;
  else root.answerInUnit=inUnit;
})(typeof window!=='undefined'?window:globalThis);
