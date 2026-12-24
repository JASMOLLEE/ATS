/* ---------- 門市與地區標籤 ---------- */
/* 全台門市：店名、縣市以門市編制表為準；行政區查自特力屋官網門市頁（2026-12-24）。編制表沒有、官網有的補在最後 */
const ST_DIST={內湖店:'內湖區',士林店:'士林區',大安安和店:'大安區',南港興華店:'南港區',大同重慶北店:'大同區',新莊店:'新莊區',三重集美店:'三重區',永和得和店:'永和區',中和店:'中和區',新店店:'新店區',土城店:'土城區',三峽店:'樹林區',汐止新台店:'汐止區',蘆洲集賢店:'蘆洲區',蘆洲長安店:'蘆洲區',林口中山店:'林口區',新莊幸福店:'新莊區',板橋北門店:'板橋區',板橋合宜店:'板橋區',樹林樹新店:'樹林區',淡水中山北店:'淡水區',基隆義一店:'中正區',
  南崁店:'蘆竹區',八德店:'八德區',平鎮店:'平鎮區',龍潭北龍店:'龍潭區',桃園大業店:'桃園區',新竹店:'東區',林森店:'東區',湖口和愛店:'湖口鄉',竹北文興店:'竹北市',頭份中央店:'頭份市',苗栗中正店:'苗栗市',豐原店:'豐原區',西屯店:'西屯區',北屯店:'北屯區',大里國光店:'大里區',台中復興店:'南區',大墩店:'南屯區',梧棲中華店:'梧棲區',大雅學府店:'大雅區',草屯虎山店:'草屯鎮',埔里信義店:'埔里鎮',彰化店:'和美鎮',員林店:'員林市',斗六店:'斗六市',虎尾公安店:'虎尾鎮',
  嘉義店:'東區',朴子四維店:'朴子市',佳里佳東店:'佳里區',新營金華店:'新營區',永康復國店:'永康區',台南店:'北區',仁德店:'仁德區',岡山大仁店:'岡山區',楠梓大學店:'楠梓區',苓雅三多店:'苓雅區',三民澄清店:'三民區',鳳山店:'鳳山區',左營店:'左營區',大順店:'苓雅區',屏東店:'屏東市',東港光復店:'東港鎮',宜蘭宜興店:'宜蘭市',羅東店:'羅東鎮',花蓮店:'花蓮市',台東店:'臺東市',澎湖馬公店:'馬公市',金門太湖店:'金湖鎮'};
const ST_ALL=DEF_STOREHC.rows.map(r=>({name:r.name,type:r.type,county:r.county,dist:ST_DIST[r.name]||''})).concat([{name:'大雅學府店',type:'社區店',county:'臺中市',dist:'大雅區'}]);
const ST_ALIAS={大同重慶店:'大同重慶北店'};
const stOf=n=>ST_ALL.find(s=>s.name===(ST_ALIAS[n]||n));
const STORES=ST_ALL.map(s=>s.name).concat('其他');
const COUNTIES=['臺北市','新北市','基隆市','桃園市','新竹市','新竹縣','苗栗縣','臺中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','臺南市','高雄市','屏東縣','宜蘭縣','花蓮縣','臺東縣','澎湖縣','金門縣'];
const tw2=n=>String(n||'').replace(/臺/g,'台');
/* 地區標籤：sure＝人工選定；否則由應徵門市、電訪回答的可接受區域、居住地依序推測，畫面會標「推測」 */
const cntyIn=s=>{const t=tw2(s);return COUNTIES.map(n=>{const a=tw2(n),i=t.indexOf(a),j=/^(新竹|嘉義)/.test(a)?-1:t.indexOf(a.slice(0,2));return [n,i>=0?i:j]}).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]).map(x=>x[0])};
const cntyOk=s=>{for(const p of String(s||'').split(/[，,。；;\n｜]|但是?/)){if(/不行|不可|無法|不能|不方便|沒辦法|太遠|不考慮|除了/.test(p))continue;const k=cntyIn(p)[0];if(k)return k}return ''};
function locOf(c){const s=c.store||'',k=c.county||stOf(s)?.county||'';if(k||s)return {county:k,store:s,sure:true};
  const iv=c.interview?.store;if(iv&&iv!=='其他')return {county:stOf(iv)?.county||'',store:iv,sure:true};
  const ap=c.appStore;if(ap&&stOf(ap))return {county:stOf(ap).county,store:ap,sure:false,why:'應徵門市'};
  const q=cntyOk(c.call?.answers?.q11?.text);if(q)return {county:q,store:'',sure:false,why:'電訪回答'};
  const r=twCounty(c.region)||cntyIn(c.region)[0]||'';return {county:r,store:'',sure:false,why:r?'居住地':''}}
