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
/* 全台鄉鎮市區 368 個；市轄區省略「區」字 */
const DISTS={臺北市:'中正 大同 中山 松山 大安 萬華 信義 士林 北投 內湖 南港 文山',新北市:'板橋 三重 中和 永和 新莊 新店 樹林 鶯歌 三峽 淡水 汐止 瑞芳 土城 蘆洲 五股 泰山 林口 深坑 石碇 坪林 三芝 石門 八里 平溪 雙溪 貢寮 金山 萬里 烏來',基隆市:'仁愛 信義 中正 中山 安樂 暖暖 七堵',桃園市:'桃園 中壢 平鎮 八德 楊梅 蘆竹 大溪 龍潭 龜山 大園 觀音 新屋 復興',新竹市:'東 北 香山',新竹縣:'竹北市 竹東鎮 新埔鎮 關西鎮 湖口鄉 新豐鄉 芎林鄉 橫山鄉 北埔鄉 寶山鄉 峨眉鄉 尖石鄉 五峰鄉',苗栗縣:'苗栗市 頭份市 苑裡鎮 通霄鎮 竹南鎮 後龍鎮 卓蘭鎮 大湖鄉 公館鄉 銅鑼鄉 南庄鄉 頭屋鄉 三義鄉 西湖鄉 造橋鄉 三灣鄉 獅潭鄉 泰安鄉',臺中市:'中 東 南 西 北 北屯 西屯 南屯 太平 大里 霧峰 烏日 豐原 后里 石岡 東勢 和平 新社 潭子 大雅 神岡 大肚 沙鹿 龍井 梧棲 清水 大甲 外埔 大安',彰化縣:'彰化市 員林市 鹿港鎮 和美鎮 北斗鎮 溪湖鎮 田中鎮 二林鎮 線西鄉 伸港鄉 福興鄉 秀水鄉 花壇鄉 芬園鄉 大村鄉 埔鹽鄉 埔心鄉 永靖鄉 社頭鄉 二水鄉 田尾鄉 埤頭鄉 芳苑鄉 大城鄉 竹塘鄉 溪州鄉',南投縣:'南投市 埔里鎮 草屯鎮 竹山鎮 集集鎮 名間鄉 鹿谷鄉 中寮鄉 魚池鄉 國姓鄉 水里鄉 信義鄉 仁愛鄉',雲林縣:'斗六市 斗南鎮 虎尾鎮 西螺鎮 土庫鎮 北港鎮 古坑鄉 大埤鄉 莿桐鄉 林內鄉 二崙鄉 崙背鄉 麥寮鄉 東勢鄉 褒忠鄉 臺西鄉 元長鄉 四湖鄉 口湖鄉 水林鄉',嘉義市:'東 西',嘉義縣:'太保市 朴子市 布袋鎮 大林鎮 民雄鄉 溪口鄉 新港鄉 六腳鄉 東石鄉 義竹鄉 鹿草鄉 水上鄉 中埔鄉 竹崎鄉 梅山鄉 番路鄉 大埔鄉 阿里山鄉',臺南市:'中西 東 南 北 安平 安南 永康 歸仁 新化 左鎮 玉井 楠西 南化 仁德 關廟 龍崎 官田 麻豆 佳里 西港 七股 將軍 學甲 北門 新營 後壁 白河 東山 六甲 下營 柳營 鹽水 善化 大內 山上 新市 安定',高雄市:'楠梓 左營 鼓山 三民 鹽埕 前金 新興 苓雅 前鎮 旗津 小港 鳳山 林園 大寮 大樹 大社 仁武 鳥松 岡山 橋頭 燕巢 田寮 阿蓮 路竹 湖內 茄萣 永安 彌陀 梓官 旗山 美濃 六龜 甲仙 杉林 內門 茂林 桃源 那瑪夏',屏東縣:'屏東市 潮州鎮 東港鎮 恆春鎮 萬丹鄉 長治鄉 麟洛鄉 九如鄉 里港鄉 鹽埔鄉 高樹鄉 萬巒鄉 內埔鄉 竹田鄉 新埤鄉 枋寮鄉 新園鄉 崁頂鄉 林邊鄉 南州鄉 佳冬鄉 琉球鄉 車城鄉 滿州鄉 枋山鄉 三地門鄉 霧臺鄉 瑪家鄉 泰武鄉 來義鄉 春日鄉 獅子鄉 牡丹鄉',宜蘭縣:'宜蘭市 羅東鎮 蘇澳鎮 頭城鎮 礁溪鄉 壯圍鄉 員山鄉 冬山鄉 五結鄉 三星鄉 大同鄉 南澳鄉',花蓮縣:'花蓮市 鳳林鎮 玉里鎮 新城鄉 吉安鄉 壽豐鄉 光復鄉 豐濱鄉 瑞穗鄉 富里鄉 秀林鄉 萬榮鄉 卓溪鄉',臺東縣:'臺東市 成功鎮 關山鎮 卑南鄉 大武鄉 太麻里鄉 東河鄉 長濱鄉 鹿野鄉 池上鄉 綠島鄉 延平鄉 海端鄉 達仁鄉 金峰鄉 蘭嶼鄉',澎湖縣:'馬公市 湖西鄉 白沙鄉 西嶼鄉 望安鄉 七美鄉',金門縣:'金城鎮 金湖鎮 金沙鎮 金寧鄉 烈嶼鄉 烏坵鄉',連江縣:'南竿鄉 北竿鄉 莒光鄉 東引鄉'};
const distOf=k=>(DISTS[k]||'').split(' ').filter(Boolean).map(x=>/市$/.test(k)?x+'區':x);
/* 居住地區：c.county＋c.dist，由人選定，電訪時一定要問到。門市是面談時才決定，存在 interview.store */
const cntyIn=s=>{const t=tw2(s);return COUNTIES.map(n=>{const a=tw2(n),i=t.indexOf(a),j=/^(新竹|嘉義)/.test(a)?-1:t.indexOf(a.slice(0,2));return [n,i>=0?i:j]}).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]).map(x=>x[0])};
const cntyOk=s=>{for(const p of String(s||'').split(/[，,。；;\n｜]|但是?/)){if(/不行|不可|無法|不能|不方便|沒辦法|太遠|不考慮|除了/.test(p))continue;const k=cntyIn(p)[0];if(k)return k}return ''};
/* 電訪時對方明講的縣市／行政區／門市（先講的優先，跳過說不行的）；只用來預先帶入通過視窗，主管可以換。先看想去哪裡；都沒講才用回答裡住的地方，再沒有就用電訪選的居住地區 */
const NO_LOC=/不行|不可|無法|不能|不方便|沒辦法|太遠|不考慮|除了|不想|不要/,LIVE=/住/;
const PRE2=COUNTIES.map(n=>tw2(n).slice(0,2));
function locSaid(s,only='',live=false){for(const p of tw2(s).split(/[，,。；;\n｜]|但是?/)){if(NO_LOC.test(p)||LIVE.test(p)!==live)continue;
    const c0=cntyIn(p)[0]||'',ci=c0?p.indexOf(tw2(c0).slice(0,2)):-1,L=ST_ALL.filter(x=>!only||x.county===only),hit=[];
    L.forEach(x=>{const n=tw2(x.name),b=n.slice(0,-1),d=tw2(x.dist).slice(0,-1);let i=p.indexOf(n);if(i<0&&b.length>2)i=p.indexOf(b);if(i>=0)return hit.push([i,x.county,x.name]);
      if(d.length<2||d==='中正'||PRE2.includes(d))return;i=p.indexOf(d);if(i>=0)hit.push([i,x.county,L.filter(y=>tw2(y.dist)===tw2(x.dist)&&y.county===x.county).length===1?x.name:''])});
    hit.sort((a,b)=>a[0]-b[0]||b[2].length-a[2].length);
    const h=hit.find(x=>!c0||x[1]===c0||x[0]<ci);if(h)return {county:h[1],store:h[2]};if(c0&&(!only||c0===only))return {county:c0,store:''}}
  return {county:'',store:''}}
