// Citizen pages in English, Hindi and Telugu. Load after app.js.
// Wording follows the mobile app (mobile/lib/l10n/app_*.arb): keep them in step.
//
// In HTML:  data-i18n="key" (text), data-i18n-html="key" (our own markup such as <em>), data-i18n-ph="key"
// (placeholder), data-i18n-aria="key" (aria-label). In scripts: NS.t("key", {n: 2}). Pages that draw text
// from data listen for the "ns:lang" event and draw again. The choice is kept in localStorage "ns_lang"
// (the home page uses the same key).
const I18N = {
  en: {
    nav_my: "My complaints", nav_staff: "Staff login", nav_report: "Report a problem", nav_logout: "Log out",
    lang_label: "Language",

    // sign in
    v_title: "CivicAI · Sign in", v_eyebrow: "Citizen sign-in", v_h1: "Sign in to <em>report</em>",
    v_lead: "Sign in with your Google account. The first time, we also confirm your Aadhaar. It takes one minute, once.",
    v_google_step: "Your Google account",
    v_google_hint: "We only use your Google account to sign you in. We keep a hidden version of your email (like ra***@gmail.com), never your password.",
    v_aadhaar_step: "Aadhaar number (first time only)",
    v_aadhaar_hint: "Used only to confirm you are a real person. We never show or store your full Aadhaar number.",
    v_consent: "I agree to verify my Aadhaar for this grievance service.",
    v_continue: "Confirm & continue",
    v_demo: "Demo build: Aadhaar is checked for format only. The real UIDAI check will be connected after government approval.",
    v_then_aadhaar: "Google account ✓  Now confirm your Aadhaar (only this once).",
    v_signed_in: "Signed in ✓  Opening the complaint form…",
    v_google_first: "Please continue with Google first.",
    v_aadhaar_invalid: "Aadhaar number must be 12 digits.",
    v_consent_needed: "Please tick the consent box.",
    v_not_ready: "Sign-in is not set up yet. Please try again later.",
    v_google_load: "Google sign-in could not load. Check your internet connection and reload.",

    // report
    r_title: "CivicAI · Report a problem", r_eyebrow: "New complaint", r_h1: "Report a <em>problem</em>",
    r_lead: "Three things. Our AI works out which department should fix it.",
    r_verified: "Verified ✓", r_signed_in: "Signed in ✓",
    r_step1: "What's the problem?",
    r_desc_ph: "Example: Garbage has been piling up near the bus stop for 4 days. Very bad smell.",
    r_any_lang: "Type in any language.", r_speak: "🎤 Speak", r_listening: "● Listening",
    r_step2: "Add photo", r_step2_hint: "(1–3 photos)",
    r_open_cam: "Open camera", r_open_cam_sub: "Take a photo right now",
    r_gallery: "Choose from gallery", r_gallery_sub: "JPG, PNG or WEBP",
    r_src_camera: "Camera", r_src_gallery: "Gallery", r_remove: "Remove", r_remove_n: "Remove photo {n}",
    r_count: "{n} of {max} photos", r_no_photo: "No photo yet",
    r_max_photos: "Only {max} photos can be added.",
    r_have_max: "You already have {max} photos. Remove one to take another.",
    r_step3: "Where is it?", r_locate: "📍 Use my location",
    r_no_loc: "No location yet. Tap the button or tap the map.", r_finding: "Finding you…",
    r_loc_blocked: "Location blocked. Tap the map to place the pin.",
    r_no_geo: "Your browser can't share location. Tap the map instead.",
    r_landmark: "Landmark", r_optional: "(optional)", r_landmark_ph: "e.g. Near Kondapur bus stop",
    r_submit: "Submit complaint", r_submitting: "AI is reading your complaint…",
    r_need_desc: "Please describe the problem in a few words.",
    r_need_photo: "Please add at least one photo.",
    r_need_loc: "Please share the location (button or tap the map).",
    cam_label: "Camera", cam_close: "Close camera", cam_flip: "Switch camera", cam_shoot: "Take photo",
    cam_hint: "Keep the whole problem inside the frame", cam_done: "Done", cam_count: "{n} / {max} photos",
    cam_blocked: "Camera access was blocked. Allow the camera for this site in your browser settings, or choose a photo from the gallery.",
    cam_failed: "We couldn't start the camera on this device. You can choose a photo from the gallery instead.",
    res_registered: "Complaint registered ✓",
    res_already_you: "You already reported this. ",
    res_linked: "Linked to <b>{id}</b> ({m} m away). You will get the same updates.",
    res_we_think: "We think this is", res_sent_to: "Sent to", res_severity: "Severity", res_location: "Location",
    res_ai_off: "AI was unavailable, so an officer will review this complaint.",
    res_checks: "Photo checks:", res_json: "View the metadata JSON",
    res_another: "Report another", res_my: "My complaints",

    // my complaints
    t_title: "CivicAI · My complaints", t_eyebrow: "Your complaints", t_h1: "My <em>complaints</em>",
    t_lead: "Tap a complaint to see what is happening with it.",
    t_dup: "Same problem reported earlier as <b>{id}</b>. You get the same updates.",
    t_rejected: "<b>Not accepted.</b> Reason: {reason}", t_fixed: "<b>Fixed.</b> {note}",
    t_after: "After the fix:", t_happened: "What has happened",
    t_reopen_title: "Not fixed?", t_reopen_until: "You can reopen this until {date}.",
    t_reopen_ph: "What is still wrong?", t_reopen: "Reopen complaint",
    t_reopened: "Reopened. The department has been told.",
    t_none: "No complaints yet.", t_json: "Metadata JSON",
    t_photo: "complaint photo", t_photo_after: "photo after the fix",

    // wallet
    nav_wallet: "Wallet",
    wl_title: "CivicAI · My wallet", wl_eyebrow: "Your wallet", wl_h1: "My <em>wallet</em>",
    wl_lead: "Be the first to report a real problem. When the department accepts it, {amount} goes into your wallet.",
    wl_balance: "Balance", wl_demo: "Demo money for this showcase. It can't be withdrawn.",
    wl_earned: "Earned", wl_taken: "Taken back", wl_waiting: "Reports waiting for a check",
    wl_rules: "How to earn {amount}",
    wl_rule1: "Be the first to report the problem. People who report the same problem after you are linked to your report and don't earn.",
    wl_rule2: "Take at least one photo with the Open camera button, not only from the gallery.",
    wl_rule3: "Report real problems. The same problem reported again at the same spot within {days} days, a reused photo, or a staged scene earns nothing.",
    wl_rule4: "At most one reward per area ({area} m) every {days} days, {daily} a day and {monthly} a month.",
    wl_rule5: "If the complaint is later found not genuine, the reward is taken back.",
    wl_history: "History", wl_none: "No rewards yet. Report a problem to start.",
    wl_kind_REWARD: "Reward", wl_kind_REVERSAL: "Taken back", wl_after: "Balance after: {amount}",
    rw_PENDING: "Reward: waiting for the department's check", rw_CREDITED: "{amount} earned",
    rw_NOT_ELIGIBLE: "No reward", rw_WITHHELD: "No reward", rw_REVERSED: "Reward taken back",
    res_reward: "If the department accepts it and you were the first to report it, {amount} goes to your wallet.",

    status: { REGISTERED: "Registered", UNDER_REVIEW: "Being checked", ASSIGNED: "Worker assigned",
      IN_PROGRESS: "Work started", RESOLVED: "Fixed", REJECTED: "Not accepted", REOPENED: "Reopened", CLOSED: "Closed" },
    timeline: { REGISTERED: "Complaint registered", UNDER_REVIEW: "Being checked by the department",
      ASSIGNED: "Field worker assigned", IN_PROGRESS: "Work started on site", RESOLVED: "Marked as fixed",
      REJECTED: "Not accepted", REOPENED: "Reopened by citizen", CLOSED: "Closed" },
    sev: { LOW: "Low", MEDIUM: "Medium", HIGH: "High", CRITICAL: "Critical" },
    cat: { pothole_road_damage: "Pothole / road damage", garbage_pile: "Garbage pile", dead_animal: "Dead animal",
      blocked_drain: "Blocked drain", sewage_overflow: "Sewage overflow", waterlogging: "Waterlogging",
      streetlight_fault: "Streetlight fault", open_wire: "Open electric wire", no_water: "No water supply",
      pipe_leak: "Water pipe leak", dirty_water: "Dirty water", unclear: "Needs human review" },
    dept: { ROADS: "Roads & Public Works", SANITATION: "Sanitation & Solid Waste", DRAINAGE: "Drainage & Sewerage",
      ELECTRICAL: "Electrical / Street Lighting", WATER_SUPPLY: "Water Supply", TRIAGE: "Triage Desk (human review)" },
    routing: { AUTO_ASSIGNED: "Sent directly to the department.",
      NEEDS_TRIAGE: "An officer will check it first and send it to the right department.",
      LINKED_DUPLICATE: "This problem was already reported nearby. We linked your report to it.",
      MANUALLY_ASSIGNED: "An officer checked it and sent it to the right department.",
      TRANSFERRED: "Moved to the right department." },
  },

  hi: {
    nav_my: "मेरी शिकायतें", nav_staff: "स्टाफ़ लॉगिन", nav_report: "समस्या दर्ज करें", nav_logout: "लॉग आउट",
    lang_label: "भाषा",

    v_title: "CivicAI · साइन इन", v_eyebrow: "नागरिक साइन-इन", v_h1: "शिकायत के लिए <em>साइन इन</em> करें",
    v_lead: "अपने Google खाते से साइन इन करें। पहली बार हम आपका आधार भी जाँचते हैं। इसमें एक बार, एक मिनट लगता है।",
    v_google_step: "आपका Google खाता",
    v_google_hint: "हम आपके Google खाते का उपयोग केवल साइन इन के लिए करते हैं। हम आपके ईमेल का छिपा हुआ रूप (जैसे ra***@gmail.com) रखते हैं, पासवर्ड कभी नहीं।",
    v_aadhaar_step: "आधार नंबर (केवल पहली बार)",
    v_aadhaar_hint: "केवल यह पुष्टि करने के लिए कि आप असली व्यक्ति हैं। हम आपका पूरा आधार नंबर न दिखाते हैं, न रखते हैं।",
    v_consent: "मैं इस शिकायत सेवा के लिए अपने आधार सत्यापन की सहमति देता/देती हूँ।",
    v_continue: "पुष्टि करें और आगे बढ़ें",
    v_demo: "डेमो बिल्ड: आधार केवल फ़ॉर्मेट के लिए जाँचा जाता है। असली UIDAI जाँच सरकारी अनुमति के बाद जोड़ी जाएगी।",
    v_then_aadhaar: "Google खाता ✓  अब अपना आधार पुष्टि करें (केवल इस बार)।",
    v_signed_in: "साइन इन हो गया ✓  शिकायत फ़ॉर्म खुल रहा है…",
    v_google_first: "कृपया पहले Google से जारी रखें।",
    v_aadhaar_invalid: "आधार नंबर 12 अंकों का होना चाहिए।",
    v_consent_needed: "कृपया सहमति वाले बॉक्स पर टिक करें।",
    v_not_ready: "साइन-इन अभी तैयार नहीं है। कृपया बाद में कोशिश करें।",
    v_google_load: "Google साइन-इन लोड नहीं हुआ। इंटरनेट जाँचें और पेज फिर से खोलें।",

    r_title: "CivicAI · समस्या दर्ज करें", r_eyebrow: "नई शिकायत", r_h1: "समस्या <em>दर्ज करें</em>",
    r_lead: "बस तीन बातें। कौन-सा विभाग ठीक करेगा, यह हमारा AI तय करता है।",
    r_verified: "सत्यापित ✓", r_signed_in: "साइन इन ✓",
    r_step1: "समस्या क्या है?",
    r_desc_ph: "उदाहरण: बस स्टॉप के पास 4 दिन से कचरा जमा है। बहुत बदबू आ रही है।",
    r_any_lang: "किसी भी भाषा में लिखें।", r_speak: "🎤 बोलें", r_listening: "● सुन रहे हैं",
    r_step2: "फ़ोटो जोड़ें", r_step2_hint: "(1–3 फ़ोटो)",
    r_open_cam: "कैमरा खोलें", r_open_cam_sub: "अभी फ़ोटो लें",
    r_gallery: "गैलरी से चुनें", r_gallery_sub: "JPG, PNG या WEBP",
    r_src_camera: "कैमरा", r_src_gallery: "गैलरी", r_remove: "हटाएँ", r_remove_n: "फ़ोटो {n} हटाएँ",
    r_count: "{max} में से {n} फ़ोटो", r_no_photo: "अभी कोई फ़ोटो नहीं",
    r_max_photos: "केवल {max} फ़ोटो जोड़ी जा सकती हैं।",
    r_have_max: "आपके पास पहले से {max} फ़ोटो हैं। नई लेने के लिए एक हटाएँ।",
    r_step3: "यह कहाँ है?", r_locate: "📍 मेरा स्थान लें",
    r_no_loc: "अभी स्थान नहीं है। बटन दबाएँ या नक्शे पर टैप करें।", r_finding: "आपका स्थान ढूँढ रहे हैं…",
    r_loc_blocked: "लोकेशन बंद है। पिन लगाने के लिए नक्शे पर टैप करें।",
    r_no_geo: "आपका ब्राउज़र स्थान नहीं बता सकता। नक्शे पर टैप करें।",
    r_landmark: "पास की पहचान", r_optional: "(वैकल्पिक)", r_landmark_ph: "जैसे: कोंडापुर बस स्टॉप के पास",
    r_submit: "शिकायत भेजें", r_submitting: "AI आपकी शिकायत पढ़ रहा है…",
    r_need_desc: "कृपया समस्या कुछ शब्दों में बताएँ।",
    r_need_photo: "कृपया कम से कम एक फ़ोटो जोड़ें।",
    r_need_loc: "कृपया स्थान बताएँ (बटन दबाएँ या नक्शे पर टैप करें)।",
    cam_label: "कैमरा", cam_close: "कैमरा बंद करें", cam_flip: "कैमरा बदलें", cam_shoot: "फ़ोटो लें",
    cam_hint: "पूरी समस्या फ़्रेम के अंदर रखें", cam_done: "हो गया", cam_count: "{n} / {max} फ़ोटो",
    cam_blocked: "कैमरा की अनुमति नहीं मिली। ब्राउज़र की सेटिंग में इस साइट के लिए कैमरा चालू करें, या गैलरी से फ़ोटो चुनें।",
    cam_failed: "इस डिवाइस पर कैमरा शुरू नहीं हो पाया। आप गैलरी से फ़ोटो चुन सकते हैं।",
    res_registered: "शिकायत दर्ज हो गई ✓",
    res_already_you: "आप यह पहले ही बता चुके हैं। ",
    res_linked: "<b>{id}</b> से जोड़ा गया ({m} मीटर दूर)। आपको वही अपडेट मिलेंगे।",
    res_we_think: "हमारे अनुसार यह है", res_sent_to: "भेजा गया", res_severity: "गंभीरता", res_location: "स्थान",
    res_ai_off: "AI उपलब्ध नहीं था, इसलिए एक अधिकारी यह शिकायत जाँचेगा।",
    res_checks: "फ़ोटो जाँच:", res_json: "मेटाडेटा JSON देखें",
    res_another: "एक और दर्ज करें", res_my: "मेरी शिकायतें",

    t_title: "CivicAI · मेरी शिकायतें", t_eyebrow: "आपकी शिकायतें", t_h1: "मेरी <em>शिकायतें</em>",
    t_lead: "क्या हो रहा है यह देखने के लिए किसी शिकायत पर टैप करें।",
    t_dup: "यही समस्या पहले <b>{id}</b> के रूप में दर्ज है। आपको वही अपडेट मिलेंगे।",
    t_rejected: "<b>स्वीकार नहीं हुई।</b> कारण: {reason}", t_fixed: "<b>ठीक किया गया।</b> {note}",
    t_after: "ठीक होने के बाद:", t_happened: "अब तक क्या हुआ",
    t_reopen_title: "ठीक नहीं हुआ?", t_reopen_until: "आप इसे {date} तक फिर से खोल सकते हैं।",
    t_reopen_ph: "अभी भी क्या गलत है?", t_reopen: "शिकायत फिर खोलें",
    t_reopened: "फिर से खोली गई। विभाग को बता दिया गया है।",
    t_none: "अभी कोई शिकायत नहीं।", t_json: "मेटाडेटा JSON",
    t_photo: "शिकायत की फ़ोटो", t_photo_after: "ठीक होने के बाद की फ़ोटो",

    nav_wallet: "वॉलेट",
    wl_title: "CivicAI · मेरा वॉलेट", wl_eyebrow: "आपका वॉलेट", wl_h1: "मेरा <em>वॉलेट</em>",
    wl_lead: "किसी असली समस्या की सबसे पहले शिकायत करें। विभाग के स्वीकार करते ही {amount} आपके वॉलेट में आ जाएँगे।",
    wl_balance: "बैलेंस", wl_demo: "यह डेमो राशि है। इसे निकाला नहीं जा सकता।",
    wl_earned: "कमाए", wl_taken: "वापस लिए गए", wl_waiting: "जाँच का इंतज़ार कर रही शिकायतें",
    wl_rules: "{amount} कैसे कमाएँ",
    wl_rule1: "समस्या की सबसे पहले शिकायत करें। आपके बाद वही समस्या बताने वालों की शिकायत आपकी शिकायत से जोड़ दी जाती है, उन्हें इनाम नहीं मिलता।",
    wl_rule2: "कम से कम एक फ़ोटो 'कैमरा खोलें' बटन से लें, सिर्फ़ गैलरी से नहीं।",
    wl_rule3: "असली समस्याएँ ही बताएँ। उसी जगह {days} दिन के अंदर फिर से बताई गई वही समस्या, पुरानी फ़ोटो या बनावटी दृश्य पर कुछ नहीं मिलता।",
    wl_rule4: "हर इलाके ({area} मीटर) में {days} दिन में ज़्यादा से ज़्यादा एक इनाम, दिन में {daily} और महीने में {monthly}।",
    wl_rule5: "अगर बाद में शिकायत असली नहीं पाई गई, तो इनाम वापस ले लिया जाता है।",
    wl_history: "इतिहास", wl_none: "अभी कोई इनाम नहीं। शुरू करने के लिए समस्या दर्ज करें।",
    wl_kind_REWARD: "इनाम", wl_kind_REVERSAL: "वापस लिया", wl_after: "इसके बाद बैलेंस: {amount}",
    rw_PENDING: "इनाम: विभाग की जाँच का इंतज़ार", rw_CREDITED: "{amount} मिले",
    rw_NOT_ELIGIBLE: "इनाम नहीं", rw_WITHHELD: "इनाम नहीं", rw_REVERSED: "इनाम वापस लिया गया",
    res_reward: "अगर विभाग इसे स्वीकार करता है और आपने सबसे पहले बताया है, तो {amount} आपके वॉलेट में आएँगे।",

    status: { REGISTERED: "दर्ज", UNDER_REVIEW: "जाँच जारी", ASSIGNED: "कर्मचारी नियुक्त", IN_PROGRESS: "काम शुरू",
      RESOLVED: "ठीक हुआ", REJECTED: "स्वीकार नहीं", REOPENED: "फिर खोली गई", CLOSED: "बंद" },
    timeline: { REGISTERED: "शिकायत दर्ज हुई", UNDER_REVIEW: "विभाग जाँच कर रहा है", ASSIGNED: "फ़ील्ड कर्मचारी नियुक्त",
      IN_PROGRESS: "मौके पर काम शुरू", RESOLVED: "ठीक होने के रूप में दर्ज", REJECTED: "स्वीकार नहीं हुई",
      REOPENED: "नागरिक ने फिर खोली", CLOSED: "बंद" },
    sev: { LOW: "कम", MEDIUM: "मध्यम", HIGH: "अधिक", CRITICAL: "गंभीर" },
    cat: { pothole_road_damage: "गड्ढा / सड़क खराब", garbage_pile: "कचरे का ढेर", dead_animal: "मरा हुआ जानवर",
      blocked_drain: "नाली जाम", sewage_overflow: "सीवर ओवरफ़्लो", waterlogging: "जलभराव",
      streetlight_fault: "स्ट्रीटलाइट खराब", open_wire: "खुला बिजली का तार", no_water: "पानी नहीं आ रहा",
      pipe_leak: "पानी का पाइप लीक", dirty_water: "गंदा पानी", unclear: "अधिकारी जाँच करेंगे" },
    dept: { ROADS: "सड़क एवं लोक निर्माण", SANITATION: "स्वच्छता एवं ठोस कचरा", DRAINAGE: "नाली एवं सीवरेज",
      ELECTRICAL: "बिजली / स्ट्रीट लाइट", WATER_SUPPLY: "जल आपूर्ति", TRIAGE: "जाँच डेस्क (अधिकारी समीक्षा)" },
    routing: { AUTO_ASSIGNED: "सीधे विभाग को भेजा गया।",
      NEEDS_TRIAGE: "एक अधिकारी पहले जाँचेगा और फिर सही विभाग को भेजेगा।",
      LINKED_DUPLICATE: "यह समस्या पास में पहले ही दर्ज है। हमने आपकी शिकायत उससे जोड़ दी है।",
      MANUALLY_ASSIGNED: "एक अधिकारी ने जाँचकर इसे सही विभाग को भेजा।",
      TRANSFERRED: "सही विभाग को भेजा गया।" },
  },

  te: {
    nav_my: "నా ఫిర్యాదులు", nav_staff: "సిబ్బంది లాగిన్", nav_report: "సమస్యను నమోదు చేయండి", nav_logout: "లాగ్ అవుట్",
    lang_label: "భాష",

    v_title: "CivicAI · సైన్ ఇన్", v_eyebrow: "పౌరుల సైన్-ఇన్", v_h1: "ఫిర్యాదు కోసం <em>సైన్ ఇన్</em> చేయండి",
    v_lead: "మీ Google ఖాతాతో సైన్ ఇన్ చేయండి. మొదటిసారి మీ ఆధార్‌ను కూడా ధృవీకరిస్తాము. ఇది ఒక్కసారి, ఒక నిమిషం పడుతుంది.",
    v_google_step: "మీ Google ఖాతా",
    v_google_hint: "మీ Google ఖాతాను సైన్ ఇన్ కోసం మాత్రమే ఉపయోగిస్తాము. మీ ఈమెయిల్‌ను దాచిన రూపంలో (ఉదా: ra***@gmail.com) మాత్రమే ఉంచుతాము, పాస్‌వర్డ్ ఎప్పుడూ కాదు.",
    v_aadhaar_step: "ఆధార్ నంబర్ (మొదటిసారి మాత్రమే)",
    v_aadhaar_hint: "మీరు నిజమైన వ్యక్తి అని నిర్ధారించడానికి మాత్రమే. మీ పూర్తి ఆధార్ నంబర్‌ను మేము చూపించము, దాచుకోము.",
    v_consent: "ఈ ఫిర్యాదు సేవ కోసం నా ఆధార్ ధృవీకరణకు నేను అంగీకరిస్తున్నాను.",
    v_continue: "నిర్ధారించి కొనసాగండి",
    v_demo: "డెమో బిల్డ్: ఆధార్ ఫార్మాట్ మాత్రమే తనిఖీ చేయబడుతుంది. ప్రభుత్వ అనుమతి తర్వాత అసలు UIDAI తనిఖీ జోడిస్తాము.",
    v_then_aadhaar: "Google ఖాతా ✓  ఇప్పుడు మీ ఆధార్‌ను నిర్ధారించండి (ఈ ఒక్కసారి మాత్రమే).",
    v_signed_in: "సైన్ ఇన్ అయింది ✓  ఫిర్యాదు ఫారం తెరుస్తున్నాం…",
    v_google_first: "దయచేసి ముందు Googleతో కొనసాగండి.",
    v_aadhaar_invalid: "ఆధార్ నంబర్ 12 అంకెలు ఉండాలి.",
    v_consent_needed: "దయచేసి అంగీకార పెట్టెను టిక్ చేయండి.",
    v_not_ready: "సైన్-ఇన్ ఇంకా సిద్ధంగా లేదు. దయచేసి తర్వాత ప్రయత్నించండి.",
    v_google_load: "Google సైన్-ఇన్ లోడ్ కాలేదు. ఇంటర్నెట్ చూసి పేజీని మళ్లీ తెరవండి.",

    r_title: "CivicAI · సమస్యను నమోదు చేయండి", r_eyebrow: "కొత్త ఫిర్యాదు", r_h1: "సమస్యను <em>నమోదు చేయండి</em>",
    r_lead: "మూడు విషయాలు మాత్రమే. ఏ విభాగం సరిచేయాలో మా AI నిర్ణయిస్తుంది.",
    r_verified: "ధృవీకరించబడింది ✓", r_signed_in: "సైన్ ఇన్ ✓",
    r_step1: "సమస్య ఏమిటి?",
    r_desc_ph: "ఉదాహరణ: బస్ స్టాప్ దగ్గర 4 రోజులుగా చెత్త పేరుకుపోయింది. చాలా దుర్వాసన వస్తోంది.",
    r_any_lang: "ఏ భాషలోనైనా రాయండి.", r_speak: "🎤 మాట్లాడండి", r_listening: "● వింటున్నాం",
    r_step2: "ఫోటో జోడించండి", r_step2_hint: "(1–3 ఫోటోలు)",
    r_open_cam: "కెమెరా తెరవండి", r_open_cam_sub: "ఇప్పుడే ఫోటో తీయండి",
    r_gallery: "గ్యాలరీ నుండి ఎంచుకోండి", r_gallery_sub: "JPG, PNG లేదా WEBP",
    r_src_camera: "కెమెరా", r_src_gallery: "గ్యాలరీ", r_remove: "తొలగించండి", r_remove_n: "ఫోటో {n} తొలగించండి",
    r_count: "{max} లో {n} ఫోటోలు", r_no_photo: "ఇంకా ఫోటో లేదు",
    r_max_photos: "{max} ఫోటోలు మాత్రమే జోడించవచ్చు.",
    r_have_max: "మీ దగ్గర ఇప్పటికే {max} ఫోటోలు ఉన్నాయి. కొత్తది తీయడానికి ఒకటి తొలగించండి.",
    r_step3: "ఇది ఎక్కడ ఉంది?", r_locate: "📍 నా స్థానం తీసుకోండి",
    r_no_loc: "ఇంకా స్థానం లేదు. బటన్ నొక్కండి లేదా మ్యాప్‌పై తాకండి.", r_finding: "మీ స్థానం వెతుకుతున్నాం…",
    r_loc_blocked: "లొకేషన్ అనుమతి లేదు. పిన్ పెట్టడానికి మ్యాప్‌పై తాకండి.",
    r_no_geo: "మీ బ్రౌజర్ స్థానాన్ని చెప్పలేదు. మ్యాప్‌పై తాకండి.",
    r_landmark: "గుర్తు ప్రదేశం", r_optional: "(ఐచ్ఛికం)", r_landmark_ph: "ఉదా: కొండాపూర్ బస్ స్టాప్ దగ్గర",
    r_submit: "ఫిర్యాదు పంపండి", r_submitting: "AI మీ ఫిర్యాదును చదువుతోంది…",
    r_need_desc: "దయచేసి సమస్యను కొన్ని మాటల్లో చెప్పండి.",
    r_need_photo: "దయచేసి కనీసం ఒక ఫోటో జోడించండి.",
    r_need_loc: "దయచేసి స్థానాన్ని తెలపండి (బటన్ నొక్కండి లేదా మ్యాప్‌పై తాకండి).",
    cam_label: "కెమెరా", cam_close: "కెమెరా మూసివేయండి", cam_flip: "కెమెరా మార్చండి", cam_shoot: "ఫోటో తీయండి",
    cam_hint: "సమస్య మొత్తం ఫ్రేమ్ లోపల ఉంచండి", cam_done: "పూర్తైంది", cam_count: "{n} / {max} ఫోటోలు",
    cam_blocked: "కెమెరా అనుమతి లేదు. బ్రౌజర్ సెట్టింగ్‌లలో ఈ సైట్‌కు కెమెరా అనుమతి ఇవ్వండి, లేదా గ్యాలరీ నుండి ఫోటో ఎంచుకోండి.",
    cam_failed: "ఈ పరికరంలో కెమెరా ప్రారంభం కాలేదు. గ్యాలరీ నుండి ఫోటో ఎంచుకోవచ్చు.",
    res_registered: "ఫిర్యాదు నమోదైంది ✓",
    res_already_you: "మీరు దీన్ని ఇప్పటికే తెలిపారు. ",
    res_linked: "<b>{id}</b> కు జోడించాం ({m} మీటర్ల దూరంలో). మీకు అవే అప్‌డేట్‌లు వస్తాయి.",
    res_we_think: "మా అంచనా ప్రకారం ఇది", res_sent_to: "పంపినది", res_severity: "తీవ్రత", res_location: "స్థానం",
    res_ai_off: "AI అందుబాటులో లేదు, కాబట్టి ఒక అధికారి ఈ ఫిర్యాదును పరిశీలిస్తారు.",
    res_checks: "ఫోటో తనిఖీలు:", res_json: "మెటాడేటా JSON చూడండి",
    res_another: "మరొకటి నమోదు చేయండి", res_my: "నా ఫిర్యాదులు",

    t_title: "CivicAI · నా ఫిర్యాదులు", t_eyebrow: "మీ ఫిర్యాదులు", t_h1: "నా <em>ఫిర్యాదులు</em>",
    t_lead: "ఏమి జరుగుతోందో చూడటానికి ఫిర్యాదుపై తాకండి.",
    t_dup: "ఇదే సమస్య ఇంతకు ముందు <b>{id}</b> గా నమోదైంది. మీకు అవే అప్‌డేట్‌లు వస్తాయి.",
    t_rejected: "<b>అంగీకరించలేదు.</b> కారణం: {reason}", t_fixed: "<b>సరిచేశారు.</b> {note}",
    t_after: "సరిచేసిన తర్వాత:", t_happened: "ఇప్పటివరకు ఏమైంది",
    t_reopen_title: "సరిచేయలేదా?", t_reopen_until: "మీరు దీన్ని {date} వరకు మళ్లీ తెరవవచ్చు.",
    t_reopen_ph: "ఇంకా ఏమి తప్పుగా ఉంది?", t_reopen: "ఫిర్యాదును మళ్లీ తెరవండి",
    t_reopened: "మళ్లీ తెరిచారు. విభాగానికి తెలియజేశాము.",
    t_none: "ఇంకా ఫిర్యాదులు లేవు.", t_json: "మెటాడేటా JSON",
    t_photo: "ఫిర్యాదు ఫోటో", t_photo_after: "సరిచేసిన తర్వాతి ఫోటో",

    nav_wallet: "వాలెట్",
    wl_title: "CivicAI · నా వాలెట్", wl_eyebrow: "మీ వాలెట్", wl_h1: "నా <em>వాలెట్</em>",
    wl_lead: "నిజమైన సమస్యను అందరికంటే ముందు తెలపండి. విభాగం అంగీకరించగానే {amount} మీ వాలెట్‌లో జమ అవుతాయి.",
    wl_balance: "బ్యాలెన్స్", wl_demo: "ఇది డెమో డబ్బు. దీన్ని విత్‌డ్రా చేయలేరు.",
    wl_earned: "సంపాదించినది", wl_taken: "వెనక్కి తీసుకున్నది", wl_waiting: "పరిశీలన కోసం వేచి ఉన్న ఫిర్యాదులు",
    wl_rules: "{amount} ఎలా సంపాదించాలి",
    wl_rule1: "సమస్యను అందరికంటే ముందు తెలపండి. మీ తర్వాత అదే సమస్య చెప్పినవారి ఫిర్యాదు మీ ఫిర్యాదుకు జోడించబడుతుంది, వారికి బహుమతి రాదు.",
    wl_rule2: "కనీసం ఒక ఫోటో 'కెమెరా తెరవండి' బటన్‌తో తీయండి, గ్యాలరీ నుండి మాత్రమే కాదు.",
    wl_rule3: "నిజమైన సమస్యలనే తెలపండి. అదే చోట {days} రోజుల్లో మళ్లీ చెప్పిన అదే సమస్య, పాత ఫోటో లేదా కావాలని సృష్టించిన దృశ్యానికి ఏమీ రాదు.",
    wl_rule4: "ప్రతి ప్రాంతానికి ({area} మీ.) {days} రోజుల్లో గరిష్ఠంగా ఒక బహుమతి, రోజుకు {daily}, నెలకు {monthly}.",
    wl_rule5: "తర్వాత ఫిర్యాదు నిజం కాదని తేలితే, బహుమతి వెనక్కి తీసుకుంటాం.",
    wl_history: "చరిత్ర", wl_none: "ఇంకా బహుమతులు లేవు. మొదలుపెట్టడానికి సమస్యను నమోదు చేయండి.",
    wl_kind_REWARD: "బహుమతి", wl_kind_REVERSAL: "వెనక్కి తీసుకున్నారు", wl_after: "తర్వాత బ్యాలెన్స్: {amount}",
    rw_PENDING: "బహుమతి: విభాగం పరిశీలన కోసం వేచి ఉంది", rw_CREDITED: "{amount} వచ్చాయి",
    rw_NOT_ELIGIBLE: "బహుమతి లేదు", rw_WITHHELD: "బహుమతి లేదు", rw_REVERSED: "బహుమతి వెనక్కి తీసుకున్నారు",
    res_reward: "విభాగం అంగీకరించి, మీరే ముందుగా తెలిపి ఉంటే, {amount} మీ వాలెట్‌లో జమ అవుతాయి.",

    status: { REGISTERED: "నమోదైంది", UNDER_REVIEW: "పరిశీలనలో ఉంది", ASSIGNED: "సిబ్బందిని నియమించారు",
      IN_PROGRESS: "పని మొదలైంది", RESOLVED: "సరిచేశారు", REJECTED: "అంగీకరించలేదు", REOPENED: "మళ్లీ తెరిచారు", CLOSED: "ముగిసింది" },
    timeline: { REGISTERED: "ఫిర్యాదు నమోదైంది", UNDER_REVIEW: "విభాగం పరిశీలిస్తోంది", ASSIGNED: "ఫీల్డ్ సిబ్బందిని నియమించారు",
      IN_PROGRESS: "స్థలంలో పని మొదలైంది", RESOLVED: "సరిచేసినట్లు నమోదైంది", REJECTED: "అంగీకరించలేదు",
      REOPENED: "పౌరుడు మళ్లీ తెరిచారు", CLOSED: "ముగిసింది" },
    sev: { LOW: "తక్కువ", MEDIUM: "మధ్యస్థం", HIGH: "ఎక్కువ", CRITICAL: "అత్యవసరం" },
    cat: { pothole_road_damage: "గుంత / రోడ్డు పాడైంది", garbage_pile: "చెత్త కుప్ప", dead_animal: "చనిపోయిన జంతువు",
      blocked_drain: "మురుగు కాలువ మూసుకుపోయింది", sewage_overflow: "మురుగు నీరు పొంగుతోంది", waterlogging: "నీరు నిలిచిపోయింది",
      streetlight_fault: "వీధి దీపం పనిచేయడం లేదు", open_wire: "తెగిన విద్యుత్ తీగ", no_water: "నీటి సరఫరా లేదు",
      pipe_leak: "నీటి పైపు లీక్", dirty_water: "మురికి నీరు", unclear: "అధికారి పరిశీలిస్తారు" },
    dept: { ROADS: "రోడ్లు & ప్రజా పనులు", SANITATION: "పారిశుద్ధ్యం & ఘన వ్యర్థాలు", DRAINAGE: "డ్రైనేజీ & మురుగునీరు",
      ELECTRICAL: "విద్యుత్ / వీధి దీపాలు", WATER_SUPPLY: "నీటి సరఫరా", TRIAGE: "పరిశీలన డెస్క్ (అధికారి సమీక్ష)" },
    routing: { AUTO_ASSIGNED: "నేరుగా విభాగానికి పంపాము.",
      NEEDS_TRIAGE: "ఒక అధికారి ముందుగా పరిశీలించి సరైన విభాగానికి పంపుతారు.",
      LINKED_DUPLICATE: "ఈ సమస్య దగ్గరలో ఇప్పటికే నమోదైంది. మీ ఫిర్యాదును దానికి జోడించాము.",
      MANUALLY_ASSIGNED: "ఒక అధికారి పరిశీలించి సరైన విభాగానికి పంపారు.",
      TRANSFERRED: "సరైన విభాగానికి మార్చాము." },
  },
};

