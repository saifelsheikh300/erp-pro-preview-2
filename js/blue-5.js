/* ============================================================
   الدفعة الثالثة: فيديوهات 1000052521 إلى 1000052527
   (الربط مع المتاجر خطوة 1 و2، التقارير، الإعدادات، قالب ضرائب المبيعات،
   الدول والمدن، العناوين، شاشات الإجازات والحضور وطلبات الموظفين، تكلفة الصنف)
   الفيديوهات ذات اللاحقة _1 نسخ مطابقة لفيديوهات سابقة ولم تُعالَج مرة ثانية.
   ============================================================ */
(()=>{
const {AD,tgo,em2,L2,P2,rt,crumbs,HR,MF,frm,dt,sel,badge,noteBox,SETBODY,SET}=window.__b2;
const MD=['بيانات رئيسية','job-titles'];
/* ----- مركز طلبات وإجازات: الكروت صارت روابط ----- */
const hub2=(title,sub,cards)=>`<div class="ptitle" style="margin-bottom:2px"><div><h2>${title}</h2><small>${sub}</small></div></div><div class="hub">${cards.map(([i,t,d,to])=>`<button class="hcard" ${to?`data-go="${to}"`:'data-act="unseen"'}><span class="chip">${icon(i,16)}</span><span><b>${t}</b><small>${d}</small></span>${icon('chevron-left',14)}</button>`).join('')}</div>`;
PAGES['leave-hub'].html=()=>hub2('الإجازات والحضور','إدارة الحضور والمناوبات وطلبات الإجازة والأرصدة.',[
 ['calendar-check','الحضور','تسجيل ومراجعة حضور الموظفين اليومي.','attendance'],
 ['calendar-clock','تقويم الحضور والانصراف','تقويم شهري بأوقات الحضور والانصراف والتعديل اليدوي ومواقع تسجيل الحضور.','att-calendar'],
 ['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.','leave-requests'],
 ['clock','تعيينات المناوبات','تعيين ورديات وجداول عمل الموظفين.','shift-assign'],
 ['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.','overtime'],
 ['calendar-days','تخصيصات الإجازات','تخصيص استحقاقات الإجازات للموظفين.'],
 ['chart-column','سجل الحضور الشهري','مراجعة ملخص الحضور الشهري.','report-attendance'],
 ['calendar-days','رصيد إجازات الموظفين','مراجعة أرصدة الإجازات والاستخدام.','report-leave-balance']]);
PAGES['emp-requests'].html=()=>hub2('طلبات الموظفين','مراجعة طلبات الإجازات والمصروفات والسلف والمزايا.',[
 ['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.','leave-requests'],
 ['calendar-check','طلبات الحضور','مراجعة تسجيل الحضور والانصراف أو العمل خارج المكتب.','att-requests'],
 ['credit-card','مطالبات المصاريف','تقديم مصروفات الموظفين واعتمادها ومتابعتها.','expense-claims'],
 ['wallet','سلف الموظفين','إدارة سلف الموظفين.','advances'],
 ['gift','المزايا','مراجعة طلبات مزايا الموظفين.','benefits'],
 ['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.','overtime']]);
const HL=['الموارد البشرية','leave-hub'],HQ=['الموارد البشرية','emp-requests'];
const sub=(d,extra={})=>({sub:d,...extra});
const addBtn=(t,go)=>t?btn(t,'plus','p',go?`data-go="${go}"`:'data-act="add"'):'';
const lst=(key,t,addT,subT,cols,o={})=>L2(key,{t,nocount:1,add:addT,sub:subT,backTo:o.up||'leave-hub',crumb:crumbs(o.hq?HQ:HL,t),date:o.date,pills:o.pills,pillCol:o.pc,cols,
 tail:o.tail,pre:o.pre,emptyHTML:o.empty||undefined,...(o.x||{})},o.rows||[]);
const emp=['موظف تجريبي 1','موظفة تجريبية 2','موظف تجريبي 3','موظفة تجريبية 4'];
lst('attendance','الحضور','حضور جديد','الورديات ذات الحضور التلقائي تُنشئ سجل كل يوم وتعتمده بعد انتهاء الوردية: حاضر، أو نصف يوم إذا غاب عن 8، أو غائب إذا غاب أو لم يسجل حضورًا. أيام الغياب المعتمدة تُخصم من الراتب. الحضور المُدخل يدويًا يبقى «مسودة» حتى تعتمده.',
 [['المعرف',140],['الاسم',150],['التاريخ',120],['وقت الحضور',110],['وقت الانصراف',110],['ساعات العمل',110],['الحالة',100]],{pills:['حاضر','غائب','نصف يوم','في إجازة'],pc:6,tail:[['تقويم الحضور والانصراف','calendar','g','data-go="att-calendar"']],
 empty:()=>em2('clock','لا توجد سجلات حضور بعد','سجّل الحضور لتتبع ساعات العمل اليومية.',btn('إضافة حضور','plus','p','data-act="add"')),up:'leave-hub'});
LISTS.attendance.x2=1;
const lr=[['HR-LAP-2026-00001',emp[0],'إجازة سنوية','15 ديسمبر 2026','17 ديسمبر 2026',3,'موافق عليه','green'],['HR-LAP-2026-00002',emp[1],'إجازة سنوية','21 ديسمبر 2026','22 ديسمبر 2026',2,'مفتوح','blue']];
lst('leave-requests','طلبات الإجازة','طلب إجازة جديد','أنشئ الطلب وتحقق من الرصيد المتاح، ثم أرسله للاعتماد.',
 [['المعرف',150],['الاسم',150],['نوع الإجازة',120],['من',120],['إلى',120],['أيام',70],['الحالة',110]],{date:1,pills:['مفتوح','موافق عليه','مرفوض'],pc:6,hq:1,up:'emp-requests',
 rows:lr.map(([a,b,c,d,e,f,g,k])=>[a,AD(b),c,AD(d),AD(e),f,tgo(g,k)])});
lst('shift-assign','تعيينات المناوبات','تعيين مناوبة جديد','عيّن الموظفين لمناوبة خلال فترة واضحة وراجع التعارضات قبل الحفظ.',
 [['المعرف',140],['الاسم',150],['نوع المناوبة',130],['تاريخ البداية',120],['تاريخ النهاية',120],['الحالة',100]],{pills:['نشط','غير نشط'],pc:5});
lst('overtime','العمل الإضافي','تسجيل ساعات إضافية','سجّل ساعات العمل الإضافي لكل موظف عن فترة محددة. المسودة لا تؤثر على الرواتب، وعند اعتمادها تُنشأ مستحقات الرواتب.',
 [['المعرف',140],['الاسم',150],['التاريخ',120],['تاريخ البداية',120],['تاريخ النهاية',120],['إجمالي الساعات',120]],{pills:['مسودة','معتمد','ملغي'],pc:6,
 pre:`<div class="card sec" style="display:flex;gap:14px;align-items:flex-start"><span class="chip orange">${icon('timer',16)}</span><div style="flex:1"><b>لم تُسجَّل ساعات إضافية بعد</b><p class="mut" style="margin:4px 0 12px">سجّل الساعات الإضافية للموظف عن فترة محددة. حفظ المسودة لا يغيّر الرواتب، واعتمادها ينشئ مستحقات الرواتب. تحقق من أنواع العمل الإضافي والحد اليومي وقاعدة الاحتساب. اضبط النوع قبل تسجيل الساعات.</p><div class="acts">${btn('تسجيل ساعات إضافية','plus','p','data-act="add"')}${btn('إضافة نوع عمل إضافي','','','data-act="unseen"')}</div></div></div>`});
lst('att-requests','طلبات الحضور','طلب حضور جديد','يطلب الموظف احتساب حاضرًا في أيام سجّلها التطبيق غيابًا، مثل نسيان تسجيل الانصراف أو العمل خارج المكتب. اعتماد الطلب يسجل هذه الأيام حضورًا.',
 [['المعرف',140],['الاسم',150],['من',120],['إلى',120],['السبب',150],['الحالة',100]],{pills:['مسودة','معتمد','ملغي'],pc:5,hq:1,up:'emp-requests'});
lst('expense-claims','مطالبات المصاريف','مطالبة مصاريف جديدة','أدخل الإيصالات والمبالغ، وأرسل المطالبة للاعتماد، ثم تابع الصرف.',
 [['المعرف',140],['الاسم',150],['التاريخ',120],['المبلغ',120],['الحالة',100]],{pills:['مسودة','موافق عليه','مرفوض'],pc:4,hq:1,up:'emp-requests',
 empty:()=>em2('dollar-sign','لا توجد مطالبات مصروفات بعد','قدّم وتابع مطالبات مصروفات الموظفين.')});
lst('advances','سلف الموظفين','سلفة موظف جديدة','اطلب السلفة وسجّل صرفها، ثم سوّها بمطالبة مصروفات أو مرتجع.',
 [['المعرف',140],['الاسم',150],['المبلغ',120],['التاريخ',120],['الحالة',100]],{pills:['مسودة','غير مسدد','مدفوعة','مطالب به','ملغي'],pc:4,hq:1,up:'emp-requests'});
lst('benefits','المزايا','طلب مزايا جديد','اختر المزايا المستحقة لفترة الصرف، وراجع الإجمالي، ثم أرسل الطلب.',
 [['المعرف',140],['الاسم',150],['التاريخ',120],['أقصى مزايا',130]],{hq:1,up:'emp-requests'});
/* تقويم الحضور */
P2('att-calendar','تقويم الحضور والانصراف',()=>`<div class="phead"><div class="ptitle"><button class="b sq g" data-go="leave-hub" aria-label="رجوع">${icon('arrow-right',14)}</button><h2>تقويم الحضور والانصراف</h2></div><div class="tabs2"><button class="on" data-ctab>موظف</button><button data-ctab>جميع الموظفين</button><button data-ctab>قائمة الحضور</button></div></div>
 <div class="acts" style="justify-content:center;gap:14px"><button class="b sq" aria-label="السابق">${icon('chevron-right',14)}</button><b>ديسمبر 2026</b><button class="b sq" aria-label="التالي">${icon('chevron-left',14)}</button></div>
 <select class="ctl" style="max-width:300px"><option>اختر موظفًا لعرض تقويمه الشهري</option>${emp.map(e=>`<option>${e}</option>`).join('')}</select>
 <div class="card sec mut" style="text-align:center;padding:40px">اختر موظفًا لعرض تقويمه الشهري</div>`,{crumb:crumbs(HL,['الحضور','attendance'],'تقويم الحضور والانصراف'),up:'leave-hub'});
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-ctab]');if(b){[...b.parentElement.children].forEach(x=>x.classList.toggle('on',x===b))}});
/* تقارير الموارد البشرية */
const rep=(t,ts,from,rows)=>`<div class="phead"><div class="ptitle"><div><span class="kick">التقارير</span><h2 style="font-size:20px">${t}</h2><small>آخر تحديث ${ts}</small></div></div><div class="tabs2"><button class="on">${icon('layout-list',12)}ملخص</button><button data-act="unseen">${icon('chart-bar',12)}تفاصيل</button></div></div>
 <div class="card sec"><div class="cols" style="--n:4">${field('الفترة',sel('اختر...',[from[0]]).replace('<option>','<option selected>'))}${field('الشركة',sel('اختر...',['*Elsharkawy']))}${field('من تاريخ',dt(from[1]))}${field('حتى تاريخ',dt('2026-12-09'))}</div><div class="acts" style="margin-top:12px">${btn('عرض التقرير','play','p','data-act="unseen"')}${btn('فلاتر إضافية','sliders-horizontal','','data-act="unseen"')}</div></div>${rows}`;
P2('report-attendance','سجل الحضور الشهري',()=>rep('سجل الحضور الشهري','2026/12/09, 10:07 ص',['هذا الشهر','2026-12-01'],`<div class="card sec"><div class="phead"><div><b style="font-size:13px">ملخص</b><br><small class="mut">0 صف</small> ${tgo('الجنيه المصري (ج.م)')}</div><div class="acts">${btn('تخصيص الأعمدة','menu','','data-act="unseen"')}${btn('تصدير','download','','data-act="export"')}</div></div>${em2('search','لا توجد بيانات للعرض. عدّل الفلاتر وأعد الإنشاء.','لا توجد قيود معتمدة تطابق هذه الفلاتر. جرب فترة أخرى أو امسح الفلاتر الإضافية.',btn('إعادة ضبط الفلاتر','','','data-act="unseen"'))}</div>`),{up:'leave-hub',crumb:crumbs(HL,['التقارير','reports'],'سجل الحضور الشهري')});
const lb=[];['إجازة سنوية','إجازة وفاة'].forEach((k,j)=>emp.forEach((n,i)=>lb.push([k,'HR-EMP-0000'+(i+1),n,0,j?0:21,0,0])));
P2('report-leave-balance','رصيد إجازات الموظفين',()=>rep('رصيد إجازات الموظفين','2026/12/09, 10:07 ص',['هذه السنة','2026-01-01'],`<div class="card sec"><div class="phead"><div><b style="font-size:13px">ملخص</b><br><small class="mut">32 صف</small> ${tgo('الجنيه المصري (ج.م)')}</div><div class="acts">${btn('تخصيص الأعمدة','menu','','data-act="unseen"')}${btn('تصدير','download','','data-act="export"')}</div></div><div class="tw" style="margin-top:10px"><table style="min-width:760px"><thead><tr><th>نوع الإجازة</th><th>الموظف</th><th>اسم الموظف</th><th>الرصيد الافتتاحي</th><th>الإجازات المخصصة</th><th>الإجازات المستخدمة</th><th>الرصيد</th></tr></thead><tbody>${lb.map(r=>`<tr><td>${r[0]}</td><td class="k" style="color:var(--pri)">${r[1]}</td><td>${AD(r[2])}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td><td>${r[6]}</td></tr>`).join('')}</tbody></table></div></div>`),{up:'leave-hub',crumb:crumbs(HL,['التقارير','reports'],'رصيد إجازات الموظفين')});
/* سجل المبيعات: تاريخ الفيديو الجديد + الجدول تحت الرسم في تبويب التفاصيل */
const old=PAGES['report-sales'].html;
PAGES['report-sales'].html=()=>old().replace(/2026\/12\/08 10:46 م/,'2026/12/09, 9:58 ص').replace('2026-12-08','2026-12-09');
/* ----- الدول والمدن ----- */
const cts=[['مصر','Egypt','eg',40],['المملكة العربية السعودية','Saudi Arabia','sa',18],['الإمارات العربية المتحدة','United Arab Emirates','ae',8],['الكويت','Kuwait','kw',6],['قطر','Qatar','qa',5],['عُمان','Oman','om',7],['البحرين','Bahrain','bh',5]];
const eg=[['أسوان','Aswan'],['أسيوط','Asyut'],['الإسكندرية','Alexandria'],['الإسماعيلية','Ismailia'],['الأقصر','Luxor'],['البحر الأحمر','Red Sea'],['البحيرة','Beheira'],['الجيزة','Giza']];
const ctyRow=([a,b,c,n],i)=>`<div class="cty-w"><div class="cty" data-cty="${i}" style="cursor:pointer"><span class="nm">${icon('globe',15)}${a}<small>${b}</small><span class="tag2" dir="ltr">${c}</span><span class="tg">${n} مدينة</span></span>${btn('','pencil','sq','data-act="unseen" aria-label="تعديل"')}${btn('إضافة مدينة','plus','','data-act="unseen"')}<span class="chv">${icon('chevron-left',14)}</span></div><div class="cities" hidden>${i===0?eg.map(([x,y])=>`<div class="cty" style="margin:6px 28px 0 0;padding:6px 14px;background:#fcfcfe"><span class="nm" style="font-weight:600">${icon('map-pin',13)}${x}<small>${y}</small></span>${btn('','pencil','sq','data-act="unseen" aria-label="تعديل"')}</div>`).join(''):''}</div></div>`;
PAGES.countries.html=()=>`<div class="phead"><div class="ptitle"><div><h2 style="font-size:17px">الدول والمدن</h2><small>إدارة قائمة الدول المشتركة والمدن التابعة لها والمستخدمة في جميع أجزاء النظام.</small></div></div><div class="acts">${btn('تحديث','refresh-cw','','data-act="refresh"')}${btn('إضافة مدينة','plus','','data-act="unseen"')}${btn('إضافة دولة','plus','p','data-act="unseen"')}</div></div><div class="sbox" style="max-width:none;width:100%;margin:0">${icon('search',14)}<input placeholder="ابحث عن دولة أو مدينة بالعربية أو الإنجليزية" aria-label="بحث"></div>${cts.map(ctyRow).join('')}`;
document.getElementById('screen').addEventListener('click',e=>{const r=e.target.closest('[data-cty]');if(!r||e.target.closest('button'))return;
 if(r.dataset.cty!=='0')return toast('مدن هذه الدولة لم تظهر في الفيديو');const c=r.nextElementSibling;c.hidden=!c.hidden;r.querySelector('.chv svg').style.transform=c.hidden?'':'rotate(-90deg)'});
/* ----- العناوين ----- */
const COUNTRIES=[['مصر','Egypt','EG'],['المملكة العربية السعودية','Saudi Arabia','SA'],['الإمارات العربية المتحدة','United Arab Emirates','AE'],['الكويت','Kuwait','KW'],['قطر','Qatar','QA'],['عُمان','Oman','OM'],['البحرين','Bahrain','BH']];
Object.assign(LISTS.addresses,{addTo:'address-new',nocount:0,count:0});
P2('address-new','جهات الاتصال - جديد',()=>`<div data-form>${formHead('جهات الاتصال - جديد',badge+btn('حفظ','save','p','data-act="save"'))}<div class="card sec"><div class="top"><h4>المعلومات الأساسية</h4></div><div style="display:flex;flex-direction:column;gap:14px">${field('عنوان العنوان',input('عنوان العنوان'))}
 <div class="cols" style="--n:3">${field('نوع العنوان',sel('حدد خيارًا',['فاتورة','شحن','مكتب','شخصي','مصنع']),1)}${field('سطر العنوان 1',input(''),1)}${field('سطر العنوان 2',input(''))}</div>
 <div class="cols" style="--n:3">${field('الدولة',`<select class="ctl" id="adc"><option value="">اختر البلد...</option>${COUNTRIES.map(c=>`<option value="${c[0]}">${c[2]}  ${c[0]}</option>`).join('')}</select>`,1)}${field('المدينة',`<select class="ctl" id="adcity" disabled><option>اختر الدولة أولاً</option></select>`,1)}<span></span>${field('المنطقة',input(''))}${field('الرمز البريدي',input(''))}</div>
 <div><label style="font-size:10.5px;color:#55596b;display:block;margin-bottom:6px">تحديد الموقع على الخريطة</label><div class="vis" style="height:190px;background:linear-gradient(#e8eef3,#dfe8ee);position:relative;display:grid;place-items:center;border-style:solid;border-color:var(--line)">${icon('map-pin',22)}<span style="position:absolute;top:10px;right:10px;display:flex;flex-direction:column;gap:2px"><button class="b sq" aria-label="تكبير">+</button><button class="b sq" aria-label="تصغير">−</button></span></div></div></div></div></div>`,
 {up:'addresses',crumb:crumbs(MD,['العناوين','addresses'],'جديد'),after:()=>{$('#adc').addEventListener('change',e=>{const c=$('#adcity');const on=e.target.value==='مصر';c.disabled=!e.target.value;c.innerHTML=e.target.value?'<option value="">المدينة</option>'+(on?eg.map(x=>`<option>${x[0]}</option>`).join(''):''):'<option>اختر الدولة أولاً</option>'})}});
/* ----- إعدادات: تبويبات إضافية ومعلومات الشركة كاملة ----- */
SET.push(['الأدوار','shield-check'],['تخصيص','sliders-horizontal'],['الإشعارات','bell'],['سير عمل الموافقات','workflow']);
const ro=(l,v)=>field(l,`<input class="ctl" value="${v}" readonly>`);
SETBODY['معلومات الشركة']=()=>noteBox('معلومات الشركة','حدد بيانات الشركة القانونية والسنة المالية والحساب الافتراضي والحسابات المستخدمة في المعاملات والتقارير.')+`<div class="card sec"><h3 style="font-size:16px">Elsharkawy</h3><small class="mut">Distribution</small>
 <div style="margin-top:18px"><b style="font-size:11px">${icon('image',12)} شعار الشركة</b><div class="vis" style="margin-top:10px;padding:34px">${icon('upload',20)}<div style="margin-top:8px"><b style="color:var(--ink)">انقر أو اسحب وأفلت لرفع شعار الشركة</b><br><small>PNG, JPG, SVG — يظهر على الفواتير وعروض الأسعار.</small></div></div></div>
 <div style="margin-top:18px;border-top:1px solid var(--line);padding-top:14px"><b style="font-size:11px">${icon('shield-check',12)} ختم الشركة</b><p class="mut" style="margin-top:4px">ارفع ختم شركتك أو توقيعها. سيظهر على جميع الفواتير والعروض والمستندات الرسمية المطبوعة.</p><div class="vis" style="margin-top:10px;padding:30px"><b style="color:var(--ink)">اضغط أو اسحب وأفلت لرفع ختم الشركة</b><br><small>PNG (شفافية)، JPG، GIF — الحجم الموصى به 400×400 بكسل</small></div></div>
 <div class="cols" style="--n:2;margin-top:18px">${ro('اسم الشركة','Elsharkawy')}${ro('الاختصار','ELS')}${ro('العملة الافتراضية','EGP')}${ro('الدولة','Egypt')}${ro('الهاتف','')}${ro('البريد الإلكتروني','')}</div></div>`;
SETBODY['قوالب الضرائب']=()=>noteBox('قوالب الضرائب','راجع وأنشئ قوالب ضرائب جاهزة لإعادة الاستخدام في المبيعات والمشتريات والأصناف.')+`<div>${btn('قالب جديد','plus','p','data-go="tax-new"')}</div><div class="mut" style="text-align:center;padding:36px 0">لا توجد قوالب ضرائب.</div>`;
/* ----- قالب ضرائب المبيعات - جديد ----- */
const TAX=[['مصر - ضريبة القيمة المضافة 14٪ للمبيعات',14,'ضريبة القيمة المضافة - مخرجات مستحقة'],['مصر - ضريبة القيمة المضافة 0٪ للمبيعات',0,'ضريبة القيمة المضافة - مخرجات مستحقة'],['مصر - ضريبة الخصم للخدمات 2٪',2,''],['مصر - ضريبة الخصم للتوريدات 0.5٪',0.5,''],['مصر - ضريبة الخصم للعمولات 5٪',5,'']];
P2('tax-new','قوالب ضرائب المبيعات - جديد',()=>`<div data-form>${formHead('قوالب ضرائب المبيعات - جديد',badge+btn('حفظ','save','p','data-act="save"'))}
 <div class="note" style="margin-bottom:14px;display:flex;gap:8px;align-items:center">${icon('info',14)}اختر قالبًا جاهزًا أو أضف صفوف الضرائب يدويًا. حدّد حساب التسجيل ثم راجع النسبة والوصف قبل الحفظ.</div>
 <div class="card sec" style="margin-bottom:14px">${field('قالب جاهز',`<select class="ctl" id="taxsel"><option value="">اختر قالبًا...</option>${TAX.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('')}</select>`)}</div>
 <div class="card sec" style="margin-bottom:14px"><div class="top"><h4>المعلومات الأساسية</h4></div><div class="cols" style="--n:2">${field('العنوان',input('العنوان','','id="taxttl"'),1)}<div></div>${field('الشركة',sel('اختر...',['*Elsharkawy']),1)}${field('فئة الضريبة (اختياري)',sel('بحث...'))}</div></div>
 <div class="card sec"><div class="top"><h4>الضرائب</h4></div><div id="taxrows"></div><div style="margin-top:10px">${btn('إضافة سطر ضريبة','plus','','data-act="addtax"')}</div></div></div>`,
 {up:'settings-company',crumb:crumbs(['المالية'],['إعدادات المالية'],['قوالب ضرائب المبيعات'],'جديد'),after:()=>{
  const row=(t)=>`<div class="cols" style="--n:5;align-items:end;margin-bottom:10px"><div>${field('النوع',sel('اختر...',['على الصافي','على إجمالي السطر']).replace('<option>على الصافي','<option selected>على الصافي'))}</div><div>${field('الحساب',input('',t?t[2]:''))}${t&&t[0]?`<small class="mut">${t[0]}</small>`:''}</div>${field('النسبة',input('','t'.length&&t?String(t[1]):'0'))}${field('المبلغ',input('','0'))}<button class="b sq g" data-act="rm" aria-label="حذف">✕</button></div>`;
  const draw=t=>$('#taxrows').insertAdjacentHTML('beforeend',row(t));draw(null);
  $('#taxsel').addEventListener('change',e=>{const t=TAX[e.target.value];$('#taxrows').innerHTML='';if(!t)return draw(null);$('#taxttl').value=t[0];draw(t);document.querySelector('.unsaved').hidden=false});
  ACT.addtax=()=>draw(null)}});
/* ----- الربط مع المتاجر: معالج الخطوتين 1 و2 ----- */
const PL=[['Shopify','Shopify Admin API','#5e8e3e',1],['Salla','Salla REST API','#004d5a',1],['Zid','Zid REST API (KSA)','#2f7bf0',1],['WooCommerce','WooCommerce REST API v3','#7f54b3',1],['EasyOrders','EasyOrders API','#2563eb',1],['Noon','Noon FBPI API','#f4c20d',0],['Amazon','Amazon SP-API','#f59e0b',0],['Jumia','Jumia Seller Center','#f68b1e',0],['Bosta','شركة الشحن وتوصيل الطرود المحلية في مصر (Bosta)','#e11d48',1]];
let SL={step:1,p:null};
const SLSTEPS=['المنصة','بيانات الاعتماد','الافتراضيات','المزامنة','تأكيد'];
const slBody=()=>{
 if(SL.step===1)return `<h4 style="border:0;margin-top:10px">اختر منصة التجارة الإلكترونية</h4><div class="plat" id="plat">${PL.map(([n,d,c,ok])=>`<button data-plat="${n}" ${ok?'':'disabled style="opacity:.6;cursor:not-allowed"'} class="${SL.p===n?'on':''}"><i>✓</i><span class="lg" style="color:${c}">${n}</span><b>${n}</b><small>${ok?d:'Not available yet<br>'+d}</small></button>`).join('')}</div><div style="margin-top:14px"><button class="b p" data-act="slnext" ${SL.p?'':'disabled style="opacity:.55"'}>التالي ${icon('arrow-left',12)}</button></div>`;
 const p=SL.p||'Shopify';
 return `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:16px;margin-top:14px"><div class="card sec" style="background:#fafafc"><h4 style="border:0;margin-bottom:10px">${icon('scroll',13)} تعليمات الإعداد</h4><b class="lg" style="color:#5e8e3e;font-size:15px;display:block;margin-bottom:10px">${p}</b>${['اذهب إلى لوحة تحكم شركاء شوبيفاي (partners.shopify.com)','قم بإنشاء تطبيق أو اختيار تطبيق حالي ثم اذهب إلى بيانات الاعتماد','انسخ Client ID و Client Secret (API Key) و (API Secret)','أدخل رابط متجرك أعلاه (مثال: bysnaps.myshopify.com)','اضغط على زر المصادقة للحصول على رمز الوصول (Access Token)'].map((t,i)=>`<div style="display:flex;gap:8px;margin-bottom:8px;align-items:flex-start"><i style="font-style:normal;width:18px;height:18px;border-radius:50%;background:var(--pri);color:#fff;display:grid;place-items:center;font-size:9px;flex:none">${i+1}</i><span>${t}</span></div>`).join('')}</div>
 <div style="display:flex;flex-direction:column;gap:12px">${field('اسم القناة',input('مثال: متجر الرياض'),1)}${field('رابط المتجر',input('e.g. mystore.myshopify.com'))}${field('مفتاح API',input(''))}${field('سر API',input(''))}<div class="mut" style="text-align:center;font-size:10px;border-top:1px solid var(--line);padding-top:8px">أو أدخل الرمز يدويًا</div><button class="b" disabled style="background:#9fd9a6;border-color:#9fd9a6;color:#fff">المصادقة مع Shopify ${icon('arrow-left',12)}</button><button class="b" data-act="unseen">${icon('plug',13)} اختبار الاتصال</button></div></div><div class="acts" style="margin-top:14px;justify-content:space-between"><button class="b g" data-act="slprev">السابق ${icon('arrow-right',12)}</button><button class="b p" disabled style="opacity:.55">التالي ${icon('arrow-left',12)}</button></div>`};
const slSteps=()=>`<div class="stepper" style="margin:16px auto;max-width:520px;justify-content:center">${SLSTEPS.map((x,i)=>`<span class="${i+1===SL.step?'on':i+1<SL.step?'done':''}" style="flex:none"><i>${i+1<SL.step?'✓':i+1}</i>${x}</span>`).join('')}</div>`;
const slDraw=()=>{$('#slst').innerHTML=slSteps();$('#slbody').innerHTML=slBody()};
P2('store-link','ربط متجر',()=>{SL={step:1,p:null};return `<div class="card sec" style="width:min(900px,100%);margin:0 auto"><div class="phead"><span></span><h3 style="font-size:16px">ربط متجر إلكتروني</h3><button class="b g" data-go="stores">إلغاء ${icon('arrow-left',12)}</button></div><div id="slst">${slSteps()}</div><div id="slbody">${slBody()}</div></div>`},{back:'stores',crumb:crumbs(['لوحة الدمج','stores'],'ربط متجر')});
ACT.slnext=()=>{if(SL.p){SL.step=2;slDraw()}};ACT.slprev=()=>{SL.step=1;slDraw()};
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-plat]');if(!b||b.disabled)return;SL.p=b.dataset.plat;slDraw()},true);
/* ----- تكلفة الصنف: اختيار الصنف يملأ السعر والعملة ----- */
let IC=null;
const icBox=()=>IC?`<span>${IC[1]}</span><button class="b sq g" style="height:22px;width:22px" data-act="icclear" aria-label="مسح">${icon('x',11)}</button>`:`<span>ابحث عن صنف...</span>${icon('chevron-down',13)}`;
const costCards=on=>[['المواد'],['الأجور والتشغيل'],['مصاريف أخرى'],['تكلفة الوحدة',1]].map(([l,h])=>`<div class="card stat" style="${h?'border-color:var(--pri)':''}"><b>${on?'0.00 ج.م.':'0.00'}</b><span class="l">${l}</span></div>`).join('');
const icDraw=()=>{const on=!!IC;
 $('#icsub').textContent=on?IC[1]:'';$('#icbtn').innerHTML=icBox();
 $('#icsave').disabled=!on;$('#icsave').style.opacity=on?1:.55;
 $('#iccur').value=on?'EGP':'';$('#icprice').value=on?String(IC[2]):'0';
 $('#iccards').innerHTML=costCards(on);
 $('#icmargin').textContent=on?`${IC[2].toFixed(2)} ج.م. (100%)`:'0.00';$('#ictotal').textContent=on?'0.00 ج.م.':'0.00'};
