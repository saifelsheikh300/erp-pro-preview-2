/* ============================================================
   قسم المبيعات — كل البيانات هنا وهمية لإبراز الشكل فقط
   ============================================================ */
const egp=v=>`<bdi dir="ltr">${v.toLocaleString('en-US',{minimumFractionDigits:2})}</bdi> ج.م`;
const tg=(t,c='')=>`<span class="tag2 ${c}">${t}</span>`;
const STATUS={'غير مسدد':'orange','متأخر السداد':'red','مرتجع':'red','فاتورة مرتجعة':'orange','مدفوعة':'green','مكتمل':'green','مطلوبة':'blue','مفوتر جزئياً':'','مسودة':'orange','مفعّل':'green','معتمد':'green'};
const st=s=>tg(s,STATUS[s]);
const names=['شركة العميل أ','مؤسسة العميل ب','شركة العميل ج','مصنع العميل د','متجر العميل هـ','شركة العميل و','مؤسسة العميل ز','شركة العميل ح','عميل تجريبي 2','عميل تجريبي 1'];
const cust=n=>`${n}<small><bdi dir="ltr">+2010000000${String(n.length).padStart(2,'0')}</bdi></small>`;

/* ===== تعريف صفحات الجداول: عدّل هنا لإضافة صفحة جديدة ===== */
const LISTS={
 customers:{t:'العملاء',add:'عميل جديد',addTo:'customers/new',io:1,pills:['تجاري','فردي','غير ربحي','حكومي'],pillCol:7,
  stats:[['users','violet',10,'إجمالي العملاء'],['circle-check','green',10,'العملاء النشطون'],['building-2','blue',10,'عملاء الشركات'],['user-check','orange',0,'العملاء الأفراد']],
  cols:[['رقم العميل',190],['اسم الشركة',170],['اسم المالك',130],['المجموعة',120],['رقم الموبايل',140],['البريد الإلكتروني',170],['قناة البيع',100],['النوع',90]],
  rows:()=>names.map((n,i)=>[n,n,i===9?'عميل تجريبي':'',i===9?'تجاري':'',i===9?'+201000000001':'','',tg('يدوي'),'تجاري'])},
 quotations:{t:'عروض الأسعار',add:'عرض سعر جديد',io:1,date:1,pills:['مسودة','مفتوح','مطلوبة','مفقودة','ملغي'],pillCol:2,
  stats:[['banknote','violet',egp(1500),'الإجمالي'],['clock','orange',0,'مفتوح'],['shopping-cart','green',1,'مطلوبة'],['circle-x','red',0,'مفقودة']],
  cols:[['رقم العرض',170],['العميل',170],['الحالة',110],['التاريخ',130],['صالح حتى',130],['المبلغ',130]],
  rows:()=>[['QTN-2026-00001',cust(names[9]),st('مطلوبة'),'7 ديسمبر 2026','',egp(1500)]]},
 orders:{t:'أوامر البيع',add:'أمر بيع جديد',io:1,date:1,pills:['مسودة','للتسليم والفوترة','للفوترة','للتسليم','مكتمل','ملغي'],pillCol:2,
  stats:[['banknote','violet',egp(1500),'الإجمالي'],['package','orange',0,'للتسليم'],['file-text','red',0,'للفوترة'],['circle-check','green',1,'مكتمل']],
  cols:[['رقم الطلب',170],['العميل',160],['الحالة',140],['قناة البيع',120],['التاريخ',130],['تاريخ التسليم',130],['المبلغ',120],['نسبة التسليم',100],['نسبة الفوترة',100]],
  rows:()=>[['SAL-ORD-2026-00001',cust(names[9]),st('مكتمل'),tg('يدوي'),'7 ديسمبر 2026','14 ديسمبر 2026',egp(1500),'100%','100%']]},
 'delivery-notes':{t:'إذونات التسليم',add:'جديد',io:1,date:1,pills:['مسودة','للفوترة','مكتمل','ملغي','مرتجع'],pillCol:2,open:'delivery-notes/view',
  stats:[['banknote','violet',egp(1500),'إجمالي التسليمات'],['file-text','orange',1,'للفوترة'],['circle-check','green',0,'مكتملة'],['rotate-ccw','red',0,'مرتجعات']],
  cols:[['الاسم',180],['العميل',170],['الحالة',120],['قناة البيع',100],['التاريخ',130],['الإجمالي',130],['نسبة الفوترة',100]],
  rows:()=>[['MAT-DN-2026-00001',cust(names[9]),st('مفوتر جزئياً'),tg('يدوي'),'7 ديسمبر 2026',egp(1500),'80%']]},
 invoices:{t:'فواتير المبيعات',add:'فاتورة جديدة',date:1,pills:['مسودة','غير مسدد','متأخر السداد','مسدد جزئياً','مدفوعة','ملغي','نقطة بيع'],pillCol:2,bulk:1,
  stats:[['banknote','violet',egp(48940),'إجمالي الإيرادات'],['file-text','orange',egp(0),'مسودة'],['circle-alert','red',egp(27200),'متأخرة'],['circle-check','green',egp(1500),'المحصل'],['rotate-ccw','red',egp(300),'المرتجع']],
  cols:[['رقم الفاتورة',180],['العميل',170],['الحالة',120],['قناة البيع',100],['التاريخ',130],['تاريخ الاستحقاق',130],['المبلغ',130],['المتبقي',120]],
  rows:()=>[[7,0,'غير مسدد',3700],[2,9,'مرتجع',-300],[1,9,'فاتورة مرتجعة',1500],[6,1,'غير مسدد',1440],[5,2,'غير مسدد',8600],[4,3,'غير مسدد',2000],[3,4,'غير مسدد',4800],[12,5,'متأخر السداد',2250],[11,6,'متأخر السداد',3600],[10,7,'متأخر السداد',5100]]
    .map(([n,c,s,v],i)=>[`ACC-SINV-2026-${String(n).padStart(5,'0')}`,names[c],st(s),tg('يدوي'),`${7-i%6} ديسمبر 2026`,`${15+i} ديسمبر 2026`,v<0?`<span style="color:var(--red)">${egp(v)}</span>`:egp(v),egp(Math.max(0,v))])},
 'credit-notes':{t:'إشعارات دائنة',date:1,pills:['مسودة','مرتجع','فاتورة مرتجعة','ملغي'],pillCol:3,
  stats:[['banknote','violet',egp(300),'إجمالي الإشعارات الدائنة'],['file-text','orange',0,'مسودة'],['circle-check','green',1,'معتمد']],
  cols:[['رقم الفاتورة',180],['العميل',170],['مرتجع مقابل',170],['الحالة',100],['التاريخ',130],['المبلغ',130]],
  rows:()=>[['ACC-SINV-2026-00002',cust(names[9]),'ACC-SINV-2026-00001',st('مرتجع'),'7 ديسمبر 2026',`<span style="color:var(--red)">${egp(-300)}</span>`]]},
 'sales-persons':{t:'مناديب المبيعات',add:'تعيين موظف كمندوب',modal:'assign',extra:['فحص بيانات المناديب','check'],io:1,pills:['مفعّل','معطل'],
  stats:[['users','violet',1,'إجمالي مناديب المبيعات'],['circle-check','green',1,'مفعّل'],['user-check','blue',0,'فردي'],['users','',1,'فرق / مجموعات']],
  cols:[['المعرف',180],['مندوب المبيعات',180],['الفريق',150],['نوع المندوب',140],['مفعّل',100]],rows:()=>[]},
 'customer-groups':{t:'مجموعات العملاء',master:1,add:'مجموعة عملاء جديدة',
  cols:[['المعرف',200],['الاسم',200],['مجموعة',100],['قائمة الأسعار الافتراضية',200]],
  rows:()=>[['Government','حكومي'],['Commercial','تجاري'],['Individual','أفراد'],['All Customer Groups','كافة مجموعات العملاء',1],['VIP','عملاء مميزون'],['Online','إلكتروني'],['Retail','تجزئة'],['Wholesale','جملة'],['Contractor','مقاول']].map(([a,b,g])=>[a,b,g?'✓':'○',''])},
 territories:{t:'مناطق المبيعات',master:1,add:'منطقة جديدة',cols:[['المعرف',200],['الاسم',220],['مجموعة',100],['المنطقة الأم',200]],
  rows:()=>[['Egypt','مصر'],['Saudi Arabia','السعودية'],['Jordan','الأردن'],['Oman','عُمان'],['Mali','مالي'],['Peru','بيرو'],['Togo','توغو'],['Chile','تشيلي'],['China','الصين'],['Benin','بنين']].map(([a,b])=>[a,b,'○','كافة المناطق'])},
 'payment-term-rules':{t:'قواعد شروط الدفع',master:1,add:'شرط دفع جديد',cols:[['المعرف',130],['اسم / رمز شرط الدفع',180],['نسبة الفاتورة',110],['أيام الائتمان',110],['أشهر الائتمان',110],['الوصف',220]],
  rows:()=>[['COD','الدفع عند التسليم',100,0,0,'الدفع عند التسليم'],['Net 15','صافي 15 يوم',100,15,0,'يستحق الدفع خلال 15 يوماً'],['Net 30','صافي 30 يوم',100,30,0,'يستحق الدفع خلال 30 يوماً'],['Net 60','صافي 60 يوم',100,60,0,'يستحق الدفع خلال 60 يوماً']]},
 'loyalty-programs':{t:'برامج الولاء',master:1,add:'برنامج ولاء جديد',addTo:'loyalty-programs/new',cols:[['المعرف',160],['المعرّف',150],['اسم البرنامج',170],['نوع البرنامج',140],['من تاريخ',120],['إلى تاريخ',120]],rows:()=>[]}
};
const ROUTES2={},CFG2={};
const MENU_ROUTES={'العملاء':'customers','عروض الأسعار':'quotations','أوامر البيع':'orders','إذونات التسليم':'delivery-notes','فواتير المبيعات':'invoices','إشعارات دائنة':'credit-notes','فاتورة نقدية':'cash-invoice','مناديب المبيعات':'sales-persons','فرق المبيعات':'sales-teams','مصروفات المناديب':'rep-expenses','إعدادات المبيعات':'configuration'};

