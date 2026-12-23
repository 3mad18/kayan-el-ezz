export type IconName =
  | 'layers'
  | 'globe'
  | 'shield'
  | 'clock'
  | 'users'
  | 'chart'
  | 'blueprint'
  | 'code'
  | 'headset'
  | 'award'
  | 'sliders'
  | 'zap'
  | 'trendingUp'
  | 'compass'
  | 'checkCircle';

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface ContactSettings {
  phoneDisplay: string;
  phoneHref: string;
  countryAr: string;
  countryCode: string;
  whatsappNumber: string;
  whatsappDefaultMsg: string;
  socialLinks: SocialLinks;
}

export interface HeroContent {
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  servicesButtonLabel: string;
  consultButtonLabel: string;
}

export interface EditableServiceContent extends ServiceItem {
  visible: boolean;
}

export interface SocialLinks {
  instagram: string;
  linkedin: string;
  facebook: string;
}

export interface PillarItem {
  icon: IconName;
  title: string;
  desc: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  icon: IconName;
  title: string;
  shortDesc: string;
  subServices: string[];
  fullOverview: string;
  impact: string;
}

export interface WhyUsItem {
  icon: IconName;
  num: string;
  title: string;
  desc: string;
}

export interface WorkStepItem {
  num: string;
  title: string;
  desc: string;
}

