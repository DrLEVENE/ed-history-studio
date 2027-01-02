const T=require('../../../ecgtrace.js'),M=require('../../../ecgmorph.js');
// digitised page (json) -> engine input; clean 12 x 1000 -> engine input
const page=d=>{const rows=d.rows.map(r=>Float32Array.from(r,v=>v/1000)),sheet=d.layout||'3x4+1',SH=T.SHEETS[sheet],nc=SH.grid[0].length,N=rows[0].length,L={};SH.grid.forEach((g,r)=>g.forEach((l,c)=>{const a=Math.round(c*N/nc),b=Math.round((c+1)*N/nc);L[l]={sig:rows[r].slice(a,b),t0:a}}));const B=T.beats({rows,cols:nc});return{rows,leads:L,B,cols:nc,sheet}};
const clean=c=>{const rows=c.map(r=>Float32Array.from(r,v=>v/1000)),L={};M.LEADS.forEach((l,i)=>{L[l]={sig:rows[i],t0:0}});return{rows,leads:L,B:T.beats({rows,cols:1}),cols:1}};
const q=(a,p)=>{a=a.filter(v=>v===v).sort((x,y)=>x-y);return a[a.length*p|0]};
module.exports={T,M,page,clean,q,ms:(p,o)=>M.measure({rows:p.rows,leads:p.leads,at:p.B.at,...o})};