function phoneLoc(c){const s=c.interview?.store||c.store||'',l={county:stOf(s)?.county||c.interview?.county||'',store:s};if(s)return {...l,src:''};
  const T=[kcOf(c).v.area,pcAns(c,'q11'),(recOf(c)?.items||[]).filter(x=>/地區|交通/.test(x.k||'')).map(x=>x.t||'').join('。')].filter(t=>t&&!/沒有提到/.test(t));
  for(const live of [false,true])for(const t of T){const g=locSaid(t,l.county,live);if(g.county)return {county:l.county||g.county,store:g.store,src:t}}
  if(!l.county&&c.county&&!tw2(T.join()).includes(tw2(c.county).slice(0,2))){const g=locSaid(tw2(c.county)+(c.dist||''));return {county:c.county,store:g.county===c.county?g.store:'',src:T[0]||''}}
  return {...l,src:T[0]||''}}
/* 居住地區：人選過的優先；沒選過就用履歷寫的（auto＝1）。人清除過（liveHand）就不再自動帶 */
const locOf=c=>{const g=c.county||c.liveHand?null:liveAuto(c);return g?{...g,sure:true,auto:1}:{county:c.county||'',dist:c.dist||'',sure:!!c.county}};
/* 把一段地址讀成縣市＋鄉鎮市區。讀不出來、或同時寫了兩個縣市就回 null，不猜 */
function liveParse(v){let s=tw2(v).replace(/[\s　]/g,'').replace(/^(?:中華民國|台灣)?(?:\d{3,6})?/,'').replace(/台北縣/g,'新北市').replace(/(桃園|台中|台南|高雄)縣/g,'$1市');if(!s)return null;
  const A=[...COUNTIES,'連江縣'],hit=x=>A.find(n=>x.startsWith(tw2(n)))||A.find(n=>!/^(新竹|嘉義)/.test(n)&&x.startsWith(tw2(n).slice(0,2))),dOf=(k,x)=>distOf(k).find(d=>x.startsWith(tw2(d)))||distOf(k).find(d=>d.length>2&&x.startsWith(tw2(d).slice(0,-1)));
  const P=s.split(/[、,，;；/／或｜|]/).filter(Boolean),K=[...new Set(P.map(hit).filter(Boolean))];if(K.length>1)return null;
  const k=hit(s);if(k){const own=!s.startsWith(tw2(k))&&distOf(k).find(d=>d.length>2&&s.startsWith(tw2(d)));if(own)return {county:k,dist:own};const r=s.startsWith(tw2(k))?s.slice(3):s.slice(2).replace(/^[市縣](?!區)/,''),D=[...new Set(P.map((p,i)=>dOf(k,i?p.replace(tw2(k),''):r)).filter(Boolean))];return {county:k,dist:D.length===1?D[0]:''}}
  const M=A.flatMap(n=>distOf(n).filter(d=>d.length>1&&s.startsWith(tw2(d))).map(d=>[n,d]));return M.length===1?{county:M[0][0],dist:M[0][1]}:null}