export const SITE_CONTENT = {
  brand: {
    nameAr: 'كيان العز',
    nameEn: 'KAYAN EL-EZZ',
    tagline: 'حلول الأعمال الرقمية والتقنية',
    footerSummary:
      'شريك رقمي يقدم منظومة متكاملة من التوظيف عن بُعد، المبيعات والتدريب، الأتمتة والبرمجة، والأنظمة التقنية والدعم الفني لمساعدة الشركات على النمو بكفاءة.',
    copyrightHolder: 'كيان العز'
  },

  contact: {
    phoneDisplay: '+1 808 481 4483',
    phoneHref: 'tel:+18084814483',
    countryAr: 'الولايات المتحدة الأمريكية',
    countryCode: 'USA',
    // Leave empty ('') to hide WhatsApp links automatically
    whatsappNumber: '18084814483',
    whatsappDefaultMsg:
      'السلام عليكم، أرغب في الاستفسار عن خدمات شركة كيان العز وطلب استشارة مناسبة لأعمالنا.',
    socialLinks: { instagram: '', linkedin: '', facebook: '' }
  },

  hero: {
    eyebrow: 'حلول أعمال مدعومة بالأنظمة والتقنية',
    titleLine1: 'نبني منظومة عمل ذكية',
    titleLine2: 'تصنع نموًا مستدامًا',
    description:
      'ندمج الكوادر المتخصصة والأتمتة والبرمجيات والأنظمة الرقمية في منظومة واحدة، لتعمل شركتك أسرع بوضوح وكفاءة قابلة للقياس.',
    servicesButtonLabel: 'استكشف الخدمات',
    consultButtonLabel: 'احجز استشارة تقنية'
  } satisfies HeroContent,

  navLinks: [
    { id: 'home', label: 'الرئيسية', href: '#home' },
    { id: 'about', label: 'من نحن', href: '#about' },
    { id: 'services', label: 'خدماتنا', href: '#services' },
    { id: 'why-us', label: 'لماذا نحن؟', href: '#why-us' },
    { id: 'contact', label: 'تواصل معنا', href: '#contact' }
  ] satisfies NavLinkItem[],

  aboutFocus: [
    {
      icon: 'checkCircle',
      title: 'منظومة خدمات متكاملة',
      desc: 'ربط التخصصات الإدارية الرقمية والبرمجية ضمن شريك تنفيذي واحد.'
    },
    {
      icon: 'users',
      title: 'كوادر متخصصة منتقاة',
      desc: 'توفير خبرات عملية جاهزة للاندماج السريع في بيئة عملك.'
    },
    {
      icon: 'trendingUp',
      title: 'تقليل أعباء التشغيل',
      desc: 'تنظيم المهام التشغيلية بدقة لتتفرغ قيادتك للقرارات الاستراتيجية.'
    },
    {
      icon: 'compass',
      title: 'شراكة موجهة للنمو',
      desc: 'حلول مرنة تتوسع تدريجياً بما يواكب أهدافك وطموحات مؤسستك.'
    }
  ] satisfies PillarItem[],

  services: [
    {
      id: 'remote-recruitment',
      number: '01',
      icon: 'users',
      title: 'التوظيف عن بُعد',
      shortDesc: 'استقطاب وتأهيل كفاءات للعمل عن بُعد بمرونة وتكلفة مدروسة.',
      subServices: [
        'استقطاب وفرز المرشحين وفق معايير دقيقة',
        'توفير فرق عمل متكاملة أو كوادر فردية عن بُعد',
        'تجهيز وإدارة ملفات التعيين والتهيئة الأولية',
        'متابعة الأداء والتنسيق المستمر مع إدارة الشركة'
      ],
      fullOverview:
        'نساعد الشركات على بناء فرق عمل قوية ومرنة دون تعقيدات التوظيف التقليدي أو ارتفاع المصروفات الثابتة، من خلال منهجية دقيقة في اختيار الكفاءات المتخصصة وتهيئتها للعمل بفاعلية عالية ضمن منظومة مؤسستك.',
      impact:
        'تقليص زمن التوظيف وتخفيض الأعباء الإدارية والتشغيلية مع الحفاظ على جودة الكوادر ووضوح مخرجات العمل.'
    },
    {
      id: 'sales-training',
      number: '02',
      icon: 'chart',
      title: 'حلول المبيعات والتدريب',
      shortDesc: 'تطوير فرق المبيعات وتحسين التواصل وكفاءة الإغلاق.',
      subServices: [
        'بناء وهيكلة فرق المبيعات وإدارة القنوات البيعية',
        'إعداد سيناريوهات البيع والتعامل مع اعتراضات العملاء',
        'تدريب عملي على مهارات التفاوض وإغلاق الصفقات',
        'تنظيم مؤشرات المتابعة وتقييم الأداء البيعي'
      ],
      fullOverview:
        'نعمل مع إدارات الأعمال لتنظيم منظومة المبيعات وتحويلها إلى عملية منهجية قابلة للقياس والتطوير، بدءاً من إعداد الخطط التدريبية المتخصصة وحتى دعم فرق البيع في الميدان والاتصال المباشر مع العملاء.',
      impact:
        'رفع جاهزية فرق المبيعات وتوحيد جودة التفاعل مع العملاء بما ينعكس مباشرة على كفاءة التحويل ونمو الأعمال.'
    },
    {
      id: 'digital-automation',
      number: '03',
      icon: 'sliders',
      title: 'التحول الرقمي والأتمتة',
      shortDesc: 'أتمتة العمليات وربط الأنظمة لتشغيل أسرع وبيانات أدق.',
      subServices: [
        'تحليل وتشخيص سير العمل التشغيلي',
        'أتمتة المهام المتكررة وإدارة التنبيهات',
        'ربط الأنظمة والبيانات عبر تكاملات آمنة',
        'لوحات متابعة ومؤشرات أداء مباشرة'
      ],
      fullOverview:
        'نحوّل المسارات التشغيلية المتفرقة إلى منظومة رقمية مترابطة، من خلال مراجعة العمليات واختيار الأدوات المناسبة وأتمتة المهام المتكررة وربط البيانات عبر أنظمة قابلة للتوسع.',
      impact:
        'تقليل العمل اليدوي والأخطاء التشغيلية، وتسريع الاستجابة، وإتاحة رؤية أوضح لأداء الشركة.'
    },
    {
      id: 'software-tech-solutions',
      number: '04',
      icon: 'code',
      title: 'البرمجة والحلول التقنية',
      shortDesc: 'تطوير مواقع وأنظمة رقمية تعزز حضور شركتك وتسهّل عملياتها.',
      subServices: [
        'تطوير المواقع الإلكترونية التعريفية والتسويقية للشركات',
        'بناء الأنظمة الإدارية وتطبيقات الويب المخصصة',
        'تصميم واجهات وتجارب استخدام عصرية متجاوبة (UI/UX)',
        'ربط الأنظمة البرمجية وأتمتة سير العمل والبيانات'
      ],
      fullOverview:
        'نقدم حلولاً برمجية متكاملة تجمع بين جودة البنية التقنية وتجربة المستخدم، بما يضمن بناء منصات رقمية سريعة وآمنة وقابلة للتوسع تعكس مكانة شركتك وتخدم أهدافها التجارية.',
      impact:
        'تحويل العمليات اليدوية إلى أنظمة رقمية منظمة، ورفع حضور الشركة الرقمي أمام عملائها وشركائها.'
    },
    {
      id: 'tech-support-cs',
      number: '05',
      icon: 'headset',
      title: 'الدعم الفني وخدمة العملاء',
      shortDesc: 'دعم فني وخدمة عملاء باستجابة سريعة ومتواصلة.',
      subServices: [
        'إدارة قنوات خدمة العملاء عبر الهاتف والبريد والمنصات الرقمية',
        'دعم فني متخصص لحل المشكلات ومتابعة التذاكر بدقة',
        'تنظيم إجراءات الرد والتصعيد لضمان جودة الخدمة',
        'متابعة رضا العملاء وتقديم تقارير دورية لفرص التحسين'
      ],
      fullOverview:
        'يمثل فريق الدعم الفني وخدمة العملاء الواجهة الحقيقية لعلاقتك مع عملائك؛ لذلك نجهز لك فرقاً مدربة على أساليب التواصل الاحترافي وحل المشكلات بسرعة ودقة، مع تغطية مرنة تناسب طبيعة نشاطك.',
      impact:
        'سرعة الاستجابة لاستفسارات العملاء، رفع مستوى الثقة بالعلامة التجارية، واستقرار العمليات التشغيلية.'
    }
  ] satisfies ServiceItem[],

  whyUs: [
    {
      icon: 'layers',
      num: '01',
      title: 'تنوع التخصصات والخدمات',
      desc: 'منظومة شاملة تغطي التوظيف والمبيعات والأتمتة والبرمجة والدعم الفني ضمن جهة واحدة متناغمة.'
    },
    {
      icon: 'award',
      num: '02',
      title: 'كوادر وخبرات متخصصة',
      desc: 'اعتمادنا على كفاءات مؤهلة ذات خبرة عملية يضمن جودة المخرجات وسرعة الاندماج في بيئة العمل.'
    },
    {
      icon: 'sliders',
      num: '03',
      title: 'حلول مرنة تناسب احتياجات الشركات',
      desc: 'نصمم نطاق العمل وآلية التعاون بما يتوافق مع حجم شركتك ومرحلة نموها وأولوياتها الفعلية.'
    },
    {
      icon: 'shield',
      num: '04',
      title: 'تقليل تكاليف التشغيل',
      desc: 'نساعدك على تحسين كفاءة الموارد وتخفيض النفقات الثابتة دون التنازل عن جودة التنفيذ.'
    },
    {
      icon: 'zap',
      num: '05',
      title: 'سرعة الاستجابة',
      desc: 'آليات تواصل واضحة وإجراءات منظمة تضمن التفاعل الفوري مع طلباتك وتحديات العمل اليومية.'
    },
    {
      icon: 'clock',
      num: '06',
      title: 'دعم مستمر على مدار الساعة',
      desc: 'متابعة متواصلة لضمان استقرار الخدمات ورفع جاهزية فرق العمل في جميع الأوقات.'
    }
  ] satisfies WhyUsItem[],

  workSteps: [
    {
      num: '01',
      title: 'فهم احتياجات العميل',
      desc: 'نجلس معك لتحليل طبيعة النشاط، التحديات الحالية، والأهداف المطلوب تحقيقها بدقة.'
    },
    {
      num: '02',
      title: 'تحديد الحل المناسب',
      desc: 'نصوغ تصوراً عملياً واضحاً يشمل نطاق الخدمة، التخصصات المطلوبة، وآلية التعاون الأنسب.'
    },
    {
      num: '03',
      title: 'تجهيز فريق العمل أو الخدمة',
      desc: 'نستقطب الكفاءات المناسبة ونجهز بيئة العمل والإجراءات التنظيمية قبل الانطلاق.'
    },
    {
      num: '04',
      title: 'بدء التنفيذ والمتابعة',
      desc: 'نبدأ التشغيل الفعلي مع متابعة دقيقة لسير العمل وتقارير منتظمة تضمن وضوح الصورة.'
    },
    {
      num: '05',
      title: 'التقييم والتطوير المستمر',
      desc: 'نراجع الأداء باستمرار ونُدخل التحسينات اللازمة لتعزيز الكفاءة ودعم نمو أعمالك.'
    }
  ] satisfies WorkStepItem[]
};

export function buildWhatsAppUrl(
  message?: string,
  contact: ContactSettings = SITE_CONTENT.contact
): string | null {
  const num = contact.whatsappNumber;
  if (!num) return null;
  const text = encodeURIComponent(message ?? contact.whatsappDefaultMsg);
  return `https://wa.me/${num}?text=${text}`;
}
