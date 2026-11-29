// Home page texts in English, Hindi and Telugu.
// The choice is shared with the citizen pages (frontend/assets/i18n.js) through localStorage "ns_lang".
// Wording for problem types, departments and statuses matches the citizen pages and the mobile app.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "hi" | "te";
export const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: "en", short: "EN", name: "English" },
  { code: "hi", short: "हि", name: "हिन्दी" },
  { code: "te", short: "తె", name: "తెలుగు" },
];

/** A title with one highlighted (serif) part: [before, highlighted, after]. */
type Title = readonly [string, string, string];

const en = {
  meta: {
    title: "CivicAI by NagarSeva · Report, track and resolve civic problems",
    skip: "Skip to content",
    language: "Language",
  },
  nav: {
    home: "CivicAI by NagarSeva, home",
    how: "How it works", routing: "AI routing", trust: "Privacy", departments: "For departments",
    staff: "Staff login", report: "Report", reportRest: " a problem", track: "Track my complaint",
    open: "Open menu", close: "Close menu",
  },
  states: { reported: "Reported", tracking: "In progress", resolved: "Resolved" },
  categories: [
    "Pothole / road damage", "Garbage pile", "Dead animal", "Blocked drain", "Sewage overflow", "Waterlogging",
    "Streetlight fault", "Open electric wire", "No water supply", "Water pipe leak", "Dirty water",
  ],
  categoriesLabel: "Problems you can report",
  depts: {
    ROADS: "Roads & Public Works", SANITATION: "Sanitation & Solid Waste", DRAINAGE: "Drainage & Sewerage",
    ELECTRICAL: "Electrical / Street Lighting", WATER_SUPPLY: "Water Supply", TRIAGE: "Triage Desk (a person reviews)",
  },
  hero: {
    badge: "Report · Track · Resolve",
    words: ["A", "smarter,", "cleaner,"],
    em: "better city.",
    lead: "Photograph the problem, drop a pin, say what's wrong in your own language. CivicAI sends it to the one department that owns it, and you can follow every step until it's fixed.",
    report: "Report a problem", track: "Track my complaint",
    tips: [
      { t: "Describe it", s: "Any language, or speak" },
      { t: "Add a photo", s: "One to three" },
      { t: "Drop a pin", s: "We find the ward" },
    ],
    scroll: "Scroll",
  },
  how: {
    crumb: "How it works",
    title: ["From your street to the ", "right desk", "."] as Title,
    lead: "No forms to fill, no office to find. The same three steps for every problem, from a pothole to a broken water pipe.",
    steps: [
      { title: "Report", lead: "Three things, one minute.",
        body: "Say what's wrong in any language, or tap the mic and speak. Add one to three photos and drop a pin. Sign in with Google, confirm your Aadhaar once, and you're done." },
      { title: "Track", lead: "One department owns it.",
        body: "AI reads your words and photo, works out the problem and the department, and checks whether a neighbour already reported it. You get a complaint ID and a live timeline." },
      { title: "Resolve", lead: "Proof, not promises.",
        body: "A field worker fixes it and uploads an after photo. You see before and after side by side. If it isn't really fixed, reopen it within seven days." },
    ],
    step: "Step",
  },
  screens: {
    photoDirty: "Garbage pile at a bus stop", photoClean: "Street after cleaning",
    report: { title: "Report a problem", s1: "1 · What's wrong", text: "Garbage has been piling up near the bus stop for 4 days. Very bad smell.", s2: "2 · Photo", s3: "3 · Where", submit: "Submit complaint" },
    track: {
      title: "My complaint", routed: "AI routed", cat: "Garbage pile", dept: "Department", deptV: "Sanitation",
      sev: "Severity", sevV: "Medium",
      steps: [
        { t: "Registered", s: "Sent to Sanitation" },
        { t: "Being checked", s: "Department confirmed it" },
        { t: "Worker assigned", s: "Field team on the way" },
        { t: "Fixed", s: "You'll see an after photo" },
      ],
      linked: "2 people nearby reported the same problem. Linked to this one.",
    },
    resolve: {
      title: "Fixed", before: "Before", after: "After", fixed: "Fixed",
      note: "“Area cleared and a new bin placed at the stop.”", dept: "Sanitation & Solid Waste",
      notFixed: "Not fixed properly?", reopen: "Reopen within 7 days",
    },
  },
  routing: {
    crumb: "AI routing",
    title: ["AI suggests. Rules decide. ", "People confirm.", ""] as Title,
    lead: "The AI never rejects a complaint. When it isn't sure, or the photo doesn't match the words, the complaint goes to a trained officer instead of a guess.",
    complaint: "Complaint", photo: "1 photo", gps: "GPS pin",
    analysis: "AI analysis", problem: "Problem", severity: "Severity", confidence: "Confidence",
    dup: "Same problem within 100 m?", checked: "Checked", threshold: "0.70 threshold",
    owner: "Exactly one owner", examples: "Examples", example: "Example",
    items: [
      { text: "Garbage piling up near the bus stop for 4 days. Very bad smell.", category: "Garbage pile", severity: "Medium", note: "Sent straight to the department" },
      { text: "Streetlight outside school gate not working since last week.", category: "Streetlight fault", severity: "High", note: "Sent straight to the department" },
      { text: "Something is wrong on the road near the temple, please check.", category: "Unclear", severity: "Medium", note: "Not sure, so an officer decides" },
    ],
  },
  trust: {
    crumb: "Privacy & trust",
    title: ["Built like a public service ", "should be", "."] as Title,
    lead: "Clear rules, written into the system rather than left to good intentions.",
    verified: "Verified ✓",
    items: [
      { title: "Your Aadhaar is never stored", body: "Sign in with Google and confirm your Aadhaar once. It is used only to check you're a real person; staff only ever see “Verified ✓”, never the number." },
      { title: "Photos stay private", body: "Only you and the department that owns the problem can open your photos. Hidden location data is removed." },
      { title: "Neighbours count", body: "Same problem within 100 m? Reports are joined into one, and more reporters raise its priority." },
      { title: "Every step on record", body: "Each change is logged with who did it and when. Nothing quietly disappears." },
      { title: "Exactly one owner", body: "Only the responsible department is alerted, so a complaint is never lost between offices." },
    ],
  },
  depDesk: {
    crumb: "For departments",
    title: ["A calm desk for the people ", "who fix things", "."] as Title,
    lead: "Department admins review and assign, field workers resolve from their phone, and senior officials see the whole city.",
    desk: "Drainage & Sewerage · Department desk", example: "Example",
    kpis: ["New", "Overdue", "In progress", "Fixed this week"],
    cols: ["Complaint", "Problem", "Severity", "Status", "Deadline"],
    rows: [
      { what: "Blocked drain", sev: "High", status: "New", sla: "46h left" },
      { what: "Sewage overflow", sev: "Critical", status: "In progress", sla: "9h left" },
      { what: "Waterlogging", sev: "Medium", status: "Assigned", sla: "2 days left" },
      { what: "Blocked drain", sev: "Low", status: "Fixed", sla: "On time" },
    ],
    features: [
      { t: "One inbox per department", s: "New, assigned, in progress and overdue, in tabs." },
      { t: "Deadlines that show", s: "Critical 24 h · High 48 h · Medium 72 h · Low 7 days." },
      { t: "Transfers with a reason", s: "Wrong desk? Request a transfer; triage approves it." },
      { t: "Central view for officials", s: "Every department, on time vs overdue, on one map." },
    ],
    staff: "Staff login →",
  },
  app: {
    crumb: "Mobile app",
    title: ["In your pocket, ", "in your language", "."] as Title,
    body: "The website and the CivicAI app speak three languages. Report a problem, follow it and reopen it from your phone or computer.",
    offlineT: "Works where signal doesn't",
    offlineB: "Field workers can start and finish jobs offline. The app sends them as soon as the phone is back online, and checks nothing changed first.",
  },
  cta: {
    badge: "Report · Track · Resolve",
    title: ["Seen something broken? ", "Tell the city.", ""] as Title,
    lead: "It takes a minute. Sign in with Google and confirm your Aadhaar once. After that, just report.",
    report: "Report a problem", track: "Track my complaint", logo: "CivicAI logo",
  },
  footer: {
    tagline: "A smarter, cleaner, better city.",
    citizens: "Citizens", staff: "Staff", about: "About",
    report: "Report a problem", track: "Track my complaint", privacy: "Privacy",
    staffLogin: "Staff login", forDepts: "For departments", how: "How it works", routing: "AI routing",
    line: "CivicAI by NagarSeva · Digital governance",
    demo: "Demo build: Aadhaar is checked for format only.",
  },
};

