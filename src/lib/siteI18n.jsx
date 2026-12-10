import { createContext, useContext, useEffect, useState } from "react"

const STORAGE_KEY = "rama_site_lang"

const SiteLanguageContext = createContext({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  isAmharic: false,
})

export function SiteLanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved === "am" ? "am" : "en"
    } catch {
      return "en"
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
    document.documentElement.lang = lang
    return () => {
      document.documentElement.lang = "en"
    }
  }, [lang])

  const toggleLang = () => setLang((prev) => (prev === "am" ? "en" : "am"))

  return (
    <SiteLanguageContext.Provider value={{ lang, setLang, toggleLang, isAmharic: lang === "am" }}>
      {children}
    </SiteLanguageContext.Provider>
  )
}

export function useSiteLang() {
  return useContext(SiteLanguageContext)
}

export const SITE_COPY = {
  en: {
    nav: {
      brand: "RAMA SOFTWARE",
      tagline: "Your Technology Partner",
      cta: "Book Consultation",
      links: [
        { label: "Home", href: "#home" },
        { label: "About", href: "#about" },
        { label: "Why Rama", href: "#why" },
        { label: "Services", href: "#services" },
        { label: "Solutions", href: "#erp" },
        { label: "Security", href: "#security" },
        { label: "Industries", href: "#industries" },
        { label: "Process", href: "#process" },
        { label: "Portfolio", href: "#portfolio" },
        { label: "Testimonials", href: "#testimonials" },
        { label: "Team", href: "#team" },
        { label: "Insights", href: "#insights" },
        { label: "Contact", href: "#contact" },
      ],
      pages: [
        { label: "Careers", to: "/#/careers" },
        { label: "Internships", to: "/#/internships" },
        { label: "News", to: "/#/news" },
        { label: "Events", to: "/#/events" },
        { label: "Privacy Policy", to: "/#/privacy-policy" },
        { label: "Terms of Service", to: "/#/terms-of-service" },
      ],
    },
    hero: {
      brand: "RAMA SOFTWARE",
      tagline: "Your Technology Partner",
      pill: "Enterprise software · Networks · Security",
      leadHighlight: "RAMA Software Your Technology Partner",
      leadRest: " — Delivering Innovative Digital Solutions for a Smarter Future",
      primaryCta: "Explore Our Solutions",
      secondaryCta: "Get Started",
      scroll: "Scroll",
      stats: [
        { value: 10, suffix: "+", label: "Years Vision" },
        { value: 150, suffix: "+", label: "Projects Delivered" },
        { value: 98, suffix: "%", label: "Client Satisfaction" },
        { value: 24, suffix: "/7", label: "Managed Support" },
      ],
    },
    trusted: {
      heading: "Trusted across regulated and mission-critical sectors",
      items: [
        "Banking Group",
        "Federal Agency",
        "Industrial Works",
        "Medical Network",
        "University",
        "Global NGO",
        "Logistics Co.",
      ],
    },
    about: {
      eyebrow: "About Rama",
      titleStart: "A technology partner built for ",
      titleAccent: "institutional trust",
      description:
        "Rama Software & IT Solutions designs, deploys and operates the systems that keep enterprises running, from ERP platforms and custom applications to structured networks, data centres and continuous security.",
      counterCaption: "Engineers, architects and security specialists",
      pillars: [
        {
          title: "Mission",
          body: "Deliver dependable enterprise software and infrastructure that make organisations faster, safer and measurably more efficient.",
        },
        {
          title: "Vision",
          body: "To be the reference technology partner for institutions that cannot afford to fail, regionally recognised, globally benchmarked.",
        },
        {
          title: "Values",
          body: "Engineering integrity, absolute confidentiality, transparent delivery and partnerships measured in decades, not projects.",
        },
      ],
      timeline: [
        { year: "2015", title: "Foundation", body: "Established as a specialist software and networking practice." },
        { year: "2018", title: "ERP Platform", body: "Launched our modular enterprise resource planning suite." },
        { year: "2021", title: "Security Division", body: "Added managed cybersecurity, SOC monitoring and compliance." },
        { year: "2024", title: "Cloud & AI", body: "Cloud-native modernisation and intelligent automation services." },
        { year: "2026", title: "Global Standard", body: "Serving enterprise clients across finance, health and government." },
      ],
    },
    why: {
      eyebrow: "Why Rama",
      titleStart: "Chosen where reliability is ",
      titleAccent: "non-negotiable",
      description: "Eight commitments that define how we engineer, deliver and support every engagement.",
      items: [
        { title: "Enterprise Quality", body: "Documented architecture, code review and QA gates on every release." },
        { title: "Reliable Support", body: "Named engineers, defined SLAs and 24/7 escalation paths." },
        { title: "Secure Systems", body: "Security designed in from day one, not bolted on afterwards." },
        { title: "Innovation", body: "Modern stacks, automation and AI applied where they create value." },
        { title: "Scalable Architecture", body: "Systems that grow from one branch to a national network." },
        { title: "Affordable Excellence", body: "Enterprise capability delivered with disciplined commercial sense." },
        { title: "Professional Team", body: "Certified developers, network and security engineers in one house." },
        { title: "Long-term Partnership", body: "Roadmaps, training and evolution long after go-live." },
      ],
    },
    services: {
      eyebrow: "Our Services",
      titleStart: "One partner across the ",
      titleAccent: "entire technology stack",
      description: "Software, infrastructure and security capabilities delivered by a single accountable team.",
      items: [
        { title: "Enterprise ERP Development", body: "Modular ERP tailored to your operating model." },
        { title: "Custom Software Development", body: "Bespoke platforms engineered around real workflows." },
        { title: "Web Applications", body: "Secure, high-performance portals and dashboards." },
        { title: "Desktop Applications", body: "Native and cross-platform business tools." },
        { title: "Mobile Apps", body: "iOS and Android apps for field and customer teams." },
        { title: "Network Infrastructure", body: "LAN, WAN, fibre and data-centre build-outs." },
        { title: "Cyber Security", body: "Assessment, hardening, monitoring and response." },
        { title: "Cloud Solutions", body: "Migration, cloud-native design and cost control." },
        { title: "Office Networking", body: "Wired and wireless networks that simply work." },
        { title: "VPN Solutions", body: "Encrypted site-to-site and remote access." },
        { title: "Database Design", body: "Modelling, tuning, replication and recovery." },
        { title: "Business Automation", body: "Workflow digitisation that removes manual effort." },
        { title: "IT Consulting", body: "Strategy, audits and technology roadmaps." },
        { title: "System Integration", body: "Connecting legacy and modern systems cleanly." },
        { title: "Maintenance & SLA", body: "Proactive maintenance with guaranteed response." },
        { title: "Training", body: "Structured enablement for teams and administrators." },
      ],
    },
    industries: {
      eyebrow: "Industries",
      titleStart: "Domain depth across ",
      titleAccent: "ten regulated sectors",
      description: "We speak the operational language of each industry we serve, and build to its compliance requirements.",
      items: [
        "Banking & Finance",
        "Government",
        "Healthcare",
        "Education",
        "Manufacturing",
        "Construction",
        "Logistics",
        "NGOs",
        "Retail",
        "Hospitality",
      ],
    },
    erp: {
      eyebrow: "ERP Solutions",
      titleStart: "One platform for ",
      titleAccent: "every business function",
      description:
        "A modular ERP suite that unifies finance, people, supply chain and customers under a single source of truth, deployed on your cloud or ours.",
      bullets: [
        "Role-based access with full audit trails",
        "Real-time consolidated reporting",
        "Multi-branch, multi-currency ready",
        "Open APIs for seamless integration",
      ],
      cta: "Request an ERP demo",
      modules: [
        "Finance",
        "HR",
        "Payroll",
        "Inventory",
        "Store",
        "Procurement",
        "CRM",
        "Sales",
        "POS",
        "Projects",
        "Fleet",
        "Attendance",
        "Reports",
        "Analytics",
      ],
    },
    network: {
      eyebrow: "Network & Infrastructure",
      titleStart: "Infrastructure engineered for ",
      titleAccent: "uninterrupted operations",
      description:
        "From structured cabling to redundant core switching and secure remote access, we design networks that stay up under real enterprise load.",
      items: [
        "Structured Cabling",
        "LAN Design",
        "WAN & SD-WAN",
        "Fiber Backbone",
        "Server Rooms",
        "Firewalls",
        "VPN Tunnels",
        "Cisco Stacks",
        "Fortinet",
        "Enterprise Wireless",
      ],
    },
    security: {
      eyebrow: "Cyber Security",
      titleStart: "Defence engineered into ",
      titleAccent: "every layer",
      description:
        "A managed security practice covering prevention, detection and response, so your board, regulators and customers stay confident.",
      items: [
        { title: "Next-Gen Firewall", body: "Segmented perimeters with deep packet inspection." },
        { title: "VPN & Remote Access", body: "Encrypted tunnels with MFA for every session." },
        { title: "Access Control", body: "Identity-first policies and least-privilege roles." },
        { title: "Encryption", body: "Data protected at rest, in transit and in backups." },
        { title: "Backup & Recovery", body: "Tested restore paths with defined RPO and RTO." },
        { title: "24/7 Monitoring", body: "Continuous log correlation and alerting." },
        { title: "Threat Detection", body: "Behavioural analytics and rapid containment." },
        { title: "Compliance Reporting", body: "Audit-ready evidence for regulators and boards." },
      ],
    },
    process: {
      eyebrow: "Our Process",
      titleStart: "A delivery method that removes ",
      titleAccent: "surprises",
      description:
        "Eight disciplined stages, transparent governance and a fixed point of accountability from first workshop to long-term support.",
      items: [
        { step: "01", title: "Discover", body: "Stakeholder workshops and operational audit." },
        { step: "02", title: "Planning", body: "Scope, architecture and delivery roadmap." },
        { step: "03", title: "Design", body: "UX, data models and system blueprints." },
        { step: "04", title: "Development", body: "Iterative builds with weekly demos." },
        { step: "05", title: "Testing", body: "Functional, load and penetration testing." },
        { step: "06", title: "Deployment", body: "Controlled cutover with rollback plans." },
        { step: "07", title: "Training", body: "Role-based enablement and documentation." },
        { step: "08", title: "Support", body: "SLA-backed operations and continuous improvement." },
      ],
    },
    projects: {
      eyebrow: "Featured Projects",
      titleStart: "Systems in production, ",
      titleAccent: "outcomes on record",
      description: "A selection of enterprise engagements across software, data and infrastructure.",
      items: [
        { tag: "ERP", title: "Group-wide ERP consolidation", body: "Unified finance, procurement and inventory across 14 branches.", metric: "-38% closing time" },
        { tag: "Healthcare", title: "Hospital information system", body: "Patient records, pharmacy and billing on a single secure platform.", metric: "120k patients" },
        { tag: "Education", title: "University management suite", body: "Admissions, academics and finance for a multi-campus institution.", metric: "22k students" },
        { tag: "Banking", title: "Core banking integration", body: "Secure middleware connecting legacy core to digital channels.", metric: "99.99% uptime" },
        { tag: "Manufacturing", title: "Production & MRP control", body: "Shop-floor tracking with live yield and wastage analytics.", metric: "+21% throughput" },
        { tag: "Retail", title: "Inventory & POS network", body: "Real-time stock visibility across warehouses and outlets.", metric: "60 outlets" },
        { tag: "HR", title: "Payroll & attendance platform", body: "Biometric attendance with automated statutory payroll.", metric: "8k employees" },
        { tag: "Infrastructure", title: "Campus network build", body: "Fibre backbone, core switching and enterprise wireless.", metric: "1,400 nodes" },
        { tag: "ERP", title: "Vector Advert & Manufacturing ERP", body: "Complete ERP system with HR, Store, Purchase, Frontdesk, Creative Product, Machine Operator, Marketing, Finishing, Finance, and Design modules.", metric: "Full ERP Suite", link: "https://vectoradvert.com/erp/" },
      ],
    },
    stats: [
      { value: 150, suffix: "+", label: "Projects Delivered" },
      { value: 80, suffix: "+", label: "Enterprise Clients" },
      { value: 6, suffix: "", label: "Countries Served" },
      { value: 120, suffix: "k+", label: "Support Hours" },
      { value: 40, suffix: "+", label: "Team Members" },
      { value: 98, suffix: "%", label: "Success Rate" },
    ],
    testimonials: {
      eyebrow: "Testimonials",
      titleStart: "What executive teams ",
      titleAccent: "tell us",
      items: [
        { quote: "Rama replaced five disconnected systems with one ERP. Month-end close went from three weeks to nine days.", name: "A. Mehari", role: "Group CFO, Regional Bank" },
        { quote: "Their security team found and closed gaps two audits had missed. We now sleep at night.", name: "S. Bekele", role: "CIO, National Health Network" },
        { quote: "The campus network they engineered has run without a single unplanned outage since handover.", name: "D. Alemu", role: "Director of IT, University" },
      ],
    },
    tech: {
      eyebrow: "Technology Stack",
      titleStart: "Proven tools, ",
      titleAccent: "deliberately chosen",
      description: "We standardise on technologies with long-term support, strong security posture and deep talent pools.",
    },
    team: {
      eyebrow: "Our People",
      titleStart: "Senior specialists, ",
      titleAccent: "one accountable team",
      description:
        "Architects, engineers and designers who have delivered mission-critical systems in demanding environments. We are always hiring exceptional talent.",
      items: [
        { name: "Chief Executive Officer", role: "Strategy & Client Partnership", initials: "CE" },
        { name: "Head of Engineering", role: "Software & ERP Delivery", initials: "HE" },
        { name: "Network Architect", role: "Infrastructure & Data Centres", initials: "NA" },
        { name: "Security Lead", role: "Cyber Defence & Compliance", initials: "SL" },
        { name: "Design Director", role: "UI/UX & Product Experience", initials: "DD" },
      ],
    },
    insights: {
      eyebrow: "Insights",
      titleStart: "Perspectives from our ",
      titleAccent: "practice leads",
      items: [
        { tag: "Cybersecurity", title: "Zero-trust is an operating model, not a product", read: "6 min read" },
        { tag: "ERP", title: "Why ERP programmes fail, and how to de-risk yours", read: "8 min read" },
        { tag: "Cloud", title: "A pragmatic path from data centre to hybrid cloud", read: "5 min read" },
        { tag: "AI", title: "Where automation actually pays back in the enterprise", read: "7 min read" },
        { tag: "Networking", title: "Designing campus networks for the next decade", read: "6 min read" },
        { tag: "Governance", title: "Building an IT roadmap your board will approve", read: "4 min read" },
      ],
    },
    faq: {
      eyebrow: "FAQ",
      titleStart: "Answers before you ",
      titleAccent: "ask",
      description: "The questions procurement, IT and finance teams raise most often.",
      items: [
        { q: "How do you price enterprise engagements?", a: "We scope in phases. Discovery is fixed-price, delivery is milestone-based, and support runs on an annual SLA, so budgets stay predictable." },
        { q: "Can your ERP integrate with our existing systems?", a: "Yes. Every module exposes documented APIs, and our integration team routinely connects legacy core systems, banking rails and third-party platforms." },
        { q: "Do you provide on-site support?", a: "We offer on-site, remote and hybrid support models with defined response times, named engineers and 24/7 escalation." },
        { q: "How do you handle data security and confidentiality?", a: "Signed NDAs, least-privilege access, encrypted environments, audited change control and independent penetration testing before every go-live." },
        { q: "Do you train our internal teams?", a: "Role-based training, administrator certification and full documentation are included in every delivery, with refresher sessions available annually." },
        { q: "What happens after deployment?", a: "You move into a managed lifecycle: monitoring, patching, quarterly reviews and a shared roadmap for future enhancements." },
      ],
    },
    cta: {
      title: "Ready to Transform Your Business?",
      description:
        "Speak with our solution architects about your ERP, infrastructure or security roadmap. No obligation, just a clear, expert assessment.",
    },
    contact: {
      fullName: "Full Name",
      fullNamePlaceholder: "Abebe Kebede",
      email: "Email",
      emailPlaceholder: "name@company.com",
      phone: "Phone (Optional)",
      phonePlaceholder: "+251 900 000 000",
      message: "Message",
      messagePlaceholder: "Tell us about your project...",
      submit: "Send Message",
      submitting: "Sending...",
      success: "Message sent successfully!",
      error: "Failed to send message. Please try again.",
    },
    footer: {
      brand: "RAMA SOFTWARE",
      tagline: "Your Technology Partner",
      summary:
        "RAMA Software Your Technology Partner — Enterprise software, network infrastructure and cybersecurity for organisations that cannot afford downtime.",
      cols: [
        { title: "Company", links: ["About", "Why Rama", "Our Process", "Careers", "Insights"], routes: [null, null, null, "#/careers", null] },
        { title: "Services", links: ["ERP Development", "Custom Software", "Cyber Security", "Cloud Solutions", "IT Consulting"], routes: [null, null, null, null, null] },
        { title: "Solutions", links: ["Finance Suite", "HR & Payroll", "Inventory & POS", "CRM & Sales", "Analytics"], routes: [null, null, null, null, null] },
        { title: "Industries", links: ["Banking", "Government", "Healthcare", "Education", "Manufacturing"], routes: [null, null, null, null, null] },
        { title: "Resources", links: ["Case Studies", "Documentation", "Support Portal", "Privacy Policy", "Terms of Service"], routes: [null, null, null, "#/privacy-policy", "#/terms-of-service"] },
      ],
      headOffice: "Head Office",
      headOfficeVal: "Bole Road, Addis Ababa, Ethiopia",
      email: "Email",
      phone: "Phone",
      website: "Website",
      copyright: "RAMA Software — Your Technology Partner. All rights reserved.",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
    },
  },
  am: {
    nav: {
      brand: "ራማ ሶፍትዌር",
      tagline: "የቴክኖሎጂ አጋርዎ",
      cta: "ምክክር ያግኙ",
      links: [
        { label: "መነሻ", href: "#home" },
        { label: "ስለ ራማ", href: "#about" },
        { label: "ለምን ራማ", href: "#why" },
        { label: "አገልግሎቶች", href: "#services" },
        { label: "መፍትሄዎች", href: "#erp" },
        { label: "ደህንነት", href: "#security" },
        { label: "ዘርፎች", href: "#industries" },
        { label: "ሂደት", href: "#process" },
        { label: "ፕሮጀክቶች", href: "#portfolio" },
        { label: "ምስክርነቶች", href: "#testimonials" },
        { label: "ቡድን", href: "#team" },
        { label: "ግንዛቤዎች", href: "#insights" },
        { label: "ያግኙን", href: "#contact" },
      ],
      pages: [
        { label: "ክፍት ቦታዎች", to: "/#/careers" },
        { label: "አፓረንት", to: "/#/internships" },
        { label: "ዜናዎች", to: "/#/news" },
        { label: "ዝግጅቶች", to: "/#/events" },
        { label: "የግላዊነት ፖሊሲ", to: "/#/privacy-policy" },
        { label: "የአገልግሎት ውሎች", to: "/#/terms-of-service" },
      ],
    },
    hero: {
      brand: "ራማ ሶፍትዌር",
      tagline: "የቴክኖሎጂ አጋርዎ",
      pill: "የድርጅት ሶፍትዌር · ኔትወርክ · የሳይበር ደህንነት",
      leadHighlight: "ራማ ሶፍትዌር የቴክኖሎጂ አጋርዎ",
      leadRest: " — ለብልህ የወደፊት ጊዜ ዘመናዊ ዲጂታል መፍትሄዎችን እናቀርባለን",
      primaryCta: "መፍትሄዎቻችንን ይመልከቱ",
      secondaryCta: "ዛሬ ይጀምሩ",
      scroll: "ወደ ታች",
      stats: [
        { value: 10, suffix: "+", label: "ዓመታት ራዕይ" },
        { value: 150, suffix: "+", label: "የተጠናቀቁ ፕሮጀክቶች" },
        { value: 98, suffix: "%", label: "የደንበኞች እርካታ" },
        { value: 24, suffix: "/7", label: "የማያቋርጥ ድጋፍ" },
      ],
    },
    trusted: {
      heading: "በቁጥጥር ስር ባሉና ወሳኝ ዘርፎች የታመነ",
      items: [
        "የባንክ ቡድን",
        "የፌዴራል ተቋም",
        "የኢንዱስትሪ ስራዎች",
        "የህክምና ኔትወርክ",
        "ዩኒቨርሲቲ",
        "ዓለም አቀፍ መንግስታዊ ያልሆነ ድርጅት",
        "የሎጂስቲክስ ኩባንያ",
      ],
    },
    about: {
      eyebrow: "ስለ ራማ",
      titleStart: "ለተቋማዊ እምነት የተገነባ ",
      titleAccent: "የቴክኖሎጂ አጋር",
      description:
        "ራማ ሶፍትዌር እና አይቲ ሶሉሽንስ ድርጅቶችን ያለማቋረጥ የሚያንቀሳቅሱ ስርዓቶችን ይነድፋል፣ ይተገብራል እንዲሁም ያስተዳድራል፤ ከERP መድረኮችና ብጁ መተግበሪያዎች እስከ የተደራጁ ኔትወርኮች፣ የመረጃ ማዕከላት እና ተከታታይ የሳይበር ደህንነት።",
      counterCaption: "መሐንዲሶች፣ አርክቴክቶች እና የደህንነት ባለሙያዎች",
      pillars: [
        {
          title: "ተልዕኮ",
          body: "ድርጅቶችን ፈጣን፣ ደህንነታቸው የተጠበቀ እና በሚለካ መልኩ ውጤታማ የሚያደርጉ አስተማማኝ የድርጅት ሶፍትዌሮችንና መሠረተ ልማቶችን ማቅረብ።",
        },
        {
          title: "ራዕይ",
          body: "ውድቀትን ለማይቀበሉ ተቋማት በክልሉ የታወቀና በዓለም አቀፍ ደረጃ የሚመዘን የቴክኖሎጂ አጋር መሆን።",
        },
        {
          title: "እሴቶች",
          body: "የምህንድስና ታማኝነት፣ ፍጹም ሚስጥራዊነት፣ ግልጽ አሰራር እና በአስርተ ዓመታት የሚለካ ዘላቂ አጋርነት።",
        },
      ],
      timeline: [
        { year: "2015", title: "ምስረታ", body: "በሶፍትዌር እና በኔትወርኪንግ ልዩ የሙያ አገልግሎት ተመሠረተ።" },
        { year: "2018", title: "የERP መድረክ", body: "ሞጁላር የሆነውን የድርጅት ሀብት እቅድ (ERP) ስርዓታችንን አስጀመርን።" },
        { year: "2021", title: "የደህንነት ክፍል", body: "የሚተዳደር የሳይበር ደህንነት፣ SOC ክትትል እና ተገዢነት አገልግሎት ተጨመረ።" },
        { year: "2024", title: "ክላውድ እና AI", body: "ክላውድ-ነክ ማዘመን እና ብልህ አውቶሜሽን አገልግሎቶች ተጀመሩ።" },
        { year: "2026", title: "ዓለም አቀፍ ደረጃ", body: "በፋይናንስ፣ በጤና እና በመንግስት ተቋማት ለሚገኙ ደንበኞች አገልግሎት መስጠት።" },
      ],
    },
    why: {
      eyebrow: "ለምን ራማ",
      titleStart: "አስተማማኝነት ",
      titleAccent: "ድርድር የማይደረግበት ምርጫ",
      description: "እያንዳንዱን ስራ እንዴት እንደምንነድፍ፣ እንደምናቀርብ እና እንደምንደግፍ የሚገልጹ ስምንት ቃል ኪዳኖች።",
      items: [
        { title: "የድርጅት ደረጃ ጥራት", body: "በእያንዳንዱ ስሪት የተሰነደ አርክቴክቸር፣ የኮድ ግምገማ እና የጥራት ቁጥጥር።" },
        { title: "አስተማማኝ ድጋፍ", body: "የተመደቡ መሐንዲሶች፣ ግልጽ SLA እና የ24/7 የድጋፍ አገልግሎት።" },
        { title: "ደህንነቱ የተጠበቀ ስርዓት", body: "ደህንነት ከመጀመሪያው ቀን ጀምሮ በስርዓቱ ውስጥ የተገነባ እንጂ በኋላ የተለጠፈ አይደለም።" },
        { title: "ፈጠራ", body: "እውነተኛ እሴት በሚፈጥሩበት ቦታ ዘመናዊ ቴክኖሎጂ፣ አውቶሜሽን እና AI እንጠቀማለን።" },
        { title: "ሊሰፋ የሚችል አርክቴክቸር", body: "ከአንድ ቅርንጫፍ እስከ ሀገር አቀፍ ኔትወርክ አብሮ የሚያድግ ስርዓት።" },
        { title: "ተመጣጣኝ የላቀ ጥራት", body: "የድርጅት አቅም በተመጣጣኝ እና ግልጽ የንግድ ዕቅድ የሚቀርብ።" },
        { title: "ብቁ ባለሙያ ቡድን", body: "የተረጋገጡ ገንቢዎች፣ የኔትወርክ እና የደህንነት መሐንዲሶች በአንድ ጣሪያ ስር።" },
        { title: "የረጅም ጊዜ አጋርነት", body: "ከስራ መጀመሪያ በኋላም የሚቀጥል እቅድ፣ ስልጠና እና ማሻሻያ።" },
      ],
    },
    services: {
      eyebrow: "አገልግሎቶቻችን",
      titleStart: "በሙሉ የቴክኖሎጂ መዋቅር ",
      titleAccent: "አንድ አስተማማኝ አጋር",
      description: "ሶፍትዌር፣ መሠረተ ልማት እና የደህንነት አቅሞች በአንድ ተጠያቂ ቡድን ይቀርባሉ።",
      items: [
        { title: "የድርጅት ERP ልማት", body: "ከድርጅትዎ የአሰራር ሞዴል ጋር የተጣጣመ ሞጁላር ERP።" },
        { title: "ብጁ ሶፍትዌር ልማት", body: "በእውነተኛ የስራ ፍሰት ላይ ተመስርተው የተገነቡ ልዩ መድረኮች።" },
        { title: "የድር መተግበሪያዎች", body: "ደህንነታቸው የተጠበቀ እና ፈጣን ፖርታሎችና ዳሽቦርዶች።" },
        { title: "የዴስክቶፕ መተግበሪያዎች", body: "ለቢሮ ስራ የሚሆኑ ፈጣን እና አስተማማኝ መሳሪያዎች።" },
        { title: "የሞባይል መተግበሪያዎች", body: "ለመስክ ቡድኖች እና ለደንበኞች የሚሆኑ የiOS እና Android መተግበሪያዎች።" },
        { title: "የኔትወርክ መሠረተ ልማት", body: "LAN፣ WAN፣ ፋይበር እና የመረጃ ማዕከል ግንባታ።" },
        { title: "የሳይበር ደህንነት", body: "ግምገማ፣ ማጠናከር፣ ክትትል እና ፈጣን ምላሽ።" },
        { title: "የክላውድ መፍትሄዎች", body: "ወደ ክላውድ ሽግግር፣ ክላውድ-ነክ ዲዛይን እና የወጪ ቁጥጥር።" },
        { title: "የቢሮ ኔትወርኪንግ", body: "ያለችግር የሚሰሩ በሽቦ እና ያለሽቦ (Wi-Fi) ኔትወርኮች።" },
        { title: "የVPN መፍትሄዎች", body: "የተመሰጠረ ከቅርንጫፍ ወደ ቅርንጫፍ እና የርቀት ግንኙነት።" },
        { title: "የዳታቤዝ ዲዛይን", body: "ሞዴሊንግ፣ ማፋጠን፣ መባዛት እና የመረጃ መልሶ ማግኛ።" },
        { title: "የንግድ አውቶሜሽን", body: "በእጅ የሚሰራ ድካምን የሚያስቀር የስራ ፍሰት ዲጂታላይዜሽን።" },
        { title: "የአይቲ አማካሪነት", body: "ስትራቴጂ፣ ኦዲት እና የቴክኖሎጂ ፍኖተ ካርታ።" },
        { title: "የስርዓት ውህደት", body: "ነባር እና ዘመናዊ ስርዓቶችን በንጽህና ማገናኘት።" },
        { title: "ጥገና እና SLA", body: "ዋስትና ያለው ፈጣን ምላሽ እና ቀጣይነት ያለው ጥገና።" },
        { title: "ስልጠና", body: "ለቡድኖች እና ለስርዓት አስተዳዳሪዎች የተደራጀ ስልጠና።" },
        
      ],
    },
    industries: {
      eyebrow: "ዘርፎች",
      titleStart: "በአስር ወሳኝ ዘርፎች ",
      titleAccent: "ጥልቅ የስራ ልምድ",
      description: "የምናገለግለውን የእያንዳንዱን ዘርፍ የስራ ቋንቋ እንረዳለን፣ ለህጋዊ መስፈርቶቹም ተስማሚ ስርዓት እንገነባለን።",
      items: [
        "ባንክ እና ፋይናንስ",
        "መንግስት",
        "ጤና አጠባበቅ",
        "ትምህርት",
        "ማምረቻ",
        "ግንባታ",
        "ሎጂስቲክስ",
        "መንግስታዊ ያልሆኑ ድርጅቶች",
        "ችርቻሮ ንግድ",
        "ሆቴል እና መስተንግዶ",
      ],
    },
    erp: {
      eyebrow: "የERP መፍትሄዎች",
      titleStart: "ለእያንዳንዱ የንግድ ክፍል ",
      titleAccent: "አንድ የተዋሃደ መድረክ",
      description:
        "ፋይናንስን፣ የሰው ሀብትን፣ የአቅርቦት ሰንሰለትን እና ደንበኞችን በአንድ እውነተኛ የመረጃ ምንጭ ስር የሚያዋህድ ሞጁላር የERP ስርዓት — በእርስዎ ክላውድ ወይም በእኛ።",
      bullets: [
        "በሚና ላይ የተመሰረተ ፈቃድ ከሙሉ የኦዲት መዝገብ ጋር",
        "በቅጽበት የተጠቃለለ ሪፖርት",
        "ለብዙ ቅርንጫፎች እና ለብዙ ምንዛሬዎች ዝግጁ",
        "ለቀላል ውህደት ክፍት APIዎች",
      ],
      cta: "የERP ማሳያ ይጠይቁ",
      modules: [
        "ፋይናንስ",
        "የሰው ሀብት (HR)",
        "ደመወዝ (Payroll)",
        "እቃ ቆጠራ",
        "መጋዘን",
        "ግዥ",
        "CRM",
        "ሽያጭ",
        "POS",
        "ፕሮጀክቶች",
        "ተሽከርካሪዎች",
        "መገኘት (Attendance)",
        "ሪፖርቶች",
        "ትንተና (Analytics)",
      ],
    },
    network: {
      eyebrow: "ኔትወርክ እና መሠረተ ልማት",
      titleStart: "ያለማቋረጥ እንዲሰራ የተነደፈ ",
      titleAccent: "የመሠረተ ልማት ኔትወርክ",
      description:
        "ከተደራጀ ኬብሊንግ እስከ ተደጋጋፊ ኮር ስዊቺንግ እና ደህንነቱ የተጠበቀ የርቀት ግንኙነት ድረስ በከፍተኛ የድርጅት ጫና ውስጥ ሳይቋረጡ የሚሰሩ ኔትወርኮችን እንገነባለን።",
      items: [
        "የተደራጀ ኬብሊንግ",
        "የLAN ዲዛይን",
        "WAN እና SD-WAN",
        "የፋይበር ጀርባ (Backbone)",
        "የሰርቨር ክፍሎች",
        "ፋየርዎሎች",
        "VPN ቱነሎች",
        "Cisco ስርዓቶች",
        "Fortinet",
        "የድርጅት ዋየርለስ",
      ],
    },
    security: {
      eyebrow: "የሳይበር ደህንነት",
      titleStart: "በእያንዳንዱ እርከን የተገነባ ",
      titleAccent: "ጠንካራ መከላከያ",
      description:
        "መከላከልን፣ መለየትን እና ምላሽ መስጠትን የሚሸፍን የሚተዳደር የደህንነት አገልግሎት — የስራ አመራርዎ፣ ተቆጣጣሪዎች እና ደንበኞችዎ በሙሉ እምነት እንዲኖራቸው።",
      items: [
        { title: "ዘመናዊ ፋየርዎል", body: "ጥልቅ የፓኬት ፍተሻ ያለው የተከፋፈለ የደህንነት አጥር።" },
        { title: "VPN እና የርቀት መዳረሻ", body: "ለእያንዳንዱ ግንኙነት በMFA የተጠበቀ የተመሰጠረ መስመር።" },
        { title: "የመዳረሻ ቁጥጥር", body: "በማንነት ላይ የተመሰረቱ ፖሊሲዎች እና ዝቅተኛ ፈቃድ ሚናዎች።" },
        { title: "ምስጠራ (Encryption)", body: "በማከማቻ፣ በዝውውር እና በመጠባበቂያ ቅጂ ላይ የተጠበቀ መረጃ።" },
        { title: "መጠባበቂያ እና መልሶ ማግኛ", body: "በተገለጸ RPO እና RTO የተፈተኑ የመልሶ ማግኛ መንገዶች።" },
        { title: "የ24/7 ክትትል", body: "ቀጣይነት ያለው የሎግ ትንተና እና ፈጣን ማንቂያ።" },
        { title: "የስጋት ልየታ", body: "የባህሪ ትንተና እና ፈጣን የስጋት መቆጣጠሪያ።" },
        { title: "የተገዢነት ሪፖርት", body: "ለተቆጣጣሪዎች እና ለቦርድ ዝግጁ የሆነ የኦዲት ማስረጃ።" },
      ],
    },
    process: {
      eyebrow: "የስራ ሂደታችን",
      titleStart: "ያልተጠበቁ ችግሮችን የሚያስወግድ ",
      titleAccent: "የአተገባበር ዘዴ",
      description:
        "ከመጀመሪያው ውይይት እስከ ረጅም ጊዜ ድጋፍ ድረስ ስምንት የተደራጁ ደረጃዎች፣ ግልጽ አስተዳደር እና የተረጋገጠ ተጠያቂነት።",
      items: [
        { step: "01", title: "ግኝት", body: "ከባለድርሻ አካላት ጋር ውይይት እና የአሰራር ግምገማ።" },
        { step: "02", title: "እቅድ", body: "ወሰን፣ አርክቴክቸር እና የአተገባበር ፍኖተ ካርታ።" },
        { step: "03", title: "ዲዛይን", body: "UX፣ የዳታ ሞዴሎች እና የስርዓት ንድፎች።" },
        { step: "04", title: "ልማት", body: "ሳምንታዊ ማሳያዎች ያሉት ተከታታይ ግንባታ።" },
        { step: "05", title: "ሙከራ", body: "የተግባር፣ የጫና እና የደህንነት ፍተሻዎች።" },
        { step: "06", title: "ማሰማራት", body: "መልሶ መመለሻ እቅድ ያለው የተቆጣጠረ ሽግግር።" },
        { step: "07", title: "ስልጠና", body: "በሚና ላይ የተመሰረተ ስልጠና እና ሰነዶች።" },
        { step: "08", title: "ድጋፍ", body: "በSLA የተደገፈ አሰራር እና ቀጣይነት ያለው ማሻሻያ።" },
      ],
    },
    projects: {
      eyebrow: "ተመራጭ ፕሮጀክቶች",
      titleStart: "በስራ ላይ ያሉ ስርዓቶች፣ ",
      titleAccent: "የተመዘገቡ ውጤቶች",
      description: "በሶፍትዌር፣ በዳታ እና በመሠረተ ልማት የተከናወኑ የድርጅት ፕሮጀክቶች ምርጫ።",
      items: [
        { tag: "ERP", title: "የቡድን-አቀፍ ERP ውህደት", body: "ፋይናንስን፣ ግዥን እና እቃ ቆጠራን በ14 ቅርንጫፎች አንድ አደረገ።", metric: "-38% የመዝጊያ ጊዜ" },
        { tag: "ጤና", title: "የሆስፒታል መረጃ ስርዓት", body: "የታካሚ መዝገቦች፣ ፋርማሲ እና ክፍያ በአንድ ደህንነቱ የተጠበቀ መድረክ።", metric: "120ሺ ታካሚዎች" },
        { tag: "ትምህርት", title: "የዩኒቨርሲቲ አስተዳደር ስርዓት", body: "ምዝገባ፣ ትምህርት እና ፋይናንስ ለብዙ ካምፓስ ተቋም።", metric: "22ሺ ተማሪዎች" },
        { tag: "ባንክ", title: "የኮር ባንኪንግ ውህደት", body: "ነባር ስርዓትን ከዲጂታል አገልግሎቶች ጋር የሚያገናኝ ደህንነቱ የተጠበቀ ሚድልዌር።", metric: "99.99% ቀጣይነት" },
        { tag: "ማምረቻ", title: "የምርት እና MRP ቁጥጥር", body: "የፋብሪካ ክትትል ከቀጥታ የምርት እና የብክነት ትንተና ጋር።", metric: "+21% ምርታማነት" },
        { tag: "ችርቻሮ", title: "የእቃ ቆጠራ እና POS ኔትወርክ", body: "በመጋዘኖች እና በመሸጫ ቦታዎች ላይ የቀጥታ የእቃ ክትትል።", metric: "60 መሸጫዎች" },
        { tag: "HR", title: "የደመወዝ እና የመገኘት መድረክ", body: "ባዮሜትሪክ የመገኘት ቁጥጥር ከራስ-ሰር የደመወዝ ስሌት ጋር።", metric: "8ሺ ሰራተኞች" },
        { tag: "መሠረተ ልማት", title: "የካምፓስ ኔትወርክ ግንባታ", body: "የፋይበር ጀርባ፣ ኮር ስዊቺንግ እና የድርጅት ዋየርለስ።", metric: "1,400 ነጥቦች" },
        { tag: "ERP", title: "Vector Advert እና የማምረቻ ERP", body: "HR፣ መጋዘን፣ ግዥ፣ እንግዳ መቀበያ፣ ዲዛይን፣ ማሽን ኦፕሬተር፣ ማርኬቲንግ እና ፋይናንስን ያካተተ ሙሉ ERP ስርዓት።", metric: "ሙሉ ERP ስርዓት", link: "https://vectoradvert.com/erp/" },
      ],
    },
    stats: [
      { value: 150, suffix: "+", label: "የተጠናቀቁ ፕሮጀክቶች" },
      { value: 80, suffix: "+", label: "የድርጅት ደንበኞች" },
      { value: 6, suffix: "", label: "የተገለገሉ ሀገራት" },
      { value: 120, suffix: "k+", label: "የድጋፍ ሰዓታት" },
      { value: 40, suffix: "+", label: "የቡድን አባላት" },
      { value: 98, suffix: "%", label: "የስኬት መጠን" },
    ],
    testimonials: {
      eyebrow: "ምስክርነቶች",
      titleStart: "የስራ አመራር ቡድኖች ",
      titleAccent: "ስለ እኛ የሚሉት",
      items: [
        { quote: "ራማ አምስት የተለያዩ ስርዓቶችን በአንድ ERP ተካ። የወር መዝጊያ ከሶስት ሳምንት ወደ ዘጠኝ ቀን ወረደ።", name: "አ. መሐሪ", role: "የቡድን CFO፣ ክልላዊ ባንክ" },
        { quote: "የደህንነት ቡድናቸው ሁለት ኦዲቶች ያላዩዋቸውን ክፍተቶች አግኝቶ ዘጋ። አሁን በሰላም እንተኛለን።", name: "ሰ. በቀለ", role: "CIO፣ ብሔራዊ የጤና ኔትወርክ" },
        { quote: "የገነቡት የካምፓስ ኔትወርክ ከርክክብ ጀምሮ አንድም ያልታሰበ መቋረጥ ሳያጋጥመው ሰርቷል።", name: "ዳ. ዓለሙ", role: "የአይቲ ዳይሬክተር፣ ዩኒቨርሲቲ" },
      ],
    },
    tech: {
      eyebrow: "የቴክኖሎጂ መሳሪያዎች",
      titleStart: "በጥንቃቄ የተመረጡ ",
      titleAccent: "የተረጋገጡ ቴክኖሎጂዎች",
      description: "የረጅም ጊዜ ድጋፍ፣ ጠንካራ ደህንነት እና ሰፊ የባለሙያ አቅም ያላቸውን ቴክኖሎጂዎች እንጠቀማለን።",
    },
    team: {
      eyebrow: "ሰራተኞቻችን",
      titleStart: "ከፍተኛ ባለሙያዎች፣ ",
      titleAccent: "አንድ ተጠያቂ ቡድን",
      description:
        "በአስቸጋሪ ሁኔታዎች ውስጥ ወሳኝ ስርዓቶችን ያቀረቡ አርክቴክቶች፣ መሐንዲሶች እና ዲዛይነሮች። ሁልጊዜም ብቁ ባለሙያዎችን እንቀጥራለን።",
      items: [
        { name: "ዋና ሥራ አስፈጻሚ", role: "ስትራቴጂ እና የደንበኛ አጋርነት", initials: "CE" },
        { name: "የምህንድስና ኃላፊ", role: "ሶፍትዌር እና የERP አቅርቦት", initials: "HE" },
        { name: "የኔትወርክ አርክቴክት", role: "መሠረተ ልማት እና የመረጃ ማዕከላት", initials: "NA" },
        { name: "የደህንነት መሪ", role: "የሳይበር መከላከያ እና ተገዢነት", initials: "SL" },
        { name: "የዲዛይን ዳይሬክተር", role: "UI/UX እና የምርት ልምድ", initials: "DD" },
      ],
    },
    insights: {
      eyebrow: "ግንዛቤዎች",
      titleStart: "ከባለሙያ መሪዎቻችን ",
      titleAccent: "የቀረቡ እይታዎች",
      items: [
        { tag: "የሳይበር ደህንነት", title: "ዜሮ-ትረስት የአሰራር ሞዴል እንጂ ምርት ብቻ አይደለም", read: "የ6 ደቂቃ ንባብ" },
        { tag: "ERP", title: "የERP ፕሮግራሞች ለምን ይከሽፋሉ? ስጋትንስ እንዴት መቀነስ ይቻላል?", read: "የ8 ደቂቃ ንባብ" },
        { tag: "ክላውድ", title: "ከመረጃ ማዕከል ወደ ሃይብሪድ ክላውድ የሚወስድ ተግባራዊ መንገድ", read: "የ5 ደቂቃ ንባብ" },
        { tag: "AI", title: "አውቶሜሽን በድርጅት ውስጥ በእውነት ትርፍ የሚያስገኝበት ቦታ", read: "የ7 ደቂቃ ንባብ" },
        { tag: "ኔትወርኪንግ", title: "ለሚቀጥሉት አስር ዓመታት የሚቆይ የካምፓስ ኔትወርክ መንደፍ", read: "የ6 ደቂቃ ንባብ" },
        { tag: "አስተዳደር", title: "ቦርድዎ የሚያጸድቀው የአይቲ ፍኖተ ካርታ መገንባት", read: "የ4 ደቂቃ ንባብ" },
      ],
    },
    faq: {
      eyebrow: "ተደጋጋሚ ጥያቄዎች",
      titleStart: "ከመጠየቅዎ በፊት ",
      titleAccent: "መልሶች",
      description: "የግዥ፣ የአይቲ እና የፋይናንስ ቡድኖች በብዛት የሚያነሷቸው ጥያቄዎች።",
      items: [
        { q: "የድርጅት ፕሮጀክቶችን ዋጋ እንዴት ትተምናላችሁ?", a: "በደረጃዎች እንከፍለዋለን። የግኝት ደረጃው ቋሚ ዋጋ አለው፣ ግንባታው በምዕራፍ ይከፈላል፣ ድጋፉ ደግሞ በዓመታዊ SLA ስለሚሆን በጀትዎ ተገማች ይሆናል።" },
        { q: "የእናንተ ERP ከነባር ስርዓቶቻችን ጋር መዋሃድ ይችላል?", a: "አዎ። እያንዳንዱ ሞጁል የተሰነደ API አለው፤ የውህደት ቡድናችንም ነባር ስርዓቶችን፣ የባንክ መስመሮችን እና ሌሎች መድረኮችን በቀላሉ ያገናኛል።" },
        { q: "በቦታው (On-site) ድጋፍ ትሰጣላችሁ?", a: "በቦታው፣ በርቀት እና በተቀላቀለ (Hybrid) መልኩ ግልጽ የምላሽ ጊዜ እና የ24/7 ድጋፍ እንሰጣለን።" },
        { q: "የመረጃ ደህንነትን እና ሚስጥራዊነትን እንዴት ትጠብቃላችሁ?", a: "የተፈረመ NDA፣ ዝቅተኛ ፈቃድ ቁጥጥር፣ የተመሰጠረ አካባቢ፣ የለውጥ ኦዲት እና ከስራ በፊት ገለልተኛ የደህንነት ፍተሻ እናደርጋለን።" },
        { q: "ለውስጥ ቡድናችን ስልጠና ትሰጣላችሁ?", a: "በሚና ላይ የተመሰረተ ስልጠና፣ የአስተዳዳሪ ማረጋገጫ እና ሙሉ ሰነድ በእያንዳንዱ ፕሮጀክት ውስጥ ይካተታል።" },
        { q: "ስርዓቱ ከተተገበረ በኋላ ምን ይሆናል?", a: "ወደ ቀጣይነት ያለው ክትትል፣ ማሻሻያ፣ የሩብ ዓመት ግምገማ እና የወደፊት ማሳደጊያ እቅድ ይሸጋገራሉ።" },
      ],
    },
    cta: {
      title: "ንግድዎን ለማሳደግ ዝግጁ ነዎት?",
      description:
        "ስለ ERP፣ መሠረተ ልማት ወይም የደህንነት እቅድዎ ከባለሙያ አርክቴክቶቻችን ጋር ይነጋገሩ። ያለ ምንም ግዴታ ግልጽ የሙያ ምክር ያግኙ።",
    },
    contact: {
      fullName: "ሙሉ ስም",
      fullNamePlaceholder: "አበበ ከበደ",
      email: "ኢሜይል",
      emailPlaceholder: "name@company.com",
      phone: "ስልክ (አማራጭ)",
      phonePlaceholder: "+251 900 000 000",
      message: "መልዕክት",
      messagePlaceholder: "ስለ ፕሮጀክትዎ ይንገሩን...",
      submit: "መልዕክት ላክ",
      submitting: "በመላክ ላይ...",
      success: "መልዕክትዎ በተሳካ ሁኔታ ተልኳል!",
      error: "መልዕክቱን መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
    },
    footer: {
      brand: "ራማ ሶፍትዌር",
      tagline: "የቴክኖሎጂ አጋርዎ",
      summary:
        "ራማ ሶፍትዌር የቴክኖሎጂ አጋርዎ — መቋረጥን ለማይቀበሉ ድርጅቶች የድርጅት ሶፍትዌር፣ የኔትወርክ መሠረተ ልማት እና የሳይበር ደህንነት።",
      cols: [
        { title: "ኩባንያ", links: ["ስለ እኛ", "ለምን ራማ", "የስራ ሂደታችን", "ክፍት ቦታዎች", "ግንዛቤዎች"], routes: [null, null, null, "#/careers", null] },
        { title: "አገልግሎቶች", links: ["የERP ልማት", "ብጁ ሶፍትዌር", "የሳይበር ደህንነት", "የክላውድ መፍትሄዎች", "የአይቲ አማካሪነት"], routes: [null, null, null, null, null] },
        { title: "መፍትሄዎች", links: ["የፋይናንስ ስርዓት", "HR እና ደመወዝ", "እቃ ቆጠራ እና POS", "CRM እና ሽያጭ", "ትንተና"], routes: [null, null, null, null, null] },
        { title: "ዘርፎች", links: ["ባንክ", "መንግስት", "ጤና", "ትምህርት", "ማምረቻ"], routes: [null, null, null, null, null] },
        { title: "መርጃዎች", links: ["የስኬት ታሪኮች", "ሰነዶች", "የድጋፍ ፖርታል", "የግላዊነት ፖሊሲ", "የአገልግሎት ውሎች"], routes: [null, null, null, "#/privacy-policy", "#/terms-of-service"] },
      ],
      headOffice: "ዋና ቢሮ",
      headOfficeVal: "ቦሌ መንገድ፣ አዲስ አበባ፣ ኢትዮጵያ",
      email: "ኢሜይል",
      phone: "ስልክ",
      website: "ድረ-ገጽ",
      copyright: "ራማ ሶፍትዌር — የቴክኖሎጂ አጋርዎ። መብቱ በህግ የተጠበቀ ነው።",
      privacy: "የግላዊነት ፖሊሲ",
      terms: "የአገልግሎት ውሎች",
    },
  },
}
