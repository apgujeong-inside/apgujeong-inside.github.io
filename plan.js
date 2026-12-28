/* ───── 메뉴 묶음, 평형별 한 장, 내 예산, 매수 조건 ───── */
const BASE=location.pathname.replace(/[^/]*$/,''),SHELL=()=>(location.pathname.match(/\/([a-z]+\d*-\d+)\.html$/)||[])[1]||''; // 평형 페이지(sh12-35.html)로 들어오면 그 평형을 연다
const SUBS={sise:[['sise','시세·매물'],['deal','매매검색'],['vol','거래량'],['i','가격 흐름'],['deal-zone','구역별 인사이트'],['deal-info','인포그래픽']],z:[['z','재건축 현황'],['c','구역별 조건 비교']],cond:[['cond','살 때 확인할 것'],['check','조합원 자격'],['tax','세금 계산']]};
const GRP=k=>isPlan(k)||k=='sise'||k=='i'||k=='vol'||k.startsWith('deal')?'sise':Z.includes(k)||k=='c'?'z':k=='check'||k=='tax'?'cond':k;
const TITLE={b:'압구정 재건축 시세와 매매약정',sise:'시세·매물',deal:'매매검색','deal-zone':'구역별 인사이트','deal-info':'거래 인포그래픽',i:'가격 흐름',vol:'거래량',budget:'내 예산으로 찾기',z:'재건축 현황',c:'구역별 조건 비교',cond:'살 때 확인할 것',check:'조합원 자격',tax:'세금 계산'};
function subNav(k){const g=GRP(k),s=SUBS[g];document.title=(isPlan(k)?planOf(k).t+' 시세':Z.includes(k)?k+'구역 재건축 현황':TITLE[k]||'')+' | 압구정 인사이드';if(!s)return;const on=Z.includes(k)?'z':isPlan(k)?'sise':k;
 $('#m').insertAdjacentHTML('afterbegin',`<div class="subn n${s.length}" role="group" aria-label="${tabs.find(t=>t[0]==g)[1]} 안의 화면">${s.map(([q,t])=>`<button type="button" data-go="${q}" class="${q==on?'on':''}"${q==on?' aria-current="page"':''}>${t}</button>`).join('')}</div>`);}
