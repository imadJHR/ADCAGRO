import type { Locale } from "@/lib/i18n";

/*
 * Corporate content — About page (phase C1).
 *
 * Every factual sentence on this page is reused verbatim from copy that
 * already exists on the ADC site (lib/i18n-core.ts, lib/i18n-rest.ts and the
 * section components). Only structural labels (section numbers, navigation,
 * button labels, captions) are new. No figure, date, certification, partner or
 * commitment is invented here.
 */

export interface CorporateFigureData {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: [string, string];
  decorative?: boolean;
}

export interface CorporateLinkData {
  label: string;
  href: string;
}

export interface CorporateSectionLink {
  id: string;
  index: string;
  label: string;
}

export interface AboutContent {
  meta: { title: string; description: string };
  skip: string;
  hero: {
    chapter: string;
    kicker: string;
    titleLines: [string, string];
    standfirst: string;
    meta: [string, string];
    figure: CorporateFigureData;
  };
  contents: {
    label: string;
    links: CorporateSectionLink[];
  };
  presentation: {
    chapter: string;
    kicker: string;
    titleLines: [string, string];
    paragraphs: [string, string];
    triad: { index: string; label: string }[];
    figure: CorporateFigureData;
  };
  mission: {
    chapter: string;
    kicker: string;
    title: string;
    missionLabel: string;
    mission: string;
    visionLabel: string;
    vision: string;
    quote: string;
  };
  expertise: {
    chapter: string;
    kicker: string;
    title: string;
    lead: string;
    linkLabel: string;
    items: { index: string; title: string; capabilities: string[]; href: string }[];
    figure: CorporateFigureData;
  };
  technology: {
    chapter: string;
    kicker: string;
    title: string;
    lead: string;
    groups: {
      index: string;
      label: string;
      items: { index: string; title: string; description: string }[];
    }[];
    figure: CorporateFigureData;
  };
  values: {
    chapter: string;
    kicker: string;
    title: string;
    items: { index: string; title: string; description: string }[];
  };
  international: {
    chapter: string;
    kicker: string;
    title: string;
    statement: string;
    steps: { index: string; title: string; description: string }[];
    figure: CorporateFigureData;
  };
  partnership: {
    chapter: string;
    kicker: string;
    title: string;
    text: string;
    primary: CorporateLinkData;
    secondary: CorporateLinkData;
    figure: CorporateFigureData;
  };
}