/* 履歷裡明寫「居住地」的那一欄；希望工作地、學校、公司、戶籍、通訊地址都不算 */
const LIVE_L=/^(?:居住地區|居住地址|居住地點|居住縣市|居住城市|居住地|現居地址|現居地|現居)(?:[\s　：:｜|]+(.*)|$)/;
function liveText(t){const L=String(t||'').split('\n').map(x=>x.trim()).filter(Boolean);for(let i=0;i<L.length;i++){const m=L[i].match(LIVE_L);if(m){const g=liveParse(m[1]||L[i+1]||'');if(g)return g}}return null}
/* 依序：履歷的居住地欄 → AI 讀完整份履歷找到的（自傳裡寫的也算）→ 104 列表卡片寫的 */
const liveMemo=new WeakMap();
function liveAuto(c){const a=c.ai?.rc?.live,key=[c.resumeText?.length,a?.county,a?.dist,c.region,(c.resumeText||'').slice(0,400)].join('|'),m=liveMemo.get(c);if(m&&m.key===key)return m.g;
  const L=[liveText(c.resumeText),a&&liveParse((a.county||'')+(a.dist||'')),live104(c)].filter(Boolean),g=L[0]?{county:L[0].county,dist:L[0].dist||L.find(x=>x.county===L[0].county&&x.dist)?.dist||''}:null;liveMemo.set(c,{key,g});return g}