/* ===== أدوات الواجهة ===== */
const scr=()=>$('#screen');
const NOT_SEEN='لم تظهر هذه الشاشة في الفيديو، لم تُبنَ بعد';
const btn=(label,ic,cls='',attr='')=>`<button class="b ${cls}" ${attr}>${ic?icon(ic,13):''}${label}</button>`;
const empty=(t='لا توجد سجلات',d='جرّب تعديل الفلاتر أو إنشاء سجل جديد.')=>`<div class="empty2"><span class="chip">${icon('inbox',18)}</span><b>${t}</b>${d}</div>`;
const field=(label,ctl,req)=>`<div class="field2" ${req?'data-req':''}><label>${label}${req?' *':''}</label>${ctl}<span class="err">هذا الحقل مطلوب</span></div>`;
const input=(ph='',val='',extra='')=>`<input class="ctl" placeholder="${ph}" value="${val}" ${extra}>`;
const select2=(opts,ph='اختر...')=>`<select class="ctl"><option value="">${ph}</option>${opts.map((o,i)=>`<option ${o.startsWith('*')?'selected':''}>${o.replace('*','')}</option>`).join('')}</select>`;
const sw=(t,on)=>`<label class="sw"><input type="checkbox" ${on?'checked':''}>${t}</label>`;
const ck=(t,on)=>`<label class="ckl"><input type="checkbox" ${on?'checked':''}>${t}</label>`;
const phone=req=>`<div class="phone"><span>🇪🇬 +20</span>${input('10xxxxxxxx','','inputmode="tel"')}</div>`;
function closePop(){$('.pop')?.remove()}
function popover(anchor,html,cls=''){
  const same=$('.pop')?._a===anchor;closePop();if(same)return;
  const p=document.createElement('div');p.className='pop '+cls;p.innerHTML=html;p._a=anchor;document.body.append(p);
  const r=anchor.getBoundingClientRect();
  p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px';
  p.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-p.offsetHeight-8))+'px';
  return p;
}
function closeModal(){$('.over')?.remove()}
function modal(title,body,ok){
  closeModal();
  const o=document.createElement('div');o.className='over';
  o.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="${title}"><header><h4>${title}</h4><button data-x aria-label="إغلاق">${icon('x')}</button></header><div class="mb">${body}</div>${ok?`<div class="mf">${btn(ok,'save','p','data-ok')}${btn('إلغاء','','','data-x')}</div>`:''}</div>`;
  document.body.append(o);
  o.addEventListener('click',e=>{
    e.stopPropagation();
    if(e.target===o||e.target.closest('[data-x]'))return o.remove();
    if(e.target.closest('[data-ok]')&&validate(o)){o.remove();toast('تم الحفظ (تجريبي)')}
  });
}
function validate(root){
  let ok=true;
  root.querySelectorAll('[data-req]').forEach(f=>{
    if(f.offsetParent===null)return;
    const v=f.querySelector('input,select,textarea').value.trim();f.classList.toggle('bad',!v);if(!v)ok=false;
  });
  if(!ok){toast('أكمل الحقول المطلوبة');root.querySelector('.bad')?.scrollIntoView({block:'center',behavior:'smooth'})}
  return ok;
}
const MODALS={
  assign:()=>modal('تعيين موظف كمندوب مبيعات',`<p class="mut">اختر الموظف ثم أكمل بيانات المندوب.</p>${field('الموظف',select2(['موظف تجريبي 1','موظف تجريبي 2'],'ابحث باسم الموظف أو كوده'),1)}<div class="note">اختر موظفاً لعرض بيانات المندوب.</div>`,'تعيين كمندوب'),
  check:()=>modal('فحص بيانات المناديب','<p class="mut">ما يحتاج إلى إصلاح قبل الاعتماد على المناديب. لا يُغيَّر شيء تلقائياً.</p><p style="color:var(--green)">لا توجد مشكلات.</p>'),
  team:()=>modal('فريق المبيعات',`${field('اسم الفريق',input('اسم الفريق','Sales Team'),1)}${field('قادة الفريق',select2(['موظف تجريبي 1'],'أضف قائداً: ابحث باسم الموظف أو كوده'))}<p class="mut">قادة الفريق الرئيسي يرون سجلات كل المناديب.</p>`,'حفظ')
};

/* ===== صفحة الجدول ===== */
let L=null;
const widths={};
function listPage(key){
  const d=LISTS[key];
  L={key,d,rows:d.rows(),q:'',pill:null,sort:null,dir:1,paper:false,hidden:new Set(),sel:new Set(),filters:false,date:'كل الأوقات',page:0};
  const acts=[d.add&&btn(d.add,'plus','p',`data-act="add"`),d.extra&&btn(d.extra[0],'shield-check','g',`data-modal="${d.extra[1]}"`),d.io&&btn('استيراد','upload','g',`data-go="${d.imp||(d.sec?'buy-import':'import')}"`),d.io&&btn('تصدير','download','g','data-act="export"'),btn('الأعمدة','menu','','data-act="cols"'),...(d.tail||[]).map(([l,i,c,a])=>btn(l,i,c||'g',a||'data-act="unseen"'))].filter(Boolean).reverse().join('');
  return `<div class="phead"><div class="ptitle">${d.backTo?`<button class="b sq g" data-go="${d.backTo}" aria-label="رجوع">${icon('arrow-right',14)}</button>`:''}<h2>${d.t}</h2>${d.nocount?'':`<span class="count">${d.count!=null?d.count:L.rows.length}</span>`}</div><div class="acts">${acts}</div></div>${d.note?`<div class="note">${d.note}</div>`:''}${d.sub?`<p class="mut" style="margin:-4px 0 4px">${d.sub}</p>`:''}
  ${d.stats?`<div class="stats">${d.stats.map(([i,c,v,l])=>`<div class="card stat"><span class="chip ${c}">${icon(i,13)}</span><b>${v}</b><span class="l">${l}</span></div>`).join('')}</div>`:''}
  <div class="bar2"><div class="sbox">${icon('search',14)}<input id="q" placeholder="بحث..." aria-label="بحث"></div>
   ${d.date?btn('<span id="dlabel">كل الأوقات</span>','calendar','','data-act="date"'):''}
   ${btn('تصفية','sliders-horizontal','','data-act="filter"')}${btn('ترتيب','arrow-up-down','','data-act="sort"')}${btn('مسح الكل','x','g','data-act="clear" hidden')}
   ${btn('','ellipsis-vertical','sq','data-act="more" aria-label="المزيد"')}
   <div class="views">${btn('','layout-list','sq on','data-view="list" aria-label="عرض قائمة" title="عرض قائمة"')}${btn('','table','sq','data-view="paper" aria-label="عرض ورقة" title="عرض ورقة"')}</div>
   ${btn('','settings','sq','data-act="quick" aria-label="تخصيص الفلاتر السريعة"')}</div>
  <div id="fpanel" hidden></div>
  ${d.pills?`<div class="pills">${d.pills.map(p=>`<button data-pill="${p}">${p}</button>`).join('')}</div>`:''}
  ${d.pre||''}<div id="tbl"></div>`;
}
const plain=h=>String(h).replace(/<small>.*?<\/small>/,'').replace(/<[^>]+>/g,'');
function visibleRows(){
  let r=L.rows.map((cells,id)=>({cells,id}));
  if(L.q)r=r.filter(x=>x.cells.some(c=>plain(c).includes(L.q)));
  if(L.pill)r=r.filter(x=>L.d.pillCol!=null&&plain(x.cells[L.d.pillCol])===L.pill||(L.pill==='نقطة بيع'&&plain(x.cells[3])===L.pill));
  if(L.sort!=null)r.sort((a,b)=>plain(a.cells[L.sort]).localeCompare(plain(b.cells[L.sort]),'ar',{numeric:true})*L.dir);
  return r;
}
function table(){
  const d=L.d,all=visibleRows(),pages=Math.max(1,Math.ceil(all.length/20));
  L.page=Math.min(L.page,pages-1);
  const from=L.page*20,r=all.slice(from,from+20),cols=d.cols.map((c,i)=>i).filter(i=>!L.hidden.has(i));
  const w=widths[L.key]||(widths[L.key]=d.cols.map(c=>c[1]));
  const total=cols.reduce((s,i)=>s+w[i],42);
  const head=`<th class="ck"><input type="checkbox" data-all aria-label="تحديد الكل" ${r.length&&r.every(x=>L.sel.has(x.id))?'checked':''}></th>`+cols.map(i=>`<th data-col="${i}" style="width:${w[i]}px">${d.cols[i][0]} ${L.sort===i?(L.dir>0?'↑':'↓'):''}<span class="rz" data-rz="${i}"></span></th>`).join('');
  const body=r.map(x=>`<tr class="${L.sel.has(x.id)?'sel':''}" data-row="${x.id}"><td class="ck"><input type="checkbox" data-ck="${x.id}" ${L.sel.has(x.id)?'checked':''} aria-label="تحديد"></td>${cols.map(i=>`<td class="${i===0?'k':''}">${x.cells[i]}</td>`).join('')}</tr>`).join('');
  $('#tbl').innerHTML=`<div class="tw ${L.paper?'paper':''}"><table style="min-width:${total}px"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>${r.length?'':(d.emptyHTML?d.emptyHTML():empty())}</div>
   ${L.sel.size?`<div class="bulk" style="margin-top:10px"><span class="grow">${L.sel.size} عناصر محددة ${'<button data-act="unsel" aria-label="إلغاء التحديد">✕</button>'}</span>${btn('إرسال','send','','data-act="bulk"')}${btn('إلغاء','ban','','data-act="bulk"')}${btn('حذف','trash-2','','data-act="bulk"')}</div>`:''}
   <div class="pager" style="margin-top:10px"><span>عرض ${r.length?`<bdi dir="ltr">${from+1}–${from+r.length}</bdi> من ${all.length}`:'0'}</span><span class="acts">${btn('السابق','chevron-right','',`data-act="prev" ${L.page?'':'disabled'}`)}${btn('التالي','chevron-left','',`data-act="next" ${L.page<pages-1?'':'disabled'}`)}</span></div>`;
  const clear=$('[data-act="clear"]');if(clear)clear.hidden=!(L.q||L.pill||L.sort!=null);
}
/* تغيير عرض الأعمدة بالسحب */
document.addEventListener('pointerdown',e=>{
  const h=e.target.closest('[data-rz]');if(!h)return;
  e.preventDefault();const i=+h.dataset.rz,th=h.parentElement,x0=e.clientX,w0=th.offsetWidth;h.classList.add('drag');
  const move=ev=>{const w=Math.max(70,w0+(x0-ev.clientX));widths[L.key][i]=w;th.style.width=w+'px'};
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);h.classList.remove('drag');setTimeout(table)};
  addEventListener('pointermove',move);addEventListener('pointerup',up);
});

/* ===== الشاشات الأخرى ===== */
const formHead=(title,actions,sub='')=>`<div class="phead"><div class="ptitle"><button class="b sq g" data-act="back" aria-label="رجوع">${icon('arrow-right',14)}</button><div><h2>${title}</h2>${sub?`<small>${sub}</small>`:''}</div></div><div class="acts">${actions}</div></div>`;
const fold=(title,hint,body)=>`<div class="card sec fold"><button data-act="fold" aria-expanded="false"><span><b style="font-size:13px">${title}</b> <small class="mut">${hint}</small></span>${icon('chevron-down')}</button><div class="body"><div><div style="padding-top:16px">${body}</div></div></div></div>`;
const PAGES={
 'customers/new':{t:'عميل جديد',up:'customers',html:()=>`${formHead('عميل جديد',btn('تعديل الحقول','sliders-horizontal','','data-act="fields"')+btn('حفظ','save','p','data-act="save"'))}
  <div class="card sec"><div class="top"><h4>المعلومات الأساسية</h4><div class="pills"><button class="on" data-kind="company">شركة</button><button data-kind="person">فرد</button></div></div>
   <div class="cols" style="--n:3"><div data-company>${field('اسم الشركة',input('اسم الشركة'),1)}</div>${field('مجموعة العملاء',select2(['*تجاري','فردي','غير ربحي','حكومي']))}${field('منطقة المبيعات',select2(['مصر','السعودية']))}</div></div>
  <div class="card sec"><h4>تفاصيل الاتصال</h4><div class="cols">${field('الاسم الأول',input('الاسم الأول'),1)}${field('اسم العائلة',input('اسم العائلة'),1)}${field('البريد الإلكتروني',input('email@example.com','','type="email"'))}${field('رقم الموبايل',phone(),1)}${field('الهاتف',phone())}</div></div>
  ${fold('العنوان','اختياري',`<div class="cols">${field('العنوان',input('الشارع والمبنى'))}${field('المدينة',input('المدينة'))}</div>`)}
  <div class="card sec"><h4>الضريبة والدفع</h4><div class="cols" style="--n:3">${field('الرقم الضريبي',input('رقم التعريف الضريبي'))}${field('برنامج الولاء',select2([]))}</div></div>`},
 'delivery-notes/view':{t:'MAT-DN-2026-00001',up:'delivery-notes',html:()=>`${formHead('MAT-DN-2026-00001 '+tg('يدوي'),st('معتمد')+btn('','eye','sq','data-act="export" aria-label="معاينة"')+btn('إنشاء فاتورة','arrow-left','p','data-act="make"')+btn('إلغاء','circle-x','d','data-act="cancel"'))}
  <div class="card sec"><div class="cols" style="--n:3">${field('العميل',input('',names[9],'readonly'),1)}${field('تاريخ القيد',input('','2026-12-07','readonly'),1)}${field('المستودع',input('','المخازن','readonly'),1)}${field('العملة',input('','جنيه مصري','readonly'))}</div></div>
  <div class="card sec"><h4>المستندات المرتبطة</h4><div class="cols"><div><p class="mut">أوامر البيع المصدر</p>${tg('SAL-ORD-2026-00001','violet')}</div><div><p class="mut">فواتير المبيعات المرتبطة</p>${tg('ACC-SINV-2026-00001','violet')} ${tg('ACC-SINV-2026-00002','violet')}</div></div></div>
  <div class="grid g2"><div class="card sec"><h4>ملاحظات</h4><textarea class="ctl" placeholder="أضف ملاحظات أو تعليمات..." readonly></textarea></div>
  <div class="card sec">${[['المجموع الفرعي',1500],['الضرائب / التسويات',0],['الإجمالي',1500]].map(([a,b],i)=>`<div class="row" style="${i===2?'font-weight:700;font-size:13px':''}"><span>${a}</span><b>${egp(b)}</b></div>`).join('')}</div></div>`},
 'cash-invoice':{t:'فاتورة نقدية',html:()=>`<div style="width:min(480px,100%);margin:0 auto;display:flex;flex-direction:column;gap:14px">${formHead('فاتورة نقدية','','بيع سريع — مدفوع فوراً')}
  <div class="card sec" style="display:flex;flex-direction:column;gap:14px">${field('المبلغ',`<div class="phone"><span>EGP</span>${input('0.00','','inputmode="decimal" style="font-size:15px;font-weight:700"')}</div>`,1)}
   <div class="cols">${field('حساب الدخل',select2(['إيرادات مبيعات المنتجات','إيرادات الخدمات'],'اختر حساباً...'),1)}${field('تم الاستلام في',select2(['النقد في الصندوق','البنك'],'اختر حساباً...'),1)}${field('التاريخ',input('','2026-12-08','type="date"'),1)}${field('العميل',select2(names,'اختياري'))}</div>
   ${field('طريقة الدفع',select2(['أبل باي','مسودة بنكية','تحويل بنكي','*نقدي','شيك','بطاقة ائتمان']))}${field('الوصف','<textarea class="ctl" placeholder="مثلاً: مستلزمات مكتب، مواصلات..."></textarea>')}
   <div>${btn('إنشاء الفاتورة','zap','p','data-act="cash"')}</div></div></div>`},
 'sales-teams':{t:'فرق المبيعات',html:()=>`<div class="phead"><div class="ptitle"><h2>فرق المبيعات</h2></div>${btn('فريق جديد','plus','p','data-modal="team"')}</div>
  <div class="note">الفريق يجمع المناديب. لكل فريق قائد أو أكثر من الموظفين، ويرى القائد سجلات مناديب فريقه والفرق التي تحته.</div>
  <div class="card sec"><div class="tw"><table style="min-width:520px"><thead><tr><th>الفريق</th><th>قادة الفريق</th><th>المناديب</th><th style="width:110px"></th></tr></thead><tbody><tr><td class="k">Sales Team<small>الفريق الرئيسي</small></td><td class="mut">لا يوجد قائد</td><td>—</td><td>${btn('تعديل','pencil','','data-modal="team"')}</td></tr></tbody></table></div></div>`},
 'rep-expenses':{t:'مصروفات المناديب',html:()=>`<div class="ptitle"><h2>مصروفات المناديب</h2></div>
  <div class="note">يسجل المندوب المصروف الذي دفعه من نقديته مع صورة الإيصال. ما يزيد عن الحد ينتظر موافقة مراجع النقدية.</div>
  <div class="card sec"><div class="pills"><button class="on" data-exp>في انتظار الموافقة</button><button data-exp>الكل</button></div>${empty('لا توجد مصروفات','')}</div>`},
 'import':{t:'استيراد',up:'customers',html:()=>`${formHead('معالج استيراد البيانات','','استيراد البيانات من ملفات CSV أو Excel مع تعيين الحقول')}
  <div class="card steps"><div class="done"><i>✓</i>اختر النوع</div><div class="on"><i>2</i>رفع الملف</div><div><i>3</i>تعيين الحقول</div><div><i>4</i>استيراد</div></div>
  <div class="card sec"><h4>ارفع ملفك</h4><p class="mut" style="margin-bottom:12px">ارفع ملف CSV أو Excel يحتوي على بياناتك.</p><div class="drop" data-act="export">${icon('upload',22)}<b>اسحب ملفك هنا أو اضغط للتصفح</b><p class="mut">CSV, XLSX, XLS</p></div><p style="margin-top:12px">${btn('تحميل القالب','download','g','data-act="export"')}</p></div>`},
 'configuration':{t:'الإعدادات والبيانات الأساسية',html:()=>`<div class="card sec phead"><div class="ptitle"><span class="chip violet">${icon('briefcase')}</span><div><h2>إعدادات المبيعات</h2><small>إدارة إعدادات الوحدة وبياناتها الأساسية من مكان واحد.</small></div></div><div class="sbox" style="margin:0;max-width:240px">${icon('search')}<input id="cfgq" placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div></div>
  <h3>إعدادات الوحدة <span class="count">1</span></h3><div class="cards3">${mcard(['settings','إعدادات المبيعات','تهيئة إعدادات المبيعات لهذه الوحدة.','settings','إعداد'])}</div>
  <h3>البيانات الأساسية <span class="count">14</span></h3><div class="cards3">${MASTERS.map(mcard).join('')}</div>`},
 'settings':{t:'إعدادات المبيعات',up:'configuration',html:()=>`<div class="split"><div class="card side2">${[['shopping-cart','المبيعات'],['truck','المشتريات'],['box','المخزون'],['factory','التصنيع'],['truck','الأسطول'],['receipt','قوالب الضرائب'],['calculator','إعدادات الحسابات'],['users','المستخدمون'],['shield','الأدوار'],['sliders-horizontal','تخصيص'],['bell','الإشعارات'],['sparkles','منجز AI']].map(([i,t],k)=>`<button class="${k?'':'on'}" data-act="${k?'unseen':''}">${icon(i,13)}${t}</button>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:14px"><div class="card sec"><h4>إعدادات المبيعات</h4><div class="cols">${field('تسمية العميل بـ',select2(['*اسم العميل','تسلسل تلقائي']))}${field('قائمة أسعار البيع الافتراضية',select2(['*أسعار البيع']))}${field('أمر بيع مطلوب',select2(['*لا','نعم']))}${field('إذن تسليم مطلوب',select2(['*لا','نعم']))}</div>
   <div class="acts" style="margin:16px 0">${sw('السماح بأصناف متعددة',1)}${sw('التحقق من سعر البيع')}${sw('الحفاظ على نفس سعر البيع')}</div>${btn('حفظ','save','p','data-act="save"')}</div>
  <div class="card sec"><h4>حدود الائتمان</h4><p class="mut" style="margin-bottom:12px">عند التفعيل يُفحص حد الائتمان في أوامر البيع والفواتير.</p>${sw('استخدام حدود الائتمان',1)}</div>
  <div class="card sec"><h4>ما يراه المندوب</h4><div class="cols">${field('العملاء',select2(['*يرى كل العملاء','يرى عملاءه فقط']))}${field('مستندات البيع والتحصيل',select2(['*يرى الكل','يرى ما يخصه']))}</div></div></div></div>`},
 'templates':{t:'قوالب أوامر البيع',up:'configuration',html:()=>`<div class="phead"><div class="ptitle"><div><h2>${TPL}</h2><small>اختر شكل المستندات عند الطباعة أو التنزيل بصيغة PDF أو الإرسال بالبريد.</small></div></div>${btn('قالب طباعة جديد','plus','p','data-go="templates/new"')}</div>
  <div class="card sec"><div class="tw"><table style="min-width:620px"><thead><tr><th>الاسم</th><th>الشركة</th><th>الحالة</th><th>آخر تعديل</th><th style="width:200px"></th></tr></thead><tbody><tr><td class="k">Standard Sales Order ${tg('افتراضي','violet')}</td><td>${DATA.user.company}</td><td>${st('مفعّل')}</td><td>7 ديسمبر 2026</td><td>${btn('تعطيل','','g','data-act="done"')}${btn('نسخ','','g','data-act="done"')}${btn('حذف','','g d','data-act="done"')}</td></tr></tbody></table></div></div>`},
 'templates/new':{t:'قالب طباعة جديد',up:'templates',html:()=>`${formHead('قالب طباعة جديد',btn('حفظ','save','p','data-act="save"'))}
  <div class="grid g2"><div style="display:flex;flex-direction:column;gap:14px"><div class="card sec"><h4>الأصناف</h4><div class="cols">${ck('إظهار رمز الصنف',1)}${ck('إظهار صورة الصنف')}${ck('إظهار وصف الصنف',1)}${ck('إظهار وحدة القياس',1)}${ck('خصومات الأصناف',1)}${ck('عمود ضريبة الصنف')}</div></div>
   <div class="card sec"><h4>الإجماليات</h4><div class="cols">${ck('إظهار تفاصيل الضرائب',1)}${ck('إظهار المبلغ كتابة')}</div></div>
   <div class="card sec"><h4>التذييل</h4><div class="cols">${ck('إظهار الشروط والأحكام')}${ck('إظهار خانات التوقيع')}</div><div style="margin-top:12px">${field('عناوين التوقيعات','<textarea class="ctl" placeholder="عنوان في كل سطر، أربعة كحد أقصى"></textarea>')}</div></div></div>
  <div class="card sheet"><div class="phead"><div><h3>Sales Order</h3><h3>أمر بيع</h3></div><span class="stamp">مكتمل</span></div><div class="meta"><div>العميل<b>${names[9]}</b></div><div>رقم أمر البيع<b>SAL-ORD-2026-00001</b></div><div>المبلغ الإجمالي<b style="font-size:16px">${egp(1500)}</b></div></div>
   <table><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr></thead><tbody><tr><td class="k">صنف تجريبي 1</td><td>10</td><td>150.00</td><td>1,500.00</td></tr></tbody></table></div></div>`},
 'loyalty-programs/new':{t:'برنامج ولاء جديد',up:'loyalty-programs',html:()=>`${formHead('برنامج ولاء جديد',btn('حفظ','save','p','data-act="save"'))}
  <div class="card sec"><div class="cols">${field('اسم البرنامج',input('اسم البرنامج'),1)}${field('من تاريخ',input('','2026-12-08','type="date"'),1)}${field('مجموعة العملاء',select2(['تجاري','فردي']))}${field('منطقة العميل',select2(['مصر'],'بحث...'))}</div><p style="margin-top:14px">${sw('تسجيل جميع العملاء المطابقين تلقائياً')}</p></div>
  <div class="card sec"><div class="top"><h4>قواعد جمع النقاط</h4>${btn('إضافة مستوى','plus','','data-act="level"')}</div><div id="levels">${level()}</div></div>`}
};
const level=()=>`<div class="fline" style="grid-template-columns:2fr 1fr 1fr auto">${input('اسم المستوى','Default')}${input('الحد الأدنى للإنفاق','0','inputmode="numeric"')}${input('الإنفاق مقابل نقطة','1','inputmode="numeric"')}<button class="b sq d" data-act="rm" aria-label="حذف المستوى">✕</button></div>`;
let TPL='قوالب أوامر البيع';
const MASTERS=[['users','مجموعات العملاء','عرض وإدارة مجموعات العملاء.','customer-groups'],['map-pin','مناطق المبيعات','عرض وإدارة مناطق المبيعات.','territories'],['radio','قنوات البيع','عرض وإدارة قنوات البيع.'],['percent','التوزيع الشهري','عرض وإدارة التوزيع الشهري.'],['target','الفرص','عرض وإدارة الفرص.'],['circle-dollar-sign','قوائم الأسعار','عرض وإدارة قوائم الأسعار.'],['calendar','شروط الدفع','عرض وإدارة شروط الدفع.'],['calendar','قواعد شروط الدفع','عرض وإدارة قواعد شروط الدفع.','payment-term-rules'],['circle-dollar-sign','برامج الولاء','عرض وإدارة برامج الولاء.','loyalty-programs'],['shield-check','استثناءات الحد الائتماني','عرض وإدارة استثناءات الحد الائتماني.'],['file-text','الشروط والأحكام','عرض وإدارة الشروط والأحكام.'],['file-text','قوالب عروض الأسعار','عرض وإدارة قوالب عروض الأسعار.','templates'],['file-text','قوالب أوامر البيع','عرض وإدارة قوالب أوامر البيع.','templates'],['file-text','قوالب فواتير البيع','عرض وإدارة قوالب فواتير البيع.','templates']];
function mcard([i,t,d,to,kind='بيانات أساسية']){return `<div class="card mcard"><div class="row1"><span class="chip violet">${icon(i,13)}</span><span>${kind}</span></div><h5>${t}</h5><p>${d}</p><div class="go"><button ${to?`data-go="${to}" data-title="${t}"`:'data-act="unseen"'}>فتح ←</button></div></div>`}

/* ===== التنقل ===== */
let ROUTE='';
function openRoute(r,title){
  closePop();closeModal();ROUTE=r;
  if(r==='templates'&&title)TPL=title;
  const list=LISTS[r],page=PAGES[r],t=list?list.t:page.t,up=page?.up;
  const section=list?.master?'إعدادات المبيعات':(list||page).sec||'المبيعات';
  const parts=[`<span class="crumb" data-crumb="${section==='المشتريات'?'buy-config':(CFG2[section]||'configuration')}">${section}</span>`];
  if(up&&up!=='configuration')parts.push(`<span class="crumb" data-crumb="${up}">${(LISTS[up]||PAGES[up]).t}</span>`);
  parts.push(`<span>${t}</span>`);
  $('header h1').innerHTML=parts.join(' <span class="mut">‹</span> ');
  $('#home').hidden=true;scr().hidden=false;
  scr().innerHTML='';void scr().offsetWidth;
  scr().innerHTML=list?listPage(r):page.html();
  if(list)table();
  $('#scroll').scrollTop=0;
}
$('header h1').addEventListener('click',e=>{const c=e.target.closest('[data-crumb]');if(c)openRoute(c.dataset.crumb)});

/* ===== الأحداث ===== */
const ACT={
  add:()=>L.d.modal?MODALS[L.d.modal]():L.d.addTo?openRoute(L.d.addTo):toast(NOT_SEEN),
  back:()=>openRoute(PAGES[ROUTE]?.up||PAGES[ROUTE]?.back||'customers'),
  export:()=>toast('نموذج تجريبي: لا يوجد ملف فعلي'),
  unseen:()=>toast(NOT_SEEN),done:()=>toast('تم (تجريبي)'),make:()=>openRoute('invoices'),
  cancel:()=>modal('إلغاء المستند','<p>هل تريد إلغاء هذا المستند؟ (تجريبي)</p>','تأكيد'),
  save:()=>{if(validate(scr()))toast('تم الحفظ (تجريبي)')},
  cash:()=>{if(validate(scr()))toast('✓ تم إنشاء الفاتورة النقدية (تجريبي)')},
  fold:b=>{const o=b.parentElement.classList.toggle('open');b.setAttribute('aria-expanded',o)},
  level:()=>$('#levels').insertAdjacentHTML('beforeend',level()),rm:b=>b.parentElement.remove(),
  prev:()=>{L.page--;table()},next:()=>{L.page++;table()},
  unsel:()=>{L.sel.clear();table()},bulk:()=>toast(`تم تنفيذ الإجراء على ${L.sel.size} (تجريبي)`),
  clear:()=>{L.q='';L.pill=null;L.sort=null;$('#q').value='';$$('#screen .pills .on').forEach(x=>x.classList.remove('on'));table()},
  cols:b=>popover(b,'<div class="ttl">تخصيص الأعمدة</div>'+L.d.cols.map((c,i)=>`<label><input type="checkbox" data-colshow="${i}" ${L.hidden.has(i)?'':'checked'} ${i<1?'disabled':''}>${c[0]}</label>`).join(''),'wide'),
  sort:b=>popover(b,'<div class="ttl">ترتيب حسب</div>'+L.d.cols.map((c,i)=>`<button data-sort="${i}" class="${L.sort===i?'on':''}">${c[0]}</button>`).join('')),
  date:b=>popover(b,['كل الأوقات','اليوم','أمس','آخر 7 أيام','آخر 30 يوم','نطاق مخصص'].map(t=>`<button data-date="${t}" class="${L.date===t?'on':''}">${t}</button>`).join('')),
  more:b=>popover(b,[['bookmark','المحفوظة'],['download','تصدير'],['upload','استيراد']].map(([i,t])=>`<button data-more>${icon(i,13)}${t}</button>`).join('')),
  quick:b=>popover(b,'<div class="ttl">حقول الفلاتر السريعة</div>'+['قناة البيع','المجموعة','منطقة المبيعات'].map(t=>`<label><input type="checkbox">${t}</label>`).join(''),'wide'),
  fields:b=>popover(b,'<div class="ttl">اختر الحقول الإضافية التي تريد إظهارها</div>'+['قناة البيع','المسمى الوظيفي','الموقع الإلكتروني','العملة الافتراضية','قائمة الأسعار الافتراضية','شروط الدفع'].map(t=>`<label>${sw(t)}</label>`).join(''),'wide'),
  filter:b=>{
    const p=$('#fpanel');L.filters=!L.filters;b.classList.toggle('on',L.filters);p.hidden=!L.filters;
    const line=()=>`<div class="fline">${select2(L.d.cols.map((c,i)=>(i?'':'*')+c[0]),'الحقل')}${select2(['*يحتوي','يساوي'])}${input('القيمة...','','data-fv')}<button class="b sq" data-act="rm" aria-label="حذف الفلتر">✕</button></div>`;
    L.line=line;p.innerHTML=`<div class="card panel"><h4>الفلاتر المتقدمة<button data-act="filter2" aria-label="إغلاق">✕</button></h4><div id="flines">${line()}</div><div class="acts">${btn('تطبيق الفلاتر','check','p','data-act="apply"')}${btn('مسح','','g','data-act="clear"')}${btn('إضافة فلتر','plus','','data-act="addf"')}</div></div>`;
  },
  filter2:()=>ACT.filter($('[data-act="filter"]')),
  addf:()=>$('#flines').insertAdjacentHTML('beforeend',L.line()),
  apply:()=>{L.q=$('[data-fv]')?.value.trim()||'';table()}
};
function salesClick(e){
  const t=e.target, b=t.closest('button,[data-act]');
  if(t.dataset.all!==undefined){const r=visibleRows().slice(L.page*20,L.page*20+20);r.forEach(x=>t.checked?L.sel.add(x.id):L.sel.delete(x.id));return table()}
  if(t.dataset.ck!==undefined){t.checked?L.sel.add(+t.dataset.ck):L.sel.delete(+t.dataset.ck);return table()}
  const th=t.closest('th[data-col]');if(th&&!t.dataset.rz){const i=+th.dataset.col;L.dir=L.sort===i?-L.dir:1;L.sort=i;return table()}
  if(b){
    const d=b.dataset;
    if(d.modal)return MODALS[d.modal]();
    if(d.go)return openRoute(d.go,d.title);
    if(d.view){L.paper=d.view==='paper';$$('[data-view]').forEach(x=>x.classList.toggle('on',x===b));return table()}
    if(d.pill){L.pill=L.pill===d.pill?null:d.pill;L.page=0;$$('[data-pill]').forEach(x=>x.classList.toggle('on',x.dataset.pill===L.pill));return table()}
    if(d.kind||d.exp!==undefined){[...b.parentElement.children].forEach(x=>x.classList.toggle('on',x===b));if(d.kind)$('[data-company]').hidden=d.kind==='person';if(d.exp)showExpenses(d.exp==='all');return}
    if(d.act)return ACT[d.act]?.(b);
  }
  const row=t.closest('tr[data-row]');
  if(row&&!t.closest('.ck'))return L.d.open?openRoute(L.d.open):toast('تفاصيل هذا السجل لم تظهر في الفيديو');
}
scr().addEventListener('click',e=>{e.stopPropagation();if(!e.target.closest('[data-act="cols"],[data-act="sort"],[data-act="date"],[data-act="more"],[data-act="quick"],[data-act="fields"]'))closePop();salesClick(e)});
scr().addEventListener('input',e=>{
  if(e.target.id==='q'){L.q=e.target.value.trim();L.page=0;table()}
  if(e.target.id==='cfgq')$$('.mcard').forEach(c=>c.hidden=!c.textContent.includes(e.target.value.trim()));
  e.target.closest('.field2')?.classList.remove('bad');
});
/* القوائم المنبثقة */
document.addEventListener('click',e=>{
  const p=e.target.closest('.pop');
  if(!p){closePop();return}
  e.stopPropagation();
  const b=e.target.closest('button'),i=e.target.dataset.colshow;
  if(i!==undefined){e.target.checked?L.hidden.delete(+i):L.hidden.add(+i);return table()}
  if(!b)return;
  if(b.dataset.sort!==undefined){L.sort=+b.dataset.sort;L.dir=1;closePop();return table()}
  if(b.dataset.date){L.date=b.dataset.date;$('#dlabel').textContent=L.date;closePop();return toast('البيانات تجريبية: الفلتر لا يغيّر النتائج')}
  closePop();toast('نموذج تجريبي');
},true);
addEventListener('keydown',e=>{if(e.key==='Escape'){closePop();closeModal()}});
$('#scroll').addEventListener('scroll',closePop,{passive:true});
/* ربط أزرار لوحة التحكم بصفحات المبيعات */
function goSales(label){
  const b=$$('#nav .sub button').find(x=>x.textContent===label);if(!b)return;
  const head=b.closest('.sub').previousElementSibling;head.setAttribute('aria-expanded','true');select(b);
}
$('#pane').addEventListener('click',e=>{
  const q=e.target.closest('.quick');if(!q)return;
  const to={'العملاء':'العملاء','فاتورة جديدة':'فواتير المبيعات','عرض سعر جديد':'عروض الأسعار'}[q.querySelector('b').textContent];
  if(to){e.stopPropagation();goSales(to)}
});

/* ===== بيانات تجريبية كثيرة لاختبار الشكل (تتضمن أسماء طويلة وأرقاماً كبيرة) ===== */
(()=>{
  Object.assign(STATUS,{'مفتوح':'blue','مفقودة':'red','ملغي':'','للتسليم والفوترة':'violet','للفوترة':'orange','للتسليم':'blue','مسدد جزئياً':'blue','معطل':'','بانتظار الموافقة':'orange','مرفوض':'red'});
  const people=['أحمد سالم','محمود حسن','منى عادل','كريم فتحي','سارة نبيل','يوسف طارق'];
  const who=[...names,'الشركة المتحدة للتوريدات الغذائية والمشروبات ومستلزمات الفنادق','مؤسسة العميل ط','سوبر ماركت العميل ي','صيدلية العميل ك'];
  const pick=(a,i)=>a[i%a.length];
  const MON=['أكتوبر','نوفمبر','ديسمبر'];
  const date=i=>{const d=new Date(2026,11,8-i*2);return `${d.getDate()} ${MON[d.getMonth()-9]} 2026`};
  const later=i=>{const d=new Date(2026,11,22-i*2);return `${d.getDate()} ${MON[d.getMonth()-9]} 2026`};
  const amount=i=>i===3?1284750.5:((i*7919)%97+3)*150;
  const code=(pre,n,i)=>`${pre}-2026-${String(n-i).padStart(5,'0')}`;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,n));
  const total=(rows,col,vals,match)=>rows.reduce((s,_,i)=>s+(!match||match(plain(rows[i][col]))?vals[i]:0),0);
  const count=(rows,col,v)=>rows.filter(r=>plain(r[col])===v).length;
  const set=(key,rows,stats)=>{LISTS[key].rows=()=>rows.map(r=>[...r]);if(stats)LISTS[key].stats.forEach((s,i)=>s[2]=stats[i])};
  const money2=v=>v<0?`<span style="color:var(--red)">${egp(v)}</span>`:egp(v);

  const customers=many(46,i=>{const n=i<who.length?who[i]:`عميل تجريبي ${i}`;const type=pick(['تجاري','تجاري','فردي','غير ربحي','حكومي'],i);
    return [n,n,pick(people,i),pick(['تجاري','جملة','تجزئة','عملاء مميزون'],i),`<bdi dir="ltr">+2010${String(12345678+i*3791).slice(0,8)}</bdi>`,`client${i+1}@example.com`,tg(pick(['يدوي','متجر إلكتروني','نقطة بيع'],i)),type]});
  set('customers',customers,[46,46,46-count(customers,7,'فردي'),count(customers,7,'فردي')]);

  const qa=many(28,amount);
  const q=many(28,(i,n)=>[code('QTN',n,i),cust(pick(who,i)),st(pick(['مفتوح','مطلوبة','مسودة','مفتوح','مفقودة','ملغي'],i)),date(i),later(i),egp(qa[i])]);
  set('quotations',q,[egp(total(q,2,qa)),count(q,2,'مفتوح'),count(q,2,'مطلوبة'),count(q,2,'مفقودة')]);

  const oa=many(31,amount);
  const o=many(31,(i,n)=>{const s=pick(['للتسليم والفوترة','مكتمل','للفوترة','للتسليم','مكتمل','مسودة','ملغي'],i);const done=s==='مكتمل';
    return [code('SAL-ORD',n,i),cust(pick(who,i+2)),st(s),tg(pick(['يدوي','متجر إلكتروني'],i)),date(i),later(i),egp(oa[i]),done||s==='للفوترة'?'100%':'0%',done||s==='للتسليم'?'100%':'0%']});
  set('orders',o,[egp(total(o,2,oa)),count(o,2,'للتسليم'),count(o,2,'للفوترة'),count(o,2,'مكتمل')]);

  const da=many(18,amount);
  const dn=many(18,(i,n)=>{const s=pick(['للفوترة','مكتمل','مكتمل','مسودة','مرتجع','ملغي'],i);
    return [code('MAT-DN',n,i),cust(pick(who,i+4)),st(s),tg('يدوي'),date(i),egp(da[i]),s==='مكتمل'?'100%':'0%']});
  set('delivery-notes',dn,[egp(total(dn,2,da)),count(dn,2,'للفوترة'),count(dn,2,'مكتمل'),count(dn,2,'مرتجع')]);

  const ia=many(42,i=>i%9===1?-amount(i):amount(i));
  const inv=many(42,(i,n)=>{const s=ia[i]<0?'مرتجع':pick(['غير مسدد','مدفوعة','متأخر السداد','مسدد جزئياً','مدفوعة','مسودة','ملغي'],i);
    const left=['غير مسدد','متأخر السداد'].includes(s)?ia[i]:s==='مسدد جزئياً'?ia[i]/2:0;
    return [code('ACC-SINV',n,i),pick(who,i),st(s),tg(pick(['يدوي','متجر إلكتروني','نقطة بيع'],i)),date(i),later(i),money2(ia[i]),egp(left)]});
  const sumIf=s=>egp(total(inv,2,ia,x=>x===s));
  set('invoices',inv,[egp(total(inv,2,ia,x=>!['مسودة','ملغي'].includes(x))),sumIf('مسودة'),sumIf('متأخر السداد'),sumIf('مدفوعة'),egp(Math.abs(total(inv,2,ia,x=>x==='مرتجع')))]);

  const cr=many(9,(i,n)=>{const s=pick(['مرتجع','مرتجع','مسودة'],i);return [code('ACC-SINV',200+n,i),cust(pick(who,i+1)),code('ACC-SINV',100+n,i),st(s),date(i),money2(-amount(i))]});
  set('credit-notes',cr,[egp(cr.reduce((s,_,i)=>s+amount(i),0)),count(cr,3,'مسودة'),count(cr,3,'مرتجع')]);

  const reps=people.map((n,i)=>[`SP-${String(i+1).padStart(3,'0')}`,n,pick(['Sales Team','فريق القاهرة','فريق الإسكندرية'],i),'فردي',st(i===4?'معطل':'مفعّل')]);
  set('sales-persons',reps,[reps.length,count(reps,4,'مفعّل'),reps.length,3]);
  LISTS['sales-persons'].pillCol=4;

  set('loyalty-programs',[['LP-001','LP-001','برنامج النقاط الذهبية','مستوى واحد','1 يناير 2026','31 ديسمبر 2026'],['LP-002','LP-002','عملاء الجملة','متعدد المستويات','1 مارس 2026',''],['LP-003','LP-003','عروض المواسم','مستوى واحد','1 نوفمبر 2026','31 يناير 2027']]);

  const teams=[['Sales Team','الفريق الرئيسي','لا يوجد قائد','—'],['فريق القاهرة','تابع لـ Sales Team',people[0],'3'],['فريق الإسكندرية','تابع لـ Sales Team',people[2],'2'],['فريق الصعيد','تابع لـ Sales Team',people[3],'1']];
  const teamRows=teams.map(([a,b,c,d])=>`<tr><td class="k">${a}<small>${b}</small></td><td>${c}</td><td>${d}</td><td>${btn('تعديل','pencil','','data-modal="team"')}</td></tr>`).join('');
  const base=PAGES['sales-teams'].html;
  PAGES['sales-teams'].html=()=>base().replace(/<tbody>.*<\/tbody>/,`<tbody>${teamRows}</tbody>`);

  const exp=[['بنزين سيارة التوزيع',0,450,'بانتظار الموافقة'],['رسوم طريق',1,120,'بانتظار الموافقة'],['صيانة سريعة',2,800,'بانتظار الموافقة'],['مصاريف تحميل',3,300,'معتمد'],['انتقالات',5,95,'معتمد'],['ضيافة عميل',0,1250,'مرفوض']];
  const expTable=all=>`<div class="tw" style="margin-top:12px"><table style="min-width:620px"><thead><tr><th>البيان</th><th>المندوب</th><th>التاريخ</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody>${exp.filter(e=>all||e[3]==='بانتظار الموافقة').map(([a,w,v,s],i)=>`<tr><td class="k">${a}</td><td>${people[w]}</td><td>${date(i)}</td><td>${egp(v)}</td><td>${st(s)}</td></tr>`).join('')}</tbody></table></div>`;
  PAGES['rep-expenses'].html=()=>`<div class="ptitle"><h2>مصروفات المناديب</h2></div>
    <div class="note">يسجل المندوب المصروف الذي دفعه من نقديته مع صورة الإيصال. ما يزيد عن الحد ينتظر موافقة مراجع النقدية.</div>
    <div class="card sec"><div class="pills"><button class="on" data-exp="wait">في انتظار الموافقة</button><button data-exp="all">الكل</button></div><div id="exp">${expTable(false)}</div></div>`;
  window.showExpenses=all=>$('#exp').innerHTML=expTable(all);
})();

