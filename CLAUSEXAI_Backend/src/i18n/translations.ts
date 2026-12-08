import type { AgentKey, RobotVisualState } from '../types/clausex';

export type Language = 'en' | 'ar';
export type ThemeMode = 'dark' | 'light';

export interface Translations {
  appSubtitle: string;
  disclaimerPill: string;
  backendOnline: string;
  backendOffline: string;
  backendConnecting: string;
  switchToLight: string;
  switchToDark: string;
  switchLangLabel: string;

  tabs: {
    overview: string;
    viewer: string;
    risk: string;
    redline: string;
    reports: string;
  };

  stage: {
    title: string;
    liveExecution: string;
    feedbackLoops: string;
    hint: string;
    animateWorkflow: string;
    feedbackLoopArc: string;
    reset: string;
    clickToInspect: string;
  };

  robots: Record<
    AgentKey,
    { title: string; role: string; specialty: string }
  >;
  robotStates: Record<
    RobotVisualState,
    { label: string; description: string }
  >;

  upload: {
    title: string;
    dropPrompt: string;
    dropHint: string;
    replaceHint: string;
    scopeTitle: string;
    additionalHours: string;
    additionalUsd: string;
    thresholdWarning: string;
    selectFileFirst: string;
    runningAudit: string;
    runAudit: string;
    quickDemoLabel: string;
    testGood: string;
    testRisky: string;
    kbTitle: string;
    addPolicy: string;
    kbHint: string;
    kbEmpty: string;
    charsIndexed: string;
  };

  statusPanel: {
    title: string;
    loopRetries: string;
    backendState: string;
    untrustedTitle: string;
    untrustedFlagged: string;
    untrustedSafe: string;
    untrustedAwaiting: string;
    validationTitle: string;
    validationWarnings: string;
    validationPassed: string;
    validationAwaiting: string;
    approvalTitle: string;
    approvalStatusPrefix: string;
    approvalBelow: string;
    approvalAwaiting: string;
  };

  timeline: {
    title: string;
    eventsUnit: string;
    subtitle: string;
    filterAll: string;
    filterSelected: string;
    filterHandoffs: string;
    filterGuardrails: string;
    loading: string;
    emptyTitle: string;
    emptySubtitle: string;
    structuredDetails: string;
    agentLabels: Record<string, string>;
  };

  viewer: {
    emptyTitle: string;
    emptySubtitle: string;
    untrustedSubtitle: string;
    injectionIsolated: string;
    safeEvidenceView: string;
    binaryParsed: string;
    binarySub: string;
    extractedTitle: string;
    extractedSub: string;
    missingBadge: string;
    missingAlertTitle: string;
    itemsUnit: string;
    missingClauseNote: string;
    noMatchNote: string;
    categories: {
      payment_terms: string;
      deadlines: string;
      revisions: string;
      deliverables: string;
      scope: string;
      termination: string;
    };
  };

  risk: {
    emptyTitle: string;
    emptySubtitle: string;
    gaugeTitle: string;
    riskSuffix: string;
    high: string;
    medium: string;
    low: string;
    guardrailsTitle: string;
    injectionTitle: string;
    allChecksPassed: string;
    withinThresholds: string;
    decisionRecordedPrefix: string;
    noAutoExecute: string;
    approvalRequiredTitle: string;
    reviewerPlaceholder: string;
    notePlaceholder: string;
    reviewerRequired: string;
    approveBtn: string;
    rejectBtn: string;
    findingsTitle: string;
    noFindings: string;
    evidencePrefix: string;
    sourcesPrefix: string;
    ragTitle: string;
    noRag: string;
  };

  redline: {
    emptyTitle: string;
    emptySubtitle: string;
    title: string;
    subtitle: string;
    draftsCount: string;
    noRedlines: string;
    markedBtn: string;
    markBtn: string;
    copied: string;
    copyClause: string;
    flaggedHeading: string;
    missingFallback: string;
    negotiationNote: string;
    suggestedHeading: string;
  };