/* 面談或上班的門市：招募人數、門市候選數用這個，不用居住地區 */
const workOf=c=>{const s=c.interview?.store||c.store||'';return {store:s,county:stOf(s)?.county||c.interview?.county||c.county||''}};
const locTxt=l=>[tw2(l.county),l.dist].filter(Boolean).join('｜');
const LOC_I='<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 1a5 5 0 0 0-5 5c0 3.6 5 9 5 9s5-5.4 5-9a5 5 0 0 0-5-5Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" fill="currentColor"/></svg>';
const locTag=(c,blank=true)=>{const t=locTxt(locOf(c));return t?`<span class="pill loc" title="居住地區${locOf(c).auto?'（依履歷帶入）':''}">${LOC_I}${esc(t)}</span>`:blank?`<span class="pill loc gs">${LOC_I}居住地區未填</span>`:''};
/* 還沒確認的地區直接給下拉選單；確認過的顯示標籤，點進人選可再改 */
const locPick=c=>{if(locOf(c).sure||!(isHR()||isMgr())||ro(c))return locTag(c);
  return `<select class="lpk" data-lpk="${c.id}" aria-label="選${esc(c.name)}的居住地區"><option value="">居住地區未填，請選</option>${COUNTIES.map(k=>`<option value="${k}">${tw2(k)}</option>`).join('')}</select>`};
/* 縣市 → 門市 兩層下拉。o.id／o.name：門市欄的 id／name；o.cid：直接存到這位候選人 */
const cntyOpts=(sel,blank='縣市')=>`<option value="">${blank}</option>`+COUNTIES.concat('其他').map(n=>`<option value="${n}" ${n===sel?'selected':''}>${tw2(n)}</option>`).join('');
function storeOpts(county,sel,blank){const s=ST_ALIAS[sel]||sel,L=ST_ALL.filter(x=>x.county===county),op=x=>`<option value="${x.name}" ${x.name===s?'selected':''}>${x.name}${x.dist&&!x.name.includes(x.dist.slice(0,-1))?'（'+x.dist+'）':''}</option>`,g=t=>{const G=L.filter(x=>x.type===t);return G.length?`<optgroup label="${t}">${G.map(op).join('')}</optgroup>`:''};
  const extra=s&&!L.some(x=>x.name===s)&&s!=='其他'?`<option selected>${esc(s)}</option>`:'';
  return `<option value="">${blank||(county?'門市（未定）':'先選縣市')}</option>${extra}${g('母店')}${g('社區店')}${county==='其他'||s==='其他'?`<option ${s==='其他'?'selected':''}>其他</option>`:''}`}
function geoSel(county,store,o={}){const id=o.id||'f-geo'+(o.cid||''),k=stOf(store)?.county||county||(store==='其他'?'其他':'');
  return `<span class="geo"><select data-geo="${id}" ${o.cname?`name="${o.cname}"`:''} aria-label="縣市">${cntyOpts(k)}</select><select id="${id}" ${o.name?`name="${o.name}"`:''} ${o.iv?`data-ivst="${o.iv}"`:''} data-gst aria-label="門市">${storeOpts(k,store)}</select></span>`}