/* ============================================================
   قسم المشتريات
   تنبيه للمبرمج: هذه الشاشات لم تظهر في أي فيديو.
   بُنيت قياساً على شاشات المبيعات، فتُراجع أعمدتها وحقولها على البرنامج الأصلي.
   ============================================================ */
const BUY_ROUTES={'الموردون':'suppliers','أوامر الشراء':'purchase-orders','إذونات الاستلام':'receipts','فواتير المشتريات':'purchase-invoices','إشعارات مدينة':'debit-notes','مصروفات نقدية':'cash-expense','إعدادات المشتريات':'buy-config'};
(()=>{
  const SEC='المشتريات';
  Object.assign(STATUS,{'للاستلام والفوترة':'violet','للاستلام':'blue'});
  const vendors=['المورد الأول للتجارة','شركة المورد الثاني','مصنع المورد الثالث','مؤسسة المورد الرابع','المورد الخامس','شركة المورد السادس للاستيراد والتصدير والتوزيع على مستوى الجمهورية','المورد السابع','مطبعة المورد الثامن','المورد التاسع','شركة المورد العاشر'];
  const pick=(a,i)=>a[i%a.length];
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,n));
  const MON=['أكتوبر','نوفمبر','ديسمبر'];
  const day=(base,i)=>{const d=new Date(2026,11,base-i*2);return `${d.getDate()} ${MON[d.getMonth()-9]} 2026`};
  const code=(pre,n,i)=>`${pre}-2026-${String(n-i).padStart(5,'0')}`;
  const amount=i=>i===2?876540.25:((i*6131)%89+4)*175;
  const sum=(rows,col,vals,ok)=>rows.reduce((s,r,i)=>s+(!ok||ok(plain(r[col]))?vals[i]:0),0);
  const count=(rows,col,v)=>rows.filter(r=>plain(r[col])===v).length;
  const red=v=>`<span style="color:var(--red)">${egp(v)}</span>`;
  const list=(key,def,rows)=>LISTS[key]={...def,sec:SEC,rows:()=>rows.map(r=>[...r])};

  const sup=many(32,i=>{const n=i<vendors.length?vendors[i]:`مورد تجريبي ${i}`;const type=pick(['شركة','شركة','فرد'],i);
    return [n,pick(['مواد خام','تعبئة وتغليف','خدمات','أجهزة'],i),type,'مصر',`<bdi dir="ltr">+2011${String(23456789+i*4127).slice(0,8)}</bdi>`,`supplier${i+1}@example.com`,st(i%11===7?'معطل':'مفعّل')]});
  list('suppliers',{t:'الموردون',add:'مورد جديد',addTo:'suppliers/new',io:1,pills:['مفعّل','معطل'],pillCol:6,
    stats:[['users','violet',sup.length,'إجمالي الموردين'],['circle-check','green',count(sup,6,'مفعّل'),'الموردون النشطون'],['building-2','blue',count(sup,2,'شركة'),'موردو الشركات'],['user-check','orange',count(sup,2,'فرد'),'الموردون الأفراد']],
    cols:[['اسم المورد',230],['مجموعة الموردين',140],['النوع',90],['الدولة',90],['رقم الموبايل',140],['البريد الإلكتروني',190],['الحالة',100]]},sup);

  const pa=many(27,amount);
  const po=many(27,(i,n)=>{const s=pick(['للاستلام والفوترة','مكتمل','للفوترة','للاستلام','مكتمل','مسودة','ملغي'],i);
    return [code('PUR-ORD',n,i),pick(vendors,i),st(s),day(8,i),day(22,i),egp(pa[i]),s==='مكتمل'||s==='للفوترة'?'100%':'0%',s==='مكتمل'||s==='للاستلام'?'100%':'0%']});
  list('purchase-orders',{t:'أوامر الشراء',add:'أمر شراء جديد',io:1,date:1,pills:['مسودة','للاستلام والفوترة','للفوترة','للاستلام','مكتمل','ملغي'],pillCol:2,
    stats:[['banknote','violet',egp(sum(po,2,pa)),'الإجمالي'],['package','orange',count(po,2,'للاستلام'),'للاستلام'],['file-text','red',count(po,2,'للفوترة'),'للفوترة'],['circle-check','green',count(po,2,'مكتمل'),'مكتمل']],
    cols:[['رقم الأمر',180],['المورد',200],['الحالة',140],['التاريخ',130],['تاريخ الاستلام',130],['المبلغ',130],['نسبة الاستلام',110],['نسبة الفوترة',100]]},po);

  const ra=many(19,i=>amount(i+3));
  const rc=many(19,(i,n)=>{const s=pick(['للفوترة','مكتمل','مكتمل','مسودة','مرتجع','ملغي'],i);
    return [code('MAT-PRE',n,i),pick(vendors,i+2),st(s),'المخزن الرئيسي',day(8,i),egp(ra[i]),s==='مكتمل'?'100%':'0%']});
  list('receipts',{t:'إذونات الاستلام',add:'جديد',io:1,date:1,pills:['مسودة','للفوترة','مكتمل','ملغي','مرتجع'],pillCol:2,
    stats:[['banknote','violet',egp(sum(rc,2,ra)),'إجمالي الاستلامات'],['file-text','orange',count(rc,2,'للفوترة'),'للفوترة'],['circle-check','green',count(rc,2,'مكتمل'),'مكتملة'],['rotate-ccw','red',count(rc,2,'مرتجع'),'مرتجعات']],
    cols:[['الاسم',180],['المورد',200],['الحالة',110],['المستودع',130],['التاريخ',130],['الإجمالي',130],['نسبة الفوترة',100]]},rc);

  const va=many(36,i=>i%9===4?-amount(i):amount(i));
  const pi=many(36,(i,n)=>{const s=va[i]<0?'مرتجع':pick(['غير مسدد','مدفوعة','متأخر السداد','مسدد جزئياً','مدفوعة','مسودة','ملغي'],i);
    const left=['غير مسدد','متأخر السداد'].includes(s)?va[i]:s==='مسدد جزئياً'?va[i]/2:0;
    return [code('ACC-PINV',n,i),pick(vendors,i+1),st(s),`<bdi dir="ltr">SUP-${4100+i}</bdi>`,day(8,i),day(22,i),va[i]<0?red(va[i]):egp(va[i]),egp(left)]});
  const when=s=>egp(sum(pi,2,va,x=>x===s));
  list('purchase-invoices',{t:'فواتير المشتريات',add:'فاتورة جديدة',date:1,pills:['مسودة','غير مسدد','متأخر السداد','مسدد جزئياً','مدفوعة','ملغي'],pillCol:2,
    stats:[['banknote','violet',egp(sum(pi,2,va,x=>!['مسودة','ملغي'].includes(x))),'إجمالي المشتريات'],['file-text','orange',when('مسودة'),'مسودة'],['circle-alert','red',when('متأخر السداد'),'متأخرة'],['circle-check','green',when('مدفوعة'),'المسدد'],['rotate-ccw','red',egp(Math.abs(sum(pi,2,va,x=>x==='مرتجع'))),'المرتجع']],
    cols:[['رقم الفاتورة',180],['المورد',200],['الحالة',120],['رقم فاتورة المورد',130],['التاريخ',130],['تاريخ الاستحقاق',130],['المبلغ',130],['المتبقي',120]]},pi);

  const na=many(8,i=>amount(i+5));
  const dn=many(8,(i,n)=>[code('ACC-PINV',300+n,i),pick(vendors,i+3),code('ACC-PINV',100+n,i),st(i%3===2?'مسودة':'مرتجع'),day(8,i),red(-na[i])]);
  list('debit-notes',{t:'إشعارات مدينة',date:1,pills:['مسودة','مرتجع','ملغي'],pillCol:3,
    stats:[['banknote','violet',egp(na.reduce((a,b)=>a+b,0)),'إجمالي الإشعارات المدينة'],['file-text','orange',count(dn,3,'مسودة'),'مسودة'],['circle-check','green',count(dn,3,'مرتجع'),'معتمد']],
    cols:[['رقم الإشعار',180],['المورد',200],['مرتجع مقابل',180],['الحالة',100],['التاريخ',130],['المبلغ',130]]},dn);

  PAGES['suppliers/new']={t:'مورد جديد',up:'suppliers',sec:SEC,html:()=>`${formHead('مورد جديد',btn('حفظ','save','p','data-act="save"'))}
    <div class="card sec"><div class="top"><h4>المعلومات الأساسية</h4><div class="pills"><button class="on" data-kind="company">شركة</button><button data-kind="person">فرد</button></div></div>
    <div class="cols" style="--n:3"><div data-company>${field('اسم الشركة',input('اسم الشركة'),1)}</div>${field('مجموعة الموردين',select2(['مواد خام','تعبئة وتغليف','خدمات']))}${field('الدولة',select2(['*مصر','السعودية']))}</div></div>
    <div class="card sec"><h4>تفاصيل الاتصال</h4><div class="cols">${field('الاسم الأول',input('الاسم الأول'),1)}${field('اسم العائلة',input('اسم العائلة'))}${field('البريد الإلكتروني',input('email@example.com','','type="email"'))}${field('رقم الموبايل',phone(),1)}</div></div>
    ${fold('العنوان','اختياري',`<div class="cols">${field('العنوان',input('الشارع والمبنى'))}${field('المدينة',input('المدينة'))}</div>`)}
    <div class="card sec"><h4>الضريبة والدفع</h4><div class="cols" style="--n:3">${field('الرقم الضريبي',input('رقم التعريف الضريبي'))}${field('شروط الدفع',select2(['الدفع عند التسليم','صافي 15 يوم','صافي 30 يوم']))}</div></div>`};

  PAGES['cash-expense']={t:'مصروفات نقدية',back:'suppliers',sec:SEC,html:()=>`<div style="width:min(480px,100%);margin:0 auto;display:flex;flex-direction:column;gap:14px">${formHead('مصروف نقدي','','مصروف سريع — مدفوع فوراً')}
    <div class="card sec" style="display:flex;flex-direction:column;gap:14px">${field('المبلغ',`<div class="phone"><span>EGP</span>${input('0.00','','inputmode="decimal" style="font-size:15px;font-weight:700"')}</div>`,1)}
    <div class="cols">${field('حساب المصروف',select2(['إيجار','مرافق','مستلزمات مكتبية','مواصلات'],'اختر حساباً...'),1)}${field('تم الدفع من',select2(['النقد في الصندوق','البنك'],'اختر حساباً...'),1)}${field('التاريخ',input('','2026-12-08','type="date"'),1)}${field('المورد',select2(vendors,'اختياري'))}</div>
    ${field('طريقة الدفع',select2(['*نقدي','تحويل بنكي','شيك']))}${field('الوصف','<textarea class="ctl" placeholder="مثلاً: مستلزمات مكتب، مواصلات..."></textarea>')}
    <div>${btn('تسجيل المصروف','zap','p','data-act="expense"')}</div></div></div>`};
  ACT.expense=()=>{if(validate(scr()))toast('✓ تم تسجيل المصروف (تجريبي)')};

  PAGES['buy-import']={t:'استيراد',up:'suppliers',sec:SEC,html:PAGES['import'].html};

  const cards=[['users','مجموعات الموردين','عرض وإدارة مجموعات الموردين.'],['calendar','شروط الدفع','عرض وإدارة شروط الدفع.'],['calendar','قواعد شروط الدفع','عرض وإدارة قواعد شروط الدفع.','payment-term-rules'],['circle-dollar-sign','قوائم أسعار الشراء','عرض وإدارة قوائم الأسعار.'],['file-text','الشروط والأحكام','عرض وإدارة الشروط والأحكام.'],['file-text','قوالب أوامر الشراء','عرض وإدارة قوالب الطباعة.']];
  PAGES['buy-config']={t:'الإعدادات والبيانات الأساسية',sec:SEC,html:()=>`<div class="card sec phead"><div class="ptitle"><span class="chip violet">${icon('shopping-bag')}</span><div><h2>إعدادات المشتريات</h2><small>إدارة إعدادات الوحدة وبياناتها الأساسية من مكان واحد.</small></div></div><div class="sbox" style="margin:0;max-width:240px">${icon('search')}<input id="cfgq" placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div></div>
    <h3>البيانات الأساسية <span class="count">${cards.length}</span></h3><div class="cards3">${cards.map(mcard).join('')}</div>`};
})();


