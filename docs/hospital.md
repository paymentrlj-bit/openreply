# RL Hospital smart replies

One OpenReply install can answer for both RL Jewels and RL Hospital. Each Instagram
account gets its own voice. Nothing changes for the jewellery account.

## Turn it on
Set these on the **worker** (Oracle) and in Vercel, then restart the worker:

| Variable | Value |
|---|---|
| `ENGAGE_HOSPITAL_ACCOUNTS` | the hospital's Instagram username(s), comma separated, e.g. `rl_hospital` (case and `@` do not matter) |
| `ENGAGE_BRAND_NAME` | name in the daily digest email (default `RL Jewels`; the digest covers every connected account) |
| `ENGAGE_MODE` | `dry-run` first, `live` after review |

`ENGAGE_PROFILE=hospital` makes the whole deployment hospital-only (use it for a separate install).

## What the hospital voice does
- **Symptoms, medicine, treatment, any health question** (comment or DM): one fixed reply, never AI text:
  "general information only, please see a doctor, General Physician OPD 24x7, 9421791854".
- **Emergency words** (emergency, ambulance, accident, इमर्जन्सी...): "call 9421791854 right now".
- **Cost / fees**: "please call 9421791854". No price, offer, camp or discount is ever stated.
- **OPD timing / appointment**: "OPD is open 24x7, call 9421791854".
- **Thanks / praise**: a short AI reply, checked by the guard. A reply that says best / number one /
  leading / top / cure / guarantee / success rate, or that sounds like medical advice, is replaced by a fixed thank-you.
- **Complaints**: no automatic message. Staff get an email and the item appears in the digest.
- **DMs**: only thank-yous are answered automatically. Everything else is an email alert for staff.
- No doctor names, no patients, no numbers other than the fixed phone number.

The wording lives in `lib/engage/hospital/` (`templates.ts`, `faq.ts`, `rules.ts`). Edit there and run `npm test`.
Marathi, Hindi and Hinglish wording are drafts: have a Marathi speaker approve them before `live`.