export type Strings = typeof en;

const hi: Strings = {
  meta: {
    title: "CivicAI by NagarSeva · नागरिक समस्याएँ दर्ज करें, देखें और हल कराएँ",
    skip: "मुख्य सामग्री पर जाएँ",
    language: "भाषा",
  },
  nav: {
    home: "CivicAI by NagarSeva, होम",
    how: "यह कैसे काम करता है", routing: "AI रूटिंग", trust: "गोपनीयता", departments: "विभागों के लिए",
    staff: "स्टाफ़ लॉगिन", report: "समस्या", reportRest: " दर्ज करें", track: "मेरी शिकायत देखें",
    open: "मेनू खोलें", close: "मेनू बंद करें",
  },
  states: { reported: "दर्ज", tracking: "काम जारी", resolved: "हल हुआ" },
  categories: [
    "गड्ढा / सड़क खराब", "कचरे का ढेर", "मरा हुआ जानवर", "नाली जाम", "सीवर ओवरफ़्लो", "जलभराव",
    "स्ट्रीटलाइट खराब", "खुला बिजली का तार", "पानी नहीं आ रहा", "पानी का पाइप लीक", "गंदा पानी",
  ],
  categoriesLabel: "आप ये समस्याएँ दर्ज कर सकते हैं",
  depts: {
    ROADS: "सड़क एवं लोक निर्माण", SANITATION: "स्वच्छता एवं ठोस कचरा", DRAINAGE: "नाली एवं सीवरेज",
    ELECTRICAL: "बिजली / स्ट्रीट लाइट", WATER_SUPPLY: "जल आपूर्ति", TRIAGE: "जाँच डेस्क (अधिकारी देखते हैं)",
  },
  hero: {
    badge: "दर्ज करें · देखें · हल कराएँ",
    words: ["एक", "स्मार्ट,", "साफ़,"],
    em: "बेहतर शहर",
    lead: "समस्या की फ़ोटो लें, नक्शे पर पिन लगाएँ, अपनी भाषा में बताएँ। CivicAI इसे उसी एक विभाग को भेजता है जिसकी यह ज़िम्मेदारी है, और ठीक होने तक आप हर कदम देख सकते हैं।",
    report: "समस्या दर्ज करें", track: "मेरी शिकायत देखें",
    tips: [
      { t: "बताइए", s: "किसी भी भाषा में, या बोलकर" },
      { t: "फ़ोटो जोड़ें", s: "एक से तीन" },
      { t: "पिन लगाएँ", s: "वार्ड हम ढूँढ लेंगे" },
    ],
    scroll: "नीचे देखें",
  },
  how: {
    crumb: "यह कैसे काम करता है",
    title: ["आपकी गली से ", "सही दफ़्तर", " तक।"] as Title,
    lead: "न कोई फ़ॉर्म, न दफ़्तर ढूँढना। गड्ढे से लेकर टूटे पानी के पाइप तक, हर समस्या के लिए वही तीन कदम।",
    steps: [
      { title: "दर्ज करें", lead: "तीन बातें, एक मिनट।",
        body: "किसी भी भाषा में बताइए, या माइक दबाकर बोलिए। एक से तीन फ़ोटो जोड़ें और पिन लगाएँ। Google से साइन इन करें, एक बार आधार की पुष्टि करें, बस हो गया।" },
      { title: "देखें", lead: "ज़िम्मेदार एक ही विभाग।",
        body: "AI आपके शब्द और फ़ोटो पढ़कर समस्या और विभाग तय करता है, और देखता है कि किसी पड़ोसी ने पहले से तो नहीं बताया। आपको शिकायत नंबर और लाइव टाइमलाइन मिलती है।" },
      { title: "हल कराएँ", lead: "वादे नहीं, सबूत।",
        body: "फ़ील्ड कर्मचारी इसे ठीक करके 'बाद' की फ़ोटो डालता है। आप पहले और बाद की फ़ोटो साथ-साथ देखते हैं। ठीक से नहीं हुआ तो सात दिन के अंदर फिर से खोलें।" },
    ],
    step: "कदम",
  },
  screens: {
    photoDirty: "बस स्टॉप पर कचरे का ढेर", photoClean: "सफ़ाई के बाद गली",
    report: { title: "समस्या दर्ज करें", s1: "1 · क्या गड़बड़ है", text: "बस स्टॉप के पास 4 दिन से कचरा जमा है। बहुत बदबू आ रही है।", s2: "2 · फ़ोटो", s3: "3 · कहाँ", submit: "शिकायत भेजें" },
    track: {
      title: "मेरी शिकायत", routed: "AI ने भेजा", cat: "कचरे का ढेर", dept: "विभाग", deptV: "स्वच्छता",
      sev: "गंभीरता", sevV: "मध्यम",
      steps: [
        { t: "दर्ज", s: "स्वच्छता विभाग को भेजी गई" },
        { t: "जाँच जारी", s: "विभाग ने पुष्टि की" },
        { t: "कर्मचारी नियुक्त", s: "फ़ील्ड टीम रास्ते में" },
        { t: "ठीक हुआ", s: "आपको 'बाद' की फ़ोटो दिखेगी" },
      ],
      linked: "पास के 2 लोगों ने यही समस्या बताई। इसी से जोड़ दी गई।",
    },
    resolve: {
      title: "ठीक हुआ", before: "पहले", after: "बाद में", fixed: "ठीक हुआ",
      note: "“जगह साफ़ की और स्टॉप पर नया कूड़ेदान लगाया।”", dept: "स्वच्छता एवं ठोस कचरा",
      notFixed: "ठीक से नहीं हुआ?", reopen: "7 दिन के अंदर फिर खोलें",
    },
  },
  routing: {
    crumb: "AI रूटिंग",
    title: ["AI सुझाता है। नियम तय करते हैं। ", "लोग पुष्टि करते हैं।", ""] as Title,
    lead: "AI कभी कोई शिकायत अस्वीकार नहीं करता। जब वह पक्का न हो, या फ़ोटो शब्दों से मेल न खाए, तो शिकायत अंदाज़े की जगह एक प्रशिक्षित अधिकारी के पास जाती है।",
    complaint: "शिकायत", photo: "1 फ़ोटो", gps: "GPS पिन",
    analysis: "AI जाँच", problem: "समस्या", severity: "गंभीरता", confidence: "भरोसा",
    dup: "100 मीटर में यही समस्या?", checked: "जाँचा गया", threshold: "0.70 सीमा",
    owner: "ज़िम्मेदार एक ही", examples: "उदाहरण", example: "उदाहरण",
    items: [
      { text: "बस स्टॉप के पास 4 दिन से कचरा जमा है। बहुत बदबू आ रही है।", category: "कचरे का ढेर", severity: "मध्यम", note: "सीधे विभाग को भेजा गया" },
      { text: "स्कूल गेट के बाहर की स्ट्रीटलाइट पिछले हफ़्ते से बंद है।", category: "स्ट्रीटलाइट खराब", severity: "अधिक", note: "सीधे विभाग को भेजा गया" },
      { text: "मंदिर के पास सड़क पर कुछ गड़बड़ है, कृपया देखें।", category: "साफ़ नहीं", severity: "मध्यम", note: "पक्का नहीं, इसलिए अधिकारी तय करेंगे" },
    ],
  },
  trust: {
    crumb: "गोपनीयता और भरोसा",
    title: ["वैसा ही बना, जैसी एक जन सेवा ", "होनी चाहिए", "।"] as Title,
    lead: "साफ़ नियम, जो अच्छी नीयत पर छोड़ने की बजाय सिस्टम में ही लिखे गए हैं।",
    verified: "सत्यापित ✓",
    items: [
      { title: "आपका आधार कभी नहीं रखा जाता", body: "Google से साइन इन करें और एक बार आधार की पुष्टि करें। इसका उपयोग केवल यह जाँचने के लिए होता है कि आप असली व्यक्ति हैं; कर्मचारियों को केवल “सत्यापित ✓” दिखता है, नंबर कभी नहीं।" },
      { title: "फ़ोटो निजी रहती हैं", body: "आपकी फ़ोटो केवल आप और ज़िम्मेदार विभाग खोल सकते हैं। फ़ोटो में छिपी लोकेशन जानकारी हटा दी जाती है।" },
      { title: "पड़ोसियों की गिनती होती है", body: "100 मीटर में यही समस्या? शिकायतें एक में जोड़ दी जाती हैं, और ज़्यादा लोग बताएँ तो प्राथमिकता बढ़ती है।" },
      { title: "हर कदम दर्ज", body: "हर बदलाव इस जानकारी के साथ दर्ज होता है कि किसने और कब किया। कुछ भी चुपचाप गायब नहीं होता।" },
      { title: "ज़िम्मेदार एक ही", body: "केवल ज़िम्मेदार विभाग को सूचना जाती है, इसलिए शिकायत दफ़्तरों के बीच कभी नहीं खोती।" },
    ],
  },
  depDesk: {
    crumb: "विभागों के लिए",
    title: ["काम ठीक करने वालों के लिए ", "एक शांत डेस्क", "।"] as Title,
    lead: "विभाग के अधिकारी जाँचते और काम सौंपते हैं, फ़ील्ड कर्मचारी फ़ोन से काम पूरा करते हैं, और वरिष्ठ अधिकारी पूरा शहर देखते हैं।",
    desk: "नाली एवं सीवरेज · विभाग डेस्क", example: "उदाहरण",
    kpis: ["नई", "देर से", "काम जारी", "इस हफ़्ते ठीक"],
    cols: ["शिकायत", "समस्या", "गंभीरता", "स्थिति", "समय सीमा"],
    rows: [
      { what: "नाली जाम", sev: "अधिक", status: "नई", sla: "46 घंटे बाकी" },
      { what: "सीवर ओवरफ़्लो", sev: "गंभीर", status: "काम जारी", sla: "9 घंटे बाकी" },
      { what: "जलभराव", sev: "मध्यम", status: "सौंपी गई", sla: "2 दिन बाकी" },
      { what: "नाली जाम", sev: "कम", status: "ठीक हुई", sla: "समय पर" },
    ],
    features: [
      { t: "हर विभाग का एक इनबॉक्स", s: "नई, सौंपी गई, काम जारी और देर वाली, अलग-अलग टैब में।" },
      { t: "दिखती हुई समय सीमा", s: "गंभीर 24 घं · अधिक 48 घं · मध्यम 72 घं · कम 7 दिन।" },
      { t: "कारण के साथ ट्रांसफ़र", s: "गलत डेस्क? ट्रांसफ़र माँगें; जाँच डेस्क मंज़ूरी देता है।" },
      { t: "अधिकारियों के लिए केंद्रीय दृश्य", s: "हर विभाग, समय पर बनाम देर से, एक नक्शे पर।" },
    ],
    staff: "स्टाफ़ लॉगिन →",
  },
  app: {
    crumb: "मोबाइल ऐप",
    title: ["आपकी जेब में, ", "आपकी भाषा में", "।"] as Title,
    body: "वेबसाइट और CivicAI ऐप तीन भाषाओं में हैं। फ़ोन या कंप्यूटर से समस्या दर्ज करें, उसे देखें और फिर से खोलें।",
    offlineT: "जहाँ सिग्नल नहीं, वहाँ भी",
    offlineB: "फ़ील्ड कर्मचारी बिना इंटरनेट के काम शुरू और पूरा कर सकते हैं। फ़ोन ऑनलाइन होते ही ऐप उन्हें भेज देता है, और पहले जाँचता है कि कुछ बदला तो नहीं।",
  },
  cta: {
    badge: "दर्ज करें · देखें · हल कराएँ",
    title: ["कुछ टूटा दिखा? ", "शहर को बताइए।", ""] as Title,
    lead: "बस एक मिनट लगता है। Google से साइन इन करें और एक बार आधार की पुष्टि करें। उसके बाद बस समस्या दर्ज करें।",
    report: "समस्या दर्ज करें", track: "मेरी शिकायत देखें", logo: "CivicAI लोगो",
  },
  footer: {
    tagline: "एक स्मार्ट, साफ़, बेहतर शहर।",
    citizens: "नागरिक", staff: "स्टाफ़", about: "जानकारी",
    report: "समस्या दर्ज करें", track: "मेरी शिकायत देखें", privacy: "गोपनीयता",
    staffLogin: "स्टाफ़ लॉगिन", forDepts: "विभागों के लिए", how: "यह कैसे काम करता है", routing: "AI रूटिंग",
    line: "CivicAI by NagarSeva · डिजिटल शासन",
    demo: "डेमो बिल्ड: आधार केवल फ़ॉर्मेट के लिए जाँचा जाता है।",
  },
};