const ar: AboutContent = {
  meta: {
    title: "من نحن | شركة التنمية الزراعية | ADC",
    description:
      "شركة التنمية الزراعية: إدارة المزارع والإنتاج، والتقنيات الزراعية، والتصدير وسلاسل الإمداد.",
  },
  skip: "الانتقال إلى المحتوى",
  hero: {
    chapter: "01 — من نحن",
    kicker: "شركة التنمية الزراعية",
    titleLines: ["نعمل مع الطبيعة.", "ونستند إلى الخبرة."],
    standfirst:
      "من الإنبات إلى الإنتاج، نوظّف خبرتنا والتقنيات الحديثة لتطوير الزراعة وربطها بالأسواق العالمية.",
    meta: ["ADC / الشركة", "من البذرة إلى العالم."],
    figure: {
      src: "/images/vision/land.jpg",
      alt: "مشهد توضيحي لأراضٍ زراعية",
      width: 3136,
      height: 1344,
      caption: ["ADC / المشهد الزراعي", "01 — CULTIVATED LAND"],
    },
  },
  contents: {
    label: "محتويات الصفحة",
    links: [
      { id: "presentation", index: "02", label: "التعريف بالشركة" },
      { id: "mission", index: "03", label: "الرسالة والرؤية" },
      { id: "expertise", index: "04", label: "مجالات العمل" },
      { id: "technology", index: "05", label: "التكنولوجيا والابتكار" },
      { id: "values", index: "06", label: "القيم والالتزامات" },
      { id: "international", index: "07", label: "الطموح الدولي" },
      { id: "partnership", index: "08", label: "الشراكة" },
    ],
  },
  presentation: {
    chapter: "02 — التعريف بالشركة",
    kicker: "من نحن",
    titleLines: ["الزراعة", "بمنظور متكامل"],
    paragraphs: [
      "نجمع بين الإنتاج الزراعي والتقنيات الحديثة والتصدير، ضمن منظومة تربط المزرعة بالأسواق العالمية.",
      "نعتمد على الخبرة الزراعية والتقنيات الحديثة في إدارة المزارع، بدءًا من تجهيز الأرض وإدارة الموارد وصولًا إلى الحصاد.",
    ],
    triad: [
      { index: "01", label: "الزراعة" },
      { index: "02", label: "التكنولوجيا" },
      { index: "03", label: "الأسواق العالمية" },
    ],
    figure: {
      src: "/images/crops/olives.webp",
      alt: "أشجار الزيتون في أحد البساتين",
      width: 2048,
      height: 2048,
      caption: ["ADC / بساتين الزيتون", "فئات المحاصيل"],
    },
  },
  mission: {
    chapter: "03 — الرسالة والرؤية",
    kicker: "الاتجاه",
    title: "الرسالة والرؤية",
    missionLabel: "رسالتنا",
    mission:
      "نقدّم حلولًا زراعية متكاملة تشمل إدارة المزارع والإنتاج والتقنيات الزراعية والتصدير إلى الأسواق العالمية.",
    visionLabel: "رؤيتنا",
    vision:
      "نسعى إلى تطوير قطاع زراعي يستفيد من الخبرة والابتكار ويحسن إدارة الموارد، بما يدعم استمرارية الإنتاج على المدى الطويل.",
    quote: "من البذرة إلى العالم.",
  },
  expertise: {
    chapter: "04 — مجالات العمل",
    kicker: "مجالات عملنا",
    title: "مجالات العمل",
    lead:
      "نجمع بين الإنتاج الزراعي والتقنيات الحديثة والتصدير، ضمن منظومة تربط المزرعة بالأسواق العالمية.",
    linkLabel: "استكشف المجال",
    items: [
      {
        index: "01",
        title: "إدارة المزارع والإنتاج",
        capabilities: ["تجهيز الأرض", "إدارة المياه", "إدارة المحاصيل", "الإنتاج"],
        href: "#farm-management",
      },
      {
        index: "02",
        title: "الطائرات المسيّرة الزراعية",
        capabilities: ["المراقبة الجوية", "الرش الدقيق", "تحليل بيانات الحقول"],
        href: "#agricultural-drones",
      },
      {
        index: "03",
        title: "التكنولوجيا الزراعية وفلاحي",
        capabilities: ["المتابعة الميدانية", "تحليل البيانات", "دعم القرار الزراعي"],
        href: "#agritech",
      },
      {
        index: "04",
        title: "التصدير وسلاسل الإمداد",
        capabilities: ["الحصاد والتوريد", "التجهيز والجودة", "التعبئة والمناولة", "النقل والتوزيع"],
        href: "#export",
      },
    ],
    figure: {
      src: "/images/crops/dates.webp",
      alt: "أشجار نخيل التمر في مزرعة",
      width: 2464,
      height: 1760,
      caption: ["ADC / نخيل التمر", "فئات المحاصيل"],
    },
  },
  technology: {
    chapter: "05 — التكنولوجيا والابتكار",
    kicker: "التكنولوجيا في خدمة الزراعة.",
    title: "الابتكار الزراعي",
    lead:
      "نجمع الخبرة الزراعية والتقنيات الرقمية لفهم حالة الحقول واتخاذ قرارات تستند إلى البيانات.",
    groups: [
      {
        index: "05.01",
        label: "الأنظمة الجوية",
        items: [
          {
            index: "01",
            title: "المراقبة الجوية",
            description: "متابعة حالة المحاصيل والحقول من الجو.",
          },
          {
            index: "02",
            title: "الرش الدقيق",
            description: "استخدام الطائرات المسيّرة لدعم عمليات الرش الموجّه.",
          },
          {
            index: "03",
            title: "تحليل بيانات الحقول",
            description: "تحليل المشاهدات الجوية للاستفادة منها في إدارة الحقول.",
          },
        ],
      },
      {
        index: "05.02",
        label: "الزراعة الرقمية",
        items: [
          {
            index: "01",
            title: "المتابعة الميدانية",
            description: "ربط بيانات الحقول والملاحظات الميدانية بالمعلومات الزراعية.",
          },
          {
            index: "02",
            title: "تحليل البيانات",
            description: "تحليل البيانات الزراعية لتسهيل فهم حالة الحقول والمحاصيل.",
          },
          {
            index: "03",
            title: "دعم القرار الزراعي",
            description: "دعم اتخاذ القرارات بناءً على المعلومات المتاحة طوال الموسم الزراعي.",
          },
        ],
      },
    ],
    figure: {
      src: "/images/agritech/first-frame.avif",
      alt: "",
      width: 1584,
      height: 2816,
      caption: ["ADC / الزراعة الرقمية", "05.01 — DIGITAL AGRICULTURE"],
      decorative: true,
    },
  },
  values: {
    chapter: "06 — القيم والالتزامات",
    kicker: "ما نلتزم به",
    title: "قيمنا",
    items: [
      {
        index: "01",
        title: "الحفاظ على الموارد",
        description: "مراعاة التربة والمياه والموارد الطبيعية في تطوير الأنشطة الزراعية.",
      },
      {
        index: "02",
        title: "الابتكار الزراعي",
        description: "توظيف المعرفة والتقنيات الزراعية الحديثة لدعم اتخاذ القرارات.",
      },
      {
        index: "03",
        title: "التنمية على المدى الطويل",
        description:
          "تعزيز الروابط بين الإنتاج والجهات العاملة في القطاع والأسواق، بما يتجاوز موسمًا زراعيًا واحدًا.",
      },
    ],
  },
  international: {
    chapter: "07 — الطموح الدولي",
    kicker: "من الحقل إلى السوق",
    title: "من الحصاد إلى الأسواق العالمية.",
    statement:
      "نعمل على تنسيق مراحل التوريد والتجهيز والتعبئة والنقل لربط الإنتاج الزراعي بالأسواق.",
    steps: [
      {
        index: "01",
        title: "الحصاد والتوريد",
        description: "تنسيق توريد المحاصيل وفق احتياجات الأسواق.",
      },
      {
        index: "02",
        title: "التجهيز والجودة",
        description: "تجهيز المنتجات مع مراعاة متطلبات الجودة وتجانسها.",
      },
      {
        index: "03",
        title: "التعبئة والمناولة",
        description: "إعداد المنتجات المعبّأة للانتقال إلى مرحلة التوزيع.",
      },
      {
        index: "04",
        title: "النقل والتوزيع",
        description: "تنسيق نقل المنتجات من مناطق الإنتاج إلى الأسواق.",
      },
    ],
    figure: {
      src: "/images/export/packing.jpg",
      alt: "صورة توضيحية لمنشأة تعبئة المنتجات الزراعية",
      width: 2320,
      height: 1856,
      caption: ["ADC / سلسلة الإمداد", "من الحقل إلى السوق"],
    },
  },
  partnership: {
    chapter: "08 — الشراكة",
    kicker: "فرص التعاون",
    title: "لنعمل معًا",
    text: "تواصل معنا لمناقشة مشروعك الزراعي أو الاستفسار عن خدماتنا وفرص التعاون.",
    primary: { label: "ابدأ الحديث معنا.", href: "#contact" },
    secondary: { label: "تعرّف على مجالات عملنا", href: "#expertise" },
    figure: {
      src: "/images/crops/wheat.jpg",
      alt: "سنابل قمح ذهبية في حقل مزروع",
      width: 1856,
      height: 2320,
      caption: ["ADC / القمح", "فئات المحاصيل"],
    },
  },
};