/* ===== أقسام أُضيفت من فيديوهات الدفعة الأولى (محاسبة، مخزون، مالية، نقاط بيع، أسطول، موارد بشرية، تصنيع، مشاريع، أصول) ===== */
(()=>{
const S={acc:'المحاسبة',inv:'المخزون',pos:'نقاط البيع',fin:'المالية',fleet:'إدارة الأسطول',hr:'الموارد البشرية',mfg:'التصنيع',prj:'المشاريع',ast:'الأصول',md:'بيانات رئيسية',buy:'المشتريات'};
Object.assign(STATUS,{'قيد الانتظار':'orange','مفتوح':'blue','ملغي':'red','مجموعة':'orange','مركز تكلفة':'violet','مفعّل':'green'});
const R=(sec,key,def,rows)=>LISTS[key]={...def,sec,imp:'imp-'+key,rows:()=>rows.map(r=>[...r])};
const P=(sec,key,t,html,rest={})=>PAGES[key]={t,sec,html,...rest};
const imp=(sec,key)=>PAGES['imp-'+key]={t:'استيراد',up:key,sec,html:PAGES['import'].html};
const route=(sec,map)=>{ROUTES2[sec]=map;CFG2[sec]=Object.values(map)[0]};
const num=v=>v.toLocaleString('en-US',{minimumFractionDigits:2});
const badge='<span class="unsaved" hidden>تغييرات غير محفوظة</span>';
const form=(title,up,sec,cards,opt={})=>`<div data-form>${formHead(title,(opt.pre||'')+badge+btn(opt.save||'حفظ','save','p',`data-act="save" ${opt.dis?'disabled':''}`))}${opt.note?`<div class="note" style="margin-bottom:14px">${opt.note}</div>`:''}${opt.steps||''}${cards.map(([t,n,fs])=>`<div class="card sec" style="margin-bottom:14px">${t?`<h4>${t}</h4>`:''}<div class="cols" style="--n:${n}">${fs.map(([l,c,r])=>field(l,c,r)).join('')}</div></div>`).join('')}</div>`;
const dt=(v='')=>input('اختر تاريخ...',v,'type="date"');
const sel=(ph='اختر...',o=[])=>select2(o,ph);
const sets=(sec,title,sub,active,body)=>`<div class="phead" style="margin-bottom:6px"><div class="ptitle"><div><h2>${title}</h2><small>${sub}</small></div></div></div><div class="set"><nav class="card setnav"><div class="sbox" style="margin:0 0 8px">${icon('search',14)}<input placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div>${['معلومات الشركة','المبيعات','المشتريات','المخزون','التصنيع','الأسطول','قوالب الضرائب','إعدادات الحسابات','إعدادات حسابات الشركة','المستخدمون'].map(x=>`<button data-act="unseen" class="${x===active?'on':''}">${x}</button>`).join('')}</nav><div class="setbody">${body}</div></div>`;

/* ---------- المحاسبة ---------- */
const je=[['00009','قيد نقدي','8 ديسمبر 2026',5000,'الدفع: نقدا','مسودة'],['00008','قيد يومية','5 ديسمبر 2026',1800,'شراء أدوات مكتبية نقدًا','معتمد'],['00007','قيد يومية','2 ديسمبر 2026',450,'مصاريف بنكية','معتمد'],['00006','قيد يومية','30 نوفمبر 2026',48000,'مرتبات شهر نوفمبر','معتمد'],['00005','قيد يومية','25 نوفمبر 2026',7500,'إعلانات على وسائل ا...','معتمد'],['00004','قيد يومية','10 نوفمبر 2026',3200,'مصروفات كهرباء ومياه','معتمد'],['00003','قيد يومية','31 أكتوبر 2026',25000,'إيداع نقدي في البنك','معتمد'],['00002','قيد يومية','15 أكتوبر 2026',15000,'تحصيل نقدي من عم...','معتمد'],['00001','قيد يومية','30 سبتمبر 2026',9000,'سداد إيجار المكتب ل...','معتمد']];
R(S.acc,'journal-entries',{t:'قيود اليومية',add:'قيد يومية جديد',io:1,date:1,pills:['مسودة','معتمد','ملغي'],pillCol:7,
 stats:[['banknote','violet',egp(109950),'إجمالي المدين'],['file-text','blue',1,'مسودة'],['circle-check','green',8,'معتمد'],['circle-x','',0,'ملغي']],
 cols:[['رقم القيد',170],['النوع',110],['التاريخ',120],['رقم المرجع',130],['إجمالي المدين',130],['إجمالي الدائن',130],['البيان',190],['الحالة',100]]},
 je.map(([n,t,d,v,b,s])=>['ACC-JV-2026-'+n,tg(t),d,'',egp(v),egp(v),b,st(s)]));
imp(S.acc,'journal-entries');
const cc=[['المحاسبة'],['خدمة العملاء'],['الموارد البشرية'],['تقنية المعلومات'],['الشؤون القانونية'],['مركز التكلفة الرئيسي'],['الإدارة'],['التسويق'],['التشغيل']];
P(S.acc,'cost-centers','مراكز التكلفة',()=>`<div class="phead"><div class="ptitle"><h2>مراكز التكلفة</h2><span class="count">${cc.length+1}</span></div><div class="acts">${btn('طي الكل','','','data-act="ccfold"')}${btn('مركز تكلفة جديد','plus','p','data-act="unseen"')}</div></div>
 <div class="bar2" style="margin:14px 0"><div class="sbox">${icon('search',14)}<input placeholder="بحث..." aria-label="بحث"></div></div>
 <div class="tw"><table style="min-width:640px"><thead><tr><th style="width:320px">الاسم</th><th>الشركة</th><th style="width:130px">النوع</th></tr></thead><tbody><tr><td class="k"><span class="chev" data-act="ccfold">${icon('chevron-down',12)}</span> <b>Manzuma ERP</b> ${icon('folder-kanban',13)}</td><td>Elsharkawy</td><td>${tg('مجموعة','orange')}</td></tr>${cc.map(([n])=>`<tr data-cc><td style="padding-inline-start:34px">${icon('target',12)} ${n}</td><td>Elsharkawy</td><td>${tg('مركز تكلفة','violet')}</td></tr>`).join('')}</tbody></table></div>`);
ACT.ccfold=()=>{const h=$$('[data-cc]');const hide=!h[0].hidden;h.forEach(r=>r.hidden=hide)};
R(S.acc,'dunning',{t:'خطابات المطالبة',add:'إشعار تحصيل جديد',date:1,
 cols:[['الاسم',160],['التاريخ',120],['العميل',160],['المبلغ المستحق',130],['رسوم التحصيل',120],['Dunning Amount',130],['الحالة',100]]},[]);
route(S.acc,{'قيود اليومية':'journal-entries','مراكز التكلفة':'cost-centers','خطابات المطالبة':'dunning'});

/* ---------- المخزون ---------- */
R(S.inv,'warehouses',{t:'المستودعات',add:'مستودع جديد',pills:['عبور','مرتجعات','تالف'],pillCol:1,
 stats:[['boxes','violet',7,'إجمالي المستودعات'],['circle-check','green',6,'مستودعات نشطة'],['clock','blue',1,'مجموعات'],['ban','red',0,'معطلة']],
 cols:[['الاسم',210],['النوع',110],['مجموعة',100],['الشركة',160]]},
 [['بضائع في الطريق','عبور'],['منتجات تامة',''],['تحت التصنيع',''],['المخزن',''],['جميع المستودعات','','✓'],['المرتجعات',''],['بضائع تالفة','']].map(([n,t,g])=>[n,t,g?'<span style="color:var(--green)">✓</span>':'○','Elsharkawy']));
R(S.inv,'stock-entries',{t:'الأذون المخزنية',add:'إنشاء',io:1,date:1,pills:['مسودة','معتمد','متوقف','ملغي'],pillCol:5,
 stats:[['layout-list','violet',3,'طلبات المواد'],['arrow-up-down','blue',1,'حركات المخزون'],['file-text','orange',0,'مسودة'],['circle-check','green',4,'معتمد']],
 cols:[['المستند',190],['نوع الإذن',120],['التاريخ',120],['المصدر / الهدف',130],['نسبة الطلب',100],['الحالة',120]]},
 [['MAT-MR-2026-00003','طلب مواد','شراء','3 ديسمبر 2026','—','0%','قيد الانتظار'],['MAT-MR-2026-00002','طلب مواد','شراء','23 نوفمبر 2026','—','0%','قيد الانتظار'],['MAT-MR-2026-00001','طلب مواد','شراء','9 نوفمبر 2026','—','0%','قيد الانتظار'],['MAT-STE-2026-00001','حركة مخزون','إذن إضافة','8 ديسمبر 2026','المخزن','—','معتمد']]
 .map(([n,k,t,d,s,p,x])=>[`${n}<small>${k}</small>`,t,d,s,p,st(x)]));
imp(S.inv,'stock-entries');
R(S.inv,'reconciliation',{t:'تسوية المخزون',add:'تسوية مخزون جديدة',date:1,cols:[['الاسم',190],['التاريخ',130],['الغرض',150],['المستودع',150],['المبلغ',130],['الحالة',110]]},
 [['MAT-RECO-2026-00001','8 ديسمبر 2026','تسوية مخزون','','<bdi dir="ltr">+3015.00</bdi> ج.م','معتمد']].map(r=>[...r.slice(0,5),st(r[5])]));
P(S.inv,'stock-count','الجرد',()=>`<div style="max-width:620px;margin:0 auto"><div class="stepper">${['الإعداد','عد الأصناف','المراجعة','الإرسال'].map((x,i)=>`<span class="${i?'':'on'}"><i>${i+1}</i>${x}</span>`).join('')}</div>
 <div class="ptitle" style="margin:18px 0 14px"><div><h2>جرد المخزون</h2><small>عد وتسوية المخزون الفعلي بسهولة</small></div></div>
 <div class="card sec" data-form><div class="cols" style="--n:3">${field('المستودع',sel('اختر...',['المخزن','المنتجات التامة']),1)}${field('تاريخ الجرد',dt('2026-12-08'))}${field('حساب فروقات الجرد',sel('اختر...',['*تسوية مخزون']),1)}</div>
 <div class="note" style="margin-top:14px;display:flex;justify-content:space-between;align-items:center"><span><b>وضع العد الأعمى</b><br><small class="mut">إخفاء الكميات المتوقعة أثناء العد للحصول على نتائج أدق</small></span>${sw('',1)}</div></div>
 <div class="acts" style="margin-top:14px">${btn('بدء الجرد','','p','data-act="countgo"')}${btn('العودة للقائمة','','','data-go="stock-entries"')}</div></div>`);
ACT.countgo=()=>{if(validate(scr()))toast('بدأ الجرد (تجريبي)')};
route(S.inv,{'المستودعات':'warehouses','الأذون المخزنية':'stock-entries','تسوية المخزون':'reconciliation','الجرد':'stock-count'});

/* ---------- المالية ---------- */
const bank=[['11101','النقد في الصندوق','14,585.00-'],['11102','صندوق المصروفات النثرية','17,050.00']];
P(S.fin,'bank-accounts','الحسابات البنكية والخزائن',()=>`<div class="phead"><div class="ptitle"><h2>الحسابات البنكية والخزائن</h2><span class="count">2</span></div><div class="acts">${btn('إضافة حساب','plus','p','data-act="unseen"')}</div></div>
 <div class="bar2" style="margin:14px 0"><div class="sbox">${icon('search',14)}<input placeholder="بحث..." aria-label="بحث"></div><div class="pills"><button class="on">الكل</button><button>حساب بنكي</button><button>خزينة أو نقدية</button></div></div>
 ${bank.map(([c,n,v])=>`<div class="card sec bankc"><div class="row1"><span class="chip violet">${icon('landmark',14)}</span><div><b>${c} - ${n} - ELS</b> ${tg('خزينة أو نقدية','green')}<small>Cash and Cash Equivalents - ELS - ${c.slice(0,3)}00</small></div><div class="acts">${btn('تعديل','','','data-act="unseen"')}${btn('عرض الحساب','','','data-act="unseen"')}</div></div><div class="kv"><span>رصيد الدفتر</span><b><bdi dir="ltr">${v}</bdi> جنيه مصري</b></div><div class="kv"><span>معرّف الحساب</span><b>${c}</b></div></div>`).join('')}`);
R(S.fin,'beneficiaries',{t:'المستفيدون',add:'مستفيد جديد',pills:['عميل','مورد','موظف'],pillCol:4,cols:[['المعرف',120],['نوع الطرف',110],['الطرف',150],['اسم المستفيد',170],['البنك',140],['رقم الآيبان',170]],
 emptyHTML:()=>`<div class="empty2"><span class="chip">${icon('building-2',18)}</span><b>لا يوجد مستفيدون بعد</b>أضف مستفيدين للتحويلات البنكية والمدفوعات.<div style="margin-top:14px">${btn('إضافة مستفيد','plus','p','data-act="unseen"')}</div></div>`},[]);
R(S.fin,'payment-orders',{t:'أوامر الدفع',add:'أمر دفع جديد',cols:[['الاسم',160],['التاريخ',120],['نوع أمر الدفع',150],['الشركة',150],['الحساب البنكي للشركة',200]]},[]);
R(S.fin,'employee-custody',{t:'عهد الموظفين',add:'إضافة عهدة',pills:['مسودة','غير مسدد','مدفوعة','مطالب به','قيادة','مسوّاة جزئياً ومعادة','ملغي'],pillCol:6,cols:[['كود العهدة',130],['الموظف',150],['نوع العهدة',130],['المبلغ',120],['التاريخ',120],['تاريخ الاستحقاق المتوقع',170],['الحالة',100]]},[]);
P(S.fin,'bank-recon','التسوية البنكية',()=>`<div class="phead"><div class="ptitle"><div><h2>مطابقة الحسابات البنكية</h2><small>تسوية حركات كشف الحساب مع قيود المحاسبة</small></div></div></div><div class="card sec" style="margin:14px 0"><div class="cols" style="--n:3">${field('الحساب البنكي',sel('بحث...'))}${field('من تاريخ',dt('2026-11-30'))}${field('إلى تاريخ',dt('2026-12-08'))}</div><div style="margin-top:14px">${btn('استرجاع الحركات','search','p','data-act="unseen"')}</div></div><div class="empty2"><span class="chip">${icon('rotate-ccw',18)}</span>اختر حساباً بنكياً لبدء المطابقة.<div style="margin-top:12px">${btn('حساب بنكي جديد','','','data-act="unseen"')}</div></div>`);
P(S.fin,'payment-recon','تسوية المدفوعات',()=>`<div class="phead"><div class="ptitle"><div><h2>تسوية المدفوعات</h2><small>تخصيص المدفوعات المعلقة مقابل الفواتير المستحقة</small></div></div></div><div class="card sec" style="margin:14px 0"><div class="cols" style="--n:4">${field('الشركة',sel('بحث...'),1)}${field('نوع الطرف',sel('اختر...',['عميل','مورد']),1)}${field('الطرف',sel('بحث...'),1)}${field('حساب المدينون',sel('بحث...'),1)}${field('من تاريخ',dt('2026-11-30'),1)}${field('إلى تاريخ',dt('2026-12-08'))}</div><div style="margin-top:14px">${btn('استرجاع القيود غير المسواة','search','p','data-act="unseen"')}</div></div><div class="empty2"><span class="chip">${icon('arrow-up-down',18)}</span>اختر الشركة ونوع الطرف والطرف لاسترجاع القيود.</div>`);
route(S.fin,{'الحسابات البنكية والخزائن':'bank-accounts','المستفيدون':'beneficiaries','أوامر الدفع':'payment-orders','عهد الموظفين':'employee-custody','التسوية البنكية':'bank-recon','تسوية المدفوعات':'payment-recon'});

/* ---------- نقاط البيع ---------- */
const pr=[['ITM-001','زيت طعام 5 لتر (تجريبي)',185,444],['ITM-002','أرز مصري 10 كجم (تجريبي)',240,207],['ITM-008','حبر طابعة ليزر (تجريبي)',450,40],['','كرسي مكتب (تجريبي)',1800],['','حزمة تركيب وصيانة (تجريبي)',1000]];
R(S.pos,'pos-opening',{t:'قيود فتح نقطة البيع',add:'إنشاء قيود فتح نقطة البيع جديد',io:1,pills:['مفتوح','مغلق','ملغي'],pillCol:1,
 stats:[['store','violet',2,'إجمالي الجلسات'],['clock','green',1,'مفتوحة'],['circle-check','',0,'مغلقة'],['circle-x','orange',1,'ملغي']],
 cols:[['الاسم',170],['الحالة',100],['ملف نقطة البيع',200],['أمين الصندوق',160],['التاريخ',120],['بداية الفترة',120],['نهاية الفترة',120]]},
 [['POS-OPE-2026-00002','مفتوح','8 ديسمبر 2026','8 ديسمبر 2026'],['POS-OPE-2026-00001','ملغي','7 ديسمبر 2026','7 ديسمبر 2026']].map(([n,s,d,b])=>[n,st(s),'نقطة بيع تجريبية - القاهرة','saifelsheikh320...',d,b,'']));
imp(S.pos,'pos-opening');
let cart=[];
const posTot=()=>cart.reduce((s,x)=>s+x.p*x.q,0);
P(S.pos,'pos-screen','شاشة البيع',()=>{cart=[];return `<div class="phead"><div class="ptitle"><button class="b sq g" data-go="pos-opening" aria-label="رجوع">${icon('arrow-right',14)}</button><h2>شاشة البيع</h2>${tg('نقطة بيع تجريبية - القاهرة','violet')}</div><div class="acts">${btn('إغلاق الوردية','shield','','data-act="unseen"')}${btn('مرتجع','rotate-ccw','','data-act="unseen"')}<span class="mut" dir="ltr">2026/12/08 · 9:04</span></div></div>
 <div class="posg"><div><div class="bar2" style="margin:12px 0"><div class="sbox">${icon('search',14)}<input id="posq" placeholder="ابحث عن الأصناف..." aria-label="بحث"></div><div style="flex:1;max-width:240px">${sel('اختر العميل')}</div></div><div class="mut" style="margin-bottom:6px">التصنيفات</div><div class="pills" style="margin-bottom:12px"><button class="on">الكل</button></div><div class="pgrid" id="pgrid">${pr.map((x,i)=>`<button class="pcard" data-add="${i}">${x[3]!=null?`<span class="stock">${x[3]}</span>`:''}<span class="pic">${icon('package',20)}</span><span>${x[1]}</span><b>${egp(x[2])}</b></button>`).join('')}</div></div>
 <aside class="card cartp"><h4>السلة</h4><div id="cartl" class="mut" style="padding:28px 0;text-align:center">أضف أصنافاً لبدء البيع</div><div class="cfoot"><div class="kv"><span>المجموع الفرعي</span><b id="csub">0.00 ج.م</b></div><div class="kv"><span>المجموع الإجمالي</span><b id="ctot" style="font-size:15px">0.00 ج.م</b></div>${btn('الدفع','banknote','p','data-act="pay" style="width:100%;justify-content:center;margin-top:8px"')}</div></aside></div>`});
const drawCart=()=>{$('#cartl').innerHTML=cart.length?cart.map((x,i)=>`<div class="citem"><button data-rm="${i}" aria-label="حذف">✕</button><div><b>${x.n}</b><small>${egp(x.p)}</small></div><span class="qty"><button data-q="${i}|-1">−</button>${x.q}<button data-q="${i}|1">+</button></span></div>`).join(''):'أضف أصنافاً لبدء البيع';const t=egp(posTot());$('#csub').innerHTML=t;$('#ctot').innerHTML=t};
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]'),r=e.target.closest('[data-rm]'),q=e.target.closest('[data-q]');
 if(a){const x=pr[+a.dataset.add],f=cart.find(c=>c.n===x[1]);f?f.q++:cart.push({n:x[1],p:x[2],q:1});drawCart()}
 if(r){cart.splice(+r.dataset.rm,1);drawCart()}
 if(q){const [i,d]=q.dataset.q.split('|').map(Number);cart[i].q=Math.max(1,cart[i].q+d);drawCart()}});