const te: Strings = {
  meta: {
    title: "CivicAI by NagarSeva · పౌర సమస్యలను నమోదు చేయండి, చూడండి, పరిష్కరించుకోండి",
    skip: "ప్రధాన విషయానికి వెళ్లండి",
    language: "భాష",
  },
  nav: {
    home: "CivicAI by NagarSeva, హోమ్",
    how: "ఇది ఎలా పనిచేస్తుంది", routing: "AI రూటింగ్", trust: "గోప్యత", departments: "విభాగాల కోసం",
    staff: "సిబ్బంది లాగిన్", report: "సమస్య", reportRest: " నమోదు", track: "నా ఫిర్యాదు చూడండి",
    open: "మెనూ తెరవండి", close: "మెనూ మూసివేయండి",
  },
  states: { reported: "నమోదైంది", tracking: "పని జరుగుతోంది", resolved: "పరిష్కారమైంది" },
  categories: [
    "గుంత / రోడ్డు పాడైంది", "చెత్త కుప్ప", "చనిపోయిన జంతువు", "మురుగు కాలువ మూసుకుపోయింది", "మురుగు నీరు పొంగుతోంది",
    "నీరు నిలిచిపోయింది", "వీధి దీపం పనిచేయడం లేదు", "తెగిన విద్యుత్ తీగ", "నీటి సరఫరా లేదు", "నీటి పైపు లీక్", "మురికి నీరు",
  ],
  categoriesLabel: "మీరు నమోదు చేయగల సమస్యలు",
  depts: {
    ROADS: "రోడ్లు & ప్రజా పనులు", SANITATION: "పారిశుద్ధ్యం & ఘన వ్యర్థాలు", DRAINAGE: "డ్రైనేజీ & మురుగునీరు",
    ELECTRICAL: "విద్యుత్ / వీధి దీపాలు", WATER_SUPPLY: "నీటి సరఫరా", TRIAGE: "పరిశీలన డెస్క్ (అధికారి చూస్తారు)",
  },
  hero: {
    badge: "నమోదు · పర్యవేక్షణ · పరిష్కారం",
    words: ["మరింత", "తెలివైన,", "శుభ్రమైన,"],
    em: "మెరుగైన నగరం.",
    lead: "సమస్య ఫోటో తీయండి, మ్యాప్‌పై పిన్ పెట్టండి, మీ భాషలోనే చెప్పండి. CivicAI దాన్ని బాధ్యత ఉన్న ఒక్క విభాగానికే పంపుతుంది, సరిచేసే వరకు ప్రతి అడుగు మీరు చూడవచ్చు.",
    report: "సమస్యను నమోదు చేయండి", track: "నా ఫిర్యాదు చూడండి",
    tips: [
      { t: "చెప్పండి", s: "ఏ భాషలోనైనా, లేదా మాట్లాడి" },
      { t: "ఫోటో జోడించండి", s: "ఒకటి నుండి మూడు" },
      { t: "పిన్ పెట్టండి", s: "వార్డును మేమే కనుగొంటాం" },
    ],
    scroll: "కిందకు",
  },
  how: {
    crumb: "ఇది ఎలా పనిచేస్తుంది",
    title: ["మీ వీధి నుండి ", "సరైన కార్యాలయానికి", "."] as Title,
    lead: "ఫారాలు నింపనక్కర్లేదు, కార్యాలయం వెతకనక్కర్లేదు. గుంత నుండి పగిలిన నీటి పైపు వరకు, ప్రతి సమస్యకూ అవే మూడు అడుగులు.",
    steps: [
      { title: "నమోదు", lead: "మూడు విషయాలు, ఒక నిమిషం.",
        body: "ఏ భాషలోనైనా చెప్పండి, లేదా మైక్ నొక్కి మాట్లాడండి. ఒకటి నుండి మూడు ఫోటోలు జోడించి పిన్ పెట్టండి. Googleతో సైన్ ఇన్ చేసి, ఒక్కసారి ఆధార్ నిర్ధారించండి, అంతే." },
      { title: "పర్యవేక్షణ", lead: "బాధ్యత ఒక్క విభాగానిదే.",
        body: "AI మీ మాటలు, ఫోటో చదివి సమస్యను, విభాగాన్ని నిర్ణయిస్తుంది, ఇరుగుపొరుగు ఇప్పటికే చెప్పారేమో చూస్తుంది. మీకు ఫిర్యాదు నంబర్, లైవ్ టైమ్‌లైన్ వస్తాయి." },
      { title: "పరిష్కారం", lead: "హామీలు కాదు, రుజువు.",
        body: "ఫీల్డ్ సిబ్బంది సరిచేసి 'తర్వాతి' ఫోటో అప్‌లోడ్ చేస్తారు. ముందు, తర్వాత ఫోటోలు పక్కపక్కనే చూస్తారు. సరిగ్గా సరిచేయకపోతే ఏడు రోజుల్లో మళ్లీ తెరవండి." },
    ],
    step: "అడుగు",
  },
  screens: {
    photoDirty: "బస్ స్టాప్ దగ్గర చెత్త కుప్ప", photoClean: "శుభ్రం చేసిన తర్వాత వీధి",
    report: { title: "సమస్యను నమోదు చేయండి", s1: "1 · సమస్య ఏమిటి", text: "బస్ స్టాప్ దగ్గర 4 రోజులుగా చెత్త పేరుకుపోయింది. చాలా దుర్వాసన వస్తోంది.", s2: "2 · ఫోటో", s3: "3 · ఎక్కడ", submit: "ఫిర్యాదు పంపండి" },
    track: {
      title: "నా ఫిర్యాదు", routed: "AI పంపింది", cat: "చెత్త కుప్ప", dept: "విభాగం", deptV: "పారిశుద్ధ్యం",
      sev: "తీవ్రత", sevV: "మధ్యస్థం",
      steps: [
        { t: "నమోదైంది", s: "పారిశుద్ధ్య విభాగానికి పంపాం" },
        { t: "పరిశీలనలో ఉంది", s: "విభాగం నిర్ధారించింది" },
        { t: "సిబ్బందిని నియమించారు", s: "ఫీల్డ్ బృందం వస్తోంది" },
        { t: "సరిచేశారు", s: "మీకు 'తర్వాతి' ఫోటో కనిపిస్తుంది" },
      ],
      linked: "దగ్గరలోని 2 మంది ఇదే సమస్య చెప్పారు. దీనికే జోడించాం.",
    },
    resolve: {
      title: "సరిచేశారు", before: "ముందు", after: "తర్వాత", fixed: "సరిచేశారు",
      note: "“ప్రాంతం శుభ్రం చేసి, స్టాప్ దగ్గర కొత్త చెత్త డబ్బా పెట్టాం.”", dept: "పారిశుద్ధ్యం & ఘన వ్యర్థాలు",
      notFixed: "సరిగ్గా సరిచేయలేదా?", reopen: "7 రోజుల్లో మళ్లీ తెరవండి",
    },
  },
  routing: {
    crumb: "AI రూటింగ్",
    title: ["AI సూచిస్తుంది. నియమాలు నిర్ణయిస్తాయి. ", "మనుషులు నిర్ధారిస్తారు.", ""] as Title,
    lead: "AI ఎప్పుడూ ఫిర్యాదును తిరస్కరించదు. ఖచ్చితంగా తెలియనప్పుడు, లేదా ఫోటో మాటలతో సరిపోలనప్పుడు, ఊహించే బదులు శిక్షణ పొందిన అధికారికి పంపుతుంది.",
    complaint: "ఫిర్యాదు", photo: "1 ఫోటో", gps: "GPS పిన్",
    analysis: "AI విశ్లేషణ", problem: "సమస్య", severity: "తీవ్రత", confidence: "నమ్మకం",
    dup: "100 మీటర్లలో ఇదే సమస్య?", checked: "తనిఖీ చేశాం", threshold: "0.70 పరిమితి",
    owner: "బాధ్యత ఒక్కరిదే", examples: "ఉదాహరణలు", example: "ఉదాహరణ",
    items: [
      { text: "బస్ స్టాప్ దగ్గర 4 రోజులుగా చెత్త పేరుకుపోయింది. చాలా దుర్వాసన వస్తోంది.", category: "చెత్త కుప్ప", severity: "మధ్యస్థం", note: "నేరుగా విభాగానికి పంపాం" },
      { text: "స్కూల్ గేటు బయట వీధి దీపం గత వారం నుండి పనిచేయడం లేదు.", category: "వీధి దీపం పనిచేయడం లేదు", severity: "ఎక్కువ", note: "నేరుగా విభాగానికి పంపాం" },
      { text: "గుడి దగ్గర రోడ్డుపై ఏదో సమస్య ఉంది, దయచేసి చూడండి.", category: "స్పష్టంగా లేదు", severity: "మధ్యస్థం", note: "ఖచ్చితంగా తెలియదు, కాబట్టి అధికారి నిర్ణయిస్తారు" },
    ],
  },
  trust: {
    crumb: "గోప్యత & నమ్మకం",
    title: ["ప్రజా సేవ ఎలా ఉండాలో ", "అలాగే", " నిర్మించాం."] as Title,
    lead: "మంచి ఉద్దేశాలకు వదిలేయకుండా, వ్యవస్థలోనే రాసిన స్పష్టమైన నియమాలు.",
    verified: "ధృవీకరించబడింది ✓",
    items: [
      { title: "మీ ఆధార్ ఎప్పుడూ దాచుకోము", body: "Googleతో సైన్ ఇన్ చేసి ఒక్కసారి ఆధార్ నిర్ధారించండి. మీరు నిజమైన వ్యక్తి అని చూడటానికి మాత్రమే వాడతాం; సిబ్బందికి “ధృవీకరించబడింది ✓” మాత్రమే కనిపిస్తుంది, నంబర్ ఎప్పుడూ కాదు." },
      { title: "ఫోటోలు గోప్యంగా ఉంటాయి", body: "మీ ఫోటోలను మీరు, బాధ్యత ఉన్న విభాగం మాత్రమే తెరవగలరు. ఫోటోలో దాగి ఉన్న లొకేషన్ సమాచారం తొలగిస్తాం." },
      { title: "ఇరుగుపొరుగు లెక్కలోకి వస్తారు", body: "100 మీటర్లలో ఇదే సమస్య? ఫిర్యాదులు ఒక్కటిగా కలుపుతాం, ఎక్కువ మంది చెబితే ప్రాధాన్యత పెరుగుతుంది." },
      { title: "ప్రతి అడుగు నమోదు", body: "ప్రతి మార్పు ఎవరు, ఎప్పుడు చేశారో నమోదవుతుంది. ఏదీ నిశ్శబ్దంగా మాయం కాదు." },
      { title: "బాధ్యత ఒక్కరిదే", body: "బాధ్యత ఉన్న విభాగానికి మాత్రమే సమాచారం వెళ్తుంది, కాబట్టి ఫిర్యాదు కార్యాలయాల మధ్య ఎప్పుడూ తప్పిపోదు." },
    ],
  },
  depDesk: {
    crumb: "విభాగాల కోసం",
    title: ["సమస్యలు సరిచేసే వారికి ", "ప్రశాంతమైన డెస్క్", "."] as Title,
    lead: "విభాగ అధికారులు పరిశీలించి పని అప్పగిస్తారు, ఫీల్డ్ సిబ్బంది ఫోన్ నుండే పూర్తి చేస్తారు, సీనియర్ అధికారులు నగరం మొత్తం చూస్తారు.",
    desk: "డ్రైనేజీ & మురుగునీరు · విభాగ డెస్క్", example: "ఉదాహరణ",
    kpis: ["కొత్తవి", "ఆలస్యమైనవి", "జరుగుతున్నవి", "ఈ వారం సరిచేసినవి"],
    cols: ["ఫిర్యాదు", "సమస్య", "తీవ్రత", "స్థితి", "గడువు"],
    rows: [
      { what: "మురుగు కాలువ మూసుకుపోయింది", sev: "ఎక్కువ", status: "కొత్తది", sla: "46 గం. మిగిలింది" },
      { what: "మురుగు నీరు పొంగుతోంది", sev: "అత్యవసరం", status: "జరుగుతోంది", sla: "9 గం. మిగిలింది" },
      { what: "నీరు నిలిచిపోయింది", sev: "మధ్యస్థం", status: "అప్పగించారు", sla: "2 రోజులు మిగిలాయి" },
      { what: "మురుగు కాలువ మూసుకుపోయింది", sev: "తక్కువ", status: "సరిచేశారు", sla: "సమయానికి" },
    ],
    features: [
      { t: "ప్రతి విభాగానికి ఒక ఇన్‌బాక్స్", s: "కొత్తవి, అప్పగించినవి, జరుగుతున్నవి, ఆలస్యమైనవి, వేర్వేరు ట్యాబ్‌లలో." },
      { t: "కనిపించే గడువులు", s: "అత్యవసరం 24 గం · ఎక్కువ 48 గం · మధ్యస్థం 72 గం · తక్కువ 7 రోజులు." },
      { t: "కారణంతో బదిలీ", s: "తప్పు డెస్క్? బదిలీ అడగండి; పరిశీలన డెస్క్ ఆమోదిస్తుంది." },
      { t: "అధికారులకు కేంద్ర వీక్షణ", s: "ప్రతి విభాగం, సమయానికి vs ఆలస్యం, ఒకే మ్యాప్‌పై." },
    ],
    staff: "సిబ్బంది లాగిన్ →",
  },
  app: {
    crumb: "మొబైల్ యాప్",
    title: ["మీ జేబులో, ", "మీ భాషలో", "."] as Title,
    body: "వెబ్‌సైట్, CivicAI యాప్ మూడు భాషల్లో ఉన్నాయి. ఫోన్ లేదా కంప్యూటర్ నుండి సమస్యను నమోదు చేయండి, చూడండి, మళ్లీ తెరవండి.",
    offlineT: "సిగ్నల్ లేని చోట కూడా",
    offlineB: "ఫీల్డ్ సిబ్బంది ఇంటర్నెట్ లేకుండానే పని మొదలుపెట్టి పూర్తి చేయవచ్చు. ఫోన్ ఆన్‌లైన్‌కి రాగానే యాప్ వాటిని పంపుతుంది, ముందుగా ఏమీ మారలేదని చూస్తుంది.",
  },
  cta: {
    badge: "నమోదు · పర్యవేక్షణ · పరిష్కారం",
    title: ["ఏదైనా పాడైంది కనిపించిందా? ", "నగరానికి చెప్పండి.", ""] as Title,
    lead: "ఒక్క నిమిషం చాలు. Googleతో సైన్ ఇన్ చేసి ఒక్కసారి ఆధార్ నిర్ధారించండి. ఆ తర్వాత నమోదు చేస్తే చాలు.",
    report: "సమస్యను నమోదు చేయండి", track: "నా ఫిర్యాదు చూడండి", logo: "CivicAI లోగో",
  },
  footer: {
    tagline: "మరింత తెలివైన, శుభ్రమైన, మెరుగైన నగరం.",
    citizens: "పౌరులు", staff: "సిబ్బంది", about: "గురించి",
    report: "సమస్యను నమోదు చేయండి", track: "నా ఫిర్యాదు చూడండి", privacy: "గోప్యత",
    staffLogin: "సిబ్బంది లాగిన్", forDepts: "విభాగాల కోసం", how: "ఇది ఎలా పనిచేస్తుంది", routing: "AI రూటింగ్",
    line: "CivicAI by NagarSeva · డిజిటల్ పాలన",
    demo: "డెమో బిల్డ్: ఆధార్ ఫార్మాట్ మాత్రమే తనిఖీ చేయబడుతుంది.",
  },
};

const STRINGS: Record<Lang, Strings> = { en, hi, te };

function savedLang(): Lang {
  try {
    const l = localStorage.getItem("ns_lang");
    if (l === "en" || l === "hi" || l === "te") return l;
  } catch {
    /* private mode */
  }
  return "en";
}

type Ctx = { lang: Lang; t: Strings; setLang: (l: Lang) => void };
const LangContext = createContext<Ctx>({ lang: "en", t: en, setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(savedLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = STRINGS[lang].meta.title;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("ns_lang", l);
    } catch {
      /* private mode */
    }
  };
  return <LangContext.Provider value={{ lang, t: STRINGS[lang], setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