const locTxt=l=>[tw2(l.county),l.store].filter(Boolean).join('｜');
const LOC_I='<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 1a5 5 0 0 0-5 5c0 3.6 5 9 5 9s5-5.4 5-9a5 5 0 0 0-5-5Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" fill="currentColor"/></svg>';
const locTag=(c,blank=true)=>{const l=locOf(c),t=locTxt(l);return t?`<span class="pill loc ${l.sure?'':'gs'}" title="${l.sure?'已確認的工作地區':'依'+l.why+'推測，尚未確認'}">${LOC_I}${esc(t)}${l.sure?'':'（推測）'}</span>`:blank?`<span class="pill loc gs">${LOC_I}地區未定</span>`:''};
/* 縣市 → 門市 兩層下拉。o.id／o.name：門市欄的 id／name；o.cid：直接存到這位候選人 */
const cntyOpts=(sel,blank='縣市')=>`<option value="">${blank}</option>`+COUNTIES.concat('其他').map(n=>`<option value="${n}" ${n===sel?'selected':''}>${tw2(n)}</option>`).join('');
function storeOpts(county,sel,blank){const s=ST_ALIAS[sel]||sel,L=ST_ALL.filter(x=>x.county===county),op=x=>`<option value="${x.name}" ${x.name===s?'selected':''}>${x.name}${x.dist&&!x.name.includes(x.dist.slice(0,-1))?'（'+x.dist+'）':''}</option>`,g=t=>{const G=L.filter(x=>x.type===t);return G.length?`<optgroup label="${t}">${G.map(op).join('')}</optgroup>`:''};
  const extra=s&&!L.some(x=>x.name===s)&&s!=='其他'?`<option selected>${esc(s)}</option>`:'';
  return `<option value="">${blank||(county?'門市（未定）':'先選縣市')}</option>${extra}${g('母店')}${g('社區店')}${county==='其他'||s==='其他'?`<option ${s==='其他'?'selected':''}>其他</option>`:''}`}
function geoSel(county,store,o={}){const id=o.id||'f-geo'+(o.cid||''),k=stOf(store)?.county||county||(store==='其他'?'其他':'');
  return `<span class="geo"><select data-geo="${id}" ${o.cname?`name="${o.cname}"`:''} ${o.cid?`data-gcid="${o.cid}"`:''} aria-label="縣市">${cntyOpts(k)}</select><select id="${id}" ${o.name?`name="${o.name}"`:''} ${o.cid?`data-gcid="${o.cid}"`:''} data-gst aria-label="門市">${storeOpts(k,store)}</select></span>`}
function setLoc(c,county,store){const b=locTxt(locOf(c)),was=locOf(c).sure;c.county=county==='其他'?'':county;c.store=store||'';const a=locTxt(locOf(c));if(a!==b||!was)log(c,'工作地區：'+(a||'清除'))}
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.geo!==undefined){const s=document.getElementById(t.dataset.geo);if(s)s.innerHTML=storeOpts(t.value,'')}
  if(t.dataset.gcid){const c=byId(t.dataset.gcid),w=t.closest('.geo'),k=w.querySelector('[data-geo]').value,s=w.querySelector('[data-gst]').value;if(c){setLoc(c,k,s);save();render()}return}
  if(t.id==='f-kst'){view.ks=t.value;save();render()}
  if(t.id==='f-lc'){view.lc=t.value;view.ls='';save();render()}
  if(t.id==='f-ls'){view.ls=t.value;save();render()}});
/* 依地區篩選（候選人列表、待審核、已完成電訪共用） */
const locHit=c=>{if(!view.lc&&!view.ls)return true;const l=locOf(c);return view.lc==='none'?!l.county&&!l.store:(!view.lc||l.county===view.lc)&&(!view.ls||l.store===view.ls)};
function locFilter(L){const n={},m={};L.forEach(c=>{const l=locOf(c);n[l.county||'none']=(n[l.county||'none']||0)+1;if(l.store&&l.county===view.lc)m[l.store]=(m[l.store]||0)+1});const ks=COUNTIES.filter(k=>n[k]||k===view.lc),ss=Object.keys(m);if(view.ls&&!ss.includes(view.ls))ss.push(view.ls);
  return `<select id="f-lc" aria-label="依縣市篩選"><option value="">全部縣市</option>${ks.map(k=>`<option value="${k}" ${view.lc===k?'selected':''}>${tw2(k)}（${n[k]||0}）</option>`).join('')}${n.none||view.lc==='none'?`<option value="none" ${view.lc==='none'?'selected':''}>地區未定（${n.none||0}）</option>`:''}</select>${view.lc&&view.lc!=='none'&&ss.length?`<select id="f-ls" aria-label="依門市篩選"><option value="">全部門市</option>${ss.map(s=>`<option value="${esc(s)}" ${view.ls===s?'selected':''}>${esc(s)}（${m[s]||0}）</option>`).join('')}</select>`:''}`}
const locBar=(all,shown)=>all.length?`<div class="row lfb">${locFilter(all)}${view.lc||view.ls?`<span class="small mute">顯示 ${shown}／${all.length} 人</span><button class="s" data-a="locclr">清除篩選</button>`:''}</div>`:'';