ACT.pay=()=>{if(!cart.length)return toast('السلة فارغة');
 modal('الدفع',`<div class="cols" style="--n:1">${field('رقم الموبايل',phone())}</div><div class="kv" style="margin:10px 0"><span>المجموع الإجمالي</span><b style="font-size:17px;color:var(--pri)">${egp(posTot())}</b></div>${btn('خصم الفاتورة','','','data-act="unseen"')}<div class="cols" style="--n:2;margin-top:10px">${field('نقدي',input('', String(posTot()),'inputmode="decimal"'))}<div class="keypad">${[7,8,9,4,5,6,1,2,3].map(n=>`<button class="b">${n}</button>`).join('')}</div></div>${btn('إضافة طريقة دفع','plus','g','data-act="unseen"')}`,'إتمام الدفع')};
P(S.pos,'pos-config','إعدادات نقطة البيع',()=>sets(S.pos,'إعدادات نقطة البيع','تكوين تفضيلات نقاط البيع العامة','المبيعات',`<div class="card sec"><h4 style="border:0">نوع الفاتورة</h4><p class="mut" style="margin-bottom:12px">اختر نوع المستند الذي تنشئه شاشة البيع عند إتمام عملية البيع.</p>${[['فاتورة مبيعات','ينشئ فاتورة بيع ويعتمدها لكل عملية تحصيل. يُرحَّل المخزون والمحاسبة على الفاتورة نفسها ولا تدخل في سجلات دمج فواتير نقطة البيع.',1],['فاتورة نقطة البيع','ينشئ فاتورة بيع ويعتمدها لكل عملية تحصيل. يؤدي إغلاق الوردية إلى دمج هذه المستندات في فواتير بيع وتسجيل الأثر المحاسبي.',0]].map(([t,d,on])=>`<label class="rcard ${on?'on':''}"><input type="radio" name="inv" ${on?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}<div class="note" style="margin-top:12px">يُرحَّل وضع فاتورة البيع كل عملية بيع فوراً مع صفوف التحصيل المضمنة. أما وضع فاتورة نقطة البيع فيُرحَّل عبر عملية الإغلاق والدمج الأصلية لنقطة البيع. لا ينشئ أي من الوضعين قيود دفع منفصلة عند التحصيل.</div></div>`));
document.addEventListener('change',e=>{const r=e.target.closest('.rcard input');if(r)$$('.rcard').forEach(x=>x.classList.toggle('on',x.contains(r)))});
route(S.pos,{'شاشة البيع':'pos-screen','فتح نقطة البيع':'pos-opening','إعدادات نقاط البيع':'pos-config'});

/* ---------- الأسطول / الموارد البشرية / التصنيع / المشاريع / الأصول ---------- */
P(S.fleet,'driver-new','سائق جديد',()=>form('سائق جديد','',S.fleet,[['المعلومات الأساسية',3,[['الاسم الكامل',input('الاسم الكامل'),1],['مندوب المبيعات المرتبط',sel('بحث...')],['الحالة',sel('اختر...',['*نشط','موقوف']),1],['مندوب مبيعات',`<label class="sw" style="margin-top:6px">${sw('',0).replace(/<\/?label[^>]*>/g,'')}<span class="mut">فعّل الخيار إذا كان السائق مندوب مبيعات.</span></label>`],['رقم الموبايل',phone()],['رقم الرخصة',input('LIC-2026-0042')],['البريد الإلكتروني',input('e.g., driver@company.com','','type="email"')],['سعر الكيلومتر',`<div class="phone"><span>EGP</span>${input('0','0','inputmode="decimal"')}</div>`],['الناقل',sel('بحث...')]]]],{note:'أعدّ بيانات السائق ورخصته وحساب دخوله.'}));
P(S.hr,'employee-new','موظف جديد',()=>form('موظف جديد','',S.hr,[['المعلومات الأساسية',3,[['الاسم الأول',input('الاسم الأول'),1],['اسم العائلة',input('اسم العائلة')],['الجنس',sel('اختر...',['ذكر','أنثى']),1],['تاريخ الميلاد',dt(),1]]],['تفاصيل التوظيف',3,[['القسم',sel('اختر...',['الإدارة','المبيعات','المحاسبة']),1],['التسمية',sel('اختر...'),1],['الفرع',sel('اختر...')],['تاريخ الالتحاق',dt(),1],['نوع التوظيف',sel('اختر...',['دوام كامل','دوام جزئي','عقد']),1],['تاريخ نهاية العقد',dt(),1]]]]));
R(S.md,'job-titles',{t:'المسميات الوظيفية',add:'مسمى وظيفي جديد',cols:[['المعرف',230],['الاسم',220],['الوصف',300]]},
 [['Cashier','أمين صندوق'],['Legal Advisor','مستشار قانوني'],['Customer Service Manager','مدير خدمة العملاء'],['Customer Service Representative','ممثل خدمة العملاء'],['Secretary','سكرتير'],['Sales Representative','مندوب مبيعات'],['Project Manager','مدير مشروع'],['Marketing Manager','مدير التسويق'],['Managing Director','العضو المنتدب']].map(([a,b])=>[a,b,'']));
P(S.mfg,'item-cost','تكلفة صنف جديد',()=>`<div data-form>${formHead('تكلفة صنف جديد',btn('تحميل PDF','file-text','g','data-act="unseen"')+btn('إعادة حساب الأسعار','rotate-ccw','g','data-act="unseen"')+btn('حفظ وتحديث قائمة المواد','save','p','data-act="save" disabled'))}
 <div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:4">${field('الصنف المنتج',sel('ابحث عن صنف...'),1)}${field('كمية التشغيلة',input('','1','inputmode="decimal"'),1)}${field('عملة التكلفة',input('','','disabled'))}${field('سعر البيع',input('','0'))}</div><small class="mut">عدد الوحدات المنتجة من دفعة واحدة من هذه الوصفة</small></div>
 <div class="card sec"><h4>تكلفة الوحدة</h4><div class="stats" style="margin-bottom:12px">${[['المواد',0],['الأجور والتشغيل',0],['مصاريف أخرى',0],['تكلفة الوحدة',0,1]].map(([l,v,on])=>`<div class="card stat" style="${on?'border-color:var(--pri)':''}"><b>${num(v)}</b><span class="l">${l}</span></div>`).join('')}</div><div class="cols" style="--n:3">${field('الهامش المستهدف (%)',input('','20'))}<div class="kv"><span>هامش الربح</span><b>0.00</b></div><div class="kv"><span>إجمالي التشغيلة</span><b>0.00</b></div></div></div></div>`);
const steps=['تعريف المشروع','تحديد مواعيد التسليم','اختيار الفريق','الحفظ وتخطيط المهام'];
P(S.prj,'project-new','مشروع جديد',()=>form('مشروع جديد','',S.prj,[['المعلومات الأساسية',3,[['اسم المشروع',input('اسم المشروع','مشروع تجريبي'),1],['الحالة',sel('اختر...',['*مفتوح','مكتمل','ملغي'])],['شركة',sel('اختر...',['*Elsharkawy'])],['نوع المشروع',sel('اختر...')],['المشروع الرئيسي',sel('اختر...')],['الأولوية',sel('اختر...',['منخفضة','*متوسطة','عالية'])],['العميل',sel('اختر...')],['تاريخ البداية',dt()],['تاريخ النهاية',dt()],['قالب المشروع',sel('اختر...')]]]],{note:'حدّد العميل والمواعيد وهدف التسليم. نظّم المراحل بمهام مجمّعة ثم أضف أعمالاً قابلة للإسناد. يناسب المشاريع الخدمية والإنشائية والداخلية.',steps:`<div class="stepper cards">${steps.map((x,i)=>`<span class="${i<1?'done':i==1?'on':''}"><i>${i<1?'✓':i+1}</i>${x}</span>`).join('')}</div>`}));
P(S.ast,'asset-new','أصل جديد',()=>form('أصل جديد','',S.ast,[['المعلومات الأساسية',3,[['اسم الأصل',input('اسم الأصل'),1],['رمز الصنف',sel('اختر...'),1],['الموقع',sel('اختر...'),1],['الحارس',sel('اختر...')],['القسم',sel('اختر...')],['حساب الإهلاك','<label class="sw"><input type="checkbox"></label>']]],['تفاصيل الشراء',3,[['تاريخ الشراء',dt('2026-12-08'),1],['مبلغ الشراء الإجمالي',input('0','0')],['المورد',sel('اختر...')],['مركز التكلفة',sel('اختر...')],['تاريخ متاح للاستخدام',dt()]]]]));
P(S.fleet,'fleet-config','الإعدادات',()=>sets(S.fleet,'الإعدادات','استخدم هذه الإعدادات لتحديد افتراضيات الشركة والتحكم في سلوك المبيعات والمشتريات والمخزون والموافقات والصلاحيات والأتمتة.','الأسطول',`<div class="note" style="margin-bottom:14px"><b>الأسطول</b><br><small class="mut">حدّد طريقة قفل رحلات الأسطول، ومنها السماح لنفس الشخص باعتماد فروق الجرد التي قام بها.</small></div><div class="card sec"><h4 style="border:0">تسوية الرحلات</h4><p class="mut" style="margin-bottom:12px">عادةً يجب أن يعتمد شخص ثانٍ أي فرق يظهر عند عدّ نقدية الرحلة أو البضاعة الراجعة. فعّل هذا الخيار إذا كانت الشركة ليس لديها عدد كافٍ من المستخدمين.</p><div class="kv" style="border-top:1px solid var(--line);padding-top:12px"><span>السماح لمن قام بالعدّ باعتماد الفروق (Elsharkawy)</span>${sw('',0)}</div></div>`));
route(S.fleet,{'السائقين':'driver-new','إعدادات الأسطول':'fleet-config'});
route(S.hr,{'الموظفون':'employee-new'});route(S.md,{'المسميات الوظيفية':'job-titles'});
route(S.mfg,{'تكلفة الصنف':'item-cost'});route(S.prj,{'المشاريع':'project-new'});route(S.ast,{'الأصول':'asset-new'});

/* ---------- المشتريات: مطابقة أعمدة وبيانات الفيديو ---------- */
{const D=LISTS['purchase-orders'];
 const rows=[['PUR-ORD-2026-00004','مؤسسة القاهرة للورق','للاستلام والفوترة',6000,'1 ديسمبر 2026','0%'],['PUR-ORD-2026-00003','شركة أكتوبر للمعادن','للاستلام والفوترة',8400,'16 نوفمبر 2026','0%'],['PUR-ORD-2026-00002','شركة الشرق للتوريدات','للاستلام والفوترة',15800,'6 نوفمبر 2026','0%'],['PUR-ORD-2026-00001','شركة مورد تجريبي 1<small><bdi dir="ltr">+201000000002</bdi></small>','مكتمل',2280,'7 ديسمبر 2026','100%']].map(([a,b,s,v,d,p])=>[a,b,st(s),egp(v),d,p]);
 Object.assign(D,{addTo:'purchase-orders/new',cols:[['المعرف',180],['المورد',200],['الحالة',150],['الإجمالي',130],['التاريخ',130],['% مستلم',100]],rows:()=>rows.map(r=>[...r]),
  stats:[['banknote','violet',egp(32480),'الإجمالي'],['package','orange',3,'للاستلام'],['file-text','red',3,'للفوترة'],['circle-check','green',1,'مكتمل']]});
 const E=LISTS['receipts'],rr=[['MAT-PRE-2026-00001','شركة مورد تجريبي 1<small><bdi dir="ltr">+201000000002</bdi></small>','مكتمل','7 ديسمبر 2026',2280,'100%'],['MAT-PRE-2026-00003','شركة سيناء للنقل','للفوترة','21 نوفمبر 2026',2700,'0%'],['MAT-PRE-2026-00002','شركة الشرق للتوريدات','للفوترة','8 نوفمبر 2026',6000,'0%']].map(([a,b,s,d,v,p])=>[a,b,st(s),d,egp(v),p]);
 Object.assign(E,{cols:[['الاسم',180],['المورد',200],['الحالة',110],['التاريخ',130],['الإجمالي',130],['نسبة الفوترة',100]],rows:()=>rr.map(r=>[...r]),stats:[['banknote','violet',egp(10980),'الإجمالي'],['file-text','red',2,'للفوترة'],['circle-check','green',1,'مكتمل']]});
 P(S.buy,'purchase-orders/new','أمر شراء جديد',()=>form('أمر شراء جديد','',S.buy,[['',3,[['المورد',sel('ابحث عن مورد...'),1],['التاريخ',dt('2026-12-08'),1],['التاريخ المطلوب',dt(),1],['العملة',sel('اختر...',['*جنيه مصري'])]]]],{pre:btn('تعديل الحقول','sliders-horizontal','','data-act="unseen"'),save:'حفظ'})+`<div class="note" style="margin-bottom:14px">احفظ الفاتورة لإرفاق المستندات الداعمة.</div><div class="pills" style="margin-bottom:14px"><button>خدمة</button><button class="on">معدل ضريبي: خال من الضريبة</button><button>الخصم</button></div><div class="card sec"><h4>الأصناف</h4><div class="tw"><table style="min-width:640px"><thead><tr><th>الصنف</th><th>وحدة القياس</th><th>الكمية</th><th>السعر</th><th>المستودع</th><th>المبلغ</th></tr></thead><tbody><tr><td>${sel('اختر صنف...')}</td><td></td><td>${input('مطلوب')}</td><td>${input('مطلوب')}</td><td><span class="mut">لم يتم تحديد مستودع</span></td><td>${egp(0)}</td></tr></tbody></table></div><div class="acts" style="margin-top:10px">${btn('إضافة صنف','plus','g','data-act="unseen"')}${btn('مسح','x','g','data-act="unseen"')}</div></div>`,{up:'purchase-orders'});
}
document.addEventListener('input',e=>{const f=e.target.closest('[data-form]');if(f){const u=f.querySelector('.unsaved');if(u)u.hidden=false}});
})();