/* 居住地區 縣市 → 鄉鎮市區；和門市共用同一組欄位結構，用 .live 區分 */
const distOpts=(k,sel)=>`<option value="">${k?'鄉鎮市區':'先選縣市'}</option>${distOf(k).map(x=>`<option ${x===sel?'selected':''}>${x}</option>`).join('')}`;
function liveSel(l,o={}){const id=o.id||'f-geo';return `<span class="geo live"><select data-geo="${id}" ${o.cname?`name="${o.cname}"`:''} ${o.cid?`data-gcid="${o.cid}"`:''} aria-label="居住縣市"><option value="">縣市</option>${COUNTIES.concat('連江縣').map(n=>`<option value="${n}" ${n===l.county?'selected':''}>${tw2(n)}</option>`).join('')}</select><select id="${id}" ${o.name?`name="${o.name}"`:''} ${o.cid?`data-gcid="${o.cid}"`:''} data-gst aria-label="鄉鎮市區">${distOpts(l.county,l.dist)}</select></span>`}
/* 104 履歷卡寫的居住地 */
const live104=c=>c.region?liveParse(c.region):null;
/* 電訪狀態只在這裡判斷：選單、電訪頁卡片、候選人頁共用。能登記的都是對方同意過的時間，沒有「暫定」（舊資料的 confirmed、電訪暫定 留著不看） */
const callSt=a=>!a?['未預約','']:a.done?['已撥打','gr']:a.conn?['已接通','gr']:a.at<=Date.now()?['時間已到','r']:['待撥打','a'];
const stTxt=c=>c.status==='電訪暫定'?'已約電訪':!ASK_ON&&c.status==='主管補問'?'待主管審核':c.status||'';
const liveNote=(c,must)=>{const l=locOf(c),g=!l.sure&&liveAuto(c);return `<span class="row" style="gap:6px">${l.sure?l.dist?`<span class="small mute">${l.auto?'依履歷帶入':'已填'}</span>`:'<span class="small mute">請補上鄉鎮市區</span>':`<span class="pill r">${must?'必填，還沒填':'還沒填'}</span>`}${g&&!ro(c)?`<button type="button" class="s" data-a="liveuse" data-id="${c.id}">用履歷寫的：${esc(locTxt(g))}</button>`:''}</span>`};
function setLoc(c,county,dist){const b=locTxt(locOf(c)),was=locOf(c).sure;c.county=county||'';c.dist=county?dist||'':'';if(county)delete c.liveHand;else c.liveHand=1;const a=locTxt(locOf(c));if(a!==b||!was)log(c,'居住地區：'+(a||'清除'))}
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.lpk){const c=byId(t.dataset.lpk);if(c&&t.value){setLoc(c,t.value,'');save();render();toast(c.name+'：'+locTxt(locOf(c)))}return}
  if(t.dataset.geo!==undefined){const s=document.getElementById(t.dataset.geo);if(s)s.innerHTML=t.closest('.live')?distOpts(t.value,''):storeOpts(t.value,'')}
  if(t.dataset.ivst){const c=byId(t.dataset.ivst);if(c&&c.stage==='interview'){c.interview={...c.interview,at:c.interview?.at||0,store:t.value};save()}return}
  if(t.dataset.gcid){const c=byId(t.dataset.gcid),w=t.closest('.geo'),k=w.querySelector('[data-geo]').value,s=w.querySelector('[data-gst]').value;if(c){setLoc(c,k,s);save();render()}return}
  if(t.id==='f-kst'){view.ks=t.value;save();render()}
  if(t.id==='f-lc'){view.lc=t.value;view.ls='';save();render();return}
  if(t.id==='f-ls'){view.ls=t.value;save();render()}});
/* 依地區篩選（候選人列表、待審核、已完成電訪共用） */
const locHit=c=>{if(/店$/.test(view.ls||''))view.ls='';/* 舊的門市篩選 */if(!view.lc&&!view.ls)return true;const l=locOf(c);return view.lc==='none'?!l.county:(!view.lc||l.county===view.lc)&&(!view.ls||l.dist===view.ls)};
function locFilter(L){const n={},m={};L.forEach(c=>{const l=locOf(c);n[l.county||'none']=(n[l.county||'none']||0)+1;if(l.dist&&l.county===view.lc)m[l.dist]=(m[l.dist]||0)+1});const ks=COUNTIES.filter(k=>n[k]||k===view.lc),ss=Object.keys(m);if(view.ls&&!ss.includes(view.ls))ss.push(view.ls);
  const op=(v,l,x='')=>`<option value="${v}" ${(view.lc||'')===v?'selected':''} ${x}>${l}</option>`;
  return `<select id="f-lc" aria-label="依居住縣市篩選">${op('','全部居住地')}${n.none||view.lc==='none'?op('none',`居住地區未填（${n.none||0}）`):''}${COUNTIES.map(k=>op(k,`${tw2(k)}（${n[k]||0}）`,ks.includes(k)?'':'data-zero')).join('')}</select>${view.lc&&view.lc!=='none'&&ss.length?`<select id="f-ls" aria-label="依鄉鎮市區篩選"><option value="">全部鄉鎮市區</option>${ss.map(s=>`<option value="${esc(s)}" ${view.ls===s?'selected':''}>${esc(s)}（${m[s]||0}）</option>`).join('')}</select>`:''}`}
const locBar=(all,shown)=>all.length?`<div class="row lfb">${locFilter(all)}${view.lc||view.ls?`<span class="small mute">顯示 ${shown}／${all.length} 人</span><button class="s" data-a="locclr">清除篩選</button>`:''}</div>`:'';
