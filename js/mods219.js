/* ============================================================
   mods219.js — شاشات الموديولات على دوال الداتابيز الحقيقية
   قوايم + نماذج إضافة/تعديل + تفاصيل المشروع بمهامه.
   كل الأعمدة والبارامترات مأخوذة بالحرف من API_CONTRACT.txt.
   البحث والفلترة والترقيم بيتبعتوا للدالة (p_search / p_status / p_page / p_size).
   ============================================================ */
(function () {
  'use strict';

  var TAGS = {
    'مخطط': 'blue', 'قيد التنفيذ': 'violet', 'متوقف': 'orange', 'منتهي': 'green', 'ملغي': 'red',
    'قيد الاستخدام': 'green', 'موقوف': 'orange', 'مباع': 'blue', 'مشطوب': 'red',
    'بانتظار': 'orange', 'مفتوح': 'blue', 'مغلق': 'green', 'جديد': 'blue', 'مؤهل': 'green', 'مرفوض': 'red',
    'نشط': 'green', 'غير نشط': 'red', 'مفعّل': 'green', 'معطّل': 'red', 'مكتمل': 'green',
    'مسودة': 'blue', 'مسجل': 'violet', 'مدفوع': 'green', 'معتمد': 'green', 'ملغي': 'red'
  };

  var PROJECT_STATUS = ['مخطط', 'قيد التنفيذ', 'متوقف', 'منتهي', 'ملغي'];
  var ATT_STATUS = ['حضور', 'غياب', 'إجازة'];
  var ASSET_STATUS = ['قيد الاستخدام', 'موقوف', 'مباع', 'مشطوب'];

  var MODULES = {
    'projects': {
      rpc: 'rpc_projects_list', t: 'المشاريع', icon: 'folder-kanban',
      emptyT: 'لا توجد مشاريع', emptyD: 'مفيش مشاريع متسجلة لسه. اضغط «مشروع جديد» وابدأ.',
      cols: [['code', 'الكود'], ['name', 'اسم المشروع'], ['customerName', 'العميل'], ['managerName', 'المدير'],
      ['startDate', 'البداية'], ['endDate', 'النهاية'], ['status', 'الحالة', 'tag'], ['budget', 'الميزانية', 'money'],
      ['contractValue', 'قيمة العقد', 'money'], ['progressPct', 'الإنجاز', 'pct'], ['tasksDone', 'مهام منتهية', 'int'],
      ['tasksCount', 'إجمالي المهام', 'int']],
      status: PROJECT_STATUS,
      totals: [['projects', 'إجمالي المشاريع'], ['active', 'المشاريع النشطة'], ['budget_total', 'إجمالي الميزانيات', 'money'], ['contract_total', 'إجمالي العقود', 'money']],
      addLabel: 'مشروع جديد',
      save: {
        rpc: 'rpc_project_save',
        idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_customer_id: 'customerId', p_start_date: 'startDate', p_end_date: 'endDate', p_status: 'status', p_budget: 'budget', p_contract_value: 'contractValue', p_notes: 'notes' },
        fields: [['p_code', 'كود المشروع', 'text'], ['p_name', 'اسم المشروع', 'text', 'req'],
        ['p_customer_id', 'العميل', 'select:customers'], ['p_start_date', 'تاريخ البداية', 'date'],
        ['p_end_date', 'تاريخ النهاية', 'date'], ['p_status', 'الحالة', 'select:projectStatus'],
        ['p_budget', 'الميزانية', 'num'], ['p_contract_value', 'قيمة العقد', 'num'],
        ['p_estimated_costing', 'التكلفة التقديرية', 'num'], ['p_notes', 'ملاحظات', 'area']]
      },
      detail: { rpc: 'rpc_project_get', idArg: 'p_project_id' }
    },
    'assets': {
      rpc: 'rpc_assets_list', t: 'الأصول', icon: 'landmark',
      emptyT: 'لا توجد أصول', emptyD: 'مفيش أصول متسجلة لسه. اضغط «أصل جديد» وابدأ.',
      cols: [['code', 'الكود'], ['name', 'اسم الأصل'], ['categoryName', 'الفئة'], ['location', 'الموقع'],
      ['cost', 'قيمة الشراء', 'money'], ['accumulated', 'مجمع الإهلاك', 'money'], ['netBookValue', 'القيمة الدفترية', 'money'],
      ['acquiredAt', 'تاريخ الشراء'], ['status', 'الحالة', 'tag']],
      status: ASSET_STATUS,
      totals: [['assets', 'إجمالي الأصول'], ['cost_total', 'إجمالي التكلفة', 'money'], ['accumulated_total', 'مجمع الإهلاك', 'money'], ['net_book_value', 'القيمة الدفترية', 'money']],
      addLabel: 'أصل جديد',
      save: {
        rpc: 'rpc_asset_save',
        idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_category_id: 'categoryId', p_amount: 'cost', p_acquired_at: 'acquiredAt', p_useful_life_months: 'usefulLifeMonths', p_salvage_value: 'salvageValue', p_location: 'location', p_status: 'status' },
        fields: [['p_code', 'كود الأصل', 'text'], ['p_name', 'اسم الأصل', 'text', 'req'],
        ['p_category_id', 'الفئة', 'select:assetCats'], ['p_amount', 'قيمة الشراء', 'num'],
        ['p_acquired_at', 'تاريخ الشراء', 'date'], ['p_useful_life_months', 'العمر الإنتاجي (شهور)', 'num'],
        ['p_salvage_value', 'القيمة التخريدية', 'num'], ['p_location', 'الموقع', 'text'],
        ['p_status', 'الحالة', 'select:assetStatus'], ['p_notes', 'ملاحظات', 'area']]
      },
      links: [['فئات الأصول', 'asset-categories']],
      rowOps: [
        { name: 'move', icon: 'arrow-right', label: 'حركة', title: 'حركة أصل', rpc: 'rpc_asset_move', idArg: 'p_asset_id',
          fields: [['p_purpose', 'الغرض من الحركة', 'text', 'req'], ['p_to_location', 'الموقع الجديد', 'text'],
          ['p_movement_date', 'تاريخ الحركة', 'date'], ['p_custodian', 'العهدة عند', 'text'], ['p_notes', 'ملاحظات', 'area']] },
        { name: 'dispose', icon: 'trash-2', label: 'استبعاد', title: 'استبعاد أصل', rpc: 'rpc_asset_dispose', idArg: 'p_asset_id',
          fields: [['p_disposal_date', 'تاريخ الاستبعاد', 'date'], ['p_proceeds', 'قيمة البيع', 'num'],
          ['p_reason', 'السبب', 'text']] }
      ],
      topActions: [{ name: 'depreciate', icon: 'calculator', label: 'إهلاك الشهر', title: 'إهلاك الشهر', rpc: 'rpc_assets_depreciate',
        fields: [['p_entry_date', 'تاريخ القيد', 'date']] }]
    },
    'asset-categories': {
      rpc: 'rpc_asset_categories_list', t: 'فئات الأصول', icon: 'boxes',
      emptyT: 'لا توجد فئات أصول', emptyD: 'مفيش فئات أصول متسجلة لسه.',
      cols: [['code', 'الكود'], ['name', 'اسم الفئة'], ['usefulLifeMonths', 'العمر (شهور)', 'int'],
      ['depreciationMethod', 'طريقة الإهلاك'], ['assetsCount', 'عدد الأصول', 'int'], ['notes', 'ملاحظات']],
      totals: [['categories', 'الفئات'], ['assets', 'الأصول']],
      addLabel: 'فئة جديدة',
      save: {
        rpc: 'rpc_asset_category_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_useful_life_months: 'usefulLifeMonths', p_depreciation_method: 'depreciationMethod', p_notes: 'notes' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم الفئة', 'text', 'req'],
        ['p_useful_life_months', 'العمر الإنتاجي (شهور)', 'num'],
        ['p_depreciation_method', 'طريقة الإهلاك', 'select:depMethod'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'employees': {
      rpc: 'rpc_employees_list', t: 'الموظفون', icon: 'user-cog',
      emptyT: 'لا يوجد موظفون', emptyD: 'مفيش موظفين متسجلين لسه. اضغط «موظف جديد» وابدأ.',
      cols: [['name', 'الاسم'], ['jobTitle', 'المسمى الوظيفي'], ['departmentName', 'القسم'], ['gradeName', 'الدرجة'],
      ['baseSalary', 'الراتب الأساسي', 'money'], ['phone', 'الهاتف'], ['hiredAt', 'تاريخ التعيين'],
      ['profileComplete', 'اكتمال الملف', 'pct'], ['status', 'الحالة', 'tag']],
      totals: [['employees', 'إجمالي الموظفين'], ['active', 'الموظفون النشطون'],
      ['base_salary_total', 'إجمالي الرواتب', 'money'], ['missing_bank', 'بدون بيانات بنك']],
      detail: { rpc: 'rpc_employee_get', idArg: 'p_id', kind: 'employee' },
      status: ['نشط', 'موقوف'],
      links: [['الأقسام', 'hr-departments'], ['الدرجات', 'hr-grades'], ['الطلبات', 'hr-requests']],
      addLabel: 'موظف جديد',
      save: {
        rpc: 'rpc_employee_save', idArg: 'p_id',
        rowMap: { p_name: 'name', p_job_title: 'jobTitle', p_base_salary: 'baseSalary', p_phone: 'phone',
          p_department_id: 'departmentId', p_grade_id: 'gradeId', p_hired_at: 'hiredAt', p_status: 'status',
          p_leave_type_id: 'leaveTypeId', p_national_id: 'nationalId', p_birth_date: 'birthDate', p_address: 'address',
          p_email: 'email', p_marital_status: 'maritalStatus', p_qualification: 'qualification',
          p_insurance_no: 'insuranceNo', p_insurance_start: 'insuranceStart', p_bank_name: 'bankName',
          p_bank_branch: 'bankBranch', p_bank_account: 'bankAccount', p_emergency_name: 'emergencyName',
          p_emergency_phone: 'emergencyPhone', p_emergency_relation: 'emergencyRelation' },
        fields: [['p_name', 'الاسم', 'text', 'req'], ['p_job_title', 'المسمى الوظيفي', 'text'],
        ['p_base_salary', 'الراتب الأساسي', 'num'], ['p_phone', 'الهاتف', 'text'],
        ['p_department_id', 'القسم', 'select:departments'], ['p_grade_id', 'الدرجة', 'select:grades'],
        ['p_hired_at', 'تاريخ التعيين', 'date'], ['p_status', 'الحالة', 'select:empStatus'],
        ['p_leave_type_id', 'نوع الإجازة', 'select:leaveTypes'], ['p_national_id', 'الرقم القومي', 'text'],
        ['p_birth_date', 'تاريخ الميلاد', 'date'], ['p_email', 'البريد الإلكتروني', 'text'],
        ['p_marital_status', 'الحالة الاجتماعية', 'select:marital'], ['p_qualification', 'المؤهل', 'text'],
        ['p_address', 'العنوان', 'area'], ['p_insurance_no', 'رقم التأمينات', 'text'],
        ['p_insurance_start', 'بداية التأمين', 'date'], ['p_bank_name', 'البنك', 'text'],
        ['p_bank_branch', 'الفرع', 'text'], ['p_bank_account', 'رقم الحساب', 'text'],
        ['p_emergency_name', 'اسم الطوارئ', 'text'], ['p_emergency_phone', 'هاتف الطوارئ', 'text'],
        ['p_emergency_relation', 'صلة القرابة', 'text']]
      }
    },
    'hr-departments': {
      rpc: 'rpc_hr_departments_list', t: 'الأقسام', icon: 'building-2',
      emptyT: 'لا توجد أقسام', emptyD: 'مفيش أقسام متسجلة لسه. اضغط «قسم جديد» وابدأ.',
      cols: [['code', 'الكود'], ['name', 'اسم القسم'], ['managerName', 'مدير القسم'],
      ['employeesCount', 'عدد الموظفين', 'int'], ['notes', 'ملاحظات']],
      totals: [['departments', 'الأقسام'], ['employees', 'الموظفون']],
      addLabel: 'قسم جديد',
      links: [['الموظفون', 'employees'], ['الدرجات', 'hr-grades']],
      rowOps: [{ name: 'del', icon: 'trash-2', label: 'حذف', title: 'حذف قسم', rpc: 'rpc_hr_department_delete', idArg: 'p_id', confirm: 'حذف القسم؟' }],
      save: {
        rpc: 'rpc_hr_department_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_manager_employee_id: 'managerEmployeeId', p_notes: 'notes' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم القسم', 'text', 'req'],
        ['p_manager_employee_id', 'مدير القسم', 'select:employees'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-grades': {
      rpc: 'rpc_hr_grades_list', t: 'الدرجات الوظيفية', icon: 'briefcase',
      emptyT: 'لا توجد درجات', emptyD: 'مفيش درجات وظيفية متسجلة لسه. اضغط «درجة جديدة» وابدأ.',
      cols: [['code', 'الكود'], ['name', 'اسم الدرجة'], ['level', 'المستوى', 'int'],
      ['minSalary', 'أدنى راتب', 'money'], ['maxSalary', 'أعلى راتب', 'money'], ['employeesCount', 'عدد الموظفين', 'int']],
      totals: [['grades', 'الدرجات'], ['employees', 'الموظفون']],
      addLabel: 'درجة جديدة',
      links: [['الموظفون', 'employees'], ['الأقسام', 'hr-departments']],
      rowOps: [{ name: 'del', icon: 'trash-2', label: 'حذف', title: 'حذف درجة', rpc: 'rpc_hr_grade_delete', idArg: 'p_id', confirm: 'حذف الدرجة؟' }],
      save: {
        rpc: 'rpc_hr_grade_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_level: 'level', p_min_salary: 'minSalary', p_max_salary: 'maxSalary', p_notes: 'notes' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم الدرجة', 'text', 'req'],
        ['p_level', 'المستوى', 'num'], ['p_min_salary', 'أدنى راتب', 'num'],
        ['p_max_salary', 'أعلى راتب', 'num'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'reports': { rpc: null, t: 'مركز التقارير', icon: 'file-text', custom: 'reports' },
    'stores': { rpc: null, t: 'الربط مع المتاجر', icon: 'shopping-bag', custom: 'stores' },
    'company': { rpc: null, t: 'معلومات الشركة', icon: 'building-2', custom: 'company' },
    'users': { rpc: null, t: 'المستخدمون', icon: 'users', custom: 'users' },
    'taxes': { rpc: null, t: 'قوالب الضرائب', icon: 'percent', custom: 'taxes' },
    'geo': { rpc: null, t: 'الدول والمدن', icon: 'globe', custom: 'geo' },
    'addresses': { rpc: null, t: 'العناوين', icon: 'map-pin', custom: 'addresses' },
    'settings': { rpc: null, t: 'الإعدادات', icon: 'settings', custom: 'settings' },
    'backup': {
      rpc: null, t: 'النسخ الاحتياطي', icon: 'database', custom: 'backup'
    },
    'sales-returns': {
      rpc: 'rpc_sale_returns_list', t: 'مرتجعات المبيعات', icon: 'rotate-ccw',
      emptyT: 'لا توجد مرتجعات', emptyD: 'مفيش مرتجعات مبيعات مسجلة في الفترة دي.',
      dynamicCols: true, listKey: 'returns', limitOffset: true, dates: true,
      links: [['فواتير المبيعات', 'route:invoices']]
    },
    'attendance': {
      rpc: 'rpc_attendance_list', t: 'الحضور والانصراف', icon: 'clock', dates: true,
      emptyT: 'لا توجد سجلات حضور', emptyD: 'مفيش حضور مسجل في الفترة دي. اضغط «تسجيل حضور» وابدأ.',
      cols: [['employeeName', 'الموظف'], ['departmentName', 'القسم'], ['attendanceDate', 'التاريخ'],
      ['status', 'الحالة', 'tag'], ['checkIn', 'الحضور', 'time'], ['checkOut', 'الانصراف', 'time'],
      ['workedHours', 'ساعات العمل'], ['lateMinutes', 'تأخير (دقيقة)', 'int'], ['overtimeMinutes', 'إضافي (دقيقة)', 'int'],
      ['isHoliday', 'عطلة', 'bool'], ['scheduleName', 'الجدول']],
      status: ATT_STATUS,
      addLabel: 'تسجيل حضور',
      topActions: [
        { name: 'attSummary', label: 'ملخص الحضور', icon: 'table', kind: 'attSummary' },
        { name: 'attReport', label: 'تقرير الحضور', icon: 'printer', kind: 'attReport' }
      ],
      links: [['جداول العمل', 'work-schedules'], ['العطلات الرسمية', 'hr-holidays'], ['طلبات الإجازة', 'hr-leaves'], ['أرصدة الإجازات', 'leave-balance'], ['أنواع الإجازات', 'leave-types'], ['الموظفون', 'employees']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_attendance_delete', idArg: 'p_id', confirm: 'تحذف سجل الحضور ده؟' }],
      save: {
        rpc: 'rpc_attendance_save', idArg: 'p_id',
        rowMap: { p_employee_id: 'employeeId', p_attendance_date: 'attendanceDate', p_status: 'status', p_check_in: 'checkIn', p_check_out: 'checkOut', p_notes: 'notes' },
        fields: [['p_employee_id', 'الموظف', 'select:employees', 'req'], ['p_attendance_date', 'التاريخ', 'date', 'req'],
        ['p_status', 'الحالة', 'select:attStatus', 'req'], ['p_check_in', 'وقت الحضور', 'time'],
        ['p_check_out', 'وقت الانصراف', 'time'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'advances': { paged: false,
      rpc: 'rpc_employee_advances_list', t: 'السلف والأقساط', icon: 'banknote', openFilter: true,
      emptyT: 'لا توجد سلف', emptyD: 'مفيش سلف مسجلة. السلفة بتتعمل من طلبات الموظفين بنوع «سلفة».',
      cols: [['advanceNo', 'رقم السلفة'], ['employeeName', 'الموظف'], ['departmentName', 'القسم'],
      ['advanceDate', 'التاريخ'], ['amount', 'المبلغ', 'money'], ['settledAmount', 'المسدد', 'money'],
      ['remaining', 'المتبقي', 'money'], ['installmentsCount', 'عدد الأقساط', 'int'],
      ['installmentsPaid', 'أقساط مدفوعة', 'int'], ['installmentAmount', 'قيمة القسط', 'money'], ['status', 'الحالة', 'tag']],
      links: [['طلبات الموظفين', 'hr-requests'], ['الخصومات والجزاءات', 'hr-deductions']],
      rowOps: [{ name: 'plan', icon: 'calculator', label: 'خطة أقساط', title: 'خطة أقساط السلفة', rpc: 'rpc_employee_advance_plan', idArg: 'p_advance_id',
        fields: [['p_installment_amount', 'قيمة القسط', 'num', 'req'], ['p_start_date', 'بداية الأقساط', 'date']] }]
    },
    'hr-deductions': {
      rpc: 'rpc_hr_deductions_list', t: 'الخصومات والجزاءات', icon: 'banknote', dates: true,
      emptyT: 'لا توجد خصومات', emptyD: 'مفيش خصومات أو جزاءات مسجلة في الفترة دي.',
      cols: [['deductionNo', 'الرقم'], ['employeeName', 'الموظف'], ['departmentName', 'القسم'],
      ['kind', 'النوع'], ['amount', 'المبلغ', 'money'], ['deductionDate', 'التاريخ'], ['reason', 'السبب'], ['status', 'الحالة', 'tag']],
      totals: [['totalAmount', 'إجمالي الخصومات', 'money']],
      addLabel: 'خصم جديد',
      links: [['السلف والأقساط', 'advances'], ['طلبات الموظفين', 'hr-requests']],
      rowOps: [{ name: 'approve', icon: 'check', label: 'اعتماد', kind: 'rowApprove', rpc: 'rpc_hr_deduction_save', idArg: 'p_id',
        set: { p_status: 'معتمد' }, confirm: 'تعتمد الخصم ده؟ المسير بيحسب المعتمد بس.',
        map: { p_employee_id: 'employeeId', p_kind: 'kind', p_amount: 'amount', p_deduction_date: 'deductionDate', p_reason: 'reason', p_notes: 'notes' } },
        { name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_deduction_delete', idArg: 'p_id', confirm: 'تحذف الخصم ده؟' }],
      save: {
        rpc: 'rpc_hr_deduction_save', idArg: 'p_id',
        rowMap: { p_employee_id: 'employeeId', p_kind: 'kind', p_amount: 'amount', p_deduction_date: 'deductionDate', p_status: 'status', p_reason: 'reason', p_notes: 'notes' },
        fields: [['p_employee_id', 'الموظف', 'select:employees', 'req'], ['p_kind', 'نوع الخصم', 'select:dedKind', 'req'],
        ['p_amount', 'المبلغ', 'num', 'req'], ['p_deduction_date', 'التاريخ', 'date'],
        ['p_status', 'الحالة', 'select:dedStatus'], ['p_reason', 'السبب', 'area'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-transfers': {
      rpc: 'rpc_hr_transfers_list', t: 'التنقلات', icon: 'arrow-right', dates: true,
      emptyT: 'لا توجد تنقلات', emptyD: 'مفيش تنقلات مسجلة في الفترة دي. اضغط «تنقل جديد».',
      cols: [['transferNo', 'رقم التنقل'], ['employeeName', 'الموظف'], ['fromDepartmentName', 'من قسم'],
      ['toDepartmentName', 'إلى قسم'], ['fromGradeName', 'من درجة'], ['toGradeName', 'إلى درجة'],
      ['effectiveDate', 'تاريخ التنفيذ'], ['status', 'الحالة', 'tag'], ['decidedAt', 'تاريخ القرار']],
      status: HR_DOC_STATUS, filterParam: 'p_status',
      addLabel: 'تنقل جديد',
      links: [['الترقيات', 'hr-promotions'], ['الموظفون', 'employees']],
      rowOps: [
        { name: 'apply', icon: 'check', label: 'اعتماد', rpc: 'rpc_hr_transfer_apply', idArg: 'p_id', confirm: 'اعتماد التنقل بينقل الموظف فعلاً للقسم أو الدرجة الجديدة. تكمل؟' },
        { name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_transfer_delete', idArg: 'p_id', confirm: 'تحذف التنقل ده؟' }
      ],
      save: {
        rpc: 'rpc_hr_transfer_save', idArg: 'p_id',
        rowMap: { p_employee_id: 'employeeId', p_to_department_id: 'toDepartmentId', p_to_grade_id: 'toGradeId',
          p_effective_date: 'effectiveDate', p_reason: 'reason', p_status: 'status', p_notes: 'notes' },
        validate: function (p) {
          if (!p.p_to_department_id && !p.p_to_grade_id) return 'لازم تختار قسم أو درجة واحدة على الأقل — الداتابيز بترفض تنقل من غيرهم.';
          return null;
        },
        fields: [['p_employee_id', 'الموظف', 'select:employees', 'req'], ['p_to_department_id', 'إلى قسم', 'select:departments'],
        ['p_to_grade_id', 'إلى درجة', 'select:grades'], ['p_effective_date', 'تاريخ التنفيذ', 'date', 'req'],
        ['p_status', 'الحالة', 'select:hrStatus'], ['p_reason', 'السبب', 'area'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-promotions': {
      rpc: 'rpc_hr_promotions_list', t: 'الترقيات', icon: 'arrow-right', dates: true,
      emptyT: 'لا توجد ترقيات', emptyD: 'مفيش ترقيات مسجلة في الفترة دي. اضغط «ترقية جديدة».',
      cols: [['promotionNo', 'رقم الترقية'], ['employeeName', 'الموظف'], ['departmentName', 'القسم'],
      ['fromGradeName', 'من درجة'], ['toGradeName', 'إلى درجة'], ['oldSalary', 'الراتب القديم', 'money'],
      ['newSalary', 'الراتب الجديد', 'money'], ['effectiveDate', 'تاريخ التنفيذ'], ['status', 'الحالة', 'tag']],
      status: HR_DOC_STATUS, filterParam: 'p_status',
      addLabel: 'ترقية جديدة',
      links: [['التنقلات', 'hr-transfers'], ['التقييمات', 'hr-appraisals'], ['الموظفون', 'employees']],
      rowOps: [
        { name: 'apply', icon: 'check', label: 'اعتماد', rpc: 'rpc_hr_promotion_apply', idArg: 'p_id', confirm: 'اعتماد الترقية بيحدّث درجة الموظف وراتبه الأساسي. تكمل؟' },
        { name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_promotion_delete', idArg: 'p_id', confirm: 'تحذف الترقية دي؟' }
      ],
      save: {
        rpc: 'rpc_hr_promotion_save', idArg: 'p_id',
        rowMap: { p_employee_id: 'employeeId', p_to_grade_id: 'toGradeId', p_new_salary: 'newSalary',
          p_effective_date: 'effectiveDate', p_reason: 'reason', p_status: 'status', p_notes: 'notes' },
        fields: [['p_employee_id', 'الموظف', 'select:employees', 'req'], ['p_to_grade_id', 'إلى درجة', 'select:grades', 'req'],
        ['p_new_salary', 'الراتب الجديد', 'num'], ['p_effective_date', 'تاريخ التنفيذ', 'date', 'req'],
        ['p_status', 'الحالة', 'select:hrStatus'], ['p_reason', 'السبب', 'area'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-appraisals': {
      rpc: 'rpc_hr_appraisals_list', t: 'التقييمات', icon: 'target', dates: true,
      emptyT: 'لا توجد تقييمات', emptyD: 'مفيش تقييمات مسجلة في الفترة دي. اضغط «تقييم جديد».',
      cols: [['appraisalNo', 'رقم التقييم'], ['employeeName', 'الموظف'], ['departmentName', 'القسم'],
      ['periodFrom', 'من'], ['periodTo', 'إلى'], ['score', 'الدرجة'], ['rating', 'التقدير'],
      ['reviewerName', 'المقيّم'], ['status', 'الحالة', 'tag']],
      status: HR_DOC_STATUS, filterParam: 'p_status',
      addLabel: 'تقييم جديد',
      links: [['الترقيات', 'hr-promotions'], ['الموظفون', 'employees']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_appraisal_delete', idArg: 'p_id', confirm: 'تحذف التقييم ده؟' }],
      save: {
        rpc: 'rpc_hr_appraisal_save', idArg: 'p_id',
        rowMap: { p_employee_id: 'employeeId', p_period_from: 'periodFrom', p_period_to: 'periodTo', p_score: 'score',
          p_rating: 'rating', p_reviewer_employee_id: 'reviewerEmployeeId', p_status: 'status', p_notes: 'notes' },
        fields: [['p_employee_id', 'الموظف', 'select:employees', 'req'], ['p_period_from', 'من تاريخ', 'date', 'req'],
        ['p_period_to', 'إلى تاريخ', 'date', 'req'], ['p_score', 'الدرجة (0-100)', 'num', 'req'],
        ['p_rating', 'التقدير', 'text'], ['p_reviewer_employee_id', 'المقيّم', 'select:employees'],
        ['p_status', 'الحالة', 'select:hrStatus'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-courses': {
      rpc: 'rpc_hr_courses_list', t: 'الدورات التدريبية', icon: 'file-text', dates: true,
      emptyT: 'لا توجد دورات', emptyD: 'مفيش دورات تدريبية مسجلة. اضغط «دورة جديدة».',
      cols: [['code', 'الكود'], ['name', 'الدورة'], ['provider', 'الجهة'], ['fromDate', 'من'], ['toDate', 'إلى'],
      ['cost', 'التكلفة', 'money'], ['departmentName', 'القسم'], ['isActive', 'مفعّلة', 'bool'],
      ['enrolledCount', 'مسجلين', 'int'], ['attendedCount', 'حضروا', 'int']],
      addLabel: 'دورة جديدة',
      links: [['تسجيل الدورات', 'hr-enrollments'], ['الموظفون', 'employees']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_course_delete', idArg: 'p_id', confirm: 'تحذف الدورة دي؟' }],
      save: {
        rpc: 'rpc_hr_course_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_provider: 'provider', p_from_date: 'fromDate', p_to_date: 'toDate',
          p_cost: 'cost', p_department_id: 'departmentId', p_is_active: 'isActive', p_notes: 'notes' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم الدورة', 'text', 'req'], ['p_provider', 'الجهة المنظمة', 'text'],
        ['p_from_date', 'من تاريخ', 'date'], ['p_to_date', 'إلى تاريخ', 'date'], ['p_cost', 'التكلفة', 'num'],
        ['p_department_id', 'القسم', 'select:departments'], ['p_is_active', 'مفعّلة', 'bool'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-enrollments': {
      rpc: 'rpc_hr_course_enrollments_list', t: 'تسجيل الدورات', icon: 'user-cog', dates: true,
      emptyT: 'لا يوجد تسجيل', emptyD: 'مفيش تسجيلات في الدورات في الفترة دي.',
      cols: [['courseCode', 'كود الدورة'], ['courseName', 'الدورة'], ['employeeName', 'الموظف'],
      ['departmentName', 'القسم'], ['status', 'الحالة', 'tag'], ['score', 'الدرجة'], ['fromDate', 'من'], ['toDate', 'إلى']],
      status: ['مسجل', 'حضر', 'لم يحضر', 'ملغي'], filterParam: 'p_status',
      addLabel: 'تسجيل موظف',
      links: [['الدورات التدريبية', 'hr-courses'], ['الموظفون', 'employees']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_course_enrollment_delete', idArg: 'p_id', confirm: 'تحذف التسجيل ده؟' }],
      save: {
        rpc: 'rpc_hr_course_enroll', idArg: 'p_id',
        rowMap: { p_course_id: 'courseId', p_employee_id: 'employeeId', p_status: 'status', p_score: 'score', p_notes: 'notes' },
        fields: [['p_course_id', 'الدورة', 'select:courses', 'req'], ['p_employee_id', 'الموظف', 'select:employees', 'req'],
        ['p_status', 'الحالة', 'select:enrollStatus'], ['p_score', 'الدرجة', 'num'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-applicants': {
      rpc: 'rpc_hr_applicants_list', t: 'المتقدمون', icon: 'user-cog', dates: true,
      emptyT: 'لا يوجد متقدمون', emptyD: 'مفيش متقدمين مسجلين في الفترة دي. اضغط «متقدم جديد».',
      cols: [['name', 'الاسم'], ['phone', 'الهاتف'], ['position', 'الوظيفة'], ['departmentName', 'القسم'],
      ['source', 'المصدر'], ['status', 'الحالة', 'tag'], ['appliedAt', 'تاريخ التقديم'],
      ['expectedSalary', 'الراتب المتوقع', 'money'], ['offersCount', 'عروض', 'int'], ['offerStatus', 'حالة العرض', 'tag']],
      status: ['جديد', 'مراجعة', 'مقابلة', 'مقبول', 'مرفوض'], filterParam: 'p_status',
      addLabel: 'متقدم جديد',
      links: [['عروض العمل', 'hr-offers']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_applicant_delete', idArg: 'p_id', confirm: 'تحذف المتقدم ده؟' }],
      save: {
        rpc: 'rpc_hr_applicant_save', idArg: 'p_id',
        rowMap: { p_name: 'name', p_phone: 'phone', p_email: 'email', p_position: 'position', p_department_id: 'departmentId',
          p_source: 'source', p_status: 'status', p_applied_at: 'appliedAt', p_expected_salary: 'expectedSalary', p_notes: 'notes' },
        fields: [['p_name', 'الاسم', 'text', 'req'], ['p_phone', 'الهاتف', 'text'], ['p_email', 'البريد', 'text'],
        ['p_position', 'الوظيفة', 'text'], ['p_department_id', 'القسم', 'select:departments'],
        ['p_source', 'المصدر', 'text'], ['p_status', 'الحالة', 'select:applicantStatus'],
        ['p_applied_at', 'تاريخ التقديم', 'date'], ['p_expected_salary', 'الراتب المتوقع', 'num'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-offers': {
      rpc: 'rpc_hr_offers_list', t: 'عروض العمل', icon: 'file-text', dates: true,
      emptyT: 'لا توجد عروض', emptyD: 'مفيش عروض عمل مسجلة في الفترة دي.',
      cols: [['offerNo', 'رقم العرض'], ['applicantName', 'المتقدم'], ['position', 'الوظيفة'], ['departmentName', 'القسم'],
      ['gradeName', 'الدرجة'], ['salary', 'الراتب', 'money'], ['offerDate', 'تاريخ العرض'],
      ['startDate', 'بداية العمل'], ['status', 'الحالة', 'tag']],
      status: ['مسودة', 'مرسل', 'مقبول', 'مرفوض', 'ملغي'], filterParam: 'p_status',
      addLabel: 'عرض جديد',
      links: [['المتقدمون', 'hr-applicants'], ['الموظفون', 'employees']],
      rowOps: [
        { name: 'accept', icon: 'check', label: 'تعيين', title: 'تعيين المتقدم من العرض', rpc: 'rpc_hr_offer_accept', idArg: 'p_offer_id',
          fields: [['p_hire_date', 'تاريخ التعيين', 'date']] },
        { name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_offer_delete', idArg: 'p_id', confirm: 'تحذف العرض ده؟' }
      ],
      save: {
        rpc: 'rpc_hr_offer_save', idArg: 'p_id',
        rowMap: { p_applicant_id: 'applicantId', p_department_id: 'departmentId', p_grade_id: 'gradeId', p_position: 'position',
          p_salary: 'salary', p_offer_date: 'offerDate', p_start_date: 'startDate', p_status: 'status', p_notes: 'notes' },
        fields: [['p_applicant_id', 'المتقدم', 'select:applicants', 'req'], ['p_position', 'الوظيفة', 'text', 'req'],
        ['p_department_id', 'القسم', 'select:departments'], ['p_grade_id', 'الدرجة', 'select:grades'],
        ['p_salary', 'الراتب', 'num'], ['p_offer_date', 'تاريخ العرض', 'date'], ['p_start_date', 'بداية العمل', 'date'],
        ['p_status', 'الحالة', 'select:offerStatus'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-eos': {
      rpc: 'rpc_hr_eos_list', t: 'إنهاء الخدمة', icon: 'file-text', paged: false,
      emptyT: 'لا توجد تسويات', emptyD: 'مفيش تسويات نهاية خدمة. اضغط «تسوية جديدة» — بتتحفظ مسودة الأول، وبعدها «صرف» بيعمل القيد.',
      cols: [['employeeName', 'الموظف'], ['settlementDate', 'تاريخ التسوية'], ['hireDate', 'تاريخ التعيين'],
      ['serviceYears', 'سنوات الخدمة'], ['basicSalary', 'الراتب', 'money'], ['gratuity', 'المكافأة', 'money'],
      ['leaveAmount', 'بدل الإجازات', 'money'], ['total', 'الإجمالي', 'money'], ['status', 'الحالة', 'tag'],
      ['journalNumber', 'القيد'], ['paidAt', 'تاريخ الصرف']],
      status: ['مسودة', 'معتمد', 'مدفوع', 'ملغي'], filterParam: 'p_status',
      links: [['الموظفون', 'employees'], ['سلالم المكافأة', 'gratuity-slabs']],
      topActions: [{ name: 'eosSettle', label: 'تسوية جديدة', icon: 'plus', kind: 'eosSettle' }],
      rowOps: [
        { name: 'post', icon: 'save', label: 'صرف', title: 'صرف التسوية (بيعمل القيد)', rpc: 'rpc_hr_eos_post', idArg: 'p_settlement_id',
          fields: [['p_entry_date', 'تاريخ القيد', 'date'], ['p_payment_account', 'حساب الدفع', 'text']] },
        { name: 'cancel', icon: 'circle-x', label: 'إلغاء', title: 'إلغاء التسوية (مسودة مش في الدفاتر)',
          rpc: 'rpc_hr_eos_cancel', idArg: 'p_settlement_id',
          when: function (r) { return String(r.status || '') === 'مسودة'; },
          fields: [['p_reason', 'سبب الإلغاء', 'area', 'req']] },
        { name: 'reverse', icon: 'rotate-ccw', label: 'عكس القيد', title: 'عكس قيد التسوية (بيترحّل قيد جديد)',
          rpc: 'rpc_hr_eos_reverse', idArg: 'p_settlement_id',
          when: function (r) { return String(r.status || '') === 'مدفوع'; },
          validate: function (p) { return stCheckDate(p.p_reverse_date); },
          fields: [['p_reason', 'سبب العكس', 'area', 'req'],
          ['p_reverse_date', 'تاريخ العكس', 'date', 'req', function () { return stToday(); }]] }
      ]
    },
    'stocktakes': {
      rpc: 'rpc_stocktakes_list', t: 'الجرد', icon: 'clipboard-list', limitOffset: true,
      emptyT: 'لا توجد جلسات جرد', emptyD: 'مفيش جلسات جرد على النظام. اضغط «جلسة جديدة» — بتختار المستودع، وبعد كده بتفتح الجلسة وتعدّ الأصناف وترحّل بتاريخ الجرد اللي تختاره.',
      custom: 'stocktakeSession', whMap: true,
      cols: [['doc_no', 'رقم المستند'], ['warehouseName', 'المستودع'], ['status', 'الحالة', 'tag'],
      ['started_at', 'بدأت', 'date'], ['posted_at', 'تاريخ الترحيل', 'date'], ['total_variance_value', 'فرق القيمة', 'money']],
      detail: { row: true },
      save: {
        rpc: 'rpc_stocktake_start', label: 'جلسة جديدة',
        fields: [['p_warehouse_id', 'المستودع', 'select:warehouses', 'req'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'gratuity-slabs': {
      rpc: 'rpc_hr_gratuity_slabs_list', t: 'سلالم مكافأة نهاية الخدمة', icon: 'calculator', paged: false,
      emptyT: 'لا توجد سلالم', emptyD: 'مفيش سلالم مكافأة معرّفة. اضغط «سلم جديد» — كل سلم بيحدد شريحة سنوات الخدمة ومعاملها، والتسوية بتستخدمه في حساب المكافأة.',
      cols: [['fromYears', 'من سنة', 'num2'], ['toYears', 'إلى سنة', 'num2'], ['fraction', 'المعامل', 'num2'], ['notes', 'ملاحظات']],
      links: [['إنهاء الخدمة', 'hr-eos']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_gratuity_slab_delete', idArg: 'p_id',
        confirm: 'تحذف السلم ده؟ التسويات الجديدة مش هتلاقي الشريحة دي.' }],
      save: {
        rpc: 'rpc_hr_gratuity_slab_save', idArg: 'p_id', label: 'سلم جديد',
        rowMap: { p_id: 'id', p_from_years: 'fromYears', p_to_years: 'toYears', p_fraction: 'fraction', p_notes: 'notes' },
        validate: function (p) {
          var to = (p.p_to_years === null || p.p_to_years === '' || p.p_to_years === undefined) ? null : Number(p.p_to_years);
          if (to !== null && Number(p.p_from_years) >= to) return '«إلى سنة» لازم تكون أكبر من «من سنة» — غير كده الشريحة مش هتشتغل.';
          if (Number(p.p_fraction) <= 0) return 'المعامل لازم يكون أكبر من صفر.';
          return null;
        },
        fields: [['p_from_years', 'من سنة (سنوات الخدمة)', 'num', 'req'], ['p_to_years', 'إلى سنة (سيبها فاضية = مفتوحة)', 'num'],
        ['p_fraction', 'المعامل (شهر لكل سنة)', 'num', 'req'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'items': {
      rpc: 'rpc_items_list', t: 'الأصناف', icon: 'boxes',
      emptyT: 'لا توجد أصناف', emptyD: 'مفيش أصناف مطابقة. جرّب بحث تاني أو شيل فلتر النواقص.',
      cols: [['product_code', 'كود الصنف'], ['product_name', 'الاسم'], ['warehouse_name', 'المخزن'],
      ['quantity', 'الكمية', 'num2'], ['price', 'سعر البيع', 'money'], ['stock_value', 'القيمة', 'money'],
      ['status', 'الحالة', 'arstatus'], ['is_low_stock', 'ناقص', 'flag']],
      switchParam: 'p_low_stock', switchLabel: 'النواقص بس', codeSearch: true,
      totals: [['quantity', 'إجمالي الكمية'], ['stock_value', 'قيمة المخزون', 'money'], ['low_stock_count', 'أصناف ناقصة']],
      links: [['مراكز التكلفة', 'cost-centers']],
      detail: { row: true }
    },
    'cost-centers': {
      rpc: 'rpc_cost_centers_list', t: 'مراكز التكلفة', icon: 'calculator',
      emptyT: 'لا توجد مراكز تكلفة', emptyD: 'مفيش مراكز تكلفة مسجلة. اضغط «مركز جديد».',
      cols: [['code', 'الكود'], ['name', 'المركز'], ['level', 'المستوى', 'int'], ['is_active', 'مفعّل', 'bool'], ['description', 'الوصف']],
      addLabel: 'مركز جديد',
      links: [['قيود اليومية', 'route:journals']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'cost_center_delete', idArg: 'p_id', confirm: 'تحذف مركز التكلفة ده؟' }],
      save: {
        rpc: 'cost_center_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_is_active: 'is_active', p_description: 'description' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم المركز', 'text', 'req'],
        ['p_is_active', 'مفعّل', 'bool'], ['p_description', 'الوصف', 'area']]
      }
    },
    'work-schedules': { paged: false,
      rpc: 'rpc_hr_work_schedules_list', t: 'جداول العمل', icon: 'clock',
      emptyT: 'لا توجد جداول عمل', emptyD: 'مفيش جداول عمل متسجلة لسه. اضغط «جدول جديد» وابدأ.',
      cols: [['name', 'الجدول'], ['startTime', 'من', 'time'], ['endTime', 'إلى', 'time'], ['breakMinutes', 'راحة (دقيقة)', 'int'],
      ['workDaysLabels', 'أيام العمل'], ['lateGraceMinutes', 'سماح تأخير (دقيقة)', 'int'],
      ['overtimeMinMinutes', 'حد الإضافي (دقيقة)', 'int'], ['dailyHours', 'ساعات اليوم'], ['isDefault', 'افتراضي', 'bool'],
      ['active', 'مفعّل', 'bool'], ['employeesCount', 'الموظفون', 'int']],
      addLabel: 'جدول جديد',
      links: [['الحضور', 'attendance'], ['العطلات الرسمية', 'hr-holidays']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_work_schedule_delete', idArg: 'p_id', confirm: 'تحذف جدول العمل ده؟' }],
      save: {
        rpc: 'rpc_hr_work_schedule_save', idArg: 'p_id',
        rowMap: { p_name: 'name', p_start_time: 'startTime', p_end_time: 'endTime', p_break_minutes: 'breakMinutes',
          p_work_days: 'workDays', p_late_grace_minutes: 'lateGraceMinutes', p_overtime_min_minutes: 'overtimeMinMinutes',
          p_is_default: 'isDefault', p_active: 'active', p_notes: 'notes' },
        fields: [['p_name', 'اسم الجدول', 'text', 'req'], ['p_start_time', 'بداية العمل', 'time'], ['p_end_time', 'نهاية العمل', 'time'],
        ['p_work_days', 'أيام العمل', 'days'], ['p_break_minutes', 'الراحة (دقيقة)', 'num'],
        ['p_late_grace_minutes', 'سماح التأخير (دقيقة)', 'num'], ['p_overtime_min_minutes', 'أقل مدة إضافي (دقيقة)', 'num'],
        ['p_is_default', 'الجدول الافتراضي', 'bool'], ['p_active', 'مفعّل', 'bool'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-holidays': { paged: false,
      rpc: 'rpc_hr_holidays_list', t: 'العطلات الرسمية', icon: 'calendar', yearFilter: true,
      emptyT: 'لا توجد عطلات مسجلة', emptyD: 'مفيش عطلات رسمية مسجلة لسه. اضغط «عطلة جديدة» وابدأ.',
      cols: [['name', 'العطلة'], ['holidayDate', 'التاريخ'], ['isPaid', 'مدفوعة', 'bool'], ['notes', 'ملاحظات']],
      addLabel: 'عطلة جديدة',
      links: [['جداول العمل', 'work-schedules'], ['الحضور', 'attendance']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_holiday_delete', idArg: 'p_id', confirm: 'تحذف العطلة دي؟' }],
      save: {
        rpc: 'rpc_hr_holiday_save', idArg: 'p_id',
        rowMap: { p_name: 'name', p_date: 'holidayDate', p_is_paid: 'isPaid', p_notes: 'notes' },
        fields: [['p_name', 'اسم العطلة', 'text', 'req'], ['p_date', 'التاريخ', 'date', 'req'],
        ['p_is_paid', 'مدفوعة', 'bool'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'hr-leaves': {
      rpc: 'rpc_hr_leaves_list', t: 'طلبات الإجازة', icon: 'calendar', dates: true,
      emptyT: 'لا توجد طلبات إجازة', emptyD: 'مفيش طلبات إجازة في الفترة دي. اضغط «طلب إجازة» وابدأ.',
      cols: [['requestNo', 'رقم الطلب'], ['employeeName', 'الموظف'], ['departmentName', 'القسم'],
      ['leaveTypeName', 'نوع الإجازة'], ['fromDate', 'من'], ['toDate', 'إلى'], ['days', 'الأيام', 'int'],
      ['status', 'الحالة', 'tag'], ['decidedAt', 'تاريخ القرار']],
      addLabel: 'طلب إجازة',
      links: [['أرصدة الإجازات', 'leave-balance'], ['أنواع الإجازات', 'leave-types'], ['الحضور', 'attendance']],
      rowOps: [{ name: 'decide', icon: 'check', label: 'قرار', title: 'قرار على طلب الإجازة', rpc: 'rpc_hr_request_decide', idArg: 'p_request_id',
        fields: [['p_decision', 'القرار', 'select:hrDecision', 'req'], ['p_notes', 'ملاحظات', 'area']] },
        { name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_leave_delete', idArg: 'p_id', confirm: 'تحذف طلب الإجازة ده؟' }],
      save: {
        rpc: 'rpc_hr_leave_save', idArg: 'p_id',
        rowMap: { p_employee_id: 'employeeId', p_leave_type_id: 'leaveTypeId', p_from_date: 'fromDate', p_to_date: 'toDate', p_reason: 'reason', p_notes: 'notes' },
        fields: [['p_employee_id', 'الموظف', 'select:employees', 'req'], ['p_leave_type_id', 'نوع الإجازة', 'select:leaveTypes', 'req'],
        ['p_from_date', 'من تاريخ', 'date', 'req'], ['p_to_date', 'إلى تاريخ', 'date', 'req'],
        ['p_reason', 'السبب', 'area'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'leave-types': {
      rpc: 'rpc_hr_leave_types_list', t: 'أنواع الإجازات', icon: 'calendar',
      emptyT: 'لا توجد أنواع إجازات', emptyD: 'مفيش أنواع إجازات متسجلة لسه. اضغط «نوع جديد» وابدأ.',
      cols: [['code', 'الكود'], ['name', 'الاسم'], ['annualDays', 'الأيام السنوية', 'int'],
      ['isPaid', 'مدفوعة', 'bool'], ['isActive', 'مفعّل', 'bool'], ['employeesCount', 'عدد الموظفين', 'int']],
      addLabel: 'نوع جديد',
      links: [['أرصدة الإجازات', 'leave-balance'], ['طلبات الإجازة', 'hr-leaves']],
      rowOps: [{ name: 'del', icon: 'circle-x', label: 'حذف', rpc: 'rpc_hr_leave_type_delete', idArg: 'p_id', confirm: 'تحذف نوع الإجازة ده؟' }],
      save: {
        rpc: 'rpc_hr_leave_type_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_annual_days: 'annualDays', p_is_paid: 'isPaid', p_is_active: 'isActive', p_notes: 'notes' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم النوع', 'text', 'req'],
        ['p_annual_days', 'الأيام السنوية', 'num'], ['p_is_paid', 'مدفوعة', 'bool'],
        ['p_is_active', 'مفعّل', 'bool'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'leave-balance': {
      custom: 'leaveBalance', t: 'أرصدة الإجازات', icon: 'file-text',
      links: [['طلبات الإجازة', 'hr-leaves'], ['أنواع الإجازات', 'leave-types'], ['الحضور', 'attendance']]
    },
    'hr-requests': {
      rpc: 'rpc_hr_requests_list', t: 'طلبات الموظفين', icon: 'inbox', noSearch: true, dates: true,
      emptyT: 'لا توجد طلبات', emptyD: 'مفيش طلبات موظفين مسجلة في الفترة دي.',
      cols: [['requestNo', 'رقم الطلب'], ['employeeName', 'الموظف'], ['jobTitle', 'المسمى'],
      ['departmentName', 'القسم'], ['kind', 'النوع'], ['status', 'الحالة', 'tag'],
      ['fromDate', 'من'], ['toDate', 'إلى'], ['days', 'الأيام', 'int'], ['amount', 'المبلغ', 'money']],
      totals: [['requests', 'الطلبات'], ['pending', 'بانتظار القرار'], ['amount_total', 'إجمالي المبالغ', 'money']],
      addLabel: 'طلب جديد',
      links: [['الموظفون', 'employees'], ['مسيرات الرواتب', 'payroll-entries']],
      rowOps: [
        { name: 'decide', icon: 'check', label: 'قرار', title: 'قرار على الطلب', rpc: 'rpc_hr_request_decide', idArg: 'p_request_id',
          fields: [['p_decision', 'القرار', 'select:hrDecision', 'req'], ['p_notes', 'ملاحظات', 'area']] },
        { name: 'cancel', icon: 'circle-x', label: 'إلغاء', title: 'إلغاء الطلب', rpc: 'rpc_hr_request_cancel', idArg: 'p_request_id',
          fields: [['p_notes', 'سبب الإلغاء', 'area']] }
      ],
      save: {
        rpc: 'rpc_hr_request_create',
        fields: [['p_employee_id', 'الموظف', 'select:employees', 'req'], ['p_kind', 'نوع الطلب', 'text', 'req'],
        ['p_from_date', 'من تاريخ', 'date'], ['p_to_date', 'إلى تاريخ', 'date'],
        ['p_amount', 'المبلغ', 'num'], ['p_reason', 'السبب', 'area']]
      }
    },
    'payroll-structures': { paged: false,
      rpc: 'rpc_salary_structures_list', t: 'هياكل الرواتب', icon: 'calculator',
      emptyT: 'لا توجد هياكل رواتب', emptyD: 'مفيش هياكل رواتب متسجلة لسه.',
      cols: [['code', 'الكود'], ['name', 'الاسم'], ['isActive', 'مفعّل', 'bool'], ['lines', 'عدد البنود', 'int']],
      totals: [['structures', 'الهياكل']],
      links: [['مسيرات الرواتب', 'payroll-entries'], ['تشغيل الرواتب', 'payroll-run'], ['كشف البنك والقسائم', 'payroll-sheet']],
      topActions: [{ name: 'salaryAssign', label: 'تعيين هيكل لموظف', icon: 'user-cog', kind: 'salaryAssign' }],
      addLabel: 'هيكل جديد',
      save: {
        rpc: 'rpc_salary_structure_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_is_active: 'isActive' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم الهيكل', 'text', 'req'], ['p_is_active', 'مفعّل', 'bool']]
      }
    },
    'payroll-sheet': {
      custom: 'payrollSheet', t: 'كشف البنك والقسائم', icon: 'printer',
      links: [['مسيرات الرواتب', 'payroll-entries'], ['هياكل الرواتب', 'payroll-structures']]
    },
    'payroll-run': {
      rpc: null, t: 'تشغيل الرواتب', icon: 'calculator', custom: 'payrollRun'
    },
    'payroll-components': { paged: false,
      rpc: 'rpc_salary_components_list', t: 'مكونات الرواتب', icon: 'sliders-horizontal',
      emptyT: 'لا توجد مكونات رواتب', emptyD: 'مفيش مكونات رواتب متسجلة لسه.',
      cols: [['code', 'الكود'], ['name', 'الاسم'], ['type', 'النوع'], ['account', 'الحساب'], ['isStatutory', 'قانوني', 'bool']],
      totals: [['components', 'المكونات']],
      addLabel: 'مكوّن جديد',
      save: {
        rpc: 'rpc_salary_component_save', idArg: 'p_id',
        rowMap: { p_code: 'code', p_name: 'name', p_component_type: 'type', p_account_name: 'account', p_is_statutory: 'isStatutory' },
        fields: [['p_code', 'الكود', 'text'], ['p_name', 'اسم المكوّن', 'text', 'req'],
        ['p_component_type', 'النوع', 'select:compType'], ['p_account_name', 'الحساب', 'text'],
        ['p_is_statutory', 'قانوني', 'bool']]
      }
    },
    'qm-inspections': {
      rpc: 'rpc_qm_inspections_list', t: 'فحوصات الجودة', icon: 'shield-check',
      emptyT: 'لا توجد فحوصات جودة', emptyD: 'مفيش فحوصات جودة متسجلة لسه.',
      cols: [['number', 'الرقم'], ['templateName', 'القالب'], ['referenceType', 'نوع المرجع'], ['referenceName', 'المرجع'],
      ['reportDate', 'تاريخ التقرير'], ['sampleSize', 'حجم العينة', 'int'], ['readings', 'القراءات', 'int'], ['status', 'الحالة', 'tag']],
      totals: [['inspections', 'الفحوصات']],
      links: [['قوالب الجودة', 'qm-templates'], ['معايير الجودة', 'qm-parameters']]
    },
    'qm-templates': { paged: false,
      rpc: 'rpc_qm_templates_list', t: 'قوالب الجودة', icon: 'file-chart-column',
      emptyT: 'لا توجد قوالب جودة', emptyD: 'مفيش قوالب جودة متسجلة لسه.',
      cols: [['name', 'اسم القالب'], ['itemName', 'الصنف'], ['lines', 'عدد البنود', 'int']],
      totals: [['templates', 'القوالب']],
      addLabel: 'قالب جديد',
      save: {
        rpc: 'rpc_qm_template_save', idArg: 'p_id',
        rowMap: { p_name: 'name' },
        fields: [['p_name', 'اسم القالب', 'text', 'req'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'qm-parameters': { paged: false,
      rpc: 'rpc_qm_parameters_list', t: 'معايير الجودة', icon: 'sliders-horizontal',
      emptyT: 'لا توجد معايير جودة', emptyD: 'مفيش معايير جودة متسجلة لسه.',
      cols: [['name', 'اسم المعيار'], ['notes', 'ملاحظات']],
      totals: [['parameters', 'المعايير']],
      addLabel: 'معيار جديد',
      save: {
        rpc: 'rpc_qm_parameter_save', idArg: 'p_id',
        rowMap: { p_name: 'name', p_notes: 'notes' },
        fields: [['p_name', 'اسم المعيار', 'text', 'req'], ['p_notes', 'ملاحظات', 'area']]
      }
    },
    'payroll-entries': {
      rpc: 'rpc_payroll_entries_list', t: 'مسيرات الرواتب', icon: 'calculator',
      cols: [['monthLabel', 'الشهر'], ['periodStart', 'من'], ['periodEnd', 'إلى'], ['status', 'الحالة', 'tag'],
      ['slipsCount', 'عدد القسائم', 'int'], ['totalEarnings', 'الاستحقاقات', 'money'],
      ['totalDeductions', 'الاستقطاعات', 'money'], ['netTotal', 'الصافي', 'money'],
      ['journalNumber', 'قيد الاستحقاق'], ['paidJournalNumber', 'قيد الصرف']],
      status: ['مسودة', 'مسجل', 'مدفوع'], filterParam: 'p_status',
      emptyT: 'لا توجد مسيرات رواتب', emptyD: 'لسه مفيش مسير متحضّر. ابدأ من «تشغيل الرواتب».',
      totals: [['entries', 'المسيرات'], ['draft', 'مسودة'], ['submitted', 'معتمد'], ['paid', 'مدفوع'], ['net_total', 'الصافي', 'money']],
      links: [['تشغيل الرواتب', 'payroll-run']],
      rowOps: [{ name: 'recalc', icon: 'rotate-ccw', label: 'إعادة حساب', rpc: 'rpc_payroll_recalc', idArg: 'p_entry_id', confirm: 'إعادة الحساب بتعكس القيد القديم وتعمل قيد جديد. تكمل؟' }, 
        { name: 'submit', icon: 'check', label: 'اعتماد', title: 'اعتماد المسير', rpc: 'rpc_payroll_submit', idArg: 'p_entry_id', confirm: 'اعتماد المسير؟' },
        { name: 'pay', icon: 'banknote', label: 'صرف', title: 'صرف المسير', rpc: 'rpc_payroll_pay', idArg: 'p_entry_id', confirm: 'صرف المسير؟' }
      ]
    },
    'journals': {
      rpc: 'rpc_journals_list', t: 'قيود اليومية', icon: 'file-text', paged: true,
      emptyT: 'لا توجد قيود', emptyD: 'مفيش قيود مسجلة في الفترة دي.',
      cols: [['number', 'رقم القيد'], ['date', 'التاريخ'], ['source', 'المصدر', 'tag'], ['reference', 'المرجع'],
      ['description', 'الوصف'], ['linesCount', 'السطور', 'int'], ['totalDebit', 'مدين', 'money'], ['totalCredit', 'دائن', 'money']],
      status: ['يدوي', 'تسليم', 'شراء', 'مرتجع', 'رواتب', 'إهلاك'],
      filterParam: 'p_source',
      dates: true,
      topActions: [{ name: 'mj', label: 'قيد جديد', icon: 'plus', kind: 'manualJournal' },
        { name: 'tb', label: 'ميزان المراجعة', icon: 'table', title: 'ميزان المراجعة', kind: 'trialBalance' }],
      detail: { rpc: 'rpc_journal_get', idArg: 'p_id', kind: 'journal' }
    },
    'crm-leads': {
      rpc: 'rpc_crm_leads_list', t: 'العملاء المحتملون', icon: 'target',
      emptyT: 'لا يوجد عملاء محتملون', emptyD: 'مفيش عملاء محتملين متسجلين لسه. اضغط «عميل محتمل جديد».',
      cols: [['number', 'الرقم'], ['personName', 'الاسم'], ['organizationName', 'الجهة'], ['email', 'البريد'],
      ['phone', 'الهاتف'], ['type', 'النوع'], ['source', 'المصدر'], ['status', 'الحالة', 'tag']],
      addLabel: 'عميل محتمل جديد',
      rowOps: [{ name: 'convert', icon: 'user-check', label: 'تحويل لعميل', title: 'تحويل عميل محتمل', rpc: 'rpc_crm_lead_convert', idArg: 'p_lead_id', confirm: 'تحويل العميل المحتمل لعميل فعلي؟' }],
      save: {
        rpc: 'rpc_crm_lead_save',
        idArg: 'p_id',
        rowMap: { p_person_name: 'personName', p_organization_name: 'organizationName', p_email: 'email', p_phone: 'phone', p_lead_type: 'type', p_status: 'status', p_source: 'source' },
        fields: [['p_person_name', 'الاسم', 'text', 'req'], ['p_organization_name', 'الجهة', 'text'],
        ['p_email', 'البريد الإلكتروني', 'text'], ['p_phone', 'الهاتف', 'text'],
        ['p_lead_type', 'النوع', 'select:leadType'], ['p_status', 'الحالة', 'select:leadStatus'],
        ['p_source', 'المصدر', 'text'], ['p_notes', 'ملاحظات', 'area']]
      }
    }
  };

  var DLBL = {
    monthLabel: 'الشهر', month: 'الشهر', status: 'الحالة', slips: 'عدد القسائم', employees: 'الموظفون',
    earnings: 'الاستحقاقات', deductions: 'الاستقطاعات', net: 'الصافي', netTotal: 'الصافي', total: 'الإجمالي',
    entryDate: 'تاريخ القيد', number: 'الرقم', code: 'الكود', name: 'الاسم', notes: 'ملاحظات',
    createdAt: 'تاريخ الإنشاء', journalId: 'القيد', paidAt: 'تاريخ الصرف',
    date: 'التاريخ', customerName: 'العميل',
    reason: 'السبب', invoiceNumber: 'الفاتورة', itemsCount: 'عدد الأصناف', returnNumber: 'رقم المرتجع',
    saleNumber: 'فاتورة البيع', isVoided: 'ملغي', voided: 'ملغي',
    sessionNumber: 'رقم المستند', sessionNo: 'رقم المستند', docNo: 'رقم المستند', documentNo: 'رقم المستند', number2: 'الرقم',
    warehouseName: 'المستودع', warehouse: 'المستودع', startedAt: 'بدأت', started_at: 'بدأت',
    postedAt: 'تاريخ الترحيل', posted_at: 'تاريخ الترحيل', items: 'عدد الأصناف', lines: 'عدد الأصناف',
    varianceValue: 'فرق القيمة', variance: 'الفرق', createdBy: 'أنشأها', closed: 'مقفلة', state: 'الحالة',
    sessionDate: 'تاريخ الجلسة', stocktakeDate: 'تاريخ الجرد', totalVariance: 'إجمالي الفرق'
  };
  Object.assign(DLBL, {
    employeeName: 'الموظف', departmentName: 'القسم', attendanceDate: 'التاريخ', checkIn: 'الحضور', checkOut: 'الانصراف',
    workedHours: 'ساعات العمل', workedMinutes: 'دقائق العمل', lateMinutes: 'تأخير (دقيقة)', overtimeMinutes: 'إضافي (دقيقة)',
    isHoliday: 'عطلة', scheduleName: 'الجدول', presentDays: 'أيام حضور', absentDays: 'أيام غياب', leaveDays: 'أيام إجازة',
    holidayDays: 'أيام عطلات', recordedDays: 'أيام مسجلة', jobTitle: 'المسمى الوظيفي'
  });

  var OPTS = { projectStatus: PROJECT_STATUS, assetStatus: ASSET_STATUS, leadType: ['عميل', 'شركة', 'فرد'], leadStatus: ['جديد', 'مؤهل', 'مرفوض'],
    depMethod: ['شهري', 'دفعة نهائية'], compType: ['استحقاق', 'استقطاع'], empStatus: ['نشط', 'موقوف'], hrDecision: ['اعتماد', 'رفض'], marital: ['أعزب', 'متزوج', 'مطلق', 'أرمل'] };
  OPTS.attStatus = ATT_STATUS;
  OPTS.dedStatus = ['مسودة', 'معتمد', 'ملغي'];
  var HR_DOC_STATUS = ['مسودة', 'معتمد', 'ملغي'];
  OPTS.hrStatus = HR_DOC_STATUS;
  OPTS.offerStatus = ['مسودة', 'مرسل', 'مقبول', 'مرفوض', 'ملغي'];
  OPTS.applicantStatus = ['جديد', 'مراجعة', 'مقابلة', 'مقبول', 'مرفوض'];
  OPTS.enrollStatus = ['مسجل', 'حضر', 'لم يحضر', 'ملغي'];
  OPTS.dedKind = ['خصم', 'جزاء'];
  var CACHE = { customers: null, assetCats: null };

  var ST = {};
  function st(k) {
    if (!ST[k]) ST[k] = { page: 1, size: 25, search: '', status: '', total: 0, rows: [], totals: {}, err: null, busy: false };
    return ST[k];
  }
  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function money(v) {
    var n = Number(v || 0);
    if (typeof egp === 'function') return egp(n);
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ج.م';
  }
  function fmtCell(v, type) {
    if (type === 'bool') return v ? '✓' : '○';
    if (v === null || v === undefined || v === '') return '—';
    if (type === 'money') return money(v);
    if (type === 'time') return esc(String(v).slice(0, 5));
    if (type === 'date') { var dv = String(v || '').slice(0, 10); return dv ? esc(dv) : '—'; }
    if (type === 'num2') return Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (type === 'arstatus') {
      var st = { active: 'مفعّل', inactive: 'موقوف', draft: 'مسودة', archived: 'مؤرشف' };
      var lbl = st[String(v || '').toLowerCase()] || (v ? String(v) : '—');
      var cls = String(v || '').toLowerCase() === 'active' ? 'green' : (String(v || '').toLowerCase() === 'inactive' ? 'red' : 'blue');
      return '<span class="tag2 ' + cls + '">' + esc(lbl) + '</span>';
    }
    if (type === 'flag') return v ? '<span class="tag2 red">ناقص</span>' : '—';
    if (type === 'pct') return Number(v || 0) + '%';
    if (type === 'int') return Number(v || 0).toLocaleString('en-US');
    if (typeof v === 'object') return '—';
    return esc(v);
  }

  function statCards(key) {
    var m = MODULES[key], s = st(key);
    if (!m.totals) return '';
    return '<div class="stats">' + m.totals.map(function (t) {
      var v = s.totals[t[0]];
      var val = t[2] === 'money' ? money(v) : Number(v || 0).toLocaleString('en-US');
      return '<div class="card stat"><span class="chip violet">' + icon(m.icon || 'boxes', 13) + '</span><b>' + val + '</b><span class="l">' + esc(t[1]) + '</span></div>';
    }).join('') + '</div>';
  }

  function tableHtml(key) {
    var m = MODULES[key], s = st(key);
    if (s.err) {
      return '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">تعذّر تحميل البيانات: ' + esc(s.err) + '</div>';
    }
    if (!s.rows.length) {
      return '<div class="card" style="text-align:center;padding:44px 16px">' +
        '<div style="width:46px;height:46px;border-radius:12px;background:#f4f4f7;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">' + icon(m.icon || 'inbox', 20) + '</div>' +
        '<div style="font-size:13.5px;font-weight:600;margin-bottom:4px">' + esc(m.emptyT) + '</div>' +
        '<div class="mut" style="font-size:11.5px">' + esc(m.emptyD) + '</div></div>';
    }
    var pages = Math.max(1, Math.ceil(s.total / s.size));
    var from = (s.page - 1) * s.size;
    var shown = Math.min(s.size, Math.max(0, s.total - from));
    var colsSpec = m.cols;
    if (m.dynamicCols) {
      var keys = Object.keys(s.rows[0] || {}).filter(function (k) { return k !== 'id'; }).slice(0, 8);
      colsSpec = keys.map(function (k) { return [k, DLBL[k] || k]; });
    }
    var head = '<th class="ck"><input type="checkbox" aria-label="تحديد الكل"></th>' +
      colsSpec.map(function (c) { return '<th>' + esc(c[1]) + '</th>'; }).join('') +
      ((m.save && m.save.idArg) || m.rowOps ? '<th style="width:40px"></th>' : '');
    var body = s.rows.map(function (r) {
      return '<tr data-mid="' + esc(r[m.idKey || 'id']) + '" style="cursor:' + (m.detail ? 'pointer' : 'default') + '"><td class="ck"><input type="checkbox" aria-label="تحديد"></td>' + colsSpec.map(function (c, i) {
        var v = r[c[0]], type = c[2];
        var inner = type === 'tag'
          ? '<span class="tag2 ' + (TAGS[v] || 'blue') + '">' + esc(v || '—') + '</span>'
          : fmtCell(v, type);
        var numeric = type === 'money' || type === 'int' || type === 'pct';
        return '<td class="' + (i === 0 ? 'k' : '') + '"' + (numeric ? ' dir="ltr" style="text-align:right"' : '') + '>' + inner + '</td>';
      }).join('') + ((m.save && m.save.idArg) || m.rowOps ? '<td class="ck" style="white-space:nowrap">' +
        (m.save && m.save.idArg ? '<button class="b sq" data-m219edit="' + esc(r[m.idKey || 'id']) + '" aria-label="تعديل" title="تعديل">' + icon('pencil', 12) + '</button>' : '') +
        (m.rowOps || []).filter(function (op) { return !op.when || op.when(r); }).map(function (op) {
          return '<button class="b sq" data-m219op="' + op.name + '" data-mid="' + esc(r[m.idKey || 'id']) + '" aria-label="' + esc(op.label) + '" title="' + esc(op.label) + '">' + icon(op.icon, 12) + '</button>';
        }).join('') + '</td>' : '') + '</tr>';
    }).join('');
    return '<div class="tw"><table style="min-width:100%"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      '<div class="pager" style="margin-top:10px"><span>' +
      (s.total ? 'عرض <bdi dir="ltr">' + (from + 1) + '–' + (from + shown) + '</bdi> من ' + s.total : '0') +
      '</span><span class="acts">' +
      btn('السابق', 'chevron-right', '', 'data-m219="prev"' + (s.page <= 1 ? ' disabled' : '')) +
      btn('التالي', 'chevron-left', '', 'data-m219="next"' + (s.page >= pages ? ' disabled' : '')) +
      '</span></div>';
  }

  function html(key) {
    var m = MODULES[key], s = st(key);
    var pills = (m.status || []).length
      ? '<div class="pills">' + ['الكل'].concat(m.status).map(function (v) {
        return '<button data-m219st="' + esc(v) + '" class="' + ((s.status || 'الكل') === v ? 'on' : '') + '">' + esc(v) + '</button>';
      }).join('') + '</div>' : '';
    var links = (m.links || []).map(function (l) {
      return btn(l[0], 'arrow-left', 'g', 'data-m219go="' + l[1] + '"');
    }).join('');
    var add = m.save ? btn(m.addLabel || 'جديد', 'plus', 'p', 'data-m219add') : '';
    var top = (m.topActions || []).map(function (a) {
      return btn(a.label, a.icon, 'g', 'data-m219top="' + a.name + '"');
    }).join('');
    return '<div class="phead"><div class="ptitle"><h2>' + esc(m.t) + '</h2><span class="count">' + s.total + '</span></div>' +
      '<div class="acts">' + add + top + links + btn('تحديث', 'rotate-ccw', 'g', 'data-m219="reload"') + '</div></div>' +
      '<div id="m219stats">' + statCards(key) + '</div>' +
      (m.noSearch ? '' : (m.codeSearch
        ? '<div class="bar2" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
        '<div class="sbox" style="flex:1;min-width:170px">' + icon('search', 14) +
        '<input id="m219qc" placeholder="كود الصنف أو الباركود..." aria-label="بحث بالكود" value="' + esc(s.code || '') + '"></div>' +
        '<div class="sbox" style="flex:2;min-width:210px">' + icon('search', 14) +
        '<input id="m219q" placeholder="اسم الصنف (3 حروف على الأقل)..." aria-label="بحث بالاسم" value="' + esc(s.search) + '"></div>' +
        '<span id="m219spin" style="display:none;width:15px;height:15px;border:2px solid #e5e7eb;border-top-color:#6d28d9;border-radius:50%;animation:m219spin .7s linear infinite"></span>' +
        '<span id="m219qhint" class="mut" style="font-size:11px"></span></div>'
        : '<div class="bar2"><div class="sbox">' + icon('search', 14) +
        '<input id="m219q" placeholder="بحث..." aria-label="بحث" value="' + esc(s.search) + '"></div></div>')) +
      (m.dates ? '<div class="bar2" style="margin-top:-4px"><div style="display:flex;gap:8px;align-items:center;font-size:11.5px">' +
        '<span class="mut">من</span><input class="ctl" type="date" id="m219from" value="' + esc(s.from || '') + '" style="height:30px">' +
        '<span class="mut">إلى</span><input class="ctl" type="date" id="m219to" value="' + esc(s.to || '') + '" style="height:30px">' +
        '</div></div>' : '') +
      (m.switchParam ? '<div class="bar2" style="margin-top:-4px"><label style="display:flex;gap:6px;align-items:center;font-size:11.5px;cursor:pointer">' +
        '<input type="checkbox" id="m219sw"' + (s.sw ? ' checked' : '') + '><span>' + esc(m.switchLabel || 'فلتر') + '</span></label></div>' : '') +
      (m.openFilter ? '<div class="bar2" style="margin-top:-4px"><label style="display:flex;gap:6px;align-items:center;font-size:11.5px;cursor:pointer">' +
        '<input type="checkbox" id="m219open"' + (s.openOnly ? ' checked' : '') + '><span>السلف المفتوحة بس</span></label></div>' : '') +
      (m.yearFilter ? '<div class="bar2" style="margin-top:-4px"><div style="display:flex;gap:8px;align-items:center;font-size:11.5px">' +
        '<span class="mut">السنة</span><select class="ctl" id="m219year" style="height:30px;min-width:120px">' +
        (function () {
          var y = new Date().getFullYear(), cur = s.year || String(y), out = '';
          for (var i = 0; i < 6; i++) { var v = y - i; out += '<option value="' + v + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + v + '</option>'; }
          return out + '<option value="all"' + (cur === 'all' ? ' selected' : '') + '>كل السنين</option>';
        })() + '</select></div></div>' : '') +
      pills + '<div id="m219tbl"></div>';
  }

  function paint(key) {
    var host = document.getElementById('m219wrap');
    if (!host) return;
    host.innerHTML = tableHtml(key);
    var sbx = document.getElementById('m219stats');
    if (sbx) sbx.innerHTML = statCards(key);
    var c = document.querySelector('#screen .ptitle .count');
    if (c) c.textContent = String(st(key).total);
    host.querySelectorAll('[data-m219]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = st(key), a = b.getAttribute('data-m219');
        var pages = Math.max(1, Math.ceil(s.total / s.size));
        if (a === 'reload') load(key);
        if (a === 'prev' && s.page > 1) { s.page--; load(key); }
        if (a === 'next' && s.page < pages) { s.page++; load(key); }
      });
    });
    host.querySelectorAll('tr[data-mid]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('.ck') || e.target.closest('[data-m219edit]') || e.target.closest('[data-m219op]')) return;
        var m = MODULES[key];
        if (!m.detail) return;
        if (m.custom === 'stocktakeSession') { showStocktakeSession(key, tr.getAttribute('data-mid')); return; }
        if (m.detail.row) { showItemDetail(key, tr.getAttribute('data-mid')); return; }
        openDetail(key, tr.getAttribute('data-mid'));
      });
    });
  }

  async function load(key) {
    var m = MODULES[key], s = st(key);
    if (s.busy) return;
    s.busy = true;
    try {
      var args;
      if (m.paged === false) args = {};
      else if (m.limitOffset) args = { p_limit: s.size, p_offset: (s.page - 1) * s.size };
      else args = { p_page: s.page, p_size: s.size };
      if (m.codeSearch) {
        if (s.code) { args.p_code = s.code; delete args.p_search; }
        else if (s.search) args.p_search = s.search;
      } else if (s.search) args.p_search = s.search;
      if (s.status && s.status !== 'الكل') args[m.filterParam || 'p_status'] = s.status;
      if (m.openFilter && s.openOnly) args.p_open_only = true;
      if (m.switchParam && s.sw) args[m.switchParam] = true;
      if (m.yearFilter) {
        var yv = s.year || String(new Date().getFullYear());
        if (yv !== 'all') args.p_year = Number(yv);
      }
      if (m.dates) {
        if (s.from) args.p_from = s.from;
        if (s.to) args.p_to = s.to;
      }
      var sp = document.getElementById('m219spin');
      if (sp) sp.style.display = 'inline-block';
      var r = await window.__sb.rpc(m.rpc, args);
      if (r.error) { s.err = r.error.message; s.rows = []; s.total = 0; s.totals = {}; }
      else {
        s.err = null;
        s.rows = (r.data && (r.data.rows || (m.listKey && r.data[m.listKey]))) || [];
        s.total = (r.data && r.data.total) || s.rows.length || 0;
        s.totals = (r.data && r.data.totals) || {};
        if (m.whMap && s.rows.length) {
          var wl = await window.__sb.rpc('rpc_warehouses_list', {});
          var wrows = (wl.data && wl.data.rows) || [];
          var wmap = {};
          wrows.forEach(function (w) { wmap[w.id] = w.name; });
          s.rows.forEach(function (x) {
            x.warehouseName = wmap[x.warehouse_id] || (x.warehouse_id ? '—' : 'غير محدد');
          });
        }
        if (m.dynamicCols && s.rows.length) {
          var r0 = s.rows[0];
          m.idKey = r0.id ? 'id' : (r0.sessionId ? 'sessionId' : (r0.session_id ? 'session_id' : Object.keys(r0)[0]));
        }
        if (r.data && r.data.totalAmount !== undefined && s.totals.totalAmount === undefined) s.totals.totalAmount = r.data.totalAmount;
      }
    } catch (e) { s.err = (e && e.message) || String(e); s.rows = []; s.total = 0; }
    finally {
      s.busy = false;
      var sp2 = document.getElementById('m219spin');
      if (sp2) sp2.style.display = 'none';
    }
    paint(key);
  }

  function m219Reveal() {
    var home = document.getElementById('home');
    if (home) home.hidden = true;
    var scr = document.getElementById('screen');
    if (scr) scr.hidden = false;
  }
  function show(key) {
    if (!document.getElementById('m219spinCss')) {
      var stl = document.createElement('style');
      stl.id = 'm219spinCss';
      stl.textContent = '@keyframes m219spin{to{transform:rotate(360deg)}}';
      document.head.appendChild(stl);
    }
    var m = MODULES[key];
    if (!m) return;
    m219Reveal();
    if (m.custom === 'payrollRun') { window.__m219cur = key; return showPayrollRun(key); }
    if (m.custom === 'reports') { window.__m219cur = key; return showReports(); }
    if (m.custom === 'stores') { window.__m219cur = key; return showStores(); }
    if (m.custom === 'company') { window.__m219cur = key; return showCompany(); }
    if (m.custom === 'users') { window.__m219cur = key; return showUsers(); }
    if (m.custom === 'taxes') { window.__m219cur = key; return showTaxes(); }
    if (m.custom === 'geo') { window.__m219cur = key; return showGeo(); }
    if (m.custom === 'addresses') { window.__m219cur = key; return showAddresses(); }
    if (m.custom === 'settings') { window.__m219cur = key; return showSettings(); }
    if (m.custom === 'backup') { window.__m219cur = key; return showBackup(); }
    if (m.custom === 'leaveBalance') { window.__m219cur = key; return showLeaveBalance(); }
    if (m.custom === 'payrollSheet') { window.__m219cur = key; return showPayrollSheet(); }
    var s = st(key);
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = key;
    scr.innerHTML = html(key) + '<div id="m219wrap"></div>';
    paint(key);
    var q = document.getElementById('m219q');
    var qc = document.getElementById('m219qc');
    var hint = document.getElementById('m219qhint');
    if (q) {
      var tm = null;
      var fire = function (force) {
        var v = q.value.trim();
        if (!force && v.length > 0 && v.length < 3) { if (hint) hint.textContent = 'اكتب 3 حروف على الأقل'; return; }
        if (hint) hint.textContent = '';
        s.search = v; s.page = 1;
        if (v && qc) { s.code = ''; qc.value = ''; }
        load(key);
      };
      q.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { fire(false); }, 350); });
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); fire(true); } });
    }
    if (qc) {
      var tm2 = null;
      var fire2 = function () {
        var v = qc.value.trim();
        s.code = v; s.page = 1;
        if (v && q) { s.search = ''; q.value = ''; if (hint) hint.textContent = ''; }
        load(key);
      };
      qc.addEventListener('input', function () { clearTimeout(tm2); tm2 = setTimeout(fire2, 200); });
      qc.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm2); fire2(); } });
    }
    scr.querySelectorAll('[data-m219st]').forEach(function (b) {
      b.addEventListener('click', function () {
        scr.querySelectorAll('[data-m219st]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        s.status = b.getAttribute('data-m219st'); s.page = 1; load(key);
      });
    });
    var swEl = document.getElementById('m219sw');
    if (swEl) swEl.addEventListener('change', function () { s.sw = swEl.checked; s.page = 1; load(key); });
    var opEl = document.getElementById('m219open');
    if (opEl) opEl.addEventListener('change', function () { s.openOnly = opEl.checked; s.page = 1; load(key); });
    var yEl = document.getElementById('m219year');
    if (yEl) yEl.addEventListener('change', function () { s.year = yEl.value; load(key); });
    ['from', 'to'].forEach(function (which) {
      var el = document.getElementById('m219' + which);
      if (!el) return;
      el.addEventListener('change', function () {
        s[which] = el.value || '';
        s.page = 1;
        load(key);
      });
    });
    scr.querySelectorAll('[data-m219go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-m219go');
        if (t.indexOf('route:') === 0 && typeof window.openRoute === 'function') { window.openRoute(t.slice(6)); return; }
        show(t);
      });
    });
    load(key);
  }

  /* ===== نماذج الإضافة/التعديل ===== */
  async function optionsFor(src) {
    if (OPTS[src]) return OPTS[src].map(function (v) { return { v: v, t: v }; });
    var SRC = { courses: 'rpc_hr_courses_list', applicants: 'rpc_hr_applicants_list', customers: 'rpc_customers_list', assetCats: 'rpc_asset_categories_list', departments: 'rpc_hr_departments_list', grades: 'rpc_hr_grades_list', employees: 'rpc_employees_list', suppliers: 'rpc_suppliers_list', leaveTypes: 'rpc_hr_leave_types_list' };
    if (src === 'warehouses') {
      if (CACHE.warehouses) return CACHE.warehouses;
      var lv = await window.__sb.rpc('rpc_warehouses_list', {});
      var lrows = (lv.data && lv.data.rows) || [];
      CACHE.warehouses = lrows.map(function (x) { return { v: x.id, t: x.name || x.id }; });
      return CACHE.warehouses;
    }
    if (SRC[src]) {
      if (CACHE[src]) return CACHE[src];
      var r = await window.__sb.rpc(SRC[src], { p_page: 1, p_size: 200 });
      var rows = (r.data && r.data.rows) || [];
      CACHE[src] = rows.map(function (x) { return { v: x.id, t: (x.code ? x.code + ' — ' : '') + (x.name || x.companyName || '') }; });
      return CACHE[src];
    }
    return [];
  }

  async function openForm(key, rec) {
    var m = MODULES[key];
    if (!m || !m.save) return;
    var fields = m.save.fields;
    var ctrls = [];
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i], name = f[0], label = f[1], type = f[2], req = f[3] === 'req';
      var rk = (m.save.rowMap && m.save.rowMap[name]) || name.replace(/^p_/, '');
      var val = rec ? (rec[rk] !== undefined && rec[rk] !== null ? rec[rk] : '') : '';
      var ctl;
      if (type.indexOf('select:') === 0) {
        var opts = await optionsFor(type.slice(7));
        ctl = '<select class="ctl" data-f="' + name + '"><option value="">اختر...</option>' +
          opts.map(function (o) { return '<option value="' + esc(o.v) + '"' + (String(o.v) === String(val) ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select>';
      } else if (type === 'date') {
        ctl = '<input class="ctl" type="date" data-f="' + name + '" value="' + esc(String(val).slice(0, 10)) + '">';
      } else if (type === 'num') {
        ctl = '<input class="ctl" type="number" step="0.01" data-f="' + name + '" value="' + esc(val) + '">';
      } else if (type === 'bool') {
        ctl = '<select class="ctl" data-f="' + name + '"><option value="true"' + (val === true || val === 'true' ? ' selected' : '') + '>نعم</option><option value="false"' + (val === false || val === 'false' ? ' selected' : '') + '>لا</option></select>';
      } else if (type === 'days') {
        var dnames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        var cur = Array.isArray(val) ? val.map(Number) : [];
        ctl = '<div class="ctl" data-f="' + name + '" data-days="1" style="display:flex;gap:6px;flex-wrap:wrap;padding:6px;height:auto">' +
          dnames.map(function (dn, ix) {
            return '<label style="display:flex;gap:3px;align-items:center;font-size:11px"><input type="checkbox" value="' + ix + '"' + (cur.indexOf(ix) >= 0 ? ' checked' : '') + '>' + dn + '</label>';
          }).join('') + '</div>';
      } else if (type === 'time') {
        ctl = '<input class="ctl" type="time" data-f="' + name + '" value="' + esc(String(val).slice(0, 5)) + '">';
      } else if (type === 'area') {
        ctl = '<textarea class="ctl" rows="2" data-f="' + name + '">' + esc(val) + '</textarea>';
      } else {
        ctl = '<input class="ctl" data-f="' + name + '" value="' + esc(val) + '">';
      }
      ctrls.push(field(label, ctl, req));
    }
    var body = '<div class="cols" style="--n:2">' + ctrls.join('') + '</div><div id="m219err" style="display:none;margin-top:10px;padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px"></div>';
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(m.addLabel || 'جديد') + '">' +
      '<header><h4>' + esc((rec ? 'تعديل — ' : '') + (m.addLabel || 'جديد')) + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb">' + body + '</div>' +
      '<div class="mf">' + btn('حفظ', 'save', 'p', 'data-ok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    over.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === over || e.target.closest('[data-x]')) return over.remove();
      var okBtn = e.target.closest('[data-ok]');
      if (!okBtn) return;
      var payload = {};
      if (rec && rec.id && m.save.idArg) payload[m.save.idArg] = rec.id;
      var missing = [];
      fields.forEach(function (f) {
        if (f[2] === 'days') {
          var box = over.querySelector('[data-days][data-f="' + f[0] + '"]');
          var arr = box ? Array.prototype.slice.call(box.querySelectorAll('input:checked')).map(function (x) { return Number(x.value); }) : [];
          if (f[3] === 'req' && !arr.length) { missing.push(f[1]); return; }
          payload[f[0]] = arr.length ? arr : null;
          return;
        }
        var el = over.querySelector('[data-f="' + f[0] + '"]');
        var v = el ? el.value.trim() : '';
        if (f[3] === 'req' && !v) { missing.push(f[1]); return; }
        if (v === '') payload[f[0]] = null;
        else if (f[2] === 'num') payload[f[0]] = Number(v);
        else if (f[2] === 'bool') payload[f[0]] = (v === 'true');
        else payload[f[0]] = v;
      });
      var errBox = over.querySelector('#m219err');
      if (missing.length) {
        errBox.style.display = 'block';
        errBox.textContent = 'مطلوب: ' + missing.join('، ');
        return;
      }
      if (typeof m.save.validate === 'function') {
        var vmsg = m.save.validate(payload);
        if (vmsg) { errBox.style.display = 'block'; errBox.textContent = vmsg; return; }
      }
      okBtn.disabled = true;
      window.__sb.rpc(m.save.rpc, payload).then(function (r) {
        okBtn.disabled = false;
        if (r.error) {
          errBox.style.display = 'block';
          errBox.textContent = r.error.message;
          return;
        }
        over.remove();
        toast('تم الحفظ');
        st(key).page = 1;
        load(key);
      });
    });
  }

  /* ===== نموذج عام (مهام المشروع وغيرها) ===== */
  function simpleForm(title, fields, extra, rpcName, onDone, validate) {
    var ctrls = fields.map(function (f) {
      var name = f[0], label = f[1], type = f[2], req = f[3] === 'req';
      var ctl;
      var dflt = (typeof f[4] === 'function') ? f[4]() : (f[4] || '');
      if (type === 'date') ctl = '<input class="ctl" type="date" data-f="' + name + '"' + (dflt ? ' value="' + esc(dflt) + '"' : '') + '>';
      else if (type === 'num') ctl = '<input class="ctl" type="number" step="0.01" data-f="' + name + '">';
      else if (type === 'area') ctl = '<textarea class="ctl" rows="2" data-f="' + name + '"></textarea>';
      else if (type.indexOf('select:') === 0) {
        var opts = OPTS[type.slice(7)] || [];
        ctl = '<select class="ctl" data-f="' + name + '"><option value="">اختر...</option>' +
          opts.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '</select>';
      } else ctl = '<input class="ctl" data-f="' + name + '">';
      return field(label, ctl, req);
    }).join('');
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<header><h4>' + esc(title) + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb"><div class="cols" style="--n:2">' + ctrls + '</div>' +
      '<div id="m219err" style="display:none;margin-top:10px;padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px"></div></div>' +
      '<div class="mf">' + btn('حفظ', 'save', 'p', 'data-ok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    over.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === over || e.target.closest('[data-x]')) return over.remove();
      var okBtn = e.target.closest('[data-ok]');
      if (!okBtn) return;
      var payload = {}, missing = [];
      Object.keys(extra || {}).forEach(function (k) { payload[k] = extra[k]; });
      fields.forEach(function (f) {
        var el = over.querySelector('[data-f="' + f[0] + '"]');
        var v = el ? el.value.trim() : '';
        if (f[3] === 'req' && !v) { missing.push(f[1]); return; }
        if (v === '') payload[f[0]] = null;
        else if (f[2] === 'num') payload[f[0]] = Number(v);
        else payload[f[0]] = v;
      });
      var errBox = over.querySelector('#m219err');
      if (missing.length) { errBox.style.display = 'block'; errBox.textContent = 'مطلوب: ' + missing.join('، '); return; }
      okBtn.disabled = true;
      Promise.resolve(validate ? validate(payload) : null).then(function (vmsg) {
        if (vmsg) { okBtn.disabled = false; errBox.style.display = 'block'; errBox.textContent = vmsg; return; }
        return window.__sb.rpc(rpcName, payload).then(function (r) {
          okBtn.disabled = false;
          if (r.error) { errBox.style.display = 'block'; errBox.textContent = r.error.message; return; }
          over.remove();
          toast('تم الحفظ');
          if (onDone) onDone();
        });
      });
    });
  }

  /* ===== تفاصيل المشروع بمهامه ===== */
  async function openDetail(key, id) {
    var m = MODULES[key];
    if (!m || !m.detail || !id) return;
    var args = {}; args[m.detail.idArg] = id;
    var r = await window.__sb.rpc(m.detail.rpc, args);
    var scr = document.getElementById('screen');
    if (!scr) return;
    if (r.error) {
      scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>تفاصيل المشروع</h2></div><div class="acts">' +
        btn('رجوع', 'arrow-right', 'g', 'data-m219back') + '</div></div>' +
        '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">تعذّر تحميل المشروع: ' + esc(r.error.message) + '</div>';
      scr.querySelector('[data-m219back]').addEventListener('click', function () { show(key); });
      return;
    }
    var d = r.data || {};
    if (m.detail.kind === 'journal') return renderJournal(key, d, id);
    if (m.detail.kind === 'employee') return renderEmployee(key, d, id);
    var tasks = d.tasks || [];
    var head = '<th>المهمة</th><th>المسند إليه</th><th>البداية</th><th>النهاية</th><th>الحالة</th><th>الإنجاز</th><th>ساعات مقدّرة</th><th>ساعات مسجلة</th>';
    var rows = tasks.map(function (t) {
      var stSel = '<select class="ctl" data-taskst="' + esc(t.id) + '" style="height:26px;font-size:11px;padding:0 6px">' +
        ['بانتظار', 'قيد التنفيذ', 'منتهي', 'متوقف'].map(function (v) {
          return '<option' + (v === t.status ? ' selected' : '') + '>' + v + '</option>';
        }).join('') + '</select>';
      return '<tr><td class="k">' + esc(t.name || '—') + '</td><td>' + esc(t.assigneeName || '—') + '</td><td>' + esc(t.startDate || '—') + '</td><td>' + esc(t.dueDate || '—') + '</td><td>' + stSel + '</td><td dir="ltr" style="text-align:right">' + Number(t.progressPct || 0) + '%</td><td dir="ltr" style="text-align:right">' + Number(t.estHours || 0) + '</td><td dir="ltr" style="text-align:right">' + Number(t.loggedHours || 0) + '</td></tr>';
    }).join('');
    scr.innerHTML = '<div class="phead"><div class="ptitle"><button class="b sq g" data-m219back aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
      '<div><h2>تفاصيل المشروع</h2><small class="mut">' + esc(d.code || '') + ' — ' + esc(d.name || '') + '</small></div></div>' +
      '<div class="acts">' + btn('مهمة جديدة', 'plus', 'p', 'data-m219task') + btn('رجوع', 'arrow-right', 'g', 'data-m219back') + '</div></div>' +
      (tasks.length
        ? '<div class="tw"><table style="min-width:100%"><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<div class="card" style="text-align:center;padding:40px 16px"><div style="font-size:13.5px;font-weight:600;margin-bottom:4px">لا توجد مهام على المشروع</div><div class="mut" style="font-size:11.5px">أول مهمة تتضاف على المشروع هتظهر هنا.</div></div>');
    scr.querySelectorAll('[data-m219back]').forEach(function (b) {
      b.addEventListener('click', function () { show(key); });
    });
    var tbtn = scr.querySelector('[data-m219task]');
    if (tbtn) tbtn.addEventListener('click', function () {
      simpleForm('مهمة جديدة', [['p_name', 'اسم المهمة', 'text', 'req'], ['p_start_date', 'تاريخ البداية', 'date'],
      ['p_due_date', 'تاريخ النهاية', 'date'], ['p_est_hours', 'ساعات مقدّرة', 'num'], ['p_notes', 'ملاحظات', 'area']],
        { p_project_id: id }, 'rpc_project_task_save', function () { openDetail(key, id); });
    });
    scr.querySelectorAll('[data-taskst]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var tid = sel.getAttribute('data-taskst');
        sel.disabled = true;
        window.__sb.rpc('rpc_project_task_set_status', { p_task_id: tid, p_status: sel.value, p_progress_pct: null }).then(function (r) {
          sel.disabled = false;
          if (r.error) { toast(r.error.message); return; }
          toast('تم تحديث حالة المهمة');
          openDetail(key, id);
        });
      });
    });
  }

  /* ===== تفاصيل القيد ===== */
  function renderJournal(key, d, id) {
    var scr = document.getElementById('screen');
    if (!scr) return;
    var lines = d.lines || [];
    var totD = 0, totC = 0;
    lines.forEach(function (l) { totD += Number(l.debit || 0); totC += Number(l.credit || 0); });
    var head = '<th>#</th><th>الحساب</th><th>الوصف</th><th>مدين</th><th>دائن</th><th>الطرف</th>';
    var body = lines.map(function (l) {
      return '<tr><td class="k" dir="ltr">' + esc(l.lineNo || '') + '</td>' +
        '<td>' + esc((l.accountCode ? l.accountCode + ' — ' : '') + (l.accountName || '')) + '</td>' +
        '<td>' + esc(l.description || '—') + '</td>' +
        '<td dir="ltr" style="text-align:right">' + (Number(l.debit || 0) ? money(l.debit) : '—') + '</td>' +
        '<td dir="ltr" style="text-align:right">' + (Number(l.credit || 0) ? money(l.credit) : '—') + '</td>' +
        '<td>' + esc(l.partyType || '—') + '</td></tr>';
    }).join('');
    scr.innerHTML = '<div class="phead"><div class="ptitle"><button class="b sq g" data-m219back aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
      '<div><h2>تفاصيل القيد</h2><small class="mut">' + esc(d.number || '') + '</small></div></div>' +
      '<div class="acts">' + btn('رجوع', 'arrow-right', 'g', 'data-m219back') + '</div></div>' +
      '<div class="stats">' +
      '<div class="card stat"><span class="chip blue">' + icon('file-text', 13) + '</span><b>' + lines.length + '</b><span class="l">سطور</span></div>' +
      '<div class="card stat"><span class="chip violet">' + icon('plus', 13) + '</span><b>' + money(totD) + '</b><span class="l">إجمالي المدين</span></div>' +
      '<div class="card stat"><span class="chip green">' + icon('banknote', 13) + '</span><b>' + money(totC) + '</b><span class="l">إجمالي الدائن</span></div>' +
      '<div class="card stat"><span class="chip ' + (Math.abs(totD - totC) < 0.005 ? 'green' : 'red') + '">' + icon('check', 13) + '</span><b>' + (Math.abs(totD - totC) < 0.005 ? 'متوازن' : 'غير متوازن') + '</b><span class="l">التوازن</span></div></div>' +
      (lines.length
        ? '<div class="tw"><table style="min-width:100%"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>'
        : '<div class="card" style="text-align:center;padding:40px 16px"><div style="font-size:13.5px;font-weight:600">لا توجد سطور على القيد</div></div>');
    scr.querySelectorAll('[data-m219back]').forEach(function (b) {
      b.addEventListener('click', function () { show(key); });
    });
  }

  /* ===== تشغيل الرواتب ===== */
  function monthDefaults() {
    var d = new Date();
    var y = d.getFullYear(), m = d.getMonth();
    var names = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var last = new Date(y, m + 1, 0).getDate();
    return { label: names[m] + ' ' + y, start: y + '-' + pad(m + 1) + '-01', end: y + '-' + pad(m + 1) + '-' + pad(last) };
  }

  function showPayrollRun(key) {
    var scr = document.getElementById('screen');
    if (!scr) return;
    var d = monthDefaults();
    scr.innerHTML = '<div class="phead"><div class="ptitle"><button class="b sq g" data-m219back aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
      '<div><h2>تشغيل الرواتب</h2><small class="mut">تحضير مسير الشهر من بيانات الموظفين</small></div></div>' +
      '<div class="acts">' + btn('رجوع', 'arrow-right', 'g', 'data-m219back') + '</div></div>' +
      '<div class="card sec"><h4>بيانات المسير</h4><div class="cols" style="--n:3">' +
      field('اسم الشهر', '<input class="ctl" data-pr="label" value="' + esc(d.label) + '">', 1) +
      field('بداية الفترة', '<input class="ctl" type="date" data-pr="start" value="' + d.start + '">', 1) +
      field('نهاية الفترة', '<input class="ctl" type="date" data-pr="end" value="' + d.end + '">', 1) +
      '</div><div class="acts" style="margin-top:14px">' + btn('تحضير المسير', 'calculator', 'p', 'data-prgo') + '</div>' +
      '<div id="prres" style="margin-top:14px"></div></div>';
    scr.querySelectorAll('[data-m219back]').forEach(function (b) {
      b.addEventListener('click', function () { show('payroll-structures'); });
    });
    var go = scr.querySelector('[data-prgo]');
    go.addEventListener('click', function () {
      var label = scr.querySelector('[data-pr="label"]').value.trim();
      var st0 = scr.querySelector('[data-pr="start"]').value;
      var en = scr.querySelector('[data-pr="end"]').value;
      var out = scr.querySelector('#prres');
      if (!label || !st0 || !en) {
        out.innerHTML = '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">لازم اسم الشهر وبداية ونهاية الفترة.</div>';
        return;
      }
      go.disabled = true;
      out.innerHTML = '<div class="mut" style="font-size:12px">جاري التحضير...</div>';
      window.__sb.rpc('rpc_payroll_prepare', { p_month_label: label, p_period_start: st0, p_period_end: en }).then(function (r) {
        go.disabled = false;
        if (r.error) {
          out.innerHTML = '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">تعذّر تحضير المسير: ' + esc(r.error.message) + '</div>';
          return;
        }
        var x = r.data || {};
        var rows = (x.rows && x.rows[0]) || x;
        out.innerHTML = '<div class="stats">' +
          '<div class="card stat"><span class="chip violet">' + icon('calculator', 13) + '</span><b>' + esc(rows.month || label) + '</b><span class="l">الشهر</span></div>' +
          '<div class="card stat"><span class="chip blue">' + icon('users', 13) + '</span><b>' + Number(rows.slips || 0) + '</b><span class="l">قسائم</span></div>' +
          '<div class="card stat"><span class="chip green">' + icon('plus', 13) + '</span><b>' + money(rows.earnings) + '</b><span class="l">استحقاقات</span></div>' +
          '<div class="card stat"><span class="chip orange">' + icon('banknote', 13) + '</span><b>' + money(rows.deductions) + '</b><span class="l">استقطاعات</span></div></div>' +
          '<div class="mut" style="font-size:11.5px;margin-top:10px">اعتماد المسير وصرفه محتاجين رقم القيد من قايمة المسيرات، ودي لسه مش متاحة على الشاشة.</div>';
      });
    });
  }

  var LABEL2KEY = {
    'المشاريع': 'projects',
    'الأصول': 'assets',
    'الموظفون': 'employees',
    'مسيرات الرواتب': 'payroll-structures',
    'الجودة': 'qm-inspections', 'الجودة*': 'qm-inspections',
    'طلبات الموظفين': 'hr-requests',
    'العملاء المحتملون': 'crm-leads',
    'قيود اليومية': 'journals'
  };

  /* ===== ميزان المراجعة ===== */
  function showTrialBalance() {
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="ميزان المراجعة">' +
      '<header><h4>ميزان المراجعة</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb" id="tbBox"><div class="mut" style="font-size:12px">جاري التحقق...</div></div>' +
      '<div class="mf">' + btn('إغلاق', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    over.addEventListener('click', function (e) {
      if (e.target === over || e.target.closest('[data-x]')) over.remove();
    });
    window.__sb.rpc('rpc_verify_trial_balance', {}).then(function (r) {
      var box = over.querySelector('#tbBox');
      if (!box) return;
      if (r.error) {
        box.innerHTML = '<div style="padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px">تعذّر جلب الميزان: ' + esc(r.error.message) + '</div>';
        return;
      }
      var x = r.data || {};
      if (Array.isArray(x)) x = x[0] || {};
      var bal = x.balanced === true || x.balanced === 'true';
      box.innerHTML = '<div class="stats">' +
        '<div class="card stat"><span class="chip blue">' + icon('plus', 13) + '</span><b>' + money(x.total_debit) + '</b><span class="l">إجمالي المدين</span></div>' +
        '<div class="card stat"><span class="chip violet">' + icon('plus', 13) + '</span><b>' + money(x.total_credit) + '</b><span class="l">إجمالي الدائن</span></div>' +
        '<div class="card stat"><span class="chip ' + (bal ? 'green' : 'red') + '">' + icon(bal ? 'check' : 'circle-alert', 13) + '</span><b>' + (bal ? 'متوازن' : 'غير متوازن') + '</b><span class="l">حالة الميزان</span></div></div>' +
        '<div class="mut" style="font-size:11.5px;margin-top:10px">الميزان بيتحسب من كل سطور القيود على الحي.</div>';
    });
  }

  /* ===== النسخ الاحتياطي ===== */
  var BK = { settings: null, runs: [], err: null, saving: false, accounts: ['saifelsheikh300@gmail.com', 'saifelsheikh320@gmail.com'] };

  async function bkCall(base, args) {
    var cands = ['rpc_' + base, base], last = null;
    for (var i = 0; i < cands.length; i++) {
      var r = await window.__sb.rpc(cands[i], args || {});
      if (!r.error) return { data: r.data, name: cands[i] };
      last = r.error.message;
      if (!/Could not find the function/.test(last)) return { error: last, name: cands[i] };
    }
    return { error: last, name: cands[0] };
  }

  function bkPick(obj, keys) {
    if (!obj) return null;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
    }
    return null;
  }

  function bkSettingsOf(raw) {
    var d = raw || {};
    if (Array.isArray(d)) d = d[0] || {};
    if (d.settings && typeof d.settings === 'object') d = d.settings;
    return {
      enabled: !!bkPick(d, ['enabled', 'is_enabled', 'active', 'is_active', 'backup_enabled']),
      account: bkPick(d, ['accountEmail', 'account_email', 'drive_account', 'drive_email', 'google_account', 'email']),
      hours: bkPick(d, ['intervalHours', 'interval_hours', 'hours', 'frequency_hours', 'every_hours']),
      lastRunAt: bkPick(d, ['lastRunAt', 'last_run_at']),
      lastStatus: bkPick(d, ['lastRunStatus', 'last_run_status']),
      lastFile: bkPick(d, ['lastFileName', 'last_file_name']),
      lastSize: bkPick(d, ['lastFileSize', 'last_file_size']),
      lastError: bkPick(d, ['lastError', 'last_error'])
    };
  }

  function bkRunsOf(raw) {
    var d = raw || {};
    if (Array.isArray(d)) return d;
    return (d.runs || d.rows || d.backups || []) || [];
  }

  function bkWhen(v) {
    if (!v) return '—';
    try {
      var dt = new Date(v);
      if (isNaN(dt.getTime())) return String(v);
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()) + ' ' + pad(dt.getHours()) + ':' + pad(dt.getMinutes());
    } catch (e) { return String(v); }
  }

  function bkSize(v) {
    var n = Number(v || 0);
    if (!n) return '—';
    if (n >= 1048576) return (n / 1048576).toFixed(2) + ' ميجا';
    if (n >= 1024) return (n / 1024).toFixed(1) + ' كيلو';
    return n + ' بايت';
  }

  function bkStatusLabel(v) {
    var t = String(v || '').toLowerCase();
    if (/^(success|done|completed|ok)$/.test(t)) return 'ناجح';
    if (/^(failed|error)$/.test(t)) return 'فاشل';
    if (/^(pending|queued)$/.test(t)) return 'بانتظار';
    if (t === 'running') return 'جاري';
    if (t === 'canceled') return 'ملغي';
    return v ? String(v) : '—';
  }

  function bkStatus(v) {
    var t = String(v || '');
    var map = { 'pending': ['بانتظار', 'orange'], 'queued': ['بانتظار', 'orange'], 'running': ['جاري', 'blue'],
      'success': ['ناجح', 'green'], 'done': ['ناجح', 'green'], 'completed': ['ناجح', 'green'], 'ok': ['ناجح', 'green'],
      'failed': ['فاشل', 'red'], 'error': ['فاشل', 'red'], 'canceled': ['ملغي', 'red'] };
    var m = map[t.toLowerCase()] || [t || '—', 'blue'];
    return '<span class="tag2 ' + m[1] + '">' + esc(m[0]) + '</span>';
  }

  var BKLBL = {
    started_at: 'البداية', finished_at: 'النهاية', status: 'الحالة', file_name: 'الملف', file_size: 'الحجم',
    tables_count: 'عدد الجداول', error: 'الخطأ', trigger: 'المُشغّل',
    startedAt: 'البداية', finishedAt: 'النهاية', fileName: 'الملف', fileSize: 'الحجم',
    tablesCount: 'عدد الجداول', sizeBytes: 'الحجم', errorMessage: 'الخطأ', createdAt: 'الوقت'
  };
  var BKCOLS = ['startedAt', 'started_at', 'finishedAt', 'finished_at', 'status', 'fileName', 'file_name',
    'fileSize', 'file_size', 'tablesCount', 'tables_count', 'trigger', 'error'];

  /* ============================================================
     نقطة الاتصال الوحيدة بالباك إند — النسخ الاحتياطي والاسترجاع
     الدوال الحقيقية لسه بتتبني عند الباك إند.
     لما توصل: غيّر الأسماء (وarg builder لو مختلف) هنا وبس، مفيش أي مكان تاني.
     ============================================================ */
  var BACKUP_API = {
    exportRpc: 'rpc_backup_export',
    restoreRpc: 'rpc_backup_restore',
    wipeRpc: 'rpc_backup_format',
    exportArgs: function () { return {}; },
    restoreArgs: function (payload) { return { p_payload: payload }; },
    wipeArgs: function () { return { p_confirm: 'FORMAT' }; }
  };
  async function backupCall(kind, payload) {
    if (kind === 'export') return window.__sb.rpc(BACKUP_API.exportRpc, BACKUP_API.exportArgs());
    if (kind === 'wipe') return window.__sb.rpc(BACKUP_API.wipeRpc, BACKUP_API.wipeArgs());
    return window.__sb.rpc(BACKUP_API.restoreRpc, BACKUP_API.restoreArgs(payload));
  }
  var BKUI = { fileName: '', text: '', payload: null, busy: false, result: null };
  var bkOnDownloaded = null;

  function bkStamp() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }
  function bkBytes(n) {
    n = Number(n || 0);
    if (n < 1024) return n + ' بايت';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' كيلوبايت';
    return (n / 1024 / 1024).toFixed(2) + ' ميجابايت';
  }
  function bkSaveFile(name, text) {
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
  }
  function bkFriendly(err) {
    var msg = String(err || '');
    if (/could not find the function|schema cache/i.test(msg)) return 'النسخ الاحتياطي لسه مش متفعّل على السيرفر — الدوال في الطريق.';
    return msg;
  }
  function bkPayloadCounts(p) {
    if (!p || typeof p !== 'object') return [];
    var cand = p.counts || p.row_counts || p.rowCounts || p.tables_counts || null;
    var out = [];
    if (cand && typeof cand === 'object' && !Array.isArray(cand)) {
      Object.keys(cand).forEach(function (k) { out.push({ t: k, n: cand[k] }); });
      return out;
    }
    if (Array.isArray(cand)) {
      cand.forEach(function (x) { if (x && typeof x === 'object') out.push({ t: x.table || x.name || '', n: x.rows || x.count || 0 }); });
      return out.filter(function (x) { return x.t; });
    }
    var t = p.tables || p.data;
    if (t && typeof t === 'object' && !Array.isArray(t)) {
      Object.keys(t).forEach(function (k) {
        var v = t[k];
        out.push({ t: k, n: Array.isArray(v) ? v.length : (v && typeof v === 'object' ? Object.keys(v).length : 0) });
      });
    }
    return out;
  }
  function bkCounts(data) {
    if (!data) return [];
    var src = data.tables || data.rowCounts || data.row_counts || data.counts || data.counts_before;
    if (!src) return [];
    var out = [];
    if (Array.isArray(src)) {
      src.forEach(function (x) {
        if (x && typeof x === 'object') out.push({ t: x.table || x.table_name || x.name || '', n: x.rows || x.row_count || x.count || 0 });
      });
    } else if (typeof src === 'object') {
      Object.keys(src).forEach(function (k) { out.push({ t: k, n: src[k] }); });
    }
    return out.filter(function (x) { return x.t; });
  }
  var BK_WARN_BYTES = 40 * 1024 * 1024;
  var BK_HARD_BYTES = 80 * 1024 * 1024;
  function bkLastExport() {
    try {
      var raw = window.localStorage.getItem('erp_bk_last');
      if (!raw) return null;
      var o = JSON.parse(raw);
      return (o && Number(o.bytes)) ? o : null;
    } catch (e) { return null; }
  }
  function bkRememberExport(bytes, rows) {
    try {
      window.localStorage.setItem('erp_bk_last', JSON.stringify({ bytes: Number(bytes) || 0, rows: Number(rows) || 0, at: Date.now() }));
    } catch (e) {}
  }
  function bkConfirmBig(last) {
    return new Promise(function (resolve) {
      var hard = last.bytes >= BK_HARD_BYTES;
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="حجم النسخة" style="max-width:540px">' +
        '<header><h4>النسخة كبيرة</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
        '<div class="mb"><div style="font-size:12.5px;line-height:1.9">' +
        'آخر نسخة نزّلتها من الجهاز ده كانت <b>' + bkBytes(last.bytes) + '</b>' +
        (last.rows ? ' (' + Number(last.rows).toLocaleString('en-US') + ' صف)' : '') + '.<br>' +
        'الملف بيتحمّل كله في ذاكرة المتصفح قبل ما ينزل، فالنسخة الكبيرة ممكن تاخد وقت أو تعلّق التاب.' +
        (hard ? '<br><span style="color:#a01b1b;font-weight:600">الحجم ده كبير على الموبايل — الأفضل تعملها من كمبيوتر.</span>' : '') +
        '</div></div>' +
        '<div class="mf">' + btn('تنزيل برضه', 'download', 'p', 'data-bigok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', function (e) {
        e.stopPropagation();
        if (e.target === over || e.target.closest('[data-x]')) { over.remove(); resolve(false); return; }
        if (!e.target.closest('[data-bigok]')) return;
        over.remove(); resolve(true);
      });
    });
  }
  function bkIsAdmin() {
    var prof = window.__profile || {};
    var role = String(prof.role || (window.LIVE && window.LIVE.user && window.LIVE.user.role) || '').trim().toLowerCase();
    return ['admin', 'owner', 'superadmin', 'super_admin', 'مدير', 'أدمن', 'مسؤول'].indexOf(role) >= 0;
  }
  /* ===== العناوين ===== */
  var ADDR_API = {
    listRpc: 'rpc_addresses_list',
    listArgs: function (customerId) { return { p_customer_id: customerId || null, p_company_id: null }; },
    saveRpc: 'rpc_address_save',
    saveArgs: function (a) { return { p_address: a }; },
    customersRpc: 'rpc_customers_list',
    customersArgs: function () { return { p_search: null, p_page: 1, p_size: 200 }; },
    citiesRpc: 'rpc_cities_list',
    citiesArgs: function () { return { p_country_id: null }; }
  };
  var ADDR = { rows: null, err: null, busy: false, customers: null, cities: null, cust: '' };

  function showAddresses() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'addresses';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>العناوين</h2><span class="count" id="adCnt">—</span></div>' +
      '<div class="acts"><button class="btn g" data-adback>' + icon('arrow-right', 14) + ' رجوع للإعدادات</button>' +
      btn('عنوان جديد', 'plus', 'p', 'data-adnew') + '</div></div>' +
      '<div class="card sec"><div class="acts" style="margin-bottom:10px">' +
      '<span class="mut" style="font-size:11.5px">العميل</span>' +
      '<select class="ctl" id="adCust" style="height:30px;min-width:220px"><option value="">كل العملاء</option></select></div>' +
      '<div id="adBox"><div class="mut" style="font-size:12px">بيجيب العناوين…</div></div></div>';

    var box = scr.querySelector('#adBox');
    var custSel = scr.querySelector('#adCust');
    var cnt = scr.querySelector('#adCnt');

    function cityName(id) {
      if (!id) return null;
      var c = (ADDR.cities || []).filter(function (x) { return String(m219Val(x, ['id'])) === String(id); })[0];
      return c ? String(m219Val(c, ['name_ar', 'name']) || '') : null;
    }
    function custName(id) {
      var c = (ADDR.customers || []).filter(function (x) { return String(m219Val(x, ['id'])) === String(id); })[0];
      return c ? String(m219Val(c, ['name', 'name_ar', 'full_name']) || '') : null;
    }

    function paint() {
      if (ADDR.busy) { box.innerHTML = '<div class="mut" style="font-size:12px">بيجيب العناوين…</div>'; return; }
      if (ADDR.err) { box.innerHTML = m219Err(ADDR.err); cnt.textContent = '—'; return; }
      var rows = ADDR.rows || [];
      cnt.textContent = rows.length ? rows.length + ' عنوان' : 'فاضي';
      if (!rows.length) {
        box.innerHTML = m219Empty(ADDR.cust ? 'مفيش عناوين للعميل ده' : 'مفيش عناوين مسجّلة',
          'أضف عنوان بالزرار فوق: العميل والمدينة والشارع، وتقدر تخلي عنوان افتراضي.', 'map-pin');
        return;
      }
      box.innerHTML = m219Table(
        [{ k: 'label', t: 'الوصف' }, { k: 'cust', t: 'العميل' }, { k: 'city', t: 'المدينة' }, { k: 'line1', t: 'العنوان' }, { k: 'dist', t: 'الحي' }, { k: 'phone', t: 'التليفون' }, { k: 'def', t: 'افتراضي' }],
        rows,
        function (r, k) {
          if (k === 'label') return esc(String(m219Val(r, ['label', 'title']) || '—'));
          if (k === 'cust') {
            var n = custName(m219Val(r, ['customer_id']));
            return n ? esc(n) : '<span class="mut">—</span>';
          }
          if (k === 'city') {
            var cn = cityName(m219Val(r, ['city_id']));
            return cn ? esc(cn) : '<span class="mut">—</span>';
          }
          if (k === 'line1') return esc(String(m219Val(r, ['line1', 'line_1', 'address']) || '—'));
          if (k === 'dist') return esc(String(m219Val(r, ['district']) || '—'));
          if (k === 'phone') return '<span dir="ltr">' + esc(String(m219Val(r, ['phone']) || '—')) + '</span>';
          return m219Val(r, ['is_default', 'default']) ? '<span class="chip green">افتراضي</span>' : '<span class="mut">—</span>';
        }
      );
      box.querySelectorAll('[data-row]').forEach(function (tr) {
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function () { addrForm(rows[Number(tr.getAttribute('data-row'))], load); });
      });
    }

    function addrForm(row, after) {
      var v = row || {};
      var custOpts = (ADDR.customers || []).map(function (c) {
        var id = String(m219Val(c, ['id']));
        var nm = String(m219Val(c, ['name', 'name_ar', 'full_name']) || id);
        var sel = String(m219Val(v, ['customer_id']) || ADDR.cust || '') === id ? ' selected' : '';
        return '<option value="' + esc(id) + '"' + sel + '>' + esc(nm) + '</option>';
      }).join('');
      var cityOpts = (ADDR.cities || []).map(function (c) {
        var id = String(m219Val(c, ['id']));
        var nm = String(m219Val(c, ['name_ar', 'name']) || id);
        var sel = String(m219Val(v, ['city_id']) || '') === id ? ' selected' : '';
        return '<option value="' + esc(id) + '"' + sel + '>' + esc(nm) + '</option>';
      }).join('');
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="عنوان" style="max-width:600px">' +
        '<header><h4>' + (row ? 'تعديل عنوان' : 'عنوان جديد') + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
        '<div class="mb"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">العميل</div><select class="ctl" id="adC" style="height:32px;width:100%"><option value="">— اختار عميل —</option>' + custOpts + '</select></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">المدينة</div><select class="ctl" id="adCity" style="height:32px;width:100%"><option value="">— بدون —</option>' + cityOpts + '</select></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الوصف</div><input class="ctl" id="adL" value="' + esc(String(m219Val(v, ['label', 'title']) || '')) + '" placeholder="المخزن / الفرع / المنزل" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">التليفون</div><input class="ctl" id="adP" dir="ltr" value="' + esc(String(m219Val(v, ['phone']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label style="grid-column:1 / -1"><div class="mut" style="font-size:11px;margin-bottom:4px">العنوان</div><input class="ctl" id="ad1" value="' + esc(String(m219Val(v, ['line1', 'line_1', 'address']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label style="grid-column:1 / -1"><div class="mut" style="font-size:11px;margin-bottom:4px">تكملة العنوان</div><input class="ctl" id="ad2" value="' + esc(String(m219Val(v, ['line2', 'line_2']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الحي</div><input class="ctl" id="adD" value="' + esc(String(m219Val(v, ['district']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الرمز البريدي</div><input class="ctl" id="adZ" dir="ltr" value="' + esc(String(m219Val(v, ['postal_code']) || '')) + '" style="height:32px;width:100%"></label>' +
        '</div><div style="margin-top:12px"><label style="display:flex;gap:6px;align-items:center;font-size:12px">' +
        '<input type="checkbox" id="adDef"' + (m219Val(v, ['is_default', 'default']) ? ' checked' : '') + '> العنوان الافتراضي للعميل</label></div>' +
        '<div id="adErr" style="display:none;margin-top:10px"></div></div>' +
        '<div class="mf">' + btn('حفظ', 'check', 'p', 'data-adok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', async function (e) {
        e.stopPropagation();
        if (e.target === over || e.target.closest('[data-x]')) { over.remove(); return; }
        if (!e.target.closest('[data-adok]')) return;
        var errBox = over.querySelector('#adErr');
        var cust = over.querySelector('#adC').value;
        var line1 = over.querySelector('#ad1').value.trim();
        if (!cust) { errBox.style.display = 'block'; errBox.innerHTML = m219Err('اختار العميل الأول.'); return; }
        if (!line1) { errBox.style.display = 'block'; errBox.innerHTML = m219Err('العنوان مطلوب.'); return; }
        var payload = {
          customer_id: cust,
          city_id: over.querySelector('#adCity').value || null,
          label: over.querySelector('#adL').value.trim() || null,
          line1: line1,
          line2: over.querySelector('#ad2').value.trim() || null,
          district: over.querySelector('#adD').value.trim() || null,
          postal_code: over.querySelector('#adZ').value.trim() || null,
          phone: over.querySelector('#adP').value.trim() || null,
          is_default: over.querySelector('#adDef').checked
        };
        if (row && m219Val(row, ['id'])) payload.id = m219Val(row, ['id']);
        var okb = over.querySelector('[data-adok]');
        okb.disabled = true;
        var r = await window.__sb.rpc(ADDR_API.saveRpc, ADDR_API.saveArgs(payload));
        okb.disabled = false;
        if (r.error) { errBox.style.display = 'block'; errBox.innerHTML = m219Err(r.error.message); return; }
        over.remove();
        after();
      });
    }

    async function load() {
      ADDR.busy = true; ADDR.err = null; paint();
      var r = await window.__sb.rpc(ADDR_API.listRpc, ADDR_API.listArgs(ADDR.cust));
      ADDR.busy = false;
      if (r.error) { ADDR.err = r.error.message; ADDR.rows = []; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.addresses || d.data || [];
        ADDR.rows = Array.isArray(d) ? d : [];
      }
      paint();
    }
    async function loadLookups() {
      var c = await window.__sb.rpc(ADDR_API.customersRpc, ADDR_API.customersArgs());
      if (!c.error) {
        var d = c.data;
        if (d && !Array.isArray(d)) d = d.rows || d.customers || d.data || [];
        ADDR.customers = Array.isArray(d) ? d : [];
        custSel.innerHTML = '<option value="">كل العملاء</option>' + ADDR.customers.map(function (x) {
          return '<option value="' + esc(String(m219Val(x, ['id']))) + '">' + esc(String(m219Val(x, ['name', 'name_ar', 'full_name']) || '')) + '</option>';
        }).join('');
      } else { ADDR.customers = []; }
      var ct = await window.__sb.rpc(ADDR_API.citiesRpc, ADDR_API.citiesArgs());
      if (!ct.error) {
        var dd = ct.data;
        if (dd && !Array.isArray(dd)) dd = dd.rows || dd.cities || dd.data || [];
        ADDR.cities = Array.isArray(dd) ? dd : [];
      } else { ADDR.cities = []; }
      paint();
    }

    custSel.addEventListener('change', function () { ADDR.cust = custSel.value; load(); });
    scr.querySelector('[data-adnew]').addEventListener('click', function () { addrForm(null, load); });
    var back = scr.querySelector('[data-adback]');
    if (back) back.addEventListener('click', function () { show('settings'); });
    loadLookups();
    load();
  }

  /* ===== الدول والمدن ===== */
  var GEO_API = {
    countriesRpc: 'rpc_countries_list',
    countriesArgs: function () { return {}; },
    countrySaveRpc: 'rpc_country_save',
    countrySaveArgs: function (c) { return { p_country: c }; },
    citiesRpc: 'rpc_cities_list',
    citiesArgs: function (countryId) { return { p_country_id: countryId }; },
    citySaveRpc: 'rpc_city_save',
    citySaveArgs: function (c) { return { p_city: c }; }
  };
  var GEO = { countries: null, cities: null, sel: null, err: null, cerr: null, busy: false, cbusy: false };

  function showGeo() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'geo';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>الدول والمدن</h2>' +
      '<span class="count" id="geoCnt">—</span></div>' +
      '<div class="acts"><button class="btn g" data-geoback>' + icon('arrow-right', 14) + ' رجوع للإعدادات</button>' +
      btn('دولة جديدة', 'plus', 'p', 'data-geonewcountry') + '</div></div>' +
      '<div class="card sec"><h4>الدول</h4>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">اختار دولة من الجدول تشوف مدنها وتضيف عليها.</div>' +
      '<div id="geoCountries"><div class="mut" style="font-size:12px">بيجيب الدول…</div></div></div>' +
      '<div class="card sec" id="geoCitiesCard"><h4 id="geoCitiesTitle">المدن</h4>' +
      '<div id="geoCities"><div class="mut" style="font-size:12px">اختار دولة الأول.</div></div></div>';

    var cbox = scr.querySelector('#geoCountries');
    var cityBox = scr.querySelector('#geoCities');
    var cityTitle = scr.querySelector('#geoCitiesTitle');
    var cnt = scr.querySelector('#geoCnt');

    function paintCountries() {
      if (GEO.busy) { cbox.innerHTML = '<div class="mut" style="font-size:12px">بيجيب الدول…</div>'; return; }
      if (GEO.err) { cbox.innerHTML = m219Err(GEO.err); return; }
      var rows = GEO.countries || [];
      cnt.textContent = rows.length ? rows.length + ' دولة' : 'فاضي';
      if (!rows.length) {
        cbox.innerHTML = m219Empty('مفيش دول مسجّلة', 'أضف أول دولة بالزرار فوق: الكود والاسم وعملة التعامل.', 'globe');
        return;
      }
      cbox.innerHTML = m219Table(
        [{ k: 'code', t: 'الكود' }, { k: 'name', t: 'الدولة' }, { k: 'dial', t: 'كود الاتصال' }, { k: 'cur', t: 'العملة' }, { k: 'active', t: 'الحالة' }],
        rows,
        function (r, k) {
          if (k === 'code') return '<span dir="ltr">' + esc(String(m219Val(r, ['code']) || '—')) + '</span>';
          if (k === 'name') return esc(String(m219Val(r, ['name_ar', 'name', 'name_en']) || '—'));
          if (k === 'dial') return '<span dir="ltr">' + esc(String(m219Val(r, ['dial_code', 'phone_code']) || '—')) + '</span>';
          if (k === 'cur') return '<span dir="ltr">' + esc(String(m219Val(r, ['currency_code', 'currency']) || '—')) + '</span>';
          var a = m219Val(r, ['is_active', 'active']);
          return a === false ? '<span class="chip red">موقوف</span>' : '<span class="chip green">مفعّل</span>';
        }
      );
      cbox.querySelectorAll('[data-row]').forEach(function (tr) {
        var r = rows[Number(tr.getAttribute('data-row'))];
        var id = m219Val(r, ['id']);
        if (GEO.sel && String(id) === String(GEO.sel)) tr.style.background = '#f6f5fb';
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function () {
          GEO.sel = id;
          GEO.cities = null; GEO.cerr = null;
          paintCountries();
          loadCities();
        });
      });
    }

    function paintCities() {
      if (!GEO.sel) {
        cityTitle.textContent = 'المدن';
        cityBox.innerHTML = '<div class="mut" style="font-size:12px">اختار دولة من الجدول فوق.</div>';
        return;
      }
      var cRow = (GEO.countries || []).filter(function (r) { return String(m219Val(r, ['id'])) === String(GEO.sel); })[0] || {};
      var cName = String(m219Val(cRow, ['name_ar', 'name']) || '');
      cityTitle.innerHTML = 'مدن ' + esc(cName) +
        ' <button class="btn p" data-geonewcity style="margin-inline-start:8px;height:26px;font-size:11px">' +
        icon('plus', 12) + ' مدينة جديدة</button>';
      if (GEO.cbusy) { cityBox.innerHTML = '<div class="mut" style="font-size:12px">بيجيب المدن…</div>'; return; }
      if (GEO.cerr) { cityBox.innerHTML = m219Err(GEO.cerr); return; }
      var rows = GEO.cities || [];
      if (!rows.length) {
        cityBox.innerHTML = m219Empty('مفيش مدن لهذه الدولة', 'أضف أول مدينة بالزرار جنب العنوان.', 'map-pin');
        return;
      }
      cityBox.innerHTML = m219Table(
        [{ k: 'name', t: 'المدينة' }, { k: 'en', t: 'الاسم بالإنجليزي' }, { k: 'active', t: 'الحالة' }],
        rows,
        function (r, k) {
          if (k === 'name') return esc(String(m219Val(r, ['name_ar', 'name']) || '—'));
          if (k === 'en') return esc(String(m219Val(r, ['name_en', 'name']) || '—'));
          var a = m219Val(r, ['is_active', 'active']);
          return a === false ? '<span class="chip red">موقوفة</span>' : '<span class="chip green">مفعّلة</span>';
        }
      );
    }

    async function loadCountries() {
      GEO.busy = true; GEO.err = null; paintCountries();
      var r = await window.__sb.rpc(GEO_API.countriesRpc, GEO_API.countriesArgs());
      GEO.busy = false;
      if (r.error) { GEO.err = r.error.message; GEO.countries = []; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.countries || d.data || [];
        GEO.countries = Array.isArray(d) ? d : [];
      }
      paintCountries(); paintCities();
    }
    async function loadCities() {
      if (!GEO.sel) return;
      GEO.cbusy = true; GEO.cerr = null; paintCities();
      var r = await window.__sb.rpc(GEO_API.citiesRpc, GEO_API.citiesArgs(GEO.sel));
      GEO.cbusy = false;
      if (r.error) { GEO.cerr = r.error.message; GEO.cities = []; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.cities || d.data || [];
        GEO.cities = Array.isArray(d) ? d : [];
      }
      paintCities();
    }

    function geoForm(kind, row, after) {
      var v = row || {};
      var isC = kind === 'city';
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + (isC ? 'مدينة' : 'دولة') + '" style="max-width:520px">' +
        '<header><h4>' + (row ? 'تعديل ' + (isC ? 'مدينة' : 'دولة') : (isC ? 'مدينة جديدة' : 'دولة جديدة')) + '</h4>' +
        '<button data-x aria-label="إغلاق">' + icon('x') + '</button></header><div class="mb">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        (isC ? '' : '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الكود</div><input class="ctl" id="geoC1" value="' + esc(String(m219Val(v, ['code']) || '')) + '" style="height:32px;width:100%"></label>') +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الاسم بالعربي</div><input class="ctl" id="geoN1" value="' + esc(String(m219Val(v, ['name_ar', 'name']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الاسم بالإنجليزي</div><input class="ctl" id="geoN2" dir="ltr" value="' + esc(String(m219Val(v, ['name_en']) || '')) + '" style="height:32px;width:100%"></label>' +
        (isC ? '' :
          '<label><div class="mut" style="font-size:11px;margin-bottom:4px">كود الاتصال</div><input class="ctl" id="geoD1" dir="ltr" value="' + esc(String(m219Val(v, ['dial_code']) || '')) + '" style="height:32px;width:100%"></label>' +
          '<label><div class="mut" style="font-size:11px;margin-bottom:4px">كود العملة</div><input class="ctl" id="geoCUR" dir="ltr" value="' + esc(String(m219Val(v, ['currency_code']) || '')) + '" style="height:32px;width:100%"></label>') +
        '</div><div style="margin-top:12px"><label style="display:flex;gap:6px;align-items:center;font-size:12px">' +
        '<input type="checkbox" id="geoAct"' + (m219Val(v, ['is_active', 'active']) === false ? '' : ' checked') + '> ' + (isC ? 'مفعّلة' : 'مفعّلة') + '</label></div>' +
        '<div id="geoErr" style="display:none;margin-top:10px"></div></div>' +
        '<div class="mf">' + btn('حفظ', 'check', 'p', 'data-geook') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', async function (e) {
        e.stopPropagation();
        if (e.target === over || e.target.closest('[data-x]')) { over.remove(); return; }
        if (!e.target.closest('[data-geook]')) return;
        var errBox = over.querySelector('#geoErr');
        var nameAr = over.querySelector('#geoN1').value.trim();
        if (!nameAr) { errBox.style.display = 'block'; errBox.innerHTML = m219Err('الاسم بالعربي مطلوب.'); return; }
        var payload = { name_ar: nameAr, name_en: over.querySelector('#geoN2').value.trim() || null, is_active: over.querySelector('#geoAct').checked };
        if (isC) {
          payload.country_id = GEO.sel;
        } else {
          var code = over.querySelector('#geoC1').value.trim();
          if (!code) { errBox.style.display = 'block'; errBox.innerHTML = m219Err('الكود مطلوب.'); return; }
          payload.code = code;
          payload.dial_code = over.querySelector('#geoD1').value.trim() || null;
          payload.currency_code = over.querySelector('#geoCUR').value.trim() || null;
        }
        if (row && m219Val(row, ['id'])) payload.id = m219Val(row, ['id']);
        var okb = over.querySelector('[data-geook]');
        okb.disabled = true;
        var r = isC
          ? await window.__sb.rpc(GEO_API.citySaveRpc, GEO_API.citySaveArgs(payload))
          : await window.__sb.rpc(GEO_API.countrySaveRpc, GEO_API.countrySaveArgs(payload));
        okb.disabled = false;
        if (r.error) { errBox.style.display = 'block'; errBox.innerHTML = m219Err(r.error.message); return; }
        over.remove();
        after();
      });
    }

    scr.querySelector('[data-geonewcountry]').addEventListener('click', function () { geoForm('country', null, loadCountries); });
    scr.addEventListener('click', function (e) {
      if (!e.target.closest('[data-geonewcity]')) return;
      geoForm('city', null, loadCities);
    });
    var back = scr.querySelector('[data-geoback]');
    if (back) back.addEventListener('click', function () { show('settings'); });
    loadCountries();
  }

  /* ===== جدول عام بسيط ===== */
  function m219Empty(title, note, ic) {
    return '<div style="text-align:center;padding:24px 12px">' +
      '<div style="width:44px;height:44px;border-radius:13px;background:#f6f5fb;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px">' + icon(ic || 'inbox', 20) + '</div>' +
      '<div style="font-size:13.5px;font-weight:700;margin-bottom:4px">' + title + '</div>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8">' + (note || '') + '</div></div>';
  }
  function m219Table(cols, rows, cell) {
    return '<div class="tw" style="overflow:auto"><table><thead><tr>' +
      cols.map(function (c) { return '<th>' + esc(c.t) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      rows.map(function (r, i) {
        return '<tr data-row="' + i + '">' + cols.map(function (c) { return '<td>' + cell(r, c.k) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  function m219Err(msg) {
    return '<div style="padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px">' + esc(msg) + '</div>';
  }
  function m219Val(r, keys) {
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (r && r[k] !== undefined && r[k] !== null && r[k] !== '') return r[k];
    }
    return null;
  }

  /* ===== المستخدمون ===== */
  var USERS_API = {
    listRpc: 'rpc_users_list',
    listArgs: function () { return {}; },
    permRpc: 'rpc_update_user_permissions',
    permArgs: function (username, perms) { return { p_username: username, p_permissions: perms }; }
  };
  var USERS = { rows: null, err: null, busy: false, q: '' };

  function showUsers() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'users';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>المستخدمون</h2><span class="count" id="usCount">—</span></div>' +
      '<div class="acts"><button class="btn g" data-usback>' + icon('arrow-right', 14) + ' رجوع للإعدادات</button></div></div>' +
      '<div class="card sec"><div class="sbox" style="margin:0 0 10px;max-width:280px">' + icon('search') +
      '<input id="usq" placeholder="بحث بالاسم أو اسم الدخول" aria-label="بحث في المستخدمين"></div>' +
      '<div id="usBox"><div class="mut" style="font-size:12px">بيجيب المستخدمين…</div></div></div>';

    var box = scr.querySelector('#usBox');
    var qEl = scr.querySelector('#usq');
    var cnt = scr.querySelector('#usCount');

    function filtered() {
      var rows = USERS.rows || [];
      var q = USERS.q.trim();
      if (!q) return rows;
      return rows.filter(function (r) {
        var name = String(m219Val(r, ['full_name', 'name']) || '');
        var un = String(m219Val(r, ['username']) || '');
        return name.indexOf(q) >= 0 || un.indexOf(q) >= 0;
      });
    }
    function paint() {
      if (USERS.busy) { box.innerHTML = '<div class="mut" style="font-size:12px">بيجيب المستخدمين…</div>'; return; }
      if (USERS.err) { box.innerHTML = m219Err(USERS.err); cnt.textContent = '—'; return; }
      var rows = filtered();
      cnt.textContent = rows.length ? rows.length + ' مستخدم' : 'فاضي';
      if (!rows.length) {
        box.innerHTML = m219Empty(USERS.q ? 'مفيش مستخدم بالبحث ده' : 'مفيش مستخدمين على البرنامج',
          USERS.q ? 'جرّب كلمة تانية أو امسح البحث.' : 'أول ما يتضاف مستخدم، هيظهر هنا بدوره وحالته.', 'users');
        return;
      }
      box.innerHTML = m219Table(
        [{ k: 'name', t: 'الاسم' }, { k: 'username', t: 'اسم الدخول' }, { k: 'role', t: 'الدور' }, { k: 'active', t: 'الحالة' }, { k: 'created', t: 'تاريخ الإضافة' }],
        rows,
        function (r, k) {
          if (k === 'name') return esc(String(m219Val(r, ['full_name', 'name']) || '—'));
          if (k === 'username') return '<span dir="ltr">' + esc(String(m219Val(r, ['username']) || '—')) + '</span>';
          if (k === 'role') return esc(String(m219Val(r, ['role']) || '—'));
          if (k === 'active') {
            var a = m219Val(r, ['active', 'is_active']);
            return a === false ? '<span class="chip red">موقوف</span>' : '<span class="chip green">شغّال</span>';
          }
          var d = m219Val(r, ['created_at', 'created']);
          return d ? esc(String(d).slice(0, 10)) : '<span class="mut">—</span>';
        }
      );
      box.querySelectorAll('[data-row]').forEach(function (tr) {
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function () { openUserPerms(rows[Number(tr.getAttribute('data-row'))]); });
      });
    }
    function openUserPerms(u) {
      if (!u) return;
      var keys = m219Val(u, ['permission_keys', 'permissions']) || [];
      if (!Array.isArray(keys)) keys = Object.keys(keys || {});
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="صلاحيات المستخدم" style="max-width:560px">' +
        '<header><h4>صلاحيات ' + esc(String(m219Val(u, ['full_name', 'name', 'username']) || '')) + '</h4>' +
        '<button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
        '<div class="mb">' + (keys.length
          ? '<div class="mut" style="font-size:11.5px;margin-bottom:8px">' + keys.length + ' صلاحية ممنوحة</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px">' + keys.map(function (k) {
              return '<span class="chip" dir="ltr" style="font-size:11px">' + esc(String(k)) + '</span>';
            }).join('') + '</div>'
          : m219Empty('مفيش صلاحيات مخصصة', 'المستخدم شغّال على صلاحيات دوره الافتراضية.', 'shield')) +
        '</div><div class="mf">' + btn('إغلاق', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', function (e) {
        if (e.target === over || e.target.closest('[data-x]')) over.remove();
      });
    }
    async function load() {
      USERS.busy = true; USERS.err = null; paint();
      var r = await window.__sb.rpc(USERS_API.listRpc, USERS_API.listArgs());
      USERS.busy = false;
      if (r.error) { USERS.err = r.error.message; USERS.rows = []; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.users || d.data || [];
        USERS.rows = Array.isArray(d) ? d : [];
      }
      paint();
    }
    qEl.addEventListener('input', function () { USERS.q = qEl.value; paint(); });
    var back = scr.querySelector('[data-usback]');
    if (back) back.addEventListener('click', function () { show('settings'); });
    load();
  }

  /* ===== قوالب الضرائب ===== */
  var TAX_API = {
    listRpc: 'rpc_tax_definitions_list',
    listArgs: function () { return {}; },
    saveRpc: 'rpc_tax_definition_save',
    saveArgs: function (t) { return { p_tax: t }; },
    accountsRpc: 'rpc_accounts_picker',
    accountsArgs: function () { return { p_search: null, p_type: null }; }
  };
  var TAXES = { rows: null, err: null, busy: false, accounts: null };

  function showTaxes() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'taxes';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>قوالب الضرائب</h2><span class="count" id="txCount">—</span></div>' +
      '<div class="acts"><button class="btn g" data-txback>' + icon('arrow-right', 14) + ' رجوع للإعدادات</button>' +
      btn('قالب ضريبة جديد', 'plus', 'p', 'data-txnew') + '</div></div>' +
      '<div class="card sec"><div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">' +
      'القالب بيحدّد نسبة الضريبة على البيع والشراء، والقالب الافتراضي بيتحط تلقائي على المستندات الجديدة.</div>' +
      '<div id="txBox"><div class="mut" style="font-size:12px">بيجيب القوالب…</div></div></div>';

    var box = scr.querySelector('#txBox');
    var cnt = scr.querySelector('#txCount');

    function paint() {
      if (TAXES.busy) { box.innerHTML = '<div class="mut" style="font-size:12px">بيجيب القوالب…</div>'; return; }
      if (TAXES.err) { box.innerHTML = m219Err(TAXES.err); cnt.textContent = '—'; return; }
      var rows = TAXES.rows || [];
      cnt.textContent = rows.length ? rows.length + ' قالب' : 'فاضي';
      if (!rows.length) {
        box.innerHTML = m219Empty('مفيش قوالب ضرائب',
          'أضف أول قالب بالزرار فوق: الكود والاسم والنسبة، وحدّد إذا كان للبيع ولا للشراء.', 'percent');
        return;
      }
      box.innerHTML = m219Table(
        [{ k: 'code', t: 'الكود' }, { k: 'label', t: 'الاسم' }, { k: 'type', t: 'النوع' }, { k: 'rate', t: 'النسبة' }, { k: 'def', t: 'افتراضي' }, { k: 'active', t: 'الحالة' }],
        rows,
        function (r, k) {
          if (k === 'code') return '<span dir="ltr">' + esc(String(m219Val(r, ['code']) || '—')) + '</span>';
          if (k === 'label') return esc(String(m219Val(r, ['label_ar', 'label', 'name_ar', 'name']) || '—'));
          if (k === 'type') {
            var t = String(m219Val(r, ['tax_type', 'type']) || '');
            var ar = t === 'sale' ? 'بيع' : t === 'purchase' ? 'شراء' : t === 'both' ? 'بيع وشراء' : (t || '—');
            return esc(ar);
          }
          if (k === 'rate') {
            var v = m219Val(r, ['rate', 'percent']);
            return v === null ? '<span class="mut">—</span>' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 }) + '%';
          }
          if (k === 'def') return m219Val(r, ['is_default', 'default']) ? '<span class="chip green">افتراضي</span>' : '<span class="mut">—</span>';
          var a = m219Val(r, ['is_active', 'active']);
          return a === false ? '<span class="chip red">موقوف</span>' : '<span class="chip green">مفعّل</span>';
        }
      );
      box.querySelectorAll('[data-row]').forEach(function (tr) {
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', async function () {
          await loadAccounts();
          taxForm(rows[Number(tr.getAttribute('data-row'))], load);
        });
      });
    }
    function acctOpts(selId) {
      return (TAXES.accounts || []).map(function (a) {
        var id = String(m219Val(a, ['id']) || '');
        if (!id) return '';
        var code = String(m219Val(a, ['code']) || '');
        var nm = String(m219Val(a, ['name']) || m219Val(a, ['name_en']) || '');
        var lbl = (code ? code + ' — ' : '') + nm;
        return '<option value="' + esc(id) + '"' + (String(selId || '') === id ? ' selected' : '') + '>' + esc(lbl) + '</option>';
      }).join('');
    }
    function taxForm(row, after) {
      var v = row || {};
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="قالب ضريبة" style="max-width:560px">' +
        '<header><h4>' + (row ? 'تعديل قالب ضريبة' : 'قالب ضريبة جديد') + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
        '<div class="mb"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الكود</div><input class="ctl" id="txCode" value="' + esc(String(m219Val(v, ['code']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">الاسم</div><input class="ctl" id="txLabel" value="' + esc(String(m219Val(v, ['label_ar', 'label', 'name_ar']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">النوع</div><select class="ctl" id="txType" style="height:32px;width:100%">' +
        ['sale', 'purchase', 'both'].map(function (t) {
          var ar = t === 'sale' ? 'بيع' : t === 'purchase' ? 'شراء' : 'بيع وشراء';
          var cur = String(m219Val(v, ['tax_type', 'type']) || '');
          return '<option value="' + t + '"' + (cur === t ? ' selected' : '') + '>' + ar + '</option>';
        }).join('') + '</select></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">النسبة %</div><input class="ctl" id="txRate" type="number" step="0.01" value="' + esc(String(m219Val(v, ['rate', 'percent']) || '')) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">ساري من</div><input class="ctl" id="txFrom" type="date" value="' + esc(String(m219Val(v, ['effective_from']) || '').slice(0, 10)) + '" style="height:32px;width:100%"></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">ساري إلى</div><input class="ctl" id="txTo" type="date" value="' + esc(String(m219Val(v, ['effective_to']) || '').slice(0, 10)) + '" style="height:32px;width:100%"></label>' +
        '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px">' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">حساب ضريبة البيع</div>' +
        '<select class="ctl" id="txOut" style="height:32px;width:100%"><option value="">— بدون —</option>' + acctOpts(m219Val(v, ['output_account_id'])) + '</select></label>' +
        '<label><div class="mut" style="font-size:11px;margin-bottom:4px">حساب ضريبة الشراء</div>' +
        '<select class="ctl" id="txIn" style="height:32px;width:100%"><option value="">— بدون —</option>' + acctOpts(m219Val(v, ['input_account_id'])) + '</select></label>' +
        '</div><div style="display:flex;gap:16px;margin-top:12px">' +
        '<label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" id="txDef"' + (m219Val(v, ['is_default', 'default']) ? ' checked' : '') + '> افتراضي</label>' +
        '<label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" id="txActive"' + (m219Val(v, ['is_active', 'active']) === false ? '' : ' checked') + '> مفعّل</label>' +
        '</div><div id="txErr" style="display:none;margin-top:10px"></div></div>' +
        '<div class="mf">' + btn('حفظ', 'check', 'p', 'data-txok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', async function (e) {
        e.stopPropagation();
        if (e.target === over || e.target.closest('[data-x]')) { over.remove(); return; }
        if (!e.target.closest('[data-txok]')) return;
        var errBox = over.querySelector('#txErr');
        var code = over.querySelector('#txCode').value.trim();
        var label = over.querySelector('#txLabel').value.trim();
        var rateRaw = over.querySelector('#txRate').value.trim();
        if (!code || !label || rateRaw === '') {
          errBox.style.display = 'block';
          errBox.innerHTML = m219Err('الكود والاسم والنسبة مطلوبين.');
          return;
        }
        var payload = {
          code: code, label_ar: label,
          tax_type: over.querySelector('#txType').value,
          rate: Number(rateRaw),
          is_default: over.querySelector('#txDef').checked,
          effective_from: over.querySelector('#txFrom').value || null,
          effective_to: over.querySelector('#txTo').value || null,
          is_active: over.querySelector('#txActive').checked,
          output_account_id: over.querySelector('#txOut').value || null,
          input_account_id: over.querySelector('#txIn').value || null
        };
        if (row && m219Val(row, ['id'])) payload.id = m219Val(row, ['id']);
        var okb = over.querySelector('[data-txok]');
        okb.disabled = true;
        var r = await window.__sb.rpc(TAX_API.saveRpc, TAX_API.saveArgs(payload));
        okb.disabled = false;
        if (r.error) {
          errBox.style.display = 'block';
          errBox.innerHTML = m219Err(r.error.message);
          return;
        }
        over.remove();
        after();
      });
    }
    async function load() {
      TAXES.busy = true; TAXES.err = null; paint();
      var r = await window.__sb.rpc(TAX_API.listRpc, TAX_API.listArgs());
      TAXES.busy = false;
      if (r.error) { TAXES.err = r.error.message; TAXES.rows = []; }
      else {
        var d = r.data;
        if (d && !Array.isArray(d)) d = d.rows || d.taxes || d.data || [];
        TAXES.rows = Array.isArray(d) ? d : [];
      }
      paint();
    }
    async function loadAccounts() {
      if (TAXES.accounts) return;
      var r = await window.__sb.rpc(TAX_API.accountsRpc, TAX_API.accountsArgs());
      if (r.error) { TAXES.accounts = []; return; }
      var d = r.data;
      if (d && !Array.isArray(d)) d = d.rows || d.accounts || d.data || [];
      TAXES.accounts = Array.isArray(d) ? d : [];
    }
    scr.querySelector('[data-txnew]').addEventListener('click', async function () {
      await loadAccounts();
      taxForm(null, load);
    });
    var back = scr.querySelector('[data-txback]');
    if (back) back.addEventListener('click', function () { show('settings'); });
    load();
  }

  /* ===== معلومات الشركة ===== */
  var COMPANY_API = {
    getRpc: 'rpc_company_get',
    saveRpc: 'rpc_company_save',
    getArgs: function () { return {}; },
    saveArgs: function (f) {
      return {
        p_name: f.name, p_name_en: f.name_en, p_address: f.address, p_phone: f.phone,
        p_tax_registration_number: f.tax_registration_number, p_commercial_register: f.commercial_register,
        p_logo_url: f.logo_url, p_activity_code: f.activity_code
      };
    }
  };
  var COMPANY_FIELDS = [
    { k: 'name', t: 'اسم الشركة', ph: 'الاسم بالعربي' },
    { k: 'name_en', t: 'الاسم بالإنجليزي', ph: 'Company name' },
    { k: 'phone', t: 'التليفون', ph: '01xxxxxxxxx' },
    { k: 'address', t: 'العنوان', ph: 'المحافظة والشارع' },
    { k: 'tax_registration_number', t: 'الرقم الضريبي', ph: '' },
    { k: 'commercial_register', t: 'السجل التجاري', ph: '' },
    { k: 'activity_code', t: 'كود النشاط', ph: '' },
    { k: 'logo_url', t: 'رابط الشعار', ph: 'https://' }
  ];
  var COMPANY = { vals: null, busy: false };

  function showCompany() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'company';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>معلومات الشركة</h2></div>' +
      '<div class="acts"><button class="btn g" data-coback>' + icon('arrow-right', 14) + ' رجوع للإعدادات</button>' +
      btn('حفظ', 'check', 'p', 'data-cosave') + '</div></div>' +
      '<div class="card sec"><h4>بيانات الشركة اللي بتظهر على الفواتير والتقارير</h4>' +
      '<div id="coBox"><div class="mut" style="font-size:12px">بيجيب البيانات…</div></div>' +
      '<div id="coMsg" style="display:none;margin-top:10px;padding:10px;border-radius:8px;font-size:12px"></div></div>';

    var box = scr.querySelector('#coBox');
    var msg = scr.querySelector('#coMsg');
    var saveBtn = scr.querySelector('[data-cosave]');

    function showMsg(kind, text) {
      msg.style.display = 'block';
      if (kind === 'ok') { msg.style.background = '#f2fbf5'; msg.style.color = '#0a6b2e'; }
      else if (kind === 'err') { msg.style.background = '#fff6f6'; msg.style.color = '#a01b1b'; }
      else { msg.style.background = '#f7f7fa'; msg.style.color = '#3a3a44'; }
      msg.textContent = text;
    }

    function paint() {
      box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px">' +
        COMPANY_FIELDS.map(function (f) {
          var v = COMPANY.vals && COMPANY.vals[f.k] !== null && COMPANY.vals[f.k] !== undefined ? String(COMPANY.vals[f.k]) : '';
          return '<label style="display:block"><div class="mut" style="font-size:11px;margin-bottom:4px">' + f.t + '</div>' +
            '<input class="ctl" data-cof="' + f.k + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '" style="height:32px;width:100%"></label>';
        }).join('') + '</div>';
      box.querySelectorAll('[data-cof]').forEach(function (el) {
        el.addEventListener('input', function () {
          if (!COMPANY.vals) COMPANY.vals = {};
          COMPANY.vals[el.getAttribute('data-cof')] = el.value;
        });
      });
    }

    async function load() {
      COMPANY.busy = true; saveBtn.disabled = true;
      var r = await window.__sb.rpc(COMPANY_API.getRpc, COMPANY_API.getArgs());
      COMPANY.busy = false; saveBtn.disabled = false;
      if (r.error) {
        box.innerHTML = '<div class="mut" style="font-size:12px">تعذّر جلب بيانات الشركة.</div>';
        showMsg('err', r.error.message);
        return;
      }
      var d = r.data;
      if (Array.isArray(d)) d = d[0] || {};
      if (d && typeof d === 'object' && d.company && typeof d.company === 'object') d = d.company;
      COMPANY.vals = (d && typeof d === 'object') ? d : {};
      paint();
      if (!Object.keys(COMPANY.vals).length) showMsg('info', 'مفيش بيانات شركة مسجّلة لحد الآن — اكتب البيانات واحفظ.');
    }

    saveBtn.addEventListener('click', async function () {
      if (COMPANY.busy) return;
      var f = {};
      COMPANY_FIELDS.forEach(function (x) {
        var v = COMPANY.vals ? COMPANY.vals[x.k] : '';
        f[x.k] = (v === null || v === undefined) ? null : String(v).trim();
      });
      COMPANY.busy = true; saveBtn.disabled = true;
      showMsg('info', 'بيحفظ…');
      var r = await window.__sb.rpc(COMPANY_API.saveRpc, COMPANY_API.saveArgs(f));
      COMPANY.busy = false; saveBtn.disabled = false;
      if (r.error) { showMsg('err', r.error.message); return; }
      showMsg('ok', 'اتحفظت بيانات الشركة.');
    });

    var back = scr.querySelector('[data-coback]');
    if (back) back.addEventListener('click', function () { show('settings'); });
    load();
  }

  /* ===== الربط مع المتاجر ===== */
  var STORE_PLATFORMS = [
    { k: 'salla', t: 'سلة', d: 'متاجر سلة السعودية' },
    { k: 'zid', t: 'زد', d: 'متاجر زد السعودية' },
    { k: 'shopify', t: 'شوبيفاي', d: 'Shopify' },
    { k: 'woo', t: 'ووكومرس', d: 'WooCommerce على ووردبريس' },
    { k: 'other', t: 'متجر تاني', d: 'منصة تانية بالـ API' }
  ];
  var STORE_STEPS = [
    { n: 1, t: 'اختيار المنصة', d: 'تختار المتجر اللي هتربطه.' },
    { n: 2, t: 'ربط الحساب', d: 'تفويض البرنامج على المتجر.' },
    { n: 3, t: 'نشر الأصناف', d: 'الأصناف والأسعار تتنشر على المتجر.' },
    { n: 4, t: 'استقبال الأوردرات', d: 'أوردرات المتجر تنزل كفواتير.' },
    { n: 5, t: 'المزامنة', d: 'المخزون والأسعار يتحدّثوا باستمرار.' }
  ];
  var STORE = { platform: null, note: '' };

  function showStores() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'stores';
    var picked = STORE.platform ? STORE_PLATFORMS.filter(function (x) { return x.k === STORE.platform; })[0] : null;
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>الربط مع المتاجر</h2>' +
      (picked ? '<span class="count">' + picked.t + '</span>' : '') + '</div>' +
      '<div class="acts">' + (picked ? btn('تغيير المنصة', 'rotate-ccw', 'g', 'data-streset') : '') + '</div></div>' +
      '<div class="card sec"><h4>١. اختيار المنصة</h4>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">اختار المنصة اللي متجرك شغال عليها، وبعدها الخطوات بتظهر بالترتيب.</div>' +
      '<div class="mcards" id="stPlat"></div></div>' +
      '<div id="stSteps"></div>' +
      '<div class="card sec"><h4>المتاجر المربوطة</h4>' +
      '<div style="text-align:center;padding:22px 12px">' +
      '<div style="width:44px;height:44px;border-radius:13px;background:#f6f5fb;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px">' + icon('shopping-bag', 20) + '</div>' +
      '<div style="font-size:13.5px;font-weight:700;margin-bottom:4px">مفيش متجر مربوط</div>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8">أول ما تربط متجر، هيظهر هنا بحالته وآخر مزامنة.</div></div></div>';

    var plat = scr.querySelector('#stPlat');
    var stepsBox = scr.querySelector('#stSteps');

    function paintPlat() {
      plat.innerHTML = STORE_PLATFORMS.map(function (x) {
        var on = STORE.platform === x.k;
        return '<button class="card mcard" data-stplat="' + x.k + '" style="text-align:start;cursor:pointer' +
          (on ? ';border-color:#6d28d9;box-shadow:0 0 0 2px #ede9fe' : '') + '">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">' +
          '<span class="chip violet">' + icon('shopping-bag', 14) + '</span>' +
          '<b style="font-size:12.5px">' + x.t + '</b></div>' +
          '<div class="mut" style="font-size:11px;line-height:1.75">' + x.d + '</div></button>';
      }).join('');
    }
    function paintSteps() {
      if (!STORE.platform) {
        stepsBox.innerHTML = '';
        return;
      }
      var p = STORE_PLATFORMS.filter(function (x) { return x.k === STORE.platform; })[0];
      stepsBox.innerHTML = '<div class="card sec"><h4>خطوات الربط — ' + p.t + '</h4>' +
        STORE_STEPS.map(function (st) {
          var active = st.n === 2;
          return '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0' +
            (st.n < STORE_STEPS.length ? ';border-bottom:1px solid #f0eff5' : '') + '">' +
            '<span class="chip ' + (st.n === 1 ? 'green' : '') + '" style="flex:0 0 auto">' + st.n + '</span>' +
            '<div style="flex:1"><div style="font-size:12.5px;font-weight:700">' + st.t +
            (st.n === 1 ? ' <span class="mut" style="font-weight:400;font-size:11px">✓ اتعمل</span>' : '') + '</div>' +
            '<div class="mut" style="font-size:11px;line-height:1.75">' + st.d + '</div></div>' +
            (active ? btn('ربط الحساب', 'link', 'p', 'data-stconnect') : '') + '</div>';
        }).join('') +
        '<div id="stNote" style="display:none;margin-top:10px;padding:10px;border-radius:8px;font-size:12px;line-height:1.8;background:#fff9e8;color:#7a4b00;border:1px solid #e8d18a"></div></div>';
      var note = stepsBox.querySelector('#stNote');
      if (STORE.note) {
        note.style.display = 'block';
        note.textContent = STORE.note;
      }
      var cbtn = stepsBox.querySelector('[data-stconnect]');
      if (cbtn) cbtn.addEventListener('click', function () {
        STORE.note = 'ربط الحساب بالمتجر لسه مش متفعّل على السيرفر — الجزء ده في الطريق. أول ما يتفعّل، الخطوات من ٢ لـ ٥ هتشتغل من نفس المكان.';
        paintSteps();
      });
    }
    paintPlat();
    paintSteps();

    plat.addEventListener('click', function (e) {
      var b = e.target.closest('[data-stplat]');
      if (!b) return;
      STORE.platform = b.getAttribute('data-stplat');
      STORE.note = '';
      showStores();
    });
    var rst = scr.querySelector('[data-streset]');
    if (rst) rst.addEventListener('click', function () { STORE.platform = null; STORE.note = ''; showStores(); });
  }

  /* ===== مركز التقارير ===== */
  var REPORTS = [
    { k: 'sales', t: 'ملخص الأعمال', d: 'المبيعات والمشتريات والمصروفات على الفترة', icon: 'chart',
      rpc: 'rpc_dashboard_summary', args: function (r) { return { p_from: r.from, p_to: r.to }; } },
    { k: 'aging', t: 'تقرير الأعمار', d: 'أرصدة العملاء والموردين حسب مدة التأخر', icon: 'clock',
      rpc: 'rpc_aging_report', args: function (r) { return { p_as_of: r.to }; } },
    { k: 'tax', t: 'تقرير الضريبة', d: 'ضريبة المبيعات والمشتريات في الفترة', icon: 'percent',
      rpc: 'rpc_tax_report', args: function (r) { return { p_from: r.from, p_to: r.to }; } },
    { k: 'cost', t: 'مراكز التكلفة', d: 'الإيرادات والمصروفات على كل مركز', icon: 'layers',
      rpc: 'rpc_cost_center_report', args: function (r) { return { p_start: r.from, p_end: r.to }; } },
    { k: 'reorder', t: 'إعادة الطلب', d: 'الأصناف اللي وصلت حد الطلب', icon: 'package',
      rpc: 'rpc_reorder_report', args: function () { return { p_include_all: false }; } },
    { k: 'opening', t: 'الأرصدة الافتتاحية', d: 'أرصدة بداية السنة على الحسابات', icon: 'file-text',
      rpc: 'rpc_opening_balances_report', args: function () { return {}; } }
  ];
  var RPT = { from: '', to: '', active: null, busy: false, data: null, err: null };

  function rptDay(d) {
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function rptInit() {
    if (RPT.from) return;
    var now = new Date();
    RPT.from = rptDay(new Date(now.getFullYear(), now.getMonth(), 1));
    RPT.to = rptDay(now);
  }
  function rptRows(data) {
    if (data === null || data === undefined) return [];
    if (Array.isArray(data)) return data.filter(function (x) { return x && typeof x === 'object'; });
    if (typeof data !== 'object') return [];
    var keys = ['rows', 'data', 'items', 'result', 'details', 'lines', 'records'];
    for (var i = 0; i < keys.length; i++) {
      if (Array.isArray(data[keys[i]])) return data[keys[i]].filter(function (x) { return x && typeof x === 'object'; });
    }
    var nums = Object.keys(data).filter(function (k) { return typeof data[k] === 'number'; });
    if (nums.length) return [data];
    return [];
  }
  function rptCell(v) {
    if (v === null || v === undefined || v === '') return '<span class="mut">—</span>';
    if (typeof v === 'number') return Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (typeof v === 'boolean') return v ? 'نعم' : 'لا';
    if (typeof v === 'object') return '<span class="mut">…</span>';
    var t = String(v);
    if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.slice(0, 10);
    return esc(t.length > 40 ? t.slice(0, 40) + '…' : t);
  }
  function showReports() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'reports';
    rptInit();
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>مركز التقارير</h2><span class="count">' + REPORTS.length + ' تقرير</span></div>' +
      '<div class="acts"><span class="mut" style="font-size:11.5px">من</span>' +
      '<input class="ctl" id="rptFrom" type="date" value="' + RPT.from + '" style="height:30px;width:140px">' +
      '<span class="mut" style="font-size:11.5px">إلى</span>' +
      '<input class="ctl" id="rptTo" type="date" value="' + RPT.to + '" style="height:30px;width:140px"></div></div>' +
      '<div class="mcards" id="rptCards"></div>' +
      '<div id="rptOut" style="margin-top:12px"></div>';

    var cards = scr.querySelector('#rptCards');
    var out = scr.querySelector('#rptOut');
    var fEl = scr.querySelector('#rptFrom'), tEl = scr.querySelector('#rptTo');
    function paintCards() {
      cards.innerHTML = REPORTS.map(function (r) {
        var on = RPT.active === r.k;
        return '<button class="card mcard" data-rpt="' + r.k + '" style="text-align:start;cursor:pointer' +
          (on ? ';border-color:#6d28d9;box-shadow:0 0 0 2px #ede9fe' : '') + '">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">' +
          '<span class="chip violet">' + icon(r.icon || 'file-text', 14) + '</span>' +
          '<b style="font-size:12.5px">' + r.t + '</b></div>' +
          '<div class="mut" style="font-size:11px;line-height:1.75">' + r.d + '</div></button>';
      }).join('');
    }
    paintCards();

    function paintOut() {
      if (!RPT.active) {
        out.innerHTML = '<div class="card sec"><div style="text-align:center;padding:24px 12px">' +
          '<div style="font-size:13px;font-weight:700;margin-bottom:4px">اختار تقرير من فوق</div>' +
          '<div class="mut" style="font-size:11.5px">التقرير بيتحسب من البيانات الحية على الفترة اللي محدّدها.</div></div></div>';
        return;
      }
      var meta = REPORTS.filter(function (r) { return r.k === RPT.active; })[0];
      if (RPT.busy) {
        out.innerHTML = '<div class="card sec"><div style="display:flex;gap:8px;align-items:center;font-size:12px">' +
          '<span style="width:15px;height:15px;border:2px solid #e5e7eb;border-top-color:#6d28d9;border-radius:50%;animation:m219spin .7s linear infinite"></span>' +
          '<span>بيتحسب ' + meta.t + '…</span></div></div>';
        return;
      }
      if (RPT.err) {
        out.innerHTML = '<div class="card sec"><div style="padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px">' +
          'تعذّر جلب ' + meta.t + ': ' + esc(RPT.err) + '</div></div>';
        return;
      }
      var rows = rptRows(RPT.data);
      if (!rows.length) {
        out.innerHTML = '<div class="card sec"><div style="text-align:center;padding:26px 12px">' +
          '<div style="width:44px;height:44px;border-radius:13px;background:#f6f5fb;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px">' + icon(meta.icon || 'file-text', 20) + '</div>' +
          '<div style="font-size:13.5px;font-weight:700;margin-bottom:4px">' + meta.t + ' — مفيش بيانات في الفترة دي</div>' +
          '<div class="mut" style="font-size:11.5px;line-height:1.8">مفيش حركة مسجّلة بين ' + esc(RPT.from) + ' و' + esc(RPT.to) + '. جرّب توسّع الفترة من فوق.</div></div></div>';
        return;
      }
      var cols = [];
      rows.forEach(function (r) {
        Object.keys(r).forEach(function (k) {
          if (cols.indexOf(k) < 0 && typeof r[k] !== 'object') cols.push(k);
        });
      });
      cols = cols.slice(0, 8);
      out.innerHTML = '<div class="card sec"><div class="mut" style="font-size:11.5px;margin-bottom:8px">' + meta.t + ' — ' +
        rows.length.toLocaleString('en-US') + ' صف</div>' +
        '<div class="tw" style="max-height:420px;overflow:auto"><table><thead><tr>' +
        cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.slice(0, 400).map(function (r) {
          return '<tr>' + cols.map(function (c) { return '<td>' + rptCell(r[c]) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>' +
        (rows.length > 400 ? '<div class="mut" style="font-size:11px;margin-top:6px">معروض أول 400 صف من ' + rows.length.toLocaleString('en-US') + '.</div>' : '') +
        '</div>';
    }
    paintOut();

    async function run(k) {
      var meta = REPORTS.filter(function (r) { return r.k === k; })[0];
      if (!meta || RPT.busy) return;
      RPT.active = k; RPT.busy = true; RPT.err = null; RPT.data = null;
      paintCards(); paintOut();
      var r = await window.__sb.rpc(meta.rpc, meta.args(RPT));
      RPT.busy = false;
      if (r.error) RPT.err = r.error.message; else RPT.data = r.data;
      paintOut();
    }

    cards.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rpt]');
      if (!b) return;
      run(b.getAttribute('data-rpt'));
    });
    fEl.addEventListener('change', function () { RPT.from = fEl.value; if (RPT.active) run(RPT.active); });
    tEl.addEventListener('change', function () { RPT.to = tEl.value; if (RPT.active) run(RPT.active); });
  }

  function showSettings() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = 'settings';
    var admin = bkIsAdmin();
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>الإعدادات</h2></div>' +
      '<div class="acts">' + btn('النسخ الاحتياطي المجدول', 'database', 'g', 'data-m219backup') + '</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:10px;max-width:780px">' +
      /* 1) تنزيل */
      '<div class="card sec"><h4>بيانات الشركة</h4>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">الاسم والعنوان والرقم الضريبي والسجل التجاري — اللي بيظهر على الفواتير والتقارير.</div>' +
      '<div class="acts">' + btn('معلومات الشركة', 'building-2', 'g', 'data-cocompany') +
      btn('المستخدمون', 'users', 'g', 'data-cousers') +
      btn('قوالب الضرائب', 'percent', 'g', 'data-cotaxes') +
      btn('الدول والمدن', 'globe', 'g', 'data-cogeo') +
      btn('العناوين', 'map-pin', 'g', 'data-coaddr') + '</div></div>' +
      '<div class="card sec"><h4>١. نسخة احتياطية على جهازك</h4>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">بتنزّل ملف واحد فيه كل بيانات البرنامج. احتفظ بيه في مكان آمن — ده اللي هترجع منه لو حصلت مشكلة.</div>' +
      '<div class="acts">' + btn('تنزيل نسخة احتياطية', 'download', 'p', 'data-bkdl') + '</div>' +
      '<div id="bkdlMsg" style="display:none;margin-top:10px;padding:10px;border-radius:8px;font-size:12px"></div></div>' +
      /* 2) استرجاع */
      '<div class="card sec"><h4>٢. استرجاع البيانات من نسخة احتياطية</h4>' +
      '<div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">ده مسار الإنقاذ: لو حصل عطل في البرنامج أو البيانات اتلفت، بترجع كل حاجة من ملف النسخة الاحتياطية اللي نزّلته.</div>' +
      '<div style="font-size:11.5px;line-height:1.8;margin-bottom:10px;color:#a01b1b;background:#fff6f6;border:1px solid #e7b7b7;border-radius:8px;padding:8px 10px">' +
      'الاسترجاع بيمسح كل البيانات الحالية ويحط مكانها اللي في الملف. مفيش رجوع بعد التأكيد.</div>' +
      '<input type="file" id="bkfile" accept=".json,application/json" style="display:none">' +
      '<div class="acts" style="display:flex;gap:8px;flex-wrap:wrap">' +
      btn('اختيار ملف النسخة', 'upload', 'g', 'data-bkpick') +
      btn('استرجاع البيانات', 'rotate-ccw', 'p', 'data-bkrestore') + '</div>' +
      '<div id="bkfileInfo" class="mut" style="font-size:11.5px;margin-top:8px">مفيش ملف مختار.</div>' +
      '<div id="bkrsMsg" style="display:none;margin-top:10px;padding:10px;border-radius:8px;font-size:12px"></div>' +
      '<div id="bkrsProgress" style="display:none;margin-top:10px;font-size:12px">' +
      '<div style="display:flex;gap:8px;align-items:center"><span style="width:15px;height:15px;border:2px solid #e5e7eb;border-top-color:#6d28d9;border-radius:50%;animation:m219spin .7s linear infinite"></span>' +
      '<span id="bkstage">بيجهّز…</span></div></div>' +
      '<div id="bkrsResult" style="margin-top:10px"></div></div>' +
      /* 3) تفريغ — أدمن بس */
      (admin ? '<div class="card sec" id="bkwipeCard" style="border-color:#e7b7b7;background:#fffafa"><h4 style="color:#a01b1b">٣. تفريغ البيانات (خطير)</h4>' +
        '<div class="mut" style="font-size:11.5px;line-height:1.8;margin-bottom:10px">بيمسح كل البيانات ويسيب قاعدة البيانات فاضية. بتستخدمه قبل الاسترجاع لو البيانات الحالية بايظة ومش عايزها تتخلط مع اللي في الملف.</div>' +
        '<div style="font-size:11.5px;line-height:1.9;border:1px solid #e7b7b7;border-radius:8px;padding:10px;background:#fff">' +
        '<div style="margin-bottom:8px"><b>١.</b> لازم تنزّل نسخة احتياطية الأول — ' +
        btn('تنزيل نسخة والتكمل', 'download', 'g', 'data-bkdlwipe') +
        ' <span id="bkwDLState" class="mut" style="font-size:11px">لسه متنزّلتش</span></div>' +
        '<div><b>٢.</b> اكتب كلمة <b>تفريغ</b> للتأكيد: <input class="ctl" id="bkwWord" placeholder="تفريغ" style="height:30px;width:140px;display:inline-block"></div>' +
        '</div>' +
        '<div class="acts" style="margin-top:10px">' + btn('تفريغ البيانات نهائيًا', 'trash-2', 'd', 'data-bkwipe') + '</div>' +
        '<div id="bkWipeMsg" style="display:none;margin-top:10px;padding:10px;border-radius:8px;font-size:12px"></div></div>' : '') +
      '</div>';

    var coBtn = scr.querySelector('[data-cocompany]');
    if (coBtn) coBtn.addEventListener('click', function () { show('company'); });
    var uBtn = scr.querySelector('[data-cousers]');
    if (uBtn) uBtn.addEventListener('click', function () { show('users'); });
    var tBtn = scr.querySelector('[data-cotaxes]');
    if (tBtn) tBtn.addEventListener('click', function () { show('taxes'); });
    var gBtn = scr.querySelector('[data-cogeo]');
    if (gBtn) gBtn.addEventListener('click', function () { show('geo'); });
    var aBtn = scr.querySelector('[data-coaddr]');
    if (aBtn) aBtn.addEventListener('click', function () { show('addresses'); });
    var dlBtn = scr.querySelector('[data-bkdl]');
    var pickBtn = scr.querySelector('[data-bkpick]');
    var rsBtn = scr.querySelector('[data-bkrestore]');
    var fileEl = scr.querySelector('#bkfile');
    var info = scr.querySelector('#bkfileInfo');
    var dlMsg = scr.querySelector('#bkdlMsg');
    var rsMsg = scr.querySelector('#bkrsMsg');
    var prog = scr.querySelector('#bkrsProgress');
    var stage = scr.querySelector('#bkstage');
    var result = scr.querySelector('#bkrsResult');

    function refresh() {
      rsBtn.disabled = !BKUI.payload || BKUI.busy;
      dlBtn.disabled = BKUI.busy;
      info.textContent = BKUI.fileName
        ? 'الملف المختار: ' + BKUI.fileName + ' — ' + bkBytes(BKUI.bytes || 0) + '.'
        : 'مفيش ملف مختار.';
    }
    refresh();

    async function doExport(msgEl, onOk) {
      var last = bkLastExport();
      if (last && last.bytes >= BK_WARN_BYTES) {
        var goOn = await bkConfirmBig(last);
        if (!goOn) return false;
      }
      msgEl.style.display = 'block';
      msgEl.style.background = '#f7f7fa'; msgEl.style.color = '#3a3a44';
      msgEl.textContent = 'بيجهّز النسخة…';
      var t0 = Date.now();
      var r = await backupCall('export');
      if (r.error) {
        msgEl.style.background = '#fff6f6'; msgEl.style.color = '#a01b1b';
        msgEl.textContent = 'تعذّر تنزيل النسخة: ' + bkFriendly(r.error.message);
        return false;
      }
      var data = r.data || {};
      var text = JSON.stringify(data);
      var name = 'erp-backup-' + bkStamp() + '.json';
      bkSaveFile(name, text);
      var bytes = new Blob([text]).size;
      msgEl.style.background = '#f2fbf5'; msgEl.style.color = '#0a6b2e';
      var pc = bkPayloadCounts(data);
      var ptxt = '';
      var pt = 0;
      if (pc.length) {
        pt = pc.reduce(function (a, b) { return a + Number(b.n || 0); }, 0);
        ptxt = ' — ' + pc.length + ' جدول، ' + pt.toLocaleString('en-US') + ' صف';
      }
      bkRememberExport(bytes, pt);
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      msgEl.textContent = 'تم تنزيل الملف: ' + name + ' — ' + bkBytes(bytes) + ptxt + ' (في ' + secs + ' ث).';
      BKUI.downloaded = true;
      if (typeof bkOnDownloaded === 'function') { try { bkOnDownloaded(); } catch (e) {} }
      if (onOk) onOk();
      return true;
    }

    dlBtn.addEventListener('click', async function () {
      dlBtn.disabled = true;
      await doExport(dlMsg, null);
      dlBtn.disabled = false;
    });

    pickBtn.addEventListener('click', function () { fileEl.click(); });
    fileEl.addEventListener('change', function () {
      var f = fileEl.files && fileEl.files[0];
      BKUI.fileName = ''; BKUI.text = ''; BKUI.payload = null; BKUI.bytes = 0;
      result.innerHTML = '';
      rsMsg.style.display = 'none';
      if (!f) { refresh(); return; }
      var rd = new FileReader();
      rd.onload = function () {
        var txt = String(rd.result || '');
        try {
          BKUI.payload = JSON.parse(txt);
          BKUI.text = txt;
          BKUI.fileName = f.name;
          BKUI.bytes = f.size || new Blob([txt]).size;
        } catch (e) {
          BKUI.payload = null; BKUI.text = txt; BKUI.fileName = f.name;
          BKUI.bytes = f.size || new Blob([txt]).size;
          rsMsg.style.display = 'block';
          rsMsg.style.background = '#fff6f6'; rsMsg.style.color = '#a01b1b';
          rsMsg.textContent = 'الملف ده مش ملف نسخة احتياطية صالح (مش JSON سليم).';
        }
        refresh();
      };
      rd.readAsText(f);
    });

    rsBtn.addEventListener('click', function () {
      if (!BKUI.payload || BKUI.busy) return;
      var over = document.createElement('div');
      over.className = 'over';
      over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="تأكيد الاسترجاع" style="max-width:520px">' +
        '<header><h4>تأكيد الاسترجاع</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
        '<div class="mb"><div style="font-size:12.5px;line-height:1.9">' +
        'هتسترجع البيانات من الملف <b>' + esc(BKUI.fileName) + '</b>.<br>' +
        '<span style="color:#a01b1b;font-weight:600">كل البيانات الحالية هتتمسح وهتتحل مكانها بيانات الملف.</span><br>' +
        'مفيش رجوع بعد التأكيد، ومينفعش حد يستخدم البرنامج وقتها.</div></div>' +
        '<div class="mf">' + btn('تأكيد الاسترجاع', 'rotate-ccw', 'p', 'data-rsok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
      document.body.append(over);
      over.addEventListener('click', function (e) {
        e.stopPropagation();
        if (e.target === over || e.target.closest('[data-x]')) return over.remove();
        if (!e.target.closest('[data-rsok]')) return;
        over.remove();
        runRestore();
      });
    });

    async function runRestore() {
      BKUI.busy = true;
      refresh();
      rsMsg.style.display = 'none';
      result.innerHTML = '';
      prog.style.display = 'block';
      var t0 = Date.now();
      stage.textContent = 'بيقرا الملف…';
      var tick = setInterval(function () {
        stage.textContent = 'بيسترجع البيانات على السيرفر… (' + Math.round((Date.now() - t0) / 1000) + ' ث)';
      }, 1000);
      await new Promise(function (res) { setTimeout(res, 350); });
      stage.textContent = 'بيبعت البيانات للسيرفر…';
      var r = await backupCall('restore', BKUI.payload);
      clearInterval(tick);
      prog.style.display = 'none';
      BKUI.busy = false;
      refresh();
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      if (r.error) {
        rsMsg.style.display = 'block';
        rsMsg.style.background = '#fff6f6'; rsMsg.style.color = '#a01b1b';
        rsMsg.textContent = 'الاسترجاع فشل بعد ' + secs + ' ثانية: ' + bkFriendly(r.error.message) + ' — البيانات القديمة زي ما هي.';
        return;
      }
      var data = r.data || {};
      var counts = bkCounts(data);
      if (!counts.length) counts = bkPayloadCounts(BKUI.payload);
      var srvTotal = Number(data.total_rows || 0);
      if (!srvTotal) srvTotal = counts.reduce(function (a, b) { return a + Number(b.n || 0); }, 0);
      var srvTables = Number(data.tables_count || 0) || counts.length;
      rsMsg.style.display = 'block';
      rsMsg.style.background = '#f2fbf5'; rsMsg.style.color = '#0a6b2e';
      rsMsg.textContent = 'تم الاسترجاع بنجاح في ' + secs + ' ثانية — ' +
        srvTables.toLocaleString('en-US') + ' جدول، ' + srvTotal.toLocaleString('en-US') + ' صف.';
      var warnTxt = (data.warning === null || data.warning === undefined) ? '' : String(data.warning).trim();
      if (warnTxt) {
        var wbox = document.createElement('div');
        wbox.style.cssText = 'margin-top:10px;padding:10px;border-radius:8px;font-size:12px;line-height:1.8;background:#fff9e8;color:#7a4b00;border:1px solid #e8d18a';
        wbox.textContent = warnTxt;
        rsMsg.insertAdjacentElement('afterend', wbox);
      }
      if (data.fingerprint_matched === false && !warnTxt) {
        var fbox = document.createElement('div');
        fbox.style.cssText = 'margin-top:10px;padding:10px;border-radius:8px;font-size:12px;line-height:1.8;background:#fff9e8;color:#7a4b00;border:1px solid #e8d18a';
        fbox.textContent = 'بصمة شكل قاعدة البيانات في الملف مش مطابقة للشكل الحالي. البيانات اترجعت، بس راجع الشاشات قبل ما تعتمد عليها.';
        rsMsg.insertAdjacentElement('afterend', fbox);
      }
      if (counts.length) {
        var total = counts.reduce(function (a, b) { return a + Number(b.n || 0); }, 0);
        result.innerHTML = '<div class="mut" style="font-size:11.5px;margin-bottom:6px">عدد الصفوف اللي اتكتبت في كل جدول (' +
          counts.length + ' جدول، إجمالي ' + total.toLocaleString('en-US') + ' صف):</div>' +
          '<div class="tw" style="max-height:320px;overflow:auto"><table><thead><tr><th>الجدول</th><th>الصفوف</th></tr></thead><tbody>' +
          counts.map(function (c) {
            return '<tr><td class="k" dir="ltr" style="text-align:right">' + esc(c.t) + '</td><td dir="ltr" style="text-align:right">' +
              Number(c.n || 0).toLocaleString('en-US') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      } else {
        result.innerHTML = '<details><summary class="mut" style="font-size:11.5px;cursor:pointer">تفاصيل من السيرفر</summary>' +
          '<pre dir="ltr" style="font-size:11px;white-space:pre-wrap;max-height:240px;overflow:auto;margin-top:6px">' +
          esc(JSON.stringify(data, null, 2)) + '</pre></details>';
      }
    }

    /* ===== تفريغ البيانات (أدمن) ===== */
    var wipeCard = scr.querySelector('#bkwipeCard');
    if (!wipeCard) return;
    var wBtn = wipeCard.querySelector('[data-bkwipe]');
    var wDl = wipeCard.querySelector('[data-bkdlwipe]');
    var wWord = wipeCard.querySelector('#bkwWord');
    var wState = wipeCard.querySelector('#bkwDLState');
    var wMsg = wipeCard.querySelector('#bkWipeMsg');
    function wRefresh() {
      if (!document.getElementById('bkwipeCard')) return;
      var typed = (wWord.value || '').trim() === 'تفريغ';
      wBtn.disabled = !(BKUI.downloaded && typed) || BKUI.busy;
      wState.textContent = BKUI.downloaded ? 'تم تنزيل نسخة ✓' : 'لسه متنزّلتش';
      wState.style.color = BKUI.downloaded ? '#0a6b2e' : '';
    }
    bkOnDownloaded = wRefresh;
    wRefresh();
    wDl.addEventListener('click', async function () {
      wDl.disabled = true;
      await doExport(wMsg, function () { wRefresh(); });
      wDl.disabled = false;
      wRefresh();
    });
    wWord.addEventListener('input', wRefresh);
    wBtn.addEventListener('click', async function () {
      if (wBtn.disabled) return;
      BKUI.busy = true;
      wRefresh();
      wMsg.style.display = 'block';
      wMsg.style.background = '#f7f7fa'; wMsg.style.color = '#3a3a44';
      wMsg.textContent = 'بيتم تفريغ البيانات…';
      var t0 = Date.now();
      var r = await backupCall('wipe');
      BKUI.busy = false;
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      if (r.error) {
        wMsg.style.background = '#fff6f6'; wMsg.style.color = '#a01b1b';
        wMsg.textContent = 'التفريغ فشل بعد ' + secs + ' ثانية: ' + bkFriendly(r.error.message) + ' — البيانات زي ما هي.';
        wRefresh();
        return;
      }
      var wd = r.data || {};
      var counts = bkCounts(wd);
      var rowsDeleted = Number(wd.rows_deleted || 0);
      var tablesEmptied = Number(wd.tables_emptied || 0) || counts.length;
      var keptNote = '';
      if (Number(wd.admin_profiles_kept || 0) > 0) keptNote = ' حسابات الإدارة اتحفظت (' + Number(wd.admin_profiles_kept) + ').';
      wipeCard.innerHTML = '<div style="text-align:center;padding:26px 12px">' +
        '<div style="width:48px;height:48px;border-radius:14px;background:#f2fbf5;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px">' + icon('check', 22) + '</div>' +
        '<div style="font-size:14.5px;font-weight:700;margin-bottom:4px">قاعدة البيانات فاضية</div>' +
        '<div class="mut" style="font-size:11.5px;line-height:1.8">اتمسح ' + rowsDeleted.toLocaleString('en-US') + ' صف من ' +
        tablesEmptied.toLocaleString('en-US') + ' جدول في ' + secs + ' ثانية.' + keptNote +
        '<br>دلوقتي استرجع نسخة احتياطية من الخطوة ٢ فوق.' +
        (counts.length ? '<br><details style="margin-top:8px;text-align:right"><summary style="cursor:pointer">اللي كان موجود قبل التفريغ</summary>' +
          '<div class="tw" style="max-height:240px;overflow:auto;margin-top:6px"><table><thead><tr><th>الجدول</th><th>الصفوف</th></tr></thead><tbody>' +
          counts.map(function (c) {
            return '<tr><td class="k" dir="ltr" style="text-align:right">' + esc(c.t) + '</td><td dir="ltr" style="text-align:right">' +
              Number(c.n || 0).toLocaleString('en-US') + '</td></tr>';
          }).join('') + '</tbody></table></div></details>' : '') +
        '</div></div>';
    });
  }

  function showBackup() {
    var scr = document.getElementById('screen');
    if (!scr) return;
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>النسخ الاحتياطي</h2><span class="count" id="bkCount">—</span></div>' +
      '<div class="acts">' + btn('نسخ الآن', 'database', 'p', 'data-bknow') + btn('تحديث', 'rotate-ccw', 'g', 'data-bkload') + '</div></div>' +
      '<div id="bkStats"><div class="stats">' +
      '<div class="card stat"><span class="chip violet">' + icon('clock', 13) + '</span><b>—</b><span class="l">آخر نسخة</span></div>' +
      '<div class="card stat"><span class="chip blue">' + icon('database', 13) + '</span><b>—</b><span class="l">حجم آخر نسخة</span></div>' +
      '<div class="card stat"><span class="chip green">' + icon('check', 13) + '</span><b>—</b><span class="l">حالة آخر نسخة</span></div>' +
      '</div></div>' +
      '<div id="bkWarn" style="display:none;margin-bottom:12px"></div>' +
      '<div class="card sec"><h4>إعدادات النسخ</h4>' +
      '<div class="cols" style="--n:3">' +
      field('حساب جوجل درايف', '<select class="ctl" data-bk="account"><option value="">اختر...</option>' +
        BK.accounts.map(function (a) { return '<option value="' + esc(a) + '">' + esc(a) + '</option>'; }).join('') + '</select>', 1) +
      field('مدة النسخ (بالساعات)', '<input class="ctl" type="number" min="1" step="1" data-bk="hours" value="12">', 1) +
      field('التشغيل التلقائي', '<select class="ctl" data-bk="enabled"><option value="true">مفعّل</option><option value="false">موقوف</option></select>', 1) +
      '</div>' +
      '<div class="acts" style="margin-top:14px">' + btn('حفظ الإعدادات', 'save', 'p', 'data-bksave') + '</div>' +
      '<div id="bkMsg" style="display:none;margin-top:12px;padding:10px;border-radius:8px;font-size:12px"></div></div>' +
      '<div class="card sec"><h4>آخر 10 تشغيلات</h4><div id="bkRuns"><div class="mut" style="font-size:12px">جارٍ التحميل...</div></div></div>';
    var load = async function () {
      var st = await bkCall('get_backup_settings');
      var rn = await bkCall('list_backup_runs', { p_limit: 10 });
      var runs = bkRunsOf(rn.data);
      BK.runs = runs;
      var sset = st.error ? null : bkSettingsOf(st.data);
      BK.settings = sset;
      var acc = scr.querySelector('[data-bk="account"]');
      var hrs = scr.querySelector('[data-bk="hours"]');
      var en = scr.querySelector('[data-bk="enabled"]');
      if (sset) {
        if (acc && sset.account) acc.value = String(sset.account);
        if (hrs && sset.hours) hrs.value = String(sset.hours);
        if (en) en.value = sset.enabled ? 'true' : 'false';
      }
      var last = runs[0] || {};
      var lastWhen = (sset && sset.lastRunAt) || bkPick(last, ['finished_at', 'started_at', 'finishedAt', 'startedAt']);
      var lastSize = (sset && sset.lastSize) || bkPick(last, ['file_size', 'fileSize', 'sizeBytes', 'size_bytes']);
      var lastStatus = (sset && sset.lastStatus) || bkPick(last, ['status']);
      var stats = scr.querySelector('#bkStats');
      if (stats) stats.innerHTML = '<div class="stats">' +
        '<div class="card stat"><span class="chip violet">' + icon('clock', 13) + '</span><b dir="ltr" style="font-size:13px">' + esc(bkWhen(lastWhen)) + '</b><span class="l">آخر نسخة</span></div>' +
        '<div class="card stat"><span class="chip blue">' + icon('database', 13) + '</span><b>' + esc(bkSize(lastSize)) + '</b><span class="l">حجم آخر نسخة</span></div>' +
        '<div class="card stat"><span class="chip ' + (/success|done|completed|ok/i.test(String(lastStatus)) ? 'green' : (/fail|error/i.test(String(lastStatus)) ? 'red' : 'orange')) + '">' + icon('check', 13) + '</span><b style="font-size:13px">' + esc(bkStatusLabel(lastStatus)) + '</b><span class="l">حالة آخر نسخة</span></div>' +
        '</div>';
      var cnt = scr.querySelector('#bkCount');
      if (cnt) cnt.textContent = String(runs.length);
      var box = scr.querySelector('#bkRuns');
      if (box) {
        if (!runs.length) {
          box.innerHTML = '<div style="text-align:center;padding:32px 12px"><div style="font-size:13px;font-weight:600;margin-bottom:4px">لا توجد تشغيلات</div>' +
            '<div class="mut" style="font-size:11.5px">مفيش أي نسخة احتياطية اتعملت لسه. اضغط «نسخ الآن» لأول نسخة.</div></div>';
        } else {
          var seen = {}, keys = [];
      Object.keys(runs[0]).filter(function (k) { return k !== 'id'; }).forEach(function (k) {
        var canon = k.replace(/_([a-z])/g, function (m, c) { return c.toUpperCase(); });
        if (seen[canon]) return;
        seen[canon] = 1; keys.push(k);
      });
          if (!keys.length) keys = Object.keys(runs[0]).filter(function (k) { return k !== 'id'; }).slice(0, 6);
          box.innerHTML = '<div class="tw"><table style="min-width:100%"><thead><tr>' + keys.map(function (k) { return '<th>' + esc(BKLBL[k] || k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            runs.slice(0, 10).map(function (r) {
              return '<tr>' + keys.map(function (k) {
                var v = r[k];
                if (k === 'status') return '<td>' + bkStatus(v) + '</td>';
                if (/^(sizeBytes|size_bytes|file_size|fileSize)$/.test(k)) return '<td dir="ltr" style="text-align:right">' + esc(bkSize(v)) + '</td>';
                if (/At$|_at$/.test(k)) return '<td dir="ltr" style="text-align:right">' + esc(bkWhen(v)) + '</td>';
                if (/^(tables_count|tablesCount)$/.test(k)) return '<td dir="ltr" style="text-align:right">' + esc(Number(v || 0).toLocaleString('en-US')) + '</td>';
                if (k === 'trigger') return '<td>' + esc(v === 'manual' ? 'يدوي' : (v === 'scheduled' || v === 'auto' ? 'تلقائي' : v)) + '</td>';
                if (k === 'error') return '<td>' + (v ? '<span style="color:#a01b1b">' + esc(v) + '</span>' : '—') + '</td>';
                return '<td>' + esc(typeof v === 'object' ? '—' : v) + '</td>';
              }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>';
        }
      }
      var banner = scr.querySelector('#bkWarn');
      if (banner) {
        var warn = (sset && sset.lastError) ? String(sset.lastError) : '';
        var failStatus = /^(failed|error)$/i.test(String(lastStatus || ''));
        if (warn || failStatus) {
          banner.style.display = 'block';
          banner.innerHTML = '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">' +
            '<b>آخر نسخة فشلت' + (sset && sset.account ? ' على ' + esc(sset.account) : '') + '.</b><br>' +
            (warn ? esc(warn) : 'راجع إن حساب جوجل درايف متوصل وإن الصلاحيات سليمة.') + '</div>';
        } else if (sset && sset.account && sset.enabled === false) {
          banner.style.display = 'block';
          banner.innerHTML = '<div class="card" style="border-color:#e7d7b7;background:#fffdf5;color:#8a6a1b;padding:12px;font-size:12.5px">' +
            'النسخ التلقائي موقوف دلوقتي على ' + esc(sset.account) + '. شغّله من الإعدادات فوق.</div>';
        } else if (sset && !sset.account) {
          banner.style.display = 'block';
          banner.innerHTML = '<div class="card" style="border-color:#e7d7b7;background:#fffdf5;color:#8a6a1b;padding:12px;font-size:12.5px">' +
            'مفيش حساب جوجل درايف مختار، فالنسخ مش هيشتغل. اختر حساب واحفظ.</div>';
        } else {
          banner.style.display = 'none';
        }
      }
      var msg = scr.querySelector('#bkMsg');
      if (st.error) {
        if (msg) {
          msg.style.display = 'block';
          msg.style.background = '#fff6f6'; msg.style.border = '1px solid #e7b7b7'; msg.style.color = '#a01b1b';
          msg.textContent = 'دوال النسخ الاحتياطي لسه مش متاحة على قاعدة البيانات: ' + st.error;
        }
        scr.querySelectorAll('[data-bksave],[data-bknow]').forEach(function (b) { b.disabled = true; });
      }
    };
    scr.querySelectorAll('[data-bkload]').forEach(function (b) { b.addEventListener('click', load); });
    scr.querySelectorAll('[data-bknow]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var msg = scr.querySelector('#bkMsg');
        b.disabled = true;
        var r = await bkCall('request_backup_now');
        b.disabled = false;
        var dd = r.data || {};
        if (Array.isArray(dd)) dd = dd[0] || {};
        var pending = dd.alreadyPending === true || dd.alreadyPending === 'true';
        if (msg) {
          msg.style.display = 'block';
          msg.style.background = r.error ? '#fff6f6' : (pending ? '#fffdf5' : '#f2fbf5');
          msg.style.border = '1px solid ' + (r.error ? '#e7b7b7' : (pending ? '#e7d7b7' : '#bfe3c9'));
          msg.style.color = r.error ? '#a01b1b' : (pending ? '#8a6a1b' : '#1d6b34');
          msg.textContent = r.error ? ('تعذّر تسجيل طلب النسخ: ' + r.error)
            : (pending ? 'فيه نسخة بتتنفذ بالفعل — مش هيتعمل طلب تاني.' : 'اتسجل طلب نسخة جديدة. هتظهر في القايمة بعد ما تتنفّذ.');
        }
        if (!r.error) load();
      });
    });
    scr.querySelectorAll('[data-bksave]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var msg = scr.querySelector('#bkMsg');
        var acc = scr.querySelector('[data-bk="account"]').value;
        var hrs = Number(scr.querySelector('[data-bk="hours"]').value || 12);
        var en = scr.querySelector('[data-bk="enabled"]').value === 'true';
        if (!acc) {
          msg.style.display = 'block'; msg.style.background = '#fff6f6'; msg.style.border = '1px solid #e7b7b7'; msg.style.color = '#a01b1b';
          msg.textContent = 'اختر حساب جوجل درايف الأول قبل الحفظ.';
          return;
        }
        b.disabled = true;
        var r = await bkCall('update_backup_settings', { p_account_email: acc, p_interval_hours: hrs, p_enabled: en });
        b.disabled = false;
        msg.style.display = 'block';
        msg.style.background = r.error ? '#fff6f6' : '#f2fbf5';
        msg.style.border = '1px solid ' + (r.error ? '#e7b7b7' : '#bfe3c9');
        msg.style.color = r.error ? '#a01b1b' : '#1d6b34';
        msg.textContent = r.error ? ('تعذّر الحفظ: ' + r.error) : 'تم حفظ إعدادات النسخ الاحتياطي.';
        if (!r.error) load();
      });
    });
    load();
  }

  /* ===== معاينة طباعة (قسيمة الراتب / كشف التحويل / تقرير الحضور) ===== */
  function printPreview(title, html) {
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" style="max-width:900px">' +
      '<header><h4>' + esc(title) + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb" style="padding:0"><iframe id="m219printFrame" style="width:100%;height:62vh;border:0;background:#fff"></iframe></div>' +
      '<div class="mf">' + btn('طباعة', 'printer', 'p', 'data-pprint') + btn('إغلاق', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    var fr = over.querySelector('#m219printFrame');
    fr.srcdoc = '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>body{font-family:system-ui,Segoe UI,Tahoma,sans-serif;padding:16px;color:#111;font-size:13px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px;text-align:right}h1,h2,h3{font-size:15px;margin:8px 0}</style></head><body>' + html + '</body></html>';
    over.addEventListener('click', function (e) {
      if (e.target === over || e.target.closest('[data-x]')) return over.remove();
      if (e.target.closest('[data-pprint]')) {
        try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (err) { toast('تعذّر فتح الطباعة: ' + ((err && err.message) || err)); }
      }
    });
    return over;
  }
  window.__m219print = printPreview;

  /* ===== قيد جديد ===== */
  var ACC = null, PARTY = { customer: null, supplier: null };

  async function loadAccounts() {
    if (ACC) return { rows: ACC, err: null };
    var cands = ['rpc_accounts_list', 'accounts_list'], last = null;
    for (var i = 0; i < cands.length; i++) {
      var r = await window.__sb.rpc(cands[i], { p_page: 1, p_size: 500 });
      if (!r.error) {
        var rows = (r.data && (r.data.rows || r.data.accounts)) || [];
        ACC = rows.filter(function (a) { return a.is_active !== false && a.isActive !== false && !(a.is_group || a.isGroup); });
        return { rows: ACC, err: null };
      }
      last = r.error.message;
      if (!/Could not find the function/.test(last)) return { rows: [], err: last };
    }
    return { rows: [], err: last };
  }

  function accLabel(a) {
    var code = a.code || '';
    var nm = a.name || '';
    var lvl = (a.level || 0) >= 3 ? '' : '';
    return (code ? code + ' — ' : '') + nm + lvl;
  }

  async function partyList(kind) {
    if (PARTY[kind]) return PARTY[kind];
    var src = kind === 'customer' ? 'customers' : 'suppliers';
    PARTY[kind] = await optionsFor(src);
    return PARTY[kind];
  }

  async function openManualJournal() {
    var res = await loadAccounts();
    var today = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var todayStr = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
    var opts = res.rows.map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(accLabel(a)) + '</option>'; }).join('');
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="قيد جديد" style="max-width:900px">' +
      '<header><h4>قيد جديد</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb">' +
      (res.err ? '<div style="padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px;margin-bottom:12px">تعذّر تحميل دليل الحسابات: ' + esc(res.err) + '</div>' : '') +
      '<div class="cols" style="--n:3">' +
      field('تاريخ القيد', '<input class="ctl" type="date" data-mj="date" value="' + todayStr + '">', 1) +
      field('المرجع', '<input class="ctl" data-mj="reference" placeholder="مثال: JV-12">', 1) +
      field('الوصف', '<input class="ctl" data-mj="description" placeholder="وصف القيد">', 1) +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin:14px 0 8px"><b style="font-size:12.5px">السطور</b>' +
      '<input class="ctl" data-mj="filter" placeholder="بحث بالكود أو الاسم..." style="max-width:220px;height:28px">' +
      btn('سطر جديد', 'plus', 'g', 'data-mjadd') + '</div>' +
      '<div class="tw"><table style="min-width:100%"><thead><tr><th style="min-width:220px">الحساب</th><th>مدين</th><th>دائن</th><th>الوصف</th><th>نوع الطرف</th><th>الطرف</th><th style="width:34px"></th></tr></thead>' +
      '<tbody id="mjLines"></tbody></table></div>' +
      '<div style="display:flex;gap:16px;justify-content:flex-end;margin-top:10px;font-size:12.5px">' +
      '<span>مدين: <b id="mjD" dir="ltr">0.00</b></span><span>دائن: <b id="mjC" dir="ltr">0.00</b></span>' +
      '<span id="mjBal">—</span></div>' +
      '<div id="mjErr" style="display:none;margin-top:10px;padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px"></div>' +
      '</div>' +
      '<div class="mf">' + btn('حفظ القيد', 'save', 'p', 'data-mjok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    var linesBox = over.querySelector('#mjLines');
    var errBox = over.querySelector('#mjErr');

    function rowHtml() {
      return '<tr>' +
        '<td><select class="ctl" data-ml="account_id"><option value="">اختر حساب...</option>' + opts + '</select></td>' +
        '<td><input class="ctl" type="number" step="0.01" data-ml="debit" style="width:100px"></td>' +
        '<td><input class="ctl" type="number" step="0.01" data-ml="credit" style="width:100px"></td>' +
        '<td><input class="ctl" data-ml="description"></td>' +
        '<td><select class="ctl" data-ml="party_type"><option value="">بدون</option><option value="customer">عميل</option><option value="supplier">مورد</option></select></td>' +
        '<td><select class="ctl" data-ml="party_id"><option value="">—</option></select></td>' +
        '<td><button class="b sq" data-mldel aria-label="حذف السطر">' + icon('trash-2', 12) + '</button></td>' +
        '</tr>';
    }

    function addLine() { linesBox.insertAdjacentHTML('beforeend', rowHtml()); recalc(); }
    function recalc() {
      var d = 0, c = 0;
      linesBox.querySelectorAll('tr').forEach(function (tr) {
        d += Number((tr.querySelector('[data-ml="debit"]') || {}).value || 0);
        c += Number((tr.querySelector('[data-ml="credit"]') || {}).value || 0);
      });
      over.querySelector('#mjD').textContent = d.toFixed(2);
      over.querySelector('#mjC').textContent = c.toFixed(2);
      var bal = over.querySelector('#mjBal');
      var ok = Math.abs(d - c) < 0.005 && d > 0;
      bal.innerHTML = '<span class="tag2 ' + (ok ? 'green' : 'orange') + '">' + (ok ? 'متوازن' : 'غير متوازن') + '</span>';
    }

    linesBox.addEventListener('input', recalc);
    linesBox.addEventListener('change', async function (e) {
      var sel = e.target;
      if (sel.getAttribute('data-ml') === 'party_type') {
        var tr = sel.closest('tr');
        var box = tr.querySelector('[data-ml="party_id"]');
        var v = sel.value;
        box.innerHTML = '<option value="">—</option>';
        if (v) {
          var list = await partyList(v);
          box.innerHTML += list.map(function (o) { return '<option value="' + esc(o.v) + '">' + esc(o.t) + '</option>'; }).join('');
        }
      }
      recalc();
    });
    over.addEventListener('click', function (e) {
      if (e.target === over || e.target.closest('[data-x]')) return over.remove();
      if (e.target.closest('[data-mjadd]')) return addLine();
      if (e.target.closest('[data-mldel]')) {
        var tr = e.target.closest('tr');
        if (linesBox.querySelectorAll('tr').length > 1) tr.remove();
        return recalc();
      }
      var ok = e.target.closest('[data-mjok]');
      if (!ok) return;
      var date = over.querySelector('[data-mj="date"]').value;
      var reference = over.querySelector('[data-mj="reference"]').value.trim();
      var description = over.querySelector('[data-mj="description"]').value.trim();
      var lines = [];
      linesBox.querySelectorAll('tr').forEach(function (tr) {
        var acc = tr.querySelector('[data-ml="account_id"]').value;
        var db = Number(tr.querySelector('[data-ml="debit"]').value || 0);
        var cr = Number(tr.querySelector('[data-ml="credit"]').value || 0);
        var desc = tr.querySelector('[data-ml="description"]').value.trim();
        var pt = tr.querySelector('[data-ml="party_type"]').value;
        var pid = tr.querySelector('[data-ml="party_id"]').value;
        if (!acc) return;
        var ln = { account_id: acc, debit: db, credit: cr };
        if (desc) ln.description = desc;
        if (pt && pid) { ln.party_type = pt; ln.party_id = pid; }
        lines.push(ln);
      });
      var bad = [];
      if (!date) bad.push('تاريخ القيد');
      if (!reference) bad.push('المرجع');
      if (!description) bad.push('الوصف');
      if (lines.length < 2) bad.push('سطرين على الأقل');
      var dsum = 0, csum = 0;
      lines.forEach(function (l) {
        dsum += Number(l.debit || 0); csum += Number(l.credit || 0);
        if (!l.debit && !l.credit) bad.push('كل سطر لازم يكون فيه مدين أو دائن');
        if (l.debit && l.credit) bad.push('السطر مينفعش يكون مدين ودائن مع بعض');
      });
      if (Math.abs(dsum - csum) > 0.005) bad.push('القيد غير متوازن');
      if (bad.length) {
        errBox.style.display = 'block';
        errBox.textContent = bad.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' — ');
        return;
      }
      ok.disabled = true;
      window.__sb.rpc('rpc_post_manual_journal', { p_date: date, p_reference: reference, p_description: description, p_lines: lines }).then(function (r) {
        ok.disabled = false;
        if (r.error) { errBox.style.display = 'block'; errBox.textContent = r.error.message; return; }
        over.remove();
        toast('تم ترحيل القيد');
        load('journals');
      });
    });
    addLine(); addLine();
  }

  /* ===== ملف الموظف ===== */
  function renderEmployee(key, d, id) {
    var scr = document.getElementById('screen');
    if (!scr) return;
    var pct = Number(d.profileComplete || 0);
    var chip = pct >= 90 ? 'green' : (pct >= 60 ? 'orange' : 'red');
    var kv = function (label, v) {
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed #eee;font-size:12.5px">' +
        '<span class="mut">' + esc(label) + '</span><b style="font-weight:600">' + (v === null || v === undefined || v === '' ? '—' : esc(v)) + '</b></div>';
    };
    var card = function (title, iconName, rows) {
      return '<div class="card sec" style="flex:1;min-width:280px"><h4>' + icon(iconName, 14) + ' ' + esc(title) + '</h4>' + rows + '</div>';
    };
    scr.innerHTML = '<div class="phead"><div class="ptitle"><button class="b sq g" data-m219back aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
      '<div><h2>' + esc(d.name || 'ملف الموظف') + '</h2><small class="mut">' + esc(d.jobTitle || '') + (d.departmentName ? ' — ' + esc(d.departmentName) : '') + '</small></div></div>' +
      '<div class="acts">' + btn('تعديل الملف', 'pencil', 'p', 'data-m219empedit') + btn('رجوع', 'arrow-right', 'g', 'data-m219back') + '</div></div>' +
      '<div class="stats">' +
      '<div class="card stat"><span class="chip ' + chip + '">' + icon('check', 13) + '</span><b>' + pct + '%</b><span class="l">نسبة اكتمال الملف</span></div>' +
      '<div class="card stat"><span class="chip violet">' + icon('banknote', 13) + '</span><b>' + money(d.baseSalary) + '</b><span class="l">الراتب الأساسي</span></div>' +
      '<div class="card stat"><span class="chip blue">' + icon('briefcase', 13) + '</span><b style="font-size:13px">' + esc(d.gradeName || '—') + '</b><span class="l">الدرجة</span></div>' +
      '<div class="card stat"><span class="chip ' + (String(d.status) === 'نشط' ? 'green' : 'orange') + '">' + icon('user', 13) + '</span><b style="font-size:13px">' + esc(d.status || '—') + '</b><span class="l">الحالة</span></div>' +
      '</div>' +
      (pct < 100 ? '<div class="card" style="border-color:#e7d7b7;background:#fffdf5;color:#8a6a1b;padding:12px;font-size:12.5px;margin-bottom:12px">الملف ناقص ' + (100 - pct) + '%. كمّل البيانات الشخصية والتأمينات والبنك والطوارئ من «تعديل الملف».</div>' : '') +
      '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
      card('بيانات وظيفية', 'briefcase',
        kv('المسمى', d.jobTitle) + kv('القسم', d.departmentName) + kv('الدرجة', d.gradeName) +
        kv('تاريخ التعيين', d.hiredAt) + kv('الهاتف', d.phone) + kv('نوع الإجازة', d.leaveTypeName)) +
      card('بيانات شخصية', 'user',
        kv('الرقم القومي', d.nationalId) + kv('تاريخ الميلاد', d.birthDate) + kv('البريد', d.email) +
        kv('الحالة الاجتماعية', d.maritalStatus) + kv('المؤهل', d.qualification) + kv('العنوان', d.address)) +
      card('تأمينات', 'shield-check',
        kv('رقم التأمينات', d.insuranceNo) + kv('بداية التأمين', d.insuranceStart)) +
      card('بيانات بنكية', 'landmark',
        kv('البنك', d.bankName) + kv('الفرع', d.bankBranch) + kv('رقم الحساب', d.bankAccount)) +
      card('طوارئ', 'circle-alert',
        kv('الاسم', d.emergencyName) + kv('الهاتف', d.emergencyPhone) + kv('صلة القرابة', d.emergencyRelation)) +
      '</div>';
    scr.querySelectorAll('[data-m219back]').forEach(function (b) {
      b.addEventListener('click', function () { show(key); });
    });
    var ed = scr.querySelector('[data-m219empedit]');
    if (ed) ed.addEventListener('click', function () { openForm(key, d); });
  }

  /* ===== الحضور: الملخص والتقرير ===== */
  function attIso(d) {
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  var ATT_SUM_COLS = [['employeeName', 'الموظف'], ['departmentName', 'القسم'], ['presentDays', 'أيام حضور', 'int'],
  ['absentDays', 'أيام غياب', 'int'], ['leaveDays', 'أيام إجازة', 'int'], ['holidayDays', 'أيام عطلات', 'int'],
  ['lateMinutes', 'تأخير (دقيقة)', 'int'], ['overtimeMinutes', 'إضافي (دقيقة)', 'int'],
  ['workedHours', 'ساعات العمل'], ['recordedDays', 'أيام مسجلة', 'int']];

  var ATT_DAY_COLS = [['date', 'التاريخ'], ['status', 'الحالة', 'tag'],
  ['checkIn', 'الحضور'], ['checkOut', 'الانصراف'], ['workedMinutes', 'دقائق العمل', 'int'],
  ['lateMinutes', 'تأخير (دقيقة)', 'int'], ['overtimeMinutes', 'إضافي (دقيقة)', 'int'], ['isHoliday', 'عطلة', 'bool']];

  function attTable(rows, cols) {
    if (!rows || !rows.length) {
      return '<div class="card" style="text-align:center;padding:34px 16px">' +
        '<div style="font-size:13.5px;font-weight:600;margin-bottom:4px">لا توجد بيانات</div>' +
        '<div class="mut" style="font-size:11.5px">مفيش سجلات في الفترة دي.</div></div>';
    }
    return '<div class="tw"><table style="min-width:100%"><thead><tr>' +
      cols.map(function (c) { return '<th>' + esc(c[1]) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' + cols.map(function (c) {
          var v = r[c[0]], type = c[2];
          var inner = type === 'tag' ? '<span class="tag2 ' + (TAGS[v] || 'blue') + '">' + esc(v || '—') + '</span>' : fmtCell(v, type);
          return '<td' + ((type === 'int' || type === 'money') ? ' dir="ltr" style="text-align:right"' : '') + '>' + inner + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function attScreen(title) {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    var scr = document.getElementById('screen');
    window.__m219cur = 'attendance';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>' + esc(title) + '</h2></div>' +
      '<div class="acts">' + btn('رجوع', 'arrow-right', 'g', 'data-attback') +
      btn('تقرير للطباعة', 'printer', 'g', 'data-attprint') + '</div></div>' +
      '<div class="bar2"><div style="display:flex;gap:8px;align-items:center;font-size:11.5px;flex-wrap:wrap">' +
      '<span class="mut">من</span><input class="ctl" type="date" id="attFrom" value="' + attIso(new Date(y, m, 1)) + '" style="height:30px">' +
      '<span class="mut">إلى</span><input class="ctl" type="date" id="attTo" value="' + attIso(new Date(y, m + 1, 0)) + '" style="height:30px">' +
      '<span class="mut">القسم</span><select class="ctl" id="attDep" style="height:30px;min-width:170px"><option value="">كل الأقسام</option></select>' +
      btn('عرض', 'search', 'p', 'data-attgo') + '</div></div>' +
      '<div id="attStats"></div><div id="attBody"></div>';
    scr.querySelector('[data-attback]').addEventListener('click', function () { show('attendance'); });
    return scr;
  }

  function attArgs(scr) {
    var f = scr.querySelector('#attFrom'), t = scr.querySelector('#attTo'), d = scr.querySelector('#attDep');
    var a = { p_from: (f && f.value) || null, p_to: (t && t.value) || null };
    if (d && d.value) a.p_department_id = d.value;
    return a;
  }

  async function attFillDeps(scr) {
    var deps = await optionsFor('departments');
    var sel = scr.querySelector('#attDep');
    if (!sel) return;
    deps.forEach(function (o) { var op = document.createElement('option'); op.value = o.v; op.textContent = o.t; sel.append(op); });
  }

  function attErrBox(msg) {
    return '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">' + esc(msg) + '</div>';
  }

  function attPrint(scr) {
    var a = attArgs(scr);
    if (!a.p_from || !a.p_to) { toast('اختر الفترة الأول'); return; }
    window.__sb.rpc('fn_attendance_report_html', a).then(function (r) {
      if (r.error) { toast(r.error.message); return; }
      var html = typeof r.data === 'string' ? r.data : ((r.data && (r.data.html || r.data.content)) || '');
      if (!html) { toast('التقرير رجع فاضي'); return; }
      printPreview('تقرير الحضور', html);
    });
  }

  async function showAttendanceSummary() {
    var scr = attScreen('ملخص الحضور');
    scr.querySelector('[data-attprint]').addEventListener('click', function () { attPrint(scr); });
    attFillDeps(scr);
    async function run() {
      var body = scr.querySelector('#attBody'), stats = scr.querySelector('#attStats');
      body.innerHTML = '<div class="card mut" style="padding:14px;font-size:12px">جاري التحميل…</div>';
      var r = await window.__sb.rpc('rpc_attendance_summary', attArgs(scr));
      if (r.error) { stats.innerHTML = ''; body.innerHTML = attErrBox('تعذّر تحميل الملخص: ' + r.error.message); return; }
      var rows = (r.data && r.data.rows) || [];
      var tp = 0, ta = 0, tl = 0, tlate = 0;
      rows.forEach(function (x) {
        tp += Number(x.presentDays || 0); ta += Number(x.absentDays || 0);
        tl += Number(x.leaveDays || 0); tlate += Number(x.lateMinutes || 0);
      });
      stats.innerHTML = '<div class="stats">' + [[tp, 'أيام حضور'], [ta, 'أيام غياب'], [tl, 'أيام إجازة'], [tlate, 'إجمالي التأخير (دقيقة)']].map(function (c) {
        return '<div class="card stat"><span class="chip violet">' + icon('clock', 13) + '</span><b>' + Number(c[0]).toLocaleString('en-US') + '</b><span class="l">' + esc(c[1]) + '</span></div>';
      }).join('') + '</div>';
      body.innerHTML = attTable(rows, ATT_SUM_COLS) +
        '<div class="mut" style="font-size:11.5px;margin-top:8px">الموظفون في الملخص: ' + rows.length + '</div>';
    }
    scr.querySelector('[data-attgo]').addEventListener('click', run);
    run();
  }

  async function showAttendanceReport() {
    var scr = attScreen('تقرير الحضور');
    scr.querySelector('[data-attprint]').addEventListener('click', function () { attPrint(scr); });
    attFillDeps(scr);
    async function run() {
      var body = scr.querySelector('#attBody');
      body.innerHTML = '<div class="card mut" style="padding:14px;font-size:12px">جاري التحميل…</div>';
      var r = await window.__sb.rpc('rpc_attendance_report', attArgs(scr));
      if (r.error) { body.innerHTML = attErrBox('تعذّر تحميل التقرير: ' + r.error.message); return; }
      var rows = (r.data && r.data.rows) || [];
      if (!rows.length) { body.innerHTML = attTable([], ATT_DAY_COLS); return; }
      var withDays = rows.filter(function (x) { return x && x.days && x.days.length !== undefined; });
      if (withDays.length) {
        body.innerHTML = withDays.map(function (e) {
          return '<div class="card" style="padding:0 0 6px;margin-top:10px">' +
            '<div style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<div style="font-size:12.5px;font-weight:600">' + esc(e.employeeName || '—') +
            '<span class="mut" style="font-weight:400"> ' + esc(e.jobTitle || '') + (e.departmentName ? ' — ' + esc(e.departmentName) : '') + '</span></div>' +
            '<div class="mut" style="font-size:11.5px">حضور ' + Number(e.presentDays || 0) + ' · غياب ' + Number(e.absentDays || 0) +
            ' · إجازة ' + Number(e.leaveDays || 0) + ' · تأخير ' + Number(e.lateMinutes || 0) + ' د</div></div>' +
            attTable(e.days, ATT_DAY_COLS) + '</div>';
        }).join('');
        return;
      }
      var empRows = rows.filter(function (x) { return x && x.employeeName; });
      body.innerHTML = '<div class="card" style="padding:0 0 6px;margin-top:10px"><div style="padding:10px 12px;font-size:12px;font-weight:600">ملخص الموظفين</div>' + attTable(empRows, ATT_SUM_COLS) + '</div>';
    }
    scr.querySelector('[data-attgo]').addEventListener('click', run);
    run();
  }

  LABEL2KEY['الحضور'] = 'attendance';
  LABEL2KEY['الحضور والانصراف'] = 'attendance';
  LABEL2KEY['سجلات الحضور'] = 'attendance';
  LABEL2KEY['الإجازات والحضور'] = 'attendance';
  LABEL2KEY['طلبات الإجازة'] = 'hr-leaves';
  LABEL2KEY['أرصدة الإجازات'] = 'leave-balance';
  LABEL2KEY['أنواع الإجازات'] = 'leave-types';
  LABEL2KEY['كشف البنك والقسائم'] = 'payroll-sheet';
  LABEL2KEY['كشف البنك'] = 'payroll-sheet';
  LABEL2KEY['جداول العمل'] = 'work-schedules';
  LABEL2KEY['العطلات الرسمية'] = 'hr-holidays';
  LABEL2KEY['السلف والأقساط'] = 'advances';
  LABEL2KEY['السلف'] = 'advances';
  LABEL2KEY['الخصومات والجزاءات'] = 'hr-deductions';
  LABEL2KEY['التنقلات'] = 'hr-transfers';
  LABEL2KEY['الترقيات'] = 'hr-promotions';
  LABEL2KEY['التقييمات'] = 'hr-appraisals';
  LABEL2KEY['الدورات التدريبية'] = 'hr-courses';
  LABEL2KEY['تسجيل الدورات'] = 'hr-enrollments';
  LABEL2KEY['المتقدمون'] = 'hr-applicants';
  LABEL2KEY['عروض العمل'] = 'hr-offers';
  LABEL2KEY['التعيين'] = 'hr-offers';
  LABEL2KEY['إنهاء الخدمة'] = 'hr-eos';
  LABEL2KEY['مراكز التكلفة'] = 'cost-centers';
  LABEL2KEY['الأصناف'] = 'items';
  LABEL2KEY['الجرد'] = 'stocktakes';
  LABEL2KEY['الإعدادات'] = 'settings';

  /* ===== أرصدة الإجازات: عرض + تسوية + إقفال سنة ===== */
  var LB_COLS = [['employeeName', 'الموظف'], ['departmentName', 'القسم'], ['leaveTypeName', 'نوع الإجازة'],
  ['entitlement', 'الاستحقاق'], ['carriedIn', 'مرحّل'], ['adjusted', 'تسويات'], ['approvedDays', 'معتمد', 'int'],
  ['pendingDays', 'معلّق', 'int'], ['used', 'مستخدم'], ['remaining', 'المتبقي'], ['maxCarryDays', 'أقصى ترحيل'], ['yearClosed', 'السنة مقفولة', 'bool']];

  function lbModal(title, inner, onSave, okLabel) {
    var over = document.createElement('div');
    over.className = 'over';
    over.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<header><h4>' + esc(title) + '</h4><button data-x aria-label="إغلاق">' + icon('x') + '</button></header>' +
      '<div class="mb"><div class="cols" style="--n:2">' + inner + '</div>' +
      '<div id="m219err" style="display:none;margin-top:10px;padding:10px;border-radius:8px;background:#fff6f6;border:1px solid #e7b7b7;color:#a01b1b;font-size:12px"></div></div>' +
      '<div class="mf">' + btn(okLabel || 'حفظ', 'save', 'p', 'data-ok') + btn('إلغاء', '', '', 'data-x') + '</div></div>';
    document.body.append(over);
    over.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === over || e.target.closest('[data-x]')) return over.remove();
      var ok = e.target.closest('[data-ok]');
      if (!ok) return;
      var box = over.querySelector('#m219err');
      var g = function (f) { var el = over.querySelector('[data-f="' + f + '"]'); return el ? el.value.trim() : ''; };
      var r = onSave(g, box, ok);
      if (r && r.then) r.then(function (msg) { if (msg) { box.style.display = 'block'; box.textContent = msg; } else { over.remove(); } });
    });
    return over;
  }

  async function leaveAdjustModal(refresh) {
    var emps = await optionsFor('employees');
    lbModal('تسوية رصيد إجازة',
      field('الموظف', '<select class="ctl" data-f="emp"><option value="">اختر...</option>' +
        emps.map(function (o) { return '<option value="' + esc(o.v) + '">' + esc(o.t) + '</option>'; }).join('') + '</select>', true) +
      field('السنة', '<input class="ctl" type="number" data-f="year" value="' + new Date().getFullYear() + '">', true) +
      field('الأيام (بالسالب للخصم)', '<input class="ctl" type="number" step="0.5" data-f="adj">', true) +
      field('السبب', '<input class="ctl" data-f="reason">'),
      function (g, box, ok) {
        if (!g('emp') || !g('year') || !g('adj')) return 'الموظف والسنة والأيام مطلوبة';
        ok.disabled = true;
        return window.__sb.rpc('rpc_hr_leave_balance_adjust', { p_employee_id: g('emp'), p_year: Number(g('year')), p_adjusted: Number(g('adj')), p_reason: g('reason') || null }).then(function (r) {
          ok.disabled = false;
          if (r.error) return r.error.message;
          toast('تم تسجيل التسوية');
          if (refresh) refresh();
          return '';
        });
      });
  }

  function leaveYearCloseModal(refresh) {
    lbModal('إقفال سنة الإجازات',
      field('السنة', '<input class="ctl" type="number" data-f="year" value="' + (new Date().getFullYear() - 1) + '">', true) +
      field('الترحيل الافتراضي (أيام)', '<input class="ctl" type="number" step="0.5" data-f="carry" value="0">'),
      function (g, box, ok) {
        if (!g('year')) return 'السنة مطلوبة';
        ok.disabled = true;
        return window.__sb.rpc('rpc_hr_leave_year_close', { p_year: Number(g('year')), p_carry_default: Number(g('carry') || 0) }).then(function (r) {
          ok.disabled = false;
          if (r.error) return r.error.message;
          toast('تم إقفال السنة');
          if (refresh) refresh();
          return '';
        });
      }, 'إقفال');
  }

  async function showLeaveBalance() {
    var scr = document.getElementById('screen');
    window.__m219cur = 'leave-balance';
    var yr = new Date().getFullYear();
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>أرصدة الإجازات</h2></div>' +
      '<div class="acts">' + btn('تسوية رصيد', 'plus', 'g', 'data-lbadjust') + btn('إقفال السنة', 'check', 'g', 'data-lbclose') +
      btn('طلبات الإجازة', 'calendar', 'g', 'data-lbleaves') + btn('رجوع', 'arrow-right', 'g', 'data-lbback') + '</div></div>' +
      '<div class="bar2"><div style="display:flex;gap:8px;align-items:center;font-size:11.5px;flex-wrap:wrap">' +
      '<span class="mut">السنة</span><input class="ctl" type="number" id="lbYear" value="' + yr + '" style="height:30px;width:100px">' +
      '<span class="mut">القسم</span><select class="ctl" id="lbDep" style="height:30px;min-width:170px"><option value="">كل الأقسام</option></select>' +
      btn('عرض', 'search', 'p', 'data-lbgo') + '</div></div><div id="lbBody"></div>';
    var body = scr.querySelector('#lbBody');
    function args() {
      var y = scr.querySelector('#lbYear').value, d = scr.querySelector('#lbDep').value;
      var a = {};
      if (y) a.p_year = Number(y);
      if (d) a.p_department_id = d;
      return a;
    }
    async function run() {
      body.innerHTML = '<div class="card mut" style="padding:14px;font-size:12px">جاري التحميل…</div>';
      var r = await window.__sb.rpc('rpc_hr_leave_balances_list', args());
      if (r.error) { body.innerHTML = attErrBox('تعذّر تحميل الأرصدة: ' + r.error.message); return; }
      var rows = (r.data && r.data.rows) || [];
      body.innerHTML = attTable(rows, LB_COLS) +
        '<div class="mut" style="font-size:11.5px;margin-top:8px">عدد الأسطر: ' + rows.length + (r.data && r.data.year ? ' — سنة ' + r.data.year : '') + '</div>';
    }
    scr.querySelector('[data-lbback]').addEventListener('click', function () { show('attendance'); });
    scr.querySelector('[data-lbleaves]').addEventListener('click', function () { show('hr-leaves'); });
    scr.querySelector('[data-lbgo]').addEventListener('click', run);
    scr.querySelector('[data-lbadjust]').addEventListener('click', function () { leaveAdjustModal(run); });
    scr.querySelector('[data-lbclose]').addEventListener('click', function () { leaveYearCloseModal(run); });
    var deps = await optionsFor('departments');
    var sel = scr.querySelector('#lbDep');
    deps.forEach(function (o) { var op = document.createElement('option'); op.value = o.v; op.textContent = o.t; sel.append(op); });
    run();
  }

  /* ===== المرتبات: كشف البنك والقسائم + تعيين هيكل ===== */
  function monthLabelNow() {
    var d = new Date(), m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m;
  }

  function sheetModal(title, html) { return printPreview(title, html); }

  async function showPayrollSheet() {
    var scr = document.getElementById('screen');
    window.__m219cur = 'payroll-sheet';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>كشف البنك والقسائم</h2></div>' +
      '<div class="acts">' + btn('كشف البنك للطباعة', 'printer', 'g', 'data-psbank') +
      btn('مسيرات الرواتب', 'calculator', 'g', 'data-psentries') + btn('رجوع', 'arrow-right', 'g', 'data-psback') + '</div></div>' +
      '<div class="bar2"><div style="display:flex;gap:8px;align-items:center;font-size:11.5px;flex-wrap:wrap">' +
      '<span class="mut">الشهر</span><input class="ctl" id="psMonth" value="' + monthLabelNow() + '" style="height:30px;width:130px" placeholder="2026-12">' +
      btn('عرض', 'search', 'p', 'data-psgo') + '</div></div>' +
      '<div id="psStats"></div><div id="psBody"></div>';
    var body = scr.querySelector('#psBody'), stats = scr.querySelector('#psStats');
    function month() { var el = scr.querySelector('#psMonth'); return el ? el.value.trim() : ''; }

    function printHtml(rpcName, args, title) {
      window.__sb.rpc(rpcName, args).then(function (r) {
        if (r.error) { toast(r.error.message); return; }
        var html = typeof r.data === 'string' ? r.data : ((r.data && (r.data.html || r.data.content)) || '');
        if (!html) { toast('الطباعة رجعت فاضية'); return; }
        sheetModal(title, html);
      });
    }

    async function run() {
      var m = month();
      if (!m) { toast('اكتب الشهر الأول'); return; }
      body.innerHTML = '<div class="card mut" style="padding:14px;font-size:12px">جاري التحميل…</div>';
      var r = await window.__sb.rpc('rpc_payroll_bank_sheet', { p_month_label: m });
      if (r.error) { stats.innerHTML = ''; body.innerHTML = attErrBox('تعذّر تحميل الكشف: ' + r.error.message); return; }
      var d = r.data || {}, rows = d.rows || [];
      var miss = Number(d.missingBank || 0);
      stats.innerHTML = '<div class="stats">' +
        '<div class="card stat"><span class="chip violet">' + icon('calculator', 13) + '</span><b>' + money(d.totalNet || 0) + '</b><span class="l">صافي الكشف</span></div>' +
        '<div class="card stat"><span class="chip violet">' + icon('inbox', 13) + '</span><b>' + Number(d.count || rows.length).toLocaleString('en-US') + '</b><span class="l">عدد القسائم</span></div>' +
        '<div class="card stat"><span class="chip violet">' + icon('user-cog', 13) + '</span><b>' + miss.toLocaleString('en-US') + '</b><span class="l">بدون بيانات بنك</span></div>' +
        '</div>';
      if (!rows.length) {
        body.innerHTML = '<div class="card" style="text-align:center;padding:44px 16px">' +
          '<div style="font-size:13.5px;font-weight:600;margin-bottom:4px">لا توجد قسائم في الشهر ده</div>' +
          '<div class="mut" style="font-size:11.5px">لسه مفيش مسير متحضّر للشهر ' + esc(m) + '.</div></div>';
        return;
      }
      var head = ['الموظف', 'المسمى', 'البنك', 'الفرع', 'رقم الحساب', 'الصافي', 'الحالة', ''];
      body.innerHTML = (miss ? '<div class="card" style="border-color:#e7c07b;background:#fffaf0;color:#7a5200;padding:10px 12px;font-size:12px;margin-bottom:10px">' +
        esc(String(miss)) + ' قسيمة بدون بيانات بنك — كشف التحويل هيطلع ناقصهم.</div>' : '') +
        '<div class="tw"><table style="min-width:100%"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (x) {
          return '<tr><td class="k">' + esc(x.name || '—') + '</td><td>' + esc(x.jobTitle || '—') + '</td><td>' + esc(x.bankName || '—') + '</td>' +
            '<td>' + esc(x.bankBranch || '—') + '</td><td dir="ltr" style="text-align:right">' + esc(x.bankAccount || '—') + '</td>' +
            '<td dir="ltr" style="text-align:right">' + money(x.net || 0) + '</td><td><span class="tag2 ' + (TAGS[x.status] || 'blue') + '">' + esc(x.status || '—') + '</span></td>' +
            '<td class="ck"><button class="b sq" data-pslip="' + esc(x.salaryId) + '" aria-label="قسيمة" title="قسيمة الراتب">' + icon('file-text', 12) + '</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      body.querySelectorAll('[data-pslip]').forEach(function (b) {
        b.addEventListener('click', function () {
          printHtml('fn_payslip_html', { p_salary_id: b.getAttribute('data-pslip') }, 'قسيمة راتب');
        });
      });
    }

    scr.querySelector('[data-psback]').addEventListener('click', function () { show('payroll-entries'); });
    scr.querySelector('[data-psentries]').addEventListener('click', function () { show('payroll-entries'); });
    scr.querySelector('[data-psgo]').addEventListener('click', run);
    scr.querySelector('[data-psbank]').addEventListener('click', function () {
      var m = month();
      if (!m) { toast('اكتب الشهر الأول'); return; }
      printHtml('fn_bank_sheet_html', { p_month_label: m }, 'كشف البنك — ' + m);
    });
    run();
  }

  /* ===== جلسة الجرد: تاريخ الجرد + العدّ + الترحيل ===== */
  function stToday() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dd;
  }
  function stIsPosted(row) {
    var t = String((row && (row.status || row.state || '')) || '');
    if (/مرحّل|مرحل|posted|closed|مقفل/i.test(t)) return true;
    return !!(row && (row.postedAt || row.posted_at));
  }
  async function stCheckDate(val) {
    if (!val) return 'اختار تاريخ الجرد الأول.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return 'تاريخ الجرد مش صحيح.';
    if (val > stToday()) return 'التاريخ ما ينفعش يكون في المستقبل — اختار النهاردة أو أي تاريخ قبله.';
    var label = val.slice(0, 7);
    var r = await window.__sb.rpc('rpc_period_summary', { p_period_label: label });
    if (r.error) return 'مش قادر أتأكد إن الشهر مفتوح: ' + r.error.message;
    var d = (r.data && r.data.rows && r.data.rows[0]) || r.data || {};
    if (d && d.closed) return 'شهر ' + label + ' مقفول في الدفاتر — لازم يفتح قبل الترحيل.';
    return null;
  }
  async function stLoadItems(key, id, posted) {
    var host = document.getElementById('stItems');
    if (!host) return;
    host.innerHTML = '<div class="card" style="padding:18px;text-align:center;font-size:12px">جاري تحميل الأصناف…</div>';
    var r = await window.__sb.rpc('rpc_stocktake_get', { p_session_id: id });
    if (r.error) {
      host.innerHTML = '<div class="card" style="border-color:#e7b7b7;background:#fff6f6;color:#a01b1b;padding:12px;font-size:12.5px">تعذّر تحميل أصناف الجلسة: ' + esc(r.error.message) + '</div>';
      return;
    }
    var items = (r.data && (r.data.items || r.data.rows)) || [];
    if (!items.length) {
      host.innerHTML = '<div class="card" style="text-align:center;padding:36px 16px">' +
        '<div style="font-size:13px;font-weight:600;margin-bottom:4px">الجلسة لسه فاضية</div>' +
        '<div class="mut" style="font-size:11.5px">مفيش أصناف محمّلة في الجلسة دي.</div></div>';
      return;
    }
    host.innerHTML = '<div class="tw"><table style="min-width:100%"><thead><tr><th>الكود</th><th>رصيد النظام</th><th>المعدود</th><th>الفرق</th><th>فرق القيمة</th>' +
      (posted ? '' : '<th>العدّ</th>') + '</tr></thead><tbody>' +
      items.map(function (x, i) {
        var cnt = (x.counted_qty === null || x.counted_qty === undefined) ? '—' : fmtCell(x.counted_qty, 'num2');
        var vr = (x.variance_qty === null || x.variance_qty === undefined) ? '—' : fmtCell(x.variance_qty, 'num2');
        var vv = (x.variance_value === null || x.variance_value === undefined) ? '—' : money(x.variance_value);
        return '<tr><td class="k">' + esc(x.code) + '</td>' +
          '<td dir="ltr" style="text-align:right">' + fmtCell(x.system_qty, 'num2') + '</td>' +
          '<td dir="ltr" style="text-align:right">' + cnt + '</td>' +
          '<td dir="ltr" style="text-align:right">' + vr + '</td>' +
          '<td dir="ltr" style="text-align:right">' + vv + '</td>' +
          (posted ? '' : '<td style="white-space:nowrap"><input class="ctl" type="number" step="0.01" data-stqty="' + i + '" style="height:28px;width:92px;display:inline-block" value="' +
            ((x.counted_qty === null || x.counted_qty === undefined) ? '' : x.counted_qty) + '"> ' +
            '<button class="b sq" data-stcount="' + i + '" title="حفظ العدّ" aria-label="حفظ العدّ">' + icon('check', 12) + '</button></td>') +
          '</tr>';
      }).join('') + '</tbody></table></div>';
    host.querySelectorAll('[data-stcount]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var ix = Number(b.getAttribute('data-stcount'));
        var inp = host.querySelector('[data-stqty="' + ix + '"]');
        var qty = (inp.value || '').trim();
        var errEl = document.getElementById('stErr');
        if (qty === '') { if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'اكتب الكمية المعدودة الأول.'; } return; }
        b.disabled = true;
        var rr = await window.__sb.rpc('rpc_stocktake_count', { p_session_id: id, p_variant_code: items[ix].code, p_counted_qty: Number(qty) });
        b.disabled = false;
        if (rr.error) { if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'تعذّر حفظ العدّ: ' + rr.error.message; } return; }
        if (errEl) errEl.style.display = 'none';
        await stLoadItems(key, id, posted);
      });
    });
  }
  async function showStocktakeSession(key, id) {
    var scr = document.getElementById('screen');
    if (!scr) return;
    var m = MODULES[key], s = st(key);
    window.__m219cur = key;
    var row = (s.rows || []).filter(function (x) { return String(x[m.idKey || 'id']) === String(id); })[0] || {};
    var posted = stIsPosted(row);
    var docNo = row.doc_no || row.docNo || row.documentNo || row.sessionNumber || row.number || '';
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>جلسة جرد</h2><span class="count">' + esc(docNo) + '</span></div>' +
      '<div class="acts">' + btn('رجوع', 'arrow-right', 'g', 'data-stback') + btn('تحديث', 'rotate-ccw', 'g', 'data-streload') + '</div></div>' +
      '<div class="card" style="padding:12px 14px"><div style="display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap">' +
      '<div><label for="stDate" style="display:block;font-size:11px;margin-bottom:4px" class="mut">تاريخ الجرد</label>' +
      '<input class="ctl" type="date" id="stDate" value="' + stToday() + '"' + (posted ? ' disabled' : '') + ' style="height:32px;min-width:165px"></div>' +
      (posted ? '<span class="tag2 green">مرحّلة</span>' : btn('ترحيل الجلسة', 'save', 'p', 'data-stpost')) +
      '</div><div class="mut" style="font-size:11px;margin-top:8px;line-height:1.7">' +
      (posted ? 'الجلسة اترحلت — تاريخ الجرد للقراءة بس.' : 'الترحيل هيسجل حركة المخزون والقيد بالتاريخ اللي فوق. لازم يكون تاريخ مفتوح (الشهر مش مقفول) ومش في المستقبل.') +
      '</div><div id="stErr" style="display:none;margin-top:8px;font-size:12px;color:#a01b1b;background:#fff6f6;border:1px solid #e7b7b7;border-radius:8px;padding:8px 10px"></div>' +
      '<div id="stOk" style="display:none;margin-top:8px;font-size:12px;color:#0a6b2e;background:#f2fbf5;border:1px solid #bfe6cc;border-radius:8px;padding:8px 10px"></div></div>' +
      '<div id="stItems" style="margin-top:10px"></div>';
    var back = scr.querySelector('[data-stback]');
    if (back) back.addEventListener('click', function () { show(key); });
    var rl = scr.querySelector('[data-streload]');
    if (rl) rl.addEventListener('click', function () { showStocktakeSession(key, id); });
    await stLoadItems(key, id, posted);
    var postBtn = scr.querySelector('[data-stpost]');
    if (postBtn) postBtn.addEventListener('click', async function () {
      var errEl = document.getElementById('stErr'), okEl = document.getElementById('stOk');
      var val = (document.getElementById('stDate') || {}).value || '';
      var bad = await stCheckDate(val);
      if (bad) { okEl.style.display = 'none'; errEl.style.display = 'block'; errEl.textContent = bad; return; }
      errEl.style.display = 'none';
      postBtn.disabled = true;
      var r = await window.__sb.rpc('rpc_stocktake_post', { p_session_id: id, p_stocktake_date: val });
      postBtn.disabled = false;
      if (r.error) { errEl.style.display = 'block'; errEl.textContent = 'الترحيل فشل: ' + r.error.message; return; }
      var d = r.data || {};
      okEl.style.display = 'block';
      okEl.textContent = 'اترحلت الجلسة' + (d.doc_no ? ' — مستند ' + d.doc_no : '') + ' بتاريخ ' + val + '.';
      postBtn.style.display = 'none';
      var di = document.getElementById('stDate'); if (di) di.disabled = true;
      await stLoadItems(key, id, true);
      load(key);
    });
  }

  /* ===== تفاصيل الصنف من صف القايمة (مفيش دالة get للصنف) ===== */
  function showItemDetail(key, id) {
    var m = MODULES[key], s = st(key);
    var r = (s.rows || []).filter(function (x) { return String(x.id || x.variant_code || x.product_code) === String(id); })[0];
    if (!r) return;
    var scr = document.getElementById('screen');
    if (!scr) return;
    window.__m219cur = key;
    function kv(l, v, type) {
      var inner = (type === 'money') ? money(v) : fmtCell(v, type);
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #f0f0f3;font-size:12px">' +
        '<span class="mut">' + esc(l) + '</span><span style="font-weight:600">' + inner + '</span></div>';
    }
    function card(t, ic, body) {
      return '<div class="card" style="padding:12px 14px"><div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">' +
        '<span class="chip violet">' + icon(ic, 13) + '</span><b style="font-size:12.5px">' + esc(t) + '</b></div>' + body + '</div>';
    }
    scr.innerHTML = '<div class="phead"><div class="ptitle"><h2>' + esc(r.product_name || 'صنف') + '</h2>' +
      '<span class="count">' + esc(r.product_code || '') + '</span></div>' +
      '<div class="acts">' + btn('رجوع', 'arrow-right', 'g', 'data-itemback') + '</div></div>' +
      '<div class="stats">' +
      '<div class="card stat"><span class="chip violet">' + icon('boxes', 13) + '</span><b>' + fmtCell(r.quantity, 'num2') + '</b><span class="l">الكمية</span></div>' +
      '<div class="card stat"><span class="chip violet">' + icon('calculator', 13) + '</span><b>' + money(r.stock_value) + '</b><span class="l">قيمة المخزون</span></div>' +
      '<div class="card stat"><span class="chip violet">' + icon('banknote', 13) + '</span><b>' + money(r.price) + '</b><span class="l">سعر البيع</span></div>' +
      '<div class="card stat"><span class="chip violet">' + icon('file-text', 13) + '</span><b>' + money(r.cost) + '</b><span class="l">التكلفة</span></div>' +
      '</div>' +
      '<div class="cols" style="--n:2;margin-top:10px">' +
      card('الكود والتصنيف', 'boxes',
        kv('كود الصنف', r.product_code) + kv('كود المتغير', r.variant_code) + kv('وصف المتغير', r.variant_label) +
        kv('الفئة', r.category_name) + kv('الفئة الفرعية', r.sub_category_name) + kv('الباركود', r.barcode) +
        kv('له متغيرات', r.has_variants, 'bool')) +
      card('المخزون', 'boxes',
        kv('المخزن', r.warehouse_name) + kv('الكمية', r.quantity, 'num2') + kv('قيمة المخزون', r.stock_value, 'money') +
        kv('حد النواقص', r.reorder_point, 'num2') + kv('حد التنبيه', r.low_stock_threshold, 'num2') +
        kv('ناقص', r.is_low_stock, 'bool')) +
      card('الأسعار والوحدة', 'banknote',
        kv('سعر البيع', r.price, 'money') + kv('سعر القايمة', r.item_price, 'money') + kv('التكلفة', r.cost, 'money') +
        kv('الوحدة', r.uom) + kv('وحدة بديلة', r.alt_uom) + kv('معامل التحويل', r.alt_factor, 'num2')) +
      card('المورد والحالة', 'user-cog',
        kv('المورد', r.supplier_name) + kv('الحالة', r.status, 'arstatus') + kv('آخر تحديث', String(r.updated_at || '').slice(0, 10)) +
        kv('رابط الصورة', r.image_url)) +
      '</div>';
    var back = scr.querySelector('[data-itemback]');
    if (back) back.addEventListener('click', function () { show(key); });
  }

  async function eosSettleModal(refresh) {
    var emps = await optionsFor('employees');
    lbModal('تسوية نهاية خدمة',
      field('الموظف', '<select class="ctl" data-f="emp"><option value="">اختر...</option>' +
        emps.map(function (o) { return '<option value="' + esc(o.v) + '">' + esc(o.t) + '</option>'; }).join('') + '</select>', true) +
      field('تاريخ التسوية', '<input class="ctl" type="date" data-f="d">', true) +
      field('مبالغ أخرى', '<input class="ctl" type="number" step="0.01" data-f="other" value="0">') +
      field('ملاحظات', '<input class="ctl" data-f="notes">'),
      function (g, box, ok) {
        if (!g('emp') || !g('d')) return 'الموظف وتاريخ التسوية مطلوبين';
        ok.disabled = true;
        return window.__sb.rpc('rpc_hr_eos_settle', { p_employee_id: g('emp'), p_date: g('d'), p_other_amount: Number(g('other') || 0), p_notes: g('notes') || null }).then(function (r) {
          ok.disabled = false;
          if (r.error) return r.error.message;
          toast('اتسجلت مسودة التسوية — اعمل «صرف» بعد المراجعة');
          if (refresh) refresh();
          return '';
        });
      }, 'تسجيل المسودة');
  }

  async function salaryAssignModal() {
    var emps = await optionsFor('employees');
    var sr = await window.__sb.rpc('rpc_salary_structures_list', {});
    var structs = ((sr.data && (sr.data.rows || sr.data)) || []).filter(function (x) { return x && x.id; });
    lbModal('تعيين هيكل راتب لموظف',
      field('الموظف', '<select class="ctl" data-f="emp"><option value="">اختر...</option>' +
        emps.map(function (o) { return '<option value="' + esc(o.v) + '">' + esc(o.t) + '</option>'; }).join('') + '</select>', true) +
      field('هيكل الراتب', '<select class="ctl" data-f="st"><option value="">اختر...</option>' +
        structs.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc((x.code ? x.code + ' — ' : '') + (x.name || '')) + '</option>'; }).join('') + '</select>', true) +
      field('الراتب الأساسي', '<input class="ctl" type="number" step="0.01" data-f="base" value="0">') +
      field('من تاريخ', '<input class="ctl" type="date" data-f="from">'),
      function (g, box, ok) {
        if (!g('emp') || !g('st')) return 'الموظف والهيكل مطلوبين';
        ok.disabled = true;
        return window.__sb.rpc('rpc_salary_assignment_save', { p_employee_id: g('emp'), p_structure_id: g('st'), p_base: Number(g('base') || 0), p_from_date: g('from') || null }).then(function (r) {
          ok.disabled = false;
          if (r.error) return r.error.message;
          toast('تم التعيين');
          return '';
        });
      }, 'تعيين');
  }

  function install() {
    if (window.__mods219) return;
    window.__mods219 = true;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-todo]');
      if (!b) return;
      var key = LABEL2KEY[(b.textContent || '').trim()];
      if (!key) return;
      e.preventDefault();
      e.stopPropagation();
      show(key);
    }, true);
    document.addEventListener('click', function (e) {
      var ed = e.target.closest && e.target.closest('[data-m219edit]');
      if (ed) {
        e.preventDefault();
        e.stopPropagation();
        var k = window.__m219cur, id = ed.getAttribute('data-m219edit');
        var row = (st(k).rows || []).filter(function (r) { return String(r.id) === String(id); })[0];
        if (row) openForm(k, row);
        return;
      }
      var opb = e.target.closest && e.target.closest('[data-m219op]');
      if (opb) {
        e.preventDefault();
        e.stopPropagation();
        var k2 = window.__m219cur, m2 = MODULES[k2];
        var op = (m2.rowOps || []).filter(function (o) { return o.name === opb.getAttribute('data-m219op'); })[0];
        var rid = opb.getAttribute('data-mid');
        if (!op) return;
        if (op.fields) {
          var ex = {}; ex[op.idArg] = rid;
          if (op.extra) Object.keys(op.extra).forEach(function (k) { ex[k] = op.extra[k]; });
          simpleForm(op.title, op.fields, ex, op.rpc, function () { load(k2); }, op.validate);
        } else {
          if (op.confirm && !window.confirm(op.confirm)) return;
          var pl = {}; pl[op.idArg] = rid;
          if (op.kind === 'rowApprove') {
            var row = (st(k2).rows || []).filter(function (r) { return String(r.id) === String(rid); })[0] || {};
            Object.keys(op.map || {}).forEach(function (k) {
              var v = row[op.map[k]];
              pl[k] = (v === undefined || v === '') ? null : v;
            });
            Object.keys(op.set || {}).forEach(function (k) { pl[k] = op.set[k]; });
          }
          window.__sb.rpc(op.rpc, pl).then(function (r) {
            if (r.error) { toast(r.error.message); return; }
            toast('تم');
            load(k2);
          });
        }
        return;
      }
      var topb = e.target.closest && e.target.closest('[data-m219top]');
      if (topb) {
        e.preventDefault();
        e.stopPropagation();
        var k3 = window.__m219cur, m3 = MODULES[k3];
        var ta = (m3.topActions || []).filter(function (o) { return o.name === topb.getAttribute('data-m219top'); })[0];
        if (!ta) return;
        if (ta.kind === 'trialBalance') { showTrialBalance(); return; }
        if (ta.kind === 'manualJournal') { openManualJournal(); return; }
        if (ta.kind === 'attSummary') { showAttendanceSummary(); return; }
        if (ta.kind === 'attReport') { showAttendanceReport(); return; }
        if (ta.kind === 'salaryAssign') { salaryAssignModal(); return; }
        if (ta.kind === 'eosSettle') { eosSettleModal(function () { load(k3); }); return; }
        simpleForm(ta.title, ta.fields, {}, ta.rpc, function () { load(k3); });
        return;
      }
      var add = e.target.closest && e.target.closest('[data-m219add]');
      if (!add) return;
      e.preventDefault();
      openForm(window.__m219cur);
    }, true);
    window.__mods219show = show;
    document.addEventListener('click', function (e) {
      var nb = e.target.closest && e.target.closest('#nav button, #nav a');
      if (!nb) return;
      var nbt = (nb.textContent || '').trim();
      var map = { 'التقارير': 'reports', 'الربط مع المتاجر': 'stores' };
      var key = map[nbt];
      if (!key) return;
      e.preventDefault();
      e.stopPropagation();
      var hh = document.querySelector('header h1');
      if (hh) hh.textContent = nbt;
      show(key);
    }, true);
    document.addEventListener('click', function (e) {
      var f = e.target.closest && e.target.closest('.foot > div');
      if (!f) return;
      if ((f.textContent || '').trim() !== 'الإعدادات') return;
      e.preventDefault();
      e.stopPropagation();
      var h1 = document.querySelector('header h1');
      if (h1) h1.textContent = 'الإعدادات';
      show('settings');
    }, true);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-m219backup]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      show('backup');
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(install, 1400); });
  else setTimeout(install, 1400);
  setTimeout(install, 3200);
})();
