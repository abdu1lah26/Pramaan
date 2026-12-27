export type Lang = "en" | "hi";
export const LANG_COOKIE = "pramaan_lang";

export function normalizeLang(v: string | null | undefined): Lang {
  return v === "hi" ? "hi" : "en";
}

export const DICT = {
  // landing
  land_event: { en: "Hack Uttar Pradesh 2026 · ODOP", hi: "हैक उत्तर प्रदेश 2026 · ओडीओपी" },
  land_intro: {
    en: "A tamper-evident making history for Banaras silk sarees, so a buyer can tell a hand-woven saree from a powerloom copy.",
    hi: "बनारसी रेशमी साड़ियों के लिए छेड़छाड़ पकड़ने वाला निर्माण-इतिहास, ताकि खरीदार हाथ से बुनी साड़ी और पावरलूम की नकल में फ़र्क़ पहचान सकें।",
  },
  weaver_card_title: { en: "I am a weaver", hi: "मैं बुनकर हूँ" },
  weaver_card_continue: { en: "Continue as {name} →", hi: "{name} के रूप में जारी रखें →" },
  weaver_card_login: {
    en: "Log in to register sarees and log making steps →",
    hi: "साड़ी दर्ज करने और बनाने के चरण लिखने के लिए लॉग इन करें →",
  },
  judge_title: { en: "Judges: see the buyer side", hi: "जजों के लिए: खरीदार का पक्ष देखें" },
  judge_text: {
    en: "Buyers never open this site. They scan the QR on the tag with their own phone camera. Try it here: create a sample saree, then watch a forged history get caught.",
    hi: "खरीदार इस साइट को नहीं खोलते। वे टैग पर लगे QR को अपने फ़ोन के कैमरे से स्कैन करते हैं। यहाँ आज़माएँ: एक नमूना साड़ी बनाएँ, फिर देखें कि नकली इतिहास कैसे पकड़ा जाता है।",
  },
  judge_link: {
    en: "Open the buyer view and forgery demo →",
    hi: "खरीदार का दृश्य और जालसाज़ी डेमो खोलें →",
  },

  // login
  login_title: { en: "Weaver login", hi: "बुनकर लॉग इन" },
  login_intro: {
    en: "Enter your mobile number and 4-digit PIN. You stay logged in on this phone.",
    hi: "अपना मोबाइल नंबर और 4 अंकों का पिन डालें। इस फ़ोन पर आप लॉग इन रहेंगे।",
  },
  mobile_label: { en: "Mobile number", hi: "मोबाइल नंबर" },
  mobile_ph: { en: "10-digit number", hi: "10 अंकों का नंबर" },
  pin_label: { en: "PIN", hi: "पिन" },
  login_btn: { en: "Log in", hi: "लॉग इन" },
  checking: { en: "Checking…", hi: "जाँच हो रही है…" },
  err_login_format: {
    en: "Enter your 10-digit mobile number and 4-digit PIN.",
    hi: "अपना 10 अंकों का मोबाइल नंबर और 4 अंकों का पिन डालें।",
  },
  err_wrong_login: { en: "Wrong mobile number or PIN.", hi: "मोबाइल नंबर या पिन ग़लत है।" },
  err_locked: {
    en: "Too many wrong PINs. Try again in a few minutes.",
    hi: "बहुत बार ग़लत पिन डाला गया। कुछ मिनट बाद फिर कोशिश करें।",
  },
  err_network_login: {
    en: "You need a network connection to log in.",
    hi: "लॉग इन करने के लिए इंटरनेट चाहिए।",
  },
  tries_left: { en: "{n} tries left.", hi: "{n} मौक़े बचे हैं।" },
  judges_logins: { en: "Judges: demo logins", hi: "जजों के लिए: डेमो लॉग इन" },
  demo_note: {
    en: "Prototype only. A real rollout would use an SMS code and enrolment through the weavers' group.",
    hi: "केवल प्रोटोटाइप। असली उपयोग में एसएमएस कोड और बुनकर समूह के ज़रिए पंजीकरण होगा।",
  },

  // weaver home
  online: { en: "Online", hi: "ऑनलाइन" },
  offline: { en: "Offline", hi: "ऑफ़लाइन" },
  switch_user: { en: "Switch", hi: "बदलें" },
  loading: { en: "Loading…", hi: "लोड हो रहा है…" },
  offline_not_logged: {
    en: "You are offline and not logged in on this phone. Connect to the internet once and log in.",
    hi: "आप ऑफ़लाइन हैं और इस फ़ोन पर लॉग इन नहीं हैं। एक बार इंटरनेट से जुड़कर लॉग इन करें।",
  },
  back_to_list: { en: "← My sarees", hi: "← मेरी साड़ियाँ" },

  // saree list
  new_saree_btn: { en: "+ New saree", hi: "+ नई साड़ी" },
  being_woven: { en: "Being woven", hi: "बुनाई जारी है" },
  no_sarees: {
    en: "No sarees yet. Tap \"New saree\" when you start weaving one.",
    hi: "अभी कोई साड़ी नहीं है। नई साड़ी बुनना शुरू करें तो \"नई साड़ी\" दबाएँ।",
  },
  last_step: { en: "Last step: {step}", hi: "पिछला चरण: {step}" },
  no_steps_yet: { en: "No steps yet", hi: "अभी कोई चरण नहीं" },
  n_recorded: { en: "{n} recorded", hi: "{n} दर्ज" },
  n_waiting: { en: "{n} waiting to sync", hi: "{n} सिंक के इंतज़ार में" },
  finished_h: { en: "Finished", hi: "पूरी हुई" },
  title_steps: { en: "{title} · {n} steps", hi: "{title} · {n} चरण" },
  offline_list_note: {
    en: "Offline: showing the last list saved on this phone.",
    hi: "ऑफ़लाइन: इस फ़ोन में सहेजी पिछली सूची दिख रही है।",
  },

  // new saree
  new_saree_title: { en: "New saree", hi: "नई साड़ी" },
  type_of_saree: { en: "Type of saree", hi: "साड़ी का प्रकार" },
  select_weave: { en: "Select the weave…", hi: "बुनाई का प्रकार चुनें…" },
  own_name_label: {
    en: "Your own name or design code (optional)",
    hi: "अपना नाम या डिज़ाइन कोड (वैकल्पिक)",
  },
  own_name_ph: { en: "e.g. red bridal, order 14", hi: "जैसे: लाल दुल्हन, ऑर्डर 14" },
  register_btn: { en: "Register saree", hi: "साड़ी दर्ज करें" },
  registering: { en: "Registering…", hi: "दर्ज हो रही है…" },
  err_offline_register: {
    en: "You need a network connection to register a saree, because its secret code is made by the server.",
    hi: "साड़ी दर्ज करने के लिए इंटरनेट चाहिए, क्योंकि उसका गुप्त कोड सर्वर बनाता है।",
  },
  err_choose_type: { en: "Choose a saree type from the list.", hi: "सूची से साड़ी का प्रकार चुनें।" },
  err_register_generic: { en: "Could not register the saree.", hi: "साड़ी दर्ज नहीं हो सकी।" },
  err_network_generic: { en: "Network problem. Please try again.", hi: "नेटवर्क में दिक़्क़त है। फिर कोशिश करें।" },
  is_registered: { en: "{title} is registered", hi: "{title} दर्ज हो गई" },
  secret_code_label: {
    en: "Secret claim code (goes inside the tag)",
    hi: "गुप्त दावा कोड (टैग के अंदर रखें)",
  },
  copy_code: { en: "Copy code", hi: "कोड कॉपी करें" },
  copied: { en: "Copied", hi: "कॉपी हो गया" },
  print_warning: {
    en: "Print the tag now. The secret code is shown only once, because the server keeps just a scrambled version of it.",
    hi: "अभी टैग प्रिंट करें। गुप्त कोड सिर्फ़ एक बार दिखता है, क्योंकि सर्वर उसका केवल बदला हुआ रूप रखता है।",
  },
  print_btn: { en: "Print tag and secret strip", hi: "टैग और गुप्त पट्टी प्रिंट करें" },
  start_logging: { en: "Start logging steps →", hi: "चरण दर्ज करना शुरू करें →" },
  back_to_sarees: { en: "Back to my sarees", hi: "मेरी साड़ियों पर वापस" },

  // saree screen
  not_in_list: {
    en: "This saree was not found in your list.",
    hi: "यह साड़ी आपकी सूची में नहीं मिली।",
  },
  steps_recorded: { en: "{n} steps recorded", hi: "{n} चरण दर्ज" },
  weaving_finished_status: { en: "Weaving finished", hi: "बुनाई पूरी हुई" },
  waiting_suffix: { en: " · {n} waiting to sync", hi: " · {n} सिंक के इंतज़ार में" },
  buyer_view_link: { en: "See what the buyer sees →", hi: "खरीदार क्या देखता है, देखें →" },
  show_qr_link: { en: "Show tag QR →", hi: "टैग का QR दिखाएँ →" },
  log_next_step: { en: "Log the next step", hi: "अगला चरण दर्ज करें" },
  step_label: { en: "Step", hi: "चरण" },
  photo_label: { en: "Photo", hi: "फ़ोटो" },
  note_label: { en: "Note (optional)", hi: "टिप्पणी (वैकल्पिक)" },
  save_step: { en: "Save step", hi: "चरण सहेजें" },
  saving: { en: "Saving…", hi: "सहेज रहे हैं…" },
  err_need_photo: {
    en: "This step needs a close-up photo.",
    hi: "इस चरण के लिए नज़दीक से ली फ़ोटो चाहिए।",
  },
  err_save_failed: {
    en: "Could not save this step. Try a different photo.",
    hi: "यह चरण सहेजा नहीं जा सका। कोई दूसरी फ़ोटो आज़माएँ।",
  },
  blocked_finish: {
    en: "Before finishing, add both close-up photos: the weave edge and the corner beside the tag.",
    hi: "पूरा करने से पहले दोनों नज़दीकी फ़ोटो जोड़ें: बुनाई का किनारा और टैग के पास का कोना।",
  },
  finished_box: {
    en: "This saree is finished. Its history is complete and visible to buyers when they scan the tag.",
    hi: "यह साड़ी पूरी हो चुकी है। इसका इतिहास संपूर्ण है और टैग स्कैन करने पर खरीदार को दिखेगा।",
  },
  history_h: { en: "History", hi: "इतिहास" },
  photo_on_phone: { en: "Photo saved on this phone", hi: "फ़ोटो इस फ़ोन में सहेजी है" },
  waiting_to_sync: { en: "Waiting to sync", hi: "सिंक के इंतज़ार में" },
  failed_prefix: { en: "Failed: {msg}", hi: "विफल: {msg}" },
  next_marker: { en: "(next)", hi: "(अगला)" },

  // step names and hints
  kind_piece_registered: { en: "Registered", hi: "दर्ज की गई" },
  kind_warp_set: { en: "Warp threads set", hi: "ताना (वार्प) लगाया" },
  kind_weaving_started: { en: "Weaving started", hi: "बुनाई शुरू" },
  kind_weaving_half: { en: "Weaving 50% complete", hi: "बुनाई 50% पूरी" },
  kind_zari_work: { en: "Zari work", hi: "ज़री का काम" },
  kind_macro_edge: {
    en: "Close-up: weave edge or back",
    hi: "नज़दीकी फ़ोटो: बुनाई का किनारा या पीछे का हिस्सा",
  },
  kind_macro_tag: {
    en: "Close-up: corner beside the tag",
    hi: "नज़दीकी फ़ोटो: टैग के पास का कोना",
  },
  kind_finished: { en: "Weaving finished", hi: "बुनाई पूरी" },
  hint_macro_edge: {
    en: "Take a sharp close-up of the edge of the saree where the loom pin marks show, or the back of the brocade with the loose thread floats.",
    hi: "साड़ी के किनारे की साफ़ नज़दीकी फ़ोटो लें जहाँ करघे के पिन के निशान दिखें, या ब्रोकेड के पीछे की तरफ़ जहाँ ढीले धागे दिखते हैं।",
  },
  hint_macro_tag: {
    en: "Take one photo of a corner motif with the hangtag in the same picture.",
    hi: "किसी कोने के नक़्श की एक फ़ोटो लें जिसमें हैंगटैग भी दिखे।",
  },

  // buyer page
  buyer_brand: { en: "Pramaan · Craft passport", hi: "प्रमाण · शिल्प पासपोर्ट" },
  woven_by: { en: "Woven by {name}", hi: "बुनकर: {name}" },
  verified_title: { en: "Making history verified", hi: "निर्माण-इतिहास सत्यापित" },
  verified_text: {
    en: "{n} recorded steps, all signed and unaltered since they were recorded.",
    hi: "{n} दर्ज चरण, सभी हस्ताक्षरित और दर्ज होने के बाद से अपरिवर्तित।",
  },
  not_verified_title: {
    en: "Warning: history does not verify",
    hi: "चेतावनी: इतिहास सत्यापित नहीं हो रहा",
  },
  bad_signature: {
    en: "A signature is invalid at step {n}. Do not trust this record.",
    hi: "चरण {n} पर हस्ताक्षर अमान्य है। इस रिकॉर्ड पर भरोसा न करें।",
  },
  chain_broken: {
    en: "The record was changed at step {n}. Do not trust this record.",
    hi: "चरण {n} पर रिकॉर्ड बदला गया है। इस रिकॉर्ड पर भरोसा न करें।",
  },
  clone_title: { en: "Possible copied tag", hi: "टैग की नकल की आशंका" },
  clone_cities: {
    en: "This QR was scanned from {n} different cities in the last 7 days ({cities}).",
    hi: "इस QR को पिछले 7 दिनों में {n} अलग-अलग शहरों से स्कैन किया गया ({cities})।",
  },
  clone_devices: {
    en: "This QR was scanned by {n} different devices in the last 7 days.",
    hi: "इस QR को पिछले 7 दिनों में {n} अलग-अलग फ़ोनों से स्कैन किया गया।",
  },
  clone_advice: {
    en: "A genuine saree is rarely scanned in so many places. Compare the cloth in your hand with the photos below before you buy.",
    hi: "असली साड़ी इतनी जगहों पर कम ही स्कैन होती है। ख़रीदने से पहले अपने हाथ के कपड़े को नीचे की फ़ोटो से मिलाएँ।",
  },
  scanned_line: {
    en: "Scanned {n} time(s) by {d} device(s) in the last 7 days.",
    hi: "पिछले 7 दिनों में {d} फ़ोन से {n} बार स्कैन किया गया।",
  },
  match_title: { en: "Match the saree in your hand", hi: "अपने हाथ की साड़ी से मिलाएँ" },
  match_text: {
    en: "The weaver photographed these two spots before the saree was finished. If the cloth you are holding does not match them, do not buy it.",
    hi: "बुनकर ने साड़ी पूरी होने से पहले ये दो जगहें फ़ोटो में दर्ज की थीं। अगर आपके हाथ का कपड़ा इनसे नहीं मिलता, तो न ख़रीदें।",
  },
  match_edge: { en: "Weave edge or back", hi: "बुनाई का किनारा या पीछे का हिस्सा" },
  match_tag: { en: "Corner beside the tag", hi: "टैग के पास का कोना" },
  claimed_yes: {
    en: "This piece has already been claimed by an owner.",
    hi: "इस साड़ी पर पहले ही किसी मालिक ने दावा कर लिया है।",
  },
  claimed_no: {
    en: "This piece has not been claimed yet.",
    hi: "इस साड़ी पर अभी तक किसी ने दावा नहीं किया है।",
  },
  repeat_warning: {
    en: "Warning: the claim code of this piece was used {n} more time(s) after the first claim. The tag may have been copied.",
    hi: "चेतावनी: पहले दावे के बाद इस साड़ी का दावा कोड {n} बार और इस्तेमाल हुआ है। टैग की नकल हो सकती है।",
  },
  claim_title: { en: "Claim this piece", hi: "इस साड़ी पर दावा करें" },
  claim_hint: {
    en: "Enter the secret code from inside the tag.",
    hi: "टैग के अंदर का गुप्त कोड डालें।",
  },
  claim_btn: { en: "Claim", hi: "दावा करें" },
  claim_first: {
    en: "Claimed. This piece is now registered to you.",
    hi: "दावा हो गया। यह साड़ी अब आपके नाम दर्ज है।",
  },
  claim_already: {
    en: "Warning: this code was already used. The tag may have been copied.",
    hi: "चेतावनी: यह कोड पहले ही इस्तेमाल हो चुका है। टैग की नकल हो सकती है।",
  },
  claim_wrong: { en: "That code is not correct.", hi: "यह कोड सही नहीं है।" },
  claim_locked: {
    en: "Too many wrong codes. This piece is locked for claiming.",
    hi: "बहुत बार ग़लत कोड डाला गया। इस साड़ी पर दावा अभी बंद है।",
  },
} as const satisfies Record<string, { en: string; hi: string }>;

export type Key = keyof typeof DICT;

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let s: string = DICT[key][lang];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  }
  return s;
}
