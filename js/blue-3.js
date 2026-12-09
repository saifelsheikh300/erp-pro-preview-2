/* ============================================================
   الدفعة الثانية من الفيديوهات (12 فيديو، 11 شاشة فريدة؛ 1000052276 و1000052277 نسخة واحدة)
   الموارد البشرية، التصنيع، المشاريع، الأصول، إدارة العملاء، الجودة والدعم، الربط مع المتاجر،
   التقارير، الإعدادات، الدول والمدن، العناوين.
   لا يوجد هنا أي عنصر من مشغّل الفيديو (شاشة العنوان، الشريط السفلي، المربعات البرتقالية، المؤشر).
   الأرقام المقدّرة من الصورة مذكورة في التعليقات. ما لم يظهر في الفيديو لم يُخترَع.
   ============================================================ */
(()=>{
const AD=s=>String(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
/* أيقونات إضافية (lucide) */
Object.assign(ICONS,{
'refresh-cw':'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
'wrench':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
'layers':'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
'monitor':'<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
'timer':'<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
'clipboard-list':'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
'calendar-days':'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
'calendar-check':'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
'calendar-clock':'<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/>',
'gift':'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
'credit-card':'<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
'user-plus':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
'globe':'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
'tag':'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
'phone':'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
'square-check':'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>',
'building':'<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
'cloud-upload':'<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
'pin':'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
'scan-line':'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
'arrow-left-right':'<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
'network':'<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
'gauge':'<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
'grip-vertical':'<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
'info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
'help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
'dollar-sign':'<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
'chevron-up':'<path d="m18 15-6-6-6 6"/>',
'wallet':'<rect width="20" height="14" x="2" y="6" rx="2"/><path d="M16 12h2"/><path d="M4 6V5a2 2 0 0 1 2-2h11"/>',
'image':'<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
'folder':'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
'chart-bar':'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16h8"/><path d="M7 11h12"/><path d="M7 6h3"/>',
'list-filter':'<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
'message-circle':'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
'map':'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
'workflow':'<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
'x-circle':'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
'file-plus':'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M9 15h6"/><path d="M12 18v-6"/>'
});

/* ===== مساعدات ===== */
const tgo=(t,c='green')=>`<span class="tag2 tgo ${c}">${t}</span>`;
const em2=(ic,t,d,b='')=>`<div class="empty2"><span class="chip">${icon(ic,18)}</span><b>${t}</b>${d}${b?`<div style="margin-top:14px">${b}</div>`:''}</div>`;
const L2=(key,def,rows)=>{LISTS[key]={...def,rows:()=>(rows||[]).map(r=>[...r])}};
const P2=(key,t,html,rest={})=>{PAGES[key]={t,html,...rest}};
const rt=(sec,map)=>{ROUTES2[sec]=Object.assign(ROUTES2[sec]||{},map)};
const crumbs=(...p)=>p.map(x=>Array.isArray(x)?`<span class="crumb" ${x[1]?`data-crumb="${x[1]}"`:''}>${x[0]}</span>`:`<span>${x}</span>`).join(' <span class="mut">‹</span> ');
const HR=['الموارد البشرية','employees'],MF=['التصنيع','item-costs'],PJ=['المشاريع','projects'],AS=['الأصول','assets'],CR=['إدارة العملاء','crm-dashboard'],MD=['بيانات رئيسية','job-titles'];
const CONF=(s,to)=>['الإعدادات والبيانات الأساسية',to];
const badge='<span class="unsaved" hidden>تغييرات غير محفوظة</span>';
const dt=(v='')=>input('اختر تاريخ...',v,'type="date"');
const sel=(ph='اختر...',o=[])=>select2(o,ph);
const frm=(title,cards,o={})=>`<div data-form>${formHead(title,(o.pre||'')+(o.badge===false?'':badge)+btn(o.save||'حفظ','save','p','data-act="save"'+(o.dis?' disabled':'')),o.sub||'')}${o.note?`<div class="note" style="margin-bottom:14px">${o.note}</div>`:''}${o.mid||''}${cards.map(([t,n,fs,x])=>`<div class="card sec" style="margin-bottom:14px">${t?`<div class="top"><h4>${t}</h4>${x||''}</div>`:''}<div class="cols" style="--n:${n}">${fs.map(([l,c,r])=>field(l,c,r)).join('')}</div></div>`).join('')}</div>`;
const hub=(title,sub,cards)=>`<div class="ptitle" style="margin-bottom:2px"><div><h2>${title}</h2><small>${sub}</small></div></div><div class="hub">${cards.map(([i,t,d])=>`<button class="hcard" data-act="unseen"><span class="chip">${icon(i,16)}</span><span><b>${t}</b><small>${d}</small></span>${icon('chevron-left',14)}</button>`).join('')}</div>`;
const cfgHub=(ic,kick,title,sections)=>`<div class="card sec phead"><div class="ptitle"><span class="chip violet">${icon(ic)}</span><div><small class="kick">${kick}</small><h2>${title}</h2><small>إدارة إعدادات الوحدة وبياناتها الأساسية من مكان واحد.</small></div></div><div class="sbox" style="margin:0;max-width:240px">${icon('search')}<input id="cfgq" placeholder="البحث في الإعدادات والبيانات الأساسية..." aria-label="بحث"></div></div>${sections.map(([h,cs])=>`<h3>${h} <span class="count">${cs.length}</span></h3><div class="cards3">${cs.map(mcard).join('')}</div>`).join('')}`;

/* ===== التنقل: مسار تنقل مخصص كما في الفيديو ===== */
const _open=openRoute;
openRoute=function(r,t){
  _open(r,t);
  const d=LISTS[r]||PAGES[r];
  if(d&&d.crumb)document.querySelector('header h1').innerHTML=d.crumb;
  if(d&&d.after)d.after();
};

/* لتفعيل زر التحديث */
ACT.refresh=()=>toast('تم التحديث (تجريبي)');

/* ================= الموارد البشرية ================= */
const emps0=[['موظفة تجريبية 4','1 فبراير 2026'],['موظف تجريبي 3','10 سبتمبر 2024'],['موظفة تجريبية 2','1 يونيو 2025'],['موظف تجريبي 1','15 يناير 2025']];
L2('employees',{t:'الموظفون',nocount:1,add:'موظف جديد',addTo:'employee-new',pills:['نشط','غير نشط','غادر'],pillCol:4,crumb:crumbs(HR,'الموظفون'),
 stats:[['users','violet',4,'إجمالي الموظفين'],['user-check','green',4,'نشط'],['ban','orange',0,'غير نشط'],['circle-x','red',0,'غادر']],
 cols:[['المعرف',170],['الاسم',170],['القسم',130],['التسمية',130],['الحالة',100],['تاريخ الالتحاق',130]]},
 emps0.map(([n,d])=>[AD(n),AD(n),'','',tgo('نشط'),AD(d)]));
L2('salary-slips',{t:'كشوف الرواتب',nocount:1,add:'كشف رواتب جديد',tail:[['صرف الرواتب','banknote','g']],pills:['مسودة','معتمد','ملغي'],pillCol:5,crumb:crumbs(HR,'كشوف الرواتب'),
 cols:[['المعرف',150],['التاريخ',120],['الشركة',130],['دورة صرف الرواتب',160],['تاريخ البداية',120],['تاريخ النهاية',120]],
 emptyHTML:()=>em2('dollar-sign','لا توجد قيود رواتب بعد','عالج كشوف الرواتب.')},[]);
P2('emp-requests','طلبات الموظفين',()=>hub('طلبات الموظفين','مراجعة طلبات الإجازات والمصروفات والسلف والمزايا.',[
 ['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.'],
 ['calendar-check','طلبات الحضور','مراجعة تسجيل الحضور والانصراف أو العمل خارج المكتب.'],
 ['credit-card','مطالبات المصاريف','تقديم مصروفات الموظفين واعتمادها ومتابعتها.'],
 ['wallet','سلف الموظفين','إدارة سلف الموظفين.'],
 ['gift','المزايا','مراجعة طلبات مزايا الموظفين.'],
 ['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.']]),{crumb:crumbs(HR,'طلبات الموظفين')});
P2('leave-hub','الإجازات والحضور',()=>hub('الإجازات والحضور','إدارة الحضور والمناوبات وطلبات الإجازة والأرصدة.',[
 ['calendar-check','الحضور','تسجيل ومراجعة حضور الموظفين اليومي.'],
 ['calendar-clock','تقويم الحضور والانصراف','تقويم شهري بأوقات الحضور والانصراف والتعديل اليدوي ومواقع تسجيل الحضور.'],
 ['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.'],
 ['clock','تعيينات المناوبات','تعيين ورديات وجداول عمل الموظفين.'],
 ['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.'],
 ['calendar-days','تخصيصات الإجازات','تخصيص استحقاقات الإجازات للموظفين.'],
 ['chart-column','سجل الحضور الشهري','مراجعة ملخص الحضور الشهري.'],
 ['calendar-days','رصيد إجازات الموظفين','مراجعة أرصدة الإجازات والاستخدام.']]),{crumb:crumbs(HR,'الإجازات والحضور')});
const jobs=[['Cashier','أمين صندوق'],['Legal Advisor','مستشار قانوني'],['Customer Service Manager','مدير خدمة العملاء'],['Customer Service Representative','ممثل خدمة العملاء'],['Secretary','سكرتير'],['Sales Representative','مندوب مبيعات'],['Project Manager','مدير مشروع'],['Marketing Manager','مدير التسويق'],['Managing Director','العضو المنتدب']];
const depts=[['Legal - ELS','الشؤون القانونية'],['Management - ELS','الإدارة'],['Human Resources - ELS','الموارد البشرية'],['Customer Service - ELS','خدمة العملاء'],['Operations - ELS','التشغيل'],['Sales - ELS','المبيعات'],['Marketing - ELS','التسويق']];
L2('departments',{t:'الأقسام',add:'قسم جديد',crumb:crumbs(MD,'الأقسام'),
 cols:[['المعرف',190],['الاسم',150],['الشركة',120],['مجموعة',90],['القسم الرئيسي',150]]},
 depts.map(([a,b])=>[a,b,'Elsharkawy','<span style="color:var(--mut)">○</span>','جميع الأقسام']));
Object.assign(LISTS['job-titles'],{count:24,crumb:crumbs(MD,'المسميات الوظيفية'),add:'مسمى وظيفي جديد'});
L2('employee-grades',{t:'درجات الموظفين',add:'درجة موظف جديدة',addTo:'grade-new',tail:[['تحديث','refresh-cw','g','data-act="refresh"']],count:0,crumb:crumbs(HR,['الإعدادات والبيانات الأساسية','hr-config'],'درجات الموظفين'),
 cols:[['المعرف',150],['درجة موظف',160],['هيكل الراتب الافتراضي',190],['الراتب الأساسي الافتراضي',190]]},[]);
P2('grade-new','درجة موظف جديدة',()=>frm('درجة موظف جديدة',[['',3,[['اسم الدرجة',input('','','data-gname'),1],['هيكل الراتب الافتراضي',sel('اختر...',['هيكل الرواتب الشهري القياسي'])],['الراتب الأساسي الافتراضي',`<div style="position:relative"><input class="ctl" inputmode="decimal" style="text-align:right;padding-inline-start:44px" value="0"><span style="position:absolute;left:11px;top:9px;color:var(--mut);direction:ltr">EGP</span></div>`]]]]),
 {up:'employee-grades',crumb:crumbs(HR,['الإعدادات والبيانات الأساسية','hr-config'],['درجات الموظفين','employee-grades'],'درجة موظف جديدة')});
P2('hr-config','الإعدادات والبيانات الأساسية',()=>cfgHub('user-cog','الموارد البشرية','إعدادات الموارد البشرية',[['البيانات الأساسية',[['award','درجات الموظفين','عرض وإدارة درجات الموظفين.','employee-grades']]]]),{crumb:crumbs(HR,'الإعدادات والبيانات الأساسية')});
ICONS.award='<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>';
/* نموذج موظف جديد: الحقول كما في الفيديو */
P2('employee-new','موظف جديد',()=>frm('موظف جديد',[
 ['المعلومات الأساسية',3,[['الاسم الأول',input(),1],['اسم العائلة',input()],['الجنس',sel('اختر...',['ذكر','أنثى']),1],['تاريخ الميلاد',dt(),1]]],
 ['تفاصيل التوظيف',3,[['القسم','<div data-dept>'+sel('اختر...',[...depts.map(d=>d[1]),'جميع الأقسام'])+'</div>',1],['التسمية','<div data-title>'+sel('اختر...',jobs.map(j=>j[1])).replace('<select','<select disabled')+'</div>',1],['الفرع',sel('اختر...',['فرع القاهرة تجريبي'])],['تاريخ الالتحاق',dt(),1],['نوع التوظيف',sel('اختر...',['دوام كامل','دوام جزئي','عقد']),1],['تاريخ نهاية العقد',dt(),1]]]]),
 {up:'employees',crumb:crumbs(HR,['الموظفون','employees'],'موظف')});

/* ================= التصنيع ================= */
const noteMf='حدد تكلفة تصنيع الصنف في شاشة واحدة: المواد والأجور والمصاريف الأخرى — وخطط قائمة مواد الصنف للتقييم والتسعير.';
L2('item-costs',{t:'تكلفة الصنف',count:0,add:'تكلفة صنف جديد',addTo:'item-cost',date:1,note:noteMf,crumb:crumbs(MF,'تكلفة الصنف'),
 cols:[['الصنف',150],['اسم الصنف',170],['كمية التشغيلة',120],['إجمالي التشغيلة',130],['عملة التكلفة',110],['تاريخ التعديل',130]]},[]);
Object.assign(PAGES['item-cost'],{up:'item-costs',crumb:crumbs(MF,['تكلفة الصنف','item-costs'],'تكلفة صنف جديد')});
L2('bom',{t:'قائمة المواد',nocount:1,add:'قائمة مواد جديدة',date:1,pills:['نشط','غير نشط'],pillCol:3,crumb:crumbs(MF,'قائمة المواد'),
 stats:[['layers','violet',0,'قائمة المواد'],['file-text','orange',0,'مسودة'],['circle-check','green',0,'معتمد']],
 cols:[['المعرف',150],['الصنف',170],['الكمية',100],['نشط',90],['الافتراضي',100],['الحالة',100]],
 emptyHTML:()=>em2('layers','لا توجد قوائم مواد بعد','أنشئ قوائم مواد لمنتجاتك.')},[]);
L2('work-orders',{t:'أوامر التشغيل',nocount:1,add:'أمر تشغيل جديد',date:1,pills:['مسودة','لم يبدأ','قيد المعالجة','مكتمل'],pillCol:4,crumb:crumbs(MF,'أوامر التشغيل'),
 stats:[['users','violet',0,'إجمالي أوامر التشغيل'],['file-text','',0,'مسودة'],['circle-alert','red',0,'لم يبدأ'],['clock','orange',0,'قيد المعالجة'],['circle-check','green',0,'مكتمل']],
 cols:[['المعرف',150],['الصنف',150],['قائمة المواد',150],['الكمية',100],['الحالة',110],['التاريخ المخطط',130]],
 emptyHTML:()=>em2('factory','لا توجد أوامر عمل بعد','خطط وتتبع أوامر العمل التصنيعية.')},[]);
L2('job-cards',{t:'بطاقات العمل',nocount:1,date:1,pills:['مفتوح','قيد التنفيذ','مكتمل','ملغي'],pillCol:5,crumb:crumbs(MF,'بطاقات العمل'),
 stats:[['wrench','violet',0,'بطاقات العمل'],['clock','orange',0,'مفتوح'],['circle-alert','orange',0,'قيد التنفيذ'],['circle-check','green',0,'مكتمل']],
 cols:[['المعرف',150],['أمر التشغيل',150],['العملية',140],['الكمية',100],['الكمية المنجزة',120],['الحالة',100]],
 emptyHTML:()=>em2('wrench','لا توجد بطاقات عمل بعد','تتبع بطاقات العمل لعمليات التصنيع الفردية.')},[]);
/* بدء التشغيل: معالج من 3 خطوات، الخطوة الأولى فقط ظهرت */
const ITEMS=[['ITM-002','أرز مصري 10 كجم (تجريبي)',240,207],['ITM-008','حبر طابعة ليزر (تجريبي)',450,40],['ITM-001','زيت طعام 5 لتر (تجريبي)',185,444],['ITM-009','كرسي مكتب (تجريبي)',1800],['ITM-010','مكتب خشبي (تجريبي)',3200],['ITM-011','حزمة تركيب وصيانة (تجريبي)',500],['ITM-012','كابل شبكة 3 متر (تجريبي)',45]];
const CATS=['جميع المجموعات','أصول ثابتة','أغذية ومشروبات','تجميعات فرعية','تغليف','خدمات','قطع غيار','مستهلكات','منتجات','منتجات رقمية','مواد خام'];
let PICK=null;
const pickBox=()=>PICK?`<span>${PICK[1]}</span><button class="b sq g" style="height:22px;width:22px" data-act="clearItem" aria-label="مسح">${icon('x',11)}</button>`:`<span>ابحث عن صنف...</span>${icon('chevron-down',13)}`;
P2('start-production','بدء التشغيل',()=>{PICK=null;return `<div data-form>${formHead('بدء التشغيل','','ثلاث خطوات من الصنف إلى أمر تشغيل قيد التنفيذ')}
 <div class="stepper cards" style="margin-bottom:0;max-width:430px;align-self:center;width:100%;border:0">${['الصنف والكمية','التكلفة والمراحل','تأكيد'].map((x,i)=>`<span class="${i?'':'on'}" style="border-radius:20px;padding:6px 12px"><i>${i+1}</i>${x}</span>`).join('')}</div>
 <div class="card sec"><div class="cols" style="--n:2">${field('الصنف المنتج',`<div class="ctl pickbtn" id="pickbtn" data-act="pickItem" tabindex="0" role="button">${pickBox()}</div>`,1)}${field('الكمية المطلوب إنتاجها',input('','0','inputmode="decimal"'),1)}${field('أمر البيع (اختياري)',sel('اختر...'))}${field('مستودع الإنتاج التام',sel('اختر...'),1)}${field('مستودع المواد الخام (المصدر)',sel('اختر...'),1)}</div><div id="nocost" class="warn" style="margin-top:14px" hidden>لا توجد تكلفة محفوظة لهذا الصنف. عرّف تكلفة الصنف أولاً.</div></div>
 <div><button class="b p" disabled style="opacity:.55">متابعة</button></div></div>`},{sec:'التصنيع',crumb:crumbs(MF,['بدء التشغيل','start-production'],'تشغيل إنتاج جديد')});
ACT.pickItem=()=>{
  modal('تحديد الصنف',`<div class="pk"><div><div class="sbox" style="max-width:none;margin:0 0 12px">${icon('search',14)}<input id="pkq" placeholder="ابحث برمز الصنف، الاسم، الوصف، أو الباركود..." aria-label="بحث"></div><div class="grid3" id="pkg"></div><div class="foot2"><span class="acts">${btn('السابق','chevron-right','','disabled')}<span>الصفحة <b>1 من 1</b></span>${btn('التالي','chevron-left','','disabled')}</span><span id="pkc"></span></div></div><div class="cats"><small>مجموعات الأصناف</small>${CATS.map((c,i)=>`<button class="${i?'':'on'}" data-cat>${icon('folder',13)}${c}</button>`).join('')}</div></div>`);
  const o=$('.over');o.querySelector('.modal').classList.add('xl');o.querySelector('header h4').insertAdjacentHTML('afterbegin',icon('package',15)+' ');
  const draw=()=>{const q=$('#pkq').value.trim(),r=ITEMS.filter(x=>!q||x[0].includes(q)||x[1].includes(q));
    $('#pkg').innerHTML=r.map(x=>`<div class="it ${PICK&&PICK[0]===x[0]?'on':''}"><div class="im">${icon('image',20)}</div><div class="tx"><code>${x[0]}</code><b>${x[1]}</b><div class="pr"><span>${egp(x[2]).replace(' ج.م',' ج.م.')}</span>${x[3]?`<span class="st">● ${x[3]}</span>`:''}</div></div><button class="b ${PICK&&PICK[0]===x[0]?'p':''}" data-pk="${x[0]}">اختر...</button></div>`).join('');
    $('#pkc').textContent=`عرض ${r.length?`1–${r.length}`:0} من أصل ${r.length} أصناف`};
  draw();
  o.addEventListener('input',e=>{if(e.target.id==='pkq')draw()});
  o.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(b){PICK=ITEMS.find(x=>x[0]===b.dataset.pk);o.remove();if(window.__pickDone&&window.__pickDone(PICK))return;$('#pickbtn').innerHTML=pickBox();$('#pickbtn').classList.add('has');$('#nocost').hidden=false}
    const c=e.target.closest('[data-cat]');if(c){$$('[data-cat]').forEach(x=>x.classList.toggle('on',x===c))}});
};
ACT.clearItem=()=>{PICK=null;$('#pickbtn').innerHTML=pickBox();$('#pickbtn').classList.remove('has');$('#nocost').hidden=true};
document.addEventListener('click',e=>{if(e.target.closest('[data-act="clearItem"]')){e.stopPropagation();ACT.clearItem()}},true);
/* منصة ورشة العمل */
P2('workshop','منصة ورشة العمل',()=>`<div class="phead"><div class="ptitle"><span class="chip violet" style="width:34px;height:34px">${icon('monitor',16)}</span><div><h2 style="font-size:17px">منصة ورشة العمل</h2><small>امسح الباركود الخاص ببطاقة العمل لتبدأ.</small></div></div>${btn('مسح','scan-line','','data-act="unseen" style="border-color:#b6d3fb;color:var(--pri)"')}</div>
 <div class="card sec" style="display:flex;gap:10px"><input class="ctl" style="flex:1" placeholder="أدخل رقم بطاقة العمل" id="wsq"><button class="b p" id="wsgo" disabled style="opacity:.55">تحميل</button></div>`,{crumb:crumbs(MF,'منصة ورشة العمل'),
 after:()=>{$('#wsq').addEventListener('input',e=>{const g=$('#wsgo');g.disabled=!e.target.value.trim();g.style.opacity=g.disabled?.55:1})}});
/* الإعدادات (منقسمة): معلومات الشركة، التصنيع، قوالب الضرائب، المستخدمون */
const SET=[['معلومات الشركة','building'],['المبيعات','shopping-cart'],['المشتريات','shopping-bag'],['المخزون','box'],['التصنيع','factory'],['الأسطول','truck'],['قوالب الضرائب','receipt'],['إعدادات الحسابات','calculator'],['إعدادات حسابات الشركة','landmark'],['المستخدمون','users']];
const noteBox=(t,d)=>`<div class="note" style="margin-bottom:14px;background:#e6f0ff;border:1px solid #c9defb;display:flex;gap:10px;align-items:flex-start"><span style="color:var(--pri)">${icon('help-circle',15)}</span><div><b style="color:var(--pri)">${t}</b><br><span style="color:var(--pri);font-size:10px">${d}</span></div></div>`;
const SETBODY={
'معلومات الشركة':()=>noteBox('معلومات الشركة','حدد بيانات الشركة القانونية والسنة المالية والحساب الافتراضي والحسابات المستخدمة في المعاملات والتقارير.')+`<div class="card sec"><h3 style="font-size:16px">Elsharkawy</h3><small class="mut">Distribution</small><div style="margin-top:18px"><b style="font-size:11px">${icon('image',12)} شعار الشركة</b><div class="vis" style="margin-top:10px;padding:34px">${icon('upload',20)}<div style="margin-top:8px"><b style="color:var(--ink)">انقر أو اسحب وأفلت لرفع شعار الشركة</b><br><small>PNG, JPG, SVG — يظهر على الفواتير وعروض الأسعار.</small></div></div></div><div style="margin-top:18px;border-top:1px solid var(--line);padding-top:14px"><b style="font-size:11px">${icon('shield-check',12)} ختم الشركة</b></div></div>`,
'قوالب الضرائب':()=>noteBox('قوالب الضرائب','راجع وأنشئ قوالب ضرائب جاهزة لإعادة الاستخدام في المبيعات والمشتريات والأصناف.')+`<div>${btn('قالب جديد','plus','p','data-act="unseen"')}</div><div class="mut" style="text-align:center;padding:36px 0">لا توجد قوالب ضرائب.</div>`,
'المستخدمون':()=>noteBox('المستخدمون','أدر مستخدمي المنشأة وصلاحياتهم. فالأدوار تحدد السجلات والإجراءات المتاحة لكل مستخدم.')+`<div class="acts" style="margin-bottom:12px;justify-content:space-between">${btn('إضافة مستخدم','plus','p','data-act="unseen"')}<select class="ctl" style="width:170px"><option>كل الأدوار</option></select></div><div class="tw"><table style="min-width:620px"><thead><tr><th>الاسم</th><th>البريد الإلكتروني</th><th>النوع</th><th>الدور</th><th>الشركات</th><th>الحالة</th></tr></thead><tbody><tr><td class="k">Saif<small><span class="tag2 violet">مالك المنشأة</span></small></td><td><bdi dir="ltr">saifelsheikh320@gmail.com</bdi></td><td>مستخدم النظام</td><td>مدير النظام</td><td>—</td><td>${tgo('نشط')}</td></tr></tbody></table></div>`,
'التصنيع':()=>noteBox('التصنيع','اضبط طريقة إدارة عمليات الإنتاج والتصنيع متعدد المراحل.')+`<div class="card sec"><h4 style="border:0">إعدادات التصنيع</h4><div class="kv" style="border-top:1px solid var(--line);padding-top:12px"><span>تفعيل التصنيع متعدد المراحل</span>${sw('',0)}</div><div style="margin-top:14px">${btn('حفظ','save','p','data-act="save"')}</div></div>`
};
const setPage=(a)=>`<div class="ptitle"><div><h2 style="font-size:20px">الإعدادات</h2><small>استخدم هذه الإعدادات لتحديد افتراضيات الشركة والتحكم في سلوك المبيعات والمخزون والمشتريات والموافقات والصلاحيات والأتمتة.</small></div></div><div class="set" style="margin-top:6px"><nav class="card setnav"><div class="sbox" style="margin:0 0 8px;max-width:none">${icon('search',14)}<input placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div>${SET.map(([x,i])=>`<button data-set="${x}" class="${x===a?'on':''}" style="display:flex;align-items:center;gap:9px">${icon(i,13)}${x}</button>`).join('')}</nav><div class="setbody" id="setbody">${(SETBODY[a]||(()=>''))()}</div></div>`;
P2('settings-mfg','إعدادات التصنيع',()=>setPage('التصنيع'),{crumb:crumbs(MF,['الإعدادات والبيانات الأساسية','mfg-config'],'إعدادات التصنيع')});
P2('mfg-config','الإعدادات والبيانات الأساسية',()=>cfgHub('factory','التصنيع','إعدادات التصنيع',[['إعدادات الوحدة',[['settings','إعدادات التصنيع','تهيئة إعدادات التصنيع لهذه الوحدة.','settings-mfg','إعداد']]]]),{crumb:crumbs(MF,'الإعدادات والبيانات الأساسية')});
P2('settings-company','الإعدادات',()=>setPage('معلومات الشركة'),{crumb:crumbs(['إعدادات إدارة العملاء'])});
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b||!b.closest('#screen'))return;
  const n=b.dataset.set;if(!SETBODY[n])return toast(NOT_SEEN);
  $$('[data-set]').forEach(x=>x.classList.toggle('on',x===b));$('#setbody').innerHTML=SETBODY[n]()});
rt('التصنيع',{'تكلفة الصنف':'item-costs','بدء التشغيل':'start-production','أوامر التشغيل':'work-orders','منصة ورشة العمل':'workshop','قائمة المواد':'bom','بطاقات العمل':'job-cards','إعدادات التصنيع':'mfg-config'});
rt('الموارد البشرية',{'الموظفون':'employees','الإجازات والحضور':'leave-hub','مسيرات الرواتب':'salary-slips','طلبات الموظفين':'emp-requests','إعدادات الموارد البشرية':'hr-config'});
rt('بيانات رئيسية',{'الأقسام':'departments','المسميات الوظيفية':'job-titles'});
CFG2['الموارد البشرية']='employees';CFG2['التصنيع']='item-costs';CFG2['بيانات رئيسية']='job-titles';
document.addEventListener('change',e=>{const d=e.target.closest('[data-dept]');if(d){const t=document.querySelector('[data-title] select');if(t)t.disabled=!e.target.value}});
window.__b2={AD,tgo,em2,L2,P2,rt,crumbs,HR,MF,PJ,AS,CR,MD,frm,hub,cfgHub,dt,sel,badge,noteBox,setPage,SETBODY,SET,depts,jobs};
})();
