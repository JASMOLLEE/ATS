/* ====== Supabase 連線設定：部署前把網址與 anon key 填在這裡（anon key 可公開，資料由登入與資料表權限保護） ====== */
const SUPABASE_URL='https://cvgsdmljfytzywkogxxi.supabase.co';
const SUPABASE_ANON_KEY='sb_publishable_GSB6d1t23ZY_ijBbN09Qbw_-ASj5uKc';
/* ======================================================================================================== */
const CKEY='tlw-ats-sb', UKEY='tlw-ats-me', SKEY='tlw-ats-shift', VKEY='tlw-ats-view';
const H=3600e3, D=24*H;
const STAGES=[['invite','邀約'],['phone','電訪'],['interview','面試'],['offer','錄取'],['onboard','報到'],['later','後續聯絡'],['reject','歷史人選']];
const SL=Object.fromEntries(STAGES);
const FLOW=STAGES.slice(0,5).map(s=>s[0]);
{const m=location.hash.match(/^#imp=(.+)$/);if(m){try{sessionStorage.setItem('tlw-imp',m[1])}catch(e){}history.replaceState(null,'',location.pathname+'#import')}}
let USERS=[],loginList=[];
/* 停用的帳號：登入名單與下拉不出現，舊紀錄仍看得到是誰做的 */
let OFFU=[];
const setUsers=L=>{USERS=L.filter(u=>u.active).map(u=>({...u,shift:u.base}));OFFU=L.filter(u=>!u.active)};
const UN=id=>{const u=USERS.find(u=>u.id===id);if(u)return u.name;const o=OFFU.find(u=>u.id===id);return o?o.name+'（已停用）':id?'（已停用）':'待認領'};
const STORE='特力屋管家招募', JOB='特力屋管家';
const SHIFTS=[['早班',9,13],['午班',13,17],['晚班',17,22]];
const WK='一二三四五六日';
const wdOf=t=>(new Date(t).getDay()+6)%7;
const phoneHR=()=>USERS.filter(u=>u.role==='hr'&&u.base==='phone');
const dkey=t=>toLocalDate(t);
const slotIdx=t=>{const d=new Date(t),m=(d.getHours()-9)*60+d.getMinutes();return m<0||m>=780?-1:Math.floor(m/30)};
const slotTxt=q=>{const m=540+q*30;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const dutyList=(t,st)=>{const si=slotIdx(t);if(si<0)return [];const k=dkey(t),s=st||S;return (s.duty||[]).filter(x=>x.d===k&&x.s===si&&!x.g).map(x=>x.u)};
const pickDuty=(t,st)=>{const L=dutyList(t,st);if(!L.length)return null;const s=st||S,k=dkey(t);const load=u=>(s.cands||[]).filter(c=>c.callAppt&&!c.callAppt.done&&c.callAppt.hr===u&&dkey(c.callAppt.at)===k).length;return L.slice().sort((a,b)=>load(a)-load(b))[0]};
const weekMon=()=>{const t=dayStart(Date.now());return t-wdOf(t)*D+weekOff*7*D};
/* 下拉選項：與「特力屋管家招募工作台」Excel 一致 */
const TAS=['1 門市服務','2 業務','3 居家產業','4 重返職場','5 修繕愛好者','6 應屆生','其他'];
const VIAS=['104 訊息邀約','直接致電','其他'];
const DECL_CAT=['薪資','地點通勤','工作內容','業績壓力','輪班工時','職涯規劃','其他'];
const HR_DECL=['薪資條件考量','職涯規劃不符','接受其他工作機會','工作內容不符期待','通勤距離或工作地點考量','個人或家庭因素','決定續留原公司','其他'];
const OFFER_R=['經驗相符','可配合排班','通勤便利','服務態度佳','其他'];
const REJ_R=['訊息婉拒','候選人婉拒','電訪後不推薦','主管未通過','面試未通過','錄取後婉拒','未報到','無法聯繫','其他'];
const DOCS=['身分證正反面影本','薪轉存摺封面','體檢報告','最高學歷證明','勞健保轉入資料','員工基本資料表'];
const REC=['推薦','待確認','不推薦'];
const recCls=r=>r==='推薦'?'gr':r==='不推薦'?'r':'a';
const DEF_STATUSES=['待聯繫','未接待回撥','已約電訪','電訪完成','考慮中','待主管審核','主管補問','待排面試','已排面試','待報到','已到職','已結案'];
const DEF_BANK=[{"id": "q1", "key": "職缺介紹後回饋", "q": "【一分鐘介紹】想跟您介紹的是「特力屋管家」這個職位。\n\n特力屋近年從修繕賣場轉型為居家服務平台，積極拓展社區門市與到府服務，也在今年 10/30 正式上市。\n\n「特力屋管家」就是這次轉型的核心角色，目前團隊已經超過 200 人，未來幾年還要擴大到 1,000 人。現在加入，是參與團隊成長的好機會。\n\n這份工作屬於顧問型業務，主要是了解客戶需求、到府丈量、推薦商品，再安排專業工班施工。\n\n新人培訓也很完整：前三個月有教育訓練和資深同事陪跑；前六個月保障月薪 4 萬，也會分派門市預約單，幫助新人更快上手，獨立作業後就另外有業績獎金。\n\n想先了解一下，這樣的顧問型業務，會是您有興趣進一步了解的方向嗎？", "hint": "介紹完問：「聽完有沒有什麼問題？」有問題先查「常見問題」。沒問題就自然帶到轉職考量。"}, {"id": "q2", "key": "工作經驗", "q": "可以簡單跟我介紹一下您目前／上一份工作的主要內容嗎？\n\n1.1 過去工作上，有沒有遇過剛開始要學的新東西比較多、需要花點時間適應的經驗？\n1.2 當時遇到什麼挑戰、是怎麼克服的？", "hint": "先看履歷，已寫清楚的不必重複問。\n對方回答完第一題，再追問第二題。\n了解對方對學習複雜知識的態度、適應速度，以及遇到困難時主動解決問題的能力"}, {"id": "q3", "key": "銷售經驗", "q": "【有業務經驗】\n2.1 過去主要銷售什麼產品或服務？\n2.2 客戶通常是哪些類型？是公司提供，還是需要自己開發？\n2.3 公司設定的業績目標大約多少？過去達成狀況如何？\n\n【沒有業務經驗】\n3.1 過去有沒有需要直接面對客戶、了解需求，或介紹商品／服務的經驗？可以分享一個實際例子嗎？\n3.2 這份工作會有個人業績目標，您對需要達成業績的工作，接受度與想法是什麼？", "hint": "了解是否有服務熱忱、業績企圖心。"}, {"id": "q22", "key": "工作型態經驗", "q": "過去的工作有沒有跑過外勤、到府服務、業績制或輪班？各做了多久？", "hint": ""}, {"id": "q20", "key": "服務熱忱", "q": "有沒有主動幫客人解決問題，或處理客訴的經驗？可以說一個實際的例子嗎？", "hint": "要有具體例子，不要只記「很熱心」"}, {"id": "q4", "key": "轉職原因", "q": "這次會想換工作的主要原因是什麼？", "hint": ""}, {"id": "q5", "key": "下一份工作期待", "q": "2.1 對下一份工作有什麼期待？目前比較重視哪些條件？\n2.2 「特力屋管家」這個機會，吸引你的地方是什麼？", "hint": "對方回答完第一題，再追問第二題。\n\n回答籠統時追問：\n• 求職方向：是否也是鎖定「業務職」？對哪部分工作內容較有興趣？\n• 條件期望：對「薪資」與「工時／輪班」的期望為何？\n• 核心底線：下一份工作「一定要有」的條件是什麼？"}, {"id": "q10", "key": "學習商品知識", "q": "想請問您平時有 DIY 的習慣嗎？像是自己修繕、組裝家具、居家設計等？", "hint": "對居家修繕或 DIY 有興趣者，學習商品知識通常較快且留任率高，可列為重點加分項。", "opts": ["可", "不可", "待確認"]}, {"id": "q8", "key": "業績目標", "q": "管家每個月都有業績目標，也需要主動開發客戶。\n3.1 這樣的業務職吸引你的地方是什麼？\n3.2 哪個部分對你來說比較有挑戰？", "hint": "對方回答完第一題，再追問第二題。\n重點觀察：是否有業績企圖心。\n前面如果回答過，不需重複詢問。\n若完全排斥陌生開發、認為客源應全由公司提供者，不建議推薦。", "opts": ["可", "不可", "待確認"]}, {"id": "q6", "key": "外勤到府", "q": "2.1 這份工作會需要經常外出、直接到客戶家裡服務，這是 OK 的嗎？", "hint": "若擔心久站、體力不能負荷、無法長時間在外移動，不建議推薦。", "opts": ["可", "不可", "待確認"]}, {"id": "q21", "key": "體力負荷", "q": "這份工作會需要搬樣品、長時間移動或久站，您覺得可以負荷嗎？", "hint": "只記對方自己說的，不要從年齡、性別或健康狀況推論"}, {"id": "q9", "key": "平假日輪班", "q": "需要配合平日晚上及假日輪班，這部分是可以配合的嗎？", "hint": "", "opts": ["可", "不可", "待確認"]}, {"id": "q7", "key": "交通工具", "q": "2.2 目前有自備汽車或機車嗎？\n2.3 如果沒有自備車輛，未來如有外出需求時，您會怎麼安排交通？", "hint": "沒有自備車輛時，追問未來外出需求怎麼安排交通。", "opts": ["汽車", "機車", "汽機車", "大眾運輸", "待確認"]}, {"id": "q11", "key": "偏好工作區域", "q": "請問您目前住在哪個縣市、哪一區？\n平常通勤比較方便的區域有哪些？目前工作地點有台北市、新北市和基隆的門市，哪些是您可以接受的？有沒有哪個區域無法配合？", "hint": "可以和不行的區域都記"}, {"id": "q12", "key": "目前／上一份薪資", "q": "目前／上一份工作的薪資大概是多少？", "hint": ""}, {"id": "q13", "key": "期望薪資", "q": "下一份工作的薪資期待大概是多少？底薪有沒有希望的範圍？", "hint": "期望底薪超過 4 萬：問是否願意開放討論"}, {"id": "q18", "key": "工作條件備註", "q": "外勤、業績、輪班、交通等有條件或疑慮時寫在這裡。", "hint": ""}, {"id": "q14", "key": "最快到職", "q": "如果後續雙方都合適，最快什麼時候可以到職？", "hint": ""}, {"id": "q15", "key": "其他面試進度", "q": "目前還有其他面試在進行嗎？是否有其他公司的錄取通知，需要在時間內回覆呢？", "hint": ""}, {"id": "q16", "key": "候選人提問", "q": "關於這個職位還有沒有其他想了解的地方呢？\n如果有些細節需要主管進一步說明，您會願意先安排面談了解看看，還是希望先確認清楚再決定是否繼續流程呢？", "hint": "常見問題 沒有的不要猜，記下來確認後回覆"}, {"id": "q17", "key": "應徵意願", "q": "整體來說，您會有興趣進一步應徵這個職位嗎？", "hint": "", "opts": ["有", "考慮中", "沒有"]}, {"id": "q19", "key": "溝通能力", "q": "（電話中邊聽邊觀察）回答是否清楚、有邏輯；能否抓重點；表達是否順暢；態度是否良好。", "hint": ""}]
const DEF_TPL=[{"id": "t1", "name": "1 邀約", "when": "在 104 找到合適人選", "who": "訊息班", "text": "[求職者名字] 您好，\n\n我們是特力屋招募團隊，看到您在 104 上的工作經歷，與目前招募的「特力屋管家」職缺相當符合，想邀請您進一步了解。\n\n特力屋正從大型居家修繕賣場，轉型為一站式居家服務平台，並已於 10/30 正式上市。「特力屋管家」是推動這項轉型的重要角色。\n\n這是一份顧問型業務職位，公司提供客源，門市也會考量您的居住地安排。新人前 6 個月保障月薪 4 萬元，並有完整培訓及 Mentor 支持。\n\n更多資訊歡迎參考：https://www.youtube.com/watch?v=0pCzhf8a3Us\n\n想邀請您安排一通約 15 分鐘的電話，簡單介紹職務內容，也了解您過去的工作經驗及對下一份工作的考量。\n\n請問這幾天哪個時段方便通話呢？期待您的回覆，謝謝！\n\n特力屋招募團隊", "after": "下班填寄發總封數。首次回覆即婉拒，直接填「訊息婉拒清單」；其餘人選在「候選人紀錄」更新。"}, {"id": "t2", "name": "2 確認電訪時間", "when": "候選人答應電訪", "who": "訊息班", "text": "[候選人姓名] 您好，\n\n謝謝您的回覆，與您確認電話訪談時間如下：\n\n日期：[日期]（[星期]）\n時間：[時間]\n通話時間：約 15 分鐘\n\n屆時我們將致電向您介紹特力屋管家職務內容，也進一步了解您的工作經歷及求職考量。\n\n再請您留意來電，謝謝！", "after": "填約成電訪日和約定電訪時間，依流程存放履歷。"}, {"id": "t3", "name": "3 電訪後感謝", "when": "電訪結束", "who": "電話班", "text": "謝謝您今天撥空與我們通話。\n\n我們會將您的資料提供主管參考，後續如有進一步安排，門市將於 2 個工作天內與您聯繫，還請留意來電。\n\n祝您一切順心！", "after": "訪完後，到「1 候選人紀錄」將電訪狀態選為「已完成電訪」，確認「約定電訪時間」並記錄訪談結果。改期或直接致電時，填本次通話的日期和時間。"}, {"id": "t4", "name": "4 未接通", "when": "打電話沒接", "who": "電話班", "text": "您好，剛才有致電給您，不過暫時沒有聯繫上。\n\n想請問您近期哪個時段方便接聽電話呢？再麻煩您回覆方便的時間，我們會再與您聯繫，謝謝！", "after": "填負責人、下次跟進日與事項，交訊息班重約。"}, {"id": "t5", "name": "5 詢問婉拒原因", "when": "候選人表示沒有意願", "who": "訊息班", "text": "謝謝您的回覆！\n\n方便了解這次沒有考慮這個職位，主要是哪些方面的考量呢？例如工作內容、薪資條件、工作地點，或是目前有其他職涯規劃？\n\n如果您願意分享，您的回饋對我們來說會是很寶貴的參考。祝您接下來一切順利！", "after": "訊息婉拒在「訊息婉拒清單」填 TA、首次回覆日與婉拒原因。"}, {"id": "t6", "name": "6 婉拒後回覆", "when": "候選人說了婉拒原因", "who": "訊息班", "text": "謝謝您撥空回覆，了解您的考量，祝您工作順心，也希望未來有機會再與您交流！", "after": "將原因記到候選人紀錄。"}, {"id": "t7", "name": "7 電訪後婉拒", "when": "", "who": "訊息班", "text": "[求職者名字]  您好，\n感謝您日前撥冗與我們進行電話訪談，讓我們有機會更進一步認識您的經歷與想法。\n經團隊綜合評估後，目前暫無合適的職位能與您進一步合作。\n我們已將您的資料納入公司人才庫，未來若有更契合您專長與期望的職缺，將會主動與您聯繫。\n再次感謝您先前的撥冗時間與交流，敬祝您求職順利、一切順心！", "after": "若人選詢問原因：\n\n[求職者名字] 您好：\n謝謝您的來信詢問。本次徵才名額有限，團隊是針對所有應徵者的「整體經歷與職務需求的契合度」進行綜合評估。\n非常感謝您的時間與重視，敬祝您求職順利、一切順心！"}, {"id": "t8", "name": "其他", "when": "婉拒原因：沒有交通工具", "who": "訊息班", "text": "謝謝您的回覆。如果您目前沒有自備交通工具，但對這份工作有興趣，仍歡迎先安排電話訪談。通勤方式可於面試時再與主管進一步討論，謝謝！", "after": ""}];

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const fmt=t=>{if(!t)return '—';const d=new Date(t);return `${p2(d.getMonth()+1)}/${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`};
const fmtD=t=>{if(!t)return '—';const d=new Date(t);return `${d.getFullYear()}/${p2(d.getMonth()+1)}/${p2(d.getDate())}`};
const dayStart=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const at=(dayOff,h,m=0)=>{const d=new Date(dayStart(Date.now())+dayOff*D);d.setHours(h,m,0,0);return +d};
const toLocalInput=t=>{const d=new Date(t);return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`};
/* 面談只填日期時存當天 00:00：只顯示日期，當天過完才算面談完 */
const dayOnly=t=>t===dayStart(t);
const fmtIv=t=>t&&dayOnly(t)?fmt(t).slice(0,5):fmt(t);
const toLocalDate=t=>{const d=new Date(t);return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
const parseDate=s=>{const [y,m,d]=s.split('-').map(Number);return +new Date(y,m-1,d)};
const uid=p=>p+(crypto.randomUUID?crypto.randomUUID().replace(/-/g,'').slice(0,16):Date.now().toString(36)+Math.random().toString(36).slice(2,10));
const opts=(L,sel,blank)=>(blank!==undefined?`<option value="">${esc(blank)}</option>`:'')+L.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('');

function mk(o){const now=Date.now();return Object.assign({source:'104 主動邀約',jobType:'全職',stage:'invite',status:'待聯繫',owner:null,phone:'',email:'',ta:'',bg:'',county:'',store:'',resume:'',pre:'',card:'',id104:'',via:'104 訊息邀約',contactAt:now,firstReply:null,note:'',stay90:'',createdAt:now,
  callback:null,callAppt:null,handoff:null,call:{rec:'',answers:{}},summary:null,review:null,interview:null,offer:null,onboard:null,reject:null,prevStage:null,reached:['invite'],timeline:[]},o)}
/* 資料庫裡還是舊版 q11（沒有問住哪裡）時，顯示新版；主管自己改過的不動 */
const Q11_OLD='平常通勤比較方便的區域有哪些？目前工作地點有台北市、新北市和基隆的門市，哪些是您可以接受的？有沒有哪個區域無法配合？',qFix=b=>b.id==='q11'&&b.q===Q11_OLD?{...b,q:DEF_BANK.find(x=>x.id==='q11').q}:b;
/* 補問功能：2026-12-29 使用者要求先隱藏。要恢復把 ASK_ON 改回 true 就好，資料都保留。
   隱藏時，原本「補問中」的人當成「待審核」顯示，主管可以直接通過或不通過；不改資料 */
const ASK_ON=false;
const rvSt=r=>!ASK_ON&&r?.state==='followup'?'pending':r?.state;
/* 婉拒訊息用詞（2026-12-29 使用者指定）：祝福語寫「工作順心」、不寫學業；不寫「坦誠告知」，改「感謝您的說明」。AI 或舊範本寫了也在帶入時改掉 */
const wishWork=s=>String(s||'').replace(/工作順[心利][、，及與和]學業(?:順利|進步|有成)/g,'工作順心').replace(/學業(?:順利|進步|有成)(?:[、，及與和](?:工作|一切|事事)順[心利遂])?/g,'工作順心')
  .replace(/(?:感謝|謝謝)您的?坦(?:誠|白)(?:告知|相告|分享|回覆|說明)/g,'感謝您的說明').replace(/坦(?:誠|白)(?:告知|相告)/g,'說明');