  reports: {
    totalAudits: string;
    avgScore: string;
    highRisk: string;
    approvalGates: string;
    exportTitle: string;
    downloadMd: string;
    exportJson: string;
    printReport: string;
    selectToExport: string;
    distributionTitle: string;
    noChartData: string;
    historyTitle: string;
    historyHint: string;
    noHistory: string;
    colId: string;
    colDoc: string;
    colRisk: string;
    colApproval: string;
    colTime: string;
    colAction: string;
    required: string;
    notRequired: string;
    inspect: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appSubtitle: 'Freelance Contract & Scope Auditor · Feedback Loop Architecture',
    disclaimerPill: 'Issue-spotting assistant only — not legal advice',
    backendOnline: 'FastAPI Connected',
    backendOffline: 'Backend Offline (Retry)',
    backendConnecting: 'Connecting...',
    switchToLight: 'Light Mode',
    switchToDark: 'Dark Mode',
    switchLangLabel: 'العربية',

    tabs: {
      overview: 'Agents & Timeline',
      viewer: 'Contract Viewer',
      risk: 'Risk Dashboard',
      redline: 'Redline Drafts',
      reports: 'Reports & Analytics',
    },

    stage: {
      title: 'Multi-Agent Command Stage',
      liveExecution: 'Live Execution',
      feedbackLoops: 'Feedback Loops',
      hint: 'Move pointer to guide gaze • Click any 3D robot to interact & inspect telemetry',
      animateWorkflow: 'Animate Workflow',
      feedbackLoopArc: 'Feedback Loop Arc',
      reset: 'Reset',
      clickToInspect: 'Click to inspect',
    },

    robots: {
      extractor: {
        title: 'Clause & Scope Extractor',
        role: 'Document Understanding',
        specialty: 'Parses deliverables, payment schedules, deadlines, revisions & missing sections',
      },
      auditor: {
        title: 'Risk & Pricing Auditor',
        role: 'Risk & RAG-lite Assessment',
        specialty: 'Cross-checks terms with reference policies, spots scope traps & triggers re-checks',
      },
      drafter: {
        title: 'Negotiation & Redline Drafter',
        role: 'Recommendation Drafting',
        specialty: 'Composes balanced alternative clauses & human-review negotiation notes',
      },
    },

    robotStates: {
      waiting: {
        label: 'Waiting',
        description: 'Standby on deck, ready for document payload',
      },
      working: {
        label: 'Working',
        description: 'Actively processing current workflow stage',
      },
      rechecking: {
        label: 'Feedback Loop',
        description: 'Bounded re-check requested for missing contract context',
      },
      completed: {
        label: 'Completed',
        description: 'Stage verified and handed off cleanly',
      },
      needs_review: {
        label: 'Needs Review',
        description: 'Flagged for explicit human review or approval gate',
      },
      blocked: {
        label: 'Blocked',
        description: 'Halted by validation, safety guardrail, or error',
      },
    },

    upload: {
      title: 'Analyze Contract / SOW',
      dropPrompt: 'Drop client contract or SOW here',
      dropHint: 'or click to browse (max 10 MB)',
      replaceHint: 'Click or drop to replace',
      scopeTitle: 'Declared Scope Change (Optional)',
      additionalHours: 'Additional Hours',
      additionalUsd: 'Additional USD',
      thresholdWarning: 'Exceeds threshold (> 5 hrs or > $500): human approval required.',
      selectFileFirst: 'Please select a contract or SOW file first.',
      runningAudit: 'Running 3-Agent Audit...',
      runAudit: 'Run Multi-Agent Audit',
      quickDemoLabel: 'Quick Demo Scenarios (Good vs Failure Case):',
      testGood: 'Test Good Contract',
      testRisky: 'Test Risky + Injection',
      kbTitle: 'Reference Knowledge Base',
      addPolicy: 'Add Policy',
      kbHint: 'Indexed by RAG-lite (TF-IDF + cosine similarity) for Auditor cross-checks.',
      kbEmpty: 'No reference policies indexed yet. Upload pricing or payment policies to enable policy conflict checks.',
      charsIndexed: 'chars · indexed',
    },

    statusPanel: {
      title: 'Agent Activity & Guardrail Telemetry',
      loopRetries: 'Loop Retries',
      backendState: 'Backend State',
      untrustedTitle: 'Untrusted Text Guardrail',
      untrustedFlagged: 'Prompt-injection pattern isolated as untrusted text',
      untrustedSafe: 'No injection patterns detected; treated as data',
      untrustedAwaiting: 'Awaiting document scan',
      validationTitle: 'Input & Field Validation',
      validationWarnings: 'validation warning(s) flagged',
      validationPassed: 'Required contract terms verified',
      validationAwaiting: 'Enforces PDF/DOCX/TXT/MD <= 10 MB',
      approvalTitle: 'Human Approval Gate',
      approvalStatusPrefix: 'Status',
      approvalBelow: 'Below configured hour/amount thresholds',
      approvalAwaiting: 'Triggers above 5 hrs or USD 500',
    },

    timeline: {
      title: 'Agent Communication & Handoff Timeline',
      eventsUnit: 'events',
      subtitle: 'Operational task status, tool activity & safe handoff summaries (no fabricated reasoning)',
      filterAll: 'All',
      filterSelected: 'Selected Bot',
      filterHandoffs: 'Handoffs & Loops',
      filterGuardrails: 'Guardrails',
      loading: 'Fetching structured agent event stream...',
      emptyTitle: 'No recorded agent events yet',
      emptySubtitle: 'Upload and analyze a contract to inspect real inter-agent handoffs, RAG-lite searches, and guardrail checks.',
      structuredDetails: 'Structured Event Details',
      agentLabels: {
        extractor: 'NEXUS-01 · Extractor',
        auditor: 'AEGIS-02 · Auditor',
        drafter: 'LEXIS-03 · Drafter',
        orchestrator: 'Orchestrator',
        guardrails: 'Guardrails',
        rag_lite: 'RAG-lite Retriever',
        human_approval: 'Human Reviewer',
      },
    },

    viewer: {
      emptyTitle: 'Contract Viewer Ready',
      emptySubtitle: 'Upload a contract or launch a demo scenario to inspect extracted clauses, missing sections, and untrusted-text highlighting.',
      untrustedSubtitle: 'Rendered strictly as untrusted data evidence (never executed as instructions)',
      injectionIsolated: 'Untrusted Instruction Isolated',
      safeEvidenceView: 'Safe Evidence View',
      binaryParsed: 'parsed securely on the backend.',
      binarySub: 'Extracted clauses and flagged evidence snippets are displayed in the structured panel.',
      extractedTitle: 'Extracted Clause Structure (NEXUS-01)',
      extractedSub: 'Missing sections are explicitly flagged and never invented',
      missingBadge: 'Missing Section(s)',
      missingAlertTitle: 'Missing Required Sections Detected',
      itemsUnit: 'item(s)',
      missingClauseNote: 'Missing from contract — flagged for clarification.',
      noMatchNote: 'No clauses matched this category.',
      categories: {
        payment_terms: 'Payment Terms',
        deadlines: 'Deadlines & Milestones',
        revisions: 'Revision Limits',
        deliverables: 'Deliverables',
        scope: 'Scope & Change Requests',
        termination: 'Termination',
      },
    },

    risk: {
      emptyTitle: 'Risk Dashboard Awaiting Audit',
      emptySubtitle: 'Run an audit to inspect the risk score gauge, RAG-lite reference evidence, validation warnings, and human approval gate.',
      gaugeTitle: 'Heuristic Risk Score',
      riskSuffix: 'Risk',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      guardrailsTitle: 'Human Approval & Safety Guardrails',
      injectionTitle: 'Prompt-Injection Attempt Ignored',
      allChecksPassed: 'All input validation and untrusted-text safety checks passed.',
      withinThresholds: 'Declared scope change is within configured thresholds (<= 5 hrs and <= $500). No mandatory human approval gate triggered.',
      decisionRecordedPrefix: 'Human review decision recorded:',
      noAutoExecute: 'The system never auto-executes contract changes.',
      approvalRequiredTitle: 'Threshold Exceeded — Explicit Human Approval Required',
      reviewerPlaceholder: 'Reviewer name',
      notePlaceholder: 'Decision note (optional)',
      reviewerRequired: 'Reviewer name is required.',
      approveBtn: 'Approve Scope Change',
      rejectBtn: 'Reject Scope Change',
      findingsTitle: 'Risk & Pricing Findings',
      noFindings: 'No high or medium contractual risks detected against active rules and reference policies.',
      evidencePrefix: 'Evidence',
      sourcesPrefix: 'Sources',
      ragTitle: 'RAG-lite Retrieved Reference Evidence',
      noRag: 'No reference documents matched or none were uploaded yet.',
    },

    redline: {
      emptyTitle: 'Redline Suggestions Interface',
      emptySubtitle: 'Suggested alternative clauses drafted by LEXIS-03 will appear here side-by-side with flagged contract wording.',
      title: 'Negotiation & Redline Suggestions (LEXIS-03)',
      subtitle: 'Side-by-side comparison for human negotiation — suggestions are never applied automatically',
      draftsCount: 'Draft Clause(s)',
      noRedlines: 'No redline rewrites needed — this contract produced zero risk findings.',
      markedBtn: 'Marked for Negotiation',
      markBtn: 'Mark for Negotiation',
      copied: 'Copied',
      copyClause: 'Copy Clause',
      flaggedHeading: '− Flagged Contract Wording / Gap',
      missingFallback: 'Contract term missing or flagged by auditor.',
      negotiationNote: 'Negotiation Note',
      suggestedHeading: '+ Suggested Alternative Clause',
    },

    reports: {
      totalAudits: 'Total Audits',
      avgScore: 'Avg Risk Score',
      highRisk: 'High-Risk Contracts',
      approvalGates: 'Approval Gates',
      exportTitle: 'Exportable Audit Report',
      downloadMd: 'Download Markdown Brief',
      exportJson: 'Export JSON',
      printReport: 'Print Report',
      selectToExport: 'Select or run an analysis to export traceable audit briefs.',
      distributionTitle: 'Active Audit Risk Distribution',
      noChartData: 'No active risk findings to chart for the current audit.',
      historyTitle: 'Recorded Audit History',
      historyHint: 'Click any record to load its full findings & timeline',
      noHistory: 'No saved analyses found in SQLite database yet.',
      colId: 'ID',
      colDoc: 'Document',
      colRisk: 'Risk',
      colApproval: 'Approval',
      colTime: 'Timestamp',
      colAction: 'Action',
      required: 'Required',
      notRequired: 'Not required',
      inspect: 'Inspect',
    },
  },