PAGES['item-cost'].html=()=>{IC=null;return `<div data-form>${formHead('تكلفة صنف جديد',btn('تحميل PDF','file-text','g','data-act="icpdf"')+btn('إعادة حساب الأسعار','rotate-ccw','g','data-act="icrecalc"')+`<button class="b p" id="icsave" data-act="save" disabled style="opacity:.55">${icon('save',13)}حفظ وتحديث قائمة المواد</button>`,'<span id="icsub"></span>')}
 <div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:4">${field('الصنف المنتج',`<div class="ctl pickbtn" id="icbtn" data-act="pickItem" tabindex="0" role="button">${icBox()}</div>`,1)}${field('كمية التشغيلة',input('','1','inputmode="decimal"'),1)}${field('عملة التكلفة',input('','','disabled id="iccur"'))}${field('سعر البيع',input('','0','id="icprice"'))}</div><small class="mut">عدد الوحدات المنتجة من دفعة واحدة من هذه الوصفة</small></div>
 <div class="card sec"><h4>تكلفة الوحدة</h4><div class="stats" style="margin-bottom:12px" id="iccards">${costCards(false)}</div><div class="cols" style="--n:3">${field('الهامش المستهدف (%)',input('','20'))}<div class="kv"><span>هامش الربح</span><b id="icmargin">0.00</b></div><div class="kv"><span>إجمالي التشغيلة</span><b id="ictotal">0.00</b></div></div></div></div>`};
ACT.icclear=()=>{IC=null;icDraw()};ACT.icpdf=()=>{};ACT.icrecalc=()=>toast('تم تحديث أسعار المواد من أفضل مصدر متاح');
window.__pickDone=it=>{if(ROUTE==='item-cost'){IC=it;icDraw();return true}return false};
})();
