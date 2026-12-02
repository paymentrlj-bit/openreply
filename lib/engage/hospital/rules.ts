/**
 * Hospital voice rules (RL Hospital, Jalgaon). Replies are general and polite:
 * never medical advice, never a price, offer or superlative. Anything about a
 * symptom, medicine or treatment gets one fixed safe answer that points to the
 * OPD. The wording in templates.ts and faq.ts should be read once by a
 * Marathi speaker before going live.
 */

export const HOSPITAL_PHONE = "9421791854";
export const HOSPITAL_OPD = "General Physician OPD 24x7";

// Claims a hospital must not make in a public reply (owner rule: no "best").
export const SUPERLATIVE =
  /\b(?:best|no\.?\s?1|number\s?one|top|leading|finest|greatest|unmatched|world[- ]class|100\s?%)\b|सर्वोत्तम|सर्वोत्कृष्ट|नंबर\s?वन|क्रमांक\s?१|अव्वल|सर्वश्रेष्ठ/iu;

// Promises about results or cures.
export const CURE_OR_RESULT =
  /\b(?:cure[ds]?|guarantee[ds]?|permanent(?:ly)?|risk[- ]?free|painless|successful|success rate)\b|पूर्ण\s?बरा|बरे\s?होईल|बरा\s?होईल|हमखास|खात्री|वेदनारहित/iu;

// Anything that sounds like medical advice.
export const MEDICAL_ADVICE =
  /\b(?:dose|dosage|tablets?|capsules?|syrup|antibiotics?|painkillers?|paracetamol|medicine|medication|injection|prescri\w+|diagnos\w+|you (?:have|should take|must take))\b|गोळी|गोळ्या|औषध|डोस|इंजेक्शन|निदान|सिरप/iu;

// Comments that describe a symptom or ask about medicine or treatment. These
// are never answered by the model.
export const MEDICAL_QUESTION =
  /(?<![\p{L}\p{M}])(?:pain|fever|cough|cold|vomit\w*|diabet\w+|sugar|bp|blood pressure|pregnan\w+|treatment|surgery|operation|symptom\w*|medicine|tablet|cure|swelling|infection|rash|headache|chest|breath\w*|dengue|malaria|typhoid|fracture|knee|kidney|liver|cancer|dard|bukhar|tap|khokla|sardi|chakkar|jhatke|dukhi|ghabrat|khansi|ulti|dukhne|dukhat|dukhtay|दुखणे|दुखते|दुखत|वेदना|ताप|खोकला|सर्दी|उलट्या|मधुमेह|शुगर|रक्तदाब|गर्भवती|उपचार|शस्त्रक्रिया|ऑपरेशन|लक्षण|औषध|गोळी|सूज|इन्फेक्शन|डोकेदुखी|छातीत|श्वास|डेंग्यू|मलेरिया|टायफॉइड|फ्रॅक्चर|गुडघे|किडनी|कॅन्सर|दर्द|बुखार|खांसी)(?![\p{L}\p{M}])/iu;

export const HOSPITAL_EMOJI = "🙏 💙 ✨ 🏥";
