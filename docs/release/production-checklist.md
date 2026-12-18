# Production checklist

Last updated 18 December 2026. Work through it from top to bottom. Every box needs a person's initials before the store release.

Nothing secret goes in this file, in chat, in git or in an EAS profile in `eas.json`. Keys go only in the Clerk, Convex, Razorpay and EAS dashboards.

## Where things stand

| | Testers today | Production |
|---|---|---|
| Convex | `optimistic-eel-673` (dev) | `standing-donkey-113`: created, empty, no settings yet |
| Clerk | development instance (`pk_test_…`) | not created yet |
| Razorpay | **live keys on the dev backend**: tester payments are real money | live keys, new webhook |
| EAS build profile | `preview` (APK) | `production` (Play Store bundle) and `production-apk` (installable copy of the same build) |

## 1. Clerk production instance

- [ ] In Clerk, create the production instance for the Mahagathe app.
- [ ] Add the domain Clerk asks for (for example `accounts.mahagathe.org`) and its DNS records. Wait until Clerk shows them verified.
- [ ] Sign-in methods match the test app: email code and Google. The phone number is collected in the app's forms, not used to sign in.
- [ ] Google: create a production OAuth client in Google Cloud under the Foundation's account, then publish the consent screen. Development instances use Clerk's shared keys, but production must use the Foundation's own.
- [ ] Under **Native applications**, allow the redirect `mahagathe://sso-callback`, and register the Android package `org.mahagathe.app` with the release signing certificate's SHA-256 fingerprint (from `eas credentials`).
- [ ] Create a JWT template named exactly `convex`.
- [ ] Note the publishable key (`pk_live_…`) and the **Frontend API URL** (the issuer). Both are needed below.
- [ ] Email: set the sender name to "Mahagathe", and check the code email's wording and logo.

## 2. Convex production (`standing-donkey-113`)

- [ ] Environment variables, set in the Convex dashboard (prod deployment):
  - `CLERK_JWT_ISSUER_DOMAIN`: the production Frontend API URL from step 1. **Not** the dev `…clerk.accounts.dev` one.
  - `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`: live keys.
  - `RAZORPAY_WEBHOOK_SECRET`: the new secret from step 3.
  - `FORM_ALERT_WEBHOOK_URL`: optional. Where the team hears about new forms (Slack, Google Chat and similar). Without it, forms are saved but nobody is told.
  - `EMBEDDINGS_API_KEY`: only if search by meaning is wanted. Otherwise search uses plain matching.
- [ ] Deploy the functions from the release commit: `npx convex deploy`.
- [ ] Add the content, without any sample gatherings: `npx convex run --prod seed:run '{"production":true}'`.
- [ ] Check the data in the dashboard:
  - **Must be empty:** `events` (only real gatherings, added later), `users`, `profiles`, `donations`, `registrations`, `sanghaForms`, `volunteerApplications`, `mandalas`, `meditationAccess`, `readingPositions`, `savedVakyams` and `reflectionNotes`.
  - **Must hold the content:** `vakyams` (40), `episodes`, the riddles, `vibhagas` (8) and `donationPurposes` (9).
- [ ] Never copy data from the dev deployment. Tester accounts, forms and payments stay in dev.

## 3. Razorpay

- [ ] Add a webhook to `https://standing-donkey-113.convex.site/razorpay/webhook`, for the payment link events (paid, cancelled, expired). Put its secret into Convex as `RAZORPAY_WEBHOOK_SECRET`.
- [ ] Remove or pause the webhook that points to `optimistic-eel-673`.
- [ ] Put **test** keys (`rzp_test_…`) on the dev deployment, so testers stop paying real money.
- [ ] Reconcile the payments testers made on the dev backend (17–18 December), and refund any that weren't meant as gifts.
- [ ] 80G: the receipt step for donor details (PAN and address) and the Trust's 80G registration are still open. Decide before a donor asks for a receipt.

## 4. EAS production environment

- [ ] In EAS → Environment variables → **production** (plain text, not secret: they ship inside the app anyway):
  - `EXPO_PUBLIC_CONVEX_URL` = `https://standing-donkey-113.convex.cloud`
  - `EXPO_PUBLIC_CONVEX_SITE_URL` = `https://standing-donkey-113.convex.site`
  - `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` = the `pk_live_…` key
- [ ] Do **not** set `EXPO_PUBLIC_MG_DEMO` anywhere.
- [ ] The `production` profile sets `EXPO_PUBLIC_APP_ENV=production`. A production build missing a key, or holding a `pk_test_` key, stops at launch instead of running the demo.

## 5. Build and check the build

- [ ] Raise `version` in `app.json` (for example 1.0.0 → 1.0.1). `autoIncrement` raises the Android version code.
- [ ] `eas build -p android --profile production-apk` and install it on two phones.
- [ ] Check the bundle inside the APK: it must contain `standing-donkey-113` and `pk_live_`, and must **not** contain `optimistic-eel-673` or `pk_test_`. For example: `unzip -p app.apk assets/index.android.bundle | grep -c optimistic-eel-673` must print 0.
- [ ] Smoke test on both phones:
  - first launch;
  - sign in with Google and with an email code;
  - read episodes 1 to 4;
  - register for Samatha;
  - both WhatsApp buttons open the group;
  - a ₹1 gift through Razorpay, then the receipt appears;
  - a reminder set 3 minutes ahead arrives on time, after allowing "Alarms & reminders";
  - delete the test account afterwards.
- [ ] `eas build -p android --profile production` for the Play Store bundle.

## 6. Play Store

- [ ] Play Console app with package `org.mahagathe.app`; Play App Signing on. Add Play's signing SHA-256 to Clerk (step 1).
- [ ] Privacy policy URL (mahagathe.org).
- [ ] Data safety form. The app collects name, age band, email, phone in forms, guardian details for minors, payment status (Razorpay handles card and UPI details), reading progress and practice registration. Notifications are local only.
- [ ] Content rating, and the target audience: minors use the app with guardian consent.
- [ ] Exact alarms: the app requests `SCHEDULE_EXACT_ALARM` (off until the person allows it). It does not request `USE_EXACT_ALARM`, so no Play declaration is needed.
- [ ] Store listing: title, short and full description, screenshots, feature graphic, icon.
- [ ] Release to internal testing first, then production.

## 7. After launch

- [ ] Add real gatherings in the Convex dashboard (`events`) as they are announced. Sangha hides the section when there are none.
- [ ] Keep testers on the `preview` profile against the dev backend. Never point a preview build at production.