const LANGS = [
  { code: "en", short: "EN", name: "English", locale: "en-IN" },
  { code: "hi", short: "हि", name: "हिन्दी", locale: "hi-IN" },
  { code: "te", short: "తె", name: "తెలుగు", locale: "te-IN" },
];

Object.assign(NS, {
  lang: (() => { try { const l = localStorage.getItem("ns_lang"); return I18N[l] ? l : "en"; } catch { return "en"; } })(),
  locale() { return LANGS.find(l => l.code === NS.lang).locale; },
  t(key, vars) {
    let s = I18N[NS.lang][key] ?? I18N.en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  },
  // Values that come from the server as codes; unknown codes are shown as they came.
  label(group, code, fallback) { return I18N[NS.lang][group]?.[code] ?? I18N.en[group]?.[code] ?? fallback ?? code; },
  cat(code) { return NS.label("cat", code); },
  status(code) { return NS.label("status", code); },
  sev(code) { return NS.label("sev", code); },
  dept(code, name) { return NS.label("dept", code, name); },
  routing(code) { return NS.label("routing", code, ""); },
  date(d) { return new Date(d).toLocaleString(NS.locale()); },
  money(n) { return (n < 0 ? "−" : "") + "₹" + Math.abs(n).toLocaleString("en-IN"); },
  day(d) { return new Date(d).toLocaleDateString(NS.locale()); },

  applyI18n(root = document) {
    root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = NS.t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = NS.t(el.dataset.i18nHtml); });  // our own strings only
    root.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = NS.t(el.dataset.i18nPh); });
    root.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", NS.t(el.dataset.i18nAria)); });
    const title = document.documentElement.dataset.i18nTitle;
    if (title) document.title = NS.t(title);
    document.documentElement.lang = NS.lang;
    document.querySelectorAll(".lang-switch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === NS.lang)));
  },
  setLang(code) {
    if (!I18N[code] || code === NS.lang) return;
    NS.lang = code;
    try { localStorage.setItem("ns_lang", code); } catch {}
    NS.applyI18n();
    document.dispatchEvent(new CustomEvent("ns:lang", { detail: code }));
  },
  mountLangSwitch() {
    const nav = document.querySelector("header.top nav");
    if (!nav || nav.querySelector(".lang-switch")) return;
    const box = document.createElement("div");
    box.className = "lang-switch"; box.setAttribute("role", "group"); box.setAttribute("data-i18n-aria", "lang_label");
    for (const l of LANGS) {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.lang = l.code; b.lang = l.code; b.title = l.name; b.setAttribute("aria-label", l.name);
      b.innerHTML = `<span class="full">${l.name}</span><span class="short" aria-hidden="true">${l.short}</span>`;
      b.onclick = () => NS.setLang(l.code);
      box.append(b);
    }
    nav.prepend(box);
  },
});

NS.mountLangSwitch();
NS.applyI18n();
