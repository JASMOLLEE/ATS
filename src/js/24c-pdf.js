/* ---------- 產生 PDF（不用外部套件）：用系統字型畫成頁面圖片，再疊一層看不見的文字，可以搜尋與複製 ---------- */
const PDF_F='"Noto Sans TC","PingFang TC","Microsoft JhengHei","Heiti TC",sans-serif';
function dlBlob(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
const pdfFile=(c,t)=>(c.name||'候選人').replace(/[\\/:*?"<>|\s]+/g,'_')+'_'+t+'.pdf';
function pdfDoc(foot){const W=595,H=842,K=2.2,M=40,pages=[];let cx,tx,y;
  const page=()=>{const cv=document.createElement('canvas');cv.width=Math.round(W*K);cv.height=Math.round(H*K);cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.scale(K,K);tx=[];pages.push({cv,cx,tx});y=M};page();
  const font=(sz,b)=>{cx.font=`${b?700:400} ${sz}px ${PDF_F}`};
  const wrap=(t,w,sz,b)=>{font(sz,b);const out=[];for(const ln of String(t??'').replace(/\r/g,'').replace(/\t/g,'  ').split('\n')){let s='';for(let tk of ln.match(/[!-~]+| |[^]/gu)||[]){if(cx.measureText(s+tk).width<=w){s+=tk;continue}if(s.trim()&&!(/^[，。、；：！？）」』%]/.test(tk))){out.push(s);s=''}if(cx.measureText(tk).width>w){for(const ch of tk){if(cx.measureText(s+ch).width>w){out.push(s);s=''}s+=ch}}else s+=tk===' '&&!s?'':tk}out.push(s)}return out};
  const put=(s,x,by,sz,b,col)=>{if(!s)return;font(sz,b);cx.fillStyle=col||'#222';cx.fillText(s,x,by);tx.push([s,x,by,sz,b])};
  const box=(x,by,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,by,w,h)},room=h=>{if(y+h>H-M-14)page()};
  const D={W,M,cw:W-2*M,put,box,room,get y(){return y},gap:n=>{y+=n},
    text(t,o={}){const sz=o.sz||10.5,lh=o.lh||sz*1.6,x=M+(o.in||0);for(const l of wrap(t,D.cw-(o.in||0),sz,o.b)){room(lh);put(l,x,y+sz*1.15,sz,o.b,o.c);y+=lh}},
    head(t){room(46);y+=10;box(M,y+1,3.5,14,'#EC6C00');put(t,M+10,y+12.5,12.5,true,'#8A4000');y+=22},
    bullets(L){if(!L.length)return D.text('—',{c:'#888'});for(const t of L){const ls=wrap(t,D.cw-14,10.5);room(17);put('•',M+2,y+12,10.5,true,'#EC6C00');for(const l of ls){room(17);put(l,M+14,y+12,10.5);y+=17}}},
    row(lab,sub,j,t){const L=wrap(lab,120,10,true).map(s=>[s,10,true,'#333']).concat(sub?wrap(sub,120,8).map(s=>[s,8,false,'#777']):[]),x2=M+(j?200:140);let R=wrap(t||'電訪沒有提到',W-M-x2-6,10),first=true;
      while(first||R.length){const need=first?Math.max(L.reduce((a,l)=>a+l[1]*1.5,0),Math.min(R.length,3)*15.5):15.5;if(y+need+10>H-M-14)page();const n=Math.max(1,Math.floor((H-M-24-y)/15.5)),now=R.splice(0,n),h=Math.max(now.length*15.5,first?L.reduce((a,l)=>a+l[1]*1.5,0):0)+10;
        box(M,y,132,h,'#FBF6F0');if(first){let ly=y+5;L.forEach(([s,sz,b,c])=>{put(s,M+6,ly+sz*1.1,sz,b,c);ly+=sz*1.5});if(j)put(j[0],M+142,y+16,10,true,j[1])}
        now.forEach((s,i)=>put(s,x2,y+16+i*15.5,10,false,t?'#222':'#999'));y+=h;box(M,y-.6,D.cw,.6,'#E5DDD2');first=false}},
    async blob(){pages.forEach((p,i)=>{cx=p.cx;tx=p.tx;put(foot,M,H-20,8,false,'#888');put(`${i+1}／${pages.length}`,W-M-24,H-20,8,false,'#888')});return pdfBuild(pages.map(p=>p),W,H)}};return D}
async function pdfBuild(pages,W,H){const enc=new TextEncoder(),parts=[],off=[];let len=0;const add=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length},obj=(n,d,stream)=>{off[n]=len;add(`${n} 0 obj\n${d}\n`);if(stream){add('stream\n');add(stream);add('\nendstream\n')}add('endobj\n')};
  /* 文字層：每 255 個字一組空白字形的 Type3 字型，附 Unicode 對照 */
  const ix=new Map(),mx=document.createElement('canvas').getContext('2d'),w1=(ch,b)=>{mx.font=`${b?700:400} 100px ${PDF_F}`;return Math.round(mx.measureText(ch).width*10)};
  for(const p of pages)for(const [s,,,,b] of p.tx)for(const ch of s)if(!ix.has(ch))ix.set(ch,[ix.size,w1(ch,b)]);
  const chars=[...ix],nf=Math.max(1,Math.ceil(chars.length/255)),hx=(n,l)=>n.toString(16).padStart(l,'0').toUpperCase(),F0=4,P0=F0+nf*2,n=P0+pages.length*3;
  add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>P0+i*3+' 0 R').join(' ')}]>>`);
  {const g=enc.encode('1000 0 d0');obj(3,`<</Length ${g.length}>>`,g)}
  for(let f=0;f<nf;f++){const L=chars.slice(f*255,f*255+255),u=ch=>[...Array(ch.length)].map((_,i)=>hx(ch.charCodeAt(i),4)).join('');let bf='';for(let i=0;i<L.length;i+=100){const q=L.slice(i,i+100);bf+=`${q.length} beginbfchar\n${q.map(([ch],j)=>`<${hx(i+j+1,2)}> <${u(ch)}>`).join('\n')}\nendbfchar\n`}
    const cm=enc.encode(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /U def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n${bf}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`);
    obj(F0+f*2,`<</Type/Font/Subtype/Type3/FontBBox[0 -200 1000 900]/FontMatrix[.001 0 0 .001 0 0]/CharProcs<</g 3 0 R>>/Resources<<>>/Encoding<</Type/Encoding/Differences[1 ${L.map(()=>'/g').join('')}]>>/FirstChar 1/LastChar ${L.length}/Widths[${L.map(x=>x[1][1]).join(' ')}]/ToUnicode ${F0+f*2+1} 0 R>>`);obj(F0+f*2+1,`<</Length ${cm.length}>>`,cm)}
  const fonts=[...Array(nf)].map((_,f)=>`/F${f} ${F0+f*2} 0 R`).join('');
  for(let i=0;i<pages.length;i++){const p=pages[i],o=P0+i*3,jb=await new Promise(r=>p.cv.toBlob(r,'image/jpeg',.9)),img=new Uint8Array(await jb.arrayBuffer()),iw=p.cv.width,ih=p.cv.height,pw=p.w||W,ph=p.h||H;p.cv.width=0;
    let t='BT 3 Tr\n';for(const [s,x,by,sz] of p.tx){t+=`1 0 0 1 ${x.toFixed(2)} ${(ph-by).toFixed(2)} Tm\n`;let cf=-1,run='';const fl=()=>{if(run)t+=`/F${cf} ${sz} Tf <${run}> Tj\n`;run=''};for(const ch of s){const k=ix.get(ch)[0],f=Math.floor(k/255);if(f!==cf){fl();cf=f}run+=hx(k%255+1,2)}fl()}t+='ET\n';
    const cs=enc.encode(`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q\n${p.tx.length?t:''}`);
    obj(o,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${o+2} 0 R>>/Font<<${fonts}>>>>/Contents ${o+1} 0 R>>`);obj(o+1,`<</Length ${cs.length}>>`,cs);obj(o+2,`<</Type/XObject/Subtype/Image/Width ${iw}/Height ${ih}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>`,img)}
  const xr=len;add(`xref\n0 ${n}\n0000000000 65535 f \n${[...Array(n-1)].map((_,i)=>String(off[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'})}
const pdfHead=(d,k,c)=>{d.put(k,d.M,d.y+10,9.5,true,'#EC6C00');d.gap(18);d.put(c.name,d.M,d.y+20,21,true,'#111');d.gap(32);const l=locOf(c);d.text(`電話　${c.phone||'未填'}　　居住地區　${locTxt(l)||'未填'}`,{sz:10.5});d.gap(4);d.box(d.M,d.y,d.cw,2.5,'#EC6C00');d.gap(10)};
/* 完整圖卡＝制式化圖卡＋推薦點、疑慮點、備註 */
async function pdfCard(c){const k=kcOf(c),d=pdfDoc(`特力屋管家招募｜${c.name}｜${fmtD(Date.now())}`),J={yes:'#2E7D32',ask:'#9A6400',no:'#C4000F',none:'#C4000F'};
  pdfHead(d,'特力屋管家｜完整圖卡',c);d.head('篩選標準');KC_CRIT.forEach(([x,t,s])=>d.row(t,s,[KC_M[k.m[x]][0],J[k.m[x]]],k.v[x]));d.head('地區、薪資與到職');KC_INFO.forEach(([x,t])=>d.row(t,'',null,k.v[x]));
  d.head('推薦點');d.bullets(k.pros);d.head('疑慮點');d.bullets(k.cons);d.head('備註');d.text(k.memo||'—',{c:k.memo?'#222':'#888'});return d.blob()}
async function imgPdf(blob){const im=await createImageBitmap(blob),W=595,H=842,s=Math.min(W/im.width,H/im.height),r=Math.min(1,2000/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*r);cv.height=Math.round(im.height*r);const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);return pdfBuild([{cv,tx:[],w:Math.round(im.width*s),h:Math.round(im.height*s)}],W,H)}
/* 104 列印版：章節標題加粗；標籤和內容被拆成兩行時接回同一行 */
const RZ_H=/^(工作經歷|教育背景|個人資料|求職條件|語文能力|技能專長|自傳|專案成就|附件|證照|推薦人|履歷使用規範)$/,RZ_L=/^(最高學歷|希望職稱|總年資|最近工作|居住地|E-mail|聯絡電話|聯絡方式|產業類別|職務類別|公司規模|管理責任|工作內容|最高|次高|其他|就業狀態|英文姓名|基本資料|持有駕照|自備車輛|工作性質|希望職類|希望產業|希望地點|希望待遇|可上班日|上班時段|專長)$/;
const rzRows=t=>{const L=String(t||'').split('\n').map(l=>l.trim()).filter(Boolean),out=[];for(let i=0;i<L.length;i++){const l=L[i],n=L[i+1];if(RZ_H.test(l))out.push(['h',l]);else if(RZ_L.test(l)&&n&&!RZ_H.test(n)&&!RZ_L.test(n)){out.push(['l',l+'　'+n]);i++}else out.push(['l',l])}return out};
const rzHtml=c=>c.resumePrint?rzRows(c.resumeText).map(([k,l])=>k==='h'?`<b style="display:block;margin:12px 0 4px;color:#8A4000">${esc(l)}</b>`:`<div>${esc(l)}</div>`).join(''):esc(c.resumeText);
/* 履歷：有存檔案就給檔案（照片轉成 PDF），沒有就當場用 104 帶入的內容產生 */
async function pdfResText(c){const d=pdfDoc(`特力屋管家招募｜${c.name}｜依 104 帶入的履歷內容排版`);pdfHead(d,'履歷',c);if(c.resume)d.text('104 履歷連結　'+c.resume,{sz:8.5,c:'#777'});d.gap(6);if(c.resumePrint)rzRows(c.resumeText).forEach(([k,l])=>k==='h'?d.head(l):d.text(l));else d.text(c.resumeText.replace(/\n{3,}/g,'\n\n'));return d.blob()}
async function pdfResume(c){if(resHas(c)){const b=await resBlob(c);return /\.pdf$/i.test(c.resumeFile.path)?new Blob([b],{type:'application/pdf'}):imgPdf(b)}
  return c.resumeText?pdfResText(c):null}
async function pdfDl(id,kinds){const c=byId(id);if(!c)return;const out=[];for(const k of kinds){try{const b=await(k==='res'?pdfResume(c):pdfCard(c));if(!b){out.push('沒有履歷原檔也沒有文字，履歷 PDF 沒有產生');continue}if(out.ok)await new Promise(r=>setTimeout(r,700));dlBlob(pdfFile(c,k==='res'?'履歷':'完整圖卡'),b);out.ok=1}catch(e){out.push((k==='res'?'履歷':'圖卡')+' PDF 失敗：'+(e.message||e))}}
  toast(out.length?out.join('；'):kinds.length>1?'已產生履歷與完整圖卡兩份 PDF':'已下載')}