const en: AboutContent = {
  meta: {
    title: "About ADC — Agricultural Development Company",
    description:
      "ADC connects agricultural production, precision technology and global markets into one integrated ecosystem.",
  },
  skip: "Skip to content",
  hero: {
    chapter: "01 — About ADC",
    kicker: "Agricultural Development Company",
    titleLines: ["Rooted in nature.", "Driven by expertise."],
    standfirst:
      "From the first stage of growth, we cultivate agricultural potential through expertise, technology and a global vision.",
    meta: ["ADC / CORPORATE", "From seed to world."],
    figure: {
      src: "/images/vision/land.jpg",
      alt: "Illustrative cultivated agricultural landscape",
      width: 3136,
      height: 1344,
      caption: ["ADC / LAND STUDY", "01 — CULTIVATED LAND"],
    },
  },
  contents: {
    label: "On this page",
    links: [
      { id: "presentation", index: "02", label: "Presentation" },
      { id: "mission", index: "03", label: "Mission & Vision" },
      { id: "expertise", index: "04", label: "Expertise" },
      { id: "technology", index: "05", label: "Technology & Innovation" },
      { id: "values", index: "06", label: "Values & Commitments" },
      { id: "international", index: "07", label: "International Ambition" },
      { id: "partnership", index: "08", label: "Partnership" },
    ],
  },
  presentation: {
    chapter: "02 — Presentation",
    kicker: "Who we are",
    titleLines: ["Agriculture.", "Connected."],
    paragraphs: [
      "We connect agricultural production, precision technology and global markets into one integrated ecosystem.",
      "From land preparation to harvest, we combine agricultural expertise, resource management and technology to guide every stage of production.",
    ],
    triad: [
      { index: "01", label: "Agriculture" },
      { index: "02", label: "Technology" },
      { index: "03", label: "Global Markets" },
    ],
    figure: {
      src: "/images/crops/olives.webp",
      alt: "Olive trees in an orchard",
      width: 2048,
      height: 2048,
      caption: ["ADC / OLIVE GROVES", "CROP FAMILIES"],
    },
  },
  mission: {
    chapter: "03 — Mission & Vision",
    kicker: "Direction",
    title: "Mission and vision",
    missionLabel: "Mission",
    mission:
      "We develop integrated agricultural solutions that grow value from the land to global markets.",
    visionLabel: "Vision",
    vision:
      "Our vision is to connect agricultural expertise, innovation and responsible resource management to create lasting value.",
    quote: "From seed to world.",
  },
  expertise: {
    chapter: "04 — Expertise",
    kicker: "Our fields of expertise",
    title: "Fields of expertise",
    lead:
      "We connect agricultural production, precision technology and global markets into one integrated ecosystem.",
    linkLabel: "Explore the domain",
    items: [
      {
        index: "01",
        title: "Farm Management & Production",
        capabilities: ["Land Preparation", "Water Management", "Crop Management", "Production"],
        href: "#farm-management",
      },
      {
        index: "02",
        title: "Agricultural Drones",
        capabilities: ["Aerial Monitoring", "Precision Spraying", "Field Intelligence"],
        href: "#agricultural-drones",
      },
      {
        index: "03",
        title: "Agritech & Filahi",
        capabilities: ["Connected Agriculture", "Digital Intelligence", "Smarter Decisions"],
        href: "#agritech",
      },
      {
        index: "04",
        title: "Export & Supply Chain",
        capabilities: ["Harvest & sourcing", "Quality & preparation", "Packaging & handling", "Logistics & markets"],
        href: "#export",
      },
    ],
    figure: {
      src: "/images/crops/dates.webp",
      alt: "Date palms in a cultivated plantation",
      width: 2464,
      height: 1760,
      caption: ["ADC / DATE PALMS", "CROP FAMILIES"],
    },
  },
  technology: {
    chapter: "05 — Technology & Innovation",
    kicker: "Technology in service of agriculture.",
    title: "Agricultural innovation",
    lead:
      "Bringing a new perspective to agriculture through aerial technology, targeted operations and intelligent field monitoring.",
    groups: [
      {
        index: "05.01",
        label: "Aerial systems",
        items: [
          {
            index: "01",
            title: "Aerial Monitoring",
            description: "Observe crop conditions and agricultural landscapes from a new perspective.",
          },
          {
            index: "02",
            title: "Precision Spraying",
            description: "Support targeted agricultural applications through aerial technology.",
          },
          {
            index: "03",
            title: "Field Intelligence",
            description: "Transform aerial observations into actionable agricultural insights.",
          },
        ],
      },
      {
        index: "05.02",
        label: "Digital agriculture",
        items: [
          {
            index: "01",
            title: "Connected Agriculture",
            description: "Connecting field observations and agricultural information.",
          },
          {
            index: "02",
            title: "Digital Intelligence",
            description: "Transforming agricultural data into meaningful insights.",
          },
          {
            index: "03",
            title: "Smarter Decisions",
            description: "Supporting informed decisions throughout the agricultural cycle.",
          },
        ],
      },
    ],
    figure: {
      src: "/images/agritech/first-frame.avif",
      alt: "",
      width: 1584,
      height: 2816,
      caption: ["ADC / DIGITAL AGRICULTURE", "05.01 — DIGITAL AGRICULTURE"],
      decorative: true,
    },
  },
  values: {
    chapter: "06 — Values & Commitments",
    kicker: "What we stand for",
    title: "Our values",
    items: [
      {
        index: "01",
        title: "Respect for the land",
        description: "Approaching agricultural development with attention to soil, water and natural resources.",
      },
      {
        index: "02",
        title: "Progress through innovation",
        description: "Bringing agricultural knowledge and technology together to support better decisions.",
      },
      {
        index: "03",
        title: "Long-term value",
        description:
          "Connecting production, people and markets with a perspective that looks beyond the next harvest.",
      },
    ],
  },
  international: {
    chapter: "07 — International Ambition",
    kicker: "From field to market",
    title: "From harvest to global markets.",
    statement:
      "Connecting agriculture with distribution through a coordinated supply chain, from the field to the market.",
    steps: [
      {
        index: "01",
        title: "Harvest & sourcing",
        description: "Connecting agricultural production with market requirements.",
      },
      {
        index: "02",
        title: "Quality & preparation",
        description: "Preparing products with attention to consistency and quality.",
      },
      {
        index: "03",
        title: "Packaging & handling",
        description: "Organizing products for the next stage of distribution.",
      },
      {
        index: "04",
        title: "Logistics & markets",
        description: "Coordinating the journey from production to market.",
      },
    ],
    figure: {
      src: "/images/export/packing.jpg",
      alt: "Illustrative agricultural produce packing facility",
      width: 2320,
      height: 1856,
      caption: ["ADC / SUPPLY CHAIN", "FIELD → MARKET"],
    },
  },
  partnership: {
    chapter: "08 — Partnership",
    kicker: "Partnership opportunities",
    title: "Let’s grow together.",
    text: "Tell us about your project, your ambitions or the opportunities you would like to explore.",
    primary: { label: "Start a conversation.", href: "#contact" },
    secondary: { label: "Explore our expertise", href: "#expertise" },
    figure: {
      src: "/images/crops/wheat.jpg",
      alt: "Golden wheat heads and curved rows of a wheat field",
      width: 1856,
      height: 2320,
      caption: ["ADC / WHEAT", "CROP FAMILIES"],
    },
  },
};

export const aboutContent: Record<Locale, AboutContent> = { ar, en };

/** Home anchors are resolved against the locale entry point. */
export function homePath(locale: Locale): string {
  return locale === "ar" ? "/" : "/en";
}

export function anchorHref(locale: Locale, hash: string): string {
  return `${homePath(locale)}${hash}`;
}