  ar: {
    appSubtitle: 'مدقق عقود العمل الحر ونطاق العمل · معمارية حلقة التغذية الراجعة',
    disclaimerPill: 'أداة مساعدة لكشف المخاطر فقط — وليست استشارة قانونية',
    backendOnline: 'الباك-إند متصل',
    backendOffline: 'الباك-إند غير متصل (إعادة المحاولة)',
    backendConnecting: 'جاري الاتصال...',
    switchToLight: 'الوضع النهاري',
    switchToDark: 'الوضع الليلي',
    switchLangLabel: 'English',

    tabs: {
      overview: 'الوكلاء والسجل الزمني',
      viewer: 'عارض العقد',
      risk: 'لوحة المخاطر',
      redline: 'مسودات التعديل',
      reports: 'التقارير والتحليلات',
    },

    stage: {
      title: 'مسرح القيادة ثلاثي الأبعاد للوكلاء',
      liveExecution: 'تشغيل مباشر',
      feedbackLoops: 'دورات المراجعة',
      hint: 'حرّك المؤشر ليتبعه الوكلاء • اضغط على أي روبوت للتفاعل وفحص التفاصيل',
      animateWorkflow: 'محاكاة تدفق العمل',
      feedbackLoopArc: 'محاكاة المراجعة المرتدة',
      reset: 'إعادة ضبط',
      clickToInspect: 'اضغط للفحص',
    },

    robots: {
      extractor: {
        title: 'مستخرج البنود والنطاق',
        role: 'فهم المستند',
        specialty: 'يستخرج التسليمات، وجدول الدفعات، والمواعيد، وحدود التعديل، والأقسام الناقصة',
      },
      auditor: {
        title: 'مدقق المخاطر والتسعير',
        role: 'تقييم المخاطر و RAG-lite',
        specialty: 'يقارن البنود بسياساتك المرجعية، ويكشف فخاخ النطاق ويطلب إعادة الفحص',
      },
      drafter: {
        title: 'صائغ التعديلات والتفاوض',
        role: 'صياغة التوصيات',
        specialty: 'يقترح صياغات بديلة متوازنة وملاحظات تفاوض للمراجعة البشرية',
      },
    },

    robotStates: {
      waiting: {
        label: 'في الانتظار',
        description: 'في وضع الاستعداد لاستقبال ملف العقد',
      },
      working: {
        label: 'قيد العمل',
        description: 'يعالج المرحلة الحالية من التدقيق الآن',
      },
      rechecking: {
        label: 'مراجعة مرتدة',
        description: 'طلب إعادة تحقق محدودة لاستكمال السياق الناقص',
      },
      completed: {
        label: 'مكتمل',
        description: 'اكتملت المرحلة وتم تسليم النتائج بنجاح',
      },
      needs_review: {
        label: 'يحتاج مراجعة',
        description: 'يتطلب مراجعة أو موافقة بشرية صريحة',
      },
      blocked: {
        label: 'متوقف',
        description: 'توقف بسبب التحقق أو ضابط أمان أو خطأ',
      },
    },

    upload: {
      title: 'فحص عقد أو بيان عمل (SOW)',
      dropPrompt: 'اسحب ملف العقد وأفلته هنا',
      dropHint: 'أو اضغط للاختيار (بحد أقصى 10 ميجابايت)',
      replaceHint: 'اضغط أو اسحب لاستبدال الملف',
      scopeTitle: 'تعديل النطاق المُعلن (اختياري)',
      additionalHours: 'ساعات إضافية',
      additionalUsd: 'مبلغ إضافي (دولار)',
      thresholdWarning: 'يتجاوز الحد المسموح (> 5 ساعات أو > 500$): يلزم موافقة بشرية.',
      selectFileFirst: 'يرجى اختيار ملف العقد أولاً.',
      runningAudit: 'جاري تشغيل الوكلاء الثلاثة...',
      runAudit: 'بدء التدقيق الذكي',
      quickDemoLabel: 'سيناريوهات تجربة سريعة (عقد سليم مقابل عقد خطِر):',
      testGood: 'تجربة عقد سليم',
      testRisky: 'تجربة عقد خطِر + حقن',
      kbTitle: 'قاعدة السياسات المرجعية',
      addPolicy: 'إضافة سياسة',
      kbHint: 'تُفهرس عبر RAG-lite ليقارن بها المدقق شروط العقد.',
      kbEmpty: 'لا توجد سياسات مرفوعة بعد. أضف سياسات التسعير أو الدفع لتفعيل كشف التعارضات.',
      charsIndexed: 'حرف · مفهرس',
    },

    statusPanel: {
      title: 'نشاط الوكلاء ومؤشرات الأمان',
      loopRetries: 'محاولات المراجعة',
      backendState: 'حالة الباك-إند',
      untrustedTitle: 'حماية النص غير الموثوق',
      untrustedFlagged: 'تم عزل محاولة حقن أوامر كنص غير موثوق',
      untrustedSafe: 'لم تُكتشف أنماط حقن؛ المحتوى يُعامل كبيانات فقط',
      untrustedAwaiting: 'بانتظار فحص المستند',
      validationTitle: 'التحقق من المدخلات والحقول',
      validationWarnings: 'تحذير/تحذيرات تحقق مسجلة',
      validationPassed: 'تم التحقق من البنود الأساسية المطلوبة',
      validationAwaiting: 'يدعم PDF/DOCX/TXT/MD حتى 10 MB',
      approvalTitle: 'بوابة الموافقة البشرية',
      approvalStatusPrefix: 'الحالة',
      approvalBelow: 'ضمن حد الساعات والميزانية المسموح',
      approvalAwaiting: 'تتفعّل عند تجاوز 5 ساعات أو 500$',
    },

    timeline: {
      title: 'السجل الزمني لتواصل وتسليم الوكلاء',
      eventsUnit: 'حدث',
      subtitle: 'ملخصات الحالة والنشاط التشغيلي والتسليم الآمن بين الوكلاء (بدون اختلاق أفكار داخلية)',
      filterAll: 'الكل',
      filterSelected: 'الروبوت المحدد',
      filterHandoffs: 'التسليمات والدورات',
      filterGuardrails: 'ضوابط الأمان',
      loading: 'جاري تحميل السجل الزمني للأحداث...',
      emptyTitle: 'لا توجد أحداث مسجلة بعد',
      emptySubtitle: 'ارفع عقداً وابدأ الفحص لعرض تسليمات الوكلاء وبحث RAG-lite وفحوصات الأمان.',
      structuredDetails: 'تفاصيل الحدث المهيكلة',
      agentLabels: {
        extractor: 'NEXUS-01 · المستخرج',
        auditor: 'AEGIS-02 · المدقق',
        drafter: 'LEXIS-03 · الصائغ',
        orchestrator: 'المنسّق',
        guardrails: 'ضوابط الأمان',
        rag_lite: 'باحث RAG-lite',
        human_approval: 'المراجع البشري',
      },
    },

    viewer: {
      emptyTitle: 'عارض العقد جاهز',
      emptySubtitle: 'ارفع عقداً أو شغّل سيناريو تجريبياً لاستعراض البنود المستخرجة والأقسام الناقصة وتظليل المخاطر.',
      untrustedSubtitle: 'يُعرض كدليل نصي غير موثوق فقط (ولا يُنفّذ أبداً كأوامر)',
      injectionIsolated: 'تم عزل تعليمات غير موثوقة',
      safeEvidenceView: 'عرض آمن للأدلة',
      binaryParsed: 'تم تحليله بأمان في الباك-إند.',
      binarySub: 'البنود المستخرجة ومقتطفات الأدلة معروضة في اللوحة المقابلة.',
      extractedTitle: 'هيكل البنود المستخرجة (NEXUS-01)',
      extractedSub: 'يتم الإبلاغ عن الأقسام الناقصة بوضوح دون اختلاق بنود',
      missingBadge: 'قسم/أقسام ناقصة',
      missingAlertTitle: 'تم رصد أقسام مطلوبة مفقودة',
      itemsUnit: 'عنصر',
      missingClauseNote: 'مفقود من العقد — تم تعليمه للتوضيح.',
      noMatchNote: 'لا توجد بنود مطابقة لهذا التصنيف.',
      categories: {
        payment_terms: 'شروط الدفع',
        deadlines: 'المواعيد والمراحل',
        revisions: 'حدود التعديلات',
        deliverables: 'التسليمات',
        scope: 'النطاق وطلبات التغيير',
        termination: 'إنهاء العقد',
      },
    },

    risk: {
      emptyTitle: 'لوحة المخاطر بانتظار الفحص',
      emptySubtitle: 'شغّل التدقيق لعرض مؤشر الخطورة وأدلة المراجع وتحذيرات التحقق وبوابة الموافقة البشرية.',
      gaugeTitle: 'مؤشر الخطورة التقديري',
      riskSuffix: 'خطورة',
      high: 'مرتفعة',
      medium: 'متوسطة',
      low: 'منخفضة',
      guardrailsTitle: 'الموافقة البشرية وضوابط الأمان',
      injectionTitle: 'تم تجاهل محاولة حقن أوامر',
      allChecksPassed: 'اجتازت كافة فحوصات التحقق والنص غير الموثوق بنجاح.',
      withinThresholds: 'تعديل النطاق المُعلن ضمن الحدود المسموحة (≤ 5 ساعات و≤ 500$). لا يلزم تفعيل بوابة الموافقة الإجبارية.',
      decisionRecordedPrefix: 'تم تسجيل قرار المراجعة البشرية:',
      noAutoExecute: 'النظام لا ينفّذ أو يرسل تغييرات العقد تلقائياً أبداً.',
      approvalRequiredTitle: 'تم تجاوز الحد المسموح — يلزم موافقة بشرية صريحة',
      reviewerPlaceholder: 'اسم المراجع',
      notePlaceholder: 'ملاحظة القرار (اختياري)',
      reviewerRequired: 'اسم المراجع مطلوب.',
      approveBtn: 'الموافقة على تعديل النطاق',
      rejectBtn: 'رفض تعديل النطاق',
      findingsTitle: 'نتائج المخاطر والتسعير',
      noFindings: 'لم يتم رصد مخاطر تعاقدية مرتفعة أو متوسطة وفق القواعد والسياسات المرجعية.',
      evidencePrefix: 'الدليل',
      sourcesPrefix: 'المصادر',
      ragTitle: 'أدلة المراجع المسترجعة عبر RAG-lite',
      noRag: 'لا توجد مراجع مطابقة أو لم يتم رفع سياسات مرجعية بعد.',
    },

    redline: {
      emptyTitle: 'واجهة مسودات التعديل (Redline)',
      emptySubtitle: 'ستظهر الصياغات البديلة التي يقترحها LEXIS-03 هنا جنباً إلى جنب مع النص الخطِر في العقد.',
      title: 'مقترحات التفاوض والتعديل (LEXIS-03)',
      subtitle: 'مقارنة للتفاوض البشري — لا يتم تعديل العقد تلقائياً مطلقاً',
      draftsCount: 'مسودة/مسودات',
      noRedlines: 'لا يلزم إعادة صياغة — لم يسجل العقد أي مخاطر.',
      markedBtn: 'محدد للتفاوض',
      markBtn: 'تحديد للتفاوض',
      copied: 'تم النسخ',
      copyClause: 'نسخ البند',
      flaggedHeading: '− الصياغة الخطرة / النقص المرصود',
      missingFallback: 'بند مفقود أو مرصود بواسطة المدقق.',
      negotiationNote: 'ملاحظة التفاوض',
      suggestedHeading: '+ الصياغة البديلة المقترحة',
    },

    reports: {
      totalAudits: 'إجمالي عمليات التدقيق',
      avgScore: 'متوسط درجة الخطورة',
      highRisk: 'عقود عالية الخطورة',
      approvalGates: 'حالات تتطلب موافقة',
      exportTitle: 'تصدير تقرير التدقيق',
      downloadMd: 'تحميل ملخص Markdown',
      exportJson: 'تصدير JSON',
      printReport: 'طباعة التقرير',
      selectToExport: 'اختر تحليلاً أو شغّل فحصاً جديداً لتصدير التقارير.',
      distributionTitle: 'توزيع مخاطر التحليل الحالي',
      noChartData: 'لا توجد مخاطر نشطة للرسم في هذا التحليل.',
      historyTitle: 'سجل التحليلات المسجلة',
      historyHint: 'اضغط على أي سجل لتحميل نتائجه والجدول الزمني',
      noHistory: 'لا توجد تحليلات محفوظة في قاعدة البيانات بعد.',
      colId: 'المعرف',
      colDoc: 'المستند',
      colRisk: 'الخطورة',
      colApproval: 'الموافقة',
      colTime: 'التوقيت',
      colAction: 'إجراء',
      required: 'مطلوبة',
      notRequired: 'غير مطلوبة',
      inspect: 'عرض',
    },
  },
};
