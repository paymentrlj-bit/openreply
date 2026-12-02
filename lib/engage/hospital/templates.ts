import type { Language } from "../types";

/**
 * Fixed hospital replies. Public replies to questions are ALWAYS one of these,
 * never model text. They are drafts for a native Marathi speaker to approve
 * before the account goes live.
 */

export type HospitalKind =
  | "thanks"
  | "question_price"
  | "question_location"
  | "question_other"
  | "medical"
  | "emergency"
  | "complaint_dm";

type L = Exclude<Language, "other">;

export const HOSPITAL_TEMPLATES: Record<HospitalKind, Record<L, string[]>> = {
  thanks: {
    en: ["Thank you so much! 🙏💙", "Thank you for your kind words 🙏", "We appreciate it. Take care 💙"],
    mr: ["मनापासून धन्यवाद! 🙏💙", "तुमच्या शुभेच्छांबद्दल आभारी आहोत 🙏", "धन्यवाद, तुमची काळजी घ्या 💙"],
    mr_latn: ["Manapasun dhanyawad! 🙏💙", "Tumchya shubhechhanbaddal aabhari aahot 🙏", "Dhanyawad, tumchi kalji ghya 💙"],
    hi: ["बहुत धन्यवाद! 🙏💙", "आपकी शुभकामनाओं के लिए आभार 🙏", "धन्यवाद, अपना ध्यान रखें 💙"],
    hi_latn: ["Bahut dhanyawad! 🙏💙", "Aapki shubhkamnaon ke liye aabhar 🙏", "Dhanyawad, apna dhyan rakhein 💙"],
  },
  question_price: {
    en: ["For information about charges, please call 9421791854 🙏"],
    mr: ["खर्चाबद्दल माहितीसाठी कृपया 9421791854 वर संपर्क करा 🙏"],
    mr_latn: ["Kharchabaddal mahitisathi krupaya 9421791854 var sampark kara 🙏"],
    hi: ["खर्च की जानकारी के लिए कृपया 9421791854 पर संपर्क करें 🙏"],
    hi_latn: ["Kharch ki jaankari ke liye kripya 9421791854 par sampark karein 🙏"],
  },
  question_location: {
    en: ["To know how to reach RL Hospital, Jalgaon, please call 9421791854 🙏"],
    mr: ["आरएल हॉस्पिटल, जळगाव येथे येण्याच्या माहितीसाठी कृपया 9421791854 वर फोन करा 🙏"],
    mr_latn: ["RL Hospital, Jalgaon yethe yenyachya mahitisathi krupaya 9421791854 var phone kara 🙏"],
    hi: ["आरएल हॉस्पिटल, जलगांव पहुँचने की जानकारी के लिए कृपया 9421791854 पर फ़ोन करें 🙏"],
    hi_latn: ["RL Hospital, Jalgaon pahunchne ki jaankari ke liye kripya 9421791854 par phone karein 🙏"],
  },
  question_other: {
    en: ["Please call 9421791854 and our team will guide you 🙏"],
    mr: ["कृपया 9421791854 वर फोन करा, आमची टीम तुम्हाला मार्गदर्शन करेल 🙏"],
    mr_latn: ["Krupaya 9421791854 var phone kara, aamchi team tumhala margdarshan karel 🙏"],
    hi: ["कृपया 9421791854 पर फ़ोन करें, हमारी टीम आपका मार्गदर्शन करेगी 🙏"],
    hi_latn: ["Kripya 9421791854 par phone karein, hamari team aapka margdarshan karegi 🙏"],
  },
  medical: {
    en: ["We can only share general information here. For your health concern, please see a doctor: General Physician OPD 24x7, call 9421791854 🙏"],
    mr: ["येथे आम्ही फक्त सर्वसाधारण माहिती देऊ शकतो. तुमच्या त्रासासाठी कृपया डॉक्टरांना भेटा: General Physician OPD 24x7, फोन 9421791854 🙏"],
    mr_latn: ["Yethe aamhi fakt sarvasadharan mahiti deu shakto. Tumchya trasasathi krupaya doctoranna bheta: General Physician OPD 24x7, phone 9421791854 🙏"],
    hi: ["यहाँ हम केवल सामान्य जानकारी दे सकते हैं। अपनी तकलीफ़ के लिए कृपया डॉक्टर से मिलें: General Physician OPD 24x7, फ़ोन 9421791854 🙏"],
    hi_latn: ["Yahan hum sirf samanya jaankari de sakte hain. Apni takleef ke liye kripya doctor se milein: General Physician OPD 24x7, phone 9421791854 🙏"],
  },
  emergency: {
    en: ["In an emergency please call 9421791854 right now or come to the General Physician OPD 24x7 🙏"],
    mr: ["तातडीच्या वेळी कृपया आत्ताच 9421791854 वर फोन करा किंवा General Physician OPD 24x7 मध्ये या 🙏"],
    mr_latn: ["Tatdichya veli krupaya aatach 9421791854 var phone kara kinva General Physician OPD 24x7 madhe ya 🙏"],
    hi: ["आपातकाल में कृपया अभी 9421791854 पर फ़ोन करें या General Physician OPD 24x7 में आएँ 🙏"],
    hi_latn: ["Aapatkal mein kripya abhi 9421791854 par phone karein ya General Physician OPD 24x7 mein aayein 🙏"],
  },
  complaint_dm: {
    en: ["Hello, thank you for telling us. 🙏 Our team will look into it. Please call 9421791854 so we can help you."],
    mr: ["नमस्कार, आम्हाला कळवल्याबद्दल धन्यवाद. 🙏 आमची टीम यावर लक्ष देईल. कृपया 9421791854 वर फोन करा."],
    mr_latn: ["Namaskar, aamhala kalavlyabaddal dhanyawad. 🙏 Aamchi team yavar laksha deil. Krupaya 9421791854 var phone kara."],
    hi: ["नमस्कार, हमें बताने के लिए धन्यवाद। 🙏 हमारी टीम इस पर ध्यान देगी। कृपया 9421791854 पर फ़ोन करें।"],
    hi_latn: ["Namaskar, humein batane ke liye dhanyawad. 🙏 Hamari team ispar dhyan degi. Kripya 9421791854 par phone karein."],
  },
};

export const HOSPITAL_REACTIONS = ["Thank you! 🙏💙", "धन्यवाद! 🙏💙", "Dhanyawad! 🙏💙"];
