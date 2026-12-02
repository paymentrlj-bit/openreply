import type { FaqEntry } from "../faq-entries";
import { HOSPITAL_TEMPLATES } from "./templates";

/**
 * Owner-approved answers for the hospital. Emergencies come first, then
 * visiting and timing questions. Everything medical is handled by the
 * MEDICAL_QUESTION rule in faq.ts, not here.
 */

const pick = (kind: "emergency") => ({
  en: HOSPITAL_TEMPLATES[kind].en[0],
  mr: HOSPITAL_TEMPLATES[kind].mr[0],
  mr_latn: HOSPITAL_TEMPLATES[kind].mr_latn[0],
  hi: HOSPITAL_TEMPLATES[kind].hi[0],
  hi_latn: HOSPITAL_TEMPLATES[kind].hi_latn[0],
});

export const HOSPITAL_FAQ: FaqEntry[] = [
  {
    id: "emergency",
    keywords: [
      "emergency", "ambulance", "urgent", "accident", "tatkal", "tatdi",
      "इमर्जन्सी", "एमर्जन्सी", "तातडी", "अपघात", "ॲम्ब्युलन्स", "अॅम्ब्युलन्स", "आपातकाल",
    ],
    replies: pick("emergency"),
  },
  {
    id: "opd-timing",
    keywords: [
      "opd", "timing", "timings", "open", "24x7", "24 7", "visiting hours", "appointment", "appoinment",
      "kadhi", "kiti vajta", "वेळ", "अपॉइंटमेंट", "ओपीडी", "किती वाजता", "समय", "कितने बजे",
    ],
    replies: {
      en: "Our General Physician OPD is open 24x7. For an appointment or any detail, please call 9421791854 🙏",
      mr: "आमची General Physician OPD २४x७ सुरू असते. अपॉइंटमेंट किंवा अधिक माहितीसाठी कृपया 9421791854 वर फोन करा 🙏",
      mr_latn: "Aamchi General Physician OPD 24x7 suru asate. Appointment kinva adhik mahitisathi krupaya 9421791854 var phone kara 🙏",
      hi: "हमारी General Physician OPD 24x7 खुली रहती है। अपॉइंटमेंट या जानकारी के लिए कृपया 9421791854 पर फ़ोन करें 🙏",
      hi_latn: "Hamari General Physician OPD 24x7 khuli rehti hai. Appointment ya jaankari ke liye kripya 9421791854 par phone karein 🙏",
    },
    yieldsToRate: true,
  },
];