/* 평형마다 짧은 주소 : 신현대12차 35평 = sh12-35 */
const CXC=[['미성','ms'],['신현대','sh'],['현대','hd'],['한양','hy']],slug=(nm,py)=>(nm=='현대65동'?'hd65':nm=='대림빌라트'?'dlv':nm=='현대빌라트'?'hdv':(m=>m?(CXC.find(c=>c[0]==m[1])||['','x'])[1]+m[2]:'x')(nm.match(/^(신현대|현대|미성|한양)(\d+)차$/)))+'-'+py;
function planOf(k){const m=String(k).match(/^(dlv|hdv|(?:ms|sh|hd|hy)\d+)-(\d+)$/);if(!m||typeof D=='undefined'||!D)return null;const c=m[1],nm=c=='dlv'?'대림빌라트':c=='hdv'?'현대빌라트':c=='hd65'?'현대65동':CXC.find(x=>x[1]==c.slice(0,2))[0]+c.slice(2)+'차',py=+m[2],o=AK().find(o=>o.nm==nm&&o.py==py),d=o?null:FIND().find(o=>o.nm==nm&&o.py==py);return o||d?{nm,py,z:(o||d).z,o,t:nm+' '+py+'평'}:null}
const isPlan=k=>!!planOf(k);
function openPlan(nm,py){const k=slug(nm,py);isPlan(k)?go(k):0}
/* 분담금까지 더한 금액 : 조합 자료가 있는 2~5구역만 */
const uSize=u=>parseFloat(((u.sub||'').match(/(\d+)\s*평/)||(u.short||'').match(/(\d+)\s*평/)||[])[1]);
const unitsOf=c=>c.units.map((u,i)=>({i,u,s:uSize(u)})).filter(x=>x.s&&!/PH|펜|특화/.test((x.u.short||'')+(x.u.sub||'')));
function planBase(o){const c=D.calc['z'+o.z];if(!c)return null;const i=prevIdx(c,o);if(i<0)return null;const U=unitsOf(c),n=[...U].sort((a,b)=>Math.abs(a.s-o.py)-Math.abs(b.s-o.py)||a.s-b.s)[0];return{c,val:c.prev[i].val/1e5,U,n}}
function costOf(P,b,u){const r=b.val*b.c.bp/100,d=u.price/1e5-r,acq=P*.035,fee=P*.0077,a2=d>0?d*.0296:0;return{P,acq,fee,r,d,a2,sale:u.price/1e5,total:P+acq+fee+d+a2}}
/* 진행 단계 한 줄 */
const sdS=t=>String(t||'').replace(/\s*접수/,'').replace(/20(\d\d)/g,'$1').replace(/^(\d\d\.\d\d)\.\d\d$/,'$1').replace(/[()]/g,'');
const stepCell=(o,i)=>{const t=sdS((o.dates||[])[i]),dy=/^\d/.test(t),c=i<o.now?'d':i==o.now?'n':'';return`<i class="${c}" title="${D.stages.steps[i]}${t?' '+t:''}"><span>${c=='n'?(dy?t:'진행 중'):dy?t.replace(/ (목표|예정)/,''):''}</span></i>`};
const LGS='<p class="lgs"><span><i class="d"></i>마친 단계</span><span><i class="n"></i>지금 진행 중</span><span><i></i>앞으로 할 단계</span></p>';
/* ───── 평형별 한 장 ───── */
function planPage(k){const p=planOf(k),{nm,py,z,o}=p,all=D.deals.filter(d=>d[1]==nm&&d[3]==py),ok=all.filter(d=>d[8]!=2&&d[6]),re=ok.filter(d=>!reReport(d)).sort((a,b)=>a[2].localeCompare(b[2])),l=o?o.last:re[re.length-1],Y=YP().filter(q=>q[1]==nm&&q[3]==py),st=D.stages.zones[z],sib=[...new Set([...AK().filter(q=>q.nm==nm).map(q=>q.py),py])].sort((a,b)=>a-b),land=o?o.land:l&&l[9],ar=l&&l[11],
 K=(t,v,s,c='')=>`<div class="${c}"><small>${t}</small><b>${v}</b><span>${s||''}</span></div>`,b=o||{z,nm,py},B=planBase(b),price=o?o.ask:Y[0]?Y[0][6]:l?l[6]:0;
 $('#m').innerHTML=`<div class="pgh plh"><h1>${p.t}</h1><p>${z}구역${land?` · 대지지분 ${landT(land)}평`:''}${ar?` · 전용 ${f(ar)}㎡`:''}</p><button type="button" class="shr" id="shr">이 화면 보내기</button></div>
 ${sib.length>1?`<div class="plsz" role="group" aria-label="${nm}의 다른 평형">${sib.map(q=>`<button type="button" data-go="${slug(nm,q)}" class="${q==py?'on':''}"${q==py?' aria-current="page"':''}>${q}평</button>`).join('')}</div>`:''}
 <section class="pl1"><div class="ti"><h2>지금 가격</h2><span>${D.asks?askDay()+' 매물 조사':''}</span></div><div class="sig">${K('매매약정',Y[0]?f2(Y[0][6])+'억':'아직 없음',Y[0]?`${md(Y[0][2])} 약정${Y[0][5]?' · '+Y[0][5]+'층':''}${Y.length>1?` 외 ${Y.length-1}건`:''}`:'등록된 약정 기준','hd')}${K('집주인 최저매물호가',o&&o.own!=null?f2(o.own)+'억':'매물 없음',o&&o.own!=null?'집주인 확인 매물':'','hd')}${K('일반 최저매물호가',o&&o.gen!=null?f2(o.gen)+'억':'매물 없음',o&&o.gen!=null?'중개사 매물':'')}${K('최근 실거래신고',l?f2(l[6])+'억':'-',l?`${sd8(l[2])} 계약${l[5]?' · '+l[5]+'층':''}`:'')}${K('매물 지분평당가',o&&o.jp?f2(o.jp)+'억':'-','대지지분 1평 값')}</div>
 ${o&&o.g!=null?`<p class="sis">${o.src} 최저매물호가는 최근 실거래신고보다 <b class="${cls(o.g)}">${f2(Math.abs(o.ask-o.e))}억 (${pc(o.g)})</b> ${o.g<0?'낮습니다':o.g>0?'높습니다':'차이가 없습니다'}.</p>`:''}<p class="note">${Y.length?`<b>${PNOTE}</b> `:''}${o?askSrc():''}</p></section>
 <section><div class="ti"><h2>가격 흐름</h2><span>실거래신고 ${f(ok.length)}건${Y.length?` · 매매약정 ${Y.length}건`:''}</span></div><div id="ch"></div><div id="zl"></div><div class="btns"><button type="button" data-dq="z=${z}&c=${nm}&p=${py}&m=0">거래 기록 모두 보기</button></div></section>
 <section id="plc"><div class="ti"><h2>총 투자금액</h2><span>${B?'조합 자료로 계산한 추정입니다':'분담금은 아직 계산할 수 없습니다'}</span></div><div class="plc"><div class="fields2"><label>매매가 (억)<input id="pp" type="number" inputmode="decimal" step="0.1" min="0" value="${price}"></label>${B?`<label>분양받을 평형<select id="pu">${B.U.map(x=>`<option value="${x.i}"${x.i==B.n.i?' selected':''}>${x.s}평형 · 분양가 ${f2(x.u.price/1e5)}억</option>`).join('')}</select></label>`:''}<p class="note">${o?`매매가는 ${o.src} 최저매물호가로 넣어 두었습니다. `:''}${B?`추정 비례율 ${B.c.bp}%, 추정 종전자산 ${f2(B.val)}억 기준입니다. ${z=='5'?'5구역 종전자산은 감정평가가 아닌 KB시세(2026.06)입니다. ':''}`:D.calc['z'+z]?'이 평형은 조합 자료에 종전자산이 없어 분담금을 뺐습니다. ':`${z}구역은 조합이 발표한 분담금 자료가 아직 없습니다. `}취득세 3.5%(1주택 기준), 중개보수 0.7%+부가세입니다. 이주비 이자, 재초환, 보유세, 양도세는 뺐습니다.</p></div><div id="po" aria-live="polite"></div></div><div class="btns"><button type="button" data-calc="${z}|${nm}|${py}">이주비 이자와 재초환까지 계산하기</button></div></section>
 <section><div class="ti"><h2>${z}구역 재건축 일정</h2><span>${D.stages.asof} 기준</span></div><div class="sg"><div class="sgr h"><b></b>${D.stages.steps.map(t=>`<span>${t}</span>`).join('')}</div><div class="sgr"><b><button type="button" class="lk" data-go="${z}">${z}구역</button><small>${hx(zst(z)||'')}</small></b>${D.stages.steps.map((t,i)=>stepCell(st,i)).join('')}</div></div>${LGS}<div class="kpi four">${[['다음 목표',hx((st.brief||{}).next||'미정')],['총 세대수',f(st.plan.old)],['신규 세대수',st.plan.neu?f(st.plan.neu):'미정'],['층 높이',st.plan.fl?'최고 '+st.plan.fl+'층':'미정']].map(([t,v],i)=>`<div class="${i?'':'tx'}"><small>${t}</small><b>${v}</b></div>`).join('')}</div><div class="btns"><button type="button" data-go="${z}">${z}구역 자세히 보기</button></div></section>
 <section><div class="ti"><h2>살 때 확인할 것</h2><span>계약하기 전에</span></div><ul class="ckl"><li><b>조합원 자격</b><p>${hx(st.check||'')}</p><button type="button" class="lk" data-go="check">조합원 자격 확인하기</button></li><li><b>토지거래허가</b><p>구청 허가를 받아야 계약할 수 있고, 2년 동안 직접 살아야 합니다.</p><button type="button" class="lk" data-go="cond">허가 조건 보기</button></li><li><b>세금</b><p>보유 주택 수와 거주 기간에 따라 달라집니다.</p><button type="button" class="lk" data-go="tax">세금 계산하기</button></li></ul></section>`;
 CHP='m';dealChart(all,p.t,Y,2);zList($('#zl'),all.map(dRec).filter(Boolean),'d',1,6);
 const run=()=>{const P=parseFloat($('#pp').value)||0,L=[];let T;if(B){const c=costOf(P,B,B.c.units[$('#pu').value]);T=c.total;L.push(['매매가',P],['취득세',c.acq],['중개보수',c.fee],[c.d<0?'환급금 (추정)':'분담금 (추정)',c.d,`분양가 ${f2(c.sale)} − 권리가액 ${f2(c.r)}`],['준공 때 취득세 (추정)',c.a2])}else{T=P*(1+COST);L.push(['매매가',P],['취득세',P*.035],['중개보수',P*.0077],['분담금',null])}
  $('#po').innerHTML=P?`<dl class="pol">${L.map(([t,x,s])=>`<dt>${t}${s?`<small>${s}</small>`:''}</dt><dd>${x==null?'미정':f2(x)}</dd>`).join('')}<dt class="t">${B?'총 투자금액 (추정)':'살 때 드는 금액'}</dt><dd class="t">${f2(T)}억</dd></dl>`:'<p class="note">매매가를 넣어 주세요.</p>'};
 $('#pp').oninput=run;if(B)$('#pu').onchange=run;run();
 // 보낼 주소 : 평형 페이지 파일이 올라가 있으면 그 짧은 주소를, 아니면 # 주소를 쓴다
 let u=location.origin+BASE+'#'+k;fetch(BASE+k+'.html',{method:'HEAD'}).then(r=>{if(r.ok)u=location.origin+BASE+k+'.html'}).catch(()=>{});
 $('#shr').onclick=e=>{const t=p.t+' 시세 | 압구정 인사이드';if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:t,url:u}).catch(()=>{});else copyText(u,e.currentTarget)};}
