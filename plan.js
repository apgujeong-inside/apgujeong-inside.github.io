/* ───── 메뉴 묶음, 평형별 한 장, 내 예산, 매수 조건 ───── */
const BASE=location.pathname.replace(/[^/]*$/,''),SHELL=()=>(location.pathname.match(/\/([a-z]+\d*-\d+)\.html$/)||[])[1]||''; // 평형 페이지(sh12-35.html)로 들어오면 그 평형을 연다
const SUBS={sise:[['sise','시세·매물'],['deal','매매검색'],['i','가격 흐름'],['deal-zone','구역별 인사이트'],['deal-info','인포그래픽']],z:[['z','재건축 현황'],['c','구역별 조건 비교']],cond:[['cond','살 때 확인할 것'],['check','조합원 자격'],['tax','세금 계산']]};
const GRP=k=>isPlan(k)||k=='sise'||k=='i'||k.startsWith('deal')?'sise':Z.includes(k)||k=='c'?'z':k=='check'||k=='tax'?'cond':k;
const TITLE={b:'압구정 재건축 시세와 매매약정',sise:'시세·매물',deal:'매매검색','deal-zone':'구역별 인사이트','deal-info':'거래 인포그래픽',i:'가격 흐름',budget:'내 예산으로 찾기',z:'재건축 현황',c:'구역별 조건 비교',cond:'살 때 확인할 것',check:'조합원 자격',tax:'세금 계산'};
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
 <section><div class="ti"><h2>살 때 확인할 것</h2><span>계약하기 전에</span></div><ul class="ckl"><li><b>조합원 자격</b><p>${hx(st.check||'')}</p><button type="button" class="lk" data-go="check">조합원 자격 확인하기</button></li><li><b>토지거래허가</b><p>구청 허가를 받아야 계약할 수 있고, 2년 동안 직접 살아야 합니다.</p><button type="button" class="lk" data-go="cond">허가 조건 보기</button></li><li><b>세금</b><p>보유 주택 수와 거주 기간에 따라 달라집니다.</p><button type="button" class="lk" data-go="tax">세금 계산하기</button></li></ul></section>
 <section class="pltalk"><h2>${p.t} 상담</h2><div class="btns"><a class="main" id="plk" href="${KT_URL||'tel:01021320815'}"${KT_URL?' target="_blank" rel="noopener"':''}>카톡상담</a><a href="tel:01021320815">전화상담 010-2132-0815</a></div><p class="note">카톡상담을 누르면 문의 글이 함께 복사됩니다. 대화창에 붙여 넣으세요.</p></section>`;
 CHP='m';dealChart(all,p.t,Y,2);zList($('#zl'),all.map(dRec).filter(Boolean),'d',1,6);
 const run=()=>{const P=parseFloat($('#pp').value)||0,L=[];let T;if(B){const c=costOf(P,B,B.c.units[$('#pu').value]);T=c.total;L.push(['매매가',P],['취득세',c.acq],['중개보수',c.fee],[c.d<0?'환급금 (추정)':'분담금 (추정)',c.d,`분양가 ${f2(c.sale)} − 권리가액 ${f2(c.r)}`],['준공 때 취득세 (추정)',c.a2])}else{T=P*(1+COST);L.push(['매매가',P],['취득세',P*.035],['중개보수',P*.0077],['분담금',null])}
  $('#po').innerHTML=P?`<dl class="pol">${L.map(([t,x,s])=>`<dt>${t}${s?`<small>${s}</small>`:''}</dt><dd>${x==null?'미정':f2(x)}</dd>`).join('')}<dt class="t">${B?'총 투자금액 (추정)':'살 때 드는 금액'}</dt><dd class="t">${f2(T)}억</dd></dl>`:'<p class="note">매매가를 넣어 주세요.</p>'};
 $('#pp').oninput=run;if(B)$('#pu').onchange=run;run();
 // 보낼 주소 : 평형 페이지 파일이 올라가 있으면 그 짧은 주소를, 아니면 # 주소를 쓴다
 let u=location.origin+BASE+'#'+k;fetch(BASE+k+'.html',{method:'HEAD'}).then(r=>{if(r.ok)u=location.origin+BASE+k+'.html'}).catch(()=>{});
 $('#shr').onclick=e=>{const t=p.t+' 시세 | 압구정 인사이드';if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:t,url:u}).catch(()=>{});else copyText(u,e.currentTarget)};
 $('#plk').onclick=()=>{try{navigator.clipboard.writeText(`${p.t} (${z}구역) 상담 문의드립니다.\n- 예산: \n- 입주 또는 투자: \n${u}`)}catch(e){}}}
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

/* ───── 관리자용 : 네이버 블로그에 올릴 제목, 달력 이미지, 본문 ───── */
const SITE='https://apgujeong-inside.github.io/';
function blogText(E,e,day,lt){const D8=t=>`${+t.slice(5,7)}월 ${+t.slice(8,10)}일`,zo=r=>'123456'.includes(r[0])?+r[0]:9,srt=a=>[...a].sort((x,y)=>zo(x)-zo(y)||y[2].localeCompare(x[2])||String(x[1]).localeCompare(y[1],'ko',{numeric:true})||(+x[3]||0)-(+y[3]||0)),
 nm=r=>`${ZN[r[0]]} ${r[1]}${r[3]?' '+r[3]+'평':''}`,A=r=>r[3]&&isPlan(slug(r[1],r[3]))?[nm(r),SITE+'#'+slug(r[1],r[3])]:[nm(r)],
 ud=(v,b)=>v==null?'-':v?`${v>0?'▲':'▼'} ${f2(Math.abs(v))} (직전 ${b})`:`변동 없음 (직전 ${b})`,
 S=[];
 if(e.y.length)S.push(['매매약정',['단지·평형','층','약정일','약정가(억)','등락(억)'],srt(e.y).map(r=>{const q=r[6]!=null?pledgeBase(r):null;return[A(r),r[5]?r[5]+'층':'',md(r[2]),f2(r[6]),q?ud(q.v,`${q.b.nm} ${f2(q.b.amt)}`):'-']})]); // 신고 전 거래라 동은 적지 않는다
 if(e.o.length)S.push(['실거래신고',['단지·평형','동·층','계약일','매매가(억)','등락(억)'],srt(e.o).map(r=>{const rr=reReport(r),b=rr?null:prevDeal(r).b;return[A(r),[r[4]&&r[4]!='-'?r[4]+'동':'',r[5]+'층'].filter(Boolean).join(' '),sd8(r[2]),f2(r[6]),rr?'해제 후 재신고':b?ud(+(r[6]-b[6]).toFixed(2),`${b[1]} ${f2(b[6])}`):'-']})]);
 if(e.p.length)S.push(['토지거래허가',['단지','결과'],srt(e.p).map(r=>[[`${ZN[r[0]]} ${r[1]}`],permitLabel(r)])]);
 if(e.c.length)S.push(['매매해제',['단지·평형','동·층','계약일','매매가(억)'],srt(e.c).map(r=>[A(r),[r[4]&&r[4]!='-'?r[4]+'동':'',r[5]+'층'].filter(Boolean).join(' '),sd8(r[2]),f2(r[6])])]);
 const ym=day.slice(0,7),sum=k=>Object.keys(E).filter(d=>d.startsWith(ym)).reduce((s,d)=>s+E[d][k].length,0),n=S.reduce((s,x)=>s+x[2].length,0),
  hd=e.y.length?[srt(e.y)[0],'매매약정']:e.o.length?[srt(e.o)[0],'실거래신고']:e.p.length?[srt(e.p)[0],'토지거래허가']:[srt(e.c)[0],'매매해제'],
  title=`[오늘의 압구정] ${D8(day)} ${hd[0][1]}${hd[0][3]?` ${hd[0][3]}평`:''}${hd[1]!='토지거래허가'?` ${f2(hd[0][6])}억`:''} ${hd[1]}${n>1?` 외 ${n-1}건`:''}`,
  intro=[lt?`${D8(TODAY())}에는 새로 올라온 기록이 없어, 가장 최근인 ${D8(day)} 기록을 정리했습니다.`:`${D8(day)} 압구정 재건축 아파트에 새로 올라온 기록입니다.`,`${+ym.slice(5)}월 누적은 신규신고 ${sum('o')}건, 토지허가 ${sum('p')}건, 매매약정 ${sum('y')}건, 매매해제 ${sum('c')}건입니다.`],
  notes=[...(e.y.length?[PNOTE]:[]),...(e.y.length||e.o.length?[`등락은 ${bsN()}의 바로 앞 매매와 비교한 금액입니다. 층과 향 차이는 반영하지 않습니다.`]:[])],
  tags=['압구정재건축','압구정아파트','압구정실거래가','압구정매매','오늘의압구정',...new Set([...e.y,...e.o,...e.p,...e.c].flatMap(r=>['123456'.includes(r[0])?'압구정'+r[0]+'구역':'',IN.names(r[1]).length==1?'압구정'+r[1]:'']).filter(Boolean))].slice(0,20).map(t=>'#'+t.replace(/[^가-힣0-9A-Za-z]/g,'')).join(' '),
  ft=['압구정 인사이드 공인중개사 사무소','대표 오정훈','📱 010 2132 0815'],P=(x,s='')=>`<p style="font-size:16px;line-height:1.8;${s}">${x}</p>`,G='<p><br></p>',cv=c=>Array.isArray(c)?(c[1]?`<a href="${c[1]}"><b>${esc(c[0])}</b></a>`:`<b>${esc(c[0])}</b>`):esc(String(c)),ct=c=>Array.isArray(c)?c[0]:c;
 const html=intro.map(x=>P(esc(x))).join('')+G+S.map(([t,H,rs])=>P(`<b>${t} ${rs.length}건</b>`,'font-size:19px;')+`<table border="1" style="border-collapse:collapse;width:100%"><tbody><tr>${H.map(x=>`<td style="background-color:#DCE9E5;padding:8px;text-align:center"><b>${x}</b></td>`).join('')}</tr>${rs.map(r=>`<tr>${r.map(c=>`<td style="padding:8px;text-align:center">${cv(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`+G).join('')+notes.map(x=>P('※ '+esc(x),'font-size:14px;color:#5B6764;')).join('')+G+P('단지와 평형별 시세, 가격 흐름, 총 투자금액은 압구정 인사이드에서 보실 수 있습니다.')+P(`<a href="${SITE}">${SITE}</a>`)+G+ft.map(x=>P(x)).join('')+G+P(tags),
  text=[...intro,'',...S.flatMap(([t,H,rs])=>[`■ ${t} ${rs.length}건`,...rs.map(r=>'- '+r.map(ct).filter(Boolean).join(' · ')),'']),...notes.map(x=>'※ '+x),'','단지와 평형별 시세, 가격 흐름, 총 투자금액은 압구정 인사이드에서 보실 수 있습니다.',SITE,'',...ft,'',tags].join('\n');
 return{title,html,text}}
/* 달력 이미지 : 사이트의 달력과 같은 모양을 1200px 폭으로 그린다 */
async function blogCal(E){const W=1200,M=56,C={bg:'#F1F6F4',ink:'#17211F',sub:'#5B6764',card:'#FFFFFF',edge:'#C9D6D2',l:['#FFFFFF','#DCE9E5','#BBD3CC','#8DB5AB'],acc:'#0E3B36',num:'#0E5A50'},ser='"Nanum Myeongjo",serif',san='"Noto Sans KR",sans-serif',now=TODAY(),y=+BR.m.slice(0,4),m=+BR.m.slice(5),first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),last=new Date(Date.UTC(y,m,0)).getUTCDate(),rows=Math.ceil((first+last)/7),
  all='오늘의 압구정 인사이드 공인중개사 사무소 대표 오정훈 년월일화수목금토전체구역신규고허가매약해제건적음많 0123456789.-·:/apgujeonsidthb구정';
 await Promise.all([`800 60px ${ser}`,`800 30px ${ser}`,`400 24px ${san}`,`500 24px ${san}`,`700 24px ${san}`].map(f=>document.fonts.load(f,all))).catch(()=>{});
 const gw=(W-M*2-12*6)/7,gh=138,top=360,H=top+rows*(gh+12)+176,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),
  T=(t,x,yy,f,c=C.ink,a='left')=>{g.font=f;g.fillStyle=c;g.textAlign=a;g.fillText(t,x,yy)},B=(x,yy,w,hh,c,s)=>{g.fillStyle=c;g.fillRect(x,yy,w,hh);if(s){g.strokeStyle=s;g.lineWidth=2;g.strokeRect(x+1,yy+1,w-2,hh-2)}};
 B(0,0,W,H,C.bg);T('오늘의 압구정',M,104,`800 60px ${ser}`);T(`${y}년 ${m}월${BR.z=='all'?'':' · '+BR.z+'구역'}`,W-M,100,`700 36px ${san}`,C.ink,'right');
 const sum=k=>Object.keys(E).filter(d=>d.startsWith(BR.m)).reduce((s,d)=>s+E[d][k].length,0),kw=(W-M*2-16*3)/4;KO.forEach((k,i)=>{const x=M+i*(kw+16);B(x,142,kw,126,C.card,C.edge);T(KIND[k][0],x+22,184,`500 25px ${san}`);T(sum(k)+'건',x+22,242,`700 46px ${san}`)});
 [...WD].forEach((w,i)=>T(w,M+i*(gw+12)+gw/2,332,`400 25px ${san}`,C.sub,'center'));
 for(let d=1;d<=last;d++){const dt=`${BR.m}-${String(d).padStart(2,'0')}`,e=E[dt],ks=e?KO.filter(k=>e[k].length):[],n=ks.reduce((s,k)=>s+e[k].length,0),i=first+d-1,x=M+(i%7)*(gw+12),yy=top+Math.floor(i/7)*(gh+12),t=dt==now;
  B(x,yy,gw,gh,t?C.acc:C.l[!n?0:n<3?1:n<9?2:3],t||n?null:C.edge);const ic=t?'#FFFFFF':n?C.ink:C.sub;T(String(d),x+gw/2,yy+33,`700 27px ${san}`,ic,'center');if(t&&ks.length<4)T('오늘',x+gw-10,yy+28,`700 18px ${san}`,'#FFFFFF','right');ks.forEach((k,j)=>T(`${SHORT[k]} ${e[k].length}`,x+gw/2,yy+60+j*23,`500 21px ${san}`,ic,'center'))}
 const by=H-160;g.fillStyle=C.edge;g.fillRect(M,by+18,W-M*2,2);T('압구정 인사이드 공인중개사 사무소',M,by+66,`800 30px ${ser}`,C.num);T('대표 오정훈 · 010 2132 0815',M,by+108,`500 25px ${san}`);T('apgujeong-inside.github.io',W-M,by+66,`700 26px ${san}`,C.num,'right');
 T('많음',W-M,by+108,`400 22px ${san}`,C.sub,'right');[3,2,1].forEach((q,j)=>B(W-M-88-j*36,by+88,28,24,C.l[q]));T('적음',W-M-172,by+108,`400 22px ${san}`,C.sub,'right');
 return new Promise(r=>cv.toBlob(r,'image/png'))}
function blogBind(E,e,day,lt){const X=blogText(E,e,day,lt),say=(b,t)=>{const o=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=t;setTimeout(()=>b.textContent=o,2200)},
  save=async()=>{const u=URL.createObjectURL(await blogCal(E)),a=document.createElement('a');a.href=u;a.download=`오늘의압구정_${TODAY()}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
 $('#b1').onclick=ev=>copyText(X.title,ev.target);
 $('#b2').onclick=async ev=>{const b=ev.target;try{await navigator.clipboard.write([new ClipboardItem({'image/png':blogCal(E)})]);say(b,'복사했습니다. Ctrl+V 하세요')}catch(x){await save();say(b,'복사가 안 되어 파일로 저장했습니다')}};
 $('#b3').onclick=async ev=>{const b=ev.target;try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([X.html],{type:'text/html'}),'text/plain':new Blob([X.text],{type:'text/plain'})})]);say(b,'복사했습니다. Ctrl+V 하세요')}catch(x){copyText(X.text,b)}};
 $('#b4').onclick=async ev=>{const b=ev.target;await save();say(b,'저장했습니다')}}