/* ───── 내 예산 ───── */
function budgetPage(){$('#m').innerHTML=pageHead('내 예산으로 찾기','예산으로 살 수 있는 평형과, 분담금까지 더한 금액을 봅니다')+(budgetHTML()||'<p class="note">최저매물호가 자료가 없습니다.</p>');budget()}
const budgetStrip=()=>!D.asks?'':`<section id="bst"><div class="ti"><h2>내 예산으로 찾기</h2><span>예산을 누르면 살 수 있는 평형이 나옵니다</span></div><div class="bst">${[40,50,60,70,80,100].map(v=>`<button type="button" data-bg="${v}">${v}억</button>`).join('')}</div></section>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bg]');if(b){BG.b=+b.dataset.bg;go('budget')}});
/* ───── 매수 조건 ───── */
function condPage(){const C=(t,s,li,b)=>`<div class="cdc"><h3>${t}</h3><p class="s">${s}</p><ul>${li.map(x=>`<li>${x}</li>`).join('')}</ul>${b||''}</div>`,B=(k,t)=>`<button type="button" data-go="${k}">${t}</button>`;
 $('#m').innerHTML=pageHead('살 때 확인할 것','토지거래허가, 조합원 자격, 재당첨 제한, 세금')+`<section class="za1"><div class="cd4">
 ${C('토지거래허가','압구정 아파트지구는 2027년 4월 26일까지 허가구역입니다.',['계약 전에 강남구청 허가를 받아야 합니다.','허가를 받으면 2년 동안 직접 살아야 하고, 그동안 팔거나 세를 놓을 수 없습니다.','세입자가 있는 집은 2026년 5월 12일부터 계속 무주택인 매수자에 한해 입주를 미룰 수 있습니다. 신청은 2027년 12월 31일까지이고, 입주한 뒤 2년 거주는 같습니다.'])}
 ${C('조합원 자격','조합이 설립된 구역은 매도인이 예외 요건에 맞아야 합니다.',['가장 흔한 예외는 1세대 1주택으로 10년 이상 소유하고 5년 이상 거주한 매도인입니다.','요건에 맞지 않는 집을 사면 새 아파트를 받지 못하고 현금청산 대상이 됩니다.','소유와 거주 기간은 등기부와 주민등록초본으로 확인합니다.'],B('check','조합원 자격 확인하기'))}
 ${C('5년 재당첨 제한','최근 5년 안에 다른 재건축, 재개발 분양을 받았는지 봅니다.',['투기과열지구 정비사업에서 분양 대상자로 선정된 날부터 5년 동안 분양신청을 할 수 없습니다.','본인뿐 아니라 같은 세대원의 이력도 함께 봅니다.','재건축, 재개발 아파트의 일반분양 당첨도 포함됩니다.'],B('check','재당첨 제한 확인하기'))}
 ${C('세금과 비용','살 때, 갖고 있을 때, 팔 때 세금이 모두 다릅니다.',['살 때는 취득세 3.5%(1주택 기준)와 중개보수가 듭니다.','준공 때 분담금에 대한 취득세가 한 번 더 나옵니다.','재초환은 분담금과 따로 내는 부담금입니다.'],B('tax','세금 계산하기'))}
 </div></section>
 <section><div class="ti"><h2>구역마다 확인할 것</h2><span>${D.stages.asof} 기준</span></div><ul class="ckz">${Z.map(z=>`<li><b><button type="button" class="lk" data-go="${z}">${z}구역</button><small>${hx(zst(z)||'')}</small></b><p>${hx(D.stages.zones[z].check||'')}</p></li>`).join('')}</ul>
 <p class="note">토지거래허가구역 기간은 2026년 4월 1일 서울시 도시계획위원회 재지정, 세입자가 있는 집의 입주 유예는 2026년 9월 17일 국토교통부 발표 기준입니다. 조합원 자격은 도시 및 주거환경정비법 제39조, 재당첨 제한은 제72조 제6항 기준입니다. 개인 사정에 따라 결과가 달라지니 계약 전에 조합과 강남구청에 꼭 확인하세요.</p></section>`}
/* ───── 거래량 : 해석 없이 건수와 지표, 그래프만 보여 준다 ───── */
let VO={z:'all',p:'12',h:'d',g:'d'};
// 새 매매만 센다 : 해제, 해제 후 재신고, 복지시설 허가, 해지된 약정은 뺀다
const VD=()=>D._vd||(D._vd=(()=>{const ok=r=>Z.includes(String(r[0])),d=D.deals.filter(r=>ok(r)&&r[8]!=2&&r[6]&&!reReport(r)).sort((a,b)=>a[2].localeCompare(b[2]));
 // 1년 최고·최저 : 같은 단지·평형에서 그 전 12개월의 거래와 비교
 const K={};d.forEach(r=>{if(!r[3])return;const k=IN.key(r),a=K[k]=K[k]||[],c=IN.shift(r[2],-365),p=a.filter(x=>x[2]<r[2]&&x[2]>=c).map(x=>x[6]);r._hl=!p.length?null:r[6]>Math.max(...p)?1:r[6]<Math.min(...p)?-1:0;a.push(r)});
 return{d,p:D.permits.filter(r=>ok(r)&&r[4]=='ok'&&String(r[5]).includes('주거')),y:(D.pledges||[]).filter(r=>ok(r)&&!/해지|취소/.test(r[7])),c:D.deals.filter(r=>ok(r)&&r[8]==2).map(r=>[r[0],r[1],r[14]||r[2],r[3]])}})());
// 직전 매매보다 오른 거래·내린 거래 (등락 비교 기준을 바꾸면 다시 계산)
const VUD=()=>{const q=VD();if(q.b!=BASIS){q.b=BASIS;const L={};q.d.forEach(r=>{r._ud=null;if(!r[3])return;const a=L[gk(r)]=L[gk(r)]||[];let i=a.length-1;while(i>=0&&a[i][2]>=r[2])i--;if(i>=0)r._ud=Math.sign(+(r[6]-a[i][6]).toFixed(2));a.push(r)})}return q};
const vQ=m=>m.slice(0,4)+'Q'+(Math.floor((+m.slice(5,7)-1)/3)+1),vEnd=m=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),0)).toISOString().slice(0,10),
 vOpen=m=>IN.shift(vEnd(m),30)>D.asof, // 계약 후 30일 신고 기한이 아직 지나지 않은 달
 vPer=()=>{const end=D.asof.slice(0,7),o=[];if(VO.p=='all'){for(let y=2006;y<=+end.slice(0,4);y++)for(let q=1;q<5;q++){const s=y+'-'+String(q*3-2).padStart(2,'0');if(s<=end)o.push(y+'Q'+q)}return o}for(let i=+VO.p-1;i>=0;i--)o.push(IN.addM(end,-i));return o},
 vKey=t=>VO.p=='all'?vQ(t):t.slice(0,7),vMs=k=>k.includes('Q')?[0,1,2].map(i=>k.slice(0,4)+'-'+String((+k[5]-1)*3+1+i).padStart(2,'0')):[k],vOp=k=>vMs(k).some(vOpen),
 vLab=k=>k.includes('Q')?k.slice(0,4)+'년':k.slice(2).replace('-','.'),vNm=k=>k.includes('Q')?`${k.slice(0,4)}년 ${k[5]}분기`:`${k.slice(0,4)}년 ${+k.slice(5)}월`,
 vCnt=(a,ks,fn=()=>1)=>{const o={};a.forEach(r=>{const k=vKey(r[2]);o[k]=(o[k]||0)+fn(r)});return ks.map(k=>o[k]||0)},
 vIn=a=>VO.z=='all'?a:a.filter(r=>r[0]==VO.z);
/* 막대 + 선 그래프. S: 막대 [{n,c,v}], L: 선, dv: 위아래로 나눈 막대 */
function vChart(ks,{S=[],L=[],wide,H=innerWidth<700?230:270,dv,fmt=v=>f(v),tip,num,open=true}){
 const ph=innerWidth<700,W=ph?360:wide?1080:560,l=ph?40:46,r=ph?4:10,n=ks.length,w=(W-l-r)/n,x=i=>l+w*(i+.5),all=[...S,...L].flatMap(s=>s.v).filter(v=>v!=null),mx=Math.max(dv?2:4,...all),mn=dv?-Math.max(2,...S[1].v):0,
  st=(()=>{const g=(mx-mn)/5,p=10**Math.floor(Math.log10(g));return Math.max(1,[1,2,5,10].map(k=>k*p).find(k=>k>=g))})(),hi=Math.ceil(mx/st)*st,lo=Math.floor(mn/st)*st,y=v=>18+(H-50)*(1-(v-lo)/(hi-lo)),
  tk=[];for(let v=lo;v<=hi+1e-9;v+=st)tk.push(v);
 let s=tk.map(v=>`<line x1="${l}" x2="${W-r}" y1="${y(v)}" y2="${y(v)}" class="grid${dv&&!v?' z':''}"/>`+T(l-8,y(v)+4,fmt(Math.abs(v)),'end')).join('');
 const bn=dv?1:S.length,bw=Math.min(24,w*.76/bn);
 S.forEach((q,j)=>q.v.forEach((v,i)=>{if(!v)return;const X=x(i)-bw*bn/2+(dv?0:bw*j),a=dv&&j?0:v,b=dv&&j?-v:0,g=bw>6?1:0;s+=`<rect x="${(X+g/2).toFixed(1)}" y="${y(a).toFixed(1)}" width="${Math.max(1,bw-g).toFixed(1)}" height="${Math.max(1,y(b)-y(a)).toFixed(1)}" fill="${q.c}"/>`;if(num&&bw>=11)s+=T(X+bw/2,dv&&j?y(b)+13:y(a)-5,fmt(v),'middle','vn')}));
 L.forEach(q=>{let d='',pen=0;q.v.forEach((v,i)=>{if(v==null){pen=0;return}d+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pen=1});s+=`<path d="${d}" fill="none" stroke="${q.c}" stroke-width="${q.w||2.2}"${q.ds?` stroke-dasharray="${q.ds}"`:''} stroke-linejoin="round"/>`});
 const o=ks.findIndex(vOp);if(open&&o>=0)s+=`<rect x="${(l+w*o+1).toFixed(1)}" y="6" width="${(w*(n-o)-2).toFixed(1)}" height="${H-34}" class="vop"/>`;
 let ly='';const ev=Math.ceil(n/(W>900?13:W>500?7:6));ks.forEach((k,i)=>{if(k.includes('Q')){const t=k.slice(0,4);if(k[5]=='1'&&(+t%(W>900?2:W>500?4:5)==0))s+=T(x(i),H-10,vLab(k))}else if((n-1-i)%ev==0)s+=T(x(i),H-10,vLab(k))});
 s+=ks.map((k,i)=>`<rect class="hit" x="${(x(i)-w/2).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${H-28}" data-tip="${vNm(k)}${open&&vOp(k)?' (신고 진행 중)':''}\n${tip(i)}"/>`).join('');
 return`<div class="cw t"><svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg></div>`}
const vMA=(v,n,ks)=>v.map((_,i)=>i<n-1?null:avg(v.slice(i-n+1,i+1)));
function vHeat(cols,rows,lab){const mx=Math.max(1,...rows.flatMap(r=>r.v));return`<div class="sc vhm"><table><tr><th>${lab}</th>${cols.map(c=>`<th${c.op?' class="op"':''}>${c.t}</th>`).join('')}<th>합계</th>${rows[0].x!=null?'<th>1,000세대당</th>':''}</tr>${rows.map(r=>`<tr><td>${r.t}</td>${r.v.map(v=>`<td style="background:${v?`color-mix(in srgb,var(--l3) ${Math.round(12+v/mx*88)}%,var(--card))`:'none'}">${v||''}</td>`).join('')}<td>${f(r.v.reduce((a,b)=>a+b,0))}</td>${r.x!=null?`<td>${r.x.toFixed(1)}</td>`:''}</tr>`).join('')}</table></div>`}
function volPage(){
 const q=VUD(),ks=vPer(),end=D.asof.slice(0,7),A=vIn(q.d),P=vIn(q.p),Y=vIn(q.y),C=vIn(q.c),zn=VO.z=='all'?'압구정 전체':VO.z+'구역',Qr=VO.p=='all',u=Qr?'분기':'월',sg=(id,o,on)=>`<div class="seg sm" id="${id}">${o.map(([k,t])=>`<button type="button" data-k="${k}" class="${k==on?'on':''}" aria-pressed="${k==on}">${t}</button>`).join('')}</div>`;
 // 요약 표
 const cm=(a,m)=>a.filter(r=>r[2].startsWith(m)).length,rg=(a,i,j)=>{let s=0;for(let k=i;k<=j;k++)s+=cm(a,IN.addM(end,-k));return s},p0=q.p.reduce((m,r)=>r[2]<m?r[2]:m,'9').slice(0,7),y0=q.y.reduce((m,r)=>r[2]<m?r[2]:m,'9').slice(0,7),ml=k=>+IN.addM(end,-k).slice(5)+'월',has=(s,k)=>s<=IN.addM(end,-k),
  row=(t,a,s)=>{const g=(i,j)=>has(s,j)?rg(a,i,j):null,n3=g(1,3),n12=g(1,12),c=v=>`<td>${v==null?'-':f(v)}</td>`;return`<tr><td>${t}</td>${c(g(0,0))}${c(g(1,1))}${c(n3)}${c(g(4,6))}${c(n12)}${c(g(13,24))}<td>${n12==null?'-':(n12/12).toFixed(1)}</td><td>${n12?(n3/3/(n12/12)).toFixed(2)+'배':'-'}</td></tr>`};
 const sm=`<div class="sc vs"><table><tr><th>구분</th><th>${ml(0)}<small>${+D.asof.slice(8)}일까지</small></th><th>${ml(1)}</th><th>최근 3개월<small>${ml(3)}~${ml(1)}</small></th><th>직전 3개월<small>${ml(6)}~${ml(4)}</small></th><th>최근 12개월</th><th>직전 12개월</th><th>1년 월평균</th><th>거래량 배수<small>3개월 ÷ 1년</small></th></tr>${row('매매약정',Y,y0)}${row('토지거래허가',P,IN.addM(p0,1))}${row('실거래신고',A,'2006-01')}${row('매매해제',C,'2020-04')}</table></div>`;
 const d=vCnt(A,ks),p=vCnt(P,ks),yy=vCnt(Y,ks),amt=vCnt(A,ks,r=>r[6]),up=vCnt(A.filter(r=>r._ud>0),ks),dn=vCnt(A.filter(r=>r._ud<0),ks),hi=vCnt(A.filter(r=>r._hl>0),ks),lo=vCnt(A.filter(r=>r._hl<0),ks),cc=vCnt(C,ks);
 // 이동평균 : 신고 기한이 지난 달까지만 잇는다
 const pre=Qr?0:12,kb=[];for(let i=pre;i>0;i--)kb.push(IN.addM(ks[0],-i));const full=vCnt(A,[...kb,...ks]),ma=n=>vMA(full,n).slice(pre).map((v,i)=>vOp(ks[i])?null:v),m1=ma(Qr?4:3),m2=ma(12);
 // 가격지수 : 가격 흐름 화면과 같은 방법, 처음 = 100
 const M=MM(),src=(Qr?M.L.use.map(r=>({m:r[2].slice(0,7),z:r[0],a:Math.log(r[6])-M.L.T[IN.key(r)]-M.L.lo*IN.low(r)})):M.rec.map(r=>({m:r.d[2].slice(0,7),z:r.z,a:r.a}))).filter(r=>VO.z=='all'||r.z==VO.z),by={};src.forEach(r=>(by[r.m]=by[r.m]||[]).push(r.a));
 const iv=ks.map(k=>{const m=vMs(k).filter(m=>m<=end).pop(),s=[0,1,2].flatMap(j=>by[IN.addM(m,-j)]||[]);return s.length>=3?avg(s):null}),b0=iv.find(v=>v!=null),ix=iv.map(v=>v==null?null:100*Math.exp(v-b0));
 const ic=()=>{const ph=innerWidth<700,W=ph?360:1080,H=ph?180:210,l=ph?40:46,r=ph?4:10,w=(W-l-r)/ks.length,x=i=>l+w*(i+.5),v=ix.filter(a=>a!=null);if(v.length<2)return'<p class="note">가격지수를 낼 만큼 거래가 없습니다.</p>';const tk=nice(Math.min(...v),Math.max(...v)),a=tk[0],b=tk[tk.length-1]>a?tk[tk.length-1]:a+1,y=t=>16+(H-30)*(1-(t-a)/(b-a));let s=tk.map(t=>`<line x1="${l}" x2="${W-r}" y1="${y(t)}" y2="${y(t)}" class="grid"/>`+T(l-8,y(t)+4,t,'end')).join(''),pd='',pen=0;ix.forEach((t,i)=>{if(t==null){pen=0;return}pd+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(t).toFixed(1);pen=1;if(ks.length<40)s+=`<circle cx="${x(i)}" cy="${y(t)}" r="3" fill="var(--c1)"/>`});return`<div class="cw t"><svg viewBox="0 0 ${W} ${H}" role="img">${s}<path d="${pd}" fill="none" stroke="var(--c1)" stroke-width="2.4" stroke-linejoin="round"/>${ks.map((k,i)=>`<rect class="hit" x="${(x(i)-w/2).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${H}" data-tip="${vNm(k)}\n가격지수 ${ix[i]==null?'거래 부족':ix[i].toFixed(1)}\n거래량 ${d[i]}건"/>`).join('')}</svg></div>`};
 // 연도별 누적
 const y1=+end.slice(0,4),yc=['var(--acc)','#C2552E','#3C79B5','#B98900'],cy=[0,1,2,3].map(i=>{const v=[];let s=0;for(let m=1;m<=12;m++){const k=`${y1-i}-${String(m).padStart(2,'0')}`;s+=cm(A,k);v.push(k>end?null:s)}return{n:(y1-i)+'년',c:yc[i],v,w:i?1.8:3,ds:['','','7 4','2 4'][i]}});
 // 구역별·평형대별 표의 칸 : 1년은 월, 3년은 분기, 전체는 연도
 const hk=t=>VO.p=='12'?t.slice(0,7):VO.p=='36'?vQ(t):t.slice(0,4),hc=[];(VO.p=='36'?ks.map(k=>vQ(k)):VO.p=='12'?ks:ks.map(k=>k.slice(0,4))).forEach(k=>{if(!hc.includes(k))hc.push(k)});
 const hop=k=>k.length==4?k==end.slice(0,4):vMs(k).some(vOpen),hcol=VO.h=='d'||VO.h=='c'?hc.map(k=>({t:k.length==4?k.slice(2)+'년':k.includes('Q')?`${k.slice(2,4)}년 ${k[5]}분기`:vLab(k),op:VO.h=='d'&&hop(k)})):hc.map(k=>({t:k.length==4?k.slice(2)+'년':k.includes('Q')?`${k.slice(2,4)}년 ${k[5]}분기`:vLab(k)})),hs={d:q.d,p:q.p,y:q.y,c:q.c}[VO.h],cnt=(a)=>{const o={};a.forEach(r=>{const k=hk(r[2]);o[k]=(o[k]||0)+1});return hc.map(k=>o[k]||0)};
 const zr=Z.map(z=>{const v=cnt(hs.filter(r=>r[0]==z)),n=D.stages.zones[z].plan.old;return{t:z+'구역',v,x:n?v.reduce((a,b)=>a+b,0)/n*1000:0}});
 const pb=[[0,30,'20평대'],[30,40,'30평대'],[40,50,'40평대'],[50,60,'50평대'],[60,70,'60평대'],[70,999,'70평 이상']].map(b=>({t:b[2],v:cnt(A.filter(r=>r[3]>=b[0]&&r[3]<b[1]))}));
 // 거래량 상위 단지·평형
 const tp={},k0=vMs(ks[0])[0];A.filter(r=>r[2].slice(0,7)>=k0&&r[3]).forEach(r=>{const o=tp[IN.key(r)]=tp[IN.key(r)]||{z:r[0],nm:r[1],py:r[3],n:0,a:0,l:r};o.n++;o.a+=r[6];o.l=r});
 const top=Object.values(tp).sort((a,b)=>b.n-a.n||b.l[2].localeCompare(a.l[2])).slice(0,10),PT={12:'최근 1년',36:'최근 3년',all:'2006년부터'}[VO.p],sq=(...a)=>`<p class="lg vy">${a.map(([n,c,k])=>k=='ln'?`<span><svg class="k" viewBox="0 0 34 10"><path d="M0 5h34" style="stroke:${c};stroke-width:2.4"/></svg>${n}</span>`:`<span><i class="sq" style="background:${c}"></i>${n}</span>`).join('')}</p>`,mv=(a,i)=>a[i]==null?'-':a[i].toFixed(1)+'건',won=v=>v>=1e4?(v/1e4).toFixed(1)+'조':f(v,0);
 const B=(w,t,s,b)=>`<div${w?' class="w"':''}><h3>${t}</h3><p>${s}</p>${b}</div>`;
 $('#m').innerHTML=pageHead('거래량','매매와 토지거래허가, 매매약정의 건수와 거래 지표입니다')+zoneBar('iz',VO.z)+`<div class="vtop"><h2>${zn} 거래량 요약</h2></div>${sm}<p class="note">단위: 건. 해제된 거래, 해제 후 재신고, 복지시설 허가는 뺐습니다. 실거래신고는 계약일, 허가는 허가일, 약정은 약정일, 해제는 해제일로 셉니다. 허가는 ${p0.replace('-','.')}, 약정은 ${y0.replace('-','.')}부터 기록했으며, 기록이 없으면 '-'로 적었습니다. 거래량 배수는 최근 3개월 월평균을 1년 월평균으로 나눈 값입니다.</p>
 <div class="vper"><b>그래프 기간</b>${sg('vp',[['12','최근 1년'],['36','최근 3년'],['all','2006년부터']],VO.p)}<span class="vol0"><i></i>신고 진행 중 : 계약 후 30일 신고 기한이 아직 지나지 않은 ${u}</span></div>
 <div class="ig vg">
 ${B(1,`${u}별 거래량`,'허가와 실거래신고, 약정 건수',sq(['토지거래허가','var(--c0)'],['실거래신고','var(--num)'],['매매약정','var(--est)'])+vChart(ks,{wide:1,H:innerWidth<700?240:300,num:1,S:[{c:'var(--c0)',v:p},{c:'var(--num)',v:d},{c:'var(--est)',v:yy}],tip:i=>`토지거래허가 ${vMs(ks[i]).pop()<p0?'기록 없음':p[i]+'건'}\n실거래신고 ${d[i]}건\n매매약정 ${vMs(ks[i]).pop()<y0?'기록 없음':yy[i]+'건'}`}))}
 ${B(1,'가격지수와 거래량',`위는 가격지수(처음 = 100, 같은 단지·평형끼리 비교), 아래는 실거래신고 건수`,sq(['가격지수','var(--c1)','ln'],['거래량','var(--l3)'])+ic()+vChart(ks,{wide:1,H:180,S:[{c:'var(--l3)',v:d}],tip:i=>`거래량 ${d[i]}건\n가격지수 ${ix[i]==null?'거래 부족':ix[i].toFixed(1)}`}))}
 ${B(0,'거래량 이동평균',Qr?'실거래신고 건수와 최근 4분기 평균':'실거래신고 건수와 최근 3개월·12개월 평균',sq(['거래량','var(--l3)'],...(Qr?[['4분기 평균','var(--c1)','ln']]:[['3개월 평균','var(--c1)','ln'],['12개월 평균','var(--num)','ln']]))+vChart(ks,{S:[{c:'var(--l3)',v:d}],L:Qr?[{c:'var(--c1)',v:m1}]:[{c:'var(--c1)',v:m1},{c:'var(--num)',v:m2}],tip:i=>`거래량 ${d[i]}건\n`+(Qr?`4분기 평균 ${mv(m1,i)}`:`3개월 평균 ${mv(m1,i)}\n12개월 평균 ${mv(m2,i)}`)}))}
 ${B(0,'거래대금','실거래신고 금액의 합계 (억)',sq(['거래대금','var(--l3)'])+vChart(ks,{S:[{c:'var(--l3)',v:amt}],fmt:won,tip:i=>`거래대금 ${f(Math.round(amt[i]))}억\n1건 평균 ${d[i]?f2(amt[i]/d[i])+'억':'-'}`}))}
 ${B(0,'오른 거래와 내린 거래',`${bsN()}의 직전 매매보다 오른 건수(위)와 내린 건수(아래)`,sq(['오른 거래','var(--vup)'],['내린 거래','var(--vdn)'])+vChart(ks,{dv:1,num:1,S:[{c:'var(--vup)',v:up},{c:'var(--vdn)',v:dn}],tip:i=>`오른 거래 ${up[i]}건\n내린 거래 ${dn[i]}건`}))}
 ${B(0,'1년 최고가·최저가 거래','같은 단지·평형의 그 전 1년 거래보다 높은 건수(위)와 낮은 건수(아래)',sq(['1년 최고가','var(--vup)'],['1년 최저가','var(--vdn)'])+vChart(ks,{dv:1,num:1,S:[{c:'var(--vup)',v:hi},{c:'var(--vdn)',v:lo}],tip:i=>`1년 최고가 ${hi[i]}건\n1년 최저가 ${lo[i]}건`}))}
 ${B(0,'연도별 누적 거래량','1월부터 쌓은 실거래신고 건수, 최근 4년',`<p class="lg vy">${cy.map(c=>`<span><svg class="k" viewBox="0 0 34 10"><path d="M0 5h34" style="stroke:${c.c};stroke-width:${c.w}"${c.ds?` stroke-dasharray="${c.ds}"`:''}/></svg>${c.n}</span>`).join('')}</p>`+vChart([...Array(12)].map((_,i)=>y1+'-'+String(i+1).padStart(2,'0')),{L:cy,open:false,tip:i=>cy.map(c=>`${c.n} ${c.v[i]==null?'-':c.v[i]+'건'}`).join('\n')}).replace(/data-tip="\d{4}년 (\d+)월/g,'data-tip="1월~$1월').replace(/>\d\d\.(\d\d)<\/text>/g,(_,m)=>`>${+m}월</text>`))}
 ${B(0,'매매해제','해제일 기준 건수, 2020년 4월부터',sq(['매매해제','var(--c0)'])+vChart(ks,{num:1,open:false,S:[{c:'var(--c0)',v:cc}],tip:i=>`매매해제 ${cc[i]}건`}))}
 ${B(1,'구역별 거래량','여섯 구역의 건수와 세대수 1,000세대당 건수',sg('vh',[['d','실거래신고'],['p','토지거래허가'],['y','매매약정'],['c','매매해제']],VO.h)+vHeat(hcol,zr,'구역'))}
 ${B(1,'평형대별 거래량',`${zn} 실거래신고 건수`,vHeat(hc.map(k=>({t:k.length==4?k.slice(2)+'년':k.includes('Q')?`${k.slice(2,4)}년 ${k[5]}분기`:vLab(k),op:hop(k)})),pb,'평형대'))}
 ${B(1,'거래량 상위 단지·평형',`${PT} ${zn} 실거래신고 많은 순`,top.length?`<div class="sc vt"><table><tr><th>순위</th><th>구역</th><th>단지명</th><th>평형</th><th>거래량</th><th>평균 매매가</th><th>최근 매매</th><th>최근 계약일</th></tr>${top.map((o,i)=>`<tr><td>${i+1}</td><td>${o.z}구역</td><td>${isPlan(slug(o.nm,o.py))?`<button type="button" class="lk" data-go="${slug(o.nm,o.py)}">${o.nm}</button>`:o.nm}</td><td>${o.py}</td><td>${o.n}</td><td>${f2(o.a/o.n)}</td><td>${f2(o.l[6])}</td><td>${sd8(o.l[2])}</td></tr>`).join('')}</table></div><p class="note">금액 단위: 억</p>`:'<p class="note">이 기간에는 거래가 없습니다.</p>')}
 </div>`;
 const re=()=>{const y=scrollY;volPage();subNav('vol');scrollTo({top:y,behavior:'instant'})};
 $('#iz').onclick=e=>{const k=e.target.dataset.z;if(k){VO.z=k;re()}};$('#vp').onclick=e=>{const k=e.target.dataset.k;if(k){VO.p=k;re()}};$('#vh').onclick=e=>{const k=e.target.dataset.k;if(k){VO.h=k;re()}};
 bindTips($('#m'));document.querySelectorAll(".vhm").forEach(e=>e.scrollLeft=1e4)}
