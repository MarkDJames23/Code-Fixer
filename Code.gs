// === BEGINNING OF CODE: GMAIL AI AUTO-RESPONDER v29 ===
/**
* ============================================================================
* GMAIL AI AUTO-RESPONDER v29 — "EXPANDED 14-SENDER CARRIER PDF AUTO-DOWNLOADER + AUTOMATIC POD PACKET PROCESSOR & RINGCENTRAL VOICEMAIL MARK-AS-READ"
* AUTO-DOWNLOADS INCOMING POD/BOL PDFs TO `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40`, IMMEDIATELY INDEXES EVERY PAGE'S ORDER # & ITEM DESCRIPTION
* INTO `_POD_Descriptions_Master_Cache.json`, MOVES PROCESSED PDFs TO `Processed_POD_Packets_Archive`, AND MARKS ANSWERED CARRIER VOICEMAILS READ!
* ============================================================================
* What's New in v29:
*  1. EXPANDED 14-SENDER CARRIER BOL / POD PDF AUTO-DOWNLOADER (`CONFIG.AUTO_PDF_DOWNLOAD_SENDERS`):
*     - Expanded from 6 to 14 exact carrier PDF senders (adding `agentemails@pilotdelivers.com`, `alerts@shipnsd.com`,
*       `alvandermotten@hubgroup.com`, `laura.stowe@estes-express.com`, `rdeagan@aitworldwide.com`, `rcastillo@aitworldwide.com`,
*       `chdavis@aitworldwide.com`, `srhatfield@aitworldwide.com`, and `shipper_complete@zendesk.jbhunt.com` alongside
*       Amber Trongo, Bradly Neal, Dickerson Customer Care, EFW Home Returns, EFW Updates, and Michelle Murry).
*     - Deduplicates by SHA-256 PDF byte hash (`AUTO_PDF_SAVED_SHA256_V29`) across revised cargo alerts so identical PDFs aren't duplicated!
*  2. AUTOMATIC BACKGROUND POD PACKET PROCESSOR -> `Processed_POD_Packets_Archive` (`autoProcessIncomingPodFolderToArchiveV29_`):
*     - Right after downloading new PDFs into `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40` (and on every 15-min cycle for any manually dropped PDFs),
*       automatically slices multi-page PDFs into 8-page chunks via `pdf-lib`, extracts every order's Order #, Alt Ref #s, Account,
*       Customer Name, Item Description, AI Synopsis, Pickup flag, exact 1-based Page #s, and Archive Drive File ID via Gemini Vision,
*       saves them into `_POD_Descriptions_Master_Cache.json` inside `1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy`, and moves the processed PDF
*       into `Processed_POD_Packets_Archive`!
*     - Because every emailed POD is automatically archived & indexed by Order # + Archive File ID + Page #, your Manifest `Exceptions` tab
*       pulls single-order PODs straight from Google Drive with zero Gmail scanning needed!
*  3. RINGCENTRAL VOICEMAIL MARK-AS-READ ON CARRIER EMAIL BRIDGE REPLIES (`markEmailResponderRcMessageRead_`):
*     - Whenever `CARRIER_VM_EMAIL_REPLY` sends an AI email reply to a carrier account (AIT, Hub Group, Estes, EFW, Maersk, etc.)
*       for a carrier voicemail (`task.vmId`), automatically marks that voicemail as `Read` in RingCentral (`PUT .../message-store/<vmId>`)
*       while leaving any unmatched/unresolved voicemails `Unread`!
* What's New in v28:
*  1. HARD FREEZE PANE BETWEEN COLUMN B & COLUMN C ON `Rules_&_Senders` (`rulesSheet.setFrozenColumns(2)`):
*     - Keeps Column A (`Active?`) and Column B (`Sender Email Address`) pinned on the left while you scroll horizontally
*       across Reply Mode, Account Scope, DispatchTrack, RingCentral, Always Read/Delete, Complete AI, and Reply Instructions.
*     - Splits Row 1 & Row 2 header banners cleanly at the Column B|C boundary (`A1:B1` + `C1:K1` and `A2:B2` + `C2:K2`) so
*       Google Sheets never throws a `"can't freeze columns across merged cells"` exception!
*  2. HARD FREEZE PANE BETWEEN COLUMN C & COLUMN D ON `Reply_Log` (`logSheet.setFrozenColumns(3)`):
*     - Keeps Column A (`Timestamp`), Column B (`Action Taken`), and Column C (`Email Category`) pinned on the left while you
*       scroll horizontally across Sender, Subject, Order #s, Account, DT Status, PODs, Gmail Link, AI Preview, and Notes.
*     - Splits Row 1 & Row 2 header banners cleanly at the Column C|D boundary (`A1:C1` + `D1:L1` and `A2:C2` + `D2:L2`).
*  3. AUTO-APPLIED ON SHEET RELOAD (`ensureHardFrozenColumns_()` in `onOpen()`):
*     - Automatically unmerges any old full-width Row 1/2 banners and locks in both hard freeze lines the moment you reload
*       your Google Sheet (and preserves them across `🔧 Repair / Refresh Sheet Tabs` and `🔄 Scan Gmail (30 Days)`!).
* What's Fixed & Upgraded in v27:
*  1. STRICT EXACT-EMAIL-ONLY RULES (`isValidExactSenderEmail_` — ZERO `@domain` CATCH-ALLS):
*     - Removed all 19 `@domain` catch-all rules (`@maersk.com`, `@hubgroup.com`, ..., `@forwardair.com`) from the codebase
*       and renamed Column B to `Sender Email Address`.
*     - Automatically strips out any `@domain` rows (Rows 58–76) AND any shifted banner/header/boolean artifact rows
*       (Rows 30–33: `⚪ Auto-Trigger...`, `🟢 Active Rules: 1`, `Active?`, `TRUE`) the moment you run
*       `🔄 Scan Gmail (30 Days) & Update Senders List` or `🔧 Repair / Refresh Sheet Tabs & Formatting (Safe)`!
*     - Fixes the phantom `🟢 Active Rules: 1` count caused by Row 33's shifted `TRUE` value.
*  2. RESPECTS MANUALLY DELETED SENDER ROWS ON FUTURE 30-DAY GMAIL SCANS:
*     - Stops force-reseeding default rows onto an already-populated sheet, and tracks any sender rows you manually delete
*       (`USER_DELETED_SENDERS_V27`) so future `🔄 Scan Gmail (30 Days)` runs never re-add emails you removed!
*  3. ROW-DELETION & FORMULA INTEGRITY HARDENING ACROSS ALL 3 TABS:
*     - Wraps all KPI summary formulas on `Rules_&_Senders`, `Reply_Log`, and `AI Learning` in `INDIRECT(...)` so manually
*       deleting rows never shrinks formula ranges or causes `#REF!` errors, trims excess trailing rows cleanly, and guards
*       `onEdit(e)` against bottom-row deletions.
* What's New in v26 (Automatic Multi-PDF Carrier BOL / POD Downloader):
*  - On every 15-minute automatic run AND every manual `⚡ Check Unread Emails & Manifest Queue Now` click,
*    `autoDownloadCarrierPdfAttachmentsToDrive_()` scans incoming Gmail messages from your 6 carrier PDF senders
*    (even if a sender isn't checked `Active?` on `Rules_&_Senders`, and even if 0 rules are checked yet!):
*      1. `amber.trongo@maersk.com` (Maersk DTW Transfer BOL packets — saves ALL attached `allHawbPdf - ... .pdf` files, ignores `.csv` / signature `.png`s!)
*      2. `bradly.neal@maersk.com` (Maersk DTW updated pickup/delivery BOL PDFs)
*      3. `customercare@dickersontransportation.com` (Dickerson `DTSODR...pdf` order packets)
*      4. `efwhomereturns@efwnow.com` (`Housebills.pdf` & return disposition PDFs — automatically prefixes generic `Housebills.pdf`
*         filenames with date + message suffix so multiple EFW emails never overwrite each other in Drive!)
*      5. `efwupdates@efwnow.com` (`PickupAlert_...pdf` & `HAWB_...pdf` — detects PDF magic bytes `%PDF` even when EFW sends
*         `application/octet-stream`, while skipping Excel `.xlsx` daily unscheduled reports!)
*      6. `michelle.j.murry@jbhunt.com` (JB Hunt PDF attachments)
*  - Saves every PDF directly into Google Drive Folder ID `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40` (ready for 1-click loading in
*    your Manifest's `2️⃣ Upload POD Packet PDFs` tool!), skips messages already downloaded (even after your Manifest archives
*    processed PDFs out of `1v_DGfIf...` into `Processed_POD_Packets_Archive`!), leaves read/unread state untouched so normal
*    AI reply rules & morning BOL visibility still work, and logs `PDF-SAVED` onto `Reply_Log`!
* PROCESSES `_Manifest_Gmail_Bridge_Queue.json` FROM DAILY MANIFEST SHEETS USING THIS WORKBOOK'S PERMANENT GMAIL AUTH!
* 11-COL CONSOLE: COL F `Use DispatchTrack?` • COL G `Use RingCentral?` • COL H `Always Mark as Read` •
* COL I `Always Delete` • COL J `Send a Complete AI Response` • COL K `AI Reply Instructions`
* ============================================================================
* What's New in v22 (Zero-Permission-Headache Manifest Drive Bridge):
*  - Automatically checks `_Manifest_Gmail_Bridge_Queue.json` in your Manifest Google Drive folder
*    (`123I7O1oicB9XiNSZiWRYtLanD8yPzCBE`) on every 15-minute run, every `⚡ Check & Process Unread Emails Now` click,
*    and via `🤖 AI Email Responder -> 🔗 Process Queued Manifest Voicemail Emails & Unable PODs Now`!
*  - Executes two Gmail tasks on behalf of daily Manifest sheets (so daily Manifest copies NEVER get blocked by Gmail OAuth):
*      1. `CARRIER_VM_EMAIL_REPLY`: Searches your last 2 days of Gmail (`newer_than:2d`) for the Order # spoken in a carrier
*         voicemail (Estes, Hub Group, EFW, Pilot/Maersk, AIT, etc.), cross-references the Caller's Name, checks if unanswered,
*         pulls live DispatchTrack + verified signed single-order PODs + RingCentral SMS context, sends a complete AI email reply,
*         logs `AUTO-SENT (VM BRIDGE)` in `Reply_Log`, and updates `_Voicemails_Inquiries_Master_Queue.json`!
*      2. `STAGE_UNABLE_POD`: Searches Gmail attachments (Pilot/Maersk, Dickerson, EFW, JB Hunt, Estes, etc.) + Drive POD folders
*         (`1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40` & `1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy`), slices out ONLY that single order's POD
*         page(s) via `pdf-lib`, and drops it straight into `13Ri5zA6E1XjluQDYkYXUdbfYpDFLHEfe` (Deliveries) or
*         `1xSF13ahwBr8f0r1TQ7RXMdLgtqPIHcg-` (Pickups)!
* What's New in v21 (`Use RingCentral?` Moved Cleanly Between Column F and `Always Mark as Read`):
*  - Reordered `Rules_&_Senders` columns so both data-lookup toggles sit side-by-side in Columns F & G:
*      * Column F (6):  `Use DispatchTrack?` (Checkbox)
*      * Column G (7):  `Use RingCentral?` (Checkbox — moved from old Col I right between Col F & Always Mark as Read!)
*      * Column H (8):  `Always Mark as Read` (Checkbox)
*      * Column I (9):  `Always Delete` (Checkbox)
*      * Column J (10): `Send a Complete AI Response` (Checkbox)
*      * Column K (11): `AI Reply Instructions`
*  - Non-destructive header-aware migration (`extractExistingRulesBeforeDesign_`) automatically reads your existing
*    `Rules_&_Senders` tab (whether in v18/v19/v20 column order) by header name and moves every sender's existing
*    `Use RingCentral?`, `Always Mark as Read`, and `Always Delete` checkmarks into their new columns with zero data loss!
*
* Prior v20 Capabilities Retained:
* What's New & Fixed in v20:
*  1. SINGLE-POD PAGE EXTRACTION FROM MULTI-POD GOOGLE DRIVE & GMAIL BATCH PDFs (`extractSingleOrderPodFromFileOrBlob_`):
*     - Your scanned hardcopy & POD archive folders contain multi-shipment batch PDFs (e.g. `12-22-2026 #2.pdf`,
*       `Woodland Mall POD's.pdf`, `Transfer BOL's`) with 10–25 PODs in a single file.
*     - Searches Drive by BOTH filename AND OCR'd text inside the PDF (`fullText contains '<Order#>'` + recent batch scans),
*       uses Gemini Vision to locate the exact 1-based page number(s) displaying that unique Order / HAWB / PRO #,
*       and slices out ONLY that single order's page(s) via `pdf-lib` (`copyPages`) into a standalone `Signed_POD_<Order#>.pdf`!
*     - HARD PRIVACY GUARDRAIL: Never attaches an unsplit multi-order batch PDF to an email reply — if a multi-POD
*       file cannot be cleanly isolated down to that single order's page(s), it holds the file back and texts Mark.
*     - Also slices multi-order Gmail BOL packets (`Transfer BOL's`, `Consolidated BOL`, etc.) down to the single order's
*       page(s) when staging unscheduled orders into your `POD's to Print` / `Pick ups to Print` Drive folders!
*  2. COLUMN K (`AI Reply Instructions`) `TRUE` / `FALSE` SHIFT BUG FIXED & AUTO-REPAIRED:
*     - Previously, `scanGmailAndRefreshSendersTab()` merged 11-column Top-25 seed rows alongside 10-column pre-upgrade
*       rows (`existing.length < 25` branch) and called `rulesSheet.clearContents()`, which left old checkbox data validations
*       sitting in Column J while shifting boolean values (`true`/`false`) into Column K (`AI Reply Instructions`).
*     - Fixed `rulesSheet.clearDataValidations()` before writing headers/rows, fixed 10->11 column row normalization,
*       and added automatic self-healing in `extractExistingRulesBeforeDesign_()` so any row on your sheet that currently
*       says `TRUE` or `FALSE` in Column K is automatically restored to its proper tailored sender instructions on Refresh!
*
* Prior v19 Capabilities Retained:
* What's New & Upgraded in v19 (`Send a Complete AI Response` Checkbox in Column J):
*  1. NEW `Send a Complete AI Response` CHECKBOX COLUMN (COLUMN J, RIGHT AFTER COLUMN I):
*     - Added Column J (`Send a Complete AI Response`) directly after Column I (`Use RingCentral?`),
*       shifting `AI Reply Instructions` cleanly to Column K (11-column layout A–K).
*     - When `Send a Complete AI Response` (Col J) is CHECKED for a sender:
*         * a. AI reads the full incoming email thread, analyzes every question/order/request,
*              cross-references DispatchTrack (all 11 accounts), verified signed PODs (plus Pilot
*              Lower/North Drive hardcopy archives), RingCentral customer SMS history (if Col I is on),
*              and Laura's pre-invoice charge calculator when applicable.
*         * b. AI writes a 100% COMPLETE, polished, ready-to-send response with ZERO `[ENTER ...]` or
*              `[CONFIRM ...]` bracketed fill-in placeholders (for items needing physical dock/rate/billing
*              confirmation not yet in the system, AI naturally states we are verifying with our dock/team
*              and will follow right up, while immediately answering every confirmed fact & attaching PODs!).
*         * c. Sends the complete AI reply LIVE to the sender automatically (`AUTO-SENT (COMPLETE AI)`),
*              bypassing `DRAFT` mode and draft-only guardrails for that sender!
*         * d. Smart `onEdit` sync: Checking Column J automatically turns `Active?` (Col A) ON, sets
*              `Reply Mode` (Col C) to `AUTO-SEND`, and unchecks `Always Mark as Read` (Col G) &
*              `Always Delete` (Col H) so they never conflict.
*     - Non-destructive migration automatically upgrades existing 6-, 7-, 8-, or 10-column sheets to 11 columns!
*
* Prior v18 Capabilities Retained:
* What's New & Upgraded in v18:
*  1. NEW PER-SENDER CHECKBOX COLUMNS ON `Rules_&_Senders` (10-COLUMN LAYOUT A–J):
*     - Placed right after Column F (`Use DispatchTrack?`):
*         * Column G: `Always Mark as Read` (Checkbox) — Automatically marks unread emails from
*           that sender as Read (`thread.markRead()`) with zero AI reply/draft created.
*         * Column H: `Always Delete` (Checkbox) — Automatically marks read & moves inbox threads
*           from that sender to Gmail Trash (`thread.moveToTrash()`) with zero AI reply/draft created
*           (includes teammate/internal-sender safety protection so active replies are never trashed).
*         * Column I: `Use RingCentral?` (Checkbox) — Per-sender toggle controlling RingCentral
*           customer SMS lookup & proactive unscheduled heads-up texts.
*         * Column J: `AI Reply Instructions`
*     - Smart `onEdit` wiring: Checking `Always Mark as Read` (Col G) or `Always Delete` (Col H)
*       automatically turns `Active?` (Col A) ON and keeps Col G & Col H mutually exclusive;
*       unchecking `Active?` cleanly pauses Col G & Col H.
*     - Non-destructive migration automatically upgrades existing 6-, 7-, or 8-column sheets!
*  2. LIVE 30-DAY GMAIL ABUNDANCE SCANNER & TAB REFRESH BUTTON (`scanGmailAndRefreshSendersTab`):
*     - Available anytime from BOTH the top `🤖 AI Email Responder` menu AND the Live Sidebar Console!
*     - Pre-loads your Top 25 operational Gmail senders (last 30 days) with exact `Account Scope` (Col D),
*       AND live-scans your Gmail inbox (`newer_than:30d`) every time you click it.
*     - Any sender sending an abundance of emails (`CONFIG.ABUNDANCE_MIN_THREADS_30D = 3`+ threads in 30 days,
*       including high-volume bots, promos, alerts, or new carrier reps) not already in Column B is
*       automatically added to `Rules_&_Senders`, formatted, and highlighted so you can check
*       `Active?`, `Always Mark as Read`, or `Always Delete` in 1 click!
*
* Prior v17 Capabilities Retained:
* ALL 11 DISPATCHTRACK ACCOUNTS • GEMINI POD SIGNATURE CHECK & PILOT HARDCOPY
* DRIVE FALLBACK • RINGCENTRAL HARDCOPY ALERT SMS TO MARK (616-292-2837) •
* PROACTIVE CUSTOMER HEADS-UP SMS + AUTO PRINT FOLDERS • LAURA CHARGE CALC
* (POWERED BY GEMINI API • ZZZZZ'S MOVING & DELIVERY EDITION)
* ============================================================================
* What's New & Upgraded in v17 (Signed-POD Vision Verification, Pilot Hardcopy Drive Folders,
* Missing-Signature Follow-Up + SMS Alert to Mark, & End-to-End Sweep-List Rules):
*  1. EXACT PRINT-QUEUE GOOGLE DRIVE FOLDER IDs LOCKED IN:
*     - Delivery PODs to Print (`PODS_TO_PRINT_FOLDER_ID`): `1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG`
*     - Pickup PODs to Print (`PICKUPS_TO_PRINT_FOLDER_ID`): `1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q`
*  2. GEMINI VISION BOTTOM-OF-POD CUSTOMER SIGNATURE VERIFICATION + CARRIER-SPECIFIC HARDCOPY FALLBACK:
*     - Whenever the script prepares to attach a POD from DispatchTrack, Gemini multimodal vision inspects
*       whether the document is a POD/receipt paper and checks the bottom signature area to verify if a
*       customer signature is present (because drivers sometimes snap the paper POD photo BEFORE the
*       customer signs it!).
*     - FOR PILOT / MAERSK ORDERS ONLY:
*         * If the DispatchTrack POD lacks a customer signature (or has 0 PODs in DT), it DOES NOT send
*           that unsigned POD! Instead, it searches your scanned hardcopy Pilot Drive folders (+ `Processed`):
*             - Lower Michigan Pilot Hardcopy Folder: `1hVt_SaYHRHi88VB5KdeSruLSZzAUe5gn`
*             - Northern Michigan Pilot Hardcopy Folder: `1x_3BoT-DjA_AUIuz3Zq5s3O6Q0kLg12-`
*           (auto-prioritized by North Zone 5-digit ZIP, checking both folders so no signed hardcopy is missed!).
*         * If the signed hardcopy PDF is found in those folders, it attaches that signed hardcopy PDF instead!
*     - FOR ALL OTHER CARRIERS (Hub Group / NSD, Dickerson Transportation, Estes Final Mile, EFW,
*       AIT Worldwide, JB Hunt, Werner):
*         * Strictly uses DispatchTrack PODs ONLY (never pulls from Pilot hardcopy folders or generic Drive
*           PDFs for non-Pilot carriers!).
*  3. MISSING-SIGNATURE FOLLOW-UP PLAYBOOK (`MISSING_POD_SIGNATURE_FOLLOWUP`) + RINGCENTRAL SMS TO MARK:
*     - Whenever ANY carrier replies/emails saying a POD has no customer signature at the bottom ("missing
*       signature", "no signature on POD", "unsigned POD", "need signed copy"):
*         a) Replies politely explaining that the driver must have taken the POD photo prior to obtaining
*            the customer's signature and that we will pull the signed hardcopy POD and send it over.
*         b) Automatically sends an instant RingCentral SMS alert to Mark at `616-292-2837` (`+16162922837`)
*            with the carrier, Order #, and Customer Name so Mark knows a hardcopy POD pull was requested!
*  4. COMPLETE END-TO-END SWEEP-LIST & STATUS ENGINE (DAWN, ANITA, AYANNA, CHELSEA, HUB GROUP, ESTES):
*     - Delivered / Finished orders automatically attach verified PODs even if the email only asked for "updates".
*     - Pickups with 2+ unanswered outreach attempts (2+ outbound RingCentral texts with 0 customer replies,
*       or 2+ unanswered Gmail outreach messages) automatically report: "This customer is not being responsive
*       and this pickup order needs to be canceled." (and skip print-folder staging!).
*     - Orders not in DispatchTrack & with 0 prior outreach: searches Gmail for the customer's phone & POD/email,
*       sends the proactive RingCentral heads-up SMS when a mobile # is found, saves the POD attachment (or exports
*       the unresponded carrier email itself / Google Doc print sheet) into `1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG` or
*       `1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q`, and tells the carrier we will reach out to get the customer scheduled!
* ============================================================================
* What's New & Upgraded in v16 (Automatic Google Drive POD & Pickup Print-Queue Staging After Heads-Up SMS):
*  - Right after sending a proactive RingCentral heads-up SMS to a customer on an unscheduled order:
*      1) Routes by Service Type:
*         • Deliveries -> Google Drive folder `"POD’s that need to be printed"`
*         • Pickups / Returns -> Google Drive folder `"Pick ups that need to be printed"`
*         (Automatically finds your existing folder in Drive or creates it cleanly if not created yet!)
*      2) Checks the Current Email Thread First:
*         • Inspects the email thread being answered for a POD / Waybill / HAWB / BOL attachment matching
*           the order and saves it directly into the target print folder (`<Order#> - <FileName>`).
*      3) Searches Across All of Gmail (+ DispatchTrack / Drive Archives) If Not Attached to Current Email:
*         • Searches your Gmail mailbox (`PILOT CARGO ALERT - MAWB`, `Transfer BOL's`, `Pickup Order`,
*           `Return Routing`, carrier tenders, etc.) to locate the order's POD/BOL PDF or image and places
*           it in `"POD’s that need to be printed"` or `"Pick ups that need to be printed"`.
*      4) Missing-POD Fallback -> Creates a Native Google Doc Inside the Correct Print Folder:
*         • If no POD attachment can be found in the current email or anywhere in Gmail, automatically
*           creates a native Google Doc titled `"<Order#> - This POD needs to be printed"` directly inside
*           `"Pick ups that need to be printed"` (for pickups) or `"POD’s that need to be printed"` (for
*           deliveries) stating `"This POD needs to be printed"` with the order number, carrier, customer
*           name, address, phone, and item details!
*      5) Includes Per-Folder Duplicate Prevention + 1-Click `"🖨️ Open POD’s & Pick ups to Print Folders"`
*         in the `🔍 DispatchTrack & POD Diagnostics` menu!
* ============================================================================
* What's New & Fixed in v15 (Proactive RingCentral Heads-Up SMS for Unscheduled Orders + Carol Straight Fixes):
*  1. PROACTIVE RINGCENTRAL HEADS-UP SMS ON UNSCHEDULED ORDERS WITH 0 PRIOR TEXTS (`sendProactiveUnscheduledHeadsUpSms_`):
*     - Whenever a carrier emails asking for a status/scheduling update on an order, the script checks
*       DispatchTrack FIRST. If the order is NOT yet scheduled in DispatchTrack (and not already routed on
*       a recent Daily Manifest sheet) AND RingCentral shows ZERO text messages with that customer in the
*       last 14 days:
*         a) Inspects the DispatchTrack order's `<service_type>`, `<description>`, `<notes>`, order number,
*            and account (using the exact same service detector as `Manifest_Delivery_Confirmations_MASTER_v92`:
*            `Pickup` vs `TV Swap` vs `White Glove Assembly` vs `White Glove` vs `Room of Choice` vs
*            `Threshold` vs `Delivery`, plus clean shipper name & clean item description when available).
*         b) Automatically sends a polite RingCentral SMS from `+16165513255` letting the customer know we
*            have their specific delivery or pickup (never promising a specific date/window yet!) and that
*            our office will reach out to get it scheduled as soon as we know when our truck will be in
*            their area!
*         c) Enforces multi-layer safety guards: Quiet Hours (`8:00 AM – 8:00 PM` Eastern), persistent
*            `DocumentProperties` + `ScriptCache` per-order & per-phone dedup so a customer is NEVER
*            double-texted across repeat carrier follow-up emails, `sanitizeOutgoingCustomerSms_()` stripping
*            `"Dummy"` / `"Pilot /"` / `"- Billing"`, landline detection, and a 1-click ON/OFF toggle in the
*            Sidebar & `⏱️ Schedule, Auto-Read & Security` menu!
*         d) Feeds the exact sent timestamp & message into Gemini so the email reply back to the carrier
*            confirms we just sent the customer a heads-up text and will schedule them once our next route
*            in their area is set!
*  2. Fixed Closing-Ack Skip on `"Please contact customer and schedule pick up ... thank you"` + Orderless Phone Recovery:
*     - Prevents action emails ending in `"thank you"` (like Hub Group / `@easo.com` `"Please contact customer
*       and schedule pick up as soon as possible, thank you. Customer asked to ascalated. Really upset."`)
*       from ever being misclassified as a short `"Thank you"` closing ack, while recovering missing Order #s
*       from Gmail / Daily Manifests by customer phone number and forcing `DRAFT` on upset/escalated requests!
* ============================================================================
* What's Fixed & Upgraded in v14 (Caught Directly From Mark's Live Mixed-Request Test Email!):
*  1. Personal Test Email Support (`markdjames23@yahoo.com`) + Rule-Scope Triggering on `LAURA_CHARGE_CALC`:
*     - Fixes `detectLauraChargeRequestScenario_()` so sending a simulated Laura charge/POD test email
*       from `markdjames23@yahoo.com` (or any sender whose rule `Account Scope` is `Pilot / Maersk` or
*       whose PROs match 9-/10-digit Pilot/Maersk format) triggers the full 4-Stage Laura Charge Calculator +
*       Mixed POD splitter instead of falling through to the generic `BULK_SWEEP_LIST` status playbook!
*  2. Curly / Smart Apostrophe Support (`POD’s` / `POD‘s` in Apple Mail & iPhone):
*     - Updates `isPodRequested_()` and `splitMixedPodAndChargeRequest_()` to recognize Unicode curly
*       apostrophes (`’` / `‘`) in `"I still need POD’s for 402551323 402489502 402523902"` so
*       `` word-boundary regexes never miss `POD’s`!
*  3. Fair Round-Robin Multi-Order POD Attachment Distribution + Exact Per-Order Attached List:
*     - Raises `MAX_POD_ATTACHMENTS` from `6` to `12` (still strictly capped at `20 MB` total under Gmail's
*       25 MB limit) AND upgrades `downloadPodAttachmentsFromMatches_()` to attach **round-robin** across
*       all requested POD orders (Pass 1 attaches the primary POD PDF/photo for EVERY requested POD order
*       first, then Pass 2+ adds extra delivery photos up to the cap).
*     - Prevents Order #1's 4–6 camera photos from starving Order #3 of its POD, and passes the exact list
*       of `attachedOrderNos` to Gemini so AI NEVER claims `"POD attached"` on an order whose file wasn't attached!
*  4. 10-Digit Typo PRO Extraction (`4025600420`):
*     - Ensures 10-digit typo PRO numbers like `4025600420` are cleanly extracted alongside 9-digit HAWBs
*       and flagged `[NOT FOUND IN OUR SYSTEM / PODs — VERIFY PRO # OR IF HANDLED BY ANOTHER AGENT]`.
* ============================================================================
* What's New & Upgraded in v13 (RingCentral Customer SMS Cross-Reference for Unscheduled Orders):
*  - Whenever a carrier emails asking for a status update on an order (Single Status, Multi-Order
*    Sweep List, Pickup/Return status, or Service/Recovery update), the script checks DispatchTrack
*    FIRST to see if the order already has a scheduled date / active route status.
*  - If the order is NOT yet scheduled in DispatchTrack (no date or still Pending/New/Unscheduled):
*      1) Extracts the customer's phone number(s) directly from DispatchTrack XML (`<customer><phone_number>`,
*         `<phone>`, `<phone1>`, `<cell_phone>`, `<mobile_phone>`), filtering out known carrier/office lines.
*      2) If the order wasn't in DispatchTrack XML yet at all, falls back to scanning the incoming email
*         thread + Gmail MAWB Cargo Alerts / Transfer BOLs for that order's consignee phone number!
*      3) Cross-references the customer's normalized E.164 phone (`+1XXXXXXXXXX`) against RingCentral's
*         `/restapi/v1.0/account/~/extension/~/message-store?messageType=SMS` (14-day lookback, using your
*         exact Manifest Delivery Confirmations JWT credentials & 50-minute cached OAuth token) PLUS checks
*         recent Daily Manifest spreadsheets in Drive (`123I7O1oicB9XiNSZiWRYtLanD8yPzCBE`) if already
*         routed onto a truck tab before pushing back to DispatchTrack!
*      4) Passes the real chronological SMS outreach transcript (our outbound scheduling texts + any
*         customer replies, proposed dates, or reschedule notes) to Gemini so the email reply accurately
*         tells the carrier when we contacted the customer and where scheduling stands (e.g., "We texted
*         the customer on 12-24-2026 to schedule an appointment and are awaiting their confirmation" or
*         shares what the customer replied back!).
*      5) Also surfaces the live RingCentral SMS thread right inside the `🔎 Order & POD Photo Lookup`
*         diagnostic card and Tab 2 of `🧠 AI Learning Studio`!
* ============================================================================
* What's Fixed & Upgraded in v12 (Exact Pre-Invoice Printed POD Service-Level Zone Rules — No Rubber Ink Stamps Yet!):
*  - Pre-invoice PODs / Pilot Waybills in Gmail do NOT have bottom-right rubber ink stamps yet (those stamps
*    are only applied after delivery when scanning paper PODs into the invoice upload folder).
*  - Updated Gemini multimodal POD reader (`extractSingleProFromPodBlobWithGemini_`), MAWB Cargo Alert parser,
*    and `normalizePilotFourStampService_()` to determine the 4 billing service levels strictly from the
*    exact printed zones on the emailed POD / Pilot Waybill:
*      1. `Pickup`: Detected when `PICKUP APPOINTMENT` / `Pick Up` / `Customer Returns` is printed OR when
*         the physical Michigan customer address is in the top-left `SHIPPER` block and `CONSIGNEE` is an
*         out-of-state return warehouse (extracts Michigan name, street address, city & 5-digit ZIP from `SHIPPER`!).
*      2. `White Glove`: Checked in the `SPECIAL INSTRUCTIONS` box on the lower-right portion just below the
*         middle of the POD (plus upper-right Domestic Services) for `White Glove`, `Deluxe`, `Premier`, `2 Man`,
*         `Room of Choice`, `Inside`, `Unpack`, `Debris Removal`, or `Assembly`.
*      3. `Drop` vs `Signature Required`:
*         - Checks the UPPER-RIGHT portion of the POD for `"NO SIGNATURE REQUIRED"` — AND checks the
*           `SPECIAL INSTRUCTIONS` section (lower-right below middle) for `"NO SIGNATURE REQUIRED"` OR
*           conditional unattended drop authorization (e.g., `"if customer is not home, you can drop without
*           signature"` / `"leave without signature"` / `"ok to drop without signature"`), while explicitly
*           rejecting prohibitions like `"DO NOT LEAVE / DO NOT DROP WITHOUT SIGNATURE"`.
*         - CRITICAL FIX: `"HOME DELIVERY-BASIC"` / `"BSR"` ALONE does NOT make an order `Drop`! Unless
*           `"NO SIGNATURE REQUIRED"` (upper-right or Special Instructions) or `"if not home, drop without
*           signature"` (Special Instructions) is explicitly printed, it defaults strictly to `Signature Required`!
*
* What's New & Upgraded in v11 (Pre-Invoice Pilot & North Zone Charge Calculator for Laura & Lauren):
*  1. PLAYBOOK #10 (`LAURA_CHARGE_CALC`) + DEDICATED RULES FOR LAURA SMITH & LAUREN ROSS:
*     - Detects delivery/pickup charge & cost-list inquiries from `l.smith@maersk.com`,
*       `lauren.ross@maersk.com`, and `@maersk.com` / `@pilotdelivers.com` billing threads.
*     - ALWAYS FORCES `DRAFT` MODE (`Action Taken`: `DRAFT (CHARGE CALC)` + Gmail triage label
*       `🛡️ Needs-Mark-Review`) so Mark reviews every dollar figure before clicking Send.
*     - Mixed POD + Charge Support: Handles combined emails (e.g., "need pods 402611768 / need charges
*       for 402635539...") in ONE draft—attaching the requested PODs and calculating the requested charges!
*     - Whole-Day Batch Report & PRO Typo Guardrails: Flags whole-day date requests without PRO numbers
*       (e.g., "Please send charges for 12/21 tvc/grr") with `[RUN & SEND DELIVERY COSTS REPORT FOR ...]`
*       and acknowledges PRO number corrections (e.g., "update 4025600420 to 402600420").
*  2. STAGE 1 — RECENT WEEKLY INVOICE CHECK (`Pilot Invoices` & `Pilot North Invoices`):
*     - Scans the 4 newest weekly invoice spreadsheets in both `Pilot Invoices` (even #s) and
*       `Pilot North Invoices` (odd #s), including `2025`/`2026`/`2027` & monthly subfolders.
*     - If a requested PRO/HAWB is already billed on an existing invoice, pulls the exact billed Base,
*       Fuel, Total, and Invoice # directly without recalculating.
*  3. STAGE 2 — AUTHORITATIVE WEIGHT, ZIP, ADDRESS & SERVICE STAMP FROM GMAIL PODs (NEVER DT WEIGHT!):
*     - STRICT RULE: Never pulls or trusts shipment weights from DispatchTrack! Extracts shipment weight
*       (lbs), physical stop address/5-digit Michigan ZIP (Shipper block for Pickups; Consignee block for
*       Deliveries), completion date, and printed upper-right / lower-right Special Instructions service level (`Drop`,
*       `Signature Required`, `White Glove`, `Pickup`) directly from Gmail POD / HAWB PDFs, images, CSVs,
*       inline `PILOT CARGO ALERT - MAWB` airbill tables, and Drive POD archive PDFs—plus surfaces any
*       prior custom quote Mark emailed on that PRO (e.g., NuStep `$200 plus fuel`)!
*     - "Not Our Order" Guardrail: Outputs `PRO #[NUMBER]: [NOT FOUND IN OUR SYSTEM / PODs — VERIFY IF
*       HANDLED BY ANOTHER AGENT]` when absent from both DispatchTrack and our Gmail PODs/BOLs.
*     - "Missing POD Weight" Guardrail: Outputs `[MISSING POD WEIGHT IN GMAIL — ENTER WEIGHT/CHARGE FOR #...]`
*       on weight-based Lower MI orders whenever no readable weight exists on Gmail POD paperwork yet.
*  4. STAGE 3 & 4 — LIVE BOTTOM-TAB TARIFF / FSC MATH + AUDIT TRAIL + `💲 Test Laura Charge Calculator` UI:
*     - Dynamically reads `'Pilot North Tariff'`, `'Pilot Tariff'`, and `'Pilot FSC'` from the newest
*       weekly invoice in `Pilot North Invoices` and `Pilot Invoices` (cached 30m) + calculates exact
*       `Maps.newDirectionFinder()` driving miles from `3761 Eastern SE, Grand Rapids MI 49508` (cached).
*     - Logs full transparent per-PRO math in `Reply_Log` Col L and adds a 2-tab `💲 Test Laura Charge
*       Calculator` interactive tester inside the Visual Order & POD Lookup Modal + Diagnostics Menu!
* ============================================================================
* What's New & Upgraded in v9 (Built From Auditing Zzzzz's Real Gmail Inbox & Sent Replies):
*  1. 9 REAL-WORLD DISPATCH EMAIL PLAYBOOKS (BEYOND BASIC POD & STATUS REQUESTS):
*     - `STATUS_OR_POD`: Single-order status, appointment date/window, & deduplicated POD attachments
*       (never outputs "time window of N/A" when DispatchTrack has a date without a window!).
*     - `BULK_SWEEP_LIST`: Multi-order "Missing PODs / Urgent Passed Deliveries / Dwell / Pickup Updates"
*       lists (e.g., 3–25 orders in one email from Maersk, Estes Final Mile, Hub Group, or Dickerson) —
*       checks every order across DispatchTrack and formats a clean line-by-line bulleted breakdown!
*     - `QUOTE_OR_RATE_REQUEST`: NuStep / Deluxe 2-man White Glove, AIT Beyond / Forward Air GRR recovery,
*       packing, or disposal quotes — automatically FORCES `DRAFT` mode (never guesses a dollar rate in
*       AUTO-SEND!), acknowledges special handling & non-guaranteed rural route days, and places a clean
*       `[ENTER RATE: $___ plus fuel / $___ all-in]` placeholder at the top for 5-second human review!
*     - `OSD_DAMAGE_SHORTAGE_DOCK_CHECK`: Missing pieces, unmanifested freight checks ("did you receive
*       this? / check your dock"), concealed/uncrated damage, refusals, & RA/shipper-label photo requests —
*       pulls DispatchTrack notes & photos, and FORCES `DRAFT` whenever physical dock verification is needed!
*     - `PICKUP_RETURN_SWAP_ROUTING`: Customer returns, Amazon/Maersk/Hub Group pickup scheduling requests,
*       AIT return routing ("remove old labels, 4-sided photos, drop within 48h"), & TV/MillerKnoll swaps.
*     - `SERVICE_CHANGE_CANCEL_RESCHEDULE_RECOVERY`: Change to BSR (no-signature), urgent "DO NOT DELIVER"
*       cancellations, reconsignments back to dock, consignee reschedule/time-cutoff notes (e.g. funeral/work),
*       Premier/treadmill install guides, & Forward Air / Southwest GRR airport recoveries (detects when
*       "Customer is in copy" to keep wording extra customer-safe!).
*     - `WAREHOUSE_INBOUND_APPT_HOURS`: Linehaul / inbound trailer delivery appointments & holiday closure
*       inquiries — FORCES `DRAFT` so dock hours & holiday closures are confirmed accurately.
*     - `ESCALATION_COMPLAINT_OR_BILLING`: White-glove/scheduling complaints & billing/invoice adjustments —
*       FORCES `DRAFT` human-takeover guardrail with full DispatchTrack facts ready for review.
*     - `AUTOMATED_SYSTEM_SKIP`: Automatically skips automated no-reply system broadcasts (`agentemails@`,
*       `noreply@`, `efwupdates@`, `efwhomereturns@`, `remits@`, `lm_west@`/`lm_central@` automated reports,
*       `opsfinalmile@werner.com` automated tender notices, `mailer-daemon@`, `postmaster@`) so broad domain
*       rules like `@maersk.com` or `@efwnow.com` never spam automated bots!
*  2. EXPANDED MULTI-CARRIER ORDER / PRO / HAWB / SEGMENT EXTRACTOR & BOUNCE-SAFE REPLY-ALL:
*     - Extracts Maersk 9-digit HAWBs, Dickerson `DTSODR014744-1-2`, AIT `SC25413413` / `R26072171` / 8-digit,
*       Estes 10-digit & hyphenated PROs (`156-8533356` / `068-1887375`), EFW 7-digit & hyphenated Housebills
*       (`404-9085182`, `9079532`), Hub Group/NSD 7- & 8-digit + `R...` returns (`R1340322`, `1358841`), and
*       Werner 12-digit Segments (`303260019447`), trying both hyphenated and unhyphenated variants in DT!
*     - Optional Reply-All CC preservation that automatically strips known bouncing/internal-only addresses
*       (`tricia@zzzzzsmoving.com`, `DTWDispatch@maersk.com`, `support_CSC@maersk.com`, `mailer-daemon@`).
*  3. PURPLE-TABBED `AI Learning` TAB AT BOTTOM OF SHEET + `🧠 AI Learning Studio & Trainer` MODAL:
*     - Identical workflow to your Manifest Delivery Confirmations `AI Learning` system:
*       paste/load what AI wrote in Col D (Crimson), type how AI SHOULD respond in Col E (Emerald),
*       and Gemini distills a reusable rule into Col F (Indigo) + syncs to `_Email_AI_Learning_Master_Brain.json`
*       in Google Drive! Includes 1-click "Load From Selected Reply_Log Row" & Live Email Test Sandbox!
* ============================================================================
*/
const CREDS = {
// Embedded fallback Gemini API key (Script Properties `GEMINI_API_KEY` overrides if set)
GEMINI_API_KEY: 'AQ.Ab8RN6LpBwAntWkFvbLoSckz4FGHoJvjzSkfY4xBhZS0GrwUGg',
// RingCentral OAuth JWT credentials (shared with Manifest Delivery Confirmations MASTER v92)
RC_CLIENT_ID: 'dHoKx4MSIvQaUoGqEyiMM0',
RC_CLIENT_SECRET: 'YYSk6fJ1S8XcQiE8xvtwyvbJp408FlxYCb5LUOQEXmLu',
RC_JWT_TOKEN: 'eyJraWQiOiI4NzYyZjU5OGQwNTk0NGRiODZiZjVjYTk3ODA0NzYwOCIsInR5cCI6IkpXVCIsImFsZyI6IlJTMjU2In0.eyJhdWQiOiJodHRwczovL3BsYXRmb3JtLnJpbmdjZW50cmFsLmNvbS9yZXN0YXBpL29hdXRoL3Rva2VuIiwic3ViIjoiNjI0NjA2NzEwMDgiLCJpc3MiOiJodHRwczovL3BsYXRmb3JtLnJpbmdjZW50cmFsLmNvbSIsImV4cCI6Mzk0NTA1NjU5MiwiaWF0IjoxNzk3NTcyOTQ1LCJqdGkiOiI0YXFweC1BZlJDcWg0QjBvQ0hqZ3F3In0.WtYdEUfc7N1_nrZQa7gK_vNfbRcIA2O3paUD-UBF_wJVs6P71Uw7jOzalKcfFrCh_YrSaKFq_UZsCXYL5yEg8V_5S-8RxclBuUeorPzWyXDx1gF1R5SBEViuGuhNaCZ39AICPwNpkhOCvlD8M8_mOacYlVI8zz70fJTSKpbHxeoWXbb4KgaIERTITUNwZGN9p0En0dMhetRAezrTJYsvFfxpUKkLqTaC8MN1taXsAL5cJOrvT1vv3agedKwaZJKzqwi66SBJo_y5uxzFpaiX0eDLS9uTC2k_36wDXZxLzZ-35hOZKiMQYhnWbKbDXD8_eWGptey5nbL9lA3DsYjK-Q',
RC_FROM_NUMBER: '+16165513255',
RC_SERVER_URL: 'https://platform.ringcentral.com',
// Primary DispatchTrack XML API credentials
DISPATCHTRACK_API_KEY: 'e7d1ec4bd61aa5b6',
DISPATCHTRACK_CODE: 'zzzzzsmoving',
DISPATCHTRACK_ACCOUNT: 'Pilot / Maersk',
DISPATCHTRACK_BASE_URL: 'https://zzzzzsmoving.dispatchtrack.com',
// Fallback Pilot / Maersk keys tried automatically if primary key returns 401
FALLBACK_PILOT_KEYS: [
'e7d1ec4bd61aa5b6',
'8fa95fe3bc503122'
],
// All 10 additional DispatchTrack accounts & their account-scoped API keys
ADDITIONAL_DT_ACCOUNTS: [
{ account: 'NSD', apiKey: '91cgplbqax2vmcka' },
{ account: 'NSD Dummy', apiKey: '930cbaa94e29ee492' },
{ account: 'AIT Dummy', apiKey: 'e9a1d571a8c4e9bc1' },
{ account: 'Dummy EFW', apiKey: '305e98b6d64980e75' },
{ account: 'Werner', apiKey: '0817e0ecbfd5c5b0e' },
{ account: 'Estes Final Mile', apiKey: '1f902c84dcdb0b921' },
{ account: 'Estes EFW', apiKey: 'a940ba8825dae5fb3' },
{ account: 'JB Hunt', apiKey: '61bfea1dfab67fedb' },
{ account: 'AIT Worldwide Logistics', apiKey: '81500b62145e940d3' },
{ account: 'Dickerson Transportation', apiKey: 'b6a4433bd8ddd581e' }
]
};
const CONFIG = {
RULES_TAB: 'Rules_&_Senders',
LOG_TAB: 'Reply_Log',
AI_LEARNING_TAB: 'AI Learning',
AI_LEARNING_MASTER_JSON_NAME: '_Email_AI_Learning_Master_Brain.json',
HEADER_ROW: 4,
DATA_START_ROW: 5,
GEMINI_MODEL: 'gemini-3.5-flash-lite',
DISPATCHTRACK_BASE_URL: CREDS.DISPATCHTRACK_BASE_URL,
DISPATCHTRACK_ENDPOINT: '/orders/api/export.xml',
DEFAULT_DT_CODE: CREDS.DISPATCHTRACK_CODE,
DEFAULT_DT_ACCOUNT: CREDS.DISPATCHTRACK_ACCOUNT,
FALLBACK_PILOT_KEYS: CREDS.FALLBACK_PILOT_KEYS,
ADDITIONAL_DT_ACCOUNTS: CREDS.ADDITIONAL_DT_ACCOUNTS,
ACCOUNT_FILTER_OPTIONS: [
Auto (All Accounts)',
'Pilot / Maersk',
NSD (All)',
AIT (All)',
Estes / EFW (All)',
'Werner',
'JB Hunt',
'Dickerson Transportation'
],
POD_DRIVE_FOLDER_ID: '1vMbTvoGQT2mZWtjWlBACjWN3v-GRVRY5',
USE_DRIVE_POD_FALLBACK: true,
MAX_THREADS_PER_RUN: 100,
MAX_ORDERS_PER_EMAIL: 25,
MAX_POD_ATTACHMENTS: 12,               // Round-robin across requested POD orders (still capped at 20 MB total)
TEST_ADMIN_SENDERS: ['markdjames23@yahoo.com'],
MAX_POD_TOTAL_BYTES: 20 * 1024 * 1024, // 20 MB cumulative attachment cap (safe under Gmail's 25 MB limit)
MAX_EXECUTION_MS: 270000,              // 4.5-minute wall-clock guard before Google's 6-minute cutoff
EMAIL_NEWER_THAN: '5d',                // 5-day lookback catches weekend & holiday backlogs
RULES_SWEEP_NEWER_THAN: '14d',         // 14-day window for Always Mark as Read & Always Delete sender rules
ABUNDANCE_MIN_THREADS_30D: 3,          // Senders with 3+ inbox threads in last 30 days auto-add on Gmail Refresh
ABUNDANCE_SCAN_MAX_THREADS: 300,       // Up to 300 recent threads (6x50) scanned fast with zero Gmail quota errors
TIMEZONE: 'America/Detroit',
AUTO_TRIGGER_MINUTES: 15,
PRESERVE_SAFE_REPLY_ALL_CC: true,
TEAMMATE_EMAILS: [
'mark@zzzzzsmoving.com',
'zmov1zmov1@gmail.com',
'zzzzzsmoving@gmail.com',
'jacob@zsmoving.com'
],
PROTECTED_NEVER_AUTOREAD_SENDERS: [
'markdjames23@yahoo.com',
'jamie@ucinsure.com',
'alliedtruckins',
'service@ringcentral.com',
'sent-via.netsuite.com',
'accounting@dispatchtrack.com',
'support@certificial.com',
'susanelc@sbcglobal.net'
],
TRIAGE_LABELS: {
REPLIED: '🤖 AI-Replied',
DRAFTED: '📝 AI-Drafted',
REVIEW: '🛡️ Needs-Mark-Review'
},
BLOCKED_BOUNCE_CC_ADDRESSES: [
'tricia@zzzzzsmoving.com',
'dtwdispatch@maersk.com',
'support_csc@maersk.com',
'apatterson@all-americanmoving.com',
'courtney@all-americanmoving.com',
'copilot_noreply@maersk.com'
],
KNOWN_OFFICE_PHONES: [
'6165513255', '16165513255',
'2487271919', '12487271919',
'7349414090', '7349413677', '7349413015',
'8554339669', '8042338529', '8445813749', '2488760067',
'6162811926', '6162811943', '6307668300', '6309314444',
'8006694248', '8002319829', '5312052919', '7706724294'
],
PILOT_INVOICES_FOLDER_NAME: 'Pilot Invoices',
PILOT_INVOICES_FOLDER_ID: '',          // Optional folder ID override for Lower MI Pilot Invoices
PILOT_NORTH_INVOICES_FOLDER_NAME: 'Pilot North Invoices',
PILOT_NORTH_INVOICES_FOLDER_ID: '',    // Optional folder ID override for Pilot North Invoices
PILOT_LOWER_POD_FOLDER_ID: '1Y5nvk_pFl5fe7BLvXrawGN6SKx5XpKOs',
PILOT_NORTH_POD_FOLDER_ID: '1cHVdwlyHNmT6Ih7uayoAW1YVDHo1swJo',
WAREHOUSE_ORIGIN: '3761 Eastern SE, Grand Rapids MI 49508',
LOWER_MI_MAX_MILES: 107,
RECENT_INVOICE_CHECK_COUNT: 4,
LAURA_BILLING_SENDERS: [
'l.smith@maersk.com',
'lauren.ross@maersk.com'
],
USE_RINGCENTRAL_SMS_FALLBACK: true,
AUTO_SEND_UNSCHEDULED_HEADSUP_SMS: true, // Sends 1 proactive heads-up SMS via RingCentral when unscheduled in DT & 0 prior texts
HEADSUP_SMS_START_HOUR: 8,             // Earliest local hour (8:00 AM America/Detroit) to send proactive customer SMS
HEADSUP_SMS_END_HOUR: 20,              // Latest local hour (before 8:00 PM America/Detroit) to send proactive customer SMS
STAGE_POD_TO_PRINT_AFTER_SMS: true,    // Auto-saves POD/email (or creates Google Doc notice) in Drive print folders
PODS_TO_PRINT_FOLDER_NAME: 'POD’s that need to be printed',
PODS_TO_PRINT_FOLDER_ID: '1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG',    // Exact Drive Folder ID for Delivery PODs to Print
PICKUPS_TO_PRINT_FOLDER_NAME: 'Pick ups that need to be printed',
PICKUPS_TO_PRINT_FOLDER_ID: '1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q', // Exact Drive Folder ID for Pickup PODs to Print
PILOT_HARDCOPY_LOWER_FOLDER_ID: '1hVt_SaYHRHi88VB5KdeSruLSZzAUe5gn', // Signed Hardcopy PODs — Pilot / Maersk Lower MI ONLY
PILOT_HARDCOPY_NORTH_FOLDER_ID: '1x_3BoT-DjA_AUIuz3Zq5s3O6Q0kLg12-', // Signed Hardcopy PODs — Pilot / Maersk Northern MI ONLY
VERIFY_POD_SIGNATURE_WITH_AI: true,    // Checks bottom of DT PODs for customer signature before sending
MARK_HARDCOPY_ALERT_PHONE: '+16162922837', // Mark's cell (616-292-2837) for RingCentral hardcopy POD pull alerts
RC_LOOKBACK_DAYS: 14,                  // 14-day RingCentral SMS history window for unscheduled outreach checks
MANIFEST_FOLDER_ID: '123I7O1oicB9XiNSZiWRYtLanD8yPzCBE', // Daily Manifest sheets folder for cross-checking T01-T07
AUTO_PDF_DOWNLOAD_FOLDER_ID: '1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40', // Target Incoming POD Packet Google Drive Folder
WORKFLOW_PROCESSED_POD_PARENT_FOLDER_ID: '1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy', // Parent folder for `Processed_POD_Packets_Archive` & `_POD_Descriptions_Master_Cache.json`
POD_UPLOAD_ARCHIVE_FOLDER_NAME: 'Processed_POD_Packets_Archive',
POD_MASTER_CACHE_JSON_NAME: '_POD_Descriptions_Master_Cache.json',
AUTO_PDF_DOWNLOAD_LOOKBACK: '7d', // Checks last 7 days (`newer_than:7d`) and deduplicates by Gmail Message ID + SHA-256 PDF hash
AUTO_PDF_DOWNLOAD_SENDERS: [
'amber.trongo@maersk.com',
'bradly.neal@maersk.com',
'agentemails@pilotdelivers.com',
'customercare@dickersontransportation.com',
'efwhomereturns@efwnow.com',
'efwupdates@efwnow.com',
'michelle.j.murry@jbhunt.com',
'shipper_complete@zendesk.jbhunt.com',
'alerts@shipnsd.com',
'alvandermotten@hubgroup.com',
'laura.stowe@estes-express.com',
'rdeagan@aitworldwide.com',
'rcastillo@aitworldwide.com',
'chdavis@aitworldwide.com',
'srhatfield@aitworldwide.com'
],
SIGNATURE: "\n\nBest regards,\nZzzzz's Moving & Delivery"
};
const EMAIL_AI_LEARNING_SCOPES = [
'All Emails',
'Status & POD Requests',
'Multi-Order Sweep Lists',
'Rate & Beyond Quotes',
'OS&D / Damage / Missing Piece / Dock Check',
'Pickups / Returns / Swaps / Routing',
'BSR / Cancel / Reschedule / Airport Recovery',
'Inbound Dock Appointments & Hours',
'Laura / Maersk Pre-Invoice Charges',
'Escalations & Billing',
'Pilot / Maersk',
'NSD / Hub Group',
'AIT Worldwide Logistics',
'Estes / EFW',
'Werner',
'JB Hunt',
'Dickerson Transportation'
];
// Optional permanent hardcoded rules exported from Tab 3 of AI Learning Studio
const HARDCODED_EMAIL_AI_LEARNING_RULES = [];
// ============================================================================
// MENU, `onEdit` WATCHER & AUTOMATIC TRIGGER CONTROLS
// ============================================================================
function onOpen() {
const ui = SpreadsheetApp.getUi();
// Safely read live ON/OFF toggle states for self-explanatory menu labels (simple-trigger safe!)
let trigTag = 'OFF ⚪';
let headsUpTag = 'ON 🟢';
let autoReadTag = 'ON 🟢';
let promoTag = 'OFF ⚪';
let labelsTag = 'OFF ⚪';
try {
const dp = PropertiesService.getDocumentProperties();
trigTag = dp.getProperty('AUTO_EMAIL_TRIGGER_ON') === 'true' ? 'ON 🟢' : 'OFF ⚪';
headsUpTag = isProactiveHeadsUpSmsEnabled_() ? 'ON 🟢' : 'OFF ⚪';
autoReadTag = isAutoMarkReadEnabled_() ? 'ON 🟢' : 'OFF ⚪';
promoTag = isGlobalNoiseSweeperEnabled_() ? 'ON 🟢' : 'OFF ⚪';
labelsTag = isAutoGmailLabelsEnabled_() ? 'ON 🟢' : 'OFF ⚪';
} catch (e) {}
const settingsMenu = ui.createMenu('⚙️ Auto-Schedule, Settings & Sheet Repair')
.addItem(`⏱️ 15-Min Automatic Email Responder: ${trigTag} (Click to Switch)`, 'toggleAutoEmailTriggerSetting')
.addSeparator()
.addItem(`💬 Auto-Text Unscheduled Customers on Status Inquiries: ${headsUpTag}`, 'toggleProactiveHeadsUpSmsSetting')
.addItem(`🧹 Auto-Mark "Thank You" & Portal Tenders Read: ${autoReadTag}`, 'toggleAutoMarkReadSetting')
.addItem(`🌐 Auto-Sweep Non-Carrier Promo Noise (Safe): ${promoTag}`, 'toggleGlobalNoiseSweeperSetting')
.addItem(`🏷️ Apply AI Triage Labels in Gmail: ${labelsTag}`, 'toggleAutoGmailLabelsSetting')
.addSeparator()
.addItem('🔧 Repair / Refresh Sheet Tabs & Formatting (Safe)', 'setupWorksheet');
ui.createMenu('🤖 AI Email Responder')
.addItem('📧 Open Live Email Responder Sidebar', 'showEmailResponderSidebar')
.addItem('⚡ Check Unread Emails & Manifest Queue Now', 'checkAndRespondToEmailsManual')
.addItem('🖨️ Print Queued PODs (Regular vs. Pickup Paper)...', 'showSelectAndPrintPodsModal')
.addSeparator()
.addItem('🔄 Scan Gmail (30 Days) & Update Senders List', 'scanGmailAndRefreshSendersTab')
.addItem('🧠 Train & Test AI Email Replies (AI Learning Studio)', 'openEmailAiLearningStudioModal')
.addItem('🔎 Lookup Order / POD or Calculate Laura Charges...', 'showVisualOrderLookupModal')
.addSeparator()
.addSubMenu(settingsMenu)
.addSeparator()
.addItem('📖 Menu Guide (What Every Button Does + 1-Click Run)', 'showEmailMenuGuideModal')
.addToUi();
try {
ensureHardFrozenColumns_(SpreadsheetApp.getActiveSpreadsheet());
} catch (frzOpenErr) {}
}
/**
* Ensures the hard vertical freeze lines stay locked in on both tabs (`Cols A–B` on `Rules_&_Senders`,
* `Cols A–C` on `Reply_Log`), safely splitting any legacy full-width Row 1–2 merges at the freeze boundary first
* so Google Sheets never blocks `setFrozenColumns()`!
*/
function ensureHardFrozenColumns_(optionalSs) {
const ss = optionalSs || SpreadsheetApp.getActiveSpreadsheet();
if (!ss) return;
// 1. Rules_&_Senders: Hard freeze between Col B (2) and Col C (3)
const rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
if (rulesSheet && rulesSheet.getMaxColumns() >= 3 && rulesSheet.getFrozenColumns() !== 2) {
try {
const rMaxC = Math.min(rulesSheet.getMaxColumns(), 11);
if (rulesSheet.getMaxRows() >= 4) {
const r1Text = String(rulesSheet.getRange(1, 1).getValue() || '').trim();
const r2Text = String(rulesSheet.getRange(2, 1).getValue() || '').trim();
rulesSheet.setFrozenColumns(0);
rulesSheet.getRange(1, 1, 2, rMaxC).breakApart();
if (rMaxC >= 3) {
rulesSheet.getRange(1, 1, 1, 2).merge()
.setValue("📧 ZZZZZ'S MOVING")
.setBackground('#1e1b4b').setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle');
rulesSheet.getRange(1, 3, 1, rMaxC - 2).merge()
.setValue(r1Text ? r1Text.replace(/^📧\s*ZZZZZ'S MOVING\s*(?:& DELIVERY)?\s*[—-]?\s*/i, '') : 'AI EMAIL AUTO-RESPONDER, AUTO PDF SAVER & EXACT-SENDER CONSOLE (v29)')
.setBackground('#1e1b4b').setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle');
const trigNow = isAutoTriggerEnabled_() ? '🟢 15-Min Auto-Trigger: ON' : '⚪ Auto-Trigger: OFF';
rulesSheet.getRange(2, 1, 1, 2).merge()
.setValue(`   ${trigNow}`)
.setBackground('#312e81').setFontColor('#e0e7ff').setFontWeight('bold').setVerticalAlignment('middle');
rulesSheet.getRange(2, 3, 1, rMaxC - 2).merge()
.setValue(r2Text ? r2Text.replace(/^\s*(?:🟢|⚪)[^•]+•\s*/, '   ') : '   🧹 Safe Auto-Read: ON   •   💬 Col G "Use RingCentral?"   •   🤖 Col J "Send a Complete AI Response"')
.setBackground('#312e81').setFontColor('#e0e7ff').setFontWeight('bold').setVerticalAlignment('middle');
}
rulesSheet.setFrozenRows(4);
}
rulesSheet.setFrozenColumns(2);
} catch (rFrzErr) {
Logger.log('ensureHardFrozenColumns_ Rules_&_Senders note: ' + rFrzErr);
}
}
// 2. Reply_Log: Hard freeze between Col C (3) and Col D (4)
const logSheet = ss.getSheetByName(CONFIG.LOG_TAB);
if (logSheet && logSheet.getMaxColumns() >= 4 && logSheet.getFrozenColumns() !== 3) {
try {
const lMaxC = Math.min(logSheet.getMaxColumns(), 12);
if (logSheet.getMaxRows() >= 4) {
const l2Text = String(logSheet.getRange(2, 1).getValue() || '').trim();
logSheet.setFrozenColumns(0);
logSheet.getRange(1, 1, 2, lMaxC).breakApart();
if (lMaxC >= 4) {
logSheet.getRange(1, 1, 1, 3).merge()
.setValue("📊 ZZZZZ'S MOVING & DELIVERY")
.setBackground('#064e3b').setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle');
logSheet.getRange(1, 4, 1, lMaxC - 3).merge()
.setValue('EMAIL AUTO-RESPONDER & POD AUDIT LOG (v29)')
.setBackground('#064e3b').setFontColor('#ffffff').setFontWeight('bold').setVerticalAlignment('middle');
logSheet.getRange(2, 1, 1, 3).merge()
.setValue('   Newest replies at Row 5')
.setBackground('#065f46').setFontColor('#d1fae5').setFontWeight('bold').setVerticalAlignment('middle');
logSheet.getRange(2, 4, 1, lMaxC - 3).merge()
.setValue(l2Text ? l2Text.replace(/^\s*Newest replies at Row 5\s*•?\s*/i, '') : 'Click any row & open "🧠 AI Learning Studio" to teach AI a better reply in 1 click!')
.setBackground('#065f46').setFontColor('#d1fae5').setFontWeight('bold').setVerticalAlignment('middle');
}
logSheet.setFrozenRows(4);
}
logSheet.setFrozenColumns(3);
} catch (lFrzErr) {
Logger.log('ensureHardFrozenColumns_ Reply_Log note: ' + lFrzErr);
}
}
}
function toggleAutoEmailTriggerSetting() {
if (isAutoTriggerEnabled_()) {
disableAutoEmailTrigger();
} else {
enableAutoEmailTrigger();
}
try { onOpen(); } catch (e) {}
}
function isAutoMarkReadEnabled_() {
const val = PropertiesService.getDocumentProperties().getProperty('AUTO_MARK_NOREPLY_READ');
return val === null ? true : val === 'true';
}
function isGlobalNoiseSweeperEnabled_() {
const val = PropertiesService.getDocumentProperties().getProperty('GLOBAL_NOISE_SWEEPER_ON');
return val === 'true';
}
function isAutoGmailLabelsEnabled_() {
const val = PropertiesService.getDocumentProperties().getProperty('AUTO_GMAIL_LABELS_ON');
return val === null ? true : val === 'true';
}
function toggleAutoMarkReadSetting() {
const next = !isAutoMarkReadEnabled_();
PropertiesService.getDocumentProperties().setProperty('AUTO_MARK_NOREPLY_READ', String(next));
refreshBannerSubtitles_();
SpreadsheetApp.getActiveSpreadsheet().toast(
next
? 'Carrier "Thank you" acks & automated portal tenders will be marked read (Morning BOL/manifest packets stay UNREAD!).'
: 'Auto-Mark-Read is now OFF — skipped no-reply emails will remain unread.',
next ? '🧹 Auto-Mark-Read: ON' : '⚪ Auto-Mark-Read: OFF',
6
);
try { onOpen(); } catch (e) {}
return { ok: true, autoReadOn: next };
}
function toggleGlobalNoiseSweeperSetting() {
const next = !isGlobalNoiseSweeperEnabled_();
PropertiesService.getDocumentProperties().setProperty('GLOBAL_NOISE_SWEEPER_ON', String(next));
SpreadsheetApp.getActiveSpreadsheet().toast(
next
? 'Safe Promo/Script-Failure/Ring sweeper is ON (Billing, NetSuite, RingCentral orders & Insurance are strictly protected!).'
: 'Global non-carrier promo sweeper is now OFF.',
next ? '🌐 Promo Sweeper: ON' : '⚪ Promo Sweeper: OFF',
6
);
try { onOpen(); } catch (e) {}
return { ok: true, sweeperOn: next };
}
function isProactiveHeadsUpSmsEnabled_() {
const val = PropertiesService.getDocumentProperties().getProperty('AUTO_HEADSUP_SMS_ON');
if (val === 'true') return true;
if (val === 'false') return false;
return CONFIG.AUTO_SEND_UNSCHEDULED_HEADSUP_SMS !== false;
}
function toggleProactiveHeadsUpSmsSetting() {
const next = !isProactiveHeadsUpSmsEnabled_();
PropertiesService.getDocumentProperties().setProperty('AUTO_HEADSUP_SMS_ON', String(next));
refreshBannerSubtitles_();
SpreadsheetApp.getActiveSpreadsheet().toast(
next
? 'When a carrier asks for an update on an unscheduled order with 0 RingCentral texts, a polite heads-up SMS will be sent automatically (8 AM–8 PM)!'
: 'Proactive RingCentral Heads-Up SMS is now OFF (read-only RingCentral cross-reference remains active).',
next ? '💬 Proactive Heads-Up SMS: ON' : '⚪ Proactive Heads-Up SMS: OFF',
6
);
try { onOpen(); } catch (e) {}
return { ok: true, headsUpSmsOn: next };
}
function toggleAutoGmailLabelsSetting() {
const next = !isAutoGmailLabelsEnabled_();
PropertiesService.getDocumentProperties().setProperty('AUTO_GMAIL_LABELS_ON', String(next));
SpreadsheetApp.getActiveSpreadsheet().toast(
next
? 'Gmail triage labels ("🤖 AI-Replied", "📝 AI-Drafted", "🛡️ Needs-Mark-Review") enabled!'
: 'Auto Gmail triage labels paused.',
next ? '🏷️ Gmail Labels: ON' : '⚪ Gmail Labels: OFF',
5
);
try { onOpen(); } catch (e) {}
return { ok: true, labelsOn: next };
}
function migrateHardcodedKeysToVault() {
const props = PropertiesService.getScriptProperties();
const payload = {};
if (CREDS.GEMINI_API_KEY) payload.GEMINI_API_KEY = CREDS.GEMINI_API_KEY;
if (CREDS.RC_CLIENT_ID) payload.RC_CLIENT_ID = CREDS.RC_CLIENT_ID;
if (CREDS.RC_CLIENT_SECRET) payload.RC_CLIENT_SECRET = CREDS.RC_CLIENT_SECRET;
if (CREDS.RC_JWT_TOKEN) payload.RC_JWT_TOKEN = CREDS.RC_JWT_TOKEN;
if (CREDS.RC_FROM_NUMBER) payload.RC_FROM_NUMBER = CREDS.RC_FROM_NUMBER;
if (CREDS.RC_SERVER_URL) payload.RC_SERVER_URL = CREDS.RC_SERVER_URL;
if (CREDS.DISPATCHTRACK_API_KEY) payload.DISPATCHTRACK_API_KEY = CREDS.DISPATCHTRACK_API_KEY;
if (CREDS.DISPATCHTRACK_CODE) payload.DISPATCHTRACK_CODE = CREDS.DISPATCHTRACK_CODE;
if (CREDS.DISPATCHTRACK_ACCOUNT) payload.DISPATCHTRACK_ACCOUNT = CREDS.DISPATCHTRACK_ACCOUNT;
if (Array.isArray(CREDS.ADDITIONAL_DT_ACCOUNTS)) {
payload.DISPATCHTRACK_ACCOUNTS_JSON = JSON.stringify(CREDS.ADDITIONAL_DT_ACCOUNTS);
}
props.setProperties(payload, false);
SpreadsheetApp.getUi().alert(
'🔐 Keys Saved to Script Properties Vault',
'Stored GEMINI_API_KEY, primary DISPATCHTRACK_API_KEY, and all 10 ADDITIONAL_DT_ACCOUNTS in Project Settings -> Script Properties!',
SpreadsheetApp.getUi().ButtonSet.OK
);
}
/**
* Automatically checks `Active?` (Col A) and defaults `Scope` (Col B) to `All Emails`
* whenever you paste or type a correction directly into the purple `AI Learning` tab!
*/
/**
* Extracts and validates a full, exact individual email address (`localpart@domain.tld`).
* Explicitly REJECTS `@domain.com` catch-alls, shifted banner/header strings, and `"TRUE"`/`"FALSE"` booleans!
*/
function normalizeExactSenderEmail_(rawVal) {
if (typeof rawVal === 'boolean' || rawVal === null || rawVal === undefined) return '';
const str = String(rawVal).trim();
if (!str) return '';
const angle = str.match(/<([^>]+)>/);
const candidate = (angle ? angle[1] : str).trim().toLowerCase();
if (!candidate || candidate.startsWith('@') || candidate.includes(' ')) return '';
return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(candidate) ? candidate : '';
}
function isValidExactSenderEmail_(rawVal) {
return Boolean(normalizeExactSenderEmail_(rawVal));
}
function loadJsonSetFromDocProp_(key) {
try {
const raw = PropertiesService.getDocumentProperties().getProperty(key);
const arr = raw ? JSON.parse(raw) : [];
return new Set(Array.isArray(arr) ? arr.map(x => String(x || '').trim().toLowerCase()).filter(Boolean) : []);
} catch (e) {
return new Set();
}
}
function saveJsonSetToDocProp_(key, setObj) {
try {
const list = Array.from(setObj || []).filter(Boolean).slice(-600);
PropertiesService.getDocumentProperties().setProperty(key, JSON.stringify(list));
} catch (e) {}
}
function onEdit(e) {
if (!e || !e.range) return;
const sheet = e.range.getSheet();
if (!sheet) return;
// Guard against manual row/column deletions at the bottom/right edge of any worksheet tab!
if (e.range.getRow() > sheet.getMaxRows() || e.range.getColumn() > sheet.getMaxColumns()) return;
const sheetName = sheet.getName();
// Smart checkbox & exact-email sync on `Rules_&_Senders` (Cols A=1 Active?, B=2 Sender Email Address, C=3 Reply Mode, G=7 Use RingCentral?, H=8 Always Mark as Read, I=9 Always Delete, J=10 Send a Complete AI Response)
if (sheetName === CONFIG.RULES_TAB) {
const r = e.range.getRow();
const c = e.range.getColumn();
if (r >= 5 && e.range.getNumRows() === 1 && e.range.getNumColumns() === 1) {
// If user edits Column B (Sender Email Address): normalize "Name <user@domain.com>" -> "user@domain.com", and block @domain catch-alls!
if (c === 2) {
const rawInput = String(e.range.getValue() || '').trim();
if (!rawInput) return;
const cleanExact = normalizeExactSenderEmail_(rawInput);
if (!cleanExact) {
e.range.setValue('');
if (sheet.getRange(r, 1).getValue() === true) sheet.getRange(r, 1).setValue(false);
SpreadsheetApp.getActiveSpreadsheet().toast(
Enter a full email address (e.g. name@company.com). Domain-wide @company.com catch-alls are disabled.',
'⚠️ Exact Email Address Required',
6
);
return;
}
if (cleanExact !== rawInput) {
e.range.setValue(cleanExact);
}
// If user manually re-adds an email they previously deleted, remove it from the deleted-senders blocklist
const delSet = loadJsonSetFromDocProp_('USER_DELETED_SENDERS_V27');
if (delSet.has(cleanExact)) {
delSet.delete(cleanExact);
saveJsonSetToDocProp_('USER_DELETED_SENDERS_V27', delSet);
}
return;
}
const hdrRow = sheet.getRange(4, 1, 1, Math.min(sheet.getMaxColumns(), 12)).getValues()[0]
.map(h => String(h || '').trim().toLowerCase());
const colAlwaysRead = hdrRow.findIndex(h => h.includes('always mark') || h.includes('mark as read')) + 1;
const colAlwaysDel = hdrRow.findIndex(h => h.includes('always delete') || (h.includes('delete') && !h.includes('instruction'))) + 1;
const colCompleteAi = hdrRow.findIndex(h => h.includes('complete ai') || h.includes('send a complete')) + 1;
if (colAlwaysRead > 0 && colAlwaysDel > 0) {
const senderTxt = String(sheet.getRange(r, 2).getValue() || '').trim();
const val = e.range.getValue();
if (c === colAlwaysRead && val === true) {
if (sheet.getRange(r, colAlwaysDel).getValue() === true) sheet.getRange(r, colAlwaysDel).setValue(false);
if (colCompleteAi > 0 && sheet.getRange(r, colCompleteAi).getValue() === true) sheet.getRange(r, colCompleteAi).setValue(false);
if (senderTxt && sheet.getRange(r, 1).getValue() !== true) sheet.getRange(r, 1).setValue(true);
if (senderTxt) SpreadsheetApp.getActiveSpreadsheet().toast(`Emails from ${senderTxt} will now always be marked as Read.`, '🧹 Always Mark as Read ON', 4);
} else if (c === colAlwaysDel && val === true) {
if (sheet.getRange(r, colAlwaysRead).getValue() === true) sheet.getRange(r, colAlwaysRead).setValue(false);
if (colCompleteAi > 0 && sheet.getRange(r, colCompleteAi).getValue() === true) sheet.getRange(r, colCompleteAi).setValue(false);
if (senderTxt && sheet.getRange(r, 1).getValue() !== true) sheet.getRange(r, 1).setValue(true);
if (senderTxt) SpreadsheetApp.getActiveSpreadsheet().toast(`Inbox emails from ${senderTxt} will now always move to Trash.`, '🗑️ Always Delete ON', 4);
} else if (colCompleteAi > 0 && c === colCompleteAi && val === true) {
if (sheet.getRange(r, colAlwaysRead).getValue() === true) sheet.getRange(r, colAlwaysRead).setValue(false);
if (sheet.getRange(r, colAlwaysDel).getValue() === true) sheet.getRange(r, colAlwaysDel).setValue(false);
if (senderTxt && sheet.getRange(r, 1).getValue() !== true) sheet.getRange(r, 1).setValue(true);
if (String(sheet.getRange(r, 3).getValue() || '').toUpperCase() !== 'AUTO-SEND') {
sheet.getRange(r, 3).setValue('AUTO-SEND');
}
if (senderTxt) SpreadsheetApp.getActiveSpreadsheet().toast(`AI will read, analyze & auto-send a complete response (zero placeholders) to ${senderTxt}!`, '🤖 Send Complete AI Response ON', 5);
} else if (c === 1 && val === false) {
if (sheet.getRange(r, colAlwaysRead).getValue() === true) sheet.getRange(r, colAlwaysRead).setValue(false);
if (sheet.getRange(r, colAlwaysDel).getValue() === true) sheet.getRange(r, colAlwaysDel).setValue(false);
if (colCompleteAi > 0 && sheet.getRange(r, colCompleteAi).getValue() === true) sheet.getRange(r, colCompleteAi).setValue(false);
}
}
}
return;
}
if (totalPages <= 1 && located.pages.length === 1 && located.pages[0] === 1) {
const pdfName = String(outputFileName || `Signed_POD_${cleanOrder}.pdf`).endsWith('.pdf')
? String(outputFileName)
: `${outputFileName}.pdf`;
const singleBlob = Utilities.newBlob(pdfOrImgBytes, 'application/pdf', pdfName);
singleBlob.setContentType('application/pdf');
return { blob: singleBlob, wasMultiPage: false, extractedPages: [1], totalSourcePages: 1 };
}
try {
const sliced = slicePdfPagesToSingleOrderBlob_(pdfOrImgBytes, located.pages, outputFileName || `Signed_POD_${cleanOrder}.pdf`);
if (!sliced || !sliced.blob) return null;
if (sliced.totalSourcePages > 2 && sliced.extractedPages.length >= sliced.totalSourcePages) {
Logger.log(`extractSingleOrderPodFromFileOrBlob_: Refusing to attach full ${sliced.totalSourcePages}-page batch PDF for ${cleanOrder}.`);
return null;
}
return {
blob: sliced.blob,
wasMultiPage: sliced.totalSourcePages > 1,
extractedPages: sliced.extractedPages,
totalSourcePages: sliced.totalSourcePages
};
} catch (sliceErr) {
Logger.log(`extractSingleOrderPodFromFileOrBlob_ slice error for ${cleanOrder} (refusing full batch send): ${sliceErr}`);
return null;
}
}
function searchDriveFolderForOrderPodCandidates_(folder, rawOrderNo, cleanOrder, includeRecentUnindexedScans) {
const candidates = [];
const seenFileIds = new Set();
const pushFile = (file, matchReason) => {
const fid = file.getId();
if (seenFileIds.has(fid)) return;
const mime = String(file.getMimeType() || '').toLowerCase();
if (!mime.includes('pdf') && !mime.startsWith('image/')) return;
seenFileIds.add(fid);
const name = String(file.getName() || '');
const nameHasOrder = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().includes(cleanOrder.toUpperCase());
candidates.push({
file: file,
fileId: fid,
name: name,
mime: mime,
nameHasOrder: nameHasOrder,
matchReason: matchReason,
updatedMs: file.getLastUpdated() ? file.getLastUpdated().getTime() : 0
});
};
try {
const byTitle = folder.searchFiles(`title contains '${cleanOrder}' and trashed = false`);
while (byTitle.hasNext()) {
pushFile(byTitle.next(), 'TITLE_MATCH');
}
} catch (e1) {}
const searchTokens = [...new Set([cleanOrder, String(rawOrderNo || '').trim().replace(/'/g, '')])].filter(t => t.length >= 6);
for (const tok of searchTokens) {
try {
const byFullText = folder.searchFiles(`fullText contains '${tok}' and mimeType = 'application/pdf' and trashed = false`);
let count = 0;
while (byFullText.hasNext() && count < 8) {
pushFile(byFullText.next(), 'FULLTEXT_OCR_MATCH');
count++;
}
} catch (e2) {}
}
if (candidates.length === 0 && includeRecentUnindexedScans) {
try {
const cutoffIso = Utilities.formatDate(new Date(Date.now() - 10 * 86400000), 'UTC', "yyyy-MM-dd'T'HH:mm:ss");
const recentIter = folder.searchFiles(`mimeType = 'application/pdf' and modifiedDate > '${cutoffIso}' and trashed = false`);
const recentPool = [];
while (recentIter.hasNext() && recentPool.length < 15) {
const rf = recentIter.next();
const rName = String(rf.getName() || '');
if (attachmentFilenameBelongsToDifferentOrder_(rName, cleanOrder.toUpperCase())) continue;
recentPool.push(rf);
}
recentPool
.sort((a, b) => (b.getLastUpdated()?.getTime() || 0) - (a.getLastUpdated()?.getTime() || 0))
.slice(0, 3)
.forEach(rf => pushFile(rf, 'RECENT_BATCH_SCAN'));
} catch (e3) {}
}
candidates.sort((a, b) => {
if (a.nameHasOrder !== b.nameHasOrder) return a.nameHasOrder ? -1 : 1;
if (a.matchReason !== b.matchReason) {
if (a.matchReason === 'FULLTEXT_OCR_MATCH') return -1;
if (b.matchReason === 'FULLTEXT_OCR_MATCH') return 1;
}
return b.updatedMs - a.updatedMs;
});
return candidates;
}
function findSignedPilotHardcopyPodInDrive_(orderNo, optionalZip5) {
const found = [];
const cleanOrder = String(orderNo || '').replace(/[^a-zA-Z0-9]/g, '');
if (!cleanOrder || cleanOrder.length < 6) return found;
const zip5 = String(optionalZip5 || '').replace(/\D/g, '').slice(0, 5);
let preferNorthFirst = false;
if (zip5.length === 5) {
try {
const tariffs = loadLivePilotTariffAndFscTables_();
if (tariffs && tariffs.northZoneByZip && tariffs.northZoneByZip[zip5]) {
preferNorthFirst = true;
} else if (/^49[6789]\d{2}$/.test(zip5)) {
preferNorthFirst = true;
}
} catch (ze) {}
}
const lowerId = String(CONFIG.PILOT_HARDCOPY_LOWER_FOLDER_ID || '1hVt_SaYHRHi88VB5KdeSruLSZzAUe5gn').trim();
const northId = String(CONFIG.PILOT_HARDCOPY_NORTH_FOLDER_ID || '1x_3BoT-DjA_AUIuz3Zq5s3O6Q0kLg12-').trim();
const orderedIds = preferNorthFirst ? [northId, lowerId] : [lowerId, northId];
const foldersToScan = [];
const seenFolderIds = new Set();
for (const fid of orderedIds) {
if (!fid || seenFolderIds.has(fid)) continue;
try {
const rootF = DriveApp.getFolderById(fid);
seenFolderIds.add(fid);
foldersToScan.push({ folder: rootF, isPrimaryRoot: foldersToScan.length === 0 });
const procIter = rootF.getFoldersByName('Processed');
if (procIter.hasNext()) {
const pf = procIter.next();
if (!seenFolderIds.has(pf.getId())) {
seenFolderIds.add(pf.getId());
foldersToScan.push({ folder: pf, isPrimaryRoot: false });
}
}
} catch (fe) {
Logger.log(`findSignedPilotHardcopyPodInDrive_ folder access note (${fid}): ${fe}`);
}
}
for (let pass = 0; pass < 2; pass++) {
const allowRecentFallback = (pass === 1);
for (const entry of foldersToScan) {
if (allowRecentFallback && !entry.isPrimaryRoot) continue;
const cands = searchDriveFolderForOrderPodCandidates_(entry.folder, orderNo, cleanOrder, allowRecentFallback);
for (const cand of cands) {
if (!allowRecentFallback && cand.matchReason === 'RECENT_BATCH_SCAN') continue;
if (allowRecentFallback && cand.matchReason !== 'RECENT_BATCH_SCAN') continue;
try {
const bytes = cand.file.getBlob().getBytes();
if (!bytes || bytes.length === 0) continue;
const extracted = extractSingleOrderPodFromFileOrBlob_(
bytes,
cand.mime,
orderNo,
`Signed_POD_${cleanOrder}.pdf`,
`${cand.fileId}_${cand.updatedMs}`,
cand.nameHasOrder
);
if (extracted && extracted.blob) {
Logger.log(
`Extracted single POD for ${cleanOrder} from Drive "${cand.name}" ` +
`(page ${extracted.extractedPages.join(',')} of ${extracted.totalSourcePages})`
);
found.push(extracted.blob);
return found;
}
} catch (extErr) {
Logger.log(`findSignedPilotHardcopyPodInDrive_ extract note (${cand.name}): ${extErr}`);
}
}
}
}
return found;
}
/**
* Uses Gemini multimodal vision to inspect a DispatchTrack POD PDF or photo and verify whether:
*  1) It is a paper POD / Waybill / Delivery Receipt document (`DOCUMENT_POD`) vs a freight/porch/box photo (`FREIGHT_PHOTO`).
*  2) If it is a `DOCUMENT_POD`, checks the bottom signature area to see if a customer signature (handwritten
*     or electronic signature—NOT an empty blank signature line!) or an explicit "NO SIGNATURE REQUIRED / BSR / COVID /
*     DRIVER RELEASE" notation is present!
* Cached by SHA-256 `contentHash` in `ScriptCache` for 6 hours so repeat checks are instant.
*/
function inspectPodBlobForCustomerSignature_(typedBlob, contentHash, orderNo) {
if (!typedBlob) return { kind: 'UNKNOWN', hasCustomerSignature: true, noSigRequiredOnDoc: false };
const cache = CacheService.getScriptCache();
const cacheKey = contentHash ? `POD_SIG_CHK_V17_${contentHash.slice(0, 32)}` : '';
if (cacheKey) {
try {
const cached = cache.get(cacheKey);
if (cached) return JSON.parse(cached);
} catch (e) {}
}
const bytes = typedBlob.getBytes();
if (!bytes || bytes.length === 0 || bytes.length > 12 * 1024 * 1024) {
return { kind: 'UNKNOWN', hasCustomerSignature: true, noSigRequiredOnDoc: false };
}
let geminiKey = '';
try { geminiKey = getGeminiApiKey_(); } catch (e) {
return { kind: 'UNKNOWN', hasCustomerSignature: true, noSigRequiredOnDoc: false };
}
const models = getActiveGeminiFlashModels_(geminiKey);
const mimeType = typedBlob.getContentType() || 'image/jpeg';
const base64Data = Utilities.base64Encode(bytes);
const prompt = [
`You are an expert Proof of Delivery (POD) signature verifier for Zzzzz's Moving & Delivery (inspecting Order #${orderNo || ''}).`,
'Drivers sometimes take a photo of the paper POD / waybill BEFORE the customer signs the bottom signature line.',
Inspect this image or PDF carefully and determine:',
  1. "docKind":',
     - "DOCUMENT_POD": A paper delivery receipt, Pilot/Maersk waybill, BOL, packing slip, or electronic signature screen.',
     - "FREIGHT_PHOTO": A camera photo of boxes/furniture on a porch, inside a room/garage, house exterior, or product label (not a full signature receipt page).',
  2. "hasCustomerSignature" (ONLY relevant when docKind is "DOCUMENT_POD"):',
     '- Set `true` ONLY if there is an actual handwritten pen/digital signature or cursive/printed customer sign-off in the bottom Consignee / Customer Signature area of the POD.',
     - Set `false` if the bottom customer/consignee signature line is BLANK / EMPTY / UNSIGNED (do NOT count pre-printed shipper text or a blank line as a customer signature!).',
  3. "noSigRequiredOnDoc":',
     '- Set `true` if the POD explicitly states "NO SIGNATURE REQUIRED" / "NSR" in the upper-right or Special Instructions, or has a "Drop" rubber stamp.',
',
Return ONLY valid JSON:',
{"docKind": "DOCUMENT_POD" | "FREIGHT_PHOTO", "hasCustomerSignature": true | false, "noSigRequiredOnDoc": true | false, "note": "short 8-word observation"}'
].join('\n');
for (let i = 0; i < Math.min(2, models.length); i++) {
try {
const res = UrlFetchApp.fetch(`https://generativelanguage.googleapis.com/v1beta/models/${models[i]}:generateContent`, {
method: 'post',
contentType: 'application/json',
headers: { 'x-goog-api-key': geminiKey },
payload: JSON.stringify({
contents: [{
parts: [
{ text: prompt },
{ inlineData: { mimeType: mimeType, data: base64Data } }
]
}],
generationConfig: { temperature: 0.05, responseMimeType: 'application/json' }
}),
muteHttpExceptions: true
});
if (res.getResponseCode() === 200) {
const json = JSON.parse(res.getContentText() || '{}');
const rawTxt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/```json|```/gi, '').trim();
if (rawTxt) {
const parsed = JSON.parse(rawTxt);
const out = {
kind: String(parsed.docKind || 'UNKNOWN').toUpperCase(),
hasCustomerSignature: Boolean(parsed.hasCustomerSignature),
noSigRequiredOnDoc: Boolean(parsed.noSigRequiredOnDoc),
note: String(parsed.note || '').trim()
};
if (cacheKey) {
try { cache.put(cacheKey, JSON.stringify(out), 21600); } catch (ce) {}
}
return out;
}
}
} catch (err) {
Logger.log(`inspectPodBlobForCustomerSignature_ (${orderNo}) note: ${err}`);
}
}
return { kind: 'UNKNOWN', hasCustomerSignature: true, noSigRequiredOnDoc: false };
}
/**
* Downloads, deduplicates, and signature-verifies POD attachments across `matches` using ROUND-ROBIN fairness:
*  - STRICT CARRIER BOUNDARY:
*      * Pilot / Maersk orders: If a DispatchTrack paper POD (`DOCUMENT_POD`) has NO customer signature at the bottom
*        (and isn't a No-Signature-Required Drop), it DOES NOT send that unsigned DT POD! Instead, it pulls the signed
*        hardcopy POD from `1hVt_SaYHRHi88VB5KdeSruLSZzAUe5gn` (Lower MI) or `1x_3BoT-DjA_AUIuz3Zq5s3O6Q0kLg12-` (Northern MI).
*      * All Other Carriers (Hub Group/NSD, Dickerson, Estes Final Mile, EFW, AIT, JB Hunt, Werner):
*        Provided STRICTLY from DispatchTrack ONLY (never touches Google Drive fallback folders!). If a driver uploaded
*        an unsigned paper photo alongside other DT photos/PDFs, unsigned paper photos are skipped in favor of signed ones.
*/
function downloadPodAttachmentsFromMatches_(matches, optionalOpts) {
const opts = optionalOpts || {};
const verifySig = opts.verifySignature !== false && (CONFIG.VERIFY_POD_SIGNATURE_WITH_AI !== false);
const skipDtUrls = Boolean(opts.skipDtIfMissingSigFollowup);
const blobs = [];
const errors = [];
const unsignedHeldOrders = [];
const unsignedHeldSet = new Set();
const seenUrls = new Set();
const seenByteHashes = new Set();
const maxFiles = CONFIG.MAX_POD_ATTACHMENTS || 12;
const maxBytes = CONFIG.MAX_POD_TOTAL_BYTES || (20 * 1024 * 1024);
let totalBytes = 0;
let skippedForSize = 0;
let visionChecksRun = 0;
const maxVisionChecksPerEmail = 8; // Keeps multi-order sweep lists fast well inside Apps Script's timeout
const perOrderAttachedCount = {};
const attachedOrderSet = new Set();
const orderQueues = (matches || []).map(m => ({
orderNo: String(m.queriedOrderNo || m.orderNo || '').trim(),
dtOrderNo: String(m.orderNo || '').trim(),
isPilot: isPilotMaerskAccount_(m.matchedAccount),
zip: String(m.zip || '').trim(),
serviceHint: `${m.serviceType || ''} ${m.notes || ''}`,
urls: skipDtUrls ? [] : (Array.isArray(m.podUrls) ? m.podUrls.slice() : []),
cursor: 0,
fileIdx: 1,
sawUnsignedPaperPod: false,
triedPilotHardcopyDrive: false
}));
let madeProgress = true;
while (madeProgress && blobs.length < maxFiles) {
madeProgress = false;
for (const q of orderQueues) {
if (blobs.length >= maxFiles) break;
let attachedThisTurn = false;
while (q.cursor < q.urls.length && blobs.length < maxFiles) {
const url = q.urls[q.cursor++];
if (!url || seenUrls.has(url)) continue;
seenUrls.add(url);
try {
const res = UrlFetchApp.fetch(url, {
method: 'get',
muteHttpExceptions: true,
followRedirects: true
});
if (res.getResponseCode() !== 200) {
errors.push(`HTTP ${res.getResponseCode()} for ${q.orderNo}`);
continue;
}
const { blob, contentHash, error } = ensureNonNullTypedBlob_(res, url, `POD_${q.orderNo}_${q.fileIdx}`);
if (!blob) {
errors.push(`${q.orderNo}: ${error}`);
continue;
}
if (contentHash && seenByteHashes.has(contentHash)) continue;
// Check bottom of paper POD for customer signature (especially on Pilot/Maersk or primary POD pass!)
const orderIsNoSigDrop = hasExplicitNoSignatureDropAuthorization_(q.serviceHint) || /\b(?:bsr|no\s*sig|drop)\b/i.test(q.serviceHint);
if (verifySig && !orderIsNoSigDrop && visionChecksRun < maxVisionChecksPerEmail && (q.isPilot || q.fileIdx === 1)) {
visionChecksRun++;
const sigCheck = inspectPodBlobForCustomerSignature_(blob, contentHash, q.orderNo);
if (sigCheck.kind === 'DOCUMENT_POD' && !sigCheck.hasCustomerSignature && !sigCheck.noSigRequiredOnDoc) {
// Driver snapped paper POD before getting customer signature -> DO NOT attach this unsigned paper POD!
q.sawUnsignedPaperPod = true;
errors.push(`${q.orderNo}: Held unsigned DT paper POD (${sigCheck.note || 'blank signature line'})`);
continue;
}
}
const bLen = blob.getBytes().length;
if (totalBytes + bLen > maxBytes) {
skippedForSize++;
continue;
}
if (contentHash) seenByteHashes.add(contentHash);
blobs.push(blob);
totalBytes += bLen;
q.fileIdx++;
perOrderAttachedCount[q.orderNo] = (perOrderAttachedCount[q.orderNo] || 0) + 1;
attachedOrderSet.add(q.orderNo.toUpperCase());
attachedThisTurn = true;
madeProgress = true;
break;
} catch (e) {
errors.push(`Fetch error for ${q.orderNo}: ${e}`);
}
}
// PILOT / MAERSK ONLY HARDCOPY FALLBACK:
// If a Pilot / Maersk order had an unsigned DT POD (or 0 working DT PODs), check Mark's Lower MI & Northern MI Hardcopy Drive folders!
// Non-Pilot carriers NEVER use Drive fallback (strictly DispatchTrack only!).
if (!attachedThisTurn && q.isPilot && !q.triedPilotHardcopyDrive && (perOrderAttachedCount[q.orderNo] || 0) === 0 && blobs.length < maxFiles) {
q.triedPilotHardcopyDrive = true;
const hcBlobs = findSignedPilotHardcopyPodInDrive_(q.orderNo || q.dtOrderNo, q.zip);
for (const hcb of hcBlobs) {
if (blobs.length >= maxFiles) break;
const hLen = hcb.getBytes().length;
if (totalBytes + hLen > maxBytes) {
skippedForSize++;
continue;
}
blobs.push(hcb);
totalBytes += hLen;
perOrderAttachedCount[q.orderNo] = (perOrderAttachedCount[q.orderNo] || 0) + 1;
attachedOrderSet.add(q.orderNo.toUpperCase());
q.sawUnsignedPaperPod = false; // Replaced cleanly by signed hardcopy!
madeProgress = true;
break;
}
}
if (q.sawUnsignedPaperPod && !attachedOrderSet.has(q.orderNo.toUpperCase()) && !unsignedHeldSet.has(q.orderNo.toUpperCase())) {
unsignedHeldSet.add(q.orderNo.toUpperCase());
unsignedHeldOrders.push(q.orderNo);
}
}
}
const attachedOrderNos = orderQueues
.map(q => q.orderNo)
.filter(no => attachedOrderSet.has(no.toUpperCase()));
const unattachedOrderNos = orderQueues
.map(q => q.orderNo)
.filter(no => !attachedOrderSet.has(no.toUpperCase()));
const mbStr = (totalBytes / (1024 * 1024)).toFixed(1);
const sizeCapTag = skippedForSize > 0 ? ` [${skippedForSize} extra file(s) omitted to stay under 20 MB Gmail cap]` : '';
const unsignedTag = unsignedHeldOrders.length > 0
? ` [Held unsigned DT POD for: ${unsignedHeldOrders.join(', ')}]`
: '';
let note = '';
if (blobs.length > 0) {
const perOrdSummary = attachedOrderNos.map(no => `${no} (${perOrderAttachedCount[no]} file${perOrderAttachedCount[no] > 1 ? 's' : ''})`).join(', ');
note = `Attached ${blobs.length} verified POD file(s) (${mbStr} MB) across: ${perOrdSummary}${unsignedTag}${sizeCapTag}.`;
} else if (unsignedHeldOrders.length > 0) {
note = `Held unsigned DT POD (no customer signature on bottom & no signed hardcopy in Drive yet) for: ${unsignedHeldOrders.join(', ')}.`;
} else if (errors.length > 0) {
note = `POD fetch issue: ${errors.join('; ')}${sizeCapTag}`;
} else {
note = 'No signed POD available in DispatchTrack yet.';
}
return {
blobs,
note,
totalBytes,
attachedOrderNos,
unattachedOrderNos,
unsignedHeldOrders,
perOrderAttachedCount
};
}
function getAllConfiguredPodSearchFolders_() {
const folders = [];
const seenIds = new Set();
const addFolderAndProcessed = (fid) => {
const cleanId = String(fid || '').trim();
if (!cleanId || seenIds.has(cleanId)) return;
try {
const f = DriveApp.getFolderById(cleanId);
seenIds.add(cleanId);
folders.push(f);
const subs = f.getFoldersByName('Processed');
if (subs.hasNext()) {
const sf = subs.next();
if (!seenIds.has(sf.getId())) {
seenIds.add(sf.getId());
folders.push(sf);
}
}
} catch (e) {}
};
addFolderAndProcessed(CONFIG.PILOT_HARDCOPY_LOWER_FOLDER_ID);
addFolderAndProcessed(CONFIG.PILOT_HARDCOPY_NORTH_FOLDER_ID);
addFolderAndProcessed(CONFIG.POD_DRIVE_FOLDER_ID);
addFolderAndProcessed(CONFIG.PILOT_LOWER_POD_FOLDER_ID);
addFolderAndProcessed(CONFIG.PILOT_NORTH_POD_FOLDER_ID);
return folders;
}
function findPodPdfsInDrive_(orderNumbers) {
const found = [];
const folders = getAllConfiguredPodSearchFolders_();
if (folders.length === 0) return found;
try {
for (const num of (orderNumbers || [])) {
if (found.length >= CONFIG.MAX_POD_ATTACHMENTS) break;
const cleanOrder = String(num || '').replace(/[^a-zA-Z0-9]/g, '');
if (!cleanOrder) continue;
let matchedForOrder = false;
for (const folder of folders) {
if (matchedForOrder) break;
const cands = searchDriveFolderForOrderPodCandidates_(folder, num, cleanOrder, false);
for (const cand of cands) {
if (!cand.mime.includes('pdf')) continue;
try {
const bytes = cand.file.getBlob().getBytes();
if (!bytes || bytes.length === 0) continue;
const extracted = extractSingleOrderPodFromFileOrBlob_(
bytes,
'application/pdf',
num,
`POD_${cleanOrder}.pdf`,
`${cand.fileId}_${cand.updatedMs}`,
cand.nameHasOrder
);
if (extracted && extracted.blob) {
found.push(extracted.blob);
matchedForOrder = true;
break;
}
} catch (fe) {}
}
}
}
} catch (e) {
Logger.log(`Drive POD fallback error: ${e}`);
}
return found;
}
// ============================================================================
// XML PARSER & MULTI-CARRIER ORDER NUMBER EXTRACTOR (ALL 11 CARRIER FORMATS!)
// ============================================================================
function parseXmlOrdersIntoIndex_(xmlString, matchedAccount, index) {
try {
const doc = XmlService.parse(xmlString);
const root = doc.getRootElement();
const orderNodes = [];
const collectOrders = (el) => {
const name = el.getName().toLowerCase();
if (name === 'service_order' || name === 'order') {
orderNodes.push(el);
return;
}
el.getChildren().forEach(collectOrders);
};
collectOrders(root);
for (const node of orderNodes) {
const getAttr = (names) => {
for (const n of names) {
const attr = node.getAttribute(n);
if (attr && attr.getValue().trim()) return attr.getValue().trim();
}
return '';
};
const getVal = (tagNames) => {
for (const t of tagNames) {
const child = node.getChild(t);
if (child && child.getText().trim()) return child.getText().trim();
}
return '';
};
const orderNo =
getAttr(['order_number', 'service_order_id', 'number']) ||
getVal(['order_number', 'service_order_id', 'order_no', 'number', 'reference_number']) ||
getAttr(['id']);
if (!orderNo) continue;
// NOTE: Shipment weight is intentionally NEVER extracted from DispatchTrack XML!
let customerName = getVal(['customer_name', 'consignee_name', 'name']);
let streetAddr = getVal(['address', 'street', 'address1']);
let city = getVal(['city']);
let state = getVal(['state']);
let zipCode = getVal(['zip', 'postal_code', 'zip_code']);
const rawPhoneCandidates = [
getVal(['phone_number', 'phone', 'customer_phone', 'mobile_phone', 'cell_phone', 'phone1', 'phone2']),
getAttr(['phone_number', 'phone'])
];
const custEl = node.getChild('customer');
if (custEl) {
if (!customerName) {
const first = String(custEl.getChildText('first_name') || '').trim();
const last = String(custEl.getChildText('last_name') || '').trim();
customerName = [first, last].filter(Boolean).join(' ');
}
['phone_number', 'phone', 'phone1', 'phone2', 'cell_phone', 'mobile_phone'].forEach(pt => {
const pv = String(custEl.getChildText(pt) || '').trim();
if (pv) rawPhoneCandidates.push(pv);
});
if (!streetAddr) streetAddr = String(custEl.getChildText('address') || custEl.getChildText('address1') || custEl.getChildText('street') || '').trim();
if (!city) city = String(custEl.getChildText('city') || '').trim();
if (!state) state = String(custEl.getChildText('state') || '').trim();
if (!zipCode) zipCode = String(custEl.getChildText('zip') || custEl.getChildText('postal_code') || '').trim();
}
const customerPhones = extractCleanCustomerPhonesFromCandidates_(rawPhoneCandidates);
const cleanDtZip = String(zipCode || '').replace(/[^0-9]/g, '').slice(0, 5);
const twStartRaw =
getVal(['time_window_start', 'request_window_start_time', 'window_start', 'scheduled_start_time', 'start_time']) ||
getAttr(['time_window_start', 'window_start']);
const twEndRaw =
getVal(['time_window_end', 'request_window_end_time', 'window_end', 'scheduled_end_time', 'end_time']) ||
getAttr(['time_window_end', 'window_end']);
let timeWindow = formatCleanTimeWindow_(twStartRaw, twEndRaw);
if (!timeWindow) {
timeWindow =
getVal(['time_window', 'delivery_window', 'service_window', 'scheduled_window', 'window']) ||
getAttr(['time_window', 'delivery_window', 'service_window', 'scheduled_window', 'window']);
}
if (/^(?:n\/?a|none|null|00:00\s*-\s*00:00)$/i.test(String(timeWindow || '').trim())) {
timeWindow = '';
}
const rawDate =
getVal(['delivery_date', 'schedule_date', 'scheduled_date', 'service_date', 'request_delivery_date', 'scheduled_at', 'date']) ||
getAttr(['delivery_date', 'schedule_date', 'scheduled_date', 'service_date', 'date']) ||
twStartRaw;
const finishedAtRaw = getVal(['finished_at', 'completed_at', 'delivered_at', 'departed_at']) || '';
const finishedClock = formatCleanTimeWindow_(finishedAtRaw, '');
const serviceType = getVal(['service_type', 'service_level', 'order_type', 'type']) || '';
const rawNotes = [
getVal(['driver_notes', 'exception_notes', 'completion_notes', 'return_reason', 'unable_reason']),
getVal(['notes', 'dispatch_notes'])
].filter(Boolean).join(' | ').replace(/\s+/g, ' ').trim().slice(0, 220);
let itemDesc = getVal(['description', 'item_description']);
if (!itemDesc) {
const itemsNode = node.getChild('items') || node.getChild('order_items') || node.getChild('line_items');
if (itemsNode) {
const parts = [];
itemsNode.getChildren().forEach(it => {
const d = String(it.getChildText('description') || it.getChildText('name') || '').trim();
const q = String(it.getChildText('quantity') || it.getChildText('qty') || '').trim();
if (d && parts.length < 4) parts.push(q && q !== '1' ? `${q}x ${d}` : d);
});
itemDesc = parts.join(', ');
}
}
const podUrls = extractPodUrlsFromNode_(node);
const xmlAcct = getVal(['account', 'account_name']) || matchedAccount || CONFIG.DEFAULT_DT_ACCOUNT;
index[orderNo] = {
orderNo: orderNo,
matchedAccount: xmlAcct,
cleanAccount: formatPartnerFacingAccount_(xmlAcct),
date: formatDateMMDDYYYY_(rawDate),
status: getVal(['status', 'delivery_status', 'order_status']) || getAttr(['status']) || 'Scheduled',
finishedAt: finishedClock,
serviceType: serviceType,
notes: rawNotes,
customer: customerName,
phone: customerPhones[0] || '',
phones: customerPhones,
address: streetAddr,
city: city,
state: state,
zip: cleanDtZip,
cityState: [city, state].filter(Boolean).join(', '),
description: String(itemDesc || '').slice(0, 180),
window: timeWindow,
podUrls: podUrls
};
}
} catch (err) {
Logger.log('XML parse error: ' + err);
}
}
function extractPodUrlsFromNode_(node) {
const entries = [];
const addUrlsFromString = (rawStr, tagCtx) => {
const s = String(rawStr || '').trim();
if (!s) return;
const found = s.match(/https?:\/\/[^\s,<>"']+/gi) || [];
for (const u of found) {
entries.push({ url: u.replace(/[);\]]+$/, ''), tagContext: tagCtx });
}
};
const walkAllUrls = (el, path) => {
const cur = path ? `${path}/${el.getName()}` : el.getName();
addUrlsFromString(el.getText(), cur);
el.getAttributes().forEach(a => addUrlsFromString(a.getValue(), `${cur}@${a.getName()}`));
el.getChildren().forEach(ch => walkAllUrls(ch, cur));
};
const imagesChild = node.getChild('images');
if (imagesChild) {
walkAllUrls(imagesChild, 'images');
}
const urlTagHint = /(pod|sig|signature|img|image|images|photo|pic|picture|doc|document|attachment|file|receipt|pdf|media)/i;
const fileExtHint = /\.(jpe?g|png|gif|webp|pdf)(\?|#|$)/i;
const walkSelective = (el, ancestorMatched, path) => {
const name = el.getName() || '';
const cur = path ? `${path}/${name}` : name;
const tagMatched = ancestorMatched || urlTagHint.test(name);
const txt = String(el.getText() || '').trim();
if (txt && (tagMatched || fileExtHint.test(txt))) {
addUrlsFromString(txt, cur);
}
el.getAttributes().forEach(a => {
const av = String(a.getValue() || '').trim();
if (av && (tagMatched || urlTagHint.test(a.getName()) || fileExtHint.test(av))) {
addUrlsFromString(av, `${cur}@${a.getName()}`);
}
});
el.getChildren().forEach(ch => walkSelective(ch, tagMatched, cur));
};
walkSelective(node, false, '');
return dedupePodUrlEntries_(entries);
}
function formatCleanTimeWindow_(startRaw, endRaw) {
if (!startRaw && !endRaw) return '';
const extractClock = (s) => {
const str = String(s || '').trim();
if (!str) return '';
const m = str.match(/(?:^\d{4}-\d{2}-\d{2}[T\s]+|^)(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*([AaPp][Mm]))?/);
if (!m) return str;
let hr = parseInt(m[1], 10);
const min = m[2];
const ampmExplicit = m[3] ? m[3].toUpperCase() : '';
if (ampmExplicit) return `${hr}:${min} ${ampmExplicit}`;
const ampm = hr >= 12 ? 'PM' : 'AM';
hr = hr % 12 || 12;
return `${hr}:${min} ${ampm}`;
};
const sClock = extractClock(startRaw);
const eClock = extractClock(endRaw);
if (sClock && eClock) return `${sClock} - ${eClock}`;
return sClock || eClock || '';
}
function formatDateMMDDYYYY_(dateStr) {
if (!dateStr) return '';
const s = String(dateStr).trim();
const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
if (isoMatch) {
return `${isoMatch[2]}-${isoMatch[3]}-${isoMatch[1]}`;
}
const slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
if (slashMatch) {
return `${slashMatch[1].padStart(2, '0')}-${slashMatch[2].padStart(2, '0')}-${slashMatch[3]}`;
}
return s;
}
/**
* Upgraded Multi-Carrier Order / PRO / HAWB / Segment Extractor (v9):
* Built from every real carrier order format in `mark@zzzzzsmoving.com`:
*  - Dickerson Transportation: `DTSODR014744-1-2`, `DTSODR013950-2`
*  - AIT Worldwide: `SC25413413`, `R26072171`, `26129407`, `25965888`
*  - Werner Final Mile: 12-digit Segments (`303260019447`, `303260020124`)
*  - Estes & EFW: 10-digit PROs (`0294800965`, `1781130864`), hyphenated PROs/HBs (`156-8533356`, `068-1887375`, `404-9085182`), 7-digit HBs (`9079532`, `2164187`)
*  - Hub Group / NSD: `R1340322`, 7-digit `1358841`, 8-digit `51250137`, `H2768-200659`
*  - Maersk / Pilot: 9-digit HAWBs/PROs (`402680079`, `330906535`, `801672011`, `104749207`)
*/
function extractOrderNumbers_(text) {
const src = String(text || '');
if (!src.trim()) return [];
// Strip formatted phone/fax numbers & signature office numbers so they never get mistaken for 10-digit PROs!
const scrubbed = src
.replace(/\b(hb|housebill|pro)\s*#?\s*[:#-]?\s*(\d{3})\s*-\s+(\d{7,8})\b/gi, '$1 $2-$3')
.replace(/\b(pro|hb|housebill)\s*#?\s*[:#-]?\s*(\d{3})\s+(\d{7})\b/gi, '$1 $2-$3')
.replace(/(?:tel|telephone|phone|ph|fax|cell|mobile|office|direct|toll\s*free|o|f|t)\s*[:.#-]?\s*\+?1?[\s.-]*\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/gi, ' ')
.replace(/\+?1?[\s.-]*\(\d{3}\)\s*\d{3}[\s.-]\d{4}/g, ' ')
.replace(/\b\d{3}\.\d{3}\.\d{4}\b/g, ' ')
.replace(/\b(?:mawb|load|case|ticket|invoice|inv)\s*#?\s*[:#-]?\s*\d{4,12}(?:-\d+)?\b/gi, ' ');
const knownPhones = new Set(CONFIG.KNOWN_OFFICE_PHONES || []);
const found = [];
const seen = new Set();
const addToken = (tok) => {
const clean = String(tok || '').trim().replace(/^[#:-]+|[.,;:)>\]]+$/g, '');
if (!clean || clean.length < 7) return;
const digitsOnly = clean.replace(/\D/g, '');
if (knownPhones.has(digitsOnly)) return;
if (/^202\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/.test(clean)) return; // YYYYMMDD date
if (/^\d{3}-\d{3}-\d{4}$/.test(clean)) return; // 10-digit hyphenated phone
const key = clean.toUpperCase();
if (seen.has(key)) return;
seen.add(key);
found.push(clean);
};
// 1. Dickerson `DTSODR...` IDs (including `-1-2` / `-2` suffixes)
const dtsMatches = scrubbed.match(/\bDTSODR\d{5,8}(?:-\d+){0,2}\b/gi) || [];
dtsMatches.forEach(addToken);
// 2. Hyphenated Estes / EFW PRO & Housebill numbers (`156-8533356`, `068-1887375`, `028-5994813`, `404-9085182`)
const hyphProMatches = scrubbed.match(/\b\d{3}-\d{7,8}\b/g) || [];
hyphProMatches.forEach(addToken);
// 3. Explicitly labeled Order / HAWB / HB / Housebill / PRO / Segment / Shipment / Return tokens (allows 7–14 chars!)
const labeledRegex = /\b(?:order|hawb|housebill|hb|bol|pro|segment|shipment|ref|reference|return|rma|nsd|fa)\s*(?:no\.?|num|number|id|#)?\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{6,16})\b/gi;
let lm;
while ((lm = labeledRegex.exec(scrubbed)) !== null) {
if (/\d{5,}/.test(lm[1])) addToken(lm[1]);
}
// 4. Carrier alphanumeric IDs (`SC25413413`, `R26072171`, `R1340322`, `H2768-200659`)
const alphaMatches = scrubbed.match(/\b(?:SC\d{7,10}|R\d{7,10}|[A-Z]{1,4}\d{7,11}|\d{7,11}[A-Z]{1,2})\b/g) || [];
alphaMatches.forEach(addToken);
// 5. Werner 12-digit Segment IDs (`303260019447`) & 8-to-10 digit HAWB / PRO numbers
const numMatches = scrubbed.match(/\b(?:3032\d{8}|\d{8,10})\b/g) || [];
numMatches.forEach(addToken);
// 6. Subject-line or Hub-Group 7-digit order fallback (e.g. `Terminal Follow-Up Request / 1358841 /` or `HB # 9079532`)
if (found.length === 0) {
const sevenDigitMatches = scrubbed.match(/\b\d{7}\b/g) || [];
sevenDigitMatches.forEach(addToken);
}
return found;
}
// ============================================================================
// PURPLE `AI Learning` TAB & `🧠 AI Learning Studio & Trainer` ENGINE
// ============================================================================
function getStarterEmailAiLessons_() {
return [
[
true,
'Laura / Maersk Pre-Invoice Charges',
Laura Smith (l.smith@maersk.com) asks for delivery/pickup charges on one or more PRO numbers (or mixed PODs + charges).',
'We will review the charges for those PRO numbers and include them on our next weekly invoice.',
PRO #390856264: $54.00 plus fuel $21.06 — Total $75.06\nPRO #402617615: [NOT FOUND IN OUR SYSTEM / PODs — Are you sure 402617615 is ours? Verify if handled by another agent]',
For Laura/Lauren charge requests, list each PRO\'s exact calculated `$Base plus fuel $Fuel — Total $Total` (from Gmail POD weight + live invoice tariff/FSC tabs) and preserve all `[NOT FOUND ...]` or `[MISSING POD WEIGHT ...]` placeholders verbatim in DRAFT mode.'
],
[
true,
'Status & POD Requests',
DispatchTrack has a scheduled date (e.g. 12-21-2026) but no time window entered yet (Time Window is blank or N/A).',
'Your order #402644892 is currently scheduled for 12-21-2026 with a time window of N/A, and its status is Scheduled.',
'Order #402644892 is currently scheduled for delivery on 12-21-2026. Once our routing team locks in the 4-hour time window, we will be happy to share it.',
'Never write "with a time window of N/A"—if no time window is listed in DispatchTrack, state the scheduled date cleanly without mentioning a time window.'
],
[
true,
'Rate & Beyond Quotes',
AIT Beyond desk (hdbey@aitworldwide.com) asks for an all-in quote recovering from Forward Air GRR with a required due date.',
'We would be happy to deliver this on 01-04-2027 for $150.',
We can handle this recovery and delivery for [ENTER ALL-IN QUOTE: $___], however we cannot guarantee delivery on the exact due date—it depends on which day our truck is routed in that area that week, which we confirm closer to that date.',
Never invent a dollar quote and never guarantee an exact rural due date on Beyond quotes; use a rate placeholder and state that exact delivery day depends on our area route schedule that week.'
],
[
true,
'Rate & Beyond Quotes',
Vickie Franklin (Maersk) requests a quote for a NuStep Deluxe 2-man inside Room of Choice delivery with unpack, debris removal, and 24h hand-call.',
'Thank you for reaching out. Please let us know what rate works best.',
[ENTER QUOTE: $___ plus fuel]. Confirmed—we have noted the 2-man inside Room of Choice, unpack, debris removal, 30-minute pre-call, and 24-hour advance hand-call requirements.',
For Maersk Deluxe / NuStep quote requests, lead with `[ENTER QUOTE: $___ plus fuel]` and explicitly confirm 2-man Room of Choice, unpack/debris removal, and 24h advance hand-call instructions.'
],
[
true,
'OS&D / Damage / Missing Piece / Dock Check',
Carrier asks if an unmanifested shipment or missing piece is sitting on our dock ("Can you check your dock?").',
'I checked our warehouse dock and confirmed we do not have that piece.',
This order is not currently showing in DispatchTrack. [CONFIRM DOCK CHECK: Confirmed we do NOT have this on our dock / Located on our dock and scheduling for ___].',
Never claim physical warehouse dock inventory without verification; report what DispatchTrack shows and insert a `[CONFIRM DOCK CHECK: ...]` placeholder in DRAFT mode.'
],
[
true,
'Pickups / Returns / Swaps / Routing',
Carrier sends a new customer return/pickup (e.g., Amazon return or Hub Group return) that is not yet entered in DispatchTrack.',
'Order #385636830 was not found in DispatchTrack, so we cannot assist with this pickup.',
'Thank you—we have received the pickup paperwork for #385636830. We will print this and reach out to the customer to get the pickup scheduled.',
'When a carrier sends a new return/pickup alert that is not in DispatchTrack yet, confirm receipt and state that we will print the paperwork and contact the customer to schedule.'
],
[
true,
'Multi-Order Sweep Lists',
'Carrier emails a list of 5–15 orders needing Passed Delivery updates, Dwell updates, or Missing PODs.',
'We are looking into the orders you sent and will follow up soon.',
Here are the current updates for the shipments on your list:\n\n• Order #402643429 (ERIN LANE): Scheduled for 12-26-2026 (9:00 AM - 1:00 PM)\n• Order #402579103 (NATE KAPTEYN): Finished on 12-23-2026 (8:00 AM - 12:00 PM) — POD attached',
'On multi-order lists, provide a clean, line-by-line bulleted update for every order number in the email using live DispatchTrack dates, windows, statuses, and attached PODs.'
]
];
}
function readDriveEmailAiMasterBrain_() {
if (!CONFIG.POD_DRIVE_FOLDER_ID) return [];
try {
const folder = DriveApp.getFolderById(CONFIG.POD_DRIVE_FOLDER_ID);
const files = folder.getFilesByName(CONFIG.AI_LEARNING_MASTER_JSON_NAME);
if (files.hasNext()) {
const raw = files.next().getBlob().getDataAsString('UTF-8');
const parsed = JSON.parse(raw || '[]');
if (Array.isArray(parsed)) return parsed;
}
} catch (e) {
Logger.log('readDriveEmailAiMasterBrain_ note: ' + e);
}
return [];
}
function writeDriveEmailAiMasterBrain_(lessons) {
if (!CONFIG.POD_DRIVE_FOLDER_ID) return false;
try {
const folder = DriveApp.getFolderById(CONFIG.POD_DRIVE_FOLDER_ID);
const payload = JSON.stringify(lessons || [], null, 2);
const files = folder.getFilesByName(CONFIG.AI_LEARNING_MASTER_JSON_NAME);
if (files.hasNext()) {
files.next().setContent(payload);
} else {
folder.createFile(CONFIG.AI_LEARNING_MASTER_JSON_NAME, payload, MimeType.PLAIN_TEXT);
}
return true;
} catch (e) {
Logger.log('writeDriveEmailAiMasterBrain_ note: ' + e);
return false;
}
}
/**
* Ensures the purple `AI Learning` tab exists at the very bottom/end of the workbook!
*/
function ensureEmailAiLearningTabExists_(ss, activateTab) {
const targetSs = ss || SpreadsheetApp.getActiveSpreadsheet();
if (!targetSs) return null;
let aiSheet = targetSs.getSheetByName(CONFIG.AI_LEARNING_TAB);
const isNew = !aiSheet;
if (isNew) {
aiSheet = targetSs.insertSheet(CONFIG.AI_LEARNING_TAB);
formatEmailAiLearningSheet_(aiSheet, 30, true);
} else {
if (aiSheet.isSheetHidden()) aiSheet.showSheet();
const hdrCheck = String(aiSheet.getRange(3, 4).getDisplayValue() || '').toLowerCase();
if (!hdrCheck.includes('what ai')) {
formatEmailAiLearningSheet_(aiSheet, Math.max(30, aiSheet.getLastRow() - 3), false);
}
}
// Aggregate consecutive unread non-teammate messages at the tail of this thread
const unreadTailMsgs = [];
for (let i = messages.length - 1; i >= 0; i--) {
const m = messages[i];
const mFromLow = String(m.getFrom() || '').toLowerCase();
if (Array.from(teammateSet).some(tm => tm && mFromLow.includes(tm))) break;
if (m.isUnread()) {
unreadTailMsgs.unshift(m);
} else {
break;
}
}
if (unreadTailMsgs.length === 0) continue;
for (const thread of threads) {
if (Date.now() - runStartMs >= (CONFIG.MAX_EXECUTION_MS || 270000)) {
stats.timedOutEarly = true;
break outerRuleLoop;
}
const threadId = thread.getId();
if (seenThreadIdsThisRun.has(threadId)) continue;
const messages = thread.getMessages();
if (!messages || messages.length === 0) continue;
const latestMsg = messages[messages.length - 1];
const msgId = latestMsg.getId();
const sender = latestMsg.getFrom() || '';
const senderLow = sender.toLowerCase();
// === NEW IN v18: PER-SENDER "Always Delete" (Col H) & "Always Mark as Read" (Col G) ===
if (rule.alwaysDelete) {
const isInternalPattern = /(?:zzzzzsmoving\.com|zsmoving\.com|zmov1zmov1@gmail\.com|zzzzzsmoving@gmail\.com)/i.test(rule.senderPattern);
const latestIsTeammate = Array.from(teammateSet).some(tm => tm && senderLow.includes(tm));
if (!isInternalPattern && !latestIsTeammate) {
seenThreadIdsThisRun.add(threadId);
const delSubj = latestMsg.getSubject() || '(No Subject)';
try { thread.markRead(); } catch (e) {}
thread.moveToTrash();
stats.autoDeleted = (stats.autoDeleted || 0) + 1;
if (!processedMsgIds.has(msgId)) {
processedMsgIds.add(msgId);
logAction_(
logSheet, 'AUTO-DELETED', '🗑️ Always Delete', sender, delSubj,
—', rule.accountScope || '—', `Moved to Gmail Trash (Row ${rule.rowNumber}: ${rule.senderPattern})`,
0, msgId, '', 'Per-sender "Always Delete" checkbox (Col I)', threadId
);
}
}
continue;
}
if (rule.alwaysMarkRead) {
seenThreadIdsThisRun.add(threadId);
if (thread.isUnread()) {
const readSubj = latestMsg.getSubject() || '(No Subject)';
thread.markRead();
stats.autoRead++;
if (!processedMsgIds.has(msgId)) {
processedMsgIds.add(msgId);
logAction_(
logSheet, 'AUTO-READ (RULE)', '🧹 Always Mark Read', sender, readSubj,
—', rule.accountScope || '—', `Marked as Read automatically (Row ${rule.rowNumber}: ${rule.senderPattern})`,
0, msgId, '', 'Per-sender "Always Mark as Read" checkbox (Col H)', threadId
);
}
}
continue;
}
// Teammate Already Replied Detector (Mark, Tricia, Jacob) -> clear unread flag & skip
const isFromTeammate = Array.from(teammateSet).some(tm => tm && senderLow.includes(tm));
if (isFromTeammate) {
if (thread.isUnread() && !isProtectedFromAutoRead_(thread, sender)) {
thread.markRead();
stats.autoRead++;
}
seenThreadIdsThisRun.add(threadId);
continue;
}
const startR = e.range.getRow();
const numR = e.range.getNumRows();
const startC = e.range.getColumn();
const endC = startC + e.range.getNumColumns() - 1;
if (startR >= 4 && endC >= 3 && startC <= 5) {
for (let rr = startR; rr < startR + numR; rr++) {
const dTxt = String(sheet.getRange(rr, 4).getValue() || '').trim();
const eTxt = String(sheet.getRange(rr, 5).getValue() || '').trim();
if (dTxt || eTxt) {
if (sheet.getRange(rr, 1).getValue() !== true) sheet.getRange(rr, 1).setValue(true);
if (!String(sheet.getRange(rr, 2).getValue() || '').trim()) sheet.getRange(rr, 2).setValue('All Emails');
}
}
try { CacheService.getScriptCache().remove('EMAIL_AI_LEARNING_CACHE_V9'); } catch (ce) {}
}
}
function enableAutoEmailTrigger() {
const triggers = ScriptApp.getProjectTriggers();
for (const t of triggers) {
if (t.getHandlerFunction() === 'checkAndRespondToEmails') {
ScriptApp.deleteTrigger(t);
}
}
ScriptApp.newTrigger('checkAndRespondToEmails')
.timeBased()
.everyMinutes(CONFIG.AUTO_TRIGGER_MINUTES || 15)
.create();
PropertiesService.getDocumentProperties().setProperty('AUTO_EMAIL_TRIGGER_ON', 'true');
refreshBannerSubtitles_();
SpreadsheetApp.getActiveSpreadsheet().toast(
`Automatic email responder is now ON (checking every ${CONFIG.AUTO_TRIGGER_MINUTES} minutes).`,
'🟢 Auto-Responder Active',
6
);
try { onOpen(); } catch (e) {}
return { ok: true, active: true };
}
function disableAutoEmailTrigger() {
const triggers = ScriptApp.getProjectTriggers();
let removed = 0;
for (const t of triggers) {
if (t.getHandlerFunction() === 'checkAndRespondToEmails') {
ScriptApp.deleteTrigger(t);
removed++;
}
}
PropertiesService.getDocumentProperties().setProperty('AUTO_EMAIL_TRIGGER_ON', 'false');
refreshBannerSubtitles_();
SpreadsheetApp.getActiveSpreadsheet().toast(
`Stopped ${removed} background trigger(s). Manual runs remain available anytime.`,
'⏹️ Auto-Responder Paused',
5
);
try { onOpen(); } catch (e) {}
return { ok: true, active: false, removed: removed };
}
function isAutoTriggerEnabled_() {
try {
const triggers = ScriptApp.getProjectTriggers();
return triggers.some(t => t.getHandlerFunction() === 'checkAndRespondToEmails');
} catch (e) {
return PropertiesService.getDocumentProperties().getProperty('AUTO_EMAIL_TRIGGER_ON') === 'true';
}
}
// ============================================================================
// CREDENTIAL RESOLUTION & ALL 11 DISPATCHTRACK ACCOUNTS
// ============================================================================
function getGeminiApiKey_() {
const props = PropertiesService.getScriptProperties();
const key = String(props.getProperty('GEMINI_API_KEY') || CREDS.GEMINI_API_KEY || '').trim();
if (!key) {
throw new Error('Missing GEMINI_API_KEY in CREDS or Script Properties.');
}
return key;
}
function formatPartnerFacingAccount_(rawAccount) {
const raw = String(rawAccount || '').trim();
if (!raw) return '';
const cleaned = raw
.replace(/\bdummy\b/gi, ' ')
.replace(/[-–—/\s]*\bbilling\b/gi, ' ')
.replace(/^[-–—/,:;\s]+|[-–—/,:;\s]+$/g, '')
.replace(/\s{2,}/g, ' ')
.trim();
if (!cleaned) return '';
const lower = cleaned.toLowerCase();
if (lower.includes('maersk') || lower === 'pilot' || lower.includes('pilot /') || lower.includes('pilot/')) return 'Maersk';
if (/\bnsd\b/.test(lower)) return 'NSD';
if (lower.includes('hub group')) return 'Hub Group';
if (/\bait\b/.test(lower)) return 'AIT Worldwide Logistics';
if (lower.includes('estes final mile') || lower === 'final mile') return 'Estes Final Mile';
if (lower.includes('estes') || /\befw\b/.test(lower)) return 'Estes / EFW';
if (lower.includes('dickerson')) return 'Dickerson Transportation';
if (lower.includes('jb hunt') || lower.includes('j.b. hunt') || lower.includes('j b hunt')) return 'JB Hunt';
if (lower.includes('werner')) return 'Werner';
return cleaned;
}
function getDtCredentialCandidates_() {
const props = PropertiesService.getScriptProperties();
const propKey = String(
props.getProperty('DISPATCHTRACK_API_KEY') ||
props.getProperty('DT_API_KEY') ||
CREDS.DISPATCHTRACK_API_KEY ||
'
).trim();
const apiCode = String(
props.getProperty('DISPATCHTRACK_API_CODE') ||
props.getProperty('DISPATCHTRACK_CODE') ||
CONFIG.DEFAULT_DT_CODE
).trim();
const primaryAccount = String(
props.getProperty('DISPATCHTRACK_ACCOUNT') ||
CONFIG.DEFAULT_DT_ACCOUNT
).trim() || 'Pilot / Maersk';
const candidates = [];
const seen = new Set();
const addCandidate = (account, apiKey) => {
const a = String(account || '').trim();
const k = String(apiKey || '').trim();
if (!a || !k) return;
const sig = `${a}::${k}`;
if (seen.has(sig)) return;
seen.add(sig);
candidates.push({ account: a, apiKey: k, apiCode: apiCode });
};
if (propKey) {
addCandidate(primaryAccount, propKey);
if (primaryAccount !== 'Pilot / Maersk') {
addCandidate('Pilot / Maersk', propKey);
}
}
for (const fk of (CONFIG.FALLBACK_PILOT_KEYS || [])) {
addCandidate('Pilot / Maersk', fk);
}
if (Array.isArray(CONFIG.ADDITIONAL_DT_ACCOUNTS)) {
for (const item of CONFIG.ADDITIONAL_DT_ACCOUNTS) {
if (item && item.account && item.apiKey) {
addCandidate(item.account, item.apiKey);
}
}
}
const extraJson = String(props.getProperty('DISPATCHTRACK_ACCOUNTS_JSON') || '').trim();
if (extraJson) {
try {
const parsed = JSON.parse(extraJson);
if (Array.isArray(parsed)) {
parsed.forEach(item => {
if (item && item.account && item.apiKey) addCandidate(item.account, item.apiKey);
});
}
} catch (e) {
Logger.log('Invalid DISPATCHTRACK_ACCOUNTS_JSON: ' + e);
}
}
return candidates;
}
function prioritizeCandidatesForRuleAndSender_(allCandidates, accountScope, senderStr, orderNo) {
const hint = `${String(accountScope || '')} ${String(senderStr || '')}`.toLowerCase();
const ord = String(orderNo || '').trim().toUpperCase();
const scoreCandidate = (c) => {
const acct = c.account.toLowerCase();
let score = 0;
if (accountScope && accountScope !== 'Auto (All Accounts)') {
const sc = accountScope.toLowerCase();
if (sc.includes('maersk') && (acct.includes('maersk') || acct.includes('pilot'))) score += 100;
else if ((sc.includes('nsd') || sc.includes('hub')) && acct.includes('nsd')) score += 100;
else if (sc.includes('ait') && acct.includes('ait')) score += 100;
else if ((sc.includes('estes') || sc.includes('efw')) && (acct.includes('estes') || acct.includes('efw'))) score += 100;
else if (sc.includes('werner') && acct.includes('werner')) score += 100;
else if (sc.includes('jb hunt') && acct.includes('jb hunt')) score += 100;
else if (sc.includes('dickerson') && acct.includes('dickerson')) score += 100;
}
if ((hint.includes('maersk') || hint.includes('pilotdelivers') || hint.includes('gorocketshipping') || hint.includes('itiworldwide') || hint.includes('povison')) && (acct.includes('maersk') || acct.includes('pilot'))) score += 60;
if ((hint.includes('nsd') || hint.includes('hubgroup') || hint.includes('nonstopdelivery') || hint.includes('easo.com') || hint.includes('flstransport')) && acct.includes('nsd')) score += 60;
if (hint.includes('aitworldwide') || /\bait\b/.test(hint)) {
if (acct.includes('ait')) score += 60;
}
if (hint.includes('estesfm') && acct.includes('estes final mile')) score += 65;
if ((hint.includes('estes') || hint.includes('efwnow') || hint.includes('efw')) && (acct.includes('estes') || acct.includes('efw'))) score += 55;
if (hint.includes('werner') && acct.includes('werner')) score += 60;
if ((hint.includes('jbhunt') || hint.includes('zenith')) && acct.includes('jb hunt')) score += 60;
if (hint.includes('dickerson') && acct.includes('dickerson')) score += 60;
// Order-format signature matching from Zzzzz's real inbox
if (/^DTSODR/i.test(ord) && acct.includes('dickerson')) score += 80;
if (/^(?:SC\d{7,9}|R{1,2}2\d{7}|10000\d{5})$/i.test(ord) && acct.includes('ait')) score += 70;
if (/^(?:1003\d{5}|118\d{5})$/.test(ord) && acct.includes('jb hunt')) score += 55;
if (/^3032\d{8}$/.test(ord) && acct.includes('werner')) score += 80;
if (/^(?:40\d{7}|3[389]\d{7}|801\d{6}|104\d{6})$/.test(ord) && acct.includes('maersk')) score += 30;
if (/^R1\d{6,8}$/i.test(ord) && acct.includes('nsd')) score += 45;
if (/^\d{3}-\d{7}$/.test(ord) && (acct.includes('estes') || acct.includes('efw'))) score += 45;
if (!acct.includes('dummy')) score += 2;
return score;
};
return allCandidates
.map((c, idx) => ({ c, idx, s: scoreCandidate(c) }))
.sort((a, b) => (b.s !== a.s ? b.s - a.s : a.idx - b.idx))
.map(x => x.c);
}
function buildDtServiceOrderUrl_(apiKey, apiCode, account, orderNumber, endpointOverride) {
const endpoint = endpointOverride || CONFIG.DISPATCHTRACK_ENDPOINT;
return `${CONFIG.DISPATCHTRACK_BASE_URL}${endpoint}` +
`?api_key=${encodeURIComponent(String(apiKey).trim())}` +
`&code=${encodeURIComponent(String(apiCode).trim())}` +
`&account=${encodeURIComponent(String(account).trim())}` +
`&service_order_id=${encodeURIComponent(String(orderNumber).trim())}`;
}
function fetchDtOrderXml_(cred, orderNumber) {
const xmlHeaders = { 'Accept': 'application/xml, text/xml, */*' };
let url = buildDtServiceOrderUrl_(cred.apiKey, cred.apiCode, cred.account, orderNumber, '/orders/api/export.xml');
let res = UrlFetchApp.fetch(url, {
method: 'get',
headers: xmlHeaders,
muteHttpExceptions: true
});
if (res.getResponseCode() === 406 || res.getResponseCode() === 404) {
url = buildDtServiceOrderUrl_(cred.apiKey, cred.apiCode, cred.account, orderNumber, '/orders/api/export');
res = UrlFetchApp.fetch(url, {
method: 'get',
headers: { 'Accept': 'application/xml' },
muteHttpExceptions: true
});
}
return res;
}
// ============================================================================
// REAL-INBOX EMAIL INTENT CLASSIFIER & 9 ZZZZZ'S DISPATCH PLAYBOOKS
// ============================================================================
/**
* Detects automated no-reply system notifications (e.g., `agentemails@pilotdelivers.com` MAWB alerts,
* `efwupdates@efwnow.com` daily unscheduled reports, `remits@hubgroup.com`, `noreply@aitworldwide.com`,
* `opsfinalmile@werner.com` automated shipment tenders, `lm_west@` / `lm_central@` automated reports,
* `mailer-daemon@`, `postmaster@`) so broad `@maersk.com` / `@efwnow.com` domain rules skip them!
* (Note: If the user explicitly created an exact-address rule for that specific automated email, it won't skip.)
*/
function isProtectedFromAutoRead_(thread, senderRaw) {
try {
if (thread && thread.hasStarredMessages()) return true;
} catch (e) {}
const s = String(senderRaw || '').toLowerCase();
return (CONFIG.PROTECTED_NEVER_AUTOREAD_SENDERS || []).some(p => s.includes(p.toLowerCase()));
}
function evaluateZeroReplyCarrierEmail_(thread, latestMsg, senderRaw, subjectRaw, bodyRaw, matchedSenderPattern) {
const sender = String(senderRaw || '').toLowerCase();
const subj = String(subjectRaw || '').trim();
const subjLow = subj.toLowerCase();
const body = String(bodyRaw || '');
const bodyLow = body.slice(0, 1600).toLowerCase();
const latestTurn = extractLatestEmailTurnOnly_(body);
const pat = String(matchedSenderPattern || '').toLowerCase();
const isDomainRule = pat.startsWith('@') || !pat.includes('@');
// WHITELIST 1: Anita Barrios / Maersk CoPilot pickup dispatches (`copilot_noreply@maersk.com`)
if (sender.includes('copilot_noreply@maersk.com')) return { skip: false };
// WHITELIST 2: `efwhomereturns@efwnow.com` Quote / Rate requests
if (sender.includes('efwhomereturns@efwnow.com') && /\b(?:quote|rate)\b/i.test(`${subj} ${latestTurn}`)) {
return { skip: false };
}
// 1. Bounces & Out-of-Office Auto-Replies
if (
/(?:mailer-daemon|postmaster)/i.test(sender) ||
/(?:autoreply|auto-reply|out of office|automatic reply|自动答复|on annual leave)/i.test(`${subj} ${latestTurn.slice(0, 240)}`)
) {
return { skip: true, markRead: true, logCode: 'AUTO-READ (BOUNCE / OOO)', badge: '🧹 Bounce / OOO', reason: 'Bounce or Out-of-Office auto-reply.' };
}
// 2. Morning Inbound Manifest & Transfer BOL Packets -> SKIP AI REPLY, KEEP UNREAD FOR DISPATCH!
const hasQuestionInTurn = /\?|\b(?:can you|could you|please advise|please confirm|did you|do you have|status|update)\b/i.test(latestTurn);
if (
(/^transfer bol'?s for/i.test(subj) ||
/mlh truck/i.test(subj) ||
/^todays? manifests?\b/i.test(subj) ||
(/estes residential/i.test(subj) && /\btrailer\b/i.test(subj)) ||
(/consolidated bol for/i.test(subj))) &&
!hasQuestionInTurn
) {
return { skip: true, markRead: false, logCode: '', badge: '📄 Morning Manifest (Kept Unread)', reason: 'Morning BOL/manifest packet kept unread for dispatch.' };
}
// 3. Remittance / Accounting / AP Notices -> SKIP AI REPLY, KEEP UNREAD!
if (/(?:remits@hubgroup\.com|accountspayable@estes-express\.com|noreplyremit@efwnow\.com|apinfo@werner\.com|account-services@inform\.bill\.com)/i.test(sender) ||
/\bremittance advice\b/i.test(subjLow)) {
return { skip: true, markRead: false, logCode: '', badge: '💳 Remittance (Kept Unread)', reason: 'Accounting/remittance notice kept unread.' };
}
// 4. Short Conversational Closing / "Thank You / Entered / Noted / 10-4" Replies
const strippedTurn = latestTurn
.replace(/^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|dear)\s+[a-z0-9 ,.!-]{0,30}/i, '')
.replace(/(?:thanks|thank\s+you|best(?:\s+regards)?|regards|sincerely|v\/r|cheers)[,.\s!-]*[a-z0-9 .,'-]{0,35}$/i, '')
.trim();
const wordCount = strippedTurn ? strippedTurn.split(/\s+/).filter(Boolean).length : 0;
const hasClosingPhrase = /\b(?:thank\s*you|thanks|got\s+it|received|noted|well\s+noted|entered|acknowledged|10[-.]4|good\s+deal|appreciate\s+the\s+quote[\s\S]{0,45}standby|wonderful\s+holiday|happy\s+holidays)\b/i.test(latestTurn);
const hasActionRequest = /\?|\b(?:please\s+(?:send|advise|provide|update|check|confirm|attach|let\s+us\s+know|schedule|add|contact|call|reach)|contact\s+(?:the\s+)?customer|reach\s+out|schedule\s+(?:her|his|their|the|a)?\s*(?:pick\s*up|pickup|delivery|return)|pick\s*up|pickup|reschedule|[ae]scalat(?:e|ed|ing|ion)|upset|urgent|asap|as\s+soon\s+as\s+possible|share\s+eta|\beta\b|need(?:ed)?|status|pod(?:'?s|\u2019s)?|p\.o\.d\.|photo|picture|quote|rate|charges?|costs?|cost\s+list|outstanding|update\s+\d{7,12}\s+to|correct\s+pro|when\s+will|what\s+is|can\s+you|could\s+you|did\s+you|missing|damaged|cancel|do\s+not\s+deliver|phone\s*:\s*\d{7,})\b/i.test(latestTurn);
if (hasClosingPhrase && !hasActionRequest && wordCount <= 18 && latestTurn.length <= 180) {
return { skip: true, markRead: true, logCode: 'AUTO-READ (CLOSING ACK)', badge: '🧹 Closing Ack', reason: 'Short thank-you / acknowledgment requiring no reply.' };
}
// 5. Passive Internal Carrier-to-Carrier CC Chatter (Mark ONLY in CC, addressing another carrier rep with no question for Mark/Zzzzz/GRR)
try {
const rawTo = String(latestMsg ? (latestMsg.getTo() || '') : '').toLowerCase();
const rawCc = String(latestMsg ? (latestMsg.getCc() || '') : '').toLowerCase();
const teamAddrs = (CONFIG.TEAMMATE_EMAILS || []).map(x => x.toLowerCase());
const inTo = teamAddrs.some(a => rawTo.includes(a)) || rawTo.includes('ag_zmov@hubgroup.com');
const inCc = teamAddrs.some(a => rawCc.includes(a));
const addressesOtherRep = /^(?:hi|hello|hey|dear|@|thanks)\s+(?:anita|atl|ord|ordhub|dtw|lax|shanna|tricia|customer,\s*please\s+refer\s+to\s+the\s+station)/i.test(latestTurn.trim());
const mentionsUs = /\b(?:mark|zzzzz|z's\s+moving|grr\s+agent|agent)\b/i.test(latestTurn);
if (!inTo && inCc && addressesOtherRep && !mentionsUs && !hasActionRequest) {
return { skip: true, markRead: true, logCode: 'AUTO-READ (FYI CC)', badge: '🧹 Carrier FYI CC', reason: 'Internal carrier-to-carrier CC chatter.' };
}
} catch (ccErr) {}
// 6. Automated Carrier Portal Tenders & Batch Reports
if (isDomainRule) {
if (
/(?:agentemails@pilotdelivers\.com|homedelivery@maersk\.com|homedelivery@pilotdelivers\.com|efwupdates@efwnow\.com|noreply@aitworldwide\.com|pods@hubgroup\.com|lm_west@hubgroup\.com|lm_central@hubgroup\.com|do_not_reply@hubgroup\.com|alerts@shipnsd\.com|noreply@shipnsd\.com|noreply@onwarddelivery\.com)/i.test(sender) ||
(sender.includes('efwhomereturns@efwnow.com') && /(?:efw returns pickups|efw returns disposition)/i.test(subjLow)) ||
(sender.includes('drew.holwerda@efwnow.com') && /open assigned shipments/i.test(subjLow)) ||
(sender.includes('rdeagan@aitworldwide.com') && /^pickup order from ait worldwide logistics$/i.test(latestTurn.trim())) ||
(sender.includes('alvandermotten@hubgroup.com') && /hd cancelled pickups/i.test(subjLow) && !hasQuestionInTurn) ||
(sender.includes('opsfinalmile@werner.com') && /(?:shipment tender\s*-\s*segment|change shipment tender|delivery date overdue)/i.test(subjLow)) ||
(sender.includes('customercare@dickersontransportation.com') && /new order is coming your way/i.test(bodyLow)) ||
(sender.includes('tierra.bennett@estesfm.com') && /pre-alert\s*\|\s*orders due soon/i.test(subjLow)) ||
(sender.includes('tabatha.ford@estesfm.com') && /clockwork portal/i.test(subjLow)) ||
(/^pilot cargo alert\s*-\s*mawb/i.test(subjLow)) ||
(/(?:online scheduler report|critical orders report|dead returns\s*-|7 day missing pod report)/i.test(subjLow)) ||
(/(?:noreply@|no-reply@|donotreply@)/i.test(sender))
) {
return { skip: true, markRead: true, logCode: 'AUTO-READ (PORTAL ALERT)', badge: '🧹 Portal Alert', reason: 'Automated carrier tender or batch report.' };
}
}
return { skip: false };
}
function sweepNonActionableUnreadInbox_() {
if (!isGlobalNoiseSweeperEnabled_()) return 0;
const safeNoiseSenders = [
'noreply-apps-scripts-notifications@google.com',
'no-reply@rs.ring.com',
'no-reply@mail.ring.com',
'no-reply@highway.com',
'googleworkspace-noreply@google.com',
'googleaistudio-noreply@google.com',
'support@123refills.com',
'service@moverstech.us',
'service@moversdev.com',
'marketing@naiwwm.com',
'support@sib.idrive.com',
'communications@info.rxo.com',
'xlmscheduling@rxo.com',
'info@campaigns.ryder.com',
'jonathan.p.bouchet@jbhunt.com',
'josephineliny.gregory@jbhunt.com'
];
const q = `in:inbox is:unread newer_than:${CONFIG.EMAIL_NEWER_THAN} -is:starred from:(${safeNoiseSenders.join(' OR ')})`;
let swept = 0;
try {
const threads = GmailApp.search(q, 0, 50);
for (const t of threads) {
const msgs = t.getMessages();
const lastFrom = msgs.length ? msgs[msgs.length - 1].getFrom() : '';
if (isProtectedFromAutoRead_(t, lastFrom)) continue;
t.markRead();
swept++;
}
} catch (e) {}
return swept;
}
/**
* Classifies an incoming carrier/customer email into one of Zzzzz's Moving & Delivery's real operational scenarios,
* determines whether human review (`forceDraft: true`) is required for safety, and builds scenario-tailored instructions!
*/
function classifyIncomingEmailIntent_(sender, toCcCombined, subject, plainBody, orderNumbers, podRequested, optionalAccountScope) {
const subj = String(subject || '');
const body = String(plainBody || '');
const latestTurnOnly = extractLatestEmailTurnOnly_(body);
const scanText = `${subj}\n${latestTurnOnly}`;
const fullScan = `${subj}\n${body.slice(0, 2500)}`;
if (estPages === 1 && filenameAlreadyMatchesOrder) {
const pdfName = String(outputFileName || `Signed_POD_${cleanOrder}.pdf`).endsWith('.pdf')
? String(outputFileName)
: `${outputFileName}.pdf`;
const singleBlob = Utilities.newBlob(pdfOrImgBytes, 'application/pdf', pdfName);
singleBlob.setContentType('application/pdf');
return { blob: singleBlob, wasMultiPage: false, extractedPages: [1], totalSourcePages: 1 };
}
const located = locateOrderPagesInPdfWithGemini_(pdfOrImgBytes, targetOrderNo, cacheIdHint, true);
if (!located.found || !located.pages || located.pages.length === 0) {
return null;
}
// Always keep `AI Learning` positioned at the bottom/end of the sheet tabs!
try {
const totalSheets = targetSs.getSheets().length;
if (aiSheet.getIndex() !== totalSheets) {
const prev = targetSs.getActiveSheet();
targetSs.setActiveSheet(aiSheet);
targetSs.moveActiveSheet(totalSheets);
if (!activateTab && prev && prev.getSheetId() !== aiSheet.getSheetId()) {
targetSs.setActiveSheet(prev);
}
}
} catch (moveErr) {
Logger.log('Move AI Learning tab note: ' + moveErr);
}
if (activateTab) {
targetSs.setActiveSheet(aiSheet);
}
return aiSheet;
}
function formatEmailAiLearningSheet_(aiSheet, numBodyRows, allowStarterSeed) {
const totalCols = 6;
let preserved = [];
if (aiSheet.getLastRow() >= 4 && aiSheet.getLastColumn() >= 5) {
try {
const raw = aiSheet.getRange(4, 1, aiSheet.getLastRow() - 3, Math.min(totalCols, aiSheet.getLastColumn())).getValues();
preserved = raw.filter(r =>
String(r[2] || '').trim() !== '' ||
String(r[3] || '').trim() !== '' ||
String(r[4] || '').trim() !== ''
).map(r => [
r[0] !== false,
String(r[1] || 'All Emails').trim() || 'All Emails',
String(r[2] || '').trim(),
String(r[3] || '').trim(),
String(r[4] || '').trim(),
String(r[5] || '').trim()
]);
} catch (e) {}
}
if (preserved.length === 0) {
const driveRecords = readDriveEmailAiMasterBrain_();
if (driveRecords.length > 0) {
preserved = driveRecords.map(d => [
d.active !== false,
d.scope || 'All Emails',
d.situation || '',
d.whatAiSaid || '',
d.idealResponse || '',
d.learnedRule || ''
]);
} else if (allowStarterSeed) {
preserved = getStarterEmailAiLessons_();
}
}
try {
aiSheet.setFrozenRows(0);
aiSheet.setFrozenColumns(0);
} catch (e) {}
aiSheet.getRange(1, 1, Math.max(aiSheet.getMaxRows(), 4), Math.max(aiSheet.getMaxColumns(), totalCols)).breakApart();
aiSheet.clearConditionalFormatRules();
if (aiSheet.getMaxColumns() < totalCols) {
aiSheet.insertColumnsAfter(aiSheet.getMaxColumns(), totalCols - aiSheet.getMaxColumns());
} else if (aiSheet.getMaxColumns() > totalCols) {
aiSheet.deleteColumns(totalCols + 1, aiSheet.getMaxColumns() - totalCols);
}
const finalBodyRows = Math.max(Number(numBodyRows || 30), preserved.length + 20);
const finalTotalRows = 3 + finalBodyRows;
if (aiSheet.getMaxRows() < finalTotalRows) {
aiSheet.insertRowsAfter(aiSheet.getMaxRows(), finalTotalRows - aiSheet.getMaxRows());
}
aiSheet.getRange(1, 1, finalTotalRows, totalCols)
.clearContent()
.clearDataValidations()
.setFontFamily('Arial')
.setWrap(true);
// Row 1 Deep Purple/Indigo Executive Banner
aiSheet.getRange(1, 1, 1, totalCols)
.setBackground('#2e1065')
.setFontColor('#ffffff')
.setFontSize(11)
.setFontWeight('bold')
.setVerticalAlignment('middle');
aiSheet.getRange(1, 1, 1, 2).merge()
.setValue('🧠 EMAIL AI LEARNING')
.setHorizontalAlignment('center');
aiSheet.getRange(1, 3, 1, 4).merge()
.setValue('① Paste AI\'s old draft in Col D   ➔   ② Type how AI SHOULD respond in Col E   ➔   ③ Click "🤖 AI Email Responder -> 🧠 AI Learning -> 🔄 Train / Sync Now"!')
.setFontColor('#ede9fe')
.setHorizontalAlignment('left');
aiSheet.setRowHeight(1, 36);
// Row 2 Live Lesson Counter & Tip Strip
aiSheet.getRange(2, 1, 1, totalCols)
.setBackground('#f3e8ff')
.setFontColor('#4c1d95')
.setFontSize(10)
.setFontWeight('bold')
.setVerticalAlignment('middle');
aiSheet.getRange(2, 1, 1, 2).merge()
.setFormula('="📚 Active Lessons: " & COUNTIF(INDIRECT("A4:A300"), TRUE)')
.setHorizontalAlignment('center');
aiSheet.getRange(2, 3, 1, 4).merge()
.setValue('💡 Tip: You can also click any row on Reply_Log and open "🧠 AI Learning Studio" to load & correct that email reply in 1 click! Syncs automatically to Google Drive.')
.setHorizontalAlignment('left');
aiSheet.setRowHeight(2, 26);
// Row 3 Color-Coded Column Headers (Matching Manifest Workflow!)
const headers = [
Active?',                                                    // Col A (1)
Applies To Category / Account',                              // Col B (2)
Incoming Email / Situation (Optional)',                      // Col C (3)
❌ What AI Wrote (Paste Old AI Draft Here)',                 // Col D (4)
✅ How AI Should Respond (Type Ideal Email Reply Here)',     // Col E (5)
🧠 AI Learned Rule & Sync Status (Auto-Filled)'              // Col F (6)
];
aiSheet.getRange(3, 1, 1, totalCols)
.setValues([headers])
.setFontColor('#ffffff')
.setFontSize(10)
.setFontWeight('bold')
.setHorizontalAlignment('center')
.setVerticalAlignment('middle')
.setBorder(true, true, true, true, true, false, '#0f172a', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
aiSheet.getRange(3, 1, 1, 2).setBackground('#1e293b'); // Slate
aiSheet.getRange(3, 3, 1, 1).setBackground('#334155'); // Context
aiSheet.getRange(3, 4, 1, 1).setBackground('#b91c1c'); // Crimson (What AI Wrote)
aiSheet.getRange(3, 5, 1, 1).setBackground('#047857'); // Emerald (Ideal Reply)
aiSheet.getRange(3, 6, 1, 1).setBackground('#5b21b6'); // Purple (Distilled Rule)
aiSheet.setRowHeight(3, 34);
aiSheet.setFrozenRows(3);
aiSheet.setFrozenColumns(2);
const widths = [76, 215, 255, 340, 370, 320];
widths.forEach((w, i) => aiSheet.setColumnWidth(i + 1, w));
const rowsOut = [];
for (let i = 0; i < finalBodyRows; i++) {
if (i < preserved.length) {
rowsOut.push(preserved[i]);
} else {
rowsOut.push([false, 'All Emails', '', '', '', '']);
}
}
aiSheet.getRange(4, 1, finalBodyRows, totalCols).setValues(rowsOut);
aiSheet.getRange(4, 1, finalBodyRows, 1).insertCheckboxes().setHorizontalAlignment('center').setVerticalAlignment('middle');
const scopeValidation = SpreadsheetApp.newDataValidation()
.requireValueInList(EMAIL_AI_LEARNING_SCOPES, true)
.setAllowInvalid(true)
.build();
aiSheet.getRange(4, 2, finalBodyRows, 1)
.setDataValidation(scopeValidation)
.setHorizontalAlignment('center')
.setVerticalAlignment('middle')
.setFontWeight('bold');
aiSheet.getRange(4, 1, finalBodyRows, totalCols)
.setFontSize(10)
.setFontColor('#0f172a')
.setBorder(false, false, true, true, true, true, '#e2e8f0', SpreadsheetApp.BorderStyle.SOLID);
aiSheet.getRange(4, 3, finalBodyRows, 4).setHorizontalAlignment('left').setVerticalAlignment('top');
// Visual Rose / Mint / Soft-Purple comparison lanes
aiSheet.getRange(4, 1, finalBodyRows, 3).setBackground('#ffffff');
aiSheet.getRange(4, 4, finalBodyRows, 1).setBackground('#fff5f5');
aiSheet.getRange(4, 5, finalBodyRows, 1).setBackground('#f0fdf4');
aiSheet.getRange(4, 6, finalBodyRows, 1).setBackground('#f5f3ff');
for (let i = 0; i < finalBodyRows; i++) {
aiSheet.setRowHeight(4 + i, i < preserved.length ? 64 : 34);
}
try { aiSheet.setTabColor('#7c3aed'); } catch (e) {}
}
function openEmailAiLearningTabManual() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
ensureEmailAiLearningTabExists_(ss, true);
}
/**
* Distills a concise reusable rule via Gemini when the user adds/edits a correction on `AI Learning`.
*/
function distillEmailAiLessonWithGemini_(apiKey, scope, situation, whatAiSaid, idealResponse) {
const models = getActiveGeminiFlashModels_(apiKey);
const prompt = [
You are distilling a permanent email-reply rule for Zzzzz's Moving & Delivery's dispatch AI.,
`Scope: ${scope || 'All Emails'}`,
situation ? `Incoming Email Situation: ${situation}` : '',
whatAiSaid ? `What AI Previously Wrote (AVOID THIS): ${whatAiSaid}` : '',
`How AI Should Respond Instead (FOLLOW THIS): ${idealResponse}`,
',
Write ONE concise, crystal-clear 1-sentence operational rule (max 38 words) telling the AI exactly how to handle this type of email in the future. Return plain text only.'
].filter(Boolean).join('\n');
for (let i = 0; i < Math.min(2, models.length); i++) {
try {
const res = UrlFetchApp.fetch(`https://generativelanguage.googleapis.com/v1beta/models/${models[i]}:generateContent`, {
method: 'post',
contentType: 'application/json',
headers: { 'x-goog-api-key': apiKey },
payload: JSON.stringify({
contents: [{ parts: [{ text: prompt }] }],
generationConfig: { temperature: 0.15, maxOutputTokens: 120 }
}),
muteHttpExceptions: true
});
if (res.getResponseCode() === 200) {
const json = JSON.parse(res.getContentText() || '{}');
const txt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/\s+/g, ' ').trim();
if (txt) return txt;
}
} catch (e) {}
}
return `Follow ideal phrasing: "${String(idealResponse || '').slice(0, 140)}"`;
}
/**
* Reads `AI Learning`, distills any new/edited rows into Col F, caches active rules, and saves to Drive JSON!
*/
function syncEmailAiLearningToMasterBrain_(ss, options) {
const targetSs = ss || SpreadsheetApp.getActiveSpreadsheet();
const opts = options || {};
const aiSheet = ensureEmailAiLearningTabExists_(targetSs, false);
const lastRow = aiSheet.getLastRow();
const stamp = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'MM/dd h:mm a');
let apiKey = '';
try { apiKey = getGeminiApiKey_(); } catch (e) {}
const lessons = [];
let newlyDistilledCount = 0;
if (lastRow >= 4) {
const numRows = lastRow - 3;
const vals = aiSheet.getRange(4, 1, numRows, 6).getValues();
let sheetDirty = false;
for (let i = 0; i < vals.length; i++) {
const r = vals[i];
const situation = String(r[2] || '').trim();
const whatAiSaid = String(r[3] || '').trim();
const idealResponse = String(r[4] || '').trim();
let learnedRule = String(r[5] || '').trim();
for (let r = headerIdx + 1; r < vals.length; r++) {
const row = vals[r];
// Runtime safety: strictly match exact individual email addresses only (never `@domain` catch-alls or shifted text/booleans!)
const senderPattern = normalizeExactSenderEmail_(row[idxSender]);
if (!senderPattern) continue;
const isActive = parseSheetBool_(row[0], false);
const alwaysMarkRead = idxAlwaysRead !== -1 ? parseSheetBool_(row[idxAlwaysRead], false) : false;
const alwaysDelete = idxAlwaysDel !== -1 ? parseSheetBool_(row[idxAlwaysDel], false) : false;
const sendCompleteAI = idxSendCompleteAi !== -1 ? parseSheetBool_(row[idxSendCompleteAi], false) : false;
const cdnUrls = [
function getAppsScriptPdfLib_() {
if (__CACHED_PDFLIB_INSTANCE__ && __CACHED_PDFLIB_INSTANCE__.PDFDocument) {
return __CACHED_PDFLIB_INSTANCE__;
}
if (typeof PDFLib !== 'undefined' && PDFLib && PDFLib.PDFDocument) {
__CACHED_PDFLIB_INSTANCE__ = PDFLib;
return __CACHED_PDFLIB_INSTANCE__;
}
// 0. Laura Smith / Lauren Ross / Maersk Pre-Invoice & Post-Invoice Charge Calculator -> Force DRAFT (CHARGE CALC)
const lauraDetect = detectLauraChargeRequestScenario_(sender, toCcCombined, subj, latestTurnOnly, body, orderNumbers, optionalAccountScope);
if (lauraDetect.isChargeScenario) {
return {
code: 'LAURA_CHARGE_CALC',
badge: lauraDetect.mixedPodAndCharge ? '💲 Charges + 📎 POD' : (lauraDetect.wholeDayOnly ? '📊 Batch Costs Needed' : '💲 Laura Charge Calc'),
forceDraft: true,
forceDraftReason: 'Laura / Maersk billing charge calculation — forced DRAFT (CHARGE CALC) for Mark\'s review before sending.',
customerCopied,
lauraParsed: lauraDetect,
playbookPrompt: [
SCENARIO PLAYBOOK — LAURA SMITH / LAUREN ROSS (MAERSK DTW BILLING) DELIVERY & PICKUP CHARGE REQUEST:',
- Reply concisely and directly in Mark James\'s real billing voice (e.g., "PRO #390856264: $54.00 plus fuel $21.06 — Total $75.06").',
- CRITICAL ACCURACY RULE: Copy EVERY pre-calculated dollar figure (`Base`, `Fuel`, `Total`, `Invoice #`) AND every bracketed guardrail placeholder (`[NOT FOUND IN OUR SYSTEM / PODs ...]`, `[MISSING POD WEIGHT IN GMAIL ...]`, `[CONFIRM ZIP / ZONE ...]`, `[RUN & SEND DELIVERY COSTS REPORT ...]`, `[PRO NUMBER UPDATE NOTED ...]`) VERBATIM from `PRE-INVOICE PILOT & NORTH ZONE CHARGE CALCULATOR RESULTS` below! NEVER invent, round, or alter any dollar amount.',
- If this is a mixed request where POD files ARE attached (`POD ATTACHMENTS STATUS` confirms attached), mention clearly at the top which PRO\'s POD is attached, then list each requested PRO charge on its own clean line below.',
'- If a PRO was already billed on a weekly invoice, include the Invoice # note so Laura can match it immediately.',
- If a PRO shows `[NOT FOUND IN OUR SYSTEM / PODs — VERIFY IF HANDLED BY ANOTHER AGENT]`, phrase it naturally like Mark ("PRO #XXXXXXX: [NOT FOUND IN OUR SYSTEM / PODs — Are you sure XXXXXXX is ours? Verify if handled by another agent]").'
].join('\n')
};
}
for (const url of cdnUrls) {
try {
const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
if (res.getResponseCode() !== 200) continue;
const jsSrc = res.getContentText();
if (!jsSrc || jsSrc.length < 50000) continue;
const loaderFn = new Function(
exports', 'module',
if (typeof setTimeout === "undefined") { globalThis.setTimeout = function(fn) { if (typeof fn === "function") fn(); return 0; }; }' +
if (typeof clearTimeout === "undefined") { globalThis.clearTimeout = function() {}; }' +
jsSrc +
; return module.exports && module.exports.PDFDocument ? module.exports : (exports && exports.PDFDocument ? exports : globalThis.PDFLib);'
);
const mod = { exports: {} };
const loaded = loaderFn(mod.exports, mod);
if (loaded && loaded.PDFDocument) {
__CACHED_PDFLIB_INSTANCE__ = loaded;
return __CACHED_PDFLIB_INSTANCE__;
}
} catch (loadErr) {
Logger.log('getAppsScriptPdfLib_ load note (' + url + '): ' + loadErr);
}
}
return null;
}
function resolveSyncV8Promise_(promiseObj, label) {
let settled = false;
let value = null;
let error = null;
Promise.resolve(promiseObj).then(
function(v) { settled = true; value = v; },
function(e) { settled = true; error = e; }
);
for (let spin = 0; spin < 40 && !settled; spin++) {
Utilities.sleep(5);
}
if (!settled) {
throw new Error('Promise did not settle synchronously for ' + (label || 'pdf-lib op'));
}
if (error) throw error;
return value;
}
function estimatePdfPageCountFast_(pdfBytes) {
try {
const latin = Utilities.newBlob(pdfBytes).getDataAsString('ISO-8859-1');
const pageHits = (latin.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
if (pageHits >= 1) return pageHits;
const countMatches = latin.match(/\/Count\s+(\d+)/g) || [];
let maxCnt = 0;
for (const cm of countMatches) {
const n = parseInt(cm.replace(/\D+/g, ''), 10);
if (n > maxCnt && n < 500) maxCnt = n;
}
return maxCnt || 1;
} catch (e) {
return 1;
}
}
function signedBytesToUint8Array_(signedBytes) {
const len = signedBytes.length;
const u8 = new Uint8Array(len);
for (let i = 0; i < len; i++) {
u8[i] = signedBytes[i] & 0xff;
}
return u8;
}
function uint8ArrayToSignedBytes_(u8) {
const out = new Array(u8.length);
for (let i = 0; i < u8.length; i++) {
const v = u8[i];
out[i] = v > 127 ? v - 256 : v;
}
return out;
}
function slicePdfPagesToSingleOrderBlob_(pdfBytes, oneBasedPages, outputFileName) {
const pdfLib = getAppsScriptPdfLib_();
if (!pdfLib || !pdfLib.PDFDocument) {
throw new Error('pdf-lib unavailable for multi-POD page extraction');
}
const u8In = signedBytesToUint8Array_(pdfBytes);
const srcDoc = resolveSyncV8Promise_(
pdfLib.PDFDocument.load(u8In, { ignoreEncryption: true }),
'PDFDocument.load'
);
const totalPages = srcDoc.getPageCount();
const validZeroBased = [];
const seenIdx = new Set();
for (const p of (oneBasedPages || [])) {
const idx = Number(p) - 1;
if (Number.isInteger(idx) && idx >= 0 && idx < totalPages && !seenIdx.has(idx)) {
seenIdx.add(idx);
validZeroBased.push(idx);
}
}
if (validZeroBased.length === 0) return null;
const subDoc = resolveSyncV8Promise_(pdfLib.PDFDocument.create(), 'PDFDocument.create');
const copiedPages = resolveSyncV8Promise_(subDoc.copyPages(srcDoc, validZeroBased), 'subDoc.copyPages');
for (const cp of copiedPages) {
subDoc.addPage(cp);
}
const u8Out = resolveSyncV8Promise_(subDoc.save(), 'subDoc.save');
const signedOut = uint8ArrayToSignedBytes_(u8Out);
const cleanName = String(outputFileName || 'Signed_POD.pdf').endsWith('.pdf')
? String(outputFileName)
: `${outputFileName}.pdf`;
const outBlob = Utilities.newBlob(signedOut, 'application/pdf', cleanName);
outBlob.setContentType('application/pdf');
return {
blob: outBlob,
totalSourcePages: totalPages,
extractedPages: validZeroBased.map(i => i + 1)
};
}
function locateOrderPagesInPdfWithGemini_(pdfBytes, targetOrderNo, cacheIdHint, requireSignatureCheck) {
const cleanTarget = String(targetOrderNo || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
if (!cleanTarget || !pdfBytes || pdfBytes.length === 0) {
return { found: false, pages: [], totalPagesHint: 0 };
}
if (pdfBytes.length > 18 * 1024 * 1024) {
Logger.log(`locateOrderPagesInPdfWithGemini_: PDF > 18MB (${pdfBytes.length} bytes), skipping inline vision.`);
return { found: false, pages: [], totalPagesHint: 0, tooLargeForInline: true };
}
const cache = CacheService.getScriptCache();
const safeHint = String(cacheIdHint || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
const cacheKey = safeHint ? `PDF_ORD_PAGES_V20_${safeHint}_${cleanTarget}` : '';
if (cacheKey) {
try {
const hit = cache.get(cacheKey);
if (hit) return JSON.parse(hit);
} catch (ce) {}
}
let geminiKey = '';
try { geminiKey = getGeminiApiKey_(); } catch (e) {
return { found: false, pages: [], totalPagesHint: 0 };
}
const variants = buildOrderQueryVariants_(targetOrderNo).map(v => v.replace(/[^a-zA-Z0-9]/g, '').toUpperCase());
const uniqVariants = [...new Set([cleanTarget, ...variants])].filter(v => v.length >= 6);
const models = getActiveGeminiFlashModels_(geminiKey);
const base64Pdf = Utilities.base64Encode(pdfBytes);
const prompt = [
`You are an exact Proof of Delivery (POD) page locator for Zzzzz's Moving & Delivery.`,
`This PDF may contain MULTIPLE different shipments/PODs scanned together in one batch file (for example, 10 to 25 separate Pilot/Maersk waybills or delivery receipts, one per page).`,
`TARGET ORDER / SHIPMENT / HAWB / PRO NUMBER TO FIND: "${targetOrderNo}" (accepted normalized forms: ${uniqVariants.join(', ')}).`,
',
INSTRUCTIONS:',
  1. Inspect EVERY page of this PDF (1-indexed: Page 1 is the first page, Page 2 is the second page, etc.).',
  '2. Look at the SHIPMENT # / PRO # / HAWB # / ORDER # / HOUSEBILL # printed near the top barcode or header of each page.',
  3. Identify ONLY the exact 1-based page number(s) that belong to TARGET ORDER "' + targetOrderNo + '".',
  4. CRITICAL PRIVACY RULE: Do NOT include pages belonging to any other shipment or customer! Most PODs are 1 single page (only include a 2nd page if it is explicitly a continuation/attachment for the EXACT same shipment number "' + targetOrderNo + '").',
  5. Also check whether the matching page(s) have a customer/consignee handwritten or digital signature at the bottom (or state NO SIGNATURE REQUIRED / BSR / DROP).',
  6. If TARGET ORDER "' + targetOrderNo + '" does NOT appear on ANY page in this PDF, return `"found": false` and `"matchingPages": []`.',
',
Return ONLY valid JSON:',
{"found": true | false, "matchingPages": [1-based page integers], "totalPages": <integer>, "hasCustomerSignature": true | false, "noSigRequiredOnDoc": true | false, "matchedShipmentText": "exact shipment # read on that page"}'
].join('\n');
for (let i = 0; i < Math.min(2, models.length); i++) {
try {
const res = UrlFetchApp.fetch(`https://generativelanguage.googleapis.com/v1beta/models/${models[i]}:generateContent`, {
method: 'post',
contentType: 'application/json',
headers: { 'x-goog-api-key': geminiKey },
payload: JSON.stringify({
contents: [{
parts: [
{ text: prompt },
{ inlineData: { mimeType: 'application/pdf', data: base64Pdf } }
]
}],
generationConfig: { temperature: 0.0, responseMimeType: 'application/json' }
}),
muteHttpExceptions: true
});
if (res.getResponseCode() === 200) {
const json = JSON.parse(res.getContentText() || '{}');
const rawTxt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/```json|```/gi, '').trim();
if (rawTxt) {
const parsed = JSON.parse(rawTxt);
const pages = Array.isArray(parsed.matchingPages)
? parsed.matchingPages.map(n => parseInt(n, 10)).filter(n => Number.isInteger(n) && n >= 1)
: [];
const out = {
found: Boolean(parsed.found) && pages.length > 0,
pages: [...new Set(pages)],
totalPagesHint: parseInt(parsed.totalPages, 10) || 0,
hasCustomerSignature: parsed.hasCustomerSignature !== false,
noSigRequiredOnDoc: Boolean(parsed.noSigRequiredOnDoc),
matchedShipmentText: String(parsed.matchedShipmentText || '').trim()
};
if (cacheKey) {
try { cache.put(cacheKey, JSON.stringify(out), 21600); } catch (ce) {}
}
return out;
}
}
} catch (err) {
Logger.log(`locateOrderPagesInPdfWithGemini_ (${targetOrderNo}) note: ${err}`);
}
}
return { found: false, pages: [], totalPagesHint: 0 };
}
function extractSingleOrderPodFromFileOrBlob_(pdfOrImgBytes, mimeType, targetOrderNo, outputFileName, cacheIdHint, filenameAlreadyMatchesOrder) {
if (!pdfOrImgBytes || pdfOrImgBytes.length === 0) return null;
const cleanOrder = String(targetOrderNo || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
const mime = String(mimeType || '').toLowerCase();
if (mime.startsWith('image/')) {
if (!filenameAlreadyMatchesOrder) return null;
const ext = mime.includes('png') ? 'png' : 'jpg';
const imgName = String(outputFileName || `Signed_POD_${cleanOrder}`).replace(/\.[a-z0-9]+$/i, '') + '.' + ext;
const imgBlob = Utilities.newBlob(pdfOrImgBytes, mime, imgName);
imgBlob.setContentType(mime);
return { blob: imgBlob, wasMultiPage: false, extractedPages: [1], totalSourcePages: 1 };
}
try {
rulesSheet.setFrozenRows(0);
rulesSheet.setFrozenColumns(0);
} catch (rfz0) {}
try { rulesSheet.getRange(1, 1, Math.min(rulesSheet.getMaxRows(), 6), Math.max(rulesSheet.getMaxColumns(), 11)).breakApart(); } catch (rba) {}
rulesSheet.clear();
try { rulesSheet.getRange(1, 1, rulesSheet.getMaxRows(), rulesSheet.getMaxColumns()).clearDataValidations(); } catch (dvErr) {}
rulesSheet.clearConditionalFormatRules();
try { rulesSheet.setHiddenGridlines(false); } catch (e) {}
const rulesHeaders = [
Active?',                     // Col A (1)  — Checkbox
Sender Email Address',        // Col B (2)  — Exact Email Addresses Only (No @domain Catch-Alls!)
Reply Mode',                  // Col C (3)  — DRAFT | AUTO-SEND
Account Scope',               // Col D (4)  — Auto (All Accounts) | Carrier
Optional Gmail Label',        // Col E (5)
Use DispatchTrack?',          // Col F (6)  — Checkbox
Use RingCentral?',            // Col G (7)  — Checkbox (Per-sender RC SMS lookup & heads-up SMS)
Always Mark as Read',         // Col H (8)  — Checkbox (Marks unread emails Read; skips AI reply)
Always Delete',               // Col I (9)  — Checkbox (Moves inbox emails to Trash; skips AI reply)
Send a Complete AI Response', // Col J (10) — Checkbox (AI reads, analyzes & auto-sends complete response w/ 0 placeholders)
AI Reply Instructions'        // Col K (11)
];
if (rulesSheet.getMaxColumns() < rulesHeaders.length) {
rulesSheet.insertColumnsAfter(rulesSheet.getMaxColumns(), rulesHeaders.length - rulesSheet.getMaxColumns());
} else if (rulesSheet.getMaxColumns() > rulesHeaders.length) {
rulesSheet.deleteColumns(rulesHeaders.length + 1, rulesSheet.getMaxColumns() - rulesHeaders.length);
}
// Split Row 1 & Row 2 merges cleanly between Col B (2) and Col C (3) so `rulesSheet.setFrozenColumns(2)` never crosses a merged range!
rulesSheet.getRange(1, 1, 1, 11)
.setBackground('#1e1b4b')
.setFontColor('#ffffff')
.setFontFamily('Arial')
.setFontSize(12.5)
.setFontWeight('bold')
.setVerticalAlignment('middle');
rulesSheet.getRange(1, 1, 1, 2).merge()
.setValue("📧 ZZZZZ'S MOVING")
.setHorizontalAlignment('left');
rulesSheet.getRange(1, 3, 1, 9).merge()
.setValue('AI EMAIL AUTO-RESPONDER, AUTO PDF SAVER & EXACT-SENDER CONSOLE (v29)')
.setHorizontalAlignment('left');
rulesSheet.setRowHeight(1, 38);
const acctCount = getDtCredentialCandidates_().length;
const trigText = isAutoTriggerEnabled_() ? '🟢 15-Min Auto-Trigger: ON' : '⚪ Auto-Trigger: OFF';
const arText = isAutoMarkReadEnabled_() ? '🧹 Safe Auto-Read: ON (Morning BOLs Kept Unread)' : '⚪ Auto-Read: OFF';
rulesSheet.getRange(2, 1, 1, 11)
.setBackground('#312e81')
.setFontColor('#e0e7ff')
.setFontSize(10)
.setFontWeight('bold')
.setVerticalAlignment('middle');
rulesSheet.getRange(2, 1, 1, 2).merge()
.setValue(`   ${trigText}`)
.setHorizontalAlignment('left');
rulesSheet.getRange(2, 3, 1, 9).merge()
.setValue(`   ${arText}   •   🔑 11 DT Accounts (${acctCount} Keys)   •   💬 Col G "Use RingCentral?"   •   🤖 Col J "Send a Complete AI Response"`)
.setHorizontalAlignment('left');
rulesSheet.setRowHeight(2, 26);
rulesSheet.getRange(3, 1, 1, 11).breakApart();
rulesSheet.getRange(3, 1, 1, 11)
.setBackground('#eef2ff')
.setFontColor('#1e1b4b')
.setFontSize(9.5)
.setFontWeight('bold')
.setVerticalAlignment('middle')
.setHorizontalAlignment('center');
// Row 3 KPI formulas wrapped in `INDIRECT(...)` + `*@*.*` exact-email filter so deleting any row NEVER breaks or shrinks formulas,
// and stray checkboxes on blank rows NEVER count as active rules!
rulesSheet.getRange(3, 1, 1, 2).merge().setFormula('="🟢 Active Rules: " & COUNTIFS(INDIRECT("A5:A500"), TRUE, INDIRECT("B5:B500"), "*@*.*")');
rulesSheet.getRange(3, 3, 1, 2).merge().setFormula('="⚡ Auto-Send: " & COUNTIFS(INDIRECT("A5:A500"), TRUE, INDIRECT("B5:B500"), "*@*.*", INDIRECT("C5:C500"), "AUTO-SEND", INDIRECT("H5:H500"), FALSE, INDIRECT("I5:I500"), FALSE) & "  |  📝 Draft: " & COUNTIFS(INDIRECT("A5:A500"), TRUE, INDIRECT("B5:B500"), "*@*.*", INDIRECT("C5:C500"), "DRAFT", INDIRECT("H5:H500"), FALSE, INDIRECT("I5:I500"), FALSE, INDIRECT("J5:J500"), FALSE)');
rulesSheet.getRange(3, 5, 1, 3).merge().setFormula('="💬 RC SMS (Col G): " & COUNTIFS(INDIRECT("B5:B500"), "*@*.*", INDIRECT("G5:G500"), TRUE) & "  |  🧹 Read: " & COUNTIFS(INDIRECT("B5:B500"), "*@*.*", INDIRECT("H5:H500"), TRUE) & "  |  🗑️ Del: " & COUNTIFS(INDIRECT("B5:B500"), "*@*.*", INDIRECT("I5:I500"), TRUE)');
rulesSheet.getRange(3, 8, 1, 3).merge().setFormula('="🤖 Complete AI Auto-Send (Col J): " & COUNTIFS(INDIRECT("B5:B500"), "*@*.*", INDIRECT("J5:J500"), TRUE)');
rulesSheet.getRange(3, 11).setFormula('="🤖 Col J Checked = Full AI Analysis & Direct Send  |  Unchecked = Standard Guardrails"');
rulesSheet.setRowHeight(3, 30);
rulesSheet.getRange(4, 1, 1, rulesHeaders.length)
.setValues([rulesHeaders])
.setBackground('#4338ca')
.setFontColor('#ffffff')
.setFontSize(10)
.setFontWeight('bold')
.setVerticalAlignment('middle')
.setHorizontalAlignment('center')
.setWrap(true);
rulesSheet.getRange(4, 2).setHorizontalAlignment('left');
rulesSheet.getRange(4, 11).setHorizontalAlignment('left');
rulesSheet.setRowHeight(4, 38);
const seedRows = existingRules.length > 0 ? existingRules : buildDefaultCarrierSeedRules_();
saveJsonSetToDocProp_('PREV_SHEET_SENDERS_V27', new Set(seedRows.map(r => String(r[1] || '').trim().toLowerCase())));
const totalRuleSlots = Math.max(35, seedRows.length + 10);
const desiredMaxRows = 4 + totalRuleSlots;
if (rulesSheet.getMaxRows() < desiredMaxRows) {
rulesSheet.insertRowsAfter(rulesSheet.getMaxRows(), desiredMaxRows - rulesSheet.getMaxRows());
} else if (rulesSheet.getMaxRows() > desiredMaxRows) {
rulesSheet.deleteRows(desiredMaxRows + 1, rulesSheet.getMaxRows() - desiredMaxRows);
}
const paddedRuleRows = [];
for (let i = 0; i < totalRuleSlots; i++) {
if (i < seedRows.length) {
paddedRuleRows.push(seedRows[i]);
} else {
paddedRuleRows.push([false, '', 'DRAFT', 'Auto (All Accounts)', '', true, true, false, false, false, '']);
}
}
rulesSheet.getRange(5, 1, totalRuleSlots, 11).setValues(paddedRuleRows);
rulesSheet.getRange(5, 1, totalRuleSlots, 1).insertCheckboxes();
rulesSheet.getRange(5, 6, totalRuleSlots, 5).insertCheckboxes();
try { rulesSheet.getRange(5, 11, totalRuleSlots, 1).clearDataValidations(); } catch (colKDvErr) {}
const modeRule = SpreadsheetApp.newDataValidation().requireValueInList(['DRAFT', 'AUTO-SEND'], true).build();
const acctScopeRule = SpreadsheetApp.newDataValidation().requireValueInList(CONFIG.ACCOUNT_FILTER_OPTIONS, true).build();
rulesSheet.getRange(5, 3, totalRuleSlots, 1).setDataValidation(modeRule);
rulesSheet.getRange(5, 4, totalRuleSlots, 1).setDataValidation(acctScopeRule);
const rulesDataRange = rulesSheet.getRange(5, 1, totalRuleSlots, 11);
rulesDataRange
.setFontFamily('Arial')
.setFontSize(10)
.setVerticalAlignment('middle')
.setBorder(true, true, true, true, true, true, '#e2e8f0', SpreadsheetApp.BorderStyle.SOLID);
rulesSheet.getRange(5, 1, totalRuleSlots, 1).setHorizontalAlignment('center');
rulesSheet.getRange(5, 2, totalRuleSlots, 1).setFontWeight('bold').setFontColor('#0f172a');
rulesSheet.getRange(5, 3, totalRuleSlots, 2).setHorizontalAlignment('center').setFontWeight('bold');
rulesSheet.getRange(5, 5, totalRuleSlots, 6).setHorizontalAlignment('center');
rulesSheet.getRange(5, 11, totalRuleSlots, 1).setWrap(true).setFontColor('#334155');
for (let r = 0; r < totalRuleSlots; r++) {
rulesSheet.getRange(5 + r, 1, 1, 11).setBackground(r % 2 === 0 ? '#ffffff' : '#f8fafc');
rulesSheet.setRowHeight(5 + r, r < seedRows.length ? 54 : 30);
}
const colARules = rulesSheet.getRange(5, 1, totalRuleSlots, 1);
const colCRules = rulesSheet.getRange(5, 3, totalRuleSlots, 1);
const colDRules = rulesSheet.getRange(5, 4, totalRuleSlots, 1);
const colGRules = rulesSheet.getRange(5, 7, totalRuleSlots, 1);
const colHRules = rulesSheet.getRange(5, 8, totalRuleSlots, 1);
const colIRules = rulesSheet.getRange(5, 9, totalRuleSlots, 1);
const colJRules = rulesSheet.getRange(5, 10, totalRuleSlots, 1);
const colKRules = rulesSheet.getRange(5, 11, totalRuleSlots, 1);
rulesSheet.setConditionalFormatRules([
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($A5=TRUE,$B5<>"")')
.setBackground('#dcfce7').setFontColor('#166534').setBold(true)
.setRanges([colARules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND(OR($C5="AUTO-SEND",$J5=TRUE),$B5<>"",$H5=FALSE,$I5=FALSE)')
.setBackground('#dcfce7').setFontColor('#15803d').setBold(true)
.setRanges([colCRules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($C5="DRAFT",$J5=FALSE,$B5<>"",$H5=FALSE,$I5=FALSE)')
.setBackground('#fef3c7').setFontColor('#b45309').setBold(true)
.setRanges([colCRules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($D5<>"",$D5<>"Auto (All Accounts)",$B5<>"")')
.setBackground('#e0e7ff').setFontColor('#3730a3').setBold(true)
.setRanges([colDRules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($G5=TRUE,$B5<>"")')
.setBackground('#e0f2fe').setFontColor('#0369a1').setBold(true)
.setRanges([colGRules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($H5=TRUE,$B5<>"")')
.setBackground('#dbeafe').setFontColor('#1e40af').setBold(true)
.setRanges([colHRules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($I5=TRUE,$B5<>"")')
.setBackground('#fee2e2').setFontColor('#b91c1c').setBold(true)
.setRanges([colIRules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($J5=TRUE,$B5<>"")')
.setBackground('#dcfce7').setFontColor('#15803d').setBold(true)
.setRanges([colJRules]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=REGEXMATCH(TO_TEXT($K5),"^🆕")')
.setBackground('#fef9c3').setFontColor('#854d0e')
.setRanges([colKRules]).build()
]);
// Add crisp right-edge divider on Column B to accentuate the hard vertical freeze pane between Col B & Col C
rulesSheet.getRange(4, 2, totalRuleSlots + 1, 1)
.setBorder(null, null, null, true, null, null, '#94a3b8', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
rulesSheet.setFrozenRows(4);
rulesSheet.setFrozenColumns(2);     // Hard freeze pane between Col B (Sender Email Address) & Col C (Reply Mode)!
rulesSheet.setColumnWidth(1, 78);   // Col A: Active?
rulesSheet.setColumnWidth(2, 248);  // Col B: Sender Email or Domain
rulesSheet.setColumnWidth(3, 115);  // Col C: Reply Mode
rulesSheet.setColumnWidth(4, 178);  // Col D: Account Scope
rulesSheet.setColumnWidth(5, 135);  // Col E: Optional Gmail Label
rulesSheet.setColumnWidth(6, 128);  // Col F: Use DispatchTrack?
rulesSheet.setColumnWidth(7, 130);  // Col G: Use RingCentral?
rulesSheet.setColumnWidth(8, 132);  // Col H: Always Mark as Read
rulesSheet.setColumnWidth(9, 120);  // Col I: Always Delete
rulesSheet.setColumnWidth(10, 155); // Col J: Send a Complete AI Response
rulesSheet.setColumnWidth(11, 470); // Col K: AI Reply Instructions
// ==========================================================================
// TAB 2: `Reply_Log` (Executive Emerald Audit Console — 12 Columns w/ Email Category!)
// ==========================================================================
let logSheet = ss.getSheetByName(CONFIG.LOG_TAB);
if (!logSheet) {
logSheet = ss.insertSheet(CONFIG.LOG_TAB);
}
try { logSheet.setTabColor('#059669'); } catch (e) {}
for (const rawPro of (proList || [])) {
const proNo = String(rawPro || '').trim();
if (!proNo) continue;
const proKey = proNo.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const dtMatch = (dtMatchesByPro && (dtMatchesByPro[proNo.toUpperCase()] || dtMatchesByPro[proKey])) || null;
const regionHint = regionHints[proNo.toUpperCase()] || regionHints[proKey] || '';
// --- STAGE 1: CHECK IF ALREADY BILLED ON A RECENT WEEKLY INVOICE ---
const existingRows = (billedIndex.byPro && billedIndex.byPro[proKey]) ? billedIndex.byPro[proKey] : [];
if (existingRows.length > 0) {
const primary = existingRows[0];
const invLabel = `${primary.region === 'NORTH' ? 'Pilot North' : 'Pilot'} Invoice #${primary.invoiceNum}`;
let draftLine = '';
let auditNote = '';
if (existingRows.length === 1) {
draftLine = `PRO #${proNo}: ${fmtUsd_(primary.baseCharge)} plus fuel ${fmtUsd_(primary.fuelCharge)} — Total ${fmtUsd_(primary.totalCharge)} (already on ${invLabel})`;
auditNote = `${proNo}: ALREADY BILLED on ${invLabel} (Row ${primary.rowNumber}) | ${primary.region === 'NORTH' ? ('Zone ' + primary.zone) : (primary.miles + ' mi')} | Wt ${primary.weightLbs || '—'} lbs | ${primary.serviceLevel} | Base ${fmtUsd_(primary.baseCharge)} + Fuel ${fmtUsd_(primary.fuelCharge)} = ${fmtUsd_(primary.totalCharge)}`;
} else {
const combinedTot = existingRows.reduce((s, r) => s + r.totalCharge, 0);
const partsStr = existingRows.map(r => `${r.deliveryDate || 'Row ' + r.rowNumber}: ${fmtUsd_(r.baseCharge)} + fuel ${fmtUsd_(r.fuelCharge)} = ${fmtUsd_(r.totalCharge)}`).join('; ');
draftLine = `PRO #${proNo}: ${partsStr} — Combined Total ${fmtUsd_(combinedTot)} (on ${invLabel})`;
auditNote = `${proNo}: ALREADY BILLED (${existingRows.length} lines on ${invLabel}): ${partsStr}`;
}
items.push({
proNo: proNo,
state: 'ALREADY_BILLED',
hasPlaceholder: false,
invoiceLabel: invLabel,
regionLabel: primary.region === 'NORTH' ? `North Zone ${primary.zone}` : 'GRR / Lower MI',
consignee: primary.consignee,
weightDisplay: primary.weightLbs ? `${primary.weightLbs} lbs (from ${invLabel})` : '—',
locationDisplay: [primary.city, primary.zip].filter(Boolean).join(' '),
zoneOrMilesDisplay: primary.region === 'NORTH' ? `North Zone ${primary.zone}` : `${primary.miles} mi`,
serviceDisplay: primary.serviceLevel,
dateDisplay: primary.deliveryDate || 'On Invoice',
sourceDisplay: `${invLabel} (Row ${primary.rowNumber})`,
extraNotes: '',
draftLine: draftLine,
auditNote: auditNote,
shortSummary: `${proNo}: ${fmtUsd_(primary.totalCharge)} (Inv #${primary.invoiceNum})`
});
continue;
}
// --- STAGE 2: AUTHORITATIVE GMAIL POD / HAWB EXTRACTION (NEVER DT WEIGHT!) ---
const podFacts = extractAuthoritativePodBillingData_(geminiKey, proNo, dtMatch, options.excludeThreadId || '');
// GUARDRAIL A: "NOT OUR ORDER" (Not in DispatchTrack AND Not in Gmail/Drive PODs — e.g. completed by Morse)
if (!podFacts.foundAnywhere) {
const notFoundLine = `PRO #${proNo}: [NOT FOUND IN OUR SYSTEM / PODs — VERIFY IF HANDLED BY ANOTHER AGENT]`;
items.push({
proNo: proNo,
state: 'NOT_FOUND',
hasPlaceholder: true,
invoiceLabel: '',
regionLabel: 'Unknown',
consignee: '',
weightDisplay: 'Not found in Gmail PODs',
locationDisplay: 'Not found in DT or Gmail',
zoneOrMilesDisplay: '—',
serviceDisplay: '—',
dateDisplay: '—',
sourceDisplay: '0 matches in DT & Gmail PODs',
extraNotes: podFacts.accessorialNotes || '',
draftLine: notFoundLine,
auditNote: `${proNo}: NOT FOUND in DispatchTrack or Gmail/Drive PODs (verify if completed by Morse or another agent)`,
shortSummary: `${proNo}: Not Our Order?`
});
continue;
}
// Check if cancelled / $0 confirmation
const dtIsCancelled = dtMatch && /cancel/i.test(String(dtMatch.status || ''));
if (zeroCheckSet.has(proNo.toUpperCase()) || zeroCheckSet.has(proKey) || (podFacts.cancelledInGmail && dtIsCancelled)) {
const zeroLine = `PRO #${proNo}: [CONFIRM $0 / NO CHARGE — Order shows cancelled${podFacts.consignee ? ' (' + podFacts.consignee + ')' : ''}]`;
items.push({
proNo: proNo,
state: 'CANCELLED_CHECK',
hasPlaceholder: true,
invoiceLabel: '',
regionLabel: 'Cancelled Check',
consignee: podFacts.consignee,
weightDisplay: podFacts.weightLbs ? `${podFacts.weightLbs} lbs (${podFacts.weightSource})` : 'N/A',
locationDisplay: [podFacts.city, podFacts.zip].filter(Boolean).join(' ') || '—',
zoneOrMilesDisplay: '—',
serviceDisplay: podFacts.serviceLevel,
dateDisplay: podFacts.deliveryDate || '—',
sourceDisplay: 'Cancellation / $0 Check',
extraNotes: podFacts.accessorialNotes || '',
draftLine: zeroLine,
auditNote: `${proNo}: Flagged for $0 / No-Charge confirmation (DT status: ${dtMatch ? dtMatch.status : 'N/A'})`,
shortSummary: `${proNo}: Confirm $0`
});
continue;
}
// GUARDRAIL B: Missing 5-Digit Michigan ZIP (Do NOT guess a ZIP from a multi-ZIP city name!)
const zip5 = validateMichiganZip5_(podFacts.zip);
if (!zip5) {
const noZipLine = `PRO #${proNo}: [CONFIRM ZIP / ZONE${podFacts.city ? ' (' + podFacts.city + ')' : ''} — ENTER CHARGE: $___]`;
items.push({
proNo: proNo,
state: 'MISSING_ZIP',
hasPlaceholder: true,
invoiceLabel: '',
regionLabel: 'Missing ZIP',
consignee: podFacts.consignee,
weightDisplay: podFacts.weightLbs ? `${podFacts.weightLbs} lbs (${podFacts.weightSource})` : 'Missing in Gmail PODs',
locationDisplay: [podFacts.address, podFacts.city].filter(Boolean).join(', ') || 'ZIP Missing',
zoneOrMilesDisplay: '[CONFIRM ZIP / ZONE]',
serviceDisplay: `${podFacts.serviceLevel} (${podFacts.serviceSource})`,
dateDisplay: podFacts.deliveryDate || '—',
sourceDisplay: 'Awaiting 5-Digit MI ZIP',
extraNotes: [podFacts.priorMarkQuote ? `Prior Gmail Quote: "${podFacts.priorMarkQuote}"` : '', podFacts.accessorialNotes].filter(Boolean).join(' | '),
draftLine: noZipLine,
auditNote: `${proNo}: Missing valid 5-digit Michigan ZIP (City: ${podFacts.city || 'Unknown'} | Wt: ${podFacts.weightLbs || 'Missing'} lbs | Svc: ${podFacts.serviceLevel})`,
shortSummary: `${proNo}: Confirm ZIP`
});
continue;
}
// --- STAGE 3: DETERMINE NORTH ZONE vs LOWER MICHIGAN / GRR TARIFF ---
const matchedNorthZone = (tariffs.northZoneByZip && tariffs.northZoneByZip[zip5]) ? tariffs.northZoneByZip[zip5] : '';
const useNorthTariff = Boolean(matchedNorthZone && regionHint !== 'GRR');
// If Laura explicitly requested TVC / North, but the ZIP is NOT in `Pilot North Tariff` Zones A/B/C:
if (regionHint === 'TVC' && !matchedNorthZone) {
const zoneWarnLine = `PRO #${proNo}: [CONFIRM ZIP / NORTH ZONE FOR ${podFacts.city ? podFacts.city + ' ' : ''}${zip5} — ZIP NOT IN PILOT NORTH TARIFF ZONES A/B/C -> ENTER CHARGE: $___]`;
items.push({
proNo: proNo,
state: 'ZONE_MISMATCH',
hasPlaceholder: true,
invoiceLabel: '',
regionLabel: 'TVC Requested / Unmapped ZIP',
consignee: podFacts.consignee,
weightDisplay: podFacts.weightLbs ? `${podFacts.weightLbs} lbs (${podFacts.weightSource})` : 'Not printed on Gmail POD',
locationDisplay: [podFacts.address, podFacts.city, zip5].filter(Boolean).join(', '),
zoneOrMilesDisplay: `ZIP ${zip5} not in North Zones A/B/C`,
serviceDisplay: `${podFacts.serviceLevel} (${podFacts.serviceSource})`,
dateDisplay: podFacts.deliveryDate || 'Latest FSC',
sourceDisplay: `Pilot North Invoice #${tariffs.northInvoiceNum || 'Latest'}`,
extraNotes: [podFacts.priorMarkQuote ? `Prior Gmail Quote: "${podFacts.priorMarkQuote}"` : '', podFacts.accessorialNotes].filter(Boolean).join(' | '),
draftLine: zoneWarnLine,
auditNote: `${proNo}: TVC requested, but ZIP ${zip5} (${podFacts.city || ''}) is not listed in Pilot North Tariff Zones A/B/C`,
shortSummary: `${proNo}: Confirm North Zone`
});
continue;
}
if (useNorthTariff) {
// === NORTHERN MICHIGAN / TVC ZIP-ZONE CALCULATION ===
const zoneRates = (tariffs.northRates && tariffs.northRates[matchedNorthZone]) ? tariffs.northRates[matchedNorthZone] : {};
const baseRate = Number(zoneRates[podFacts.serviceLevel]);
const fscEval = evaluatePilotFscRateFromCache_(tariffs.northFsc || tariffs.lowerFsc, podFacts.deliveryDate);
if (!tariffs.northAvailable || isNaN(baseRate) || baseRate <= 0) {
const errLine = `PRO #${proNo}: [COULD NOT READ NORTH ZONE ${matchedNorthZone} RATE FOR ${podFacts.serviceLevel} — ENTER CHARGE: $___]`;
items.push({
proNo: proNo,
state: 'TARIFF_ERR',
hasPlaceholder: true,
invoiceLabel: '',
regionLabel: `North Zone ${matchedNorthZone}`,
consignee: podFacts.consignee,
weightDisplay: podFacts.weightLbs ? `${podFacts.weightLbs} lbs (${podFacts.weightSource})` : 'Not printed (Flat Zone Rate)',
locationDisplay: [podFacts.city, zip5].filter(Boolean).join(' '),
zoneOrMilesDisplay: `North Zone ${matchedNorthZone}`,
serviceDisplay: `${podFacts.serviceLevel} (${podFacts.serviceSource})`,
dateDisplay: podFacts.deliveryDate || fscEval.releaseDate,
sourceDisplay: 'Check Pilot North Invoices folder',
extraNotes: podFacts.accessorialNotes || '',
draftLine: errLine,
auditNote: `${proNo}: North Zone ${matchedNorthZone} rate unavailable`,
shortSummary: `${proNo}: North Tariff Check`
});
continue;
}
const fuelCharge = Math.round(baseRate * fscEval.rate * 100) / 100;
const totalCharge = Math.round((baseRate + fuelCharge) * 100) / 100;
const fscPctStr = (fscEval.rate * 100).toFixed(2).replace(/\.?0+$/, '') + '%';
const extraFlags = [];
if (podFacts.priorMarkQuote) {
extraFlags.push(`[NOTE: Prior Gmail quote found: "${podFacts.priorMarkQuote}" — verify quoted rate vs Zone ${matchedNorthZone} tariff]`);
}
const draftLine = `PRO #${proNo}: ${fmtUsd_(baseRate)} plus fuel ${fmtUsd_(fuelCharge)} — Total ${fmtUsd_(totalCharge)}` +
(extraFlags.length ? ` ${extraFlags.join(' ')}` : '');
const auditNote = `${proNo}: North Zone ${matchedNorthZone} (ZIP ${zip5}${podFacts.city ? ' ' + podFacts.city : ''}) | POD Wt: ${podFacts.weightLbs ? podFacts.weightLbs + ' lbs (' + podFacts.weightSource + ')' : 'N/A (Flat Zone)'} | ${podFacts.serviceLevel} [${podFacts.serviceSource}] | Base ${fmtUsd_(baseRate)} + FSC ${fscPctStr} (${fmtUsd_(fuelCharge)}) = ${fmtUsd_(totalCharge)} (Rates from Pilot North Inv #${tariffs.northInvoiceNum || 'Latest'})`;
items.push({
proNo: proNo,
state: 'CALCULATED_NORTH',
hasPlaceholder: extraFlags.length > 0,
invoiceLabel: '',
regionLabel: `North Zone ${matchedNorthZone}`,
consignee: podFacts.consignee,
weightDisplay: podFacts.weightLbs ? `${podFacts.weightLbs} lbs (${podFacts.weightSource})` : 'Not printed (Flat Zone Rate)',
locationDisplay: [podFacts.address, podFacts.city, zip5].filter(Boolean).join(', '),
zoneOrMilesDisplay: `North Zone ${matchedNorthZone}`,
serviceDisplay: `${podFacts.serviceLevel} (${podFacts.serviceSource})`,
dateDisplay: `${podFacts.deliveryDate || 'Latest'} (EIA ${fscEval.releaseDate}: $${Number(fscEval.dieselPrice || 0).toFixed(3)} -> ${fscPctStr})`,
sourceDisplay: `Pilot North Invoice #${tariffs.northInvoiceNum || 'Latest'}`,
extraNotes: [podFacts.priorMarkQuote ? `Prior Quote: "${podFacts.priorMarkQuote}"` : '', podFacts.accessorialNotes].filter(Boolean).join(' | '),
draftLine: draftLine,
auditNote: auditNote,
shortSummary: `${proNo}: ${fmtUsd_(totalCharge)} (Zone ${matchedNorthZone})`
});
continue;
}
// === REGULAR LOWER MICHIGAN / GRR WEIGHT x MILEAGE CALCULATION ===
const miles = getCachedLowerMiDrivingMiles_(podFacts.address, podFacts.city, zip5);
const fscEvalLower = evaluatePilotFscRateFromCache_(tariffs.lowerFsc || tariffs.northFsc, podFacts.deliveryDate);
const fscPctLowerStr = (fscEvalLower.rate * 100).toFixed(2).replace(/\.?0+$/, '') + '%';
// GUARDRAIL C: STRICT MISSING GMAIL POD WEIGHT GUARDRAIL (NEVER USE DISPATCHTRACK WEIGHT!)
if (!podFacts.weightLbs || podFacts.weightLbs <= 0) {
const missingWtLine = `PRO #${proNo}: [MISSING POD WEIGHT IN GMAIL — VERIFY POD WEIGHT: ___ lbs -> ENTER CHARGE: $___ (${podFacts.city || ''} ${zip5}, ${miles} mi, ${podFacts.serviceLevel}, FSC ${fscPctLowerStr})]`;
items.push({
proNo: proNo,
state: 'MISSING_WEIGHT',
hasPlaceholder: true,
invoiceLabel: '',
regionLabel: 'GRR / Lower MI',
consignee: podFacts.consignee,
weightDisplay: '⚠️ MISSING IN GMAIL PODs (DT weight strictly ignored)',
locationDisplay: [podFacts.address, podFacts.city, zip5].filter(Boolean).join(', '),
zoneOrMilesDisplay: `${miles} driving mi (from 3761 Eastern SE)`,
serviceDisplay: `${podFacts.serviceLevel} (${podFacts.serviceSource})`,
dateDisplay: `${podFacts.deliveryDate || 'Latest'} (FSC ${fscPctLowerStr})`,
sourceDisplay: `Pilot Invoice #${tariffs.lowerInvoiceNum || 'Latest'}`,
extraNotes: [podFacts.priorMarkQuote ? `Prior Quote: "${podFacts.priorMarkQuote}"` : '', podFacts.accessorialNotes].filter(Boolean).join(' | '),
draftLine: missingWtLine,
auditNote: `${proNo}: MISSING POD WEIGHT IN GMAIL (DT weight never used) | ZIP ${zip5} (${miles} mi) | ${podFacts.serviceLevel} | FSC ${fscPctLowerStr}`,
shortSummary: `${proNo}: Missing POD Wt`
});
continue;
}
const baseLower = calculateLowerMiBaseChargeFromGrid_(tariffs.lowerTariffGrid, podFacts.weightLbs, miles, podFacts.serviceLevel);
if (!tariffs.lowerAvailable || isNaN(baseLower) || baseLower <= 0) {
const errLowerLine = `PRO #${proNo}: [COULD NOT READ PILOT TARIFF RATE (${podFacts.weightLbs} lbs, ${miles} mi, ${podFacts.serviceLevel}) — ENTER CHARGE: $___]`;
items.push({
proNo: proNo,
state: 'TARIFF_ERR',
hasPlaceholder: true,
invoiceLabel: '',
regionLabel: 'GRR / Lower MI',
consignee: podFacts.consignee,
weightDisplay: `${podFacts.weightLbs} lbs (${podFacts.weightSource})`,
locationDisplay: [podFacts.address, podFacts.city, zip5].filter(Boolean).join(', '),
zoneOrMilesDisplay: `${miles} mi`,
serviceDisplay: `${podFacts.serviceLevel} (${podFacts.serviceSource})`,
dateDisplay: podFacts.deliveryDate || 'Latest',
sourceDisplay: 'Check Pilot Invoices folder',
extraNotes: podFacts.accessorialNotes || '',
draftLine: errLowerLine,
auditNote: `${proNo}: Pilot Tariff lookup unavailable`,
shortSummary: `${proNo}: Tariff Check`
});
continue;
}
const fuelLower = Math.round(baseLower * fscEvalLower.rate * 100) / 100;
const totalLower = Math.round((baseLower + fuelLower) * 100) / 100;
const lowerFlags = [];
if (miles > (CONFIG.LOWER_MI_MAX_MILES || 107)) {
lowerFlags.push(`[HIGH MILEAGE > ${CONFIG.LOWER_MI_MAX_MILES || 107} MI (${miles} mi) — VERIFY BEYOND / NORTH RATE]`);
}
if (podFacts.priorMarkQuote) {
lowerFlags.push(`[NOTE: Prior Gmail quote found: "${podFacts.priorMarkQuote}" — verify quoted rate vs tariff]`);
}
const draftLowerLine = `PRO #${proNo}: ${fmtUsd_(baseLower)} plus fuel ${fmtUsd_(fuelLower)} — Total ${fmtUsd_(totalLower)}` +
(lowerFlags.length ? ` ${lowerFlags.join(' ')}` : '');
const auditLowerNote = `${proNo}: POD Wt ${podFacts.weightLbs} lbs (${podFacts.weightSource}) | ZIP ${zip5}${podFacts.city ? ' ' + podFacts.city : ''} (${miles} mi) | ${podFacts.serviceLevel} [${podFacts.serviceSource}] | Base ${fmtUsd_(baseLower)} + FSC ${fscPctLowerStr} (${fmtUsd_(fuelLower)}) = ${fmtUsd_(totalLower)} (Rates from Pilot Inv #${tariffs.lowerInvoiceNum || 'Latest'})`;
items.push({
proNo: proNo,
state: 'CALCULATED_LOWER',
hasPlaceholder: lowerFlags.length > 0,
invoiceLabel: '',
regionLabel: 'GRR / Lower MI',
consignee: podFacts.consignee,
weightDisplay: `${podFacts.weightLbs} lbs (${podFacts.weightSource})`,
locationDisplay: [podFacts.address, podFacts.city, zip5].filter(Boolean).join(', '),
zoneOrMilesDisplay: `${miles} driving mi (from 3761 Eastern SE)`,
serviceDisplay: `${podFacts.serviceLevel} (${podFacts.serviceSource})`,
dateDisplay: `${podFacts.deliveryDate || 'Latest'} (EIA ${fscEvalLower.releaseDate}: $${Number(fscEvalLower.dieselPrice || 0).toFixed(3)} -> ${fscPctLowerStr})`,
sourceDisplay: `Pilot Invoice #${tariffs.lowerInvoiceNum || 'Latest'}`,
extraNotes: [podFacts.priorMarkQuote ? `Prior Quote: "${podFacts.priorMarkQuote}"` : '', podFacts.accessorialNotes].filter(Boolean).join(' | '),
draftLine: draftLowerLine,
auditNote: auditLowerNote,
shortSummary: `${proNo}: ${fmtUsd_(totalLower)} (${miles} mi)`
});
}
return {
tariffSources: tariffSourcesLabel,
items: items
};
}
// ============================================================================
// RINGCENTRAL CUSTOMER SMS & DAILY MANIFEST CROSS-REFERENCE MODULE (v13)
// ============================================================================
var RC_MESSAGE_STORE_MEMO_ = null;
var RECENT_MANIFEST_ORDER_MEMO_ = null;
function getRingCentralCred_(key, optional) {
const props = PropertiesService.getScriptProperties();
const val = String(props.getProperty(key) || CREDS[key] || '').trim();
if (!val && !optional) {
throw new Error(`Missing RingCentral credential: ${key}`);
}
return val;
}
function normalizeUsPhoneE164_(raw) {
const s = String(raw || '').trim();
if (!s) return '';
// Strip extensions like "x123" or "ext. 45" before normalizing digits
const noExt = s.replace(/\s*(?:ext\.?|extension|x)\s*\d{1,6}\s*$/i, '');
const digits = noExt.replace(/\D/g, '');
let e164 = '';
if (digits.length === 10) e164 = `+1${digits}`;
else if (digits.length === 11 && digits.startsWith('1')) e164 = `+${digits}`;
else return '';
// Exclude known Zzzzz's office / carrier station phone numbers
const tenDigits = e164.slice(2);
const knownSet = new Set((CONFIG.KNOWN_OFFICE_PHONES || []).map(p => String(p).replace(/\D/g, '').slice(-10)));
if (knownSet.has(tenDigits)) return '';
if (/^0{6,}|^1{6,}|^55501/.test(tenDigits)) return '';
return e164;
}
function formatDisplayPhone_(e164) {
const d = String(e164 || '').replace(/\D/g, '').slice(-10);
if (d.length !== 10) return String(e164 || '');
return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}
function extractCleanCustomerPhonesFromCandidates_(rawList) {
const out = [];
const seen = new Set();
for (const item of (rawList || [])) {
const str = String(item || '').trim();
if (!str) continue;
// Split multi-phone fields separated by `/`, `;`, `,`, or `or`
const chunks = str.split(/[\/;,]|\bor\b/i);
for (const ch of chunks) {
const matches = ch.match(/(?:\+?1[\s.-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/g) || [ch];
for (const cand of matches) {
const norm = normalizeUsPhoneE164_(cand);
if (norm && !seen.has(norm)) {
seen.add(norm);
out.push(norm);
}
}
}
}
return out;
}
/**
* Determines whether a DispatchTrack XML order record is NOT yet scheduled on a delivery route.
*  - True when `m` is null/missing, OR `m.date` is blank, OR `m.status` is unscheduled/new/pending/on-hold
*    (and not Finished / Out for Delivery / Scheduled with a valid date).
*/
function isOrderUnscheduledInDispatchTrack_(dtOrder) {
if (!dtOrder) return true;
const st = String(dtOrder.status || '').trim().toLowerCase();
const dt = String(dtOrder.date || '').trim();
// Terminal / active on-road statuses already have authoritative DispatchTrack status
if (/\b(?:finish|deliver|complete|out\s+for\s+delivery|out\s+for\s+pickup|in\s+transit|en\s+route|cancel)\b/.test(st)) {
return false;
}
// Explicitly unscheduled statuses in DispatchTrack
if (/\b(?:unscheduled|not\s+scheduled|pending|new|open|on\s*hold|received|at\s+dock|staged|need[s]?\s+to\s+reschedule)\b/.test(st)) {
return true;
}
// If status says "Scheduled" (note: XML parser defaults blank <status> to 'Scheduled'!), require an actual non-empty schedule date!
if (!dt || /^(?:n\/?a|none|null|tbd|not\s+scheduled)/i.test(dt)) {
return true;
}
return false;
}
/**
* Obtains a cached 50-minute RingCentral OAuth access token using the JWT flow
* (isolated cache key so it works seamlessly alongside Manifest Delivery Confirmations).
*/
function getEmailResponderRingCentralToken_(forceRefresh) {
const cache = CacheService.getScriptCache();
const cacheKey = 'EMAIL_RC_OAUTH_TOKEN_V13';
if (!forceRefresh) {
try {
const cached = cache.get(cacheKey);
if (cached) return cached;
} catch (e) {}
}
const serverUrl = getRingCentralCred_('RC_SERVER_URL', true) || 'https://platform.ringcentral.com';
const clientId = getRingCentralCred_('RC_CLIENT_ID', false);
const clientSecret = getRingCentralCred_('RC_CLIENT_SECRET', false);
const jwt = getRingCentralCred_('RC_JWT_TOKEN', false);
const basicAuth = Utilities.base64Encode(`${clientId}:${clientSecret}`);
const res = UrlFetchApp.fetch(`${serverUrl}/restapi/oauth/token`, {
method: 'post',
headers: { Authorization: `Basic ${basicAuth}` },
payload: {
grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
assertion: jwt
},
muteHttpExceptions: true
});
const code = res.getResponseCode();
const body = res.getContentText() || '';
let json = {};
try { json = JSON.parse(body); } catch (e) {}
if (code !== 200 || !json.access_token) {
throw new Error(`RingCentral OAuth HTTP ${code}: ${body.slice(0, 180)}`);
}
const ttl = Math.max(300, Math.min(3000, Number(json.expires_in || 3600) - 300));
try { cache.put(cacheKey, json.access_token, ttl); } catch (e) {}
return json.access_token;
}
/**
* Fetches RingCentral SMS `message-store` once per execution run (up to 1,000 messages over the
* last `CONFIG.RC_LOOKBACK_DAYS` = 14 days) and indexes chronological threads by E.164 customer phone!
*/
function getRingCentralSmsThreadsIndex_() {
if (RC_MESSAGE_STORE_MEMO_) return RC_MESSAGE_STORE_MEMO_;
const serverUrl = getRingCentralCred_('RC_SERVER_URL', true) || 'https://platform.ringcentral.com';
const lookbackDays = Math.max(3, Number(CONFIG.RC_LOOKBACK_DAYS || 14));
const dateFrom = new Date(Date.now() - lookbackDays * 86400 * 1000).toISOString();
const url = `${serverUrl}/restapi/v1.0/account/~/extension/~/message-store?messageType=SMS&dateFrom=${encodeURIComponent(dateFrom)}&perPage=1000`;
let token = getEmailResponderRingCentralToken_(false);
let res = UrlFetchApp.fetch(url, {
method: 'get',
headers: { Authorization: `Bearer ${token}` },
muteHttpExceptions: true
});
if (res.getResponseCode() === 401) {
token = getEmailResponderRingCentralToken_(true);
res = UrlFetchApp.fetch(url, {
method: 'get',
headers: { Authorization: `Bearer ${token}` },
muteHttpExceptions: true
});
}
if (res.getResponseCode() !== 200) {
throw new Error(`RingCentral message-store HTTP ${res.getResponseCode()}: ${(res.getContentText() || '').slice(0, 160)}`);
}
const records = (JSON.parse(res.getContentText() || '{}').records) || [];
const sortedAsc = records.slice().sort((a, b) => {
const ta = new Date(a.creationTime || 0).getTime();
const tb = new Date(b.creationTime || 0).getTime();
return ta - tb;
});
const byPhone = {};
for (const rec of sortedAsc) {
const dir = String(rec.direction || '').trim();
const rawText = String(rec.subject || '').replace(/\s+/g, ' ').trim();
if (!rawText) continue;
const ts = rec.creationTime ? new Date(rec.creationTime).getTime() : 0;
const stampStr = ts > 0
? Utilities.formatDate(new Date(ts), CONFIG.TIMEZONE, 'MM-dd-yyyy h:mm a')
: '';
if (dir === 'Inbound') {
const p = normalizeUsPhoneE164_(rec.from && rec.from.phoneNumber ? rec.from.phoneNumber : '');
if (!p) continue;
if (!byPhone[p]) byPhone[p] = [];
byPhone[p].push({ role: 'Customer', text: rawText, time: stampStr, ts: ts });
} else if (dir === 'Outbound') {
const toList = Array.isArray(rec.to) ? rec.to : [];
for (const dest of toList) {
const p = normalizeUsPhoneE164_(dest && dest.phoneNumber ? dest.phoneNumber : '');
if (!p) continue;
if (!byPhone[p]) byPhone[p] = [];
byPhone[p].push({ role: 'Zzzzz Dispatch', text: rawText, time: stampStr, ts: ts });
}
}
}
RC_MESSAGE_STORE_MEMO_ = { byPhone: byPhone, totalRecords: records.length };
return RC_MESSAGE_STORE_MEMO_;
}
/**
* Also checks the 4 newest `Manifest - MM-dd-yyyy` daily spreadsheets in `CONFIG.MANIFEST_FOLDER_ID`
* (`T01–T07`) in case an order was placed on a Daily Manifest sheet and texted via RingCentral
* before being pushed/updated in DispatchTrack!
*/
function lookupRecentDailyManifestRowByOrder_(orderNo) {
if (!CONFIG.MANIFEST_FOLDER_ID) return null;
if (!RECENT_MANIFEST_ORDER_MEMO_) {
const map = {};
try {
const folder = DriveApp.getFolderById(CONFIG.MANIFEST_FOLDER_ID);
const files = folder.getFilesByType(MimeType.GOOGLE_SHEETS);
const candidates = [];
while (files.hasNext()) {
const f = files.next();
if (f.isTrashed()) continue;
const name = f.getName();
if (!/^Manifest\s*-\s*/i.test(name)) continue;
candidates.push({ id: f.getId(), name: name, updated: f.getLastUpdated() ? f.getLastUpdated().getTime() : 0 });
}
candidates.sort((a, b) => b.updated - a.updated);
const truckTabs = ['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07'];
for (const mf of candidates.slice(0, 4)) {
try {
const ss = SpreadsheetApp.openById(mf.id);
for (const tName of truckTabs) {
const sh = ss.getSheetByName(tName);
if (!sh || sh.getLastRow() < 2) continue;
const vals = sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(25, sh.getLastColumn())).getDisplayValues();
for (let r = 0; r < vals.length; r++) {
const row = vals[r];
// MASTER v77–v92 layout: Col B(1)=Confirmed?, Col C(2)=Delivery Status, Col D(3)=Customer,
// Col F(5)=Special Instructions, Col G(6)=SMS Conversation, Col R(17)=Schedule Date,
// Col S(18)=Time Window, Col T(19)=Sale Order, Col U(20)=Phone Number
const saleOrd = String(row[19] || '').trim();
if (!saleOrd) continue;
const ordKey = saleOrd.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
if (!ordKey || map[ordKey]) continue;
map[ordKey] = {
manifestName: mf.name,
truck: tName,
confirmedStatus: String(row[1] || '').trim(),
deliveryStatus: String(row[2] || '').trim(),
customer: String(row[3] || row[23] || '').trim(),
specialInstructions: String(row[5] || '').trim().slice(0, 180),
smsLog: String(row[6] || '').trim().slice(0, 360),
schedDate: String(row[17] || '').trim(),
timeWindow: String(row[18] || '').trim(),
phone: normalizeUsPhoneE164_(row[20] || '')
};
}
}
} catch (se) {}
}
} catch (fe) {
Logger.log('lookupRecentDailyManifestRowByOrder_ folder scan note: ' + fe);
}
RECENT_MANIFEST_ORDER_MEMO_ = map;
}
const key = String(orderNo || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
return key ? (RECENT_MANIFEST_ORDER_MEMO_[key] || null) : null;
}
/**
* Fallback phone extractor when an unscheduled order has no phone in DispatchTrack (or isn't in DT XML yet):
*  1) Checks the incoming carrier email text near that order number (ignoring sender signature office numbers).
*  2) Searches Gmail for `PILOT CARGO ALERT - MAWB`, `Transfer BOL's`, or pickup dispatch emails mentioning `orderNo`
*     and extracts the customer's phone number!
*/
function findFallbackCustomerPhonesFromEmailAndGmail_(orderNo, currentEmailText) {
const phones = [];
const seen = new Set();
const addCands = (arr) => {
for (const p of extractCleanCustomerPhonesFromCandidates_(arr)) {
if (!seen.has(p)) { seen.add(p); phones.push(p); }
}
};
const cleanOrd = String(orderNo || '').trim();
const escapedOrd = cleanOrd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// 1. Check current incoming email body (above signature block) near the order number
const emailTop = extractLatestEmailTurnOnly_(currentEmailText || '');
const ordIdx = emailTop.search(new RegExp(escapedOrd, 'i'));
if (ordIdx !== -1) {
const windowTxt = emailTop.slice(Math.max(0, ordIdx - 180), ordIdx + 360);
addCands([windowTxt]);
}
let atts = [];
try {
atts = msg.getAttachments({ includeInlineImages: false }) || [];
} catch (attReadErr) {
Logger.log(`autoDownloadCarrierPdfAttachmentsToDrive_ getAttachments error (${msgId}): ${attReadErr}`);
continue;
}
const msgDate = msg.getDate() || new Date();
const msgSubject = String(msg.getSubject() || '(No Subject)');
const savedNamesForMsg = [];
let skippedExistingInFolderCount = 0;
// Skip pure `Label.pdf` barcode label file when `BOL.pdf` is attached on the same Hub Group alert email
const hasBolPdfOnMsg = atts.some(a => /^bol\.pdf$/i.test(String(a.getName() || '').trim()));
for (let aIdx = 0; aIdx < atts.length; aIdx++) {
const rawAttName = String(atts[aIdx].getName() || '').trim();
if (hasBolPdfOnMsg && /^label\.pdf$/i.test(rawAttName)) continue;
const pdfInfo = inspectAttachmentAsGenuinePdfBlob_(atts[aIdx]);
if (!pdfInfo || !pdfInfo.blob) continue;
// Deduplicate exact identical PDF byte streams (e.g. REVISED MAWB alerts re-attaching the exact same HAWB PDF)
let pdfSha = '';
try { pdfSha = computeBytesSha256Hex_(pdfInfo.blob.getBytes()).slice(0, 24); } catch (shaE) {}
if (pdfSha && savedShaRegistry[pdfSha]) {
skippedExistingInFolderCount++;
continue;
}
// Enrich generic `BOL.pdf` / `WYOMING.pdf` with any order number from the subject line so filenames are crystal-clear in Archive!
let candidateOrigName = pdfInfo.origName;
if (/^(?:bol|wyoming|manifest|document)\.pdf$/i.test(candidateOrigName)) {
const subjOrders = extractOrderNumbers_(msgSubject);
if (subjOrders.length === 1) {
candidateOrigName = `${subjOrders[0]}_${candidateOrigName}`;
}
}
const namePlan = buildCollisionSafeDrivePdfName_(
targetFolder,
candidateOrigName,
msgDate,
`${msgId}_${aIdx + 1}`,
pdfInfo.bytesLength,
existingFolderFilesMap
);
if (namePlan.alreadyExactSameFileInFolder) {
skippedExistingInFolderCount++;
continue;
}
pdfInfo.blob.setName(namePlan.finalName);
const createdFile = targetFolder.createFile(pdfInfo.blob);
const savedName = createdFile.getName();
if (pdfSha) { savedShaRegistry[pdfSha] = Date.now(); shaDirty = true; }
savedNamesForMsg.push(savedName);
out.savedFileNames.push(savedName);
out.pdfsSaved++;
const lowSaved = savedName.toLowerCase();
if (!existingFolderFilesMap.has(lowSaved)) existingFolderFilesMap.set(lowSaved, []);
existingFolderFilesMap.get(lowSaved).push(pdfInfo.bytesLength);
}
// Mark this Gmail message ID as processed in `AUTO_PDF_SAVED_MSG_IDS_V26` (whether it had PDFs or only an `.xlsx` sheet)
// so we never re-download or re-parse its attachments on future 15-minute cycles!
savedRegistry[msgId] = Date.now();
registryDirty = true;
if (savedNamesForMsg.length > 0) {
out.messagesWithPdfs++;
if (logSheet) {
const detectedOrders = extractOrderNumbers_(`${msgSubject} ${savedNamesForMsg.join(' ')}`).slice(0, 8);
const acctLabel = mapWatchedPdfSenderToAccountLabel_(senderEmail);
try {
logAction_(
logSheet,
'PDF-SAVED',
'📥 Drive PDF Auto-Save',
rawFrom,
msgSubject,
detectedOrders.length > 0 ? detectedOrders.join(', ') : '—',
acctLabel,
`Saved ${savedNamesForMsg.length} PDF(s) to Incoming POD Folder`,
savedNamesForMsg.length,
`PDFDL_${msgId}`,
`Saved to Drive (${folderId}): ${savedNamesForMsg.join(', ')}`,
skippedExistingInFolderCount > 0 ? `Also skipped ${skippedExistingInFolderCount} identical PDF(s) already in folder` : 'Auto-downloaded carrier PDF attachment(s)',
threadId
);
} catch (logErr) {
Logger.log('autoDownloadCarrierPdfAttachmentsToDrive_ logAction_ note: ' + logErr);
}
}
}
}
}
if (registryDirty) {
savePdfMessageIdRegistry_(docProps, savedRegistry);
}
if (shaDirty) {
savePdfShaRegistryV29_(docProps, savedShaRegistry);
}
return out;
}
// ============================================================================
// AUTOMATIC POD PACKET PROCESSOR (`1v_DGfIf...` -> `_POD_Descriptions_Master_Cache.json` + `Processed_POD_Packets_Archive`)
// & RINGCENTRAL VOICEMAIL MARK-AS-READ HELPER (`v29`)
// ============================================================================
function loadSavedPdfShaRegistryV29_(docProps) {
try {
const raw = docProps.getProperty('AUTO_PDF_SAVED_SHA256_V29');
const parsed = raw ? JSON.parse(raw) : {};
return (parsed && typeof parsed === 'object') ? parsed : {};
} catch (e) {
return {};
}
}
function savePdfShaRegistryV29_(docProps, shaObj) {
try {
const cutoffMs = Date.now() - 25 * 86400000;
const entries = Object.entries(shaObj || {})
.filter(([, ts]) => Number(ts || 0) >= cutoffMs)
.sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))
.slice(0, 500);
const clean = {};
entries.forEach(([k, v]) => { clean[k] = v; });
docProps.setProperty('AUTO_PDF_SAVED_SHA256_V29', JSON.stringify(clean));
} catch (e) {}
}
/**
* Marks a RingCentral message or voicemail (`msgId`) as `Read` (`PUT .../message-store/<msgId>`)
* ONLY after an automated action actually answered it!
*/
function markEmailResponderRcMessageRead_(msgId) {
const cleanId = String(msgId || '').trim();
if (!cleanId || !/^\d+$/.test(cleanId)) return false;
try {
const serverUrl = getRingCentralCred_('RC_SERVER_URL', true) || 'https://platform.ringcentral.com';
let token = getEmailResponderRingCentralToken_(false);
const url = `${serverUrl}/restapi/v1.0/account/~/extension/~/message-store/${encodeURIComponent(cleanId)}`;
let res = UrlFetchApp.fetch(url, {
method: 'put',
contentType: 'application/json',
headers: { Authorization: `Bearer ${token}` },
payload: JSON.stringify({ readStatus: 'Read' }),
muteHttpExceptions: true
});
if (res.getResponseCode() === 401) {
token = getEmailResponderRingCentralToken_(true);
res = UrlFetchApp.fetch(url, {
method: 'put',
contentType: 'application/json',
headers: { Authorization: `Bearer ${token}` },
payload: JSON.stringify({ readStatus: 'Read' }),
muteHttpExceptions: true
});
}
return res.getResponseCode() >= 200 && res.getResponseCode() < 300;
} catch (e) {
Logger.log(`markEmailResponderRcMessageRead_ (${cleanId}) note: ${e}`);
return false;
}
}
function normalizePodCacheKeyV29_(raw) {
return String(raw || '').trim().replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}
function getOrCreateWorkflowPodArchiveFolderV29_() {
const parentId = String(CONFIG.WORKFLOW_PROCESSED_POD_PARENT_FOLDER_ID || '1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy').trim();
const parent = DriveApp.getFolderById(parentId);
const subName = CONFIG.POD_UPLOAD_ARCHIVE_FOLDER_NAME || 'Processed_POD_Packets_Archive';
const iter = parent.getFoldersByName(subName);
return iter.hasNext() ? iter.next() : parent.createFolder(subName);
}
function slicePdfChunkBase64V29_(srcDoc, pdfLib, zeroBasedStart, zeroBasedEndExclusive) {
const indices = [];
for (let p = zeroBasedStart; p < zeroBasedEndExclusive; p++) indices.push(p);
const subDoc = resolveSyncPromise_(pdfLib.PDFDocument.create(), 'chunkCreate');
const copied = resolveSyncPromise_(subDoc.copyPages(srcDoc, indices), 'chunkCopy');
for (const cp of copied) subDoc.addPage(cp);
const u8Out = resolveSyncPromise_(subDoc.save(), 'chunkSave');
const signed = new Array(u8Out.length);
for (let i = 0; i < u8Out.length; i++) signed[i] = u8Out[i] > 127 ? u8Out[i] - 256 : u8Out[i];
return Utilities.base64Encode(signed);
}
function buildAutoPodChunkPromptV29_(fileName, pageOffsetOneBased, chunkPageCount) {
return [
You are a high-speed logistics POD / BOL parser for Zzzzz's Moving & Delivery.,
`Document: "${fileName}" (Chunk contains ${chunkPageCount} page(s); Chunk Page 1 corresponds to Original PDF Page ${pageOffsetOneBased}).`,
',
Scan EVERY page in this PDF chunk. Extract every shipment / order / housebill / PRO / return BOL:',
  - "orderNum": primary Sale Order / HAWB / Housebill / PRO / DTSODR / Return # (digits/alphanumeric only).',
  - "altOrderNums": array of any secondary Reference #, BOL #, PO #, Customer Ref, or FA # on that page.',
  - "account": "Pilot / Maersk" | "NSD" | "AIT Worldwide Logistics" | "Estes Final Mile" | "EFW" | "Dickerson Transportation" | "JB Hunt" | "Werner" | "Other".',
  - "customerName": residential/business consignee or pickup customer name (ignore corporate Bill-To blocks).',
  - "description": concise commodity/item list from the middle line-item table (exclude carrier precall/legal boilerplate).',
  - "descriptionAi": short plain-English customer-friendly item name (e.g. "Queen Mattress", "Bedroom Furniture", "TV", "Treadmill").',
  - "isPickup": true if PICKUP / RETURN / RMA / RTN / Hub Group order starting with "R" / AIT order containing "R", else false.',
  - "chunkPages": array of 1-based page number(s) WITHIN THIS CHUNK (1..' + chunkPageCount + ') belonging ONLY to this order.',
',
Return ONLY a valid JSON array:',
[{"orderNum":"...","altOrderNums":[],"account":"...","customerName":"...","description":"...","descriptionAi":"...","isPickup":false,"chunkPages":[1]}]'
].join('\n');
}
function parseAutoPodJsonSafeV29_(rawTxt) {
const cleaned = String(rawTxt || '').replace(/```json/gi, '').replace(/```/g, '').trim();
if (!cleaned) return [];
try {
const p = JSON.parse(cleaned);
if (Array.isArray(p)) return p;
if (p && Array.isArray(p.orders)) return p.orders;
return p && typeof p === 'object' ? [p] : [];
} catch (e) {
const fb = cleaned.indexOf('[');
const lb = cleaned.lastIndexOf('}');
if (fb !== -1 && lb > fb) {
try { return JSON.parse(cleaned.slice(fb, lb + 1) + ']'); } catch (e2) {}
}
return [];
}
}
/**
* Automatically processes PDFs sitting in `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40`:
*  1) Extracts every order's description, pickup flag, AND exact 1-based PDF page number(s) via Gemini Vision.
*  2) Moves each processed PDF into `Processed_POD_Packets_Archive` (inside `1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy`).
*  3) Saves `archiveFileId`, `archiveFileName`, and `archivePages` alongside the description in `_POD_Descriptions_Master_Cache.json`
*     so both future Manifest route pulls AND the `Exceptions` tab find & slice single-order PODs directly from Drive in <1 second!
*/
function autoProcessIncomingPodFolderToArchiveV29_(geminiKey, optionalStartMs) {
const summary = { filesProcessed: 0, ordersIndexed: 0 };
const startMs = optionalStartMs || Date.now();
const inFolderId = String(CONFIG.AUTO_PDF_DOWNLOAD_FOLDER_ID || '1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40').trim();
const parentId = String(CONFIG.WORKFLOW_PROCESSED_POD_PARENT_FOLDER_ID || '1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy').trim();
if (!inFolderId || !parentId || !geminiKey) return summary;
let inFolder = null;
let archiveFolder = null;
let parentFolder = null;
try {
inFolder = DriveApp.getFolderById(inFolderId);
parentFolder = DriveApp.getFolderById(parentId);
archiveFolder = getOrCreateWorkflowPodArchiveFolderV29_();
} catch (fErr) {
Logger.log('autoProcessIncomingPodFolderToArchiveV29_ folder error: ' + fErr);
return summary;
}
const pendingFiles = [];
const fIter = inFolder.getFiles();
while (fIter.hasNext() && pendingFiles.length < 20) {
const f = fIter.next();
if (f.isTrashed()) continue;
const nm = String(f.getName() || '');
const mm = String(f.getMimeType() || '').toLowerCase();
if (mm.includes('pdf') || nm.toLowerCase().endsWith('.pdf')) {
pendingFiles.push(f);
}
}
if (pendingFiles.length === 0) return summary;
// Sort oldest-first so packets process in arrival order (up to 6 PDFs per 15-min cycle to stay well under Apps Script runtime limit)
pendingFiles.sort((a, b) => (a.getLastUpdated()?.getTime() || 0) - (b.getLastUpdated()?.getTime() || 0));
const models = getActiveGeminiFlashModels_(geminiKey);
const pdfLib = getAppsScriptPdfLib_();
const extractedRecords = [];
const tz = CONFIG.TIMEZONE || 'America/Detroit';
const datePrefix = Utilities.formatDate(new Date(), tz, 'MM-dd-yyyy');
for (const file of pendingFiles.slice(0, 6)) {
if ((Date.now() - startMs) > 185000) break;
try {
const origName = String(file.getName() || 'POD_Packet.pdf');
const bytes = file.getBlob().getBytes();
if (!bytes || bytes.length < 100 || bytes.length > 18 * 1024 * 1024) continue;
const chunks = [];
let totalPages = 1;
if (pdfLib && pdfLib.PDFDocument) {
try {
const u8 = new Uint8Array(bytes.length);
for (let i = 0; i < bytes.length; i++) u8[i] = bytes[i] & 0xff;
const srcDoc = resolveSyncPromise_(pdfLib.PDFDocument.load(u8, { ignoreEncryption: true }), 'autoPodLoad');
totalPages = srcDoc.getPageCount();
const PAGES_PER_CHUNK = 8;
if (totalPages > PAGES_PER_CHUNK) {
for (let p = 0; p < totalPages; p += PAGES_PER_CHUNK) {
const endP = Math.min(totalPages, p + PAGES_PER_CHUNK);
chunks.push({
startOneBased: p + 1,
pageCount: endP - p,
base64: slicePdfChunkBase64V29_(srcDoc, pdfLib, p, endP)
});
}
}
} catch (libSliceErr) {
Logger.log('autoProcessIncomingPodFolderToArchiveV29_ slice fallback (' + origName + '): ' + libSliceErr);
}
}
if (chunks.length === 0) {
chunks.push({
startOneBased: 1,
pageCount: Math.max(1, totalPages),
base64: Utilities.base64Encode(bytes)
});
}
// Query all chunks of this PDF in parallel via `UrlFetchApp.fetchAll`
let chunkParsedArrays = null;
for (let mIdx = 0; mIdx < Math.min(2, models.length); mIdx++) {
const url = `https://generativelanguage.googleapis.com/v1beta/models/${models[mIdx]}:generateContent`;
const reqs = chunks.map(ch => ({
url: url,
method: 'post',
contentType: 'application/json',
headers: { 'x-goog-api-key': geminiKey },
payload: JSON.stringify({
contents: [{
parts: [
{ text: buildAutoPodChunkPromptV29_(origName, ch.startOneBased, ch.pageCount) },
{ inline_data: { mime_type: 'application/pdf', data: ch.base64 } }
]
}],
generationConfig: { temperature: 0.1, maxOutputTokens: 8192, responseMimeType: 'application/json' }
}),
muteHttpExceptions: true
}));
const resps = UrlFetchApp.fetchAll(reqs);
if (resps.every(r => r.getResponseCode() === 200)) {
chunkParsedArrays = resps.map(r => {
const env = JSON.parse(r.getContentText() || '{}');
const txt = env?.candidates?.[0]?.content?.parts?.[0]?.text || '';
return parseAutoPodJsonSafeV29_(txt);
});
break;
}
}
// Move the file to `Processed_POD_Packets_Archive` even if 0 orders were readable (unless Gemini HTTP failed outright)
if (!chunkParsedArrays) continue;
if (!origName.startsWith(datePrefix) && !/^\d{4}-\d{2}-\d{2}_/.test(origName)) {
try { file.setName(`${datePrefix}_${origName}`); } catch (rnErr) {}
}
file.moveTo(archiveFolder);
const archivedId = file.getId();
const archivedName = file.getName();
summary.filesProcessed++;
// Merge per-order records across chunks for this PDF
const byKeyThisFile = {};
for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
const ch = chunks[cIdx];
const arr = chunkParsedArrays[cIdx] || [];
for (const item of arr) {
if (!item) continue;
const alts = Array.isArray(item.altOrderNums) ? item.altOrderNums.map(x => String(x || '').trim()).filter(Boolean) : [];
const primaryRaw = String(item.orderNum || alts[0] || '').trim();
const ordKey = normalizePodCacheKeyV29_(primaryRaw);
if (!ordKey || ordKey.length < 4) continue;
const rawChunkPages = Array.isArray(item.chunkPages) ? item.chunkPages : [1];
const absPages = rawChunkPages
.map(n => parseInt(n, 10))
.filter(n => Number.isInteger(n) && n >= 1 && n <= ch.pageCount)
.map(n => (ch.startOneBased - 1) + n);
const desc = String(item.description || '').trim();
const descAi = String(item.descriptionAi || desc || '').trim();
const acct = String(item.account || '').trim();
const isPkp = Boolean(item.isPickup) || /^R1\d{6,8}$/i.test(primaryRaw) || (acct.toLowerCase().includes('ait') && /R/i.test(primaryRaw));
if (!byKeyThisFile[ordKey]) {
byKeyThisFile[ordKey] = {
orderKey: ordKey,
rawOrderNum: primaryRaw,
altKeys: [...new Set(alts.map(normalizePodCacheKeyV29_).filter(k => k && k !== ordKey))].join(','),
account: acct,
customerName: String(item.customerName || '').trim(),
description: desc || descAi || 'Freight Shipment',
descriptionAi: descAi || desc || 'Shipment',
isPickup: isPkp,
archiveFileId: archivedId,
archiveFileName: archivedName,
archivePages: [...new Set(absPages)],
archiveTotalPages: totalPages,
updatedIso: new Date().toISOString()
};
} else {
const prev = byKeyThisFile[ordKey];
if (isPkp) prev.isPickup = true;
absPages.forEach(pg => {
if (!prev.archivePages.includes(pg)) prev.archivePages.push(pg);
});
if (desc && !prev.description.toLowerCase().includes(desc.toLowerCase())) {
prev.description = `${prev.description}, ${desc}`;
}
}
}
}
const fileOrders = Object.values(byKeyThisFile);
extractedRecords.push(...fileOrders);
summary.ordersIndexed += fileOrders.length;
} catch (fileProcErr) {
Logger.log('autoProcessIncomingPodFolderToArchiveV29_ file note: ' + fileProcErr);
}
}
// Merge newly extracted records into `_POD_Descriptions_Master_Cache.json` inside `1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy`!
if (extractedRecords.length > 0) {
try {
const jsonName = CONFIG.POD_MASTER_CACHE_JSON_NAME || '_POD_Descriptions_Master_Cache.json';
const cutoffMs = Date.now() - 45 * 86400000;
const masterMap = {};
const existingIter = parentFolder.getFilesByName(jsonName);
let existingJsonFile = null;
if (existingIter.hasNext()) {
existingJsonFile = existingIter.next();
const parsed = JSON.parse(existingJsonFile.getBlob().getDataAsString('UTF-8') || '[]');
if (Array.isArray(parsed)) {
parsed.forEach(r => {
if (!r || !r.orderKey) return;
const ts = r.updatedIso ? new Date(r.updatedIso).getTime() : Date.now();
if (isNaN(ts) || ts >= cutoffMs) masterMap[r.orderKey] = r;
});
}
}
extractedRecords.forEach(rec => {
masterMap[rec.orderKey] = rec;
});
const outPayload = JSON.stringify(Object.values(masterMap));
if (existingJsonFile) {
existingJsonFile.setContent(outPayload);
} else {
parentFolder.createFile(jsonName, outPayload, MimeType.PLAIN_TEXT);
}
} catch (cacheWriteErr) {
Logger.log('autoProcessIncomingPodFolderToArchiveV29_ master JSON write note: ' + cacheWriteErr);
}
}
return summary;
}
// ============================================================================
// AUTO-DOWNLOAD CSV ATTACHMENTS FROM AMBER TRONGO & BRADLY NEAL (MAERSK)
// Target Folder ID: 1jyOFtyUpVG5Q0TZzaM4xCgWQ3sKADnja
// ============================================================================
const AUTO_CSV_DOWNLOAD_CONFIG = {
FOLDER_ID: '1jyOFtyUpVG5Q0TZzaM4xCgWQ3sKADnja',
SENDERS: [
'amber.trongo@maersk.com',
'bradly.neal@maersk.com'
],
LOOKBACK: '7d',
DOC_PROP_MSG_IDS_KEY: 'AUTO_CSV_SAVED_MSG_IDS_V30',
DOC_PROP_SHA_KEY: 'AUTO_CSV_SAVED_SHA256_V30'
};
function isGenuineCsvAttachment_(att) {
try {
const name = String(att.getName() || '').trim();
const lowerName = name.toLowerCase();
const mimeLow = String(att.getContentType() || '').toLowerCase();
const isCsvName = lowerName.endsWith('.csv');
const isCsvMime = mimeLow.includes('csv') || mimeLow.includes('text/comma-separated-values');
if (!isCsvName && !isCsvMime) return null;
const bytes = att.getBytes();
if (!bytes || bytes.length === 0) return null;
const cleanName = isCsvName ? name : `${name || 'Maersk_Manifest'}.csv`;
const blob = Utilities.newBlob(bytes, 'text/csv', cleanName);
blob.setContentType('text/csv');
return { origName: cleanName, bytesLength: bytes.length, blob: blob };
} catch (e) {
Logger.log('isGenuineCsvAttachment_ note: ' + e);
return null;
}
}
function loadCsvRegistry_(docProps, key) {
try {
const raw = docProps.getProperty(key);
const parsed = raw ? JSON.parse(raw) : {};
return (parsed && typeof parsed === 'object') ? parsed : {};
} catch (e) {
return {};
}
}
function saveCsvRegistry_(docProps, key, obj) {
try {
const cutoffMs = Date.now() - 35 * 86400000;
const entries = Object.entries(obj || {})
.filter(([, ts]) => Number(ts || 0) >= cutoffMs)
.sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))
.slice(0, 500);
const out = {};
entries.forEach(([k, v]) => { out[k] = v; });
docProps.setProperty(key, JSON.stringify(out));
} catch (e) {}
}
function buildCollisionSafeCsvName_(origName, msgDate, msgId, bytesLen, existingMap) {
let base = String(origName || 'Maersk_Manifest.csv').replace(/[\\/:*?"<>|]+/g, '_').trim();
if (!/\.csv$/i.test(base)) base += '.csv';
const dStamp = Utilities.formatDate(msgDate || new Date(), CONFIG.TIMEZONE || 'America/Detroit', 'yyyy-MM-dd');
const shortId = String(msgId || '').slice(-5);
let candidate = `${dStamp}_${shortId}_${base}`;
const existingSizes = existingMap.get(candidate.toLowerCase()) || [];
if (existingSizes.includes(bytesLen)) {
return { fileName: candidate, duplicateInFolder: true };
}
if (!existingMap.has(candidate.toLowerCase())) {
return { fileName: candidate, duplicateInFolder: false };
}
const stem = candidate.replace(/\.csv$/i, '');
let n = 2;
while (n <= 30) {
const alt = `${stem}_(${n}).csv`;
const altSizes = existingMap.get(alt.toLowerCase()) || [];
if (altSizes.includes(bytesLen)) return { fileName: alt, duplicateInFolder: true };
if (!existingMap.has(alt.toLowerCase())) return { fileName: alt, duplicateInFolder: false };
n++;
}
return { fileName: `${stem}_${Date.now()}.csv`, duplicateInFolder: false };
}
function autoDownloadMaerskCsvAttachmentsToDrive_(logSheet, optionalRunStartMs) {
const result = { messagesChecked: 0, messagesWithCsvs: 0, csvsSaved: 0, savedFileNames: [] };
const folderId = AUTO_CSV_DOWNLOAD_CONFIG.FOLDER_ID;
const senders = AUTO_CSV_DOWNLOAD_CONFIG.SENDERS;
const senderSet = new Set(senders.map(s => s.toLowerCase()));
const startMs = optionalRunStartMs || Date.now();
let folder;
try {
folder = DriveApp.getFolderById(folderId);
} catch (e) {
Logger.log('autoDownloadMaerskCsvAttachmentsToDrive_ folder error (' + folderId + '): ' + e);
return result;
}
const docProps = PropertiesService.getDocumentProperties();
const msgRegistry = loadCsvRegistry_(docProps, AUTO_CSV_DOWNLOAD_CONFIG.DOC_PROP_MSG_IDS_KEY);
const shaRegistry = loadCsvRegistry_(docProps, AUTO_CSV_DOWNLOAD_CONFIG.DOC_PROP_SHA_KEY);
let msgDirty = false;
let shaDirty = false;
const existingMap = new Map();
try {
const fIter = folder.getFiles();
let count = 0;
while (fIter.hasNext() && count < 400) {
const f = fIter.next();
count++;
if (f.isTrashed()) continue;
const key = String(f.getName() || '').trim().toLowerCase();
if (!key) continue;
if (!existingMap.has(key)) existingMap.set(key, []);
existingMap.get(key).push(Number(f.getSize() || 0));
}
} catch (e) {}
const fromClause = senders.map(s => `from:${s}`).join(' OR ');
const query = `has:attachment newer_than:${AUTO_CSV_DOWNLOAD_CONFIG.LOOKBACK} (${fromClause}) -in:trash -in:spam`;
let threads = [];
try {
threads = GmailApp.search(query, 0, 40) || [];
} catch (e) {
Logger.log('autoDownloadMaerskCsvAttachmentsToDrive_ Gmail search error: ' + e);
return result;
}
for (const thread of threads) {
if ((Date.now() - startMs) > 225000) break;
const threadId = thread.getId();
const msgs = thread.getMessages() || [];
for (const msg of msgs) {
if ((Date.now() - startMs) > 225000) break;
const msgId = msg.getId();
if (!msgId || msgRegistry[msgId]) continue;
const rawFrom = String(msg.getFrom() || '');
const senderEmail = extractBareSenderEmailForPdfWatch_(rawFrom);
if (!senderSet.has(senderEmail)) continue;
function callServer(fnName) {
const args = Array.prototype.slice.call(arguments, 1);
return new Promise(function(resolve, reject) {
const runner = google.script.run
.withSuccessHandler(resolve)
.withFailureHandler(reject);
runner[fnName].apply(runner, args);
});
}
function initSelectionDefaultAll() {
selectedIds = new Set();
((STATE.regular && STATE.regular.files) || []).forEach(function(f) { selectedIds.add(f.fileId); });
((STATE.pickup && STATE.pickup.files) || []).forEach(function(f) { selectedIds.add(f.fileId); });
}
function renderAll() {
const regFiles = (STATE.regular && STATE.regular.files) || [];
const pkpFiles = (STATE.pickup && STATE.pickup.files) || [];
const regSel = regFiles.filter(function(f) { return selectedIds.has(f.fileId); }).length;
const pkpSel = pkpFiles.filter(function(f) { return selectedIds.has(f.fileId); }).length;
document.getElementById('queueSubtitle').textContent = STATE.titleLabel || '';
document.getElementById('modeUnableBtn').className = 'mode-btn' + (STATE.mode === 'UNABLE' ? ' active' : '');
document.getElementById('modeEmailBtn').className = 'mode-btn' + (STATE.mode === 'EMAIL_QUEUE' ? ' active' : '');
document.getElementById('regCountBig').textContent = regSel + ' Selected  (of ' + regFiles.length + ' Regular)';
document.getElementById('pkpCountBig').textContent = pkpSel + ' Selected  (of ' + pkpFiles.length + ' Pickup)';
document.getElementById('regFolderNameSub').textContent = 'Folder: ' + ((STATE.regular && STATE.regular.folderName) || '—');
document.getElementById('pkpFolderNameSub').textContent = 'Folder: ' + ((STATE.pickup && STATE.pickup.folderName) || '—');
document.getElementById('regHdrTitle').textContent = '📄 Regular PODs (' + regSel + '/' + regFiles.length + ')';
document.getElementById('pkpHdrTitle').textContent = '🔄 Pickup PODs (' + pkpSel + '/' + pkpFiles.length + ')';
document.getElementById('regDriveLink').href = (STATE.regular && STATE.regular.folderUrl) || '#';
document.getElementById('pkpDriveLink').href = (STATE.pickup && STATE.pickup.folderUrl) || '#';
document.getElementById('topPrintRegBtn').textContent = '🖨️ Print Regular (' + regSel + ')';
document.getElementById('topPrintPkpBtn').textContent = '🖨️ Print Pickups (' + pkpSel + ')';
document.getElementById('botPrintRegBtn').textContent = '🖨️ Print Selected Regular PODs (' + regSel + ')';
document.getElementById('botPrintPkpBtn').textContent = '🖨️ Print Selected Pickup PODs (' + pkpSel + ')';
document.getElementById('topPrintRegBtn').disabled = regSel === 0;
document.getElementById('botPrintRegBtn').disabled = regSel === 0;
document.getElementById('topPrintPkpBtn').disabled = pkpSel === 0;
document.getElementById('botPrintPkpBtn').disabled = pkpSel === 0;
document.getElementById('archiveSelectedBtn').disabled = (regSel + pkpSel) === 0;
document.getElementById('paperInstructionText').innerHTML =
🖨️ <b>Paper Color Count:</b> <b>' + regSel + ' Regular POD(s)</b> (Regular paper) &nbsp;•&nbsp; <b>' + pkpSel + ' Pickup POD(s)</b> (Pickup paper)';
renderFolderList('regListWrap', regFiles, 'checked-reg');
renderFolderList('pkpListWrap', pkpFiles, 'checked-pkp');
}
function renderFolderList(containerId, files, checkedClass) {
const wrap = document.getElementById(containerId);
if (!files || files.length === 0) {
wrap.innerHTML = '<div class="empty-box">✅ No PODs waiting in this folder right now.</div>';
return;
}
let html = '';
for (let i = 0; i < files.length; i++) {
const f = files[i];
const isChecked = selectedIds.has(f.fileId);
html += '<label class="pod-item ' + (isChecked ? checkedClass : '') + '">' +
<input type="checkbox" ' + (isChecked ? 'checked' : '') + ' data-fid="' + esc(f.fileId) + '" onchange="onToggleFile(this.getAttribute(&quot;data-fid&quot;), this.checked)" />' +
<div class="pod-info">' +
<div class="pod-name">' + esc(f.name) + '</div>' +
<div class="pod-meta">' +
<span class="type-pill">' + esc(f.badge) + '</span>' +
<span>' + esc(f.dateLabel) + '</span>' +
<span>• ' + f.sizeKb + ' KB</span>' +
<a href="' + esc(f.viewUrl) + '" target="_blank" rel="noopener" onclick="event.stopPropagation();" style="color:#2563eb;font-weight:700;text-decoration:none;">👁️ View</a>' +
</div>' +
</div>' +
</label>';
}
wrap.innerHTML = html;
}
function onToggleFile(fileId, checked) {
if (checked) selectedIds.add(fileId);
else selectedIds.delete(fileId);
renderAll();
}
function toggleKind(kind, checked) {
const list = kind === 'PICKUP' ? ((STATE.pickup && STATE.pickup.files) || []) : ((STATE.regular && STATE.regular.files) || []);
list.forEach(function(f) {
if (checked) selectedIds.add(f.fileId);
else selectedIds.delete(f.fileId);
});
renderAll();
}
function toggleAllBoth(checked) {
toggleKind('REGULAR', checked);
toggleKind('PICKUP', checked);
}
function setStatus(msg) {
const el = document.getElementById('progStrip');
if (!msg) {
el.style.display = 'none';
el.textContent = '';
} else {
el.style.display = 'block';
el.textContent = msg;
}
}
async function switchQueueMode(newMode) {
setStatus('⏳ Loading ' + (newMode === 'UNABLE' ? 'Unable to Complete' : 'Unscheduled Email Print') + ' folders...');
try {
STATE = await callServer('loadPodPrintQueuesDataStep', newMode);
initSelectionDefaultAll();
renderAll();
setStatus('');
} catch (err) {
setStatus('❌ Error loading folders: ' + (err && err.message ? err.message : err));
}
}
async function reloadCurrentQueue() {
await switchQueueMode(STATE.mode);
}
function base64ToUint8(b64) {
const bin = atob(b64);
const u8 = new Uint8Array(bin.length);
for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
return u8;
}
function wrapLineWords(text, maxChars) {
const words = String(text || '').split(' ');
const lines = [];
let cur = '';
for (let i = 0; i < words.length; i++) {
const w = words[i];
if (!cur) cur = w;
else if ((cur.length + 1 + w.length) <= maxChars) cur += ' ' + w;
else { lines.push(cur); cur = w; }
}
if (cur) lines.push(cur);
return lines.length ? lines : [''];
}
async function printBatch(kind) {
const sourceFiles = kind === 'PICKUP'
? ((STATE.pickup && STATE.pickup.files) || [])
: ((STATE.regular && STATE.regular.files) || []);
const chosen = sourceFiles.filter(function(f) { return selectedIds.has(f.fileId); });
if (chosen.length === 0) return;
const paperLabel = kind === 'PICKUP' ? 'PICKUP POD PAPER (Pickup Color)' : 'REGULAR POD PAPER (Regular Delivery Color)';
const bannerBg = kind === 'PICKUP' ? '#b45309' : '#1d4ed8';
const printWin = window.open('', '_blank');
if (printWin) {
printWin.document.write(
<!DOCTYPE html><html><head><title>Preparing ' + chosen.length + ' POD(s) to Print...</title></head>' +
<body style="font-family:Arial,sans-serif;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">' +
<div style="text-align:center;"><h2>🖨️ Preparing ' + chosen.length + ' ' + (kind === 'PICKUP' ? 'Pickup' : 'Regular') + ' POD(s)...</h2>' +
<p style="color:#cbd5e1;">Merging pages into one print job so you only have to click Print once.</p></div></body></html>'
);
printWin.document.close();
}
try {
const mergedPdf = await window.PDFLib.PDFDocument.create();
const font = await mergedPdf.embedFont(window.PDFLib.StandardFonts.Helvetica);
const boldFont = await mergedPdf.embedFont(window.PDFLib.StandardFonts.HelveticaBold);
for (let i = 0; i < chosen.length; i++) {
setStatus('⏳ Preparing ' + (kind === 'PICKUP' ? 'Pickup' : 'Regular') + ' POD ' + (i + 1) + ' of ' + chosen.length + ': ' + chosen[i].name + '...');
const item = await callServer('fetchSinglePodFileForPrintingStep', chosen[i].fileId);
if (item.format === 'pdf' && item.base64) {
const srcBytes = base64ToUint8(item.base64);
const srcDoc = await window.PDFLib.PDFDocument.load(srcBytes, { ignoreEncryption: true });
const indices = srcDoc.getPageIndices();
const copied = await mergedPdf.copyPages(srcDoc, indices);
copied.forEach(function(p) { mergedPdf.addPage(p); });
} else if ((item.format === 'png' || item.format === 'jpg') && item.base64) {
const imgBytes = base64ToUint8(item.base64);
const embImg = item.format === 'png'
? await mergedPdf.embedPng(imgBytes)
: await mergedPdf.embedJpg(imgBytes);
const page = mergedPdf.addPage([612, 792]);
const maxW = 552, maxH = 710;
const scale = Math.min(maxW / embImg.width, maxH / embImg.height, 1);
const drawW = embImg.width * scale;
const drawH = embImg.height * scale;
page.drawText(String(item.name || ''), { x: 30, y: 760, size: 11, font: boldFont });
page.drawImage(embImg, { x: (612 - drawW) / 2, y: 745 - drawH, width: drawW, height: drawH });
} else {
const page = mergedPdf.addPage([612, 792]);
page.drawText(String(item.name || 'POD Info'), { x: 36, y: 752, size: 13, font: boldFont });
const rawLines = String(item.text || '').split(String.fromCharCode(10));
let y = 726;
for (let r = 0; r < rawLines.length && y > 40; r++) {
const cleanLn = rawLines[r].replace(String.fromCharCode(13), '');
const wrapped = wrapLineWords(cleanLn, 82);
for (let w = 0; w < wrapped.length && y > 40; w++) {
page.drawText(wrapped[w], { x: 36, y: y, size: 10.5, font: font });
y -= 15;
}
}
}
}
const totalSheets = mergedPdf.getPageCount();
const finalBytes = await mergedPdf.save();
setStatus('✅ Ready! Opened print preview for ' + chosen.length + ' ' + (kind === 'PICKUP' ? 'Pickup' : 'Regular') + ' POD(s) (' + totalSheets + ' physical sheet(s) of paper).');
if (printWin && !printWin.closed) {
const pdfBlob = new printWin.Blob([finalBytes], { type: 'application/pdf' });
const blobUrl = printWin.URL.createObjectURL(pdfBlob);
printWin.document.open();
printWin.document.write(
<!DOCTYPE html><html><head><title>Print ' + chosen.length + ' ' + (kind === 'PICKUP' ? 'Pickup' : 'Regular') + ' POD(s) (' + totalSheets + ' Sheets)</title>' +
<style>body{margin:0;font-family:Arial,sans-serif;background:#1e293b;overflow:hidden;}' +
.bar{height:54px;background:' + bannerBg + ';color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 18px;box-sizing:border-box;}' +
.pbtn{background:#fff;color:#0f172a;border:none;border-radius:8px;padding:9px 18px;font-weight:900;font-size:14px;cursor:pointer;}' +
iframe{width:100%;height:calc(100vh - 54px);border:none;background:#fff;}</style></head><body>' +
<div class="bar">' +
<div style="font-size:14.5px;font-weight:800;">🖨️ LOAD <u>' + totalSheets + ' SHEET(S)</u> OF ' + paperLabel + ' &nbsp;(' + chosen.length + ' PODs Combined)</div>' +
<div style="display:flex;gap:10px;">' +
<button class="pbtn" onclick="triggerPdfPrint()">🖨️ Print Now</button>' +
</div>' +
</div>' +
<iframe id="pdfFrame" src="' + blobUrl + '"></iframe>' +
<scr' + 'ipt>' +
function triggerPdfPrint(){ var f=document.getElementById("pdfFrame"); if(f&&f.contentWindow){ f.contentWindow.focus(); f.contentWindow.print(); } else { window.print(); } }' +
document.getElementById("pdfFrame").onload = function(){ setTimeout(triggerPdfPrint, 550); };' +
</scr' + 'ipt></body></html>'
);
printWin.document.close();
} else {
const dlBlob = new Blob([finalBytes], { type: 'application/pdf' });
const a = document.createElement('a');
a.href = URL.createObjectURL(dlBlob);
a.download = (kind === 'PICKUP' ? 'Pickup_PODs_' : 'Regular_PODs_') + chosen.length + '_Orders.pdf';
a.click();
}
} catch (err) {
if (printWin && !printWin.closed) printWin.close();
setStatus('❌ Print preparation error: ' + (err && err.message ? err.message : err));
}
}
async function archiveSelectedNow() {
const toMove = [];
const regFolderId = STATE.regular && STATE.regular.folderId;
const pkpFolderId = STATE.pickup && STATE.pickup.folderId;
((STATE.regular && STATE.regular.files) || []).forEach(function(f) {
if (selectedIds.has(f.fileId)) toMove.push({ fileId: f.fileId, parentFolderId: regFolderId });
});
((STATE.pickup && STATE.pickup.files) || []).forEach(function(f) {
if (selectedIds.has(f.fileId)) toMove.push({ fileId: f.fileId, parentFolderId: pkpFolderId });
});
if (toMove.length === 0) return;
if (!confirm('Move ' + toMove.length + ' selected POD(s) into the "Printed_Archive" subfolder so they are cleared from your unprinted queue?')) {
return;
}
setStatus('⏳ Moving ' + toMove.length + ' printed POD(s) to Printed_Archive...');
try {
const res = await callServer('archivePrintedPodFilesStep', toMove);
await reloadCurrentQueue();
setStatus('✅ Moved ' + (res.movedCount || 0) + ' printed POD(s) into Printed_Archive!');
} catch (err) {
setStatus('❌ Archive error: ' + (err && err.message ? err.message : err));
}
}
initSelectionDefaultAll();
renderAll();
</script>
</body>
</html>`;
const dialog = HtmlService.createHtmlOutput(html).setWidth(880).setHeight(650);
SpreadsheetApp.getUi().showModalDialog(dialog, '🖨️ Select & Print PODs — Regular vs. Pickup Paper Guide');
}
// ============================================================================
// AUTOMATIC INCOMING CARRIER PDF DOWNLOADER (`v26`)
// Downloads ALL PDF attachments from:
//   - `amber.trongo@maersk.com`
//   - `bradly.neal@maersk.com`
//   - `customercare@dickersontransportation.com`
//   - `efwhomereturns@efwnow.com`
//   - `efwupdates@efwnow.com`
//   - `michelle.j.murry@jbhunt.com`
// directly into Google Drive Folder ID `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40`!
// ============================================================================
function extractBareSenderEmailForPdfWatch_(rawFrom) {
const s = String(rawFrom || '').trim();
const angle = s.match(/<([^>]+)>/);
return (angle ? angle[1] : s).trim().toLowerCase();
}
function mapWatchedPdfSenderToAccountLabel_(senderEmail) {
const low = String(senderEmail || '').toLowerCase();
if (low.includes('maersk.com') || low.includes('pilotdelivers.com')) return 'Maersk';
if (low.includes('dickersontransportation')) return 'Dickerson Transportation';
if (low.includes('efwnow.com')) return 'EFW';
if (low.includes('jbhunt.com')) return 'JB Hunt';
if (low.includes('hubgroup.com') || low.includes('shipnsd.com') || low.includes('nonstopdelivery.com')) return 'NSD';
if (low.includes('aitworldwide.com')) return 'AIT Worldwide Logistics';
if (low.includes('estes')) return 'Estes Final Mile';
return 'Carrier PDF';
}
/**
* Verifies whether a GmailAttachment is a genuine PDF file:
*  - Checks actual `%PDF` magic bytes (`0x25 0x50 0x44 0x46`) first so attachments sent by EFW or carriers
*    with `Content-Type: application/octet-stream` (like `PickupAlert_2164187_1213.pdf` or `HAWB_2164187_1213.pdf`)
*    are ALWAYS caught, while `.xlsx`, `.csv`, `.docx`, and inline signature `.png`/`.jpg` files are strictly skipped!
*/
function inspectAttachmentAsGenuinePdfBlob_(att) {
try {
const rawName = String(att.getName() || 'Document.pdf').trim();
const lowerName = rawName.toLowerCase();
// Fast skip obvious non-PDF extensions before reading bytes if huge, except always verify `.pdf` or extensionless
if (/\.(?:xlsx?|csv|docx?|pptx?|zip|png|jpe?g|gif|webp|ics|txt|html?)$/i.test(lowerName)) {
return null;
}
const bytes = att.getBytes();
if (!bytes || bytes.length < 16) return null;
const hasPdfMagic = (
(bytes[0] & 0xff) === 0x25 && // '%'
(bytes[1] & 0xff) === 0x50 && // 'P'
(bytes[2] & 0xff) === 0x44 && // 'D'
(bytes[3] & 0xff) === 0x46    // 'F'
);
const mimeLow = String(att.getContentType() || '').toLowerCase();
if (!hasPdfMagic && !(lowerName.endsWith('.pdf') && mimeLow.includes('pdf'))) {
return null;
}
const cleanFileName = lowerName.endsWith('.pdf') ? rawName : `${rawName}.pdf`;
const pdfBlob = Utilities.newBlob(bytes, 'application/pdf', cleanFileName);
pdfBlob.setContentType('application/pdf');
return {
origName: cleanFileName,
bytesLength: bytes.length,
blob: pdfBlob
};
} catch (attErr) {
Logger.log('inspectAttachmentAsGenuinePdfBlob_ note: ' + attErr);
return null;
}
}
/**
* Builds a collision-safe PDF filename inside `targetFolder` (`1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40`):
*  - Generic recurring filenames like `Housebills.pdf`, `Document.pdf`, or `BOL.pdf` (sent multiple times a day
*    by `efwhomereturns@efwnow.com`) are automatically prefixed with date + short message suffix
*    (e.g. `2026-12-26_1a2a8c_Housebills.pdf`) so two emails on the same day never overwrite or collide!
*  - If an identical filename with a different byte size already sits in `targetFolder`, appends `_(2)` before `.pdf`
*    so EVERY PDF across multi-PDF emails is preserved!
*/
function buildCollisionSafeDrivePdfName_(targetFolder, origPdfName, msgDate, msgId, bytesLen, existingFolderFilesMap) {
let safeBase = String(origPdfName || 'Carrier_Document.pdf')
.replace(/[\\/:*?"<>|]+/g, '_')
.trim();
if (!/\.pdf$/i.test(safeBase)) safeBase += '.pdf';
const genericRe = /^(?:housebills?|bols?|pods?|labels?|wyoming|documents?|scan|attachment|manifests?|paperwork|bills?)\.pdf$/i;
if (genericRe.test(safeBase)) {
const dStamp = Utilities.formatDate(msgDate || new Date(), CONFIG.TIMEZONE || 'America/Detroit', 'yyyy-MM-dd');
const shortId = String(msgId || '').slice(-5);
safeBase = `${dStamp}_${shortId}_${safeBase}`;
}
// Check in-memory folder index so we don't duplicate an exact same file+size or collide with another email's same-named PDF
if (!existingFolderFilesMap.has(safeBase.toLowerCase())) {
return { finalName: safeBase, alreadyExactSameFileInFolder: false };
}
const sizesList = existingFolderFilesMap.get(safeBase.toLowerCase()) || [];
if (sizesList.includes(bytesLen)) {
return { finalName: safeBase, alreadyExactSameFileInFolder: true };
}
const stem = safeBase.replace(/\.pdf$/i, '');
let counter = 2;
while (counter <= 30) {
const candidate = `${stem}_(${counter}).pdf`;
if (!existingFolderFilesMap.has(candidate.toLowerCase())) {
return { finalName: candidate, alreadyExactSameFileInFolder: false };
}
const candSizes = existingFolderFilesMap.get(candidate.toLowerCase()) || [];
if (candSizes.includes(bytesLen)) {
return { finalName: candidate, alreadyExactSameFileInFolder: true };
}
counter++;
}
return { finalName: `${stem}_${String(msgId || Date.now()).slice(-6)}.pdf`, alreadyExactSameFileInFolder: false };
}
function loadSavedPdfMessageIdRegistry_(docProps) {
try {
const raw = docProps.getProperty('AUTO_PDF_SAVED_MSG_IDS_V26');
if (!raw) return {};
const parsed = JSON.parse(raw);
return (parsed && typeof parsed === 'object') ? parsed : {};
} catch (e) {
return {};
}
}
function savePdfMessageIdRegistry_(docProps, registryObj) {
try {
const cutoffMs = Date.now() - 35 * 86400000; // Retain 35 days of message IDs (well beyond 7d search lookback)
const entries = Object.entries(registryObj || {})
.filter(([, ts]) => Number(ts || 0) >= cutoffMs)
.sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))
.slice(0, 450); // Compact cap so DocumentProperties stays tiny (< 12 KB)
const pruned = {};
entries.forEach(([k, v]) => { pruned[k] = v; });
docProps.setProperty('AUTO_PDF_SAVED_MSG_IDS_V26', JSON.stringify(pruned));
} catch (e) {
Logger.log('savePdfMessageIdRegistry_ note: ' + e);
}
}
/**
* Core Automatic Carrier PDF Downloader (`autoDownloadCarrierPdfAttachmentsToDrive_`):
*  - Searches Gmail for recent messages (`has:attachment newer_than:7d`) from any of the 6 watched senders.
*  - Inspects every message in matching threads (so multi-message threads like Amber Trongo's Transfer BOL thread
*    followed by Bradly Neal's reply with an updated pickup PDF download BOTH messages' PDFs!).
*  - Downloads ALL PDF attachments on each matching message into `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40`.
*  - Remembers processed Gmail Message IDs in `AUTO_PDF_SAVED_MSG_IDS_V26` (plus `PDFDL_<msgId>` in `Reply_Log`) so
*    even after your Manifest sheet moves processed PDFs out of `1v_DGfIf...` into `Processed_POD_Packets_Archive`,
*    they are NEVER re-downloaded!
*/
function autoDownloadCarrierPdfAttachmentsToDrive_(logSheet, optionalRunStartMs) {
const out = { messagesChecked: 0, messagesWithPdfs: 0, pdfsSaved: 0, savedFileNames: [] };
const watchedList = (CONFIG.AUTO_PDF_DOWNLOAD_SENDERS || []).map(s => String(s || '').trim().toLowerCase()).filter(Boolean);
const folderId = String(CONFIG.AUTO_PDF_DOWNLOAD_FOLDER_ID || '1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40').trim();
if (watchedList.length === 0 || !folderId) return out;
const watchedSet = new Set(watchedList);
const startMs = optionalRunStartMs || Date.now();
const docProps = PropertiesService.getDocumentProperties();
const savedRegistry = loadSavedPdfMessageIdRegistry_(docProps);
const savedShaRegistry = loadSavedPdfShaRegistryV29_(docProps);
let registryDirty = false;
let shaDirty = false;
// Also cross-check `Reply_Log` for any `PDFDL_<msgId>` entries
const loggedIds = logSheet ? getProcessedMessageIds_(logSheet) : new Set();
let targetFolder = null;
try {
targetFolder = DriveApp.getFolderById(folderId);
} catch (fErr) {
Logger.log('autoDownloadCarrierPdfAttachmentsToDrive_ folder access error (' + folderId + '): ' + fErr);
return out;
}
// Build lightweight index of files currently sitting in `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40` (name -> [byteSizes])
const existingFolderFilesMap = new Map();
try {
const fIter = targetFolder.getFiles();
let count = 0;
while (fIter.hasNext() && count < 400) {
const f = fIter.next();
count++;
if (f.isTrashed()) continue;
const k = String(f.getName() || '').trim().toLowerCase();
if (!k) continue;
if (!existingFolderFilesMap.has(k)) existingFolderFilesMap.set(k, []);
existingFolderFilesMap.get(k).push(Number(f.getSize() || 0));
}
} catch (idxErr) {}
const lookback = CONFIG.AUTO_PDF_DOWNLOAD_LOOKBACK || '7d';
const fromClause = watchedList.map(addr => `from:${addr}`).join(' OR ');
const query = `has:attachment newer_than:${lookback} (${fromClause}) -in:trash -in:spam`;
let threads = [];
try {
threads = GmailApp.search(query, 0, 40) || [];
} catch (gErr) {
Logger.log('autoDownloadCarrierPdfAttachmentsToDrive_ Gmail search error: ' + gErr);
return out;
}
for (const thread of threads) {
if ((Date.now() - startMs) > 225000) break;
const threadId = thread.getId();
const msgs = thread.getMessages() || [];
for (const msg of msgs) {
if ((Date.now() - startMs) > 225000) break;
const msgId = msg.getId();
if (!msgId) continue;
// Skip if we already inspected/downloaded PDFs from this exact Gmail message!
if (savedRegistry[msgId] || loggedIds.has(`PDFDL_${msgId}`)) continue;
const rawFrom = String(msg.getFrom() || '');
const senderEmail = extractBareSenderEmailForPdfWatch_(rawFrom);
if (!watchedSet.has(senderEmail)) continue;
function normalizePrintFolderNameForMatch_(name) {
return String(name || '')
.replace(/[\u2018\u2019`']/g, '')
.replace(/[-_]+/g, ' ')
.replace(/\s+/g, ' ')
.trim()
.toLowerCase();
}
/**
* Opens Mark's exact Google Drive print-queue folders by Folder ID:
*  - Pickups (`isPickup === true`) -> `1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q`
*  - Deliveries (`isPickup === false`) -> `1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG`
* Falls back to folder-name search / creation only if an ID is ever cleared.
*/
function getOrCreatePrintQueueDriveFolder_(isPickup) {
const memoKey = isPickup ? 'PICKUP' : 'DELIVERY';
if (PRINT_QUEUE_FOLDER_MEMO_[memoKey]) return PRINT_QUEUE_FOLDER_MEMO_[memoKey];
const targetFolderId = String(
isPickup
? (CONFIG.PICKUPS_TO_PRINT_FOLDER_ID || '1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q')
: (CONFIG.PODS_TO_PRINT_FOLDER_ID || '1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG')
).trim();
if (targetFolderId) {
try {
const byId = DriveApp.getFolderById(targetFolderId);
PRINT_QUEUE_FOLDER_MEMO_[memoKey] = byId;
return byId;
} catch (e) {
Logger.log(`getOrCreatePrintQueueDriveFolder_ ID lookup (${targetFolderId}) fallback note: ${e}`);
}
}
const desiredName = isPickup
? (CONFIG.PICKUPS_TO_PRINT_FOLDER_NAME || 'Pick ups that need to be printed')
: (CONFIG.PODS_TO_PRINT_FOLDER_NAME || 'POD\u2019s that need to be printed');
try {
const iter = DriveApp.searchFolders("title contains 'need to be printed' and trashed = false");
while (iter.hasNext()) {
const f = iter.next();
const norm = normalizePrintFolderNameForMatch_(f.getName());
if (isPickup && norm.includes('pick')) {
PRINT_QUEUE_FOLDER_MEMO_[memoKey] = f;
return f;
}
if (!isPickup && norm.includes('pod') && !norm.includes('pick')) {
PRINT_QUEUE_FOLDER_MEMO_[memoKey] = f;
return f;
}
}
} catch (se) {}
const created = DriveApp.createFolder(desiredName);
PRINT_QUEUE_FOLDER_MEMO_[memoKey] = created;
return created;
}
function isMissingPodPlaceholderDocFile_(file) {
if (!file) return false;
const mime = String(file.getMimeType() || '').toLowerCase();
const name = String(file.getName() || '').toLowerCase();
if (mime.includes('google-apps.document') || mime.includes('text/plain')) return true;
return /needs to be printed|missing pod|pod info\.txt/i.test(name);
}
function findExistingOrderFileInFolder_(folder, cleanToken) {
if (!folder || !cleanToken || cleanToken.length < 5) return null;
const safeTok = String(cleanToken).replace(/[^A-Za-z0-9-]/g, '');
if (!safeTok) return null;
let placeholderHit = null;
try {
const iter = folder.searchFiles(`title contains '${safeTok}' and trashed = false`);
while (iter.hasNext()) {
const f = iter.next();
if (!isMissingPodPlaceholderDocFile_(f)) return f; // Real PDF/Image POD!
if (!placeholderHit) placeholderHit = f;
}
} catch (e) {}
return placeholderHit;
}
function blobContainsOrderTokenFast_(bytes, cleanOrd) {
if (!bytes || !cleanOrd) return false;
try {
const sampleLen = Math.min(bytes.length, 650000);
const rawLatin = Utilities.newBlob(bytes.slice(0, sampleLen)).getDataAsString('ISO-8859-1');
return rawLatin.toUpperCase().includes(String(cleanOrd).toUpperCase());
} catch (e) {
return false;
}
}
function attachmentFilenameBelongsToDifferentOrder_(fileName, cleanOrdUpper) {
const base = String(fileName || '').replace(/\.[a-z0-9]{2,5}$/i, '').trim();
if (!base) return false;
if (base.toUpperCase().includes(cleanOrdUpper)) return false;
const extracted = extractOrderNumbers_(base);
if (extracted.length === 1) {
const extClean = extracted[0].replace(/[^A-Za-z0-9]/g, '').toUpperCase();
if (extClean && extClean !== cleanOrdUpper) return true;
}
return false;
}
function formatStagedPodFileName_(orderNo, originalFileName) {
const ord = String(orderNo || '').trim();
const orig = String(originalFileName || 'POD.pdf').trim();
const cleanOrd = ord.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
if (cleanOrd && orig.replace(/[^A-Za-z0-9]/g, '').toUpperCase().includes(cleanOrd)) {
return orig;
}
return `${ord} - ${orig}`;
}
/**
* Creates a native Google Doc directly inside `targetFolder` (`1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG` or
* `1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q`) saying `"This POD needs to be printed."` AND embedding the full
* unresponded carrier dispatch email body (when found in Gmail) so office staff can print the email/order sheet right away!
*/
function createMissingPodGoogleDocInFolder_(targetFolder, info) {
const ordLabel = String(info.orderNo || 'Unknown Order').trim();
const docTitle = `${ordLabel} - This POD needs to be printed`;
const folderName = targetFolder.getName();
const typeBanner = info.isPickup ? 'PICKUP PAPERWORK / EMAIL TO PRINT' : 'DELIVERY POD / EMAIL TO PRINT';
const cleanCarrier = formatPartnerFacingAccount_(info.matchedAccount || info.accountScope || '') || 'Not listed';
const addrParts = info.dtMatch
? [info.dtMatch.address, info.dtMatch.cityState, info.dtMatch.zip].filter(Boolean).join(', ')
: '';
const itemsDesc = (info.dtMatch && info.dtMatch.description) ? info.dtMatch.description : 'Not listed';
const gHist = info.gmailHist || {};
const emailBodyToPrint = String(gHist.sourceEmailPlainBody || info.currentEmailBodySnippet || '').trim();
const emailHeaderMeta = gHist.sourceEmailSubject
? `From: ${gHist.sourceEmailFrom || ''} | Date: ${gHist.sourceEmailDate || ''} | Subject: ${gHist.sourceEmailSubject}`
: [info.sender, info.subject].filter(Boolean).join(' — ');
const htmlContent = [
<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;color:#111827;line-height:1.5;">',
`<h1 style="color:#991b1b;margin-bottom:4px;">Order #${escapeHtmlServer_(ordLabel)}</h1>`,
`<h2 style="color:#1e1b4b;margin-top:0;">This POD needs to be printed.</h2>`,
`<p style="background:#fef3c7;border:1px solid #f59e0b;padding:10px 14px;border-radius:6px;font-weight:bold;">`,
`🖨️ Queue Folder: ${escapeHtmlServer_(folderName)} &nbsp;|&nbsp; Type: ${escapeHtmlServer_(typeBanner)} (${escapeHtmlServer_(info.serviceLabel || (info.isPickup ? 'Pickup' : 'Delivery'))})`,
`</p>`,
<table style="border-collapse:collapse;width:100%;margin-top:12px;font-size:13.5px;">',
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;width:190px;background:#f8fafc;">Order / PRO / Return #</td><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;">${escapeHtmlServer_(ordLabel)}</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Action Required</td><td style="padding:7px 10px;border:1px solid #cbd5e1;color:#b91c1c;font-weight:bold;">This POD needs to be printed (printable dispatch email details included below).</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Carrier / Account</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">${escapeHtmlServer_(cleanCarrier)}</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Customer Name</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">${escapeHtmlServer_(info.customerName || (info.dtMatch && info.dtMatch.customer) || 'Not listed')}</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Stop Address</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">${escapeHtmlServer_(addrParts || 'See Dispatch Email Below')}</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Customer Phone</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">${escapeHtmlServer_(formatDisplayPhone_(info.customerPhone || ''))}</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Item Description</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">${escapeHtmlServer_(itemsDesc)}</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Heads-Up SMS Status</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">${escapeHtmlServer_(info.sentStamp || '')}</td></tr>`,
`<tr><td style="padding:7px 10px;border:1px solid #cbd5e1;font-weight:bold;background:#f8fafc;">Source Email</td><td style="padding:7px 10px;border:1px solid #cbd5e1;">${escapeHtmlServer_(emailHeaderMeta)}</td></tr>`,
'</table>',
emailBodyToPrint
? (`<h3 style="color:#1e1b4b;margin-top:18px;margin-bottom:6px;">📧 Original Carrier Dispatch Email to Print:</h3>` +
`<pre style="background:#f8fafc;border:1px solid #cbd5e1;padding:12px;border-radius:6px;white-space:pre-wrap;font-family:Arial,sans-serif;font-size:12.5px;">${escapeHtmlServer_(emailBodyToPrint)}</pre>`)
: '',
'</body></html>'
].filter(Boolean).join('\n');
try {
const boundary = '-------ZzzzzPodPrintDocBoundary' + Date.now();
const metadata = {
name: docTitle,
mimeType: 'application/vnd.google-apps.document',
parents: [targetFolder.getId()]
};
const multipartBody =
`--${boundary}\r\n` +
Content-Type: application/json; charset=UTF-8\r\n\r\n' +
JSON.stringify(metadata) + '\r\n' +
`--${boundary}\r\n` +
Content-Type: text/html; charset=UTF-8\r\n\r\n' +
htmlContent + '\r\n' +
`--${boundary}--`;
const res = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
method: 'post',
contentType: `multipart/related; boundary=${boundary}`,
headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` },
payload: Utilities.newBlob(multipartBody, `multipart/related; boundary=${boundary}`).getBytes(),
muteHttpExceptions: true
});
if (res.getResponseCode() === 200 || res.getResponseCode() === 201) {
const createdJson = JSON.parse(res.getContentText() || '{}');
return { ok: true, docId: createdJson.id || '', fileName: docTitle, isGoogleDoc: true };
}
} catch (restErr) {
Logger.log('createMissingPodGoogleDocInFolder_ REST fallback note: ' + restErr);
}
const plainFallback = [
`ORDER #: ${ordLabel}`,
'This POD needs to be printed.',
',
`Queue Folder: ${folderName}`,
`Shipment Type: ${typeBanner} (${info.serviceLabel || ''})`,
`Carrier / Account: ${cleanCarrier}`,
`Customer Name: ${info.customerName || (info.dtMatch && info.dtMatch.customer) || 'Not listed'}`,
`Address: ${addrParts || 'See Dispatch Email Below'}`,
`Customer Phone: ${formatDisplayPhone_(info.customerPhone || '')}`,
`Items: ${itemsDesc}`,
`Heads-Up SMS Status: ${info.sentStamp || ''}`,
`Source Email: ${emailHeaderMeta}`,
emailBodyToPrint ? `\n--- ORIGINAL CARRIER EMAIL ---\n${emailBodyToPrint}` : ''
].filter(Boolean).join('\n');
const txtFile = targetFolder.createFile(`${docTitle}.txt`, plainFallback, MimeType.PLAIN_TEXT);
return { ok: true, docId: txtFile.getId(), fileName: txtFile.getName(), isGoogleDoc: false };
}
/**
* Stages the POD attachment (from the current email or anywhere in Gmail) — OR creates a printable
* Google Doc containing `"This POD needs to be printed"` + the unresponded carrier email text —
* directly into Mark's exact Google Drive folders:
*   - Deliveries -> `1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG`
*   - Pickups    -> `1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q`
*/
function stagePodOrCreatePrintDocAfterSms_(ctx) {
const info = ctx || {};
const rawOrderNo = String(info.orderNo || '').trim();
const cleanOrd = String(info.dedupToken || rawOrderNo).replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const isPickup = Boolean(info.isPickup);
const targetFolder = getOrCreatePrintQueueDriveFolder_(isPickup);
const folderName = targetFolder.getName();
const sCache = CacheService.getScriptCache();
const upgWaitKey = `PRINT_DOC_UPG_WAIT_${cleanOrd}`;
const alreadyQueued = findExistingOrderFileInFolder_(targetFolder, cleanOrd);
const queuedIsPlaceholder = alreadyQueued ? isMissingPodPlaceholderDocFile_(alreadyQueued) : false;
if (alreadyQueued && !queuedIsPlaceholder) {
return {
status: 'ALREADY_IN_FOLDER',
folderName: folderName,
fileName: alreadyQueued.getName(),
auditSummary: `🖨️ Already in "${folderName}": "${alreadyQueued.getName()}"`
};
}
if (alreadyQueued && queuedIsPlaceholder && sCache.get(upgWaitKey)) {
return {
status: 'ALREADY_IN_FOLDER',
folderName: folderName,
fileName: alreadyQueued.getName(),
auditSummary: `🖨️ Google Doc already in "${folderName}": "${alreadyQueued.getName()}"`
};
}
// 1. Check Current Email Thread First
const threadMsgs = Array.isArray(info.currentThreadMessages) ? info.currentThreadMessages.slice().reverse() : [];
for (const msg of threadMsgs) {
let atts = [];
try { atts = msg.getAttachments({ includeInlineImages: false }) || []; } catch (e) {}
for (const att of atts) {
const classified = classifyGmailAttachmentForPodAudit_(att);
if (!classified || classified.kind === 'csv' || !classified.blob) continue;
if (cleanOrd && attachmentFilenameBelongsToDifferentOrder_(classified.name, cleanOrd)) continue;
const nameHasOrd = Boolean(cleanOrd && classified.name.replace(/[^A-Za-z0-9]/g, '').toUpperCase().includes(cleanOrd));
const singleOrderThreadMatch = (Number(info.totalOrdersInCurrentEmail || 1) <= 1) &&
(classified.kind === 'pdf' || classified.bytes.length >= 28000);
const multiOrderPdfContainsOrd = !nameHasOrd && !singleOrderThreadMatch &&
classified.kind === 'pdf' && cleanOrd && blobContainsOrderTokenFast_(classified.bytes, cleanOrd);
if (nameHasOrd || singleOrderThreadMatch || multiOrderPdfContainsOrd) {
const stagedName = formatStagedPodFileName_(rawOrderNo, classified.name);
let blobToStage = classified.blob;
if (classified.kind === 'pdf' && cleanOrd && (!nameHasOrd || estimatePdfPageCountFast_(classified.bytes) > 1)) {
const singleExtracted = extractSingleOrderPodFromFileOrBlob_(
classified.bytes, 'application/pdf', rawOrderNo, stagedName, `GMAIL_CURR_${cleanOrd}_${classified.bytes.length}`, nameHasOrd
);
if (singleExtracted && singleExtracted.blob) {
blobToStage = singleExtracted.blob;
} else if (!nameHasOrd && !singleOrderThreadMatch) {
continue;
}
}
if (alreadyQueued && queuedIsPlaceholder) { try { alreadyQueued.setTrashed(true); } catch (te) {} }
blobToStage.setName(stagedName);
const saved = targetFolder.createFile(blobToStage);
return {
status: 'SAVED_FROM_CURRENT_EMAIL',
folderName: folderName,
fileName: saved.getName(),
auditSummary: `🖨️ Saved single-order POD "${saved.getName()}" -> "${folderName}"`
};
}
}
}
// 2. Search Through All of Gmail for the Order's POD / Waybill / BOL
if (cleanOrd && cleanOrd.length >= 6 && !rawOrderNo.startsWith('Order Not Listed')) {
let bestCand = null;
try {
const searchQ = `"${rawOrderNo.replace(/"/g, '')}"`;
const threads = GmailApp.search(searchQ, 0, 15);
for (const th of threads) {
if (info.currentThreadId && th.getId() === info.currentThreadId) continue;
for (const msg of th.getMessages()) {
const mSubj = String(msg.getSubject() || '');
const mBody = String(msg.getPlainBody() || '').slice(0, 12000);
if (/\b(?:Delivery Costs Report - Invoice #|Invoice #\d+ - Zzzzz's Moving)\b/i.test(mSubj)) continue;
let atts = [];
try { atts = msg.getAttachments({ includeInlineImages: false }) || []; } catch (ae) {}
if (atts.length === 0) continue;
const subjHasOrd = mSubj.replace(/[^A-Za-z0-9]/g, '').toUpperCase().includes(cleanOrd);
const bodyHasOrd = mBody.replace(/[^A-Za-z0-9]/g, '').toUpperCase().includes(cleanOrd);
const isBolOrPodThread = /\b(?:pilot\s+cargo\s+alert|mawb|transfer\s+bol|consolidated\s+bol|pickup\s+order|return\s+routing|hawb|pod|waybill|bol|manifest)\b/i.test(`${mSubj} ${mBody.slice(0, 600)}`);
for (const att of atts) {
const classified = classifyGmailAttachmentForPodAudit_(att);
if (!classified || classified.kind === 'csv' || !classified.blob) continue;
if (attachmentFilenameBelongsToDifferentOrder_(classified.name, cleanOrd)) continue;
const nameHasOrd = classified.name.replace(/[^A-Za-z0-9]/g, '').toUpperCase().includes(cleanOrd);
let score = 0;
if (nameHasOrd) score += 100;
if (subjHasOrd && classified.kind === 'pdf') score += 75;
else if (subjHasOrd && classified.bytes.length >= 28000) score += 55;
if (!nameHasOrd && classified.kind === 'pdf' && blobContainsOrderTokenFast_(classified.bytes, cleanOrd)) {
score += 60;
}
if (!nameHasOrd && !subjHasOrd && bodyHasOrd && isBolOrPodThread && classified.kind === 'pdf') {
score += 38;
}
if (score >= 38 && (!bestCand || score > bestCand.score)) {
bestCand = { score: score, blob: classified.blob, origName: classified.name };
if (score >= 100) break;
}
}
if (bestCand && bestCand.score >= 100) break;
}
if (bestCand && bestCand.score >= 100) break;
}
} catch (gSearchErr) {}
if (bestCand && bestCand.blob) {
const stagedName = formatStagedPodFileName_(rawOrderNo, bestCand.origName);
let blobToStage = bestCand.blob;
const candBytes = blobToStage.getBytes();
const candMime = String(blobToStage.getContentType() || '').toLowerCase();
const candNameHasOrd = bestCand.origName.replace(/[^A-Za-z0-9]/g, '').toUpperCase().includes(cleanOrd);
if (candMime.includes('pdf') && candBytes && (!candNameHasOrd || estimatePdfPageCountFast_(candBytes) > 1)) {
const singleExtracted = extractSingleOrderPodFromFileOrBlob_(
candBytes, 'application/pdf', rawOrderNo, stagedName, `GMAIL_SRCH_${cleanOrd}_${candBytes.length}`, candNameHasOrd
);
if (singleExtracted && singleExtracted.blob) {
blobToStage = singleExtracted.blob;
}
}
if (alreadyQueued && queuedIsPlaceholder) { try { alreadyQueued.setTrashed(true); } catch (te) {} }
blobToStage.setName(stagedName);
const savedFromGmail = targetFolder.createFile(blobToStage);
return {
status: 'SAVED_FROM_GMAIL_SEARCH',
folderName: folderName,
fileName: savedFromGmail.getName(),
auditSummary: `🖨️ Found & extracted single-order POD "${savedFromGmail.getName()}" -> "${folderName}"`
};
}
// 2b. Check DispatchTrack attached documents if available
if (info.dtMatch && Array.isArray(info.dtMatch.podUrls) && info.dtMatch.podUrls.length > 0) {
try {
const dtDocs = downloadPodAttachmentsFromMatches_([info.dtMatch], { verifySignature: false });
if (dtDocs.blobs && dtDocs.blobs.length > 0) {
const primaryBlob = dtDocs.blobs[0];
if (alreadyQueued && queuedIsPlaceholder) { try { alreadyQueued.setTrashed(true); } catch (te) {} }
primaryBlob.setName(formatStagedPodFileName_(rawOrderNo, primaryBlob.getName()));
const savedDt = targetFolder.createFile(primaryBlob);
return {
status: 'SAVED_FROM_DT',
folderName: folderName,
fileName: savedDt.getName(),
auditSummary: `🖨️ Saved DT Doc "${savedDt.getName()}" -> "${folderName}"`
};
}
} catch (dtDocErr) {}
}
}
// 2c. Also check Mark's Manifest Drive POD Packet Folders (`1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40` & `1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy`)
//     for Hub Group / NSD, AIT Worldwide, and uploaded multi-POD packets, slicing out ONLY that single order's page(s)!
if (cleanOrd && cleanOrd.length >= 6) {
const packetFolderIds = [
'1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40',
'1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy',
CONFIG.PILOT_HARDCOPY_LOWER_FOLDER_ID,
CONFIG.PILOT_HARDCOPY_NORTH_FOLDER_ID
].filter(Boolean);
const outDriveName = `${rawOrderNo} - POD.pdf`;
for (const fid of packetFolderIds) {
try {
const rootF = DriveApp.getFolderById(fid);
const subFolders = [rootF];
for (const subN of ['Processed_POD_Packets_Archive', 'Processed']) {
const si = rootF.getFoldersByName(subN);
if (si.hasNext()) subFolders.unshift(si.next());
}
for (const sf of subFolders) {
const dCands = searchDriveFolderForOrderPodCandidates_(sf, rawOrderNo, cleanOrd, false);
for (const dc of dCands.slice(0, 3)) {
const dBytes = dc.file.getBlob().getBytes();
const dExt = extractSingleOrderPodFromFileOrBlob_(
dBytes, dc.mime, rawOrderNo, outDriveName, `${dc.fileId}_${dc.updatedMs}`, dc.nameHasOrder
);
if (dExt && dExt.blob) {
if (alreadyQueued && queuedIsPlaceholder) { try { alreadyQueued.setTrashed(true); } catch (te) {} }
dExt.blob.setName(outDriveName);
const savedDrv = targetFolder.createFile(dExt.blob);
return {
status: 'SAVED_FROM_DRIVE_PACKET',
folderName: folderName,
fileName: savedDrv.getName(),
auditSummary: `🖨️ Extracted single-order POD "${savedDrv.getName()}" from Drive Packet -> "${folderName}"`
};
}
}
}
} catch (drvPktErr) {}
}
}
try { sCache.put(upgWaitKey, '1', 2700); } catch (ce) {}
if (alreadyQueued && queuedIsPlaceholder) {
return {
status: 'ALREADY_IN_FOLDER',
folderName: folderName,
fileName: alreadyQueued.getName(),
auditSummary: `🖨️ Google Doc already in "${folderName}": "${alreadyQueued.getName()}"`
};
}
// 3. No POD Attachment Found -> Create Printable Google Doc ("<Order#> - This POD needs to be printed")
//    including all Customer, Account, Address, Phone, Item, & Carrier Email details inside Mark's Pickup or Delivery print folder!
const createdDoc = createMissingPodGoogleDocInFolder_(targetFolder, {
orderNo: rawOrderNo,
isPickup: isPickup,
serviceLabel: info.serviceLabel || (isPickup ? 'Pickup' : 'Delivery'),
matchedAccount: info.dtMatch ? info.dtMatch.matchedAccount : '',
accountScope: info.accountScope || '',
customerName: info.customerName || '',
customerPhone: info.customerPhone || '',
sentStamp: info.sentStamp || '',
dtMatch: info.dtMatch || null,
gmailHist: info.gmailHist || null,
currentEmailBodySnippet: extractLatestEmailTurnOnly_(info.currentEmailText || '').slice(0, 1500),
sender: info.sender || '',
subject: info.subject || ''
});
return {
status: 'CREATED_GOOGLE_DOC_NOTICE',
folderName: folderName,
fileName: createdDoc.fileName,
auditSummary: `🖨️ Created printable Google Doc "${createdDoc.fileName}" -> "${folderName}"`
};
}
function showPrintQueueFoldersModal() {
return showSelectAndPrintPodsModal();
}
function showPrintQueueFoldersLegacyModal_() {
const podFolder = getOrCreatePrintQueueDriveFolder_(false);
const pickupFolder = getOrCreatePrintQueueDriveFolder_(true);
const countFiles = (folder) => {
let n = 0;
try {
const it = folder.getFiles();
while (it.hasNext() && n < 200) {
if (!it.next().isTrashed()) n++;
}
} catch (e) {}
return n;
};
const podCount = countFiles(podFolder);
const pickupCount = countFiles(pickupFolder);
const html = `<!DOCTYPE html><html><head><base target="_top">
<style>
body { font-family: 'Google Sans', Roboto, Arial, sans-serif; margin: 0; padding: 16px; background: #f8fafc; color: #0f172a; font-size: 13px; }
.hdr { background: linear-gradient(135deg, #1e1b4b, #0f766e); color: #fff; padding: 13px 16px; border-radius: 11px; margin-bottom: 12px; }
.card { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 11px; padding: 13px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.btn { display: inline-block; padding: 9px 15px; background: #16a34a; color: #fff !important; text-decoration: none; border-radius: 8px; font-weight: 800; font-size: 12.5px; white-space: nowrap; }
.btn.blue { background: #2563eb; }
</style></head><body>
<div class="hdr">
<div style="font-size:15.5px;font-weight:800;">🖨️ Connected Google Drive Print-Queue Folders (v17)</div>
<div style="font-size:11.5px;color:#ccfbf1;margin-top:3px;">Connected directly to your exact Delivery &amp; Pickup Google Drive Folder IDs.</div>
</div>
<div class="card">
<div>
<div style="font-size:14.5px;font-weight:800;color:#1e1b4b;">📄 ${escapeHtmlServer_(podFolder.getName())}</div>
<div style="font-size:12px;color:#475569;margin-top:3px;">Unscheduled Deliveries • Currently queued: <b>${podCount} file(s)</b></div>
</div>
<a class="btn" href="${escapeHtmlServer_(podFolder.getUrl())}" target="_blank">↗ Open Delivery Print Folder</a>
</div>
<div class="card">
<div>
<div style="font-size:14.5px;font-weight:800;color:#1e1b4b;">🔄 ${escapeHtmlServer_(pickupFolder.getName())}</div>
<div style="font-size:12px;color:#475569;margin-top:3px;">Unscheduled Pickups &amp; Returns • Currently queued: <b>${pickupCount} file(s)</b></div>
</div>
<a class="btn blue" href="${escapeHtmlServer_(pickupFolder.getUrl())}" target="_blank">↗ Open Pickup Print Folder</a>
</div>
<div style="font-size:11.5px;color:#475569;line-height:1.45;padding:4px 2px;">
<b>v21 Rules Active:</b> Verified signed PODs on delivered orders (with Pilot Lower/North hardcopy Drive fallback when DT photo is unsigned) • 2+ unanswered pickup texts &rarr; advise cancel • 0 prior outreach &rarr; RingCentral heads-up SMS + POD/email staged here!
</div>
</body></html>`;
SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(600).setHeight(350), '🖨️ POD & Pickup Print-Queue Folders (v17)');
}
// ============================================================================
// MANIFEST WORKFLOW GMAIL BRIDGE PROCESSOR (`v22`)
// Processes `_Manifest_Gmail_Bridge_Queue.json` inside `123I7O1oicB9XiNSZiWRYtLanD8yPzCBE`
// ============================================================================
function processManifestGmailBridgeQueueManual() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
ss.toast('Checking Manifest Drive Bridge for queued Carrier Voicemail emails & Unable to Complete PODs...', '🔗 Running Manifest Bridge', 6);
const logSheet = ss.getSheetByName(CONFIG.LOG_TAB);
const geminiKey = getGeminiApiKey_();
const dtCandidates = getDtCredentialCandidates_();
const myEmail = String(Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
const res = processManifestGmailBridgeQueue_(logSheet, geminiKey, dtCandidates, myEmail);
SpreadsheetApp.getUi().alert(
'🔗 Manifest Gmail Bridge Complete',
`• Pending Tasks Checked: ${res.pendingChecked}\n` +
`• Carrier Voicemail -> Unanswered 2d Gmail AI Replies Sent: ${res.emailsReplied}\n` +
`• Unable to Complete Single-Order PODs Extracted to Drive: ${res.podsStaged}` +
(res.notes.length > 0 ? (`\n\nDetails:\n` + res.notes.slice(0, 10).join('\n')) : ''),
SpreadsheetApp.getUi().ButtonSet.OK
);
return res;
}
function computeBridgeNameEditDist_(a, b) {
const s = String(a || '').toLowerCase().replace(/[^a-z]/g, '');
const t = String(b || '').toLowerCase().replace(/[^a-z]/g, '');
if (!s || !t) return 99;
if (s === t) return 0;
if (Math.abs(s.length - t.length) > 3) return 99;
const dp = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
for (let i = 0; i <= s.length; i++) dp[i][0] = i;
for (let j = 0; j <= t.length; j++) dp[0][j] = j;
for (let i = 1; i <= s.length; i++) {
for (let j = 1; j <= t.length; j++) {
const cost = s[i - 1] === t[j - 1] ? 0 : 1;
dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
}
}
return dp[s.length][t.length];
}
function scoreBridgeCallerAgainstEmail_(vmParsed, rawFrom, plainBody) {
const first = String(vmParsed.callerFirstName || '').toLowerCase().replace(/[^a-z]/g, '');
const last = String(vmParsed.callerLastName || '').toLowerCase().replace(/[^a-z]/g, '');
const parts = String(vmParsed.callerFullName || '').toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z]/g, '')).filter(w => w.length >= 2);
const effFirst = first || (parts[0] || '');
const effLast = last || (parts.length > 1 ? parts[parts.length - 1] : '');
if (!effFirst && !effLast) return { matched: false, score: 0, emailAddr: '' };
const fromStr = String(rawFrom || '');
const angle = fromStr.match(/<([^>]+)>/);
const emailAddr = (angle ? angle[1] : fromStr).trim().toLowerCase();
const localPart = (emailAddr.split('@')[0] || '').replace(/[^a-z]/g, '');
const dispTokens = (angle ? fromStr.replace(/<[^>]+>/g, '') : '').toLowerCase().split(/[^a-z]+/).filter(w => w.length >= 2);
const latestTurn = extractLatestEmailTurnOnly_(plainBody || '');
const tailTokens = latestTurn.slice(-650).toLowerCase().split(/[^a-z]+/).filter(w => w.length >= 3);
const tokHit = (target, pool) => {
if (!target || target.length < 2) return false;
return pool.some(tok => tok === target || (target.length >= 5 && tok.length >= 5 && computeBridgeNameEditDist_(target, tok) <= 1));
};
let score = 0;
if (effLast && effLast.length >= 3) {
if (tokHit(effLast, dispTokens)) score += 65;
else if (localPart.includes(effLast)) score += 60;
else if (tokHit(effLast, tailTokens)) score += 55;
}
if (effFirst && effFirst.length >= 3) {
if (tokHit(effFirst, dispTokens)) score += 45;
else if (localPart.includes(effFirst)) score += 40;
else if (tokHit(effFirst, tailTokens)) score += 38;
}
const comp = String(vmParsed.carrierCompany || '').toLowerCase();
const domOk =
(comp.includes('maersk') || comp.includes('pilot')) ? /(?:maersk|pilotdelivers|gorocketshipping|povison|hunterdouglas)/i.test(emailAddr) :
(comp.includes('hub') || comp.includes('nsd')) ? /(?:hubgroup|easo|nonstopdelivery|shipnsd)/i.test(emailAddr) :
comp.includes('efw') ? /efwnow\.com/i.test(emailAddr) :
comp.includes('estes') ? /(?:estesfm|estes-express|efwnow)/i.test(emailAddr) :
comp.includes('ait') ? /aitworldwide\.com/i.test(emailAddr) : true;
if (score >= 38 && domOk) score += 15;
return { matched: score >= 45 && (domOk || score >= 65), score: score, emailAddr: emailAddr };
}
function stageSingleOrderPodFromGmailBridge_(task) {
const rawOrderNo = String(task.orderNum || '').trim();
if (!rawOrderNo) return { ok: false, note: 'Missing orderNum' };
const destFolder = DriveApp.getFolderById(task.targetFolderId);
const folderName = destFolder.getName();
const variants = buildOrderQueryVariants_(rawOrderNo);
if (/^\d{10}$/.test(rawOrderNo)) variants.push(`${rawOrderNo.slice(0, 3)}-${rawOrderNo.slice(3)}`);
if (/^90\d{5}$/.test(rawOrderNo)) { variants.push(`404-${rawOrderNo}`, `403-${rawOrderNo}`, `4${rawOrderNo}`); }
let existingPlaceholder = null;
for (const v of variants) {
const existing = findExistingOrderFileInFolder_(destFolder, v);
if (existing) {
if (!isMissingPodPlaceholderDocFile_(existing)) {
return { ok: true, newlyStaged: false, fileName: existing.getName(), folderName: folderName };
}
if (!existingPlaceholder) existingPlaceholder = existing;
}
}
const cleanTokens = [...new Set(variants.map(v => v.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()).filter(t => t.length >= 6))];
const outName = String(task.outFileName || `${rawOrderNo} - POD.pdf`);
// 1. Search Gmail attachments & extract ONLY that single order's page(s)!
const orClause = variants.slice(0, 8).map(v => `"${v.replace(/"/g, '')}"`).join(' OR ');
const threads = GmailApp.search(`has:attachment (${orClause})`, 0, 15) || [];
const cands = [];
for (const th of threads) {
for (const msg of th.getMessages()) {
const mSubj = String(msg.getSubject() || '');
if (/\b(?:Delivery Costs Report - Invoice #|Remittance Advice)\b/i.test(mSubj)) continue;
const subjAlnum = mSubj.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
const subjHas = cleanTokens.some(t => subjAlnum.includes(t));
let atts = [];
try { atts = msg.getAttachments({ includeInlineImages: false }) || []; } catch (e) {}
for (const att of atts) {
const classified = classifyGmailAttachmentForPodAudit_(att);
if (!classified || classified.kind === 'csv' || !classified.blob) continue;
if (attachmentFilenameBelongsToDifferentOrder_(classified.name, cleanTokens[0])) continue;
const nameAlnum = classified.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
const nameHas = cleanTokens.some(t => nameAlnum.includes(t));
let score = (nameHas ? 110 : 0) + (subjHas && classified.kind === 'pdf' ? 75 : 0);
if (!nameHas && classified.kind === 'pdf' && cleanTokens.some(t => blobContainsOrderTokenFast_(classified.bytes, t))) {
score += 65;
}
if (score >= 55) {
cands.push({ score: score, classified: classified, nameHas: nameHas, msgId: msg.getId() });
}
}
}
}
cands.sort((a, b) => b.score - a.score);
for (const c of cands.slice(0, 4)) {
const extracted = extractSingleOrderPodFromFileOrBlob_(
c.classified.bytes,
c.classified.kind === 'pdf' ? 'application/pdf' : c.classified.blob.getContentType(),
rawOrderNo,
outName,
`BR_GM_${c.msgId}_${c.classified.bytes.length}`,
c.nameHas
);
if (extracted && extracted.blob) {
if (existingPlaceholder) { try { existingPlaceholder.setTrashed(true); } catch (te) {} }
extracted.blob.setName(outName);
const saved = destFolder.createFile(extracted.blob);
return { ok: true, newlyStaged: true, fileName: saved.getName(), folderName: folderName };
}
}
// 2. Fallback: also check Manifest Drive POD Packet folders (`1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40` & `1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy`) + Pilot Hardcopy Drive folders
const extraFolderIds = [
'1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40',
'1wVElEX98bmrQmIs-psA6m7sq7xYW7dgy',
CONFIG.PILOT_HARDCOPY_LOWER_FOLDER_ID,
CONFIG.PILOT_HARDCOPY_NORTH_FOLDER_ID
].filter(Boolean);
for (const fid of extraFolderIds) {
try {
const rootF = DriveApp.getFolderById(fid);
const checkFolders = [rootF];
for (const subN of ['Processed_POD_Packets_Archive', 'Processed']) {
const si = rootF.getFoldersByName(subN);
if (si.hasNext()) checkFolders.unshift(si.next());
}
for (const cf of checkFolders) {
const drvCands = searchDriveFolderForOrderPodCandidates_(cf, rawOrderNo, cleanTokens[0], false);
for (const dc of drvCands.slice(0, 3)) {
const b = dc.file.getBlob().getBytes();
const ext = extractSingleOrderPodFromFileOrBlob_(b, dc.mime, rawOrderNo, outName, `${dc.fileId}_${dc.updatedMs}`, dc.nameHasOrder);
if (ext && ext.blob) {
if (existingPlaceholder) { try { existingPlaceholder.setTrashed(true); } catch (te) {} }
ext.blob.setName(outName);
const saved = destFolder.createFile(ext.blob);
return { ok: true, newlyStaged: true, fileName: saved.getName(), folderName: folderName };
}
}
}
} catch (de) {}
}
if (existingPlaceholder) {
return { ok: true, newlyStaged: false, fileName: existingPlaceholder.getName(), folderName: folderName };
}
// 3. Rich Printable Google Doc fallback when no PDF exists in Gmail or Drive yet!
const manifestNotesBlock = [
`Status: UNABLE TO COMPLETE (${task.isPickup ? 'PICKUP — PRINT ON PICKUP COLOR PAPER' : 'DELIVERY — PRINT ON REGULAR PAPER'})`,
task.truckTab ? `Route / Truck: ${task.truckTab}${task.stopNum ? ' • Stop #' + task.stopNum : ''}${task.driverName ? ' • Driver: ' + task.driverName : ''}` : '',
task.schedDate ? `Last Scheduled Date & Window: ${task.schedDate}${task.timeWindow ? ' (' + task.timeWindow + ')' : ''}${task.confirmedStatus ? ' • Confirmation: ' + task.confirmedStatus : ''}` : '',
task.serviceLevel ? `Checked Service Level: ${task.serviceLevel}` : '',
task.specialInstructions ? `Special Instructions: ${task.specialInstructions}` : '',
task.recentSmsSnippet ? `Recent SMS Log: ${task.recentSmsSnippet}` : ''
].filter(Boolean).join('\n');
const docCreated = createMissingPodGoogleDocInFolder_(destFolder, {
orderNo: rawOrderNo,
isPickup: Boolean(task.isPickup),
serviceLabel: task.serviceLevel || (task.isPickup ? 'Pickup / Return' : 'Delivery'),
matchedAccount: task.account || '',
accountScope: task.account || '',
customerName: task.customerName || '',
customerPhone: task.phone || '',
sentStamp: task.confirmedStatus || 'Unable to Complete on Route',
dtMatch: {
customer: task.customerName || '',
address: task.address || '',
cityState: '',
zip: '',
description: task.description || ''
},
currentEmailBodySnippet: manifestNotesBlock,
sender: task.truckTab ? `Manifest ${task.truckTab}` : 'Daily Manifest',
subject: `Unable to Complete — Order #${rawOrderNo}`
});
return { ok: true, newlyStaged: true, fileName: docCreated.fileName, folderName: folderName };
}
function processManifestGmailBridgeQueue_(logSheet, geminiKey, dtCandidates, myEmail) {
const stats = { pendingChecked: 0, emailsReplied: 0, podsStaged: 0, notes: [] };
if (!CONFIG.MANIFEST_FOLDER_ID) return stats;
let folder = null;
let bridgeFile = null;
let queue = { tasks: {} };
try {
folder = DriveApp.getFolderById(CONFIG.MANIFEST_FOLDER_ID);
const files = folder.getFilesByName('_Manifest_Gmail_Bridge_Queue.json');
if (!files.hasNext()) return stats;
bridgeFile = files.next();
const parsed = JSON.parse(bridgeFile.getBlob().getDataAsString('UTF-8') || '{}');
queue.tasks = (parsed && typeof parsed.tasks === 'object' && parsed.tasks) ? parsed.tasks : {};
} catch (e) {
return stats;
}
const taskKeys = Object.keys(queue.tasks);
if (taskKeys.length === 0) return stats;
const teamSet = new Set((CONFIG.TEAMMATE_EMAILS || []).map(e => e.toLowerCase()));
if (myEmail) teamSet.add(myEmail);
const isTeam = (f) => {
const low = String(f || '').toLowerCase();
return low.includes('@zzzzzsmoving.com') || low.includes('@zsmoving.com') || Array.from(teamSet).some(t => t && low.includes(t));
};
let dirty = false;
const nowStamp = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'MM/dd h:mm a');
for (const tk of taskKeys) {
const task = queue.tasks[tk];
if (!task || task.status !== 'PENDING') continue;
stats.pendingChecked++;
// TASK TYPE A: Unable to Complete Single-POD Staging from Gmail -> Dedicated Unable Folder
if (task.type === 'STAGE_UNABLE_POD') {
try {
const podOut = stageSingleOrderPodFromGmailBridge_(task);
task.status = 'COMPLETED';
task.updatedMs = Date.now();
task.resultNote = podOut.fileName || 'Staged';
dirty = true;
if (podOut.newlyStaged) {
stats.podsStaged++;
stats.notes.push(`📂 Staged Unable POD #${task.orderNum} -> "${podOut.folderName}"`);
}
} catch (pErr) {
Logger.log('Bridge STAGE_UNABLE_POD error: ' + pErr);
}
continue;
}
// TASK TYPE B: Carrier Voicemail -> 2-Day Gmail Search + Caller Name Match -> Complete AI Email Reply
if (task.type === 'CARRIER_VM_EMAIL_REPLY' && task.vmParsed) {
try {
const vmParsed = task.vmParsed;
const orders = Array.isArray(vmParsed.orderNumbers) ? vmParsed.orderNumbers : [];
const allVars = [];
const cleanToks = [];
orders.forEach(o => {
buildOrderQueryVariants_(o).forEach(v => {
if (!allVars.includes(v)) allVars.push(v);
const ct = v.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
if (ct.length >= 6 && !cleanToks.includes(ct)) cleanToks.push(ct);
});
});
if (allVars.length === 0) {
task.status = 'COMPLETED';
task.resultNote = 'No valid order #';
dirty = true;
continue;
}
const orQ = allVars.slice(0, 8).map(v => `"${v.replace(/"/g, '')}"`).join(' OR ');
const threads = GmailApp.search(`newer_than:2d (${orQ})`, 0, 20) || [];
let best = null;
for (const th of threads) {
const msgs = th.getMessages() || [];
const tSubj = String(th.getFirstMessageSubject() || '');
if (/\b(?:Delivery Costs Report - Invoice #|Remittance Advice)\b/i.test(tSubj)) continue;
for (let idx = msgs.length - 1; idx >= 0; idx--) {
const m = msgs[idx];
const mFrom = String(m.getFrom() || '');
if (isTeam(mFrom)) continue;
if (/(?:mailer-daemon|postmaster|alerts@shipnsd\.com|pods@hubgroup\.com|agentemails@pilotdelivers\.com)/i.test(mFrom)) continue;
const mSubj = String(m.getSubject() || '');
const mBody = String(m.getPlainBody() || '').slice(0, 12000);
const alnum = `${mSubj} ${mBody}`.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
if (!cleanToks.some(t => alnum.includes(t))) continue;
const nChk = scoreBridgeCallerAgainstEmail_(vmParsed, mFrom, mBody);
if (!nChk.matched) continue;
let answered = false;
for (let a = idx + 1; a < msgs.length; a++) {
if (isTeam(msgs[a].getFrom())) { answered = true; break; }
}
if (!best || nChk.score > best.score) {
best = { thread: th, msg: m, msgs: msgs, sender: mFrom, senderEmail: nChk.emailAddr, subject: mSubj, body: mBody, answered: answered, score: nChk.score };
}
break;
}
}
if (!best) {
// If voicemail is < 2 hours old, leave PENDING to re-check in case caller sends their email right after leaving the VM
if ((Date.now() - Number(task.vmTs || Date.now())) > 2 * 3600000) {
task.status = 'COMPLETED';
task.replied = false;
task.resultNote = `ℹ️ No matching email from ${vmParsed.callerFullName} in last 2d`;
dirty = true;
}
continue;
}
if (best.answered) {
task.status = 'COMPLETED';
task.replied = false;
task.senderEmail = best.senderEmail;
task.resultNote = `✓ Email "${best.subject.slice(0, 45)}" already answered`;
dirty = true;
continue;
}
// Unanswered matching carrier email! Run full DispatchTrack + Signed Single-Order POD + RingCentral SMS lookup & send complete AI reply!
const allEmailOrders = [...new Set([...orders, ...extractOrderNumbers_(`${best.subject}\n${extractLatestEmailTurnOnly_(best.body)}`)])].slice(0, 12);
const dtRes = lookupOrdersByServiceOrderId_(allEmailOrders, dtCandidates, vmParsed.carrierCompany || 'Auto (All Accounts)', best.sender);
const matches = dtRes.matches || [];
const podWanted = Boolean(vmParsed.podRequested) || isPodRequested_(`${best.subject}\n${best.body}`) || matches.some(m => isOrderDeliveredInDispatchTrack_(m));
let podBlobs = [];
let podNote = '';
if (podWanted && matches.length > 0) {
const pOut = downloadPodAttachmentsFromMatches_(matches, { verifySignature: true });
podBlobs = pOut.blobs || [];
podNote = pOut.note || '';
}
const dtLines = matches.map(m =>
`Order #${m.orderNo} (${formatPartnerFacingAccount_(m.matchedAccount)}): Status=${m.status} | Date=${m.scheduleDate || 'Unscheduled'} | Window=${m.timeWindow || 'N/A'} | Customer=${m.customer || 'N/A'} | PODs Attached=${podBlobs.length > 0 ? 'YES' : 'NO'}`
);
const rcEnrich = enrichUnscheduledOrdersWithRingCentralSms_(allEmailOrders, matches, best.body, {
accountScope: vmParsed.carrierCompany || '',
allowProactiveSms: false
});
const fullDtContext = [
dtLines.length > 0 ? dtLines.join('\n') : 'No matching orders found in our 11 DispatchTrack accounts.',
podBlobs.length > 0 ? `POD ATTACHMENTS STATUS: ${podBlobs.length} verified signed POD file(s) ARE ATTACHED to this reply!` : '',
rcEnrich.contextBlock || ''
].filter(Boolean).join('\n\n');
const intent = classifyIncomingEmailIntent_(best.sender, '', best.subject, best.body, allEmailOrders, podWanted, vmParsed.carrierCompany || '');
const replyTxt = callGeminiForReply_(
geminiKey,
best.sender,
best.subject,
best.body,
`Caller ${vmParsed.callerFullName} (${vmParsed.carrierCompany}) also left a voicemail about Order #${orders.join(', ')} (${vmParsed.inquirySummary || ''}). Briefly acknowledge their voicemail & email and answer completely.`,
fullDtContext,
intent,
vmParsed.carrierCompany || '',
{ sendCompleteAI: true }
);
const fullReply = sanitizePartnerEmailReply_(replyTxt, true) + CONFIG.SIGNATURE;
const isCoPilot = best.senderEmail.includes('copilot_noreply@maersk.com');
const replyOpts = buildSafeReplyOptions_(
best.msg,
best.msgs,
myEmail,
podBlobs,
isCoPilot ? ['dtw_plt@maersk.com', 'anita.barrios@maersk.com', 'copilot_noreply@maersk.com'] : []
);
if (isCoPilot) {
const cleanSubj = /^re:/i.test(best.subject) ? best.subject : `Re: ${best.subject}`;
GmailApp.sendEmail('dtw_PLT@maersk.com, anita.barrios@maersk.com', cleanSubj, fullReply, replyOpts);
} else {
best.msg.reply(fullReply, replyOpts);
}
try { best.thread.markRead(); } catch (e) {}
if (logSheet) {
logAction_(
logSheet,
AUTO-SENT (VM BRIDGE)',
'📼📧 Carrier VM Match',
best.sender,
best.subject,
allEmailOrders.join(', '),
vmParsed.carrierCompany || '—',
matches[0] ? `${matches[0].status} (${matches[0].scheduleDate || 'TBD'})` : 'Checked DT',
podBlobs.length,
best.msg.getId(),
fullReply.slice(0, 600),
`Matched Carrier Voicemail from ${vmParsed.callerFullName} | ${podNote}`,
best.thread.getId()
);
}
let vmMarkedRead = false;
if (task.vmId) {
try {
vmMarkedRead = markEmailResponderRcMessageRead_(task.vmId);
} catch (vmRdErr) {}
}
task.status = 'COMPLETED';
task.replied = true;
task.vmMarkedRead = vmMarkedRead;
task.senderEmail = best.senderEmail;
task.allFinished = matches.length > 0 && matches.every(m => isOrderDeliveredInDispatchTrack_(m));
task.dtSummary = matches[0] ? `${matches[0].status}: ${matches[0].scheduleDate || 'Pending'}` : 'Replied';
task.resultNote = `📧 [${nowStamp}] Sent Complete AI Email Reply${podBlobs.length > 0 ? ' (+ ' + podBlobs.length + ' POD)' : ''}`;
task.updatedMs = Date.now();
dirty = true;
stats.emailsReplied++;
stats.notes.push(`📧 Replied to ${vmParsed.callerFullName} (${best.senderEmail}) for Order #${allEmailOrders.join(', ')}`);
} catch (vmBrErr) {
Logger.log('Bridge CARRIER_VM_EMAIL_REPLY error: ' + vmBrErr);
}
}
}
if (dirty && bridgeFile) {
try {
bridgeFile.setContent(JSON.stringify({ updatedIso: new Date().toISOString(), tasks: queue.tasks }, null, 2));
} catch (wErr) {}
}
return stats;
}
// ============================================================================
// INTERACTIVE POD PRINT SELECTOR POPUP (REGULAR PODs vs. PICKUP PODs)
// Shows exact counts of Regular vs. Pickup PODs for loading colored printer paper,
// lets you check individual PODs or Select All per folder, merges selected PODs
// via pdf-lib into crisp print batches, and optionally moves printed files to Printed_Archive!
// ============================================================================
function getPodPrintFolderPairByMode_(queueMode) {
const mode = String(queueMode || 'EMAIL_QUEUE').trim().toUpperCase();
if (mode === 'EMAIL_QUEUE') {
return {
mode: 'EMAIL_QUEUE',
titleLabel: 'Unscheduled Email PODs & Pickups to Print',
regularFolderId: '1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG',
pickupFolderId: '1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q'
};
}
return {
mode: 'UNABLE',
titleLabel: 'Manifest Unable to Complete PODs & Pickups',
regularFolderId: '13Ri5zA6E1XjluQDYkYXUdbfYpDFLHEfe',
pickupFolderId: '1xSF13ahwBr8f0r1TQ7RXMdLgtqPIHcg-'
};
}
function listPrintableFilesInDriveFolder_(folderId, kindLabel) {
const items = [];
let folderName = kindLabel === 'PICKUP' ? 'Pickup PODs' : 'Regular PODs';
let folderUrl = '#';
const tz = CONFIG.TIMEZONE || 'America/Detroit';
try {
const folder = DriveApp.getFolderById(folderId);
folderName = folder.getName();
folderUrl = folder.getUrl();
const iter = folder.getFiles();
while (iter.hasNext() && items.length < 150) {
const f = iter.next();
if (f.isTrashed()) continue;
const name = String(f.getName() || '').trim();
if (!name || name.startsWith('_')) continue;
const mime = String(f.getMimeType() || '').toLowerCase();
let badge = 'FILE';
if (mime.includes('pdf') || name.toLowerCase().endsWith('.pdf')) badge = 'PDF';
else if (mime.includes('google-apps.document')) badge = 'DOC';
else if (mime.startsWith('image/')) badge = 'IMG';
else if (mime.includes('text') || name.toLowerCase().endsWith('.txt')) badge = 'TXT';
else continue;
const updatedDate = f.getLastUpdated() || f.getDateCreated();
const updatedMs = updatedDate ? updatedDate.getTime() : 0;
const dateLabel = updatedDate ? Utilities.formatDate(updatedDate, tz, 'MM/dd h:mm a') : '';
const sizeKb = Math.max(1, Math.round((f.getSize() || 1024) / 1024));
items.push({
fileId: f.getId(),
name: name,
mime: mime,
badge: badge,
kind: kindLabel,
updatedMs: updatedMs,
dateLabel: dateLabel,
sizeKb: sizeKb,
viewUrl: f.getUrl()
});
}
items.sort((a, b) => b.updatedMs - a.updatedMs);
} catch (err) {
Logger.log('listPrintableFilesInDriveFolder_ error (' + folderId + '): ' + err);
}
return {
folderId: folderId,
folderName: folderName,
folderUrl: folderUrl,
files: items
};
}
function loadPodPrintQueuesDataStep(queueMode) {
const pair = getPodPrintFolderPairByMode_(queueMode);
const regularData = listPrintableFilesInDriveFolder_(pair.regularFolderId, 'REGULAR');
const pickupData = listPrintableFilesInDriveFolder_(pair.pickupFolderId, 'PICKUP');
return {
mode: pair.mode,
titleLabel: pair.titleLabel,
regular: regularData,
pickup: pickupData
};
}
function fetchSinglePodFileForPrintingStep(fileId) {
const cleanId = String(fileId || '').trim();
if (!cleanId) throw new Error('Missing fileId');
const file = DriveApp.getFileById(cleanId);
const name = String(file.getName() || 'POD');
const mime = String(file.getMimeType() || '').toLowerCase();
if (mime.includes('google-apps.document')) {
try {
const pdfBlob = file.getAs('application/pdf');
return {
fileId: cleanId,
name: name,
format: 'pdf',
base64: Utilities.base64Encode(pdfBlob.getBytes())
};
} catch (gAsErr) {
const expRes = UrlFetchApp.fetch(
`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(cleanId)}/export?mimeType=application/pdf`,
{ method: 'get', headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }, muteHttpExceptions: true }
);
if (expRes.getResponseCode() === 200) {
return {
fileId: cleanId,
name: name,
format: 'pdf',
base64: Utilities.base64Encode(expRes.getContent())
};
}
throw gAsErr;
}
}
if (mime.includes('pdf') || name.toLowerCase().endsWith('.pdf')) {
return {
fileId: cleanId,
name: name,
format: 'pdf',
base64: Utilities.base64Encode(file.getBlob().getBytes())
};
}
if (mime.startsWith('image/')) {
const blob = file.getBlob();
const isPng = mime.includes('png') || name.toLowerCase().endsWith('.png');
return {
fileId: cleanId,
name: name,
format: isPng ? 'png' : 'jpg',
base64: Utilities.base64Encode(blob.getBytes())
};
}
const txtContent = file.getBlob().getDataAsString('UTF-8');
return {
fileId: cleanId,
name: name,
format: 'txt',
text: txtContent
};
}
function archivePrintedPodFilesStep(itemsToArchive) {
const list = Array.isArray(itemsToArchive) ? itemsToArchive : [];
let movedCount = 0;
const archiveSubCache = {};
for (const entry of list) {
if (!entry || !entry.fileId || !entry.parentFolderId) continue;
try {
const pId = String(entry.parentFolderId).trim();
if (!archiveSubCache[pId]) {
const parentFolder = DriveApp.getFolderById(pId);
const subIter = parentFolder.getFoldersByName('Printed_Archive');
archiveSubCache[pId] = subIter.hasNext() ? subIter.next() : parentFolder.createFolder('Printed_Archive');
}
const file = DriveApp.getFileById(String(entry.fileId).trim());
file.moveTo(archiveSubCache[pId]);
movedCount++;
} catch (mvErr) {
Logger.log('archivePrintedPodFilesStep note: ' + mvErr);
}
}
return { ok: true, movedCount: movedCount };
}
function showSelectAndPrintPodsModal() {
const initData = loadPodPrintQueuesDataStep('EMAIL_QUEUE');
const safeInitJson = JSON.stringify(initData).replace(/<\//g, '<\\/');
const html = `<!DOCTYPE html>
<html>
<head>
<base target="_top">
<script src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"></script>
<style>
* { box-sizing: border-box; }
body {
font-family: 'Google Sans', Roboto, Arial, sans-serif;
margin: 0; padding: 14px 16px; background: #f1f5f9; color: #0f172a; font-size: 13px;
}
.top-bar {
background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
color: #fff; border-radius: 12px; padding: 12px 15px; margin-bottom: 10px;
display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
}
.top-title { font-size: 16px; font-weight: 800; margin: 0 0 2px 0; }
.top-sub { font-size: 11.5px; color: #cbd5e1; margin: 0; }
.mode-pills { display: flex; gap: 6px; align-items: center; }
.mode-btn {
border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.1);
color: #e2e8f0; padding: 6px 11px; border-radius: 999px; font-size: 11.5px;
font-weight: 700; cursor: pointer;
}
.mode-btn.active { background: #ffffff; color: #1e3a8a; border-color: #ffffff; }
.paper-grid {
display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 9px;
}
.paper-card {
border-radius: 11px; padding: 11px 14px; display: flex; justify-content: space-between;
align-items: center; border: 2px solid transparent;
}
.paper-reg { background: #eff6ff; border-color: #93c5fd; }
.paper-pkp { background: #fef3c7; border-color: #fcd34d; }
.paper-lbl { font-size: 11.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.3px; }
.paper-reg .paper-lbl { color: #1d4ed8; }
.paper-pkp .paper-lbl { color: #b45309; }
.paper-big { font-size: 21px; font-weight: 900; margin-top: 2px; color: #0f172a; }
.paper-sub { font-size: 11.5px; color: #475569; font-weight: 600; margin-top: 2px; }
.guide-strip {
background: #ffffff; border: 1px solid #cbd5e1; border-radius: 9px;
padding: 8px 12px; margin-bottom: 10px; font-size: 12px; color: #1e293b;
display: flex; justify-content: space-between; align-items: center; gap: 10px;
}
.cols-grid {
display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 10px;
}
.folder-col {
background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 11px;
display: flex; flex-direction: column; height: 320px; overflow: hidden;
}
.folder-hdr {
padding: 9px 12px; border-bottom: 1px solid #e2e8f0;
display: flex; justify-content: space-between; align-items: center; gap: 6px;
}
.folder-hdr.reg { background: #f8fbff; }
.folder-hdr.pkp { background: #fffbeb; }
.f-title { font-size: 13px; font-weight: 800; color: #0f172a; }
.f-actions { display: flex; gap: 5px; align-items: center; }
.mini-btn {
padding: 4px 8px; font-size: 11px; font-weight: 700; border-radius: 6px;
border: 1px solid #cbd5e1; background: #fff; color: #334155; cursor: pointer;
text-decoration: none;
}
.mini-btn:hover { background: #f1f5f9; }
.file-scroll { flex: 1; overflow-y: auto; padding: 6px 8px; }
.pod-item {
display: flex; align-items: flex-start; gap: 8px; padding: 7px 8px;
border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 5px;
cursor: pointer; transition: background 0.12s, border-color 0.12s;
}
.pod-item:hover { background: #f8fafc; border-color: #94a3b8; }
.pod-item.checked-reg { background: #eff6ff; border-color: #93c5fd; }
.pod-item.checked-pkp { background: #fffbeb; border-color: #fcd34d; }
.pod-item input { width: 16px; height: 16px; margin-top: 2px; cursor: pointer; flex-shrink: 0; }
.pod-info { flex: 1; min-width: 0; }
.pod-name { font-size: 12.2px; font-weight: 700; color: #0f172a; word-break: break-word; line-height: 1.3; }
.pod-meta { font-size: 11px; color: #64748b; margin-top: 2px; display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.type-pill {
font-size: 10px; font-weight: 800; padding: 1px 5px; border-radius: 4px;
background: #e2e8f0; color: #334155;
}
.empty-box { text-align: center; color: #64748b; padding: 36px 14px; font-size: 12.5px; }
.footer-bar {
background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 11px;
padding: 10px 13px; display: flex; justify-content: space-between; align-items: center;
gap: 8px; flex-wrap: wrap;
}
.print-btns { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.btn {
padding: 9px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 800;
cursor: pointer; border: 1px solid #cbd5e1; background: #ffffff; color: #1e293b;
}
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-reg { background: #1d4ed8; color: #ffffff; border-color: #1d4ed8; }
.btn-reg:hover:not(:disabled) { background: #1e40af; }
.btn-pkp { background: #d97706; color: #ffffff; border-color: #d97706; }
.btn-pkp:hover:not(:disabled) { background: #b45309; }
.btn-arch { background: #059669; color: #ffffff; border-color: #059669; }
.btn-arch:hover:not(:disabled) { background: #047857; }
#progStrip {
display: none; margin-top: 8px; padding: 8px 12px; border-radius: 8px;
background: #1e293b; color: #f8fafc; font-size: 12px; font-weight: 700;
}
</style>
</head>
<body>
<div class="top-bar">
<div>
<div class="top-title">🖨️ Select &amp; Print PODs (Regular vs. Pickup Paper Guide)</div>
<div class="top-sub" id="queueSubtitle">Loading folders...</div>
</div>
<div class="mode-pills">
<button type="button" class="mode-btn" id="modeUnableBtn" onclick="switchQueueMode('UNABLE')">🚨 Unable to Complete PODs</button>
<button type="button" class="mode-btn" id="modeEmailBtn" onclick="switchQueueMode('EMAIL_QUEUE')">📧 Unscheduled PODs to Print</button>
<button type="button" class="mode-btn" onclick="reloadCurrentQueue()">🔄 Refresh</button>
</div>
</div>
<div class="paper-grid">
<div class="paper-card paper-reg">
<div>
<div class="paper-lbl">📄 Regular Delivery PODs (Regular Paper)</div>
<div class="paper-big" id="regCountBig">0 Selected / 0 Total</div>
<div class="paper-sub" id="regFolderNameSub">Folder: —</div>
</div>
<button type="button" class="btn btn-reg" id="topPrintRegBtn" onclick="printBatch('REGULAR')">🖨️ Print Regular (0)</button>
</div>
<div class="paper-card paper-pkp">
<div>
<div class="paper-lbl">🔄 Pickup PODs (Pickup Colored Paper)</div>
<div class="paper-big" id="pkpCountBig">0 Selected / 0 Total</div>
<div class="paper-sub" id="pkpFolderNameSub">Folder: —</div>
</div>
<button type="button" class="btn btn-pkp" id="topPrintPkpBtn" onclick="printBatch('PICKUP')">🖨️ Print Pickups (0)</button>
</div>
</div>
<div class="guide-strip">
<span id="paperInstructionText">Select the PODs you want to print below. Load Regular paper for Regular PODs and Pickup color paper for Pickup PODs.</span>
<div style="display:flex;gap:6px;flex-shrink:0;">
<button type="button" class="mini-btn" onclick="toggleAllBoth(true)">☑️ Select All</button>
<button type="button" class="mini-btn" onclick="toggleAllBoth(false)">☐ Clear All</button>
</div>
</div>
<div class="cols-grid">
<div class="folder-col">
<div class="folder-hdr reg">
<span class="f-title" id="regHdrTitle">📄 Regular PODs (0)</span>
<div class="f-actions">
<button type="button" class="mini-btn" onclick="toggleKind('REGULAR', true)">Select All</button>
<button type="button" class="mini-btn" onclick="toggleKind('REGULAR', false)">Clear</button>
<a class="mini-btn" id="regDriveLink" href="#" target="_blank" rel="noopener">↗ Folder</a>
</div>
</div>
<div class="file-scroll" id="regListWrap"></div>
</div>
<div class="folder-col">
<div class="folder-hdr pkp">
<span class="f-title" id="pkpHdrTitle">🔄 Pickup PODs (0)</span>
<div class="f-actions">
<button type="button" class="mini-btn" onclick="toggleKind('PICKUP', true)">Select All</button>
<button type="button" class="mini-btn" onclick="toggleKind('PICKUP', false)">Clear</button>
<a class="mini-btn" id="pkpDriveLink" href="#" target="_blank" rel="noopener">↗ Folder</a>
</div>
</div>
<div class="file-scroll" id="pkpListWrap"></div>
</div>
</div>
<div class="footer-bar">
<div class="print-btns">
<button type="button" class="btn btn-reg" id="botPrintRegBtn" onclick="printBatch('REGULAR')">🖨️ Print Selected Regular PODs</button>
<button type="button" class="btn btn-pkp" id="botPrintPkpBtn" onclick="printBatch('PICKUP')">🖨️ Print Selected Pickup PODs</button>
<button type="button" class="btn btn-arch" id="archiveSelectedBtn" onclick="archiveSelectedNow()" title="Moves checked PODs into a Printed_Archive subfolder so they don't show up as unprinted tomorrow">✅ Move Selected to "Printed" Archive</button>
</div>
<button type="button" class="btn" onclick="google.script.host.close()">Close</button>
</div>
isChargeScenario: true,
podOrders: podOrders,
chargeOrders: chargeOrders,
allActionOrders: allActionOrders,
mixedPodAndCharge: podOrders.length > 0 && (chargeOrders.length > 0 || wholeDayBatchRequested),
wholeDayBatchRequested: wholeDayBatchRequested,
wholeDayOnly: wholeDayBatchRequested && chargeOrders.length === 0 && podOrders.length === 0,
wholeDayDatesLabel: wholeDayDatesLabel,
proTypoUpdates: proTypoUpdates,
regionHintsByPro: regionHintsByPro,
zeroChargeCheckPros: zeroChargeCheckPros
};
}
/**
* Orchestrates the full Laura Pre-Invoice Charge workflow for `checkAndRespondToEmails()`
* and `testEmailReplyInAiStudio()`, returning both the structured prompt context block
* for Gemini and the transparent audit trail for `Reply_Log` Col L (`Diagnostics / Notes`).
*/
function runLauraPreInvoiceChargeWorkflow_(lauraSpec, dtMatchesByPro, opts) {
const spec = lauraSpec || { podOrders: [], chargeOrders: [], proTypoUpdates: [], regionHintsByPro: {}, zeroChargeCheckPros: new Set() };
const promptLines = ['=== PRE-INVOICE PILOT & NORTH ZONE CHARGE CALCULATOR RESULTS (AUTHORITATIVE) ==='];
const auditParts = [];
const shortParts = [];
if (spec.podOrders && spec.podOrders.length > 0) {
promptLines.push(`REQUESTED POD PROs (Handled via email attachments): ${spec.podOrders.join(', ')}`);
}
if (spec.proTypoUpdates && spec.proTypoUpdates.length > 0) {
for (const u of spec.proTypoUpdates) {
const msg = `[PRO NUMBER UPDATE NOTED: ${u.wrongPro} -> ${u.rightPro} — confirm updated on invoice/costs sheet]`;
promptLines.push(`PRO TYPO CORRECTION REQUEST: ${msg}`);
auditParts.push(`PRO Update: ${u.wrongPro} -> ${u.rightPro}`);
shortParts.push(`Update ${u.wrongPro}->${u.rightPro}`);
}
}
if (spec.wholeDayBatchRequested) {
const batchPlaceholder = `[RUN & SEND DELIVERY COSTS REPORT FOR REQUESTED DATE(S): ${spec.wholeDayDatesLabel || 'Requested Date(s)'}]`;
promptLines.push(`WHOLE-DAY BATCH COSTS REQUEST (DO NOT GUESS INDIVIDUAL ORDERS — INCLUDE THIS PLACEHOLDER): ${batchPlaceholder}`);
auditParts.push(`Whole-Day Batch Guardrail: ${spec.wholeDayDatesLabel || 'Requested Date'}`);
shortParts.push(`Batch Costs (${spec.wholeDayDatesLabel || 'Date'})`);
}
if (spec.chargeOrders && spec.chargeOrders.length > 0) {
const calcRes = calculatePreInvoiceChargesForPros_(spec.chargeOrders, dtMatchesByPro || {}, {
excludeThreadId: (opts && opts.excludeThreadId) || '',
regionHintsByPro: spec.regionHintsByPro || {},
zeroChargeCheckPros: spec.zeroChargeCheckPros || new Set()
});
if (calcRes.tariffSources) {
promptLines.push(`LIVE TARIFF & FSC BENCHMARK SOURCES: ${calcRes.tariffSources}`);
}
promptLines.push('EXACT PER-PRO CHARGE LINES TO USE IN DRAFT REPLY:');
for (const item of calcRes.items) {
promptLines.push(`• ${item.draftLine}`);
auditParts.push(item.auditNote);
shortParts.push(item.shortSummary);
}
}
return {
promptContextBlock: promptLines.join('\n'),
auditLogNotes: auditParts.join(' || '),
shortStatusSummary: shortParts.slice(0, 5).join('; ') + (shortParts.length > 5 ? ` (+${shortParts.length - 5} more)` : '')
};
}
// ============================================================================
// STAGE 1 & STAGE 3: GOOGLE DRIVE INVOICE SCANNER & LIVE BOTTOM-TAB TARIFF READER
// ============================================================================
function resolvePilotInvoiceFolder_(folderIdOverride, folderName) {
const cleanId = String(folderIdOverride || '').trim();
if (cleanId) {
try { return DriveApp.getFolderById(cleanId); } catch (e) {}
}
try {
const iter = DriveApp.getFoldersByName(String(folderName || '').trim());
let bestFolder = null;
let bestTime = -1;
while (iter.hasNext()) {
const f = iter.next();
if (f.isTrashed()) continue;
const t = f.getLastUpdated() ? f.getLastUpdated().getTime() : 0;
if (t > bestTime) {
bestTime = t;
bestFolder = f;
}
}
return bestFolder;
} catch (e) {
Logger.log(`resolvePilotInvoiceFolder_ (${folderName}) error: ${e}`);
return null;
}
}
/**
* Collects Google Sheets invoice files (`Pilot ... Invoice XXXX`) from root + `2025`/`2026`/`2027`
* + monthly subfolders (matching `collectMonthlyInvoiceFiles_` in both Pilot Invoice scripts)
* and sorts newest-first by Invoice # descending, then lastUpdated descending!
*/
function collectPilotInvoiceSpreadsheets_(rootFolder, parityFilter) {
if (!rootFolder) return [];
const seenIds = new Set();
const list = [];
const scanFolder = (folder) => {
try {
const files = folder.getFilesByType(MimeType.GOOGLE_SHEETS);
while (files.hasNext()) {
const f = files.next();
if (f.isTrashed()) continue;
const fid = f.getId();
if (seenIds.has(fid)) continue;
const name = f.getName();
const m = name.match(/Pilot.*Invoice\s*(\d+)/i);
if (!m) continue;
const invNum = parseInt(m[1], 10);
if (typeof parityFilter === 'number' && !isNaN(invNum) && (invNum % 2 !== parityFilter)) {
continue;
}
seenIds.add(fid);
list.push({
file: f,
id: fid,
name: name,
invNum: isNaN(invNum) ? 0 : invNum,
updatedMs: f.getLastUpdated() ? f.getLastUpdated().getTime() : 0
});
}
} catch (e) {}
};
scanFolder(rootFolder);
try {
const subFolders = rootFolder.getFolders();
while (subFolders.hasNext()) {
const sub = subFolders.next();
if (sub.isTrashed()) continue;
const subName = sub.getName().trim();
if (/^(2025|2026|2027|2028)$/i.test(subName)) {
scanFolder(sub);
const monthFolders = sub.getFolders();
while (monthFolders.hasNext()) {
const mf = monthFolders.next();
if (!mf.isTrashed()) scanFolder(mf);
}
} else if (/202[5678]/.test(subName)) {
scanFolder(sub);
}
}
} catch (e) {}
list.sort((a, b) => (b.invNum !== a.invNum ? b.invNum - a.invNum : b.updatedMs - a.updatedMs));
return list;
}
function findDeliveryInvoiceTabInWorkbook_(ss) {
const sheets = ss.getSheets();
const exact = ss.getSheetByName(ss.getName().trim());
if (exact) return exact;
return sheets.find(s => {
const n = s.getName().toLowerCase();
return n.includes('invoice') && !n.includes('template') && !n.includes('tariff') && !n.includes('fsc');
}) || sheets[0];
}
function parsePilotCurrencyNum_(rawVal) {
if (typeof rawVal === 'number') return isNaN(rawVal) ? NaN : rawVal;
const s = String(rawVal === null || rawVal === undefined ? '' : rawVal).trim();
if (!s) return NaN;
const cleaned = s.replace(/[^0-9.-]/g, '');
if (!cleaned) return NaN;
const n = parseFloat(cleaned);
return isNaN(n) ? NaN : n;
}
function parsePilotFlexibleDate_(rawDateVal) {
if (!rawDateVal) return null;
if (rawDateVal instanceof Date && !isNaN(rawDateVal.getTime())) {
return new Date(rawDateVal.getFullYear(), rawDateVal.getMonth(), rawDateVal.getDate());
}
const str = String(rawDateVal).trim();
if (!str) return null;
const parts = str.split(/[-\/]/);
if (parts.length === 3) {
if (parts[0].length === 4) {
return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}
const yr = parts[2].length === 2 ? 2000 + Number(parts[2]) : Number(parts[2]);
return new Date(yr, Number(parts[0]) - 1, Number(parts[1]));
}
const d = new Date(str);
return isNaN(d.getTime()) ? null : d;
}
/**
* Normalizes a Pilot / Maersk service string into one of the 4 exact tariff billing tiers:
*  - `'Pickup'`
*  - `'White Glove'`
*  - `'Drop'` (ONLY when explicitly `'DROP'`, `'NO SIGNATURE REQUIRED'` / `'NSR'`, or conditional `'DROP/LEAVE WITHOUT SIGNATURE'` —
*    and NEVER when prohibited like `"DO NOT LEAVE / DO NOT DROP"`!)
*  - `'Signature Required'` (DEFAULT whenever `"NO SIGNATURE REQUIRED"` or `"drop without signature"` is NOT present —
*    note that `"HOME DELIVERY - BASIC"` / `"BSR"` WITHOUT `"NO SIGNATURE REQUIRED"` is STILL `'Signature Required'`!)
*/
function hasExplicitNoSignatureDropAuthorization_(text) {
const s = String(text || '').trim().toUpperCase();
if (!s) return false;
// Reject explicit prohibitions ("DO NOT DROP", "DO NOT LEAVE", "MUST NOT LEAVE UNATTENDED", "NEVER LEAVE WITHOUT SIGNATURE")
if (/\b(?:DO\s+NOT|DON'?T|NEVER|CANNOT|CAN'?T|MUST\s+NOT)\s+(?:DROP|LEAVE|RELEASE|DELIVER)\b/.test(s) ||
/\bDO\s+NOT\s+LEAVE\s+UNATTENDED\b/.test(s)) {
return false;
}
// 1. Explicit "NO SIGNATURE REQUIRED" / "NO SIG REQUIRED" / "NSR"
if (/\b(?:NO\s+SIG(?:NATURE)?\s+REQ(?:UIRED)?|NSR)\b/.test(s)) {
return true;
}
// 2. Conditional drop authorization in Special Instructions:
//    e.g. "if customer is not home, you can drop without signature", "ok to leave without a signature", "drop no sig"
if (/\b(?:DROP|LEAVE|RELEASE|DELIVER)\b[^.\n]{0,55}\b(?:WITHOUT|W\/O|NO)\s+(?:A\s+)?SIG(?:NATURE)?\b/.test(s)) {
return true;
}
if (/\bNOT\s+(?:AT\s+)?HOME\b[^.\n]{0,65}\b(?:CAN|OK(?:AY)?\s+TO|MAY)?\s*(?:DROP|LEAVE)\b/.test(s)) {
return true;
}
return false;
}
function normalizePilotFourStampService_(raw) {
const s = String(raw || '').trim().toUpperCase();
if (!s) return 'Signature Required';
if (s === 'DROP' || s === 'DRP') return 'Drop';
if (s === 'PICKUP' || s === 'PU') return 'Pickup';
if (s === 'WHITE GLOVE' || s === 'WG') return 'White Glove';
if (s === 'SIGNATURE REQUIRED') return 'Signature Required';
if (/\b(?:PICKUP|PICK\s*UP|PICK-UP|CUSTOMER\s*RETURNS?|AMAZON(?:\.COM)?\s*-?\s*RETURNS?)\b/.test(s)) {
return 'Pickup';
}
if (/\b(?:WHITE\s*GLOVE|WHITEGLOVE|WGA|DELUXE|PREMIER|2[- ]*MAN|TWO[- ]*MAN|NUSTEP|ROOM[- ]*OF[- ]*CHOICE|UNPACK|DEBRIS\s*REMOVAL|FULL\s*ASSEMBLY)\b/.test(s)) {
return 'White Glove';
}
if (hasExplicitNoSignatureDropAuthorization_(s)) {
return 'Drop';
}
return 'Signature Required';
}
/**
* STAGE 1: Scans the newest `CONFIG.RECENT_INVOICE_CHECK_COUNT` (4) weekly invoices in
* `Pilot Invoices` (Lower MI) and `Pilot North Invoices` (North/TVC) and builds a fast lookup
* map by normalized PRO/HAWB number (cached for 15 minutes in ScriptCache + memoized per run).
*/
function loadRecentPilotInvoiceIndex_() {
if (PILOT_RECENT_BILLED_MEMO_) return PILOT_RECENT_BILLED_MEMO_;
const cache = CacheService.getScriptCache();
try {
const cachedJson = cache.get('PILOT_RECENT_BILLED_INDEX_V11');
if (cachedJson) {
PILOT_RECENT_BILLED_MEMO_ = JSON.parse(cachedJson);
return PILOT_RECENT_BILLED_MEMO_;
}
} catch (e) {}
const byPro = {};
const checkedFiles = [];
const checkCount = CONFIG.RECENT_INVOICE_CHECK_COUNT || 4;
const scanInvoiceList = (entries, defaultRegion) => {
for (const meta of entries.slice(0, checkCount)) {
try {
const ss = SpreadsheetApp.openById(meta.id);
const sheet = findDeliveryInvoiceTabInWorkbook_(ss);
if (!sheet) continue;
const lastRow = sheet.getLastRow();
if (lastRow < 9) continue;
let invNumStr = String(meta.invNum || '');
try {
const h3 = String(sheet.getRange('H3').getDisplayValue() || '').trim();
const i3 = String(sheet.getRange('I3').getDisplayValue() || '').trim();
if (/^\#?\d{3,6}$/.test(i3)) invNumStr = i3.replace(/^#/, '');
else if (/^\#?\d{3,6}$/.test(h3)) invNumStr = h3.replace(/^#/, '');
} catch (he) {}
const hdrRow = sheet.getRange(8, 2, 1, 12).getDisplayValues()[0].map(h => String(h || '').toLowerCase());
const isNorthLayout = hdrRow.some(h => h.includes('zone')) || defaultRegion === 'NORTH';
const numRows = lastRow - 8;
const width = isNorthLayout ? 11 : 12;
const vals = sheet.getRange(9, 2, numRows, width).getValues();
checkedFiles.push(`#${invNumStr}`);
for (let i = 0; i < vals.length; i++) {
const row = vals[i];
const colBStr = String(row[0] || '').trim().toLowerCase();
if (colBStr.includes('total') || colBStr.includes('summary')) break;
const rawPro = String(row[1] || '').trim();
if (!rawPro || rawPro.toLowerCase().includes('shipment')) continue;
const proKey = rawPro.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
if (!proKey) continue;
const dObj = parsePilotFlexibleDate_(row[0]);
const dateFmt = dObj ? Utilities.formatDate(dObj, CONFIG.TIMEZONE, 'MM-dd-yyyy') : String(row[0] || '').trim();
let rec = null;
if (isNorthLayout) {
// North B:L (11 cols): [0]Date, [1]ShipNo, [2]Consignee, [3]City, [4]ZIP, [5]Zone, [6]Weight, [7]Service, [8]Base, [9]Fuel, [10]Total
const base = parsePilotCurrencyNum_(row[8]);
const fuel = parsePilotCurrencyNum_(row[9]);
const tot = parsePilotCurrencyNum_(row[10]);
if (isNaN(base) && isNaN(tot)) continue;
rec = {
proNo: rawPro,
invoiceNum: invNumStr,
fileName: meta.name,
region: 'NORTH',
rowNumber: 9 + i,
deliveryDate: dateFmt,
consignee: String(row[2] || '').trim(),
city: String(row[3] || '').trim(),
zip: String(row[4] || '').trim(),
zone: String(row[5] || '').trim(),
miles: null,
weightLbs: Number(row[6]) || 0,
serviceLevel: String(row[7] || '').trim() || 'Signature Required',
baseCharge: isNaN(base) ? 0 : Math.round(base * 100) / 100,
fuelCharge: isNaN(fuel) ? 0 : Math.round(fuel * 100) / 100,
totalCharge: !isNaN(tot) ? Math.round(tot * 100) / 100 : Math.round(((base || 0) + (fuel || 0)) * 100) / 100
};
} else {
// Lower B:M (12 cols): [0]Date, [1]ShipNo, [2]Consignee, [3]Address, [4]City, [5]ZIP, [6]Miles, [7]Weight, [8]Service, [9]Base, [10]Fuel, [11]Total
const base = parsePilotCurrencyNum_(row[9]);
const fuel = parsePilotCurrencyNum_(row[10]);
const tot = parsePilotCurrencyNum_(row[11]);
if (isNaN(base) && isNaN(tot)) continue;
rec = {
proNo: rawPro,
invoiceNum: invNumStr,
fileName: meta.name,
region: 'LOWER',
rowNumber: 9 + i,
deliveryDate: dateFmt,
consignee: String(row[2] || '').trim(),
address: String(row[3] || '').trim(),
city: String(row[4] || '').trim(),
zip: String(row[5] || '').trim(),
zone: '',
miles: Number(row[6]) || 0,
weightLbs: Number(row[7]) || 0,
serviceLevel: String(row[8] || '').trim() || 'Signature Required',
baseCharge: isNaN(base) ? 0 : Math.round(base * 100) / 100,
fuelCharge: isNaN(fuel) ? 0 : Math.round(fuel * 100) / 100,
totalCharge: !isNaN(tot) ? Math.round(tot * 100) / 100 : Math.round(((base || 0) + (fuel || 0)) * 100) / 100
};
}
if (rec && rec.totalCharge > 0) {
if (!byPro[proKey]) byPro[proKey] = [];
// Avoid duplicating same invoice + same row
if (!byPro[proKey].some(x => x.invoiceNum === rec.invoiceNum && x.rowNumber === rec.rowNumber)) {
byPro[proKey].push(rec);
}
}
}
} catch (err) {
Logger.log(`loadRecentPilotInvoiceIndex_ (${meta.name}) note: ${err}`);
}
}
};
const lowerFolder = resolvePilotInvoiceFolder_(CONFIG.PILOT_INVOICES_FOLDER_ID, CONFIG.PILOT_INVOICES_FOLDER_NAME || 'Pilot Invoices');
const northFolder = resolvePilotInvoiceFolder_(CONFIG.PILOT_NORTH_INVOICES_FOLDER_ID, CONFIG.PILOT_NORTH_INVOICES_FOLDER_NAME || 'Pilot North Invoices');
scanInvoiceList(collectPilotInvoiceSpreadsheets_(lowerFolder, 0), 'LOWER');
scanInvoiceList(collectPilotInvoiceSpreadsheets_(northFolder, 1), 'NORTH');
const payload = { byPro: byPro, checkedFiles: checkedFiles };
PILOT_RECENT_BILLED_MEMO_ = payload;
try {
const serialized = JSON.stringify(payload);
if (serialized.length < 95000) {
cache.put('PILOT_RECENT_BILLED_INDEX_V11', serialized, 900);
}
} catch (ce) {}
return payload;
}
/**
* STAGE 3: Live-reads `'Pilot North Tariff'`, `'Pilot Tariff'`, and `'Pilot FSC'` from the
* newest spreadsheet in `Pilot North Invoices` and `Pilot Invoices` (cached 30 minutes).
*/
function extractFscTableFromSheet_(fscSheet) {
if (!fscSheet) return null;
const lastFscRow = Math.max(fscSheet.getLastRow(), 30);
const efRaw = fscSheet.getRange(8, 5, lastFscRow - 7, 2).getValues();
const releases = [];
for (let i = 0; i < efRaw.length; i++) {
const d = parsePilotFlexibleDate_(efRaw[i][0]);
const p = parsePilotCurrencyNum_(efRaw[i][1]);
if (d && !isNaN(d.getTime()) && !isNaN(p) && p > 0) {
releases.push({
ts: d.getTime(),
dateStr: Utilities.formatDate(d, CONFIG.TIMEZONE, 'yyyy-MM-dd'),
price: p
});
}
}
releases.sort((a, b) => a.ts - b.ts);
const acRaw = fscSheet.getRange('A8:C97').getValues();
const brackets = [];
for (let i = 0; i < acRaw.length; i++) {
const atLeast = parsePilotCurrencyNum_(acRaw[i][0]);
const rawRate = parsePilotCurrencyNum_(acRaw[i][2]);
if (!isNaN(atLeast) && !isNaN(rawRate)) {
brackets.push({
atLeast: atLeast,
rate: rawRate > 1 ? rawRate / 100 : rawRate
});
}
}
return { releases: releases, brackets: brackets };
}
function evaluatePilotFscRateFromCache_(fscObj, deliveryDateVal) {
if (!fscObj || !fscObj.releases || fscObj.releases.length === 0 || !fscObj.brackets || fscObj.brackets.length === 0) {
return { rate: 0.235, releaseDate: 'Fallback', dieselPrice: 0 };
}
const parsedTarget = parsePilotFlexibleDate_(deliveryDateVal);
const targetMs = (parsedTarget && !isNaN(parsedTarget.getTime()))
? new Date(parsedTarget.getFullYear(), parsedTarget.getMonth(), parsedTarget.getDate()).getTime()
: Infinity;
let chosen = null;
for (const r of fscObj.releases) {
if (r.ts <= targetMs) chosen = r;
}
if (!chosen) chosen = fscObj.releases[0]; // Match `IF(B < E8, E8, B)` in North formula & earliest fallback in Lower MI
let bestAtLeast = -Infinity;
let matchedRate = 0.235;
for (const b of fscObj.brackets) {
if (b.atLeast <= chosen.price && b.atLeast >= bestAtLeast) {
bestAtLeast = b.atLeast;
matchedRate = b.rate;
}
}
return {
rate: matchedRate,
releaseDate: chosen.dateStr,
dieselPrice: chosen.price
};
}
function loadLivePilotTariffAndFscTables_() {
if (PILOT_LIVE_TARIFF_MEMO_) return PILOT_LIVE_TARIFF_MEMO_;
const cache = CacheService.getScriptCache();
try {
const cached = cache.get('LIVE_PILOT_TARIFF_TABLES_V11');
if (cached) {
PILOT_LIVE_TARIFF_MEMO_ = JSON.parse(cached);
return PILOT_LIVE_TARIFF_MEMO_;
}
} catch (e) {}
const out = {
lowerAvailable: false,
lowerInvoiceNum: '',
lowerFileName: '',
lowerTariffGrid: [],
lowerFsc: null,
northAvailable: false,
northInvoiceNum: '',
northFileName: '',
northZoneByZip: {},
northRates: { A: {}, B: {}, C: {} },
northFsc: null
};
// 1. Read Newest Lower Michigan (`Pilot Invoices`) Bottom Tabs: `Pilot Tariff` & `Pilot FSC`
try {
const lowerFolder = resolvePilotInvoiceFolder_(CONFIG.PILOT_INVOICES_FOLDER_ID, CONFIG.PILOT_INVOICES_FOLDER_NAME || 'Pilot Invoices');
const lowerFiles = collectPilotInvoiceSpreadsheets_(lowerFolder, 0);
const chosenLower = lowerFiles.length > 0 ? lowerFiles[0] : (collectPilotInvoiceSpreadsheets_(lowerFolder, null)[0] || null);
if (chosenLower) {
const ssL = SpreadsheetApp.openById(chosenLower.id);
out.lowerFileName = chosenLower.name;
out.lowerInvoiceNum = String(chosenLower.invNum || '');
const tariffSheet = ssL.getSheetByName('Pilot Tariff');
if (tariffSheet) {
const lastR = Math.max(tariffSheet.getLastRow(), 32);
out.lowerTariffGrid = tariffSheet.getRange(1, 1, lastR, 5).getValues();
out.lowerAvailable = true;
}
out.lowerFsc = extractFscTableFromSheet_(ssL.getSheetByName('Pilot FSC'));
}
} catch (le) {
Logger.log('loadLivePilotTariffAndFscTables_ (Lower MI) error: ' + le);
}
// 2. Read Newest Northern Michigan (`Pilot North Invoices`) Bottom Tabs: `Pilot North Tariff` & `Pilot FSC`
try {
const northFolder = resolvePilotInvoiceFolder_(CONFIG.PILOT_NORTH_INVOICES_FOLDER_ID, CONFIG.PILOT_NORTH_INVOICES_FOLDER_NAME || 'Pilot North Invoices');
const northFiles = collectPilotInvoiceSpreadsheets_(northFolder, 1);
const chosenNorth = northFiles.length > 0 ? northFiles[0] : (collectPilotInvoiceSpreadsheets_(northFolder, null)[0] || null);
if (chosenNorth) {
const ssN = SpreadsheetApp.openById(chosenNorth.id);
out.northFileName = chosenNorth.name;
out.northInvoiceNum = String(chosenNorth.invNum || '');
const nTariff = ssN.getSheetByName('Pilot North Tariff');
if (nTariff) {
const maxR = Math.max(nTariff.getLastRow(), 105);
// Exact ZIP columns from Master Script #1: Zone A = F6:F100+, Zone B = I6:I100+, Zone C = L6:L100+
const zipBlock = nTariff.getRange(6, 6, maxR - 5, 7).getValues(); // Cols F..L (indices 0, 3, 6)
for (let i = 0; i < zipBlock.length; i++) {
const zA = String(zipBlock[i][0] || '').replace(/[^0-9]/g, '').slice(0, 5);
const zB = String(zipBlock[i][3] || '').replace(/[^0-9]/g, '').slice(0, 5);
const zC = String(zipBlock[i][6] || '').replace(/[^0-9]/g, '').slice(0, 5);
if (zA.length === 5) out.northZoneByZip[zA] = 'A';
if (zB.length === 5) out.northZoneByZip[zB] = 'B';
if (zC.length === 5) out.northZoneByZip[zC] = 'C';
}
// Exact rate matrix from Master Script #1: INDEX('Pilot North Tariff'!$B$4:$D$12, row_idx, col_idx)
// row_idx 1 (Row 4) = Drop | row_idx 5 (Row 8) = Signature Required / Pickup | row_idx 9 (Row 12) = White Glove
const b4d12 = nTariff.getRange('B4:D12').getValues();
const zones = ['A', 'B', 'C'];
zones.forEach((zn, cIdx) => {
const dropVal = parsePilotCurrencyNum_(b4d12[0] ? b4d12[0][cIdx] : NaN);
const sigVal = parsePilotCurrencyNum_(b4d12[4] ? b4d12[4][cIdx] : NaN);
const wgVal = parsePilotCurrencyNum_(b4d12[8] ? b4d12[8][cIdx] : NaN);
if (!isNaN(dropVal)) out.northRates[zn]['Drop'] = dropVal;
if (!isNaN(sigVal)) {
out.northRates[zn]['Signature Required'] = sigVal;
out.northRates[zn]['Pickup'] = sigVal;
}
if (!isNaN(wgVal)) out.northRates[zn]['White Glove'] = wgVal;
});
// Dynamic Col A label fallback in case row positions ever shift
const a1d16 = nTariff.getRange(1, 1, Math.min(20, maxR), 4).getValues();
for (let r = 0; r < a1d16.length; r++) {
const lbl = String(a1d16[r][0] || '').trim().toUpperCase();
if (!lbl) continue;
const cA = parsePilotCurrencyNum_(a1d16[r][1]);
const cB = parsePilotCurrencyNum_(a1d16[r][2]);
const cC = parsePilotCurrencyNum_(a1d16[r][3]);
if (isNaN(cA) && isNaN(cB) && isNaN(cC)) continue;
if (lbl.startsWith('DROP') && !out.northRates.A['Drop']) {
if (!isNaN(cA)) out.northRates.A['Drop'] = cA;
if (!isNaN(cB)) out.northRates.B['Drop'] = cB;
if (!isNaN(cC)) out.northRates.C['Drop'] = cC;
} else if ((lbl.includes('SIGNATURE') || lbl.includes('PICKUP')) && !out.northRates.A['Signature Required']) {
['Signature Required', 'Pickup'].forEach(k => {
if (!isNaN(cA)) out.northRates.A[k] = cA;
if (!isNaN(cB)) out.northRates.B[k] = cB;
if (!isNaN(cC)) out.northRates.C[k] = cC;
});
} else if (lbl.includes('WHITE GLOVE') && !out.northRates.A['White Glove']) {
if (!isNaN(cA)) out.northRates.A['White Glove'] = cA;
if (!isNaN(cB)) out.northRates.B['White Glove'] = cB;
if (!isNaN(cC)) out.northRates.C['White Glove'] = cC;
}
}
out.northAvailable = true;
}
out.northFsc = extractFscTableFromSheet_(ssN.getSheetByName('Pilot FSC'));
}
} catch (ne) {
Logger.log('loadLivePilotTariffAndFscTables_ (North MI) error: ' + ne);
}
PILOT_LIVE_TARIFF_MEMO_ = out;
try {
const ser = JSON.stringify(out);
if (ser.length < 95000) {
cache.put('LIVE_PILOT_TARIFF_TABLES_V11', ser, 1800); // 30-minute cache
}
} catch (ce) {}
return out;
}
/**
* Exact Lower Michigan `Pilot Tariff` calculation ported 1:1 from Master Script #2 (`calculateDeliveryCharge`).
*/
function parseLowerWeightTierLabel_(rawLabel) {
const s = String(rawLabel || '').trim().toLowerCase();
if (!s) return null;
const plusMatch = s.match(/(\d+)\s*\+/);
if (plusMatch) {
return { min: parseInt(plusMatch[1], 10), max: Infinity, isCwt: true };
}
const rangeMatch = s.match(/(\d+)\s*[-–—]\s*(\d+)/);
if (rangeMatch) {
return { min: parseInt(rangeMatch[1], 10), max: parseInt(rangeMatch[2], 10), isCwt: false };
}
return null;
}
function calculateLowerMiBaseChargeFromGrid_(grid, weightLbs, miles, serviceLevel) {
if (!Array.isArray(grid) || grid.length === 0) return NaN;
let colIdx = 2; // <= 30 mi -> Col B
if (miles > 80) colIdx = 5;      // 81+ mi -> Col E
else if (miles > 65) colIdx = 4; // 66–80 mi -> Col D
else if (miles > 30) colIdx = 3; // 31–65 mi -> Col C
const cleanWeight = Math.max(1, Math.round(Number(weightLbs) || 1));
const normalizedService = normalizePilotFourStampService_(serviceLevel).toUpperCase();
let sectionStartIdx = -1;
for (let r = 0; r < grid.length; r++) {
const cellA = String(grid[r][0] || '').trim().toUpperCase();
if (!cellA) continue;
if (normalizedService === 'WHITE GLOVE' && cellA.includes('WHITE GLOVE')) {
sectionStartIdx = r; break;
} else if ((normalizedService === 'SIGNATURE REQUIRED' || normalizedService === 'PICKUP') &&
(cellA.includes('SIGNATURE') || cellA.includes('PICKUP') || cellA.includes('PICK UP'))) {
sectionStartIdx = r; break;
} else if (normalizedService === 'DROP' && cellA.startsWith('DROP')) {
sectionStartIdx = r; break;
}
}
if (sectionStartIdx === -1) {
if (normalizedService === 'WHITE GLOVE') sectionStartIdx = 20;
else if (normalizedService === 'SIGNATURE REQUIRED' || normalizedService === 'PICKUP') sectionStartIdx = 10;
else sectionStartIdx = 0;
}
const sectionEndIdx = Math.min(grid.length - 1, sectionStartIdx + 12);
let matchedFlatRate = NaN;
let cwtRate = NaN;
let capRate = NaN;
for (let r = sectionStartIdx + 1; r <= sectionEndIdx; r++) {
if (!grid[r]) break;
const labelA = String(grid[r][0] || '').trim();
const upperA = labelA.toUpperCase();
if (r > sectionStartIdx + 2 && (upperA.startsWith('DROP') || upperA.includes('SIGNATURE') || upperA.includes('WHITE GLOVE'))) {
break;
}
if (upperA.includes('CAP')) {
capRate = parsePilotCurrencyNum_(grid[r][colIdx - 1]);
if (isNaN(capRate) && colIdx - 2 >= 1) {
capRate = parsePilotCurrencyNum_(grid[r][colIdx - 2]);
}
continue;
}
const tier = parseLowerWeightTierLabel_(labelA);
if (!tier) continue;
const rateVal = parsePilotCurrencyNum_(grid[r][colIdx - 1]);
if (tier.isCwt) {
cwtRate = rateVal;
} else if (cleanWeight >= tier.min && cleanWeight <= tier.max && !isNaN(rateVal)) {
matchedFlatRate = rateVal;
}
}
if (cleanWeight >= 500 && !isNaN(cwtRate) && cwtRate > 0) {
let calculated = (cleanWeight / 100) * cwtRate;
if (!isNaN(capRate) && capRate > 0 && calculated > capRate) {
calculated = capRate;
}
return Math.round(calculated * 100) / 100;
}
if (!isNaN(matchedFlatRate) && matchedFlatRate > 0) {
return Math.round(matchedFlatRate * 100) / 100;
}
return NaN;
}
/**
* Exact Driving Mileage from `3761 Eastern SE, Grand Rapids MI 49508` using `Maps.newDirectionFinder()`,
* cached in `CacheService` + `PropertiesService` so repeat address/ZIP lookups are instant!
*/
function getCachedLowerMiDrivingMiles_(streetAddress, city, zip5) {
const origin = CONFIG.WAREHOUSE_ORIGIN || '3761 Eastern SE, Grand Rapids MI 49508';
const destination = [String(streetAddress || '').trim(), String(city || '').trim(), String(zip5 || '').trim(), 'MI']
.filter(Boolean)
.join(', ');
if (!destination || destination === 'MI') return 0;
const normKey = destination.toUpperCase().replace(/[^A-Z0-9]/g, '_').slice(0, 120);
const cacheKey = `PILOT_MILES_V11_${normKey}`;
const sCache = CacheService.getScriptCache();
try {
const cVal = sCache.get(cacheKey);
if (cVal !== null && cVal !== '') return Number(cVal);
} catch (e) {}
const sProps = PropertiesService.getScriptProperties();
let propMap = {};
try {
propMap = JSON.parse(sProps.getProperty('PILOT_MILES_MAP_V11') || '{}') || {};
if (typeof propMap[normKey] === 'number' && propMap[normKey] > 0) {
try { sCache.put(cacheKey, String(propMap[normKey]), 21600); } catch (ce) {}
return propMap[normKey];
}
} catch (pe) {
propMap = {};
}
let miles = 0;
try {
const directions = Maps.newDirectionFinder()
.setOrigin(origin)
.setDestination(destination)
.setMode(Maps.DirectionFinder.Mode.DRIVING)
.getDirections();
if (directions && directions.status === 'OK' && directions.routes && directions.routes.length > 0) {
const meters = directions.routes[0].legs[0].distance.value;
miles = Math.round(meters * 0.000621371);
}
} catch (err) {
Logger.log('Maps driving mileage error (' + destination + '): ' + err);
}
if (miles > 0) {
try { sCache.put(cacheKey, String(miles), 21600); } catch (ce) {}
try {
const keys = Object.keys(propMap);
if (keys.length >= 160) {
keys.slice(0, 40).forEach(k => { delete propMap[k]; });
}
propMap[normKey] = miles;
sProps.setProperty('PILOT_MILES_MAP_V11', JSON.stringify(propMap));
} catch (pe) {}
}
return miles;
}
// ============================================================================
// STAGE 2: AUTHORITATIVE GMAIL POD / HAWB WEIGHT, ZIP & SERVICE STAMP EXTRACTOR
// (STRICT RULE: NEVER PULL OR TRUST SHIPMENT WEIGHTS FROM DISPATCHTRACK!)
// ============================================================================
function validateMichiganZip5_(rawZip) {
const cleaned = String(rawZip || '').replace(/[^0-9]/g, '').slice(0, 5);
if (cleaned.length !== 5) return '';
const num = parseInt(cleaned, 10);
return (num >= 48001 && num <= 49971) ? cleaned : '';
}
/**
* Parses a CSV attachment natively if it contains a row matching `cleanPro`.
*/
function parsePodCsvAttachmentForPro_(csvBytes, fileName, cleanPro) {
try {
const text = Utilities.newBlob(csvBytes).getDataAsString('UTF-8');
if (!text || !text.toUpperCase().includes(cleanPro.toUpperCase())) return null;
const rows = Utilities.parseCsv(text);
if (!rows || rows.length < 2) return null;
const hdrs = rows[0].map(h => String(h || '').trim().toLowerCase());
const findCol = (re) => hdrs.findIndex(h => re.test(h));
const wtCol = findCol(/\b(?:weight|wgt|wt|lbs|act[_\s]*wt|chg[_\s]*wt)\b/);
const addrCol = findCol(/\b(?:address|street|consignee[_\s]*addr|ship[_\s]*to[_\s]*addr)\b/);
const cityCol = findCol(/\b(?:city|dest[_\s]*city|consignee[_\s]*city)\b/);
const zipCol = findCol(/\b(?:zip|postal)\b/);
const svcCol = findCol(/\b(?:service|srv|level|delivery[_\s]*type)\b/);
const nameCol = findCol(/\b(?:consignee|customer|recipient|name)\b/);
for (let r = 1; r < rows.length; r++) {
const rowJoined = rows[r].join(' ').toUpperCase();
if (!rowJoined.includes(cleanPro.toUpperCase())) continue;
const rawWt = wtCol !== -1 ? parseFloat(String(rows[r][wtCol] || '').replace(/[^0-9.]/g, '')) : NaN;
const wt = (!isNaN(rawWt) && rawWt > 0 && rawWt < 30000) ? Math.round(rawWt) : null;
const zip5 = zipCol !== -1 ? validateMichiganZip5_(rows[r][zipCol]) : '';
return {
foundTargetShipment: true,
sourceLabel: `Gmail CSV (${fileName})`,
weightLbs: wt,
consignee: nameCol !== -1 ? String(rows[r][nameCol] || '').trim() : '',
address: addrCol !== -1 ? String(rows[r][addrCol] || '').trim() : '',
city: cityCol !== -1 ? String(rows[r][cityCol] || '').trim() : '',
zip: zip5,
deliveryDate: '',
determinedFromPodZones: false,
upperRightNoSig: false,
specialInstrDropNoSig: false,
specialInstrWhiteGlove: false,
isPickupOnPod: false,
serviceLevel: svcCol !== -1 ? normalizePilotFourStampService_(rows[r][svcCol]) : 'Signature Required',
serviceReason: svcCol !== -1 ? String(rows[r][svcCol] || '').trim() : '',
accessorialNotes: ''
};
}
} catch (e) {
Logger.log('parsePodCsvAttachmentForPro_ note: ' + e);
}
return null;
}
/**
* Parses Pilot's structured plain-text `PILOT CARGO ALERT - MAWB` airbill block in Gmail:
*  - Extracts printed Weight (`Airbill P/C Pcs Weight` -> `390883476 T 1 122`).
*  - Detects `Pickup` when `Shipper` is in Michigan (`MI 48xxx/49xxx`) and `Consignee` is out-of-state,
*    OR when `Special Instruction` mentions `PICK UP` / `CUSTOMER RETURNS`.
*  - Evaluates `Special Instruction` using Mark's exact rules (`HOME DELIVERY-BASIC` alone = `Signature Required`;
*    `NO SIGNATURE REQUIRED` or `drop without signature` = `Drop`; `DELUXE / 2 MAN / ROOM-OF-CHOICE / WHITE GLOVE` = `White Glove`).
*/
function parsePilotCargoAlertPlainTextForPro_(plainBody, cleanPro) {
const body = String(plainBody || '');
if (!body || !/\b(?:MAWB\s+Alert|Airbill\s+P\/C\s+Pcs\s+Weight|NON-NEGOTIABLE\s+WAYBILL)\b/i.test(body)) {
return null;
}
const escapedPro = cleanPro.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rowRegex = new RegExp(`\\b${escapedPro}\\s+[A-Z0-9]{1,3}\\s+(\\d{1,4})\\s+(\\d{1,5})(?:\\.\\d+)?\\b`, 'i');
const m = body.match(rowRegex);
if (!m) return null;
const weightLbs = parseInt(m[2], 10);
const idx = body.search(new RegExp(`\\b${escapedPro}\\b`, 'i'));
const block = idx !== -1 ? body.slice(idx, idx + 1250) : body.slice(0, 1500);
// Exclude Zzzzz's own agent footer (`DELIVERY INFORMATION / ZZZZZ'S MOVING LLC / 3761 EASTERN AVE SE / WYOMING, MI 49508`)
const blockBeforeAgent = block.split(/DELIVERY\s+INFORMATION/i)[0] || block;
let city = '';
let zip5 = '';
const allStateZips = [];
const stateZipRegex = /\b([A-Z][A-Z .'-]{1,26}),?\s+([A-Z]{2})\s+(?:US\s+)?(\d{5})\b/g;
let sz;
while ((sz = stateZipRegex.exec(blockBeforeAgent)) !== null) {
allStateZips.push({
city: String(sz[1] || '').trim(),
state: String(sz[2] || '').toUpperCase(),
zip: String(sz[3] || '').trim(),
pos: sz.index
});
}
for (const item of allStateZips) {
if (item.state === 'MI') {
const candZip = validateMichiganZip5_(item.zip);
if (candZip) {
city = item.city;
zip5 = candZip;
break;
}
}
}
// If the FIRST address on the line (Shipper column on left) is in MI and the SECOND address (Consignee column on right) is out-of-state -> Pickup!
const shipperInMiPickup = allStateZips.length >= 2 && allStateZips[0].state === 'MI' && allStateZips[1].state !== 'MI';
let specialInstr = '';
const spMatch = blockBeforeAgent.match(/Special\s+Instruction[s]?[\r\n]+([\s\S]{1,260}?)(?=\r?\n\s*TOTAL:|\r?\n\s*DELIVERY\s+INFORMATION|$)/i);
if (spMatch) {
specialInstr = String(spMatch[1] || '').replace(/\s+/g, ' ').trim();
}
const isPickup = shipperInMiPickup || /\b(?:PICK\s*UP|PICKUP|CUSTOMER\s*RETURNS?|AMAZON(?:\.COM)?\s*-?\s*RETURNS?)\b/i.test(specialInstr);
const isWg = !isPickup && /\b(?:WHITE\s*GLOVE|DELUXE|PREMIER|2[- ]*MAN|TWO[- ]*MAN|NUSTEP|ROOM[- ]*OF[- ]*CHOICE|UNPACK|DEBRIS)\b/i.test(specialInstr);
const isDropNoSig = !isPickup && !isWg && hasExplicitNoSignatureDropAuthorization_(specialInstr);
const svc = isPickup ? 'Pickup' : (isWg ? 'White Glove' : (isDropNoSig ? 'Drop' : 'Signature Required'));
return {
foundTargetShipment: true,
sourceLabel: 'Gmail Pilot MAWB Cargo Alert',
weightLbs: (!isNaN(weightLbs) && weightLbs > 0) ? weightLbs : null,
consignee: '',
address: '',
city: city,
zip: zip5,
deliveryDate: '',
determinedFromPodZones: false, // Still inspect the actual attached HAWB/POD PDF so we check the upper-right header & street address!
upperRightNoSig: false,
specialInstrDropNoSig: isDropNoSig,
specialInstrWhiteGlove: isWg,
isPickupOnPod: isPickup,
serviceLevel: svc,
serviceReason: specialInstr ? `MAWB Special Instruction: "${specialInstr.slice(0, 90)}"` : 'MAWB Cargo Alert',
accessorialNotes: specialInstr
};
}
/**
* Uses Gemini multimodal (`inlineData` base64 PDF or image) to inspect the emailed POD / Pilot Waybill
* BEFORE invoicing (when NO bottom-right rubber ink stamp exists on the page yet!):
*  1. Weight (lbs): Strictly from the printed Weight / ACT WT box on the POD/waybill (never guessed!).
*  2. `Pickup` Detection & Address Block Rule:
*     - Checks if `SHIPPER` (top-left) is the physical Michigan customer (`MI 48xxx/49xxx`) while `CONSIGNEE`
*       (middle-left) is an out-of-state return depot/warehouse, OR if `PICKUP APPOINTMENT` / `Pick Up` /
*       `Customer Returns` is printed on the POD.
*     - When `Pickup`: extracts customer name, street address, city & 5-digit Michigan ZIP strictly from `SHIPPER`!
*     - When Delivery (`Drop`, `Signature Required`, `White Glove`): extracts strictly from `CONSIGNEE`!
*  3. `White Glove` Detection:
*     - Checks the `SPECIAL INSTRUCTIONS` box on the LOWER-RIGHT portion just below the middle of the POD
*       (and Domestic Services checkboxes on the right) for `White Glove`, `Deluxe`, `Premier`, `2 Man`,
*       `Inside`, `Room of Choice`, `Unpack`, `Debris Removal`, or `Assembly`.
*  4. `Drop` vs `Signature Required` Detection (CRITICAL):
*     - Pre-invoice emailed PODs do NOT have a rubber service stamp at the bottom!
*     - Checks the UPPER-RIGHT portion of the POD for `"NO SIGNATURE REQUIRED"`.
*     - ALSO checks the `SPECIAL INSTRUCTIONS` section (lower-right portion just below the middle of the POD)
*       for `"NO SIGNATURE REQUIRED"` OR conditional drop wording such as `"if customer is not home, you can
*       drop without signature"` / `"leave without signature if not home"` / `"ok to drop without signature"`.
*     - If NEITHER says No Signature Required / drop without signature (even if `"Home Delivery - Basic"` is
*       checked!), it MUST be classified as `"Signature Required"`.
*/
function extractSingleProFromPodBlobWithGemini_(geminiKey, typedBlob, sourceLabel, cleanPro) {
if (!typedBlob) return null;
const bytes = typedBlob.getBytes();
if (!bytes || bytes.length === 0 || bytes.length > 14 * 1024 * 1024) return null;
const mimeType = typedBlob.getContentType() || 'application/pdf';
const base64Data = Utilities.base64Encode(bytes);
const models = getActiveGeminiFlashModels_(geminiKey);
const prompt = [
`You are an expert freight billing & Pilot/Maersk Waybill/POD reader for Zzzzz's Moving & Delivery in Michigan.`,
`Inspect this attached POD / Pilot Waybill PDF or image specifically for shipment / PRO / HAWB number "${cleanPro}".`,
',
IMPORTANT PRE-INVOICE CONTEXT: When Laura requests charges by email before invoicing, our office rubber ink stamp has NOT been stamped at the bottom of the POD yet. You MUST determine the service level strictly from the printed zones on the POD/waybill using the exact rules below!',
',
CRITICAL EXTRACTION RULES:',
`1. TARGET SHIPMENT CHECK: If this document has multiple pages/shipments, inspect ONLY the page matching "${cleanPro}". If "${cleanPro}" does NOT appear on this document (unless this is clearly a single-order POD scan for this shipment), return {"foundTargetShipment": false}.`,
2. IGNORE BILL-TO / THIRD-PARTY PAYER SECTIONS: Strictly ignore "BILL TO", "THIRD PARTY BILLING", or "PAYER" corporate billing addresses.',
3. AUTHORITATIVE SHIPMENT WEIGHT (CRITICAL — NEVER GUESS!):',
   - Read the printed shipment weight in pounds (lbs) from the Weight / ACT WT / LBS column near the bottom commodities table of the POD.',
   - If BOTH actual weight (ACT WT) and dimensional weight (DIM WT) are printed, return actual weight (ACT WT) unless only one weight is shown.',
   - NEVER invent, estimate, or default a missing weight (do NOT return 50 if missing!). If no weight is printed or legible, set "weightLbs": null.',
4. EXACT 4-WAY SERVICE LEVEL RULES FROM PRINTED POD ZONES (FOLLOW STRICTLY):',
   A) CHECK FOR "Pickup" FIRST:',
      - Look at the SHIPPER block (top-left) vs the CONSIGNEE block (middle-left), the "PICKUP APPOINTMENT" box, and Special Instructions.',
      - It is a "Pickup" if: (i) the SHIPPER address is a residence/business in Michigan (MI 48xxx/49xxx) and the CONSIGNEE address is an out-of-state return warehouse/depot (e.g., Amazon Returns, vendor warehouse), OR (ii) "Pick Up" / "HD - Standard 1 Man Pick Up" / "Customer Returns" / a "PICKUP APPOINTMENT" date/window is printed on the POD.',
      - Set "isPickup": true when this applies.',
   B) CHECK FOR "White Glove" SECOND (IF NOT A PICKUP):',
      - Look closely at the "SPECIAL INSTRUCTIONS" box on the LOWER-RIGHT portion just below the middle of the POD (on the right-hand side), as well as the Domestic Services section.',
      - Set "specialInstructionsWhiteGlove": true if Special Instructions (or Domestic Services) specifies White Glove, Deluxe Home Delivery, Home Delivery - Premier, 2-Man / Two-Man, Inside to Room of Choice, Unpack / Debris Removal, or Assembly.',
   C) CHECK FOR "Drop" vs "Signature Required" THIRD (IF NOT PICKUP AND NOT WHITE GLOVE):',
      - Look closely at TWO exact places on the right side of the POD:',
          1) UPPER-RIGHT PORTION OF THE POD: Check if it explicitly says "NO SIGNATURE REQUIRED" (set "upperRightSaysNoSignatureRequired": true if yes, false if no).',
          2) SPECIAL INSTRUCTIONS SECTION (LOWER-RIGHT PORTION JUST BELOW THE MIDDLE OF THE POD): Check if Special Instructions explicitly says "NO SIGNATURE REQUIRED" OR states that if the customer is not home, the driver can drop/leave without a signature (e.g., "IF CUSTOMER IS NOT HOME, YOU CAN DROP WITHOUT SIGNATURE", "OK TO LEAVE WITHOUT SIGNATURE IF NOT HOME", "DROP WITHOUT SIGNATURE") — set "specialInstructionsAllowsDropWithoutSig": true if yes, false if no (set false if it says DO NOT leave/drop without signature).',
      - CRITICAL DEFAULT RULE: Do NOT classify a shipment as "Drop" just because "Home Delivery - Basic" is checked or printed! If "upperRightSaysNoSignatureRequired" is false AND "specialInstructionsAllowsDropWithoutSig" is false (and there is no physical "Drop" rubber stamp at the bottom), the shipment MUST be "Signature Required"!',
      - (Optional check: If this happens to be an already-scanned post-delivery POD that DOES have a physical rubber ink stamp at the bottom-right saying "Drop", "Signature Required", "White Glove", or "Pickup", record that in "bottomRubberStampIfPresent", otherwise leave "".)',
5. PHYSICAL MICHIGAN STOP ADDRESS & 5-DIGIT ZIP:',
   - IF "isPickup" IS TRUE: Extract "consignee" (the Michigan customer name), "address", "city", and 5-digit Michigan "zip" (48001–49971) STRICTLY from the SHIPPER block near the TOP-LEFT of the POD! (Never use the out-of-state return depot in Consignee!)',
   - IF "isPickup" IS FALSE: Extract "consignee", "address", "city", and 5-digit Michigan "zip" STRICTLY from the CONSIGNEE / SHIP TO block in the MIDDLE-LEFT of the POD!',
6. COMPLETION DATE & SPECIAL INSTRUCTIONS VERBATIM:',
   '- Copy the exact text inside the lower-right SPECIAL INSTRUCTIONS box into "specialInstructionsText".',
   - If a handwritten or stamped delivery/pickup completion date is written near the bottom signature line, return it as "MM-DD-YYYY" in "deliveryDate" (otherwise "").',
',
Return ONLY valid JSON with these exact keys:',
{',
  "foundTargetShipment": true | false,',
  "shipmentNoOnDoc": "string",',
  "weightLbs": number | null,',
  "isPickup": true | false,',
  "upperRightSaysNoSignatureRequired": true | false,',
  "specialInstructionsAllowsDropWithoutSig": true | false,',
  "specialInstructionsWhiteGlove": true | false,',
  "specialInstructionsText": "verbatim text from lower-right Special Instructions box",',
  "upperRightHeaderText": "any service/signature text printed in upper-right portion of POD",',
  "bottomRubberStampIfPresent": "" | "Drop" | "Signature Required" | "White Glove" | "Pickup",',
  "serviceLevel": "Drop" | "Signature Required" | "White Glove" | "Pickup",',
  "consignee": "Michigan customer/business name at the physical stop",',
  "address": "Michigan street address at the physical stop",',
  "city": "Michigan city",',
  "zip": "5-digit Michigan ZIP or empty",',
  "deliveryDate": "MM-DD-YYYY or empty",',
  "accessorialNotes": "any extra man, stairs, attempt, wait time, refusal, or disposal notes"',
}'
].join('\n');
for (let mIdx = 0; mIdx < Math.min(3, models.length); mIdx++) {
const model = models[mIdx];
try {
const res = UrlFetchApp.fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
method: 'post',
contentType: 'application/json',
headers: { 'x-goog-api-key': geminiKey },
payload: JSON.stringify({
contents: [{
parts: [
{ text: prompt },
{ inlineData: { mimeType: mimeType, data: base64Data } }
]
}],
generationConfig: {
temperature: 0.05,
responseMimeType: 'application/json'
}
}),
muteHttpExceptions: true
});
if (res.getResponseCode() !== 200) {
if ((res.getResponseCode() === 429 || res.getResponseCode() === 503) && mIdx < models.length - 1) {
Utilities.sleep(800);
continue;
}
continue;
}
const json = JSON.parse(res.getContentText() || '{}');
const rawTxt = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || '')
.replace(/```json/gi, '')
.replace(/```/g, '')
.trim();
if (!rawTxt) continue;
const parsed = Array.isArray(JSON.parse(rawTxt)) ? JSON.parse(rawTxt)[0] : JSON.parse(rawTxt);
if (!parsed || parsed.foundTargetShipment === false) return null;
const rawWt = parsed.weightLbs !== null && parsed.weightLbs !== undefined && parsed.weightLbs !== ''
? Number(parsed.weightLbs)
: NaN;
const validWt = (!isNaN(rawWt) && rawWt > 0 && rawWt < 30000) ? Math.round(rawWt) : null;
const upperRightText = String(parsed.upperRightHeaderText || '').trim();
const specialInstrText = String(parsed.specialInstructionsText || '').trim();
const rubberStamp = String(parsed.bottomRubberStampIfPresent || '').trim();
const prohibitsDrop = /\b(?:DO\s+NOT|DON'?T|NEVER|CANNOT|CAN'?T|MUST\s+NOT)\s+(?:DROP|LEAVE|RELEASE|DELIVER)\b/i.test(specialInstrText) ||
/\bDO\s+NOT\s+LEAVE\s+UNATTENDED\b/i.test(specialInstrText);
const upperRightNoSig = !prohibitsDrop && (
Boolean(parsed.upperRightSaysNoSignatureRequired) ||
hasExplicitNoSignatureDropAuthorization_(upperRightText)
);
const specialInstrDropNoSig = !prohibitsDrop && (
Boolean(parsed.specialInstructionsAllowsDropWithoutSig) ||
hasExplicitNoSignatureDropAuthorization_(specialInstrText)
);
const specialInstrWg = Boolean(parsed.specialInstructionsWhiteGlove) ||
/\b(?:WHITE\s*GLOVE|WGA|DELUXE|PREMIER|2[- ]*MAN|TWO[- ]*MAN|NUSTEP|ROOM[- ]*OF[- ]*CHOICE|UNPACK|DEBRIS\s*REMOVAL|FULL\s*ASSEMBLY)\b/i.test(specialInstrText);
const isPickupPod = Boolean(parsed.isPickup) ||
/\b(?:PICK\s*UP|PICKUP|CUSTOMER\s*RETURNS?|AMAZON(?:\.COM)?\s*-?\s*RETURNS?)\b/i.test(`${upperRightText} ${specialInstrText}`);
// Deterministically compute serviceLevel from the exact POD zone flags so "Home Delivery - Basic" alone NEVER triggers Drop!
let computedService = 'Signature Required';
let reasonLabel = 'Upper-right does NOT say No Signature Required -> Signature Required';
if (rubberStamp && /^(?:Drop|Signature Required|White Glove|Pickup)$/i.test(rubberStamp)) {
computedService = normalizePilotFourStampService_(rubberStamp);
reasonLabel = `Scanned POD Rubber Stamp (${computedService})`;
} else if (isPickupPod) {
computedService = 'Pickup';
reasonLabel = 'POD Shipper-in-MI / Pickup Block';
} else if (specialInstrWg) {
computedService = 'White Glove';
reasonLabel = `POD Lower-Right Special Instructions ("${specialInstrText.slice(0, 65) || 'White Glove / 2-Man'}")`;
} else if (upperRightNoSig) {
computedService = 'Drop';
reasonLabel = 'POD Upper-Right ("NO SIGNATURE REQUIRED")';
} else if (specialInstrDropNoSig) {
computedService = 'Drop';
reasonLabel = `POD Special Instructions ("${specialInstrText.slice(0, 70) || 'Drop without signature if not home'}")`;
}
return {
foundTargetShipment: true,
sourceLabel: sourceLabel,
weightLbs: validWt,
consignee: String(parsed.consignee || '').trim(),
address: String(parsed.address || '').trim(),
city: String(parsed.city || '').trim(),
zip: validateMichiganZip5_(parsed.zip),
deliveryDate: String(parsed.deliveryDate || '').trim(),
determinedFromPodZones: true,
upperRightNoSig: upperRightNoSig,
specialInstrDropNoSig: specialInstrDropNoSig,
specialInstrWhiteGlove: specialInstrWg,
isPickupOnPod: isPickupPod,
serviceLevel: computedService,
serviceReason: reasonLabel,
accessorialNotes: [String(parsed.accessorialNotes || '').trim(), specialInstrText ? `Spec Instr: ${specialInstrText.slice(0, 110)}` : ''].filter(Boolean).join(' | ')
};
} catch (e) {
Logger.log(`extractSingleProFromPodBlobWithGemini_ (${model} / ${sourceLabel}) note: ${e}`);
}
}
return null;
}
/**
* Inspects raw attachment bytes to classify & wrap PDFs (`%PDF`), images (`PNG`/`JPEG`/`WEBP`),
* or `.csv` files accurately even when Gmail labels them `application/octet-stream`!
*/
function classifyGmailAttachmentForPodAudit_(att) {
try {
const name = String(att.getName() || 'attachment').trim();
const lowerName = name.toLowerCase();
const bytes = att.getBytes();
if (!bytes || bytes.length === 0) return null;
if (lowerName.endsWith('.csv')) {
return { kind: 'csv', name: name, bytes: bytes, blob: null };
}
const u8 = (i) => (bytes.length > i ? (bytes[i] & 0xff) : -1);
let mime = '';
if (u8(0) === 0x25 && u8(1) === 0x50 && u8(2) === 0x44 && u8(3) === 0x46) {
mime = 'application/pdf';
} else if (u8(0) === 0x89 && u8(1) === 0x50 && u8(2) === 0x4e && u8(3) === 0x47) {
mime = 'image/png';
} else if (u8(0) === 0xff && u8(1) === 0xd8 && u8(2) === 0xff) {
mime = 'image/jpeg';
} else if (u8(0) === 0x52 && u8(1) === 0x49 && u8(2) === 0x46 && u8(3) === 0x46 && u8(8) === 0x57 && u8(9) === 0x45) {
mime = 'image/webp';
} else if (lowerName.endsWith('.pdf')) {
mime = 'application/pdf';
} else if (/\.(?:jpe?g|png|webp)$/.test(lowerName)) {
mime = lowerName.endsWith('.png') ? 'image/png' : 'image/jpeg';
}
if (!mime) return null;
if (mime.startsWith('image/') && bytes.length < 18500 && /^(?:image\d*|logo|banner|outlook|maersk)/i.test(lowerName)) {
return null;
}
const safeBlob = Utilities.newBlob(bytes, mime, name);
safeBlob.setContentType(mime);
return { kind: mime === 'application/pdf' ? 'pdf' : 'image', name: name, bytes: bytes, blob: safeBlob };
} catch (e) {
return null;
}
}
/**
* STAGE 2 MASTER EXTRACTOR: Searches Gmail PODs, HAWBs, Transfer BOLs, MAWB Cargo Alerts,
* prior Mark quote replies, and Drive POD folders for `proNo` (NEVER using DispatchTrack weights!).
* Determines service level strictly from the printed POD zones (Upper-Right `"NO SIGNATURE REQUIRED"`,
* Lower-Right `SPECIAL INSTRUCTIONS` for White Glove OR `"if customer not home, drop without signature"`,
* and `SHIPPER` vs `CONSIGNEE` for Pickups; defaulting to `"Signature Required"` otherwise).
*/
function extractAuthoritativePodBillingData_(geminiKey, proNo, dtMatch, excludeThreadId) {
const cleanPro = String(proNo || '').trim().replace(/[^A-Za-z0-9-]/g, '');
const proDigits = cleanPro.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const agg = {
foundInGmailOrDrivePods: false,
weightLbs: null,
weightSource: '',
consignee: '',
address: '',
city: '',
zip: '',
deliveryDate: '',
hasPodZoneDetermination: false,
podZoneService: '',
podZoneReason: '',
upperRightNoSig: false,
specialInstrDropNoSig: false,
specialInstrWhiteGlove: false,
isPickupOnPod: false,
threadOrTextServiceHints: [],
accessorialNotes: [],
priorMarkQuote: '',
cancelledInGmail: false
};
const mergeDocResult = (docRes) => {
if (!docRes || !docRes.foundTargetShipment) return;
agg.foundInGmailOrDrivePods = true;
if (docRes.weightLbs && (!agg.weightLbs || docRes.determinedFromPodZones)) {
agg.weightLbs = docRes.weightLbs;
agg.weightSource = docRes.sourceLabel;
}
if (docRes.upperRightNoSig) agg.upperRightNoSig = true;
if (docRes.specialInstrDropNoSig) agg.specialInstrDropNoSig = true;
if (docRes.specialInstrWhiteGlove) agg.specialInstrWhiteGlove = true;
if (docRes.isPickupOnPod) agg.isPickupOnPod = true;
if (docRes.determinedFromPodZones && docRes.serviceLevel) {
if (!agg.hasPodZoneDetermination ||
docRes.serviceLevel === 'Pickup' ||
docRes.serviceLevel === 'White Glove' ||
(docRes.serviceLevel === 'Drop' && agg.podZoneService === 'Signature Required')) {
agg.hasPodZoneDetermination = true;
agg.podZoneService = docRes.serviceLevel;
agg.podZoneReason = docRes.serviceReason || docRes.sourceLabel;
}
} else if (docRes.serviceReason) {
agg.threadOrTextServiceHints.push(docRes.serviceReason);
}
if (docRes.accessorialNotes) agg.accessorialNotes.push(docRes.accessorialNotes);
if (docRes.consignee && (!agg.consignee || docRes.determinedFromPodZones)) agg.consignee = docRes.consignee;
if (docRes.address && (!agg.address || docRes.determinedFromPodZones)) agg.address = docRes.address;
if (docRes.city && (!agg.city || docRes.determinedFromPodZones)) agg.city = docRes.city;
if (docRes.zip && (!agg.zip || docRes.determinedFromPodZones)) agg.zip = docRes.zip;
if (docRes.deliveryDate && !agg.deliveryDate) agg.deliveryDate = docRes.deliveryDate;
};
// 1. Search Gmail threads mentioning this PRO / HAWB number
const candidateBlobsToInspect = [];
try {
const threads = GmailApp.search(`"${cleanPro}"`, 0, 14);
for (const th of threads) {
const isExcludedCurrentThread = Boolean(excludeThreadId && th.getId() === excludeThreadId);
const msgs = th.getMessages();
for (const msg of msgs) {
const mFrom = String(msg.getFrom() || '').toLowerCase();
const mSubj = String(msg.getSubject() || '');
const mBody = String(msg.getPlainBody() || '').slice(0, 12000);
const latestTurn = extractLatestEmailTurnOnly_(mBody);
const isFromLaura = (CONFIG.LAURA_BILLING_SENDERS || []).some(em => mFrom.includes(em.toLowerCase()));
if (!isExcludedCurrentThread && !isFromLaura && mBody.toUpperCase().includes(proDigits)) {
if (!/Delivery Costs Report - Invoice #/i.test(mSubj)) {
agg.foundInGmailOrDrivePods = true;
}
}
// Check if Mark previously quoted a custom flat dollar rate on this PRO (e.g. "$200 plus fuel" on NuStep Deluxe)
if ((mFrom.includes('mark@zzzzzsmoving.com') || mFrom.includes('zzzzzsmoving@gmail.com')) &&
new RegExp(`\\b${proDigits}\\b`, 'i').test(`${mSubj}\n${mBody}`)) {
const qMatch = latestTurn.match(/\$?\s*(\d{2,4}(?:\.\d{2})?)\s*(?:plus\s+fuel|\+\s*fuel|all[- ]in)/i);
if (qMatch && !agg.priorMarkQuote) {
agg.priorMarkQuote = latestTurn.split(/\r?\n/)[0].trim().slice(0, 90);
}
}
// Check for cancellation or other-agent notices on this PRO
if (new RegExp(`(?:pro\\s*#?\\s*${proDigits}|${proDigits})[^.\\n]{0,65}\\b(?:has\\s+been\\s+cancel(?:l)?ed|is\\s+cancel(?:l)?ed|never\\s+shipped|completed\\s+by\\s+morse)`, 'i').test(`${mSubj}\n${latestTurn}`)) {
if (/completed\s+by\s+morse/i.test(latestTurn)) {
agg.accessorialNotes.push('Thread notes order was completed by Morse (another agent)');
} else {
agg.cancelledInGmail = true;
agg.accessorialNotes.push('Gmail thread notes order was cancelled');
}
}
// Capture explicit email operational instructions (e.g., Anita emailing "change this to BSR - no appointment or signature required" or Vickie NuStep 2-Man Deluxe)
if (!isFromLaura && new RegExp(`\\b${proDigits}\\b`, 'i').test(`${mSubj}\n${latestTurn}`)) {
if (/\b(?:nustep|deluxe\s+delivery|2[- ]*man|inside\s+to\s+room\s+of\s+choice|white\s+glove)\b/i.test(`${mSubj}\n${latestTurn}`)) {
agg.threadOrTextServiceHints.push('Email Thread: White Glove (2-Man / Deluxe)');
} else if (hasExplicitNoSignatureDropAuthorization_(`${mSubj}\n${latestTurn}`) ||
/\bchange\s+(?:this\s+)?to\s+bsr\b/i.test(`${mSubj}\n${latestTurn}`)) {
agg.threadOrTextServiceHints.push('Email Thread: No Signature Required / Drop');
}
}
// Parse inline Pilot MAWB Cargo Alert text table if present
const cargoParsed = parsePilotCargoAlertPlainTextForPro_(mBody, cleanPro);
if (cargoParsed) {
mergeDocResult(cargoParsed);
}
// Collect PDF / Image / CSV attachments (including `<PRO>.pdf` waybill PDFs on Cargo Alerts & Transfer BOLs!)
let atts = [];
try { atts = msg.getAttachments({ includeInlineImages: false }) || []; } catch (ae) {}
for (const att of atts) {
const classified = classifyGmailAttachmentForPodAudit_(att);
if (!classified) continue;
if (classified.kind === 'csv') {
const csvRes = parsePodCsvAttachmentForPro_(classified.bytes, classified.name, cleanPro);
if (csvRes) mergeDocResult(csvRes);
continue;
}
const nameHasPro = classified.name.toUpperCase().includes(proDigits);
const subjHasPro = mSubj.toUpperCase().includes(proDigits);
if (nameHasPro || subjHasPro || atts.length <= 2) {
let priority = 10;
if (nameHasPro) priority += 55; // Exact `<PRO>.pdf` waybill / POD PDF gets top priority!
if (classified.kind === 'pdf') priority += 20;
if (/pod|waybill|bol|cargo\s+alert/i.test(`${classified.name} ${mSubj}`)) priority += 15;
if (subjHasPro) priority += 15;
candidateBlobsToInspect.push({
priority: priority,
blob: classified.blob,
label: `Gmail "${classified.name}" (${mSubj.slice(0, 32)})`
});
}
}
}
}
} catch (gErr) {
Logger.log(`extractAuthoritativePodBillingData_ Gmail search error (${cleanPro}): ${gErr}`);
}
// Always inspect the actual attached POD / Waybill PDF via Gemini vision so we read the upper-right header,
// lower-right Special Instructions box, printed weight, and street address directly off the POD!
candidateBlobsToInspect.sort((a, b) => b.priority - a.priority);
let geminiCalls = 0;
for (const cand of candidateBlobsToInspect) {
if (geminiCalls >= 2) break;
if (agg.weightLbs && agg.hasPodZoneDetermination && agg.zip) break;
geminiCalls++;
const extracted = extractSingleProFromPodBlobWithGemini_(geminiKey, cand.blob, cand.label, cleanPro);
if (extracted) {
mergeDocResult(extracted);
}
}
// 2. Fallback: Check Drive POD PDF Archive + Pilot Incoming/Processed POD Folders if weight or POD zone read is still missing
if (!agg.weightLbs || !agg.hasPodZoneDetermination) {
const drivePods = findPodPdfsInDrive_([cleanPro]);
if (drivePods.length > 0) {
const drvRes = extractSingleProFromPodBlobWithGemini_(geminiKey, drivePods[0], `Drive POD PDF (${drivePods[0].getName()})`, cleanPro);
if (drvRes) mergeDocResult(drvRes);
}
}
// 3. Also check DispatchTrack's attached POD photo/PDF URLs via Gemini vision ONLY if Gmail/Drive PODs had no weight or zone read yet
//    (Reading the physical POD image/PDF document itself — NEVER trusting a DispatchTrack XML weight field!)
if ((!agg.weightLbs || !agg.hasPodZoneDetermination) && dtMatch && Array.isArray(dtMatch.podUrls) && dtMatch.podUrls.length > 0) {
try {
const podFetch = downloadPodAttachmentsFromMatches_([dtMatch]);
for (let i = 0; i < Math.min(2, podFetch.blobs.length); i++) {
const dtPodRes = extractSingleProFromPodBlobWithGemini_(geminiKey, podFetch.blobs[i], `DT POD Doc (${podFetch.blobs[i].getName()})`, cleanPro);
if (dtPodRes) {
mergeDocResult(dtPodRes);
if (agg.weightLbs && agg.hasPodZoneDetermination) break;
}
}
} catch (dtPodErr) {}
}
// 4. Cross-check Street Address, City, 5-digit ZIP & Completion Date with DispatchTrack (NEVER Weight!)
if (dtMatch) {
if (!agg.consignee && dtMatch.customer) agg.consignee = dtMatch.customer;
if (!agg.address && dtMatch.address) agg.address = dtMatch.address;
if (!agg.city && dtMatch.city) agg.city = dtMatch.city;
const dtZip = validateMichiganZip5_(dtMatch.zip);
if (!agg.zip && dtZip) agg.zip = dtZip;
if (!agg.deliveryDate && dtMatch.date) agg.deliveryDate = dtMatch.date;
if (dtMatch.serviceType) agg.threadOrTextServiceHints.push(`DT Service: ${dtMatch.serviceType}`);
if (dtMatch.notes) agg.threadOrTextServiceHints.push(`DT Notes: ${dtMatch.notes}`);
}
// 5. Synthesize Final Service Level strictly following Mark's Pre-Invoice POD Zone Hierarchy:
//    1) Pickup (Shipper in MI / Pickup Appointment)
//    2) White Glove (Lower-right Special Instructions / 2-Man / Deluxe / Room of Choice / Unpack)
//    3) Drop (ONLY if Upper-Right says "NO SIGNATURE REQUIRED" OR Special Instructions / Email explicitly authorizes drop without signature!)
//    4) Signature Required (Default whenever neither Upper-Right nor Special Instructions authorizes no-signature drop!)
const combinedHints = agg.threadOrTextServiceHints.join(' | ');
const hintImpliesPickup = agg.isPickupOnPod || /\b(?:pickup|pick\s*up|customer\s*returns?|amazon(?:\.com)?\s*-?\s*returns?)\b/i.test(combinedHints);
const hintImpliesWg = agg.specialInstrWhiteGlove || /\b(?:white\s*glove|wga|deluxe|premier|2[- ]*man|two[- ]*man|nustep|room[- ]*of[- ]*choice|unpack|debris\s*removal|full\s*assembly)\b/i.test(combinedHints);
const hintImpliesNoSigDrop = agg.upperRightNoSig || agg.specialInstrDropNoSig || hasExplicitNoSignatureDropAuthorization_(combinedHints);
let finalService = 'Signature Required';
let serviceSource = 'Default (No "No Signature Required" on POD -> Signature Required)';
if (hintImpliesPickup) {
finalService = 'Pickup';
serviceSource = agg.isPickupOnPod ? (agg.podZoneReason || 'POD Shipper-in-MI Pickup') : 'HAWB / DT Pickup';
} else if (hintImpliesWg) {
finalService = 'White Glove';
serviceSource = agg.specialInstrWhiteGlove ? (agg.podZoneReason || 'POD Lower-Right Special Instructions') : 'Email Thread / DT (2-Man / White Glove)';
} else if (hintImpliesNoSigDrop) {
finalService = 'Drop';
serviceSource = agg.hasPodZoneDetermination ? (agg.podZoneReason || 'POD No Signature Required / Drop Without Sig') : 'Special Instructions (No Signature Required / Drop Without Sig)';
} else if (agg.hasPodZoneDetermination && agg.podZoneService) {
finalService = agg.podZoneService;
serviceSource = agg.podZoneReason || 'POD Upper-Right / Special Instructions';
}
return {
foundAnywhere: Boolean(dtMatch || agg.foundInGmailOrDrivePods),
foundInDt: Boolean(dtMatch),
foundInGmailOrDrivePods: agg.foundInGmailOrDrivePods,
weightLbs: agg.weightLbs,
weightSource: agg.weightSource,
consignee: agg.consignee,
address: agg.address,
city: agg.city,
zip: agg.zip,
deliveryDate: agg.deliveryDate,
serviceLevel: finalService,
serviceSource: serviceSource,
accessorialNotes: [...new Set(agg.accessorialNotes.filter(Boolean))].join('; '),
priorMarkQuote: agg.priorMarkQuote,
cancelledInGmail: agg.cancelledInGmail
};
}
// ============================================================================
// STAGE 3 & 4: PER-PRO CHARGE CALCULATOR & TRANSPARENT AUDIT FORMATTER
// ============================================================================
function fmtUsd_(n) {
return '$' + (Number(n) || 0).toFixed(2);
}
/**
* Calculates or retrieves already-billed charges for an array of requested PRO / HAWB numbers.
*/
function calculatePreInvoiceChargesForPros_(proList, dtMatchesByPro, opts) {
const options = opts || {};
const geminiKey = getGeminiApiKey_();
const billedIndex = loadRecentPilotInvoiceIndex_();
const tariffs = loadLivePilotTariffAndFscTables_();
const regionHints = options.regionHintsByPro || {};
const zeroCheckSet = options.zeroChargeCheckPros || new Set();
const srcParts = [];
if (tariffs.lowerAvailable) srcParts.push(`Lower MI: Pilot Invoice #${tariffs.lowerInvoiceNum || 'Latest'}`);
if (tariffs.northAvailable) srcParts.push(`North Zone: Pilot North Invoice #${tariffs.northInvoiceNum || 'Latest'}`);
const tariffSourcesLabel = srcParts.join('  •  ') || 'Drive Invoice Folders';
let atts = [];
try {
atts = msg.getAttachments({ includeInlineImages: false }) || [];
} catch (e) {
continue;
}
const msgDate = msg.getDate() || new Date();
const msgSubject = String(msg.getSubject() || '(No Subject)');
const savedForMsg = [];
for (let i = 0; i < atts.length; i++) {
const csvInfo = isGenuineCsvAttachment_(atts[i]);
if (!csvInfo || !csvInfo.blob) continue;
let sha = '';
try {
sha = computeBytesSha256Hex_(csvInfo.blob.getBytes()).slice(0, 24);
} catch (e) {}
if (sha && shaRegistry[sha]) continue;
const plan = buildCollisionSafeCsvName_(csvInfo.origName, msgDate, `${msgId}_${i + 1}`, csvInfo.bytesLength, existingMap);
if (plan.duplicateInFolder) continue;
csvInfo.blob.setName(plan.fileName);
const created = folder.createFile(csvInfo.blob);
const savedName = created.getName();
savedForMsg.push(savedName);
result.savedFileNames.push(savedName);
result.csvsSaved++;
if (sha) {
shaRegistry[sha] = Date.now();
shaDirty = true;
}
const low = savedName.toLowerCase();
if (!existingMap.has(low)) existingMap.set(low, []);
existingMap.get(low).push(csvInfo.bytesLength);
}
msgRegistry[msgId] = Date.now();
msgDirty = true;
if (savedForMsg.length > 0) {
result.messagesWithCsvs++;
if (logSheet && typeof logAction_ === 'function') {
try {
logAction_(
logSheet,
'CSV-SAVED',
'📄 Drive CSV Auto-Save',
rawFrom,
msgSubject,
'—',
'Maersk',
`Saved ${savedForMsg.length} CSV(s) to ${folderId}`,
savedForMsg.length,
`CSVDL_${msgId}`,
`Saved to Drive (${folderId}): ${savedForMsg.join(', ')}`,
'Auto-downloaded Maersk CSV attachment',
threadId
);
} catch (e) {}
}
}
}
}
if (msgDirty) saveCsvRegistry_(docProps, AUTO_CSV_DOWNLOAD_CONFIG.DOC_PROP_MSG_IDS_KEY, msgRegistry);
if (shaDirty) saveCsvRegistry_(docProps, AUTO_CSV_DOWNLOAD_CONFIG.DOC_PROP_SHA_KEY, shaRegistry);
return result;
}
// === END OF CSV AUTO-DOWNLOADER PATCH ===
// 2. Check Gmail operational threads (e.g. MAWB Cargo Alert `PHONE: 7734253562`, Hub Group / AIT pickup dispatch)
try {
const threads = GmailApp.search(`"${cleanOrd}"`, 0, 5);
for (const th of threads) {
for (const msg of th.getMessages()) {
const body = String(msg.getPlainBody() || '').slice(0, 8000);
const beforeAgentFooter = body.split(/DELIVERY\s+INFORMATION/i)[0] || body;
const pos = beforeAgentFooter.search(new RegExp(escapedOrd, 'i'));
if (pos === -1) continue;
const snippet = beforeAgentFooter.slice(pos, pos + 750);
const labeledPhones = snippet.match(/(?:phone|ph|tel|cell|mobile|contact)\s*[:#-]?\s*(?:\+?1[\s.-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/gi) || [];
if (labeledPhones.length > 0) {
// On MAWB Cargo Alerts (`Shipper PHONE: ... Consignee PHONE: ...`), the last phone on the line is Consignee (unless Pickup)
addCands(labeledPhones.reverse());
}
if (phones.length > 0) return phones;
}
}
} catch (e) {}
return phones;
}
/**
* Cross-references a customer's E.164 phone number(s) in RingCentral's SMS message-store
* and builds a clear chronological digest of our scheduling texts & customer responses.
*/
function lookupRingCentralSmsForOrderPhones_(orderNo, phoneList, customerName) {
const validPhones = (phoneList || []).map(p => normalizeUsPhoneE164_(p)).filter(Boolean);
if (validPhones.length === 0) {
return { hasMessages: false, matchedPhone: '', turns: [], humanDigest: '' };
}
const rcIndex = getRingCentralSmsThreadsIndex_();
for (const ph of validPhones) {
const thread = (rcIndex.byPhone && rcIndex.byPhone[ph]) ? rcIndex.byPhone[ph] : [];
if (!thread || thread.length === 0) continue;
const recentTurns = thread.slice(-6);
const outbounds = thread.filter(t => t.role === 'Zzzzz Dispatch');
const inbounds = thread.filter(t => t.role === 'Customer');
const lastOutbound = outbounds.length > 0 ? outbounds[outbounds.length - 1] : null;
const lastInbound = inbounds.length > 0 ? inbounds[inbounds.length - 1] : null;
let statusHeadline = '';
if (lastOutbound && !lastInbound) {
statusHeadline = `Contacted customer via RingCentral SMS on ${lastOutbound.time} to schedule/confirm appointment — awaiting customer reply.`;
} else if (lastInbound && (!lastOutbound || lastInbound.ts >= lastOutbound.ts)) {
statusHeadline = `Active RingCentral SMS thread — customer replied on ${lastInbound.time}: "${lastInbound.text.slice(0, 160)}"`;
} else if (lastOutbound && lastInbound) {
statusHeadline = `Active RingCentral SMS back-and-forth (${inbounds.length} customer msg(s); last customer reply ${lastInbound.time}, last dispatch reply ${lastOutbound.time}).`;
}
const transcriptLines = recentTurns.map(t =>
`  [${t.time}] ${t.role}: ${t.text.slice(0, 220)}`
);
const humanDigest =
`Order #${orderNo}${customerName ? ' (' + customerName + ')' : ''} — ${statusHeadline}\n` +
`Recent RingCentral SMS Transcript (${recentTurns.length} most recent turn(s)):\n` +
transcriptLines.join('\n');
return {
hasMessages: true,
matchedPhone: ph,
outboundCount: outbounds.length,
inboundCount: inbounds.length,
lastOutboundTime: lastOutbound ? lastOutbound.time : '',
lastInboundTime: lastInbound ? lastInbound.time : '',
statusHeadline: statusHeadline,
turns: recentTurns,
humanDigest: humanDigest
};
}
return { hasMessages: false, matchedPhone: validPhones[0], turns: [], humanDigest: '' };
}
/**
* Master v13 Enrichment Step:
*  1) Checks DispatchTrack FIRST — any order that ALREADY has a scheduled date or active/completed
*     route status in DispatchTrack skips RingCentral lookup completely (zero wasted API calls!).
*  2) For any order that is UNSCHEDULED in DispatchTrack (or not in DispatchTrack XML yet):
*     - Pulls the customer's phone number from DispatchTrack (`m.phones`), Daily Manifest (`T01–T07`),
*       or fallback email/Gmail BOL text.
*     - Cross-references RingCentral SMS history under that phone number (and checks Daily Manifest tabs)
*       so Gemini can report exact scheduling outreach & customer text replies!
*/
/**
* Formats a customer's full name (including `"LAST, FIRST"` or `"FIRST LAST"` or business names)
* into a friendly first name for SMS greetings (ported from Manifest Delivery Confirmations MASTER v92).
*/
function formatCustomerSmsFirstName_(fullName) {
let clean = String(fullName || '').trim();
if (!clean) return 'there';
if (/\b(?:llc|inc|corp|ltd|store|company|furnishings|worldwide|specialists|#\d+)\b/i.test(clean)) {
return 'there';
}
if (clean.includes(',')) {
const parts = clean.split(',').map(p => p.trim()).filter(Boolean);
if (parts.length >= 2 && !/^(?:jr|sr|ii|iii|iv)\.?$/i.test(parts[1].split(/\s+/)[0])) {
clean = parts[1];
} else {
clean = parts[0];
}
}
clean = clean.replace(/^(?:mr|mrs|ms|miss|dr)\.?\s+/i, '').trim();
if (!clean) return 'there';
const first = clean.split(/\s+/)[0].replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, '');
if (!first || first.length < 2) return 'there';
if (/^[BCDFGHJKLMNPQRSTVWXYZ]{2}$/i.test(first)) return first.toUpperCase();
return first.toLowerCase().replace(/(^|[-'])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
}
/**
* Formats a DispatchTrack account name into a clean customer-facing shipper name for SMS
* (NEVER exposing `"Dummy"`, `"- Billing"`, or `"Pilot /"`).
*/
function formatCustomerFacingSmsAccount_(rawAccount) {
const raw = String(rawAccount || '').trim();
if (!raw || raw === 'Auto (All Accounts)') return '';
const cleaned = raw
.replace(/\bdummy\b/gi, ' ')
.replace(/[-–—/\s]*\bbilling\b/gi, ' ')
.replace(/^[-–—/,:;\s]+|[-–—/,:;\s]+$/g, '')
.replace(/\s{2,}/g, ' ')
.trim();
if (!cleaned) return '';
const lower = cleaned.toLowerCase();
if (lower.includes('maersk') || lower === 'pilot' || lower.includes('pilot /') || lower.includes('pilot/')) return 'Maersk';
if (/\bnsd\b/.test(lower)) return 'NSD';
if (lower.includes('hub group')) return 'Hub Group';
if (/\bait\b/.test(lower)) return 'AIT';
if (lower.includes('estes final mile') || lower === 'final mile') return 'Estes Final Mile';
if (lower.includes('estes') || /\befw\b/.test(lower)) return 'Estes';
if (lower.includes('dickerson')) return 'Dickerson Transportation';
if (lower.includes('jb hunt') || lower.includes('j.b. hunt')) return 'JB Hunt';
if (lower.includes('werner')) return 'Werner';
return cleaned;
}
/**
* Extracts a short, natural, customer-safe item description from DispatchTrack `<description>`
* (skipping raw SKUs, piece counts, or internal carrier boilerplate).
*/
function getCleanHeadsUpItemDescription_(rawDesc) {
const oneLine = String(rawDesc || '')
.replace(/^\d+x\s+/i, '')
.replace(/\s*\n+\s*/g, ', ')
.replace(/\s{2,}/g, ' ')
.replace(/[.,;:\s]+$/, '')
.trim();
if (!oneLine || oneLine.length < 3 || oneLine.length > 48) return '';
if (/^(?:n\/?a|none|null|unknown|tbd|freight|general\s*freight|misc|delivery|basic|threshold|pickup|order|item|items|piece|pieces|pallet|pallets|box|boxes|carton|cartons|\d+\s*(?:pc|pcs|piece|pieces|pallet|pallets|box|boxes|ctns?))$/i.test(oneLine)) {
return '';
}
if (/(?:shipment\s*instructions|courtesy\s*precall|damage\s*caused|milage|mileage|hub\s*driver|onsite|order_exception|wi-fi_setup)/i.test(oneLine)) {
return '';
}
if (!/[aeiouy]/i.test(oneLine)) return '';
const alnum = oneLine.replace(/[^a-z0-9]/gi, '');
const digits = oneLine.replace(/\D/g, '');
if (alnum.length > 0 && digits.length >= 4 && (digits.length / alnum.length) > 0.3) return '';
if (/^[A-Z0-9]{2,}[-_][A-Z0-9-_]{3,}$/i.test(oneLine)) return '';
if (oneLine === oneLine.toUpperCase() && /[A-Z]/.test(oneLine)) {
const keepUpper = new Set(['TV', 'HDTV', 'OLED', 'LED', 'BBQ', 'AC', 'XL', 'XXL']);
const titled = oneLine.toLowerCase().replace(/\b([a-z0-9]+)\b/g, (w) => {
const up = w.toUpperCase();
if (keepUpper.has(up)) return up;
if (['and', 'or', 'of', 'with', 'for', 'in', 'on', 'the', 'a', 'an'].includes(w)) return w;
return w.charAt(0).toUpperCase() + w.slice(1);
});
return titled.charAt(0).toUpperCase() + titled.slice(1);
}
return oneLine;
}
function sanitizeOutgoingCustomerSms_(msgText) {
let s = String(msgText || '').trim();
if (!s) return '';
return s
.replace(/\bPilot\s*\/\s*Maersk\b/gi, 'Maersk')
.replace(/\bAIT\s+Worldwide\s+Logistics\b/gi, 'AIT')
.replace(/\bEstes\s+Final\s+Mile\s*[-–—]\s*Billing\b/gi, 'Estes Final Mile')
.replace(/\bDummy\s+EFW\b/gi, 'Estes')
.replace(/\bEstes\s+EFW\b/gi, 'Estes')
.replace(/\b([A-Za-z0-9&.' ]+?)\s+Dummy\b/gi, '$1')
.replace(/\bDummy\b/gi, '')
.replace(/\s*[-–—]\s*Billing\b/gi, '')
.replace(/\s{2,}/g, ' ')
.replace(/\s+([.,!?])/g, '$1')
.trim();
}
/**
* Inspects a DispatchTrack XML order (`serviceType`, `description`, `notes`, `orderNo`, `matchedAccount`)
* + optional email context to determine what type of Delivery or Pickup it is (matching MASTER v92's rules!):
*  - Hub Group / NSD (`R...` prefix) or AIT (`R` anywhere in order #) or explicit `Pickup`/`Return` -> `'PICKUP'`
*  - `Swap` / `Exchange` -> `'SWAP'`
*  - `WGA` / `White Glove w/ Assembly` / `Deluxe` + `Assembly` -> `'WHITE_GLOVE_ASSEMBLY'`
*  - `WG` / `White Glove` / `Deluxe` / `Premier` -> `'WHITE_GLOVE'`
*  - `ROC` / `Room of Choice` -> `'ROOM_OF_CHOICE'`
*  - `Threshold` -> `'THRESHOLD'`
*  - Otherwise -> `'DELIVERY'`
*/
function detectDispatchTrackOrderServiceKind_(dtMatch, orderNo, fallbackEmailContext, fallbackAccountScope) {
const ord = String((dtMatch && dtMatch.orderNo) || orderNo || '').trim().replace(/^#+\s*/, '');
const acct = String((dtMatch && dtMatch.matchedAccount) || fallbackAccountScope || '').trim();
const acctLow = acct.toLowerCase();
const svcType = String((dtMatch && dtMatch.serviceType) || '').trim();
const desc = String((dtMatch && dtMatch.description) || '').trim();
const notes = String((dtMatch && dtMatch.notes) || '').trim();
const emailHint = String(fallbackEmailContext || '').slice(0, 600);
const combined = `${svcType} ${desc} ${notes}`.toLowerCase();
// 1. Swap / Exchange check
if (/\bswap\b|\bexchange\b/.test(combined)) {
return { kind: 'SWAP', label: 'swap delivery', isPickup: false };
}
// 2. Pickup / Merchandise Return check (exact MASTER v92 carrier rules!)
const isNsdPickup = (/\bnsd\b|hub\s*group/.test(acctLow) && /^r\d/i.test(ord));
const isAitPickup = (/\bait\b/.test(acctLow) && /r/i.test(ord) && /\d{5,}/.test(ord));
const cleanedExtra = combined
.replace(/\b(?:do\s+not|don't|cannot|can't|if\s+unable[^.\n]*|if\s+refused[^.\n]*)\s+return\b/g, ' ')
.replace(/\breturn\s+(?:to\s+(?:hub|warehouse|terminal|dock|station|sender)|call|phone|text|message)\b/g, ' ');
const isExplicitPickup =
/\bpick[\s-]*up\b|\breturns?\b|\brtn\b|\brma\b|\breverse\s*logistics\b|\bcall\s*tag\b/i.test(svcType) ||
/\b(?:customer|merchandise|product|item|authorized|scheduled|order)\s*(?:pick[\s-]*up|returns?)\b/.test(cleanedExtra) ||
/\b(?:schedule\s+(?:her|his|their|the|a)?\s*pick[\s-]*up|pickup\s+status|pick\s*up\s+updates?)\b/i.test(emailHint);
if (isNsdPickup || isAitPickup || isExplicitPickup) {
return { kind: 'PICKUP', label: 'pickup', isPickup: true };
}
// 3. Specific Delivery Service Levels from DispatchTrack
if (/\bwga\b|white\s*glove[\s/+&-]*assemb|full\s*assembly/.test(combined)) {
return { kind: 'WHITE_GLOVE_ASSEMBLY', label: 'White Glove delivery with assembly', isPickup: false };
}
if (/\bwg\b|white\s*glove|whiteglove|\bdeluxe\b|\bpremier\b/.test(combined)) {
return { kind: 'WHITE_GLOVE', label: 'White Glove delivery', isPickup: false };
}
if (/\broc\b|room\s*of\s*choice/.test(combined)) {
return { kind: 'ROOM_OF_CHOICE', label: 'Room of Choice delivery', isPickup: false };
}
if (/\bthresh|threshold/.test(combined)) {
return { kind: 'THRESHOLD', label: 'Threshold delivery', isPickup: false };
}
return { kind: 'DELIVERY', label: 'delivery', isPickup: false };
}
/**
* Builds the warm, zero-date-promise customer heads-up SMS letting them know Zzzzz's Moving & Delivery
* has their specific delivery or pickup and will reach out to get it scheduled once we know when our
* truck will be routing in their area.
*/
function buildUnscheduledAreaHeadsUpSms_(dtMatch, orderNo, fallbackEmailContext, fallbackAccountScope) {
const svcInfo = detectDispatchTrackOrderServiceKind_(dtMatch, orderNo, fallbackEmailContext, fallbackAccountScope);
const firstName = formatCustomerSmsFirstName_(dtMatch ? dtMatch.customer : '');
const shipper = formatCustomerFacingSmsAccount_((dtMatch && dtMatch.matchedAccount) || fallbackAccountScope || '');
const cleanItem = getCleanHeadsUpItemDescription_(dtMatch ? dtMatch.description : '');
let shipmentPhrase = '';
if (svcInfo.isPickup) {
if (cleanItem && shipper) shipmentPhrase = `a ${cleanItem} pickup for ${shipper}`;
else if (shipper) shipmentPhrase = `a pickup for ${shipper}`;
else if (cleanItem) shipmentPhrase = `a ${cleanItem} pickup`;
else shipmentPhrase = 'a pickup';
} else {
const svcNoun = svcInfo.label; // e.g. "White Glove delivery", "Room of Choice delivery", "Threshold delivery", "delivery"
const article = /^[aeiou]/i.test(svcNoun) ? 'an' : 'a';
if (cleanItem && shipper) shipmentPhrase = `your ${cleanItem} ${svcNoun} from ${shipper}`;
else if (shipper) shipmentPhrase = `${article} ${svcNoun} for you from ${shipper}`;
else if (cleanItem) shipmentPhrase = `your ${cleanItem} ${svcNoun}`;
else shipmentPhrase = `${article} ${svcNoun} for you`;
}
const actionWord = svcInfo.isPickup ? 'pickup' : 'delivery';
const rawMsg =
`Hello ${firstName}, this is Zzzzz's Moving & Delivery. ` +
`We wanted to let you know that we have ${shipmentPhrase}, and our team will be reaching out to you to get your ${actionWord} scheduled as soon as we know which day our truck will be in your area. ` +
`Thank you!`;
return {
smsText: sanitizeOutgoingCustomerSms_(rawMsg),
serviceLabel: svcInfo.label,
isPickup: svcInfo.isPickup
};
}
/**
* Sends a single proactive heads-up SMS via RingCentral from `CREDS.RC_FROM_NUMBER` (`+16165513255`)
* with Quiet Hours (`8:00 AM – 8:00 PM` Eastern), persistent per-order & per-phone dedup guards,
* and automatic 401 token refresh.
*/
function sendProactiveUnscheduledHeadsUpSms_(orderNo, toPhoneE164, dtMatch, fallbackEmailContext, fallbackAccountScope) {
const cleanPhone = normalizeUsPhoneE164_(toPhoneE164);
if (!cleanPhone) {
return { sent: false, reason: 'No valid 10-digit customer mobile phone' };
}
// 1. Quiet Hours Guard (8:00 AM – 8:00 PM America/Detroit) so nighttime email checks never wake customers!
const now = new Date();
const currentHour = parseInt(Utilities.formatDate(now, CONFIG.TIMEZONE, 'H'), 10);
const startHr = Number(CONFIG.HEADSUP_SMS_START_HOUR !== undefined ? CONFIG.HEADSUP_SMS_START_HOUR : 8);
const endHr = Number(CONFIG.HEADSUP_SMS_END_HOUR !== undefined ? CONFIG.HEADSUP_SMS_END_HOUR : 20);
if (currentHour < startHr || currentHour >= endHr) {
return {
sent: false,
quietHoursDeferred: true,
reason: `Outside SMS hours (${startHr}:00 AM–${endHr - 12}:00 PM ET)`
};
}
// 2. Persistent Per-Order & Per-Phone Dedup Guard (never send more than 1 proactive heads-up text per order or phone!)
const ordKey = String(orderNo || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const phDigits = cleanPhone.replace(/\D/g, '');
const docProps = PropertiesService.getDocumentProperties();
const sCache = CacheService.getScriptCache();
const propOrdKey = `RC_HEADSUP_SENT_ORD_${ordKey}`;
const cachePhKey = `RC_HEADSUP_SENT_PH_${phDigits}`;
const priorOrdSent = ordKey ? docProps.getProperty(propOrdKey) : null;
if (priorOrdSent) {
return { sent: false, alreadySentStamp: priorOrdSent, reason: `Heads-up SMS already sent (${priorOrdSent})` };
}
if (sCache.get(cachePhKey)) {
return { sent: false, reason: 'Heads-up SMS already sent to this phone recently' };
}
const built = buildUnscheduledAreaHeadsUpSms_(dtMatch, orderNo, fallbackEmailContext, fallbackAccountScope);
if (!built.smsText) {
return { sent: false, reason: 'Empty SMS template' };
}
const serverUrl = getRingCentralCred_('RC_SERVER_URL', true) || 'https://platform.ringcentral.com';
const fromNumber = getRingCentralCred_('RC_FROM_NUMBER', false);
let token = getEmailResponderRingCentralToken_(false);
let code = 0;
let body = '';
for (let attempt = 1; attempt <= 2; attempt++) {
const res = UrlFetchApp.fetch(`${serverUrl}/restapi/v1.0/account/~/extension/~/sms`, {
method: 'post',
contentType: 'application/json',
headers: { Authorization: `Bearer ${token}` },
payload: JSON.stringify({
from: { phoneNumber: fromNumber },
to: [{ phoneNumber: cleanPhone }],
text: built.smsText
}),
muteHttpExceptions: true
});
code = res.getResponseCode();
body = res.getContentText() || '';
if (code === 401 && attempt === 1) {
token = getEmailResponderRingCentralToken_(true);
continue;
}
break;
}
if (code === 200 || code === 201) {
const sentStamp = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'MM-dd-yyyy h:mm a');
if (ordKey) {
try { docProps.setProperty(propOrdKey, sentStamp); } catch (pe) {}
}
try { sCache.put(cachePhKey, sentStamp, 21600); } catch (ce) {} // 6-hour same-phone burst guard
// Update in-memory RingCentral memo immediately so multi-order emails with the same customer see the sent text!
if (RC_MESSAGE_STORE_MEMO_ && RC_MESSAGE_STORE_MEMO_.byPhone) {
if (!RC_MESSAGE_STORE_MEMO_.byPhone[cleanPhone]) RC_MESSAGE_STORE_MEMO_.byPhone[cleanPhone] = [];
RC_MESSAGE_STORE_MEMO_.byPhone[cleanPhone].push({
role: 'Zzzzz Dispatch',
text: built.smsText,
time: sentStamp,
ts: Date.now()
});
}
return {
sent: true,
sentStamp: sentStamp,
smsText: built.smsText,
serviceLabel: built.serviceLabel,
isPickup: Boolean(built.isPickup),
toPhone: cleanPhone
};
}
const isLandline = /landline|not\s+sms|non[- ]?sms|sms[- ]?capab|cannot\s+(?:send|receive)\s+sms|not\s+a\s+mobile|featurenotavailable/i.test(body);
return {
sent: false,
isLandline: isLandline,
reason: isLandline
? 'Customer phone appears to be a non-SMS landline'
: `RingCentral SMS HTTP ${code}: ${body.slice(0, 120)}`
};
}
/**
* Master v15 Enrichment & Proactive Heads-Up Step:
*  1) Checks DispatchTrack FIRST — any order that ALREADY has a scheduled date or active/completed
*     route status in DispatchTrack skips RingCentral lookup completely.
*  2) For any order that is UNSCHEDULED in DispatchTrack:
*     - Pulls the customer's phone number from DispatchTrack (`m.phones`), Daily Manifest (`T01–T07`),
*       or fallback email/Gmail BOL text, and checks RingCentral SMS history.
*     - If RingCentral already has text messages with the customer, passes the transcript to Gemini.
*     - NEW IN v15: If RingCentral has ZERO prior text messages with the customer (and the order is in
*       DispatchTrack / known service type, not already on a Daily Manifest sheet, and `opts.allowProactiveSms`
*       is enabled), detects what type of Delivery or Pickup it is in DispatchTrack and sends 1 polite
*       RingCentral heads-up text letting the customer know we have their delivery/pickup and will reach
*       out to schedule once we know when our truck will be in their area!
*/
/**
* Sends an instant RingCentral SMS alert to Mark at `616-292-2837` (`CONFIG.MARK_HARDCOPY_ALERT_PHONE`)
* whenever a carrier emails saying a POD is missing a customer signature and a hardcopy POD pull is needed!
*/
function sendMarkHardcopyPodRequestAlertSms_(ctx) {
const info = ctx || {};
const toMark = normalizeUsPhoneE164_(CONFIG.MARK_HARDCOPY_ALERT_PHONE || '+16162922837') || '+16162922837';
const orders = Array.isArray(info.orderNumbers) && info.orderNumbers.length > 0 ? info.orderNumbers : ['(Check Subject)'];
const dtMap = info.dtMatchesByPro || {};
const orderSummaries = orders.slice(0, 4).map(ord => {
const m = dtMap[String(ord).toUpperCase()] || null;
const cust = m && m.customer ? m.customer : extractCustomerNameFallbackFromEmail_(info.bodyText || '');
const acct = m && m.matchedAccount ? formatPartnerFacingAccount_(m.matchedAccount) : '';
return `#${ord}${cust ? ' (' + cust + ')' : ''}${acct ? ' [' + acct + ']' : ''}`;
});
const cleanSender = String(info.sender || '').replace(/<.*?>/g, '').trim() || String(info.sender || 'Carrier');
const dedupSig = `${orders.join('_')}_${String(info.subject || '').slice(0, 24)}`.replace(/[^A-Za-z0-9_]/g, '').toUpperCase();
const sCache = CacheService.getScriptCache();
if (dedupSig && sCache.get(`MARK_HC_ALERT_${dedupSig}`)) {
return { sent: false, auditNote: 'Hardcopy SMS alert already sent to Mark recently' };
}
const alertText =
`📋 HARDCOPY POD REQUEST ALERT: ${cleanSender} reported no customer signature on bottom of POD for ` +
`${orderSummaries.join(', ')}. Please pull the signed hardcopy POD and send it over.`;
const serverUrl = getRingCentralCred_('RC_SERVER_URL', true) || 'https://platform.ringcentral.com';
const fromNumber = getRingCentralCred_('RC_FROM_NUMBER', false);
let token = getEmailResponderRingCentralToken_(false);
let code = 0;
for (let attempt = 1; attempt <= 2; attempt++) {
const res = UrlFetchApp.fetch(`${serverUrl}/restapi/v1.0/account/~/extension/~/sms`, {
method: 'post',
contentType: 'application/json',
headers: { Authorization: `Bearer ${token}` },
payload: JSON.stringify({
from: { phoneNumber: fromNumber },
to: [{ phoneNumber: toMark }],
text: alertText.slice(0, 450)
}),
muteHttpExceptions: true
});
code = res.getResponseCode();
if (code === 401 && attempt === 1) {
token = getEmailResponderRingCentralToken_(true);
continue;
}
break;
}
if (code === 200 || code === 201) {
if (dedupSig) {
try { sCache.put(`MARK_HC_ALERT_${dedupSig}`, '1', 21600); } catch (e) {}
}
return {
sent: true,
auditNote: `📲 Alerted Mark (616-292-2837) via RC SMS: Hardcopy POD pull needed for ${orderSummaries.join(', ')}`
};
}
return { sent: false, auditNote: `Hardcopy RC SMS alert HTTP ${code}` };
}
function extractCustomerNameFallbackFromEmail_(bodyText) {
const lines = extractLatestEmailTurnOnly_(bodyText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
for (const ln of lines) {
const m = ln.match(/(?:consignee|customer|name)\s*[:#-]\s*([A-Z][A-Za-z .'-]{2,40})/i);
if (m) return m[1].trim();
}
return '';
}
/**
* Checks Gmail threads mentioning `orderNo` to count:
*  1) How many unanswered carrier pickup/scheduling request emails exist (`unrespondedCarrierEmails`)
*     where none of our teammates (`CONFIG.TEAMMATE_EMAILS`) replied yet, AND captures the full email text
*     + customer name/address/phone so we can print that email into the Drive Print Folder if no PDF POD exists!
*  2) How many outbound customer emails Zzzzz's sent to the customer (`ourUnansweredCustomerEmails`) with 0 replies.
*/
function inspectGmailHistoryForUnscheduledOrder_(orderNo, currentThreadId) {
const cleanOrd = String(orderNo || '').trim();
const result = {
foundInGmail: false,
unrespondedCarrierEmailCount: 0,
ourOutboundToCustomerCount: 0,
customerEmailReplied: false,
isPickupHint: false,
extractedCustomerName: '',
extractedPhone: '',
sourceEmailSubject: '',
sourceEmailFrom: '',
sourceEmailDate: '',
sourceEmailPlainBody: ''
};
if (!cleanOrd || cleanOrd.length < 6) return result;
const teamSet = new Set((CONFIG.TEAMMATE_EMAILS || []).map(x => x.toLowerCase()));
try {
const threads = GmailApp.search(`"${cleanOrd.replace(/"/g, '')}"`, 0, 10);
for (const th of threads) {
const msgs = th.getMessages();
if (!msgs || msgs.length === 0) continue;
let threadHasTeammateReply = false;
for (const m of msgs) {
const fLow = String(m.getFrom() || '').toLowerCase();
const subj = String(m.getSubject() || '');
if (/Delivery Costs Report - Invoice #|Invoice #\d+ - Zzzzz/i.test(subj)) continue;
result.foundInGmail = true;
const body = String(m.getPlainBody() || '').slice(0, 8000);
if (/\b(?:pick\s*up|pickup|customer\s*return|amazon(?:\.com)?\s*-?\s*returns?|return\s*routing)\b/i.test(`${subj} ${body.slice(0, 900)}`)) {
result.isPickupHint = true;
}
const isTeam = Array.from(teamSet).some(t => t && fLow.includes(t));
if (isTeam) {
threadHasTeammateReply = true;
} else if (!result.sourceEmailPlainBody || (!currentThreadId || th.getId() !== currentThreadId)) {
result.sourceEmailSubject = subj;
result.sourceEmailFrom = m.getFrom() || '';
result.sourceEmailDate = m.getDate() ? Utilities.formatDate(m.getDate(), CONFIG.TIMEZONE, 'MM-dd-yyyy h:mm a') : '';
result.sourceEmailPlainBody = extractLatestEmailTurnOnly_(body) || body.slice(0, 2000);
if (!result.extractedPhone) {
const phs = extractCleanCustomerPhonesFromCandidates_([body.split(/DELIVERY\s+INFORMATION/i)[0] || body]);
if (phs.length > 0) result.extractedPhone = phs[0];
}
if (!result.extractedCustomerName) {
result.extractedCustomerName = extractCustomerNameFallbackFromEmail_(body);
}
}
}
if (!threadHasTeammateReply && (!currentThreadId || th.getId() !== currentThreadId)) {
result.unrespondedCarrierEmailCount++;
}
}
} catch (e) {
Logger.log(`inspectGmailHistoryForUnscheduledOrder_ (${cleanOrd}) note: ${e}`);
}
return result;
}
/**
* Master v17 Enrichment, Unresponsive-Pickup Cancel Rule, Proactive Heads-Up SMS & Print-Folder Stager:
*  1) Checks DispatchTrack FIRST — orders already scheduled or delivered skip RingCentral lookup.
*  2) For orders NOT in DispatchTrack or NOT yet scheduled:
*     - Pulls customer phone from DispatchTrack -> Daily Manifests -> Gmail Cargo Alert/BOL/Dispatch email.
*     - Checks RingCentral SMS history & Gmail thread history:
*         * RULE A (PICKUP WITH 2+ UNANSWERED ATTEMPTS): If it is a Pickup and we sent >= 2 outbound RingCentral
*           texts with 0 customer replies (or >= 2 unanswered customer outreach messages), flags:
*           `2+ UNANSWERED OUTREACH ATTEMPTS — CUSTOMER NOT RESPONSIVE: Tell carrier this customer is not being
*           responsive and the order needs to be canceled!` (Skips printing!)
*         * RULE B (ACTIVE RINGCENTRAL CONVERSATION): Passes chronological SMS transcript to Gemini.
*         * RULE C (0 PRIOR OUTREACH / UNRESPONDED EMAIL):
*             1. Sends 1 polite RingCentral heads-up SMS to the customer (when valid mobile # & 8 AM–8 PM).
*             2. Always stages the order's POD attachment — OR if no POD PDF exists, saves/prints the unresponded
*                dispatch email / Google Doc print sheet — into `1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q` (Pickups) or
*                `1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG` (Deliveries)!
*             3. Instructs Gemini to reply that we will reach out to this customer and get them scheduled!
*/
function enrichUnscheduledOrdersWithRingCentralSms_(orderNumbers, dtMatches, currentEmailText, optionalOpts) {
const opts = optionalOpts || {};
const matchesByUpper = {};
for (const m of (dtMatches || [])) {
if (m.orderNo) matchesByUpper[String(m.orderNo).toUpperCase()] = m;
if (m.queriedOrderNo) matchesByUpper[String(m.queriedOrderNo).toUpperCase()] = m;
}
const unscheduledItems = [];
for (const ord of (orderNumbers || [])) {
const m = matchesByUpper[String(ord).toUpperCase()] || null;
if (isOrderUnscheduledInDispatchTrack_(m)) {
unscheduledItems.push({ orderNo: ord, dtMatch: m });
}
}
if (unscheduledItems.length === 0) {
return { contextBlock: '', shortSummaryTag: '', auditNote: '' };
}
const blockLines = [];
const shortTags = [];
const auditNotes = [];
for (const item of unscheduledItems) {
const ord = item.orderNo;
const m = item.dtMatch;
const manifestHit = lookupRecentDailyManifestRowByOrder_(ord);
const gmailHist = (!m || !m.phone) ? inspectGmailHistoryForUnscheduledOrder_(ord, opts.threadId || '') : { foundInGmail: false, unrespondedCarrierEmailCount: 0 };
const svcInfo = detectDispatchTrackOrderServiceKind_(
m,
ord,
`${currentEmailText || ''}\n${gmailHist.sourceEmailSubject || ''}\n${gmailHist.sourceEmailPlainBody || ''}`,
opts.accountScope || ''
);
const isPickupOrder = Boolean(svcInfo.isPickup || gmailHist.isPickupHint);
let phones = (m && Array.isArray(m.phones) && m.phones.length > 0) ? m.phones.slice() : [];
if (manifestHit && manifestHit.phone && !phones.includes(manifestHit.phone)) {
phones.push(manifestHit.phone);
}
if (gmailHist.extractedPhone && !phones.includes(gmailHist.extractedPhone)) {
phones.push(gmailHist.extractedPhone);
}
if (phones.length === 0) {
phones = findFallbackCustomerPhonesFromEmailAndGmail_(ord, currentEmailText);
}
const custName = (m && m.customer) || (manifestHit && manifestHit.customer) || gmailHist.extractedCustomerName || '';
let rcRes = { hasMessages: false, outboundCount: 0, inboundCount: 0 };
if (phones.length > 0 && !opts.skipRingCentralLookup) {
rcRes = lookupRingCentralSmsForOrderPhones_(ord, phones, custName);
}
// === RULE A: PICKUP WITH 2+ UNANSWERED OUTREACH ATTEMPTS -> TELL CARRIER CUSTOMER NOT RESPONSIVE & CANCEL! ===
if (isPickupOrder && rcRes.hasMessages && rcRes.outboundCount >= 2 && rcRes.inboundCount === 0) {
blockLines.push(
`Order #${ord}${custName ? ' (' + custName + ')' : ''} [PICKUP — 2+ UNANSWERED OUTREACH ATTEMPTS — CUSTOMER NOT RESPONSIVE]: ` +
`We have sent ${rcRes.outboundCount} scheduling text messages via RingCentral (most recently on ${rcRes.lastOutboundTime}) with 0 responses from the customer. ` +
`MANDATORY REPLY INSTRUCTION FOR #${ord}: Tell the carrier clearly that this customer is not being responsive and this pickup order needs to be canceled!`
);
shortTags.push(`${ord}: Unresponsive Pickup -> Needs Cancel`);
auditNotes.push(`Pickup Cancel Flag [${ord}]: ${rcRes.outboundCount} unanswered RC texts`);
continue;
}
// === RULE B: EXISTING RINGCENTRAL CONVERSATION OR ALREADY ON DAILY MANIFEST ===
if (rcRes.hasMessages || manifestHit) {
// If NOT yet on a Daily Manifest (`!manifestHit`), still make sure its POD (or Google Doc) is staged in the Print Folder right now!
if (!manifestHit && opts.alwaysStageUnscheduledPod && (m || gmailHist.foundInGmail)) {
try {
const stgExisting = stagePodOrCreatePrintDocAfterSms_({
orderNo: ord,
isPickup: isPickupOrder,
serviceLabel: svcInfo.label,
customerName: custName,
customerPhone: phones[0] || '',
sentStamp: rcRes.lastOutboundTime ? `Prior RC SMS (${rcRes.lastOutboundTime})` : 'Active SMS outreach',
dtMatch: m,
gmailHist: gmailHist,
accountScope: opts.accountScope || '',
sender: opts.sender || '',
subject: opts.subject || '',
currentEmailText: currentEmailText,
currentThreadId: opts.threadId || '',
currentThreadMessages: opts.threadMessages || [],
totalOrdersInCurrentEmail: (orderNumbers || []).length
});
if (stgExisting && stgExisting.auditSummary && stgExisting.status !== 'ALREADY_IN_FOLDER') {
auditNotes.push(stgExisting.auditSummary);
}
} catch (stgBErr) {}
}
const parts = [];
if (manifestHit) {
parts.push(
`DAILY MANIFEST SHEET MATCH (${manifestHit.manifestName} • Truck ${manifestHit.truck}): ` +
`Scheduled Date: ${manifestHit.schedDate || 'TBD'}${manifestHit.timeWindow ? ' (' + manifestHit.timeWindow + ')' : ''} | ` +
`Confirmation Status: ${manifestHit.confirmedStatus || 'Pending'} | Route Status: ${manifestHit.deliveryStatus || 'Scheduled'}` +
(manifestHit.specialInstructions ? ` | Driver/Office Notes: ${manifestHit.specialInstructions}` : '')
);
}
if (rcRes.hasMessages) {
parts.push(rcRes.humanDigest);
shortTags.push(`${ord}: RC SMS (${rcRes.inboundCount > 0 ? 'Cust Replied' : '1 Text Sent'})`);
auditNotes.push(`RC SMS [${ord}]: ${rcRes.outboundCount} sent / ${rcRes.inboundCount} recv`);
} else if (manifestHit) {
shortTags.push(`${ord}: On ${manifestHit.manifestName} (${manifestHit.confirmedStatus || 'Routed'})`);
auditNotes.push(`Manifest [${ord}]: ${manifestHit.manifestName} ${manifestHit.truck}`);
}
blockLines.push(parts.join('\n'));
continue;
}
// === RULE C: NOT SCHEDULED IN DT & 0 RINGCENTRAL TEXTS YET -> SEND PROACTIVE HEADS-UP SMS (IF ELIGIBLE) + ALWAYS STAGE POD/DOC IMMEDIATELY! ===
if (opts.allowProactiveSms || opts.alwaysStageUnscheduledPod) {
let sendOutcome = { sent: false, reason: opts.allowProactiveSms ? 'No customer phone on file yet' : 'SMS paused/off', isPickup: isPickupOrder, serviceLabel: svcInfo.label };
if (opts.allowProactiveSms && phones.length > 0) {
const syntheticMatch = m || {
customer: custName || '',
matchedAccount: opts.accountScope || '',
description: '',
serviceType: isPickupOrder ? 'Pickup' : 'Delivery',
notes: ''
};
sendOutcome = sendProactiveUnscheduledHeadsUpSms_(
ord,
phones[0],
syntheticMatch,
`${currentEmailText || ''}\n${gmailHist.sourceEmailPlainBody || ''}`,
opts.accountScope || ''
);
}
// Stage the POD attachment — OR print the unresponded dispatch email / Google Doc notice — into Mark's exact Drive print folder
// (`1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q` for Pickups, `1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG` for Deliveries) whenever the order is ours in DT or Gmail!
let printStageNote = '';
if (CONFIG.STAGE_POD_TO_PRINT_AFTER_SMS !== false && (m || gmailHist.foundInGmail || sendOutcome.sent)) {
try {
const stageRes = stagePodOrCreatePrintDocAfterSms_({
orderNo: ord,
isPickup: isPickupOrder,
serviceLabel: svcInfo.label,
customerName: custName,
customerPhone: phones[0] || '',
sentStamp: sendOutcome.sent ? sendOutcome.sentStamp : 'Pending outreach',
dtMatch: m,
gmailHist: gmailHist,
accountScope: opts.accountScope || '',
sender: opts.sender || '',
subject: opts.subject || '',
currentEmailText: currentEmailText,
currentThreadId: opts.threadId || '',
currentThreadMessages: opts.threadMessages || [],
totalOrdersInCurrentEmail: (orderNumbers || []).length
});
if (stageRes && stageRes.auditSummary) {
printStageNote = stageRes.auditSummary;
auditNotes.push(stageRes.auditSummary);
}
} catch (stageErr) {
Logger.log(`stagePodOrCreatePrintDocAfterSms_ (${ord}) error: ${stageErr}`);
}
}
if (sendOutcome.sent) {
blockLines.push(
`Order #${ord}${custName ? ' (' + custName + ')' : ''}: Not yet scheduled in DispatchTrack (${svcInfo.label}) and had 0 prior outreach — ` +
`WE JUST SENT A HEADS-UP SMS VIA RINGCENTRAL AT ${sendOutcome.sentStamp}: "${sendOutcome.smsText}"` +
(printStageNote ? ` AND queued paperwork to print (${printStageNote}).` : '.') +
` Tell the carrier we have sent the customer an initial notification and will reach out to get them scheduled!`
);
shortTags.push(`${ord}: Sent RC SMS + Queued Print`);
auditNotes.unshift(`Proactive RC SMS Sent [${ord} -> ${formatDisplayPhone_(sendOutcome.toPhone)}]: ${svcInfo.label}`);
} else if (m || gmailHist.foundInGmail) {
blockLines.push(
`Order #${ord}${custName ? ' (' + custName + ')' : ''}: Not yet scheduled in DispatchTrack (${svcInfo.label}) and we had not responded/scheduled yet` +
(printStageNote ? ` — paperwork/email has now been queued in our print folder (${printStageNote}).` : '.') +
` MANDATORY REPLY INSTRUCTION FOR #${ord}: Tell the carrier clearly that we will reach out to this customer and get them scheduled!`
);
shortTags.push(`${ord}: Queued to Print & Schedule`);
}
} else if (opts.simulateProactivePreview && (m || phones.length > 0)) {
const previewBuilt = buildUnscheduledAreaHeadsUpSms_(
m || { customer: custName || '', matchedAccount: opts.accountScope || '', serviceType: isPickupOrder ? 'Pickup' : 'Delivery' },
ord,
currentEmailText,
opts.accountScope || ''
);
const targetFolderIdLabel = isPickupOrder ? 'Pickups to Print (1lulgmj...)' : 'PODs to Print (1NSY9VY...)';
blockLines.push(
`Order #${ord}${custName ? ' (' + custName + ')' : ''}: Unscheduled (${previewBuilt.serviceLabel}) with 0 prior RingCentral texts — ` +
`[SANDBOX PREVIEW: On a live run, RingCentral WOULD TEXT ${phones[0] ? formatDisplayPhone_(phones[0]) : '(customer phone)'}: "${previewBuilt.smsText}" ` +
`AND stage the POD/email into Drive folder ${targetFolderIdLabel}]`
);
} else if (phones.length > 0) {
blockLines.push(
`Order #${ord}${custName ? ' (' + custName + ')' : ''}: Unscheduled in DispatchTrack; checked RingCentral SMS for customer phone on file (last ${CONFIG.RC_LOOKBACK_DAYS || 14} days) — 0 text messages sent/received yet.`
);
auditNotes.push(`RC SMS [${ord}]: Checked phone — 0 texts yet`);
}
}
if (blockLines.length === 0) {
return { contextBlock: '', shortSummaryTag: '', auditNote: '' };
}
const header = [
=== RINGCENTRAL CUSTOMER SMS OUTREACH & PRINT-QUEUE STATUS (FOR ORDERS NOT YET SCHEDULED IN DISPATCHTRACK) ===',
INSTRUCTION: Follow each order\'s status below strictly: (1) If flagged `2+ UNANSWERED OUTREACH ATTEMPTS — CUSTOMER NOT RESPONSIVE` on a Pickup, state that the customer is not being responsive and the order needs to be canceled; (2) If we just sent a heads-up text or queued an unresponded order to print, state clearly that we will reach out to this customer and get them scheduled. Do NOT expose raw phone numbers unless already in the email.'
].join('\n');
return {
contextBlock: `${header}\n${blockLines.join('\n---\n')}`,
shortSummaryTag: shortTags.slice(0, 3).join('; '),
auditNote: auditNotes.slice(0, 4).join(' | ')
};
}
/**
* Recovers missing carrier Order/Return #s when an incoming email omits the order number in the subject/body
* by searching recent Daily Manifest tabs and recent Gmail carrier threads by the customer's 10-digit phone number!
*/
function recoverMissingOrdersByPhoneOrCustomerInEmail_(subjectText, bodyText, excludeThreadId) {
const latestTurn = extractLatestEmailTurnOnly_(bodyText || '');
const phones = extractCleanCustomerPhonesFromCandidates_([latestTurn]);
const recovered = [];
const seen = new Set();
let sourceNote = '';
const addOrd = (o) => {
const c = String(o || '').trim();
if (!c) return;
const k = c.toUpperCase();
if (!seen.has(k)) { seen.add(k); recovered.push(c); }
};
if (phones.length > 0 && CONFIG.MANIFEST_FOLDER_ID) {
try {
lookupRecentDailyManifestRowByOrder_('__INIT_CACHE__');
const mapObj = RECENT_MANIFEST_ORDER_MEMO_ || {};
const phoneSet = new Set(phones);
Object.keys(mapObj).forEach(ordKey => {
const rec = mapObj[ordKey];
if (rec && rec.phone && phoneSet.has(rec.phone)) addOrd(ordKey);
});
if (recovered.length > 0) {
sourceNote = `Recovered Order #${recovered.join(', ')} via Daily Manifest phone match`;
return { orders: recovered.slice(0, 4), note: sourceNote };
}
} catch (me) {}
}
if (phones.length > 0) {
for (const e164 of phones.slice(0, 2)) {
const ten = e164.replace(/\D/g, '').slice(-10);
if (ten.length !== 10) continue;
try {
const fmtHyphen = `${ten.slice(0, 3)}-${ten.slice(3, 6)}-${ten.slice(6)}`;
const threads = GmailApp.search(`"${ten}" OR "${fmtHyphen}" newer_than:30d`, 0, 6);
for (const th of threads) {
if (excludeThreadId && th.getId() === excludeThreadId) continue;
for (const m of th.getMessages()) {
const mSubj = String(m.getSubject() || '');
const mBody = extractLatestEmailTurnOnly_(m.getPlainBody() || '');
const foundInSubj = extractOrderNumbers_(mSubj);
const foundInBody = foundInSubj.length > 0 ? foundInSubj : extractOrderNumbers_(mBody);
foundInBody.forEach(addOrd);
}
if (recovered.length > 0) {
sourceNote = `Recovered Order #${recovered.join(', ')} from Gmail by customer phone (${formatDisplayPhone_(e164)})`;
return { orders: recovered.slice(0, 4), note: sourceNote };
}
}
} catch (ge) {}
}
}
return { orders: recovered, note: sourceNote };
}
/**
* Direct RingCentral SMS cross-reference when an email has NO order number anywhere in Gmail/DispatchTrack,
* but DOES list a customer phone number in the email body!
*/
function enrichDirectEmailPhonesWithRingCentralSms_(emailText, optionalOpts) {
const opts = optionalOpts || {};
const latestTurn = extractLatestEmailTurnOnly_(emailText || '');
const phones = extractCleanCustomerPhonesFromCandidates_([latestTurn]);
if (phones.length === 0) {
return { contextBlock: '', shortSummaryTag: '', auditNote: '' };
}
const svcDirect = detectDispatchTrackOrderServiceKind_(null, '', emailText, opts.accountScope || '');
const rcRes = lookupRingCentralSmsForOrderPhones_('(Unnumbered Request)', phones, '');
if (svcDirect.isPickup && rcRes.hasMessages && rcRes.outboundCount >= 2 && rcRes.inboundCount === 0) {
return {
contextBlock: `=== RINGCENTRAL CUSTOMER SMS OUTREACH CHECK ===\n[PICKUP — 2+ UNANSWERED OUTREACH ATTEMPTS]: Sent ${rcRes.outboundCount} texts to ${formatDisplayPhone_(phones[0])} with 0 customer replies. Tell the carrier clearly that this customer is not being responsive and this pickup order needs to be canceled!`,
shortSummaryTag: 'Unresponsive Pickup -> Cancel',
auditNote: `Pickup Cancel Flag [${formatDisplayPhone_(phones[0])}]: ${rcRes.outboundCount} unanswered RC texts`
};
}
if (!rcRes.hasMessages) {
if (opts.allowProactiveSms) {
const phTag = phones[0].replace(/\D/g, '').slice(-10);
const pseudoOrd = `PHONE-${phTag}`;
const sendOutcome = sendProactiveUnscheduledHeadsUpSms_(
pseudoOrd,
phones[0],
{ customer: extractCustomerNameFallbackFromEmail_(emailText), matchedAccount: opts.accountScope || '' },
emailText,
opts.accountScope || ''
);
if (sendOutcome.sent) {
let stageNote = '';
if (CONFIG.STAGE_POD_TO_PRINT_AFTER_SMS !== false) {
try {
const stageRes = stagePodOrCreatePrintDocAfterSms_({
orderNo: `Order Not Listed (Phone ${formatDisplayPhone_(phones[0])})`,
dedupToken: phTag,
isPickup: Boolean(sendOutcome.isPickup),
serviceLabel: sendOutcome.serviceLabel,
customerName: extractCustomerNameFallbackFromEmail_(emailText),
customerPhone: sendOutcome.toPhone,
sentStamp: sendOutcome.sentStamp,
dtMatch: null,
accountScope: opts.accountScope || '',
sender: opts.sender || '',
subject: opts.subject || '',
currentEmailText: emailText,
currentThreadId: opts.threadId || '',
currentThreadMessages: opts.threadMessages || [],
totalOrdersInCurrentEmail: 1
});
if (stageRes && stageRes.auditSummary) stageNote = stageRes.auditSummary;
} catch (se) {}
}
return {
contextBlock: `=== RINGCENTRAL CUSTOMER SMS OUTREACH CHECK ===\nChecked RingCentral SMS for ${formatDisplayPhone_(phones[0])} (0 prior texts) — WE JUST SENT A PROACTIVE HEADS-UP SMS AT ${sendOutcome.sentStamp}: "${sendOutcome.smsText}"${stageNote ? ' (' + stageNote + ')' : ''}. Tell the carrier we will reach out to this customer and get them scheduled.`,
shortSummaryTag: 'Sent RC Heads-Up SMS' + (sendOutcome.isPickup ? ' + Pickup Print' : ' + POD Print'),
auditNote: [`Proactive RC SMS Sent [${formatDisplayPhone_(phones[0])}]`, stageNote].filter(Boolean).join(' | ')
};
}
}
return {
contextBlock: `=== RINGCENTRAL CUSTOMER SMS OUTREACH CHECK ===\nChecked RingCentral SMS for customer phone ${formatDisplayPhone_(phones[0])} (last ${CONFIG.RC_LOOKBACK_DAYS || 14} days) — 0 text messages sent/received yet.`,
shortSummaryTag: 'RC SMS: 0 texts yet',
auditNote: `RC SMS [${formatDisplayPhone_(phones[0])}]: 0 texts yet`
};
}
return {
contextBlock: `=== RINGCENTRAL CUSTOMER SMS OUTREACH CHECK ===\n${rcRes.humanDigest}`,
shortSummaryTag: `RC SMS (${rcRes.inboundCount > 0 ? 'Cust Replied' : 'Text Sent'})`,
auditNote: `RC SMS [${formatDisplayPhone_(rcRes.matchedPhone)}]: ${rcRes.outboundCount} sent / ${rcRes.inboundCount} recv`
};
}
// ============================================================================
// GOOGLE DRIVE POD & PICKUP PRINT-QUEUE STAGING MODULE (v17)
// (Delivery ID: `1NSY9VYi4o_M5Eh3YSujPnCu3knn_3sXG` • Pickup ID: `1lulgmjXz2PpqZtzs0ddWazBXJ4LZTv3q`)
// ============================================================================
// 1. Escalation / Service Complaint / Billing & Invoice Discrepancy (Non-Pickup-Schedule) -> Force DRAFT
if (/\b(?:scheduling complaint|reported rude|escalating for not|wg not completed|assembly was not completed|chargeback|claim filed|invoice\s*#\s*\d+|you have not sent the charges|remittance|billing|overcharge|attempt charge)\b/i.test(scanText)) {
return {
code: 'ESCALATION_OR_BILLING',
badge: '⚠️ Escalation / Billing',
forceDraft: true,
forceDraftReason: 'Service escalation or billing discrepancy — forced DRAFT for Mark\'s personal review.',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — SERVICE ESCALATION OR BILLING / INVOICE INQUIRY:',
'- Keep your tone calm, factual, and professional. Never sound defensive or admit financial liability without verification.',
'- If DispatchTrack data is available below, cite the exact recorded status, scheduled/completed date, time window, and whether delivery photos/PODs are on file.',
- If this is a billing/HAWB typo or missing charge question, acknowledge the note clearly and leave a brief `[VERIFY BILLING / UPDATE INVOICE DETAILS]` placeholder if an exact dollar figure or invoice edit needs Mark\'s confirmation.'
].join('\n')
};
}
// 2. Rate / Deluxe / Beyond / Forward Air Recovery / Packing / Disposal Quote Request -> Force DRAFT (never invent rates!)
if (/\b(?:provide\s+(?:a|an)\s+(?:all[- ]in\s+)?quote|quote\s+(?:for|and\s+an\s+update)|deluxe\s+delivery|nustep|beyond\s+for\s+you|how\s+much\s+would\s+it\s+cost\s+to\s+dispose|packing\s+quote|rate\s+for\s+delivery)\b/i.test(scanText)) {
return {
code: 'QUOTE_REQUEST',
badge: '💲 Rate / Beyond Quote',
forceDraft: true,
forceDraftReason: 'Rate / Beyond / Deluxe quote requested — forced DRAFT with rate placeholder so AI never guesses pricing.',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — RATE / BEYOND / DELUXE / DISPOSAL QUOTE REQUEST (CRITICAL):',
'- NEVER invent or guess a dollar amount! Place a clear placeholder right near the top such as `[ENTER QUOTE, e.g., $___ plus fuel / $___ all-in]` so Mark can fill in the exact number in 2 seconds.',
- Match Mark\'s concise, direct quoting voice:',
  * If it is a Maersk / NuStep Deluxe Delivery (2-man inside Room of Choice, unpack, debris removal, 30-min pre-call, hand-call 24h prior): confirm receipt of the special 2-man White Glove & hand-call instructions along with the rate placeholder (plus share the scheduled date/window if already in DispatchTrack).',
  * If it is an AIT Beyond / Forward Air GRR dock recovery quote with a strict requested due date: include the all-in rate placeholder AND note politely (just like Mark\'s standard policy) that while we will recover and get it on the first available route, exact rural delivery dates depend on which day our truck is in that area that week and cannot be guaranteed until we route closer to that week.',
  * If it is a damaged-freight disposal or packing quote: confirm whether the item is on our dock (`[CONFIRM ON DOCK]`) and provide `[ENTER DISPOSAL / PACKING RATE: $___]`.'
].join('\n')
};
}
// 3. Warehouse Inbound Trailer / Linehaul Appointment or Holiday Closure Inquiry -> Force DRAFT
if (/\b(?:inbound\s+appointment|delivery\s+appointment\s+(?:for|request)|make\s+a\s+delivery\s+appointment|open\s+tomorrow\s+to\s+receive\s+our\s+normal\s+truck|closed\s+on\s+12\/31|box\s+count[\s\S]{0,40}cubes)\b/i.test(scanText)) {
return {
code: 'WAREHOUSE_INBOUND_APPT',
badge: '🏭 Dock Appt / Hours',
forceDraft: true,
forceDraftReason: 'Warehouse inbound trailer appointment or holiday hours check — forced DRAFT to verify dock schedule.',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — INBOUND LINEHAUL / WAREHOUSE DOCK APPOINTMENT OR HOLIDAY HOURS:',
'- Reference the specific Load / Ref #, box/piece count, and requested delivery date & time mentioned in the email.',
- Include a clear `[CONFIRM DOCK APPT / HOURS: Confirmed for requested date & time — OR suggest alternate day/time if closed for holiday]` note so Mark can verify warehouse hours before sending.'
].join('\n')
};
}
// 3b. Carrier Follow-Up Saying POD Has No Customer Signature on Bottom -> Explain Driver Pre-Sign Photo + Alert Mark via RC SMS!
if (/\b(?:no\s+(?:customer\s+|consignee\s+)?sig(?:nature)?|missing\s+(?:the\s+)?(?:customer\s+|consignee\s+)?sig(?:nature)?|without\s+(?:a\s+)?(?:customer\s+)?sig(?:nature)?|not\s+signed|isn'?t\s+signed|unsigned\s+pod|pod\s+(?:is\s+)?not\s+signed|doesn'?t\s+have\s+(?:a\s+)?sig(?:nature)?|does\s+not\s+have\s+(?:a\s+)?sig(?:nature)?|need(?:s)?\s+(?:a\s+)?signed\s+(?:pod|copy)|blank\s+signature)\b/i.test(scanText) &&
!/\b(?:no\s+signature\s+required|change\s+(?:this\s+)?to\s+bsr|drop\s+without\s+signature)\b/i.test(scanText)) {
return {
code: 'MISSING_POD_SIGNATURE_FOLLOWUP',
badge: '✍️ Unsigned POD -> Pull Hardcopy',
forceDraft: false,
forceDraftReason: '',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — CARRIER REPORTS NO CUSTOMER SIGNATURE ON BOTTOM OF POD:',
- Reply politely and directly in Mark\'s dispatch voice.',
'- Explain clearly that the driver must have taken the POD photo prior to obtaining the signature from the customer, and let them know we will pull the signed hardcopy POD and send it over to them.',
- Reference the Order / HAWB / PRO number(s) and Customer Name (if listed in DISPATCHTRACK LOOKUP DATA below).',
- Note: If a signed hardcopy Pilot POD WAS found in our scanned hardcopy folder and `POD ATTACHMENTS STATUS` confirms it is ALREADY ATTACHED to this reply, let them know the driver had snapped the DispatchTrack photo before getting the signature, and confirm that the signed hardcopy POD is attached right here!'
].join('\n')
};
}
// 4. OS&D: Missing Piece / Unmanifested Dock Check / Damaged Freight / Refusal / RA Label Photo
if (/\b(?:missing\s+\d*\s*(?:pc|pcs|piece|pieces|box|boxes|sku)|check\s+(?:your\s+)?dock|on\s+your\s+dock|unmanifested|didn'?t\s+receive\s+this\s+shipment|shortage|concealed\s+damage|damaged|refused|pic(?:ture)?\s+of\s+the\s+shipper\s+label|request\s+disposition|return\s+bol)\b/i.test(scanText)) {
const needsPhysicalDockCheck = /\b(?:check\s+(?:your\s+)?dock|on\s+your\s+dock|unmanifested|didn'?t\s+receive\s+this\s+shipment|missing\s+\d*\s*(?:pc|pcs|piece|pieces|sku)|might\s+have\s+this)\b/i.test(scanText);
return {
code: 'OSD_DOCK_OR_DAMAGE',
badge: '📦 OS&D / Dock Check',
forceDraft: needsPhysicalDockCheck,
forceDraftReason: needsPhysicalDockCheck ? 'Physical warehouse dock check / unmanifested verification requested — forced DRAFT.' : '',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — OS&D (MISSING PIECE, DOCK CHECK, UNMANIFESTED CHECK, DAMAGE, OR REFUSAL):',
'- Check DISPATCHTRACK LOOKUP DATA below first! Share whatever status, scheduled/completed date, driver exception notes, or photo availability DispatchTrack shows.',
- If POD/delivery/exception photos were attached to this reply (e.g., for missing-box or damage verification), explicitly confirm that the photos from our system are attached.',
- If the sender is asking whether freight is physically on our dock, unmanifested, or which piece/SKU is missing (and DispatchTrack does not settle it), NEVER guess physical warehouse inventory—include a crisp `[CONFIRM DOCK CHECK: Confirmed we do NOT have this on our dock / Located on our dock — scheduling for ___]` line for Mark to verify!'
].join('\n')
};
}
// 5. Urgent Cancellation ("DO NOT DELIVER"), Reconsignment, BSR Service Change, Consignee Reschedule/Cutoff, Install Guide, or Airport/FA Recovery
if (/\b(?:do\s+not\s+deliver|is\s+cancel(?:l)?ed|change\s+(?:this\s+)?to\s+bsr|bsr\s+service|no\s+appointment\s+or\s+signature\s+required|reconsign|back\s+on\s+our\s+dock|ohd\s+at\s+fa\b|forward\s+air|recover(?:y)?\s+(?:this\s+order|@|from)|installation\s+(?:guide|manual|service)|funeral|reschedule\s+(?:them|for|with))\b/i.test(scanText)) {
const isCancelOrReconsign = /\b(?:do\s+not\s+deliver|is\s+cancel(?:l)?ed|reconsign|back\s+on\s+our\s+dock)\b/i.test(scanText);
return {
code: 'SERVICE_CHANGE_OR_RECOVERY',
badge: isCancelOrReconsign ? '🛑 Cancel / Reconsign' : '🔄 Service / Recovery / Resched',
forceDraft: isCancelOrReconsign,
forceDraftReason: isCancelOrReconsign ? 'Cancellation / Reconsignment notice — forced DRAFT to confirm stop pulled from truck.' : '',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — SERVICE CHANGE (BSR), CANCELLATION, RECONSIGNMENT, RESCHEDULE CUTOFF, INSTALL GUIDE, OR AIRPORT/FA RECOVERY:',
- If the email says an order is CANCELED / DO NOT DELIVER or needs to be returned/reconsigned to the carrier dock: confirm receipt clearly, note we are flagging the order to hold/pull from the route (and share its current DispatchTrack status if already on a truck).',
- If the email requests changing an order to BSR (Basic Service / No Appointment or Signature Required): confirm receipt that we will update the order to BSR (no signature required), get it out on the next available route, and send delivery photos once completed.',
- If the email alerts us that freight is OHD at Forward Air (FA) / Southwest GRR for recovery: if DispatchTrack already shows a scheduled delivery date & window, share it; otherwise confirm we have the recovery alert/HAWB and will recover and reach out to the consignee to schedule.',
- If the email gives a consignee reschedule request or time-cutoff (e.g., funeral/work schedule, do not leave unattended) or attaches a standard equipment/treadmill installation guide: confirm receipt of the instructions and share any updated DispatchTrack schedule.'
].join('\n')
};
}
// 6. Pickups, Customer Returns, Return Routing (4-Sided Photos / Remove Old Labels / Drop Within 48h), & TV/Item Swaps
if (/\b(?:return\s+routing|picture\s+of\s+all\s+4\s+sides|remove\s+any\s+old\s+labels|drop\s+no\s+later\s+than\s+48\s+hours|please\s+drop\b|pick\s*up\s+updates?\s+needed|pickup\s+status|schedule\s+(?:her|his|their|the|a)?\s*(?:return|pick\s*up|pickup)|contact\s+(?:the\s+)?customer[\s\S]{0,40}pick\s*up|amazon\.com\.returns|\bswap\b)\b/i.test(scanText)) {
return {
code: 'PICKUP_RETURN_ROUTING',
badge: hasCustomerEscalationFlag ? '⚠️ Escalated Pickup' : '🔄 Pickup / Return / Swap',
forceDraft: hasCustomerEscalationFlag,
forceDraftReason: hasCustomerEscalationFlag ? 'Customer upset / escalated pickup request — forced DRAFT for Mark\'s review.' : '',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — CUSTOMER PICKUPS, RETURNS, RETURN ROUTING, OR SWAPS:',
- If DISPATCHTRACK LOOKUP DATA shows the pickup(s) or swap: report each order\'s exact pickup status, scheduled/completed date (MM-DD-YYYY), and time window (and confirm attached POD/pickup photos if attached).',
- If the sender sent Return Routing paperwork (e.g., AIT return routing asking to remove old labels, take photos of all 4 sides prior to tendering, and drop within 48 hours): confirm receipt of the return routing paperwork and confirm our warehouse team will remove old labels, capture the requested photos prior to tendering, and advise once dropped (note `[INCLUDE PACKING QUOTE IF NEEDED]` only if they asked for a packing quote).',
- UNRESPONSIVE PICKUP CANCELLATION RULE (CRITICAL): If an order is a Pickup and `RINGCENTRAL CUSTOMER SMS OUTREACH` flags `2+ UNANSWERED OUTREACH ATTEMPTS — CUSTOMER NOT RESPONSIVE`, tell the carrier clearly: "This customer has not been responsive after multiple outreach attempts, and this pickup order needs to be canceled."',
- Otherwise, if an order is NOT yet scheduled in DispatchTrack, check `RINGCENTRAL CUSTOMER SMS OUTREACH` below: if we already contacted the customer, share that outreach status; if 0 prior responses/outreach existed (or we just queued it for outreach/printing), state clearly that we will reach out to this customer and get them scheduled.'
].join('\n')
};
}
// 7. Multi-Order Sweep List (3+ order numbers in one email: Passed Deliveries, Missing PODs, Dwell List)
if ((orderNumbers || []).length >= 3) {
return {
code: 'BULK_SWEEP_LIST',
badge: `📋 Multi-Order List (${orderNumbers.length})`,
forceDraft: false,
forceDraftReason: '',
customerCopied,
playbookPrompt: [
`SCENARIO PLAYBOOK — MULTI-ORDER STATUS / MISSING POD / DWELL LIST (${orderNumbers.length} ORDERS):`,
- Format your reply as a super clean, easy-to-scan list with ONE line per order number in the exact order requested (use simple plain-text bullets like "• Order #402680079 (WANDA SHEATS): Delivered on 12-24-2026 (9:00 AM - 1:00 PM) — POD attached").',
- For every order found in DISPATCHTRACK LOOKUP DATA: include the Order/PRO #, Customer Name (if listed), exact Status, Scheduled/Delivery Date (MM-DD-YYYY), and Time Window (omit the time window phrase if N/A/blank — NEVER write "time window of N/A"!).',
- For every order already Finished / Delivered in DISPATCHTRACK LOOKUP DATA: state that it was delivered on its exact date (MM-DD-YYYY) and note `— POD attached` whenever `POD FILE ATTACHED TO THIS REPLY: YES` (if `UNSIGNED DT POD HELD`, note that it was delivered on MM-DD-YYYY and we are pulling the signed hardcopy POD to send over).',
- UNRESPONSIVE PICKUP CANCELLATION RULE (CRITICAL): For any unscheduled Pickup order where `RINGCENTRAL CUSTOMER SMS OUTREACH` flags `2+ UNANSWERED OUTREACH ATTEMPTS — CUSTOMER NOT RESPONSIVE`, state clearly on that bullet: "• Order #XXXXXXX (NAME): This customer is not being responsive after multiple outreach attempts — this order needs to be canceled."',
- For any other order that is NOT in DispatchTrack or NOT yet scheduled: if `RINGCENTRAL CUSTOMER SMS OUTREACH` shows active texts/replies, report that outreach update; if we had not contacted/responded yet (and queued the paperwork/email to print), state clearly on that bullet: "• Order #XXXXXXX: We will reach out to this customer and get them scheduled."',
- Confirm clearly which orders\' verified POD files are attached to this reply.'
].join('\n')
};
}
// 8. Default: Single/Dual-Order Delivery Status, Appointment Window, or POD Request
return {
code: 'STATUS_OR_POD',
badge: hasCustomerEscalationFlag ? '⚠️ Escalated Status' : (podRequested ? '📎 POD & Status' : '🚚 Status / Window'),
forceDraft: hasCustomerEscalationFlag,
forceDraftReason: hasCustomerEscalationFlag ? 'Customer upset / escalated inquiry — forced DRAFT for Mark\'s review.' : '',
customerCopied,
playbookPrompt: [
SCENARIO PLAYBOOK — SINGLE/DUAL ORDER STATUS, SCHEDULE WINDOW, OR POD REQUEST:',
- Reply concisely, warmly, and directly in Zzzzz\'s Moving & Delivery\'s dispatch voice.',
- State the Order/PRO #, Customer Name (when helpful), current DispatchTrack Status, Scheduled/Completed Date (MM-DD-YYYY), and Time Window.',
- CRITICAL FORMATTING RULE: If Time Window in DISPATCHTRACK LOOKUP DATA is "N/A" or blank, do NOT write "with a time window of N/A"! Simply state the scheduled/delivery date and status cleanly without mentioning a time window.',
- UNRESPONSIVE PICKUP CANCELLATION RULE: If an unscheduled order is a Pickup and `RINGCENTRAL CUSTOMER SMS OUTREACH` flags `2+ UNANSWERED OUTREACH ATTEMPTS — CUSTOMER NOT RESPONSIVE`, tell the carrier clearly that this customer is not being responsive and the order needs to be canceled.',
- UNSCHEDULED ORDER + RINGCENTRAL SMS RULE: Otherwise, if an order is NOT yet scheduled in DispatchTrack, use `RINGCENTRAL CUSTOMER SMS OUTREACH` below to share our outreach status—or if we had not contacted them yet, state clearly that we will reach out to this customer and get them scheduled.',
- SIGNED POD RULE: If POD files ARE attached (`POD ATTACHMENTS STATUS` confirms attached), confirm clearly that the POD is attached. If `UNSIGNED DT POD HELD` is noted on a Pilot/Maersk order (because the driver took the photo before the customer signed and the signed hardcopy isn\'t scanned into Drive yet), let them know it was delivered and we are pulling the signed hardcopy POD to send over.',
- If no order number was provided in the email, politely ask them to reply with the Order / HAWB / PRO number (or customer name and address) so we can pull up their exact schedule or POD right away.'
].join('\n')
};
}
function extractLatestEmailTurnOnly_(plainBody) {
const lines = String(plainBody || '').split(/\r?\n/);
const out = [];
for (const ln of lines) {
const t = ln.trim();
if (/^On\s+.+wrote:$/i.test(t)) break;
if (/^From:\s+.+/i.test(t) && out.length >= 2) break;
if (/^-{3,}\s*(?:Original Message|Forwarded message)/i.test(t) && out.length >= 2) break;
if (t.startsWith('>')) continue;
out.push(ln);
if (out.length >= 45) break;
}
return out.join('\n').trim() || String(plainBody || '').slice(0, 1200);
}
// ============================================================================
// EXECUTIVE VISUAL WORKSHEET DESIGNER + PURPLE `AI Learning` TAB AT BOTTOM
// ============================================================================
function setupWorksheet() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
// ==========================================================================
// TAB 1: `Rules_&_Senders` (Executive Indigo Theme — Non-Destructive!)
// ==========================================================================
let rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
if (!rulesSheet) {
rulesSheet = ss.insertSheet(CONFIG.RULES_TAB);
}
try { rulesSheet.setTabColor('#4338ca'); } catch (e) {}
try {
logSheet.setFrozenRows(0);
logSheet.setFrozenColumns(0);
} catch (lfz0) {}
try { logSheet.getRange(1, 1, Math.min(logSheet.getMaxRows(), 6), Math.max(logSheet.getMaxColumns(), 12)).breakApart(); } catch (lba) {}
logSheet.clear();
logSheet.clearConditionalFormatRules();
const logHeaders = [
Timestamp',                // Col A (1)
Action Taken',             // Col B (2)
Email Category',           // Col C (3) — NEW in v9: POD & Status | Rate Quote | OS&D / Dock Check | Multi-Order List | etc.
Sender',                   // Col D (4)
Subject',                  // Col E (5)
Order #s Found',           // Col F (6)
Matched Account',          // Col G (7)
DispatchTrack Status',     // Col H (8)
PODs Attached',            // Col I (9)
Gmail Thread Link',        // Col J (10) — Clickable 1-click Gmail chip + hidden Message ID
AI Reply Preview',         // Col K (11)
Diagnostics / Notes'       // Col L (12)
];
if (logSheet.getMaxColumns() < logHeaders.length) {
logSheet.insertColumnsAfter(logSheet.getMaxColumns(), logHeaders.length - logSheet.getMaxColumns());
}
// Split Row 1 & Row 2 merges cleanly between Col C (3) and Col D (4) so `logSheet.setFrozenColumns(3)` never crosses a merged range!
logSheet.getRange(1, 1, 1, 12)
.setBackground('#064e3b')
.setFontColor('#ffffff')
.setFontFamily('Arial')
.setFontSize(12.5)
.setFontWeight('bold')
.setVerticalAlignment('middle');
logSheet.getRange(1, 1, 1, 3).merge()
.setValue("📊 ZZZZZ'S MOVING & DELIVERY")
.setHorizontalAlignment('left');
logSheet.getRange(1, 4, 1, 9).merge()
.setValue('EMAIL AUTO-RESPONDER & POD AUDIT LOG (v29)')
.setHorizontalAlignment('left');
logSheet.setRowHeight(1, 38);
logSheet.getRange(2, 1, 1, 12)
.setBackground('#065f46')
.setFontColor('#d1fae5')
.setFontSize(10)
.setFontWeight('bold')
.setVerticalAlignment('middle');
logSheet.getRange(2, 1, 1, 3).merge()
.setValue('   Newest replies at Row 5')
.setHorizontalAlignment('left');
logSheet.getRange(2, 4, 1, 9).merge()
.setValue('   Click any row & open "🧠 AI Learning Studio" to teach AI a better reply in 1 click!')
.setHorizontalAlignment('left');
logSheet.setRowHeight(2, 26);
logSheet.getRange(3, 1, 1, 12).breakApart();
logSheet.getRange(3, 1, 1, 12)
.setBackground('#ecfdf5')
.setFontColor('#064e3b')
.setFontSize(9.5)
.setFontWeight('bold')
.setVerticalAlignment('middle')
.setHorizontalAlignment('center');
logSheet.getRange(3, 1, 1, 3).merge().setFormula('="⚡ Today: " & SUMPRODUCT((IFERROR(INT(INDIRECT("A5:A1000")),0)=TODAY())*(INDIRECT("B5:B1000")<>"")) & "  |  📨 All-Time: " & COUNTA(INDIRECT("B5:B2000"))');
logSheet.getRange(3, 4, 1, 2).merge().setFormula('="✅ Auto-Sent: " & COUNTIF(INDIRECT("B5:B2000"), "AUTO-SENT*")');
logSheet.getRange(3, 6, 1, 3).merge().setFormula('="📝 Drafts: " & COUNTIF(INDIRECT("B5:B2000"), "DRAFT*") & "  (🛡️ Guardrail: " & COUNTIF(INDIRECT("B5:B2000"), "DRAFT (GUARDRAIL)") & ")"');
logSheet.getRange(3, 9, 1, 2).merge().setFormula('="📎 PODs: " & SUM(INDIRECT("I5:I2000")) & "  |  🧹 Read: " & COUNTIF(INDIRECT("B5:B2000"), "AUTO-READ*") & "  |  🗑️ Del: " & COUNTIF(INDIRECT("B5:B2000"), "AUTO-DELETED*")');
logSheet.getRange(3, 11, 1, 2).merge().setFormula('="🟨 Needs Fill-In: " & COUNTIF(INDIRECT("K5:K2000"), "*[*]*") & "  |  ⚠️ Errors: " & COUNTIF(INDIRECT("B5:B2000"), "ERROR")');
logSheet.setRowHeight(3, 30);
logSheet.getRange(4, 1, 1, logHeaders.length)
.setValues([logHeaders])
.setBackground('#059669')
.setFontColor('#ffffff')
.setFontSize(10.5)
.setFontWeight('bold')
.setVerticalAlignment('middle')
.setHorizontalAlignment('center')
.setWrap(true);
logSheet.setRowHeight(4, 34);
if (existingLogs.length > 0) {
logSheet.getRange(5, 1, existingLogs.length, 12).setValues(existingLogs);
}
const formatRows = Math.max(150, existingLogs.length + 50);
const logBodyRange = logSheet.getRange(5, 1, formatRows, 12);
logBodyRange
.setFontFamily('Arial')
.setFontSize(9.5)
.setVerticalAlignment('top')
.setBorder(true, true, true, true, true, true, '#e2e8f0', SpreadsheetApp.BorderStyle.SOLID);
logSheet.getRange(5, 1, formatRows, 1).setNumberFormat('mm-dd-yyyy hh:mm:ss am/pm').setHorizontalAlignment('center');
logSheet.getRange(5, 2, formatRows, 2).setHorizontalAlignment('center').setFontWeight('bold');
logSheet.getRange(5, 6, formatRows, 2).setHorizontalAlignment('center').setFontWeight('bold');
logSheet.getRange(5, 9, formatRows, 1).setHorizontalAlignment('center').setFontWeight('bold');
logSheet.getRange(5, 10, formatRows, 1).setFontColor('#64748b');
logSheet.getRange(5, 5, formatRows, 1).setWrap(true);
logSheet.getRange(5, 8, formatRows, 1).setWrap(true);
logSheet.getRange(5, 11, formatRows, 2).setWrap(true);
try {
logSheet.getBandings().forEach(b => b.remove());
logSheet.getRange(4, 1, formatRows + 1, 12).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
logSheet.getRange(4, 1, 1, 12).setBackground('#059669').setFontColor('#ffffff');
} catch (bandErr) {}
const colBLog = logSheet.getRange(5, 2, formatRows, 1);
const colCLog = logSheet.getRange(5, 3, formatRows, 1);
const colGLog = logSheet.getRange(5, 7, formatRows, 1);
const colILog = logSheet.getRange(5, 9, formatRows, 1);
const colKLog = logSheet.getRange(5, 11, formatRows, 1);
logSheet.setConditionalFormatRules([
SpreadsheetApp.newConditionalFormatRule()
.whenTextContains('AUTO-SENT')
.setBackground('#dcfce7').setFontColor('#15803d').setBold(true)
.setRanges([colBLog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenTextContains('DRAFT')
.setBackground('#fef3c7').setFontColor('#b45309').setBold(true)
.setRanges([colBLog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenTextContains('AUTO-READ')
.setBackground('#e2e8f0').setFontColor('#334155').setBold(true)
.setRanges([colBLog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenTextContains('AUTO-DELETED')
.setBackground('#fee2e2').setFontColor('#991b1b').setBold(true)
.setRanges([colBLog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenTextEqualTo('ERROR')
.setBackground('#fee2e2').setFontColor('#b91c1c').setBold(true)
.setRanges([colBLog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($C5<>"",$C5<>"—")')
.setBackground('#f3e8ff').setFontColor('#6b21a8').setBold(true)
.setRanges([colCLog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=AND($G5<>"",$G5<>"—")')
.setBackground('#e0f2fe').setFontColor('#0369a1').setBold(true)
.setRanges([colGLog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenNumberGreaterThan(0)
.setBackground('#dcfce7').setFontColor('#166534').setBold(true)
.setRanges([colILog]).build(),
SpreadsheetApp.newConditionalFormatRule()
.whenFormulaSatisfied('=REGEXMATCH(TO_TEXT($K5),"\\[(ENTER|CONFIRM|VERIFY|INCLUDE|MISSING|NOT FOUND|RUN & SEND|PRO NUMBER|HIGH MILEAGE|NOTE)")')
.setBackground('#fef08a').setFontColor('#854d0e').setBold(true)
.setRanges([colKLog]).build()
]);
// Add crisp right-edge divider on Column C to accentuate the hard vertical freeze pane between Col C & Col D
logSheet.getRange(4, 3, formatRows + 1, 1)
.setBorder(null, null, null, true, null, null, '#94a3b8', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
logSheet.setFrozenRows(4);
logSheet.setFrozenColumns(3);     // Hard freeze pane between Col C (Email Category) & Col D (Sender)!
logSheet.setColumnWidth(1, 160);  // Timestamp
logSheet.setColumnWidth(2, 130);  // Action Taken
logSheet.setColumnWidth(3, 175);  // Email Category
logSheet.setColumnWidth(4, 205);  // Sender
logSheet.setColumnWidth(5, 230);  // Subject
logSheet.setColumnWidth(6, 135);  // Order #s Found
logSheet.setColumnWidth(7, 160);  // Matched Account
logSheet.setColumnWidth(8, 220);  // DispatchTrack Status
logSheet.setColumnWidth(9, 105);  // PODs Attached
logSheet.setColumnWidth(10, 140); // Message ID
logSheet.setColumnWidth(11, 390); // AI Reply Preview
logSheet.setColumnWidth(12, 240); // Diagnostics / Notes
// ==========================================================================
// TAB 3: PURPLE `AI Learning` TAB AT THE BOTTOM OF THE WORKBOOK!
// ==========================================================================
ensureEmailAiLearningTabExists_(ss, false);
const defaultSheet = ss.getSheetByName('Sheet1');
if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
ss.deleteSheet(defaultSheet);
}
SpreadsheetApp.flush();
ss.toast(
Rules_&_Senders (hard freeze after Col B), Reply_Log (hard freeze after Col C), and "AI Learning" are ready!',
'🎨 v29 Console Ready',
6
);
}
<script>
const INIT = ${safeInitJson};
let LESSONS = INIT.lessonsList || [];
let LAST_SIM = null;
const PRESETS = {
nustep: {
sender: 'vickie.franklin@maersk.com',
acct: 'Pilot / Maersk',
subj: 'NuStep Deluxe Delivery - Pro Number 402691413',
body: 'Hi Mark,\\nCan you please provide a quote and an update for a NuStep Deluxe 2-man inside Room of Choice delivery with unpack, debris removal, 30-min pre-call, and 24-hour advance hand-call on PRO 402691413?'
},
beyond: {
sender: 'hdbey@aitworldwide.com',
acct: 'AIT (All)',
subj: 'BEYOND QUOTE NEEDED // HAWB 26129407 // GRR',
body: 'Hello Team,\\nPlease provide an all-in quote to recover HAWB 26129407 from Forward Air GRR and deliver threshold to Traverse City, MI with a requested due date of 01-05-2027.'
},
sweep: {
sender: 'chelsea.mariegallahar@maersk.com',
acct: 'Pilot / Maersk',
subj: 'Urgent Passed Deliveries & Missing PODs Follow-Up',
body: 'Hi Mark,\\nCan we please get current status updates or PODs on the following HAWBs today?\\n402680079\\n402646648\\n402644892\\n402643429\\n402579103'
},
dock: {
sender: 'dawn.zurro@maersk.com',
acct: 'Pilot / Maersk',
subj: 'HAWB 402643429 — Missing 1 Piece / Dock Check',
body: 'Hi Mark,\\nCustomer reported missing 1 box on HAWB 402643429. Can you please check your warehouse dock to see if the remaining piece is sitting on your dock?'
},
routing: {
sender: 'rcastillo@aitworldwide.com',
acct: 'AIT (All)',
subj: 'Return Routing — R26072171',
body: 'Hello GRR Team,\\nAttached is the return routing BOL for R26072171. Please remove any old labels, take pictures of all 4 sides prior to tendering, and drop no later than 48 hours.'
},
pod: {
sender: 'anita.barrios@maersk.com',
acct: 'Pilot / Maersk',
subj: 'POD Request - HAWB 402680079',
body: 'Hi Mark,\\nCould you please send over the signed POD / delivery photos and completion date for HAWB 402680079? Thanks!'
},
laura: {
sender: 'l.smith@maersk.com',
acct: 'Pilot / Maersk',
subj: 'Re: NOTES: 390883476 OG: ORD DT:TVC CT:ORD',
body: '@MARK_ZZZZZSMOVING_PLT please advise charges for 390883476'
}
};
document.getElementById('newlyCnt').textContent = INIT.newlyDistilledCount || 0;
document.getElementById('syncStamp').textContent = INIT.syncedAt || '';
document.getElementById('activeBadge').textContent = '📚 ' + (INIT.activeCount || 0) + ' Active Lesson(s)';
document.getElementById('codeBox').value = INIT.jsSnippet || '';
const teachSel = document.getElementById('teachScope');
const mgrSel = document.getElementById('mgrScopeFilter');
const allOpt = document.createElement('option');
allOpt.value = 'ALL'; allOpt.textContent = 'All Scopes (' + LESSONS.length + ')';
mgrSel.appendChild(allOpt);
(INIT.scopes || []).forEach(function(sc) {
const o1 = document.createElement('option');
o1.value = sc; o1.textContent = sc;
teachSel.appendChild(o1);
const o2 = document.createElement('option');
o2.value = sc; o2.textContent = sc;
mgrSel.appendChild(o2);
});
const acctSel = document.getElementById('simAcct');
(INIT.accountFilters || []).forEach(function(af) {
const o = document.createElement('option');
o.value = af; o.textContent = af;
acctSel.appendChild(o);
});
if (INIT.selectedRow) {
document.getElementById('grabBar').style.display = 'flex';
document.getElementById('grabText').textContent = '📍 Selected: ' + INIT.selectedRow.label;
}
function esc(s) {
return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function showStatus(msg, cls) {
const st = document.getElementById('statusBar');
st.style.display = 'block';
st.className = cls || '';
st.textContent = msg;
}
function switchTab(which) {
document.getElementById('panelTeach').style.display = which === 'teach' ? 'block' : 'none';
document.getElementById('panelTest').style.display = which === 'test' ? 'block' : 'none';
document.getElementById('panelManage').style.display = which === 'manage' ? 'block' : 'none';
document.getElementById('panelCode').style.display = which === 'code' ? 'block' : 'none';
document.getElementById('tabBtnTeach').className = 'tab-btn' + (which === 'teach' ? ' active' : '');
document.getElementById('tabBtnTest').className = 'tab-btn' + (which === 'test' ? ' active' : '');
document.getElementById('tabBtnManage').className = 'tab-btn' + (which === 'manage' ? ' active' : '');
document.getElementById('tabBtnCode').className = 'tab-btn' + (which === 'code' ? ' active' : '');
if (which === 'manage') renderLessonsManager();
}
function loadPreset(key) {
const p = PRESETS[key];
if (!p) return;
document.getElementById('simSender').value = p.sender;
document.getElementById('simAcct').value = p.acct;
document.getElementById('simSubj').value = p.subj;
document.getElementById('simBody').value = p.body;
}
function tweakFromPreview() {
if (!LAST_SIM) return;
const bodyNoSig = String(LAST_SIM.replyPreview || '').replace(/\\n*Best regards,[\\s\\S]*$/i, '').trim();
document.getElementById('teachSit').value = 'From: ' + document.getElementById('simSender').value + ' | Subject: ' + document.getElementById('simSubj').value;
document.getElementById('teachBad').value = bodyNoSig;
document.getElementById('teachGood').value = bodyNoSig;
switchTab('teach');
document.getElementById('teachGood').focus();
showStatus('✏️ Loaded simulated reply into Tab 1! Edit the green box to show how you want AI to phrase it, then click Save.', 'info');
}
function renderLessonsManager() {
const q = document.getElementById('mgrSearch').value.trim().toLowerCase();
const sc = document.getElementById('mgrScopeFilter').value;
const box = document.getElementById('lessonsListBox');
const filtered = LESSONS.filter(function(l) {
if (sc !== 'ALL' && l.scope !== sc) return false;
if (!q) return true;
return (l.scope + ' ' + l.situation + ' ' + l.idealResponse + ' ' + l.learnedRule).toLowerCase().indexOf(q) !== -1;
});
if (filtered.length === 0) {
box.innerHTML = '<div style="padding:18px;text-align:center;color:#64748b;">No matching lessons found.</div>';
return;
}
box.innerHTML = filtered.map(function(l) {
return '<div class="lesson-card' + (l.active ? '' : ' inactive') + '">' +
<div class="lesson-top">' +
<div><span class="scope-tag">' + esc(l.scope) + '</span> <span style="font-size:11px;color:#64748b;">Row ' + l.sheetRow + '</span></div>' +
<div style="display:flex;gap:6px;align-items:center;">' +
<button type="button" class="action" style="padding:4px 10px;font-size:11px;" onclick="toggleLessonRow(' + l.sheetRow + ',' + (!l.active) + ')">' + (l.active ? '🟢 Active (Click to Pause)' : '⚪ Paused (Click to Enable)') + '</button>' +
<button type="button" class="action" style="padding:4px 9px;font-size:11px;color:#b91c1c;border-color:#fecaca;" onclick="deleteLessonRow(' + l.sheetRow + ')">🗑️ Delete</button>' +
</div>' +
</div>' +
(l.situation ? '<div style="font-size:11.5px;color:#475569;margin-bottom:4px;"><b>When:</b> ' + esc(l.situation) + '</div>' : '') +
<div style="font-size:12px;color:#166534;background:#f0fdf4;padding:6px 8px;border-radius:7px;margin-bottom:4px;"><b>✅ Ideal Reply:</b> ' + esc(l.idealResponse) + '</div>' +
(l.learnedRule ? '<div style="font-size:11px;color:#5b21b6;font-weight:700;">' + esc(l.learnedRule) + '</div>' : '') +
</div>';
}).join('');
}
function toggleLessonRow(row, nextState) {
showStatus('Updating lesson Row ' + row + '...', 'info');
google.script.run.withSuccessHandler(function(res) {
LESSONS = res.lessonsList || [];
document.getElementById('activeBadge').textContent = '📚 ' + res.activeCount + ' Active Lesson(s)';
if (res.jsSnippet) document.getElementById('codeBox').value = res.jsSnippet;
renderLessonsManager();
showStatus('✅ Updated Row ' + row + '!', '');
}).toggleEmailAiLessonActiveFromStudio(row, nextState);
}
function deleteLessonRow(row) {
showStatus('Removing lesson on Row ' + row + '...', 'info');
google.script.run.withSuccessHandler(function(res) {
LESSONS = res.lessonsList || [];
document.getElementById('activeBadge').textContent = '📚 ' + res.activeCount + ' Active Lesson(s)';
if (res.jsSnippet) document.getElementById('codeBox').value = res.jsSnippet;
renderLessonsManager();
showStatus('🗑️ Deleted lesson from Row ' + row + ' & synced Drive brain.', '');
}).deleteEmailAiLessonFromStudio(row);
}
function loadSelectedLogRow() {
if (!INIT.selectedRow) return;
document.getElementById('teachScope').value = INIT.selectedRow.scope || 'All Emails';
document.getElementById('teachSit').value = INIT.selectedRow.situation || '';
document.getElementById('teachBad').value = INIT.selectedRow.whatAiSaid || '';
document.getElementById('teachGood').focus();
showStatus('📥 Loaded reply from ' + INIT.selectedRow.label + '! Type how AI should respond on the right.', 'info');
}
function jumpToPurpleTab() {
google.script.run.withSuccessHandler(function() {
google.script.host.close();
}).openEmailAiLearningTabManual();
}
function saveLessonNow() {
const good = document.getElementById('teachGood').value.trim();
if (!good) {
showStatus('Please type how AI should have responded in the green box on the right.', 'err');
return;
}
const btn = document.getElementById('saveLessonBtn');
btn.disabled = true;
showStatus('🧠 Distilling rule & saving to purple AI Learning tab + Google Drive...', 'info');
google.script.run
.withSuccessHandler(function(res) {
btn.disabled = false;
document.getElementById('teachBad').value = '';
document.getElementById('teachGood').value = '';
document.getElementById('teachSit').value = '';
document.getElementById('activeBadge').textContent = '📚 ' + res.activeCount + ' Active Lesson(s)';
if (res.jsSnippet) document.getElementById('codeBox').value = res.jsSnippet;
showStatus('✅ Saved to AI Learning tab (Row ' + res.addedAtRow + ') & trained! Future emails will follow this rule.', '');
})
.withFailureHandler(function(err) {
btn.disabled = false;
showStatus('❌ ' + (err && err.message ? err.message : err), 'err');
})
.saveLessonFromEmailAiStudio({
scope: document.getElementById('teachScope').value,
situation: document.getElementById('teachSit').value.trim(),
whatAiSaid: document.getElementById('teachBad').value.trim(),
idealResponse: good
});
}
function runLiveSim() {
const btn = document.getElementById('simBtn');
const out = document.getElementById('simOutput');
btn.disabled = true;
btn.textContent = '⏳ Running Playbook + DispatchTrack + AI...';
out.style.display = 'block';
out.innerHTML = '<div style="color:#6d28d9;font-weight:700;">Classifying scenario, checking all 11 DispatchTrack accounts &amp; applying your AI Learning lessons...</div>';
google.script.run
.withSuccessHandler(function(res) {
LAST_SIM = res;
btn.disabled = false;
btn.textContent = '🧪 Simulate AI Email Reply';
const guardBadge = res.forcedDraft
? '<span style="background:#fef3c7;color:#b45309;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:800;">🛡️ Forced DRAFT Guardrail</span>'
: '<span style="background:#dcfce7;color:#15803d;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:800;">✅ Safe for Draft or Auto-Send</span>';
out.innerHTML =
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">' +
<div><span style="background:#f3e8ff;color:#6b21a8;padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:800;">' + esc(res.categoryBadge) + '</span> ' + guardBadge + '</div>' +
<span style="font-size:11.5px;color:#475569;font-weight:700;">Orders Extracted: ' + esc((res.ordersExtracted || []).join(', ') || 'None') + '</span>' +
</div>' +
(res.forcedDraftReason ? '<div style="font-size:11.5px;color:#b45309;margin-bottom:7px;font-weight:700;">ℹ️ ' + esc(res.forcedDraftReason) + '</div>' : '') +
<div style="font-size:11px;color:#475569;background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:7px 9px;margin-bottom:8px;white-space:pre-wrap;"><b>DispatchTrack Context:</b><br>' + esc(res.dtSummary) + '</div>' +
<div style="font-size:12.5px;color:#0f172a;background:#ffffff;border:1.5px solid #86efac;border-radius:8px;padding:10px 12px;white-space:pre-wrap;line-height:1.45;margin-bottom:8px;">' + esc(res.replyPreview) + '</div>' +
<div style="text-align:right;"><button type="button" class="mini-purple" onclick="tweakFromPreview()">✏️ Tweak &amp; Teach AI From This Preview</button></div>';
})
.withFailureHandler(function(err) {
btn.disabled = false;
btn.textContent = '🧪 Simulate AI Email Reply';
out.innerHTML = '<div style="color:#991b1b;font-weight:700;">❌ ' + esc(err && err.message ? err.message : err) + '</div>';
})
.testEmailReplyInAiStudio({
sender: document.getElementById('simSender').value.trim(),
accountScope: document.getElementById('simAcct').value,
subject: document.getElementById('simSubj').value.trim(),
body: document.getElementById('simBody').value.trim()
});
}
</script>
</body>
</html>`;
const dlg = HtmlService.createHtmlOutput(html).setWidth(785).setHeight(650);
SpreadsheetApp.getUi().showModalDialog(dlg, '🧠 Email AI Learning Studio & Lesson Manager (v17)');
}
function escapeHtmlServer_(str) {
return String(str === null || str === undefined ? '' : str)
.replace(/&/g, '&amp;')
.replace(/</g, '&lt;')
.replace(/>/g, '&gt;')
.replace(/"/g, '&quot;')
.replace(/'/g, '&#39;');
}
function getEmailConsoleDashboardData() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
const logSheet = ss.getSheetByName(CONFIG.LOG_TAB);
const candidates = getDtCredentialCandidates_();
const uniqueAccounts = [...new Set(candidates.map(c => c.account))];
const activeLessons = getActiveEmailAiLessons_().length;
const lastCheckStamp = PropertiesService.getDocumentProperties().getProperty('LAST_EMAIL_CHECK_STAMP') || 'Not run yet';
const activeRules = rulesSheet ? loadActiveRulesFromSheet_(rulesSheet) : [];
const recentLogs = [];
let totals = { processed: 0, autoSent: 0, drafts: 0, guardrails: 0, autoRead: 0, autoDeleted: 0, pods: 0, errors: 0 };
if (logSheet && logSheet.getLastRow() >= 2) {
const rows = extractExistingLogsBeforeDesign_(logSheet);
for (let i = 0; i < rows.length; i++) {
const r = rows[i];
const act = String(r[1] || '').toUpperCase();
if (act.startsWith('AUTO-SENT')) { totals.autoSent++; totals.processed++; }
else if (act.includes('DRAFT')) {
totals.drafts++;
totals.processed++;
if (act.includes('GUARDRAIL') || act.includes('CHARGE CALC')) totals.guardrails++;
} else if (act.includes('AUTO-READ')) {
totals.autoRead++;
} else if (act.includes('AUTO-DELETED')) {
totals.autoDeleted++;
} else if (act === 'ERROR') {
totals.errors++;
}
totals.pods += Number(r[8] || 0);
if (recentLogs.length < 24) {
let tsStr = '';
try {
tsStr = r[0] instanceof Date
? Utilities.formatDate(r[0], CONFIG.TIMEZONE, 'MM/dd h:mm a')
: String(r[0] || '');
} catch (e) {
tsStr = String(r[0] || '');
}
const extractedIds = extractRawIdsFromLogCell_(r[9], r[9]);
const linkId = extractedIds[0] || '';
const gmailUrl = linkId ? `https://mail.google.com/mail/u/0/#all/${linkId}` : '';
recentLogs.push({
ts: tsStr,
action: act,
category: String(r[2] || '🚚 Status'),
sender: String(r[3] || '').replace(/<.*?>/g, '').trim() || String(r[3] || ''),
subject: String(r[4] || '').slice(0, 80),
orders: String(r[5] || '—'),
account: String(r[6] || '—'),
pods: Number(r[8] || 0),
gmailUrl: gmailUrl,
preview: String(r[10] || '').trim()
});
}
}
}
return {
triggerOn: isAutoTriggerEnabled_(),
autoReadOn: isAutoMarkReadEnabled_(),
headsUpSmsOn: isProactiveHeadsUpSmsEnabled_(),
lastCheckStamp: lastCheckStamp,
accountCount: uniqueAccounts.length,
accounts: uniqueAccounts,
activeRuleCount: activeRules.length,
activeLessonCount: activeLessons,
totals,
recentLogs
};
}
function runVisualOrderLookupFromModal(orderInput, scopeInput, testPodDownload) {
const rawInput = String(orderInput || '').trim();
if (!rawInput) {
throw new Error('Please enter an Order / HAWB / PRO number to test.');
}
const tokens = extractOrderNumbers_(rawInput);
const orderList = tokens.length > 0 ? tokens : [rawInput];
const candidates = getDtCredentialCandidates_();
const res = lookupOrdersByServiceOrderId_(orderList, candidates, scopeInput || 'Auto (All Accounts)', '');
const cards = [];
for (const m of res.matches) {
let podSummary = [];
let podNote = '';
if (testPodDownload) {
const podTest = downloadPodAttachmentsFromMatches_([m]);
podNote = podTest.note;
podSummary = podTest.blobs.map((b, bIdx) => {
const mime = b.getContentType();
const bytes = b.getBytes();
const isImg = /^image\//i.test(mime);
let thumbSrc = (m.podUrls && m.podUrls[bIdx]) ? m.podUrls[bIdx] : '';
if (isImg && bytes.length <= 650000) {
thumbSrc = `data:${mime};base64,${Utilities.base64Encode(bytes)}`;
}
return {
name: b.getName(),
mime: mime,
isImg: isImg,
thumbSrc: thumbSrc,
rawUrl: (m.podUrls && m.podUrls[bIdx]) ? m.podUrls[bIdx] : '',
kb: Math.max(1, Math.round(bytes.length / 1024))
};
});
}
const cleanAcct = m.cleanAccount || formatPartnerFacingAccount_(m.matchedAccount);
const winPart = m.window ? ` (${m.window})` : '';
const isUnsched = isOrderUnscheduledInDispatchTrack_(m);
let rcSmsSummary = '';
if (CONFIG.USE_RINGCENTRAL_SMS_FALLBACK !== false && (isUnsched || (m.phones && m.phones.length > 0))) {
try {
const rcLookup = lookupRingCentralSmsForOrderPhones_(m.orderNo, m.phones || [], m.customer || '');
if (rcLookup && rcLookup.hasMessages) {
rcSmsSummary = rcLookup.humanDigest;
} else if (isUnsched && m.phone) {
rcSmsSummary = `Checked RingCentral for ${formatDisplayPhone_(m.phone)} (last ${CONFIG.RC_LOOKBACK_DAYS || 14}d) — 0 SMS messages found yet.`;
}
} catch (rcModalErr) {}
}
const statusLine = `Order #${m.orderNo} (${cleanAcct}) — ${m.status || 'Scheduled'} on ${m.date || 'TBD'}${winPart}${m.customer ? ' [' + m.customer + ']' : ''}`;
cards.push({
orderNo: m.orderNo,
rawAccount: m.matchedAccount,
cleanAccount: cleanAcct,
date: m.date || 'Not scheduled',
window: m.window || '(None listed)',
status: m.status || 'Scheduled',
customer: m.customer || 'N/A',
phone: m.phone ? formatDisplayPhone_(m.phone) : '—',
rcSmsSummary: rcSmsSummary,
cityState: m.cityState || '',
description: m.description || '',
notes: m.notes || '',
statusLine: statusLine,
podUrlCount: (m.podUrls || []).length,
podFiles: podSummary,
podNote: podNote
});
}
let driveFallbackCount = 0;
let rcNoDtSummary = '';
if (cards.length === 0) {
if (testPodDownload && CONFIG.USE_DRIVE_POD_FALLBACK) {
driveFallbackCount = findPodPdfsInDrive_(orderList).length;
}
if (CONFIG.USE_RINGCENTRAL_SMS_FALLBACK !== false) {
try {
const rcFallback = enrichUnscheduledOrdersWithRingCentralSms_(orderList, [], rawInput);
if (rcFallback && rcFallback.contextBlock) rcNoDtSummary = rcFallback.contextBlock;
} catch (e) {}
}
}
return {
queried: orderList,
foundCount: cards.length,
cards: cards,
driveFallbackCount: driveFallbackCount,
rcNoDtSummary: rcNoDtSummary,
diagnostics: res.diagnostics.slice(0, 12)
};
}
function showEmailResponderSidebar() {
const initData = getEmailConsoleDashboardData();
const safeInitJson = JSON.stringify(initData).replace(/<\//g, '<\\/');
const html = `<!DOCTYPE html>
<html>
<head>
<base target="_top">
<style>
* { box-sizing: border-box; }
body {
font-family: 'Google Sans', Roboto, Arial, sans-serif;
margin: 0; padding: 11px; background: #f1f5f9; color: #0f172a; font-size: 12.5px;
}
.hero {
background: linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%);
color: #fff; border-radius: 12px; padding: 12px 13px; margin-bottom: 9px;
box-shadow: 0 3px 10px rgba(30, 27, 75, 0.18);
}
.hero-title { font-size: 14.5px; font-weight: 800; margin: 0 0 2px 0; }
.hero-sub { font-size: 10.5px; color: #c7d2fe; margin: 0; }
.trig-bar {
margin-top: 7px; padding: 5px 8px; border-radius: 8px; background: rgba(255,255,255,0.13);
display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; font-weight: 700;
}
.dot-on { color: #4ade80; }
.dot-off { color: #cbd5e1; }
.card {
background: #ffffff; border: 1px solid #e2e8f0; border-radius: 11px;
padding: 10px 11px; margin-bottom: 9px; box-shadow: 0 1px 3px rgba(15,23,42,0.04);
}
.card-hdr {
font-size: 10.5px; font-weight: 800; color: #475569; text-transform: uppercase;
letter-spacing: 0.4px; margin-bottom: 7px; display: flex; justify-content: space-between; align-items: center;
}
.kpi-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 7px 8px; }
.kpi-num { font-size: 16px; font-weight: 800; color: #0f172a; }
.kpi-num.green { color: #15803d; }
.kpi-num.amber { color: #b45309; }
.kpi-num.purple { color: #6d28d9; }
.kpi-lbl { font-size: 10px; color: #64748b; font-weight: 700; margin-top: 1px; }
.btn {
width: 100%; padding: 9px 11px; border: none; border-radius: 9px; font-size: 12px;
font-weight: 800; cursor: pointer; margin-bottom: 6px; transition: all 0.14s;
}
.btn-primary { background: #16a34a; color: #ffffff; box-shadow: 0 2px 6px rgba(22,163,74,0.25); }
.btn-purple { background: #6d28d9; color: #ffffff; }
.btn-indigo { background: #4338ca; color: #ffffff; }
.btn-outline { background: #ffffff; color: #1e293b; border: 1.5px solid #cbd5e1; margin-bottom: 0; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.filter-bar { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px; }
.f-pill {
padding: 3px 7px; border-radius: 999px; border: 1px solid #cbd5e1; background: #f8fafc;
color: #334155; font-size: 10px; font-weight: 800; cursor: pointer;
}
.f-pill.active { background: #4338ca; color: #fff; border-color: #4338ca; }
.acct-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.chip {
background: #eef2ff; color: #3730a3; border: 1px solid #c7d2fe;
border-radius: 999px; padding: 2px 7px; font-size: 10px; font-weight: 700;
}
.log-item { border-bottom: 1px solid #f1f5f9; padding: 7px 0; }
.log-item:last-child { border-bottom: none; }
.log-top { display: flex; justify-content: space-between; align-items: center; gap: 4px; margin-bottom: 3px; }
.pill { padding: 2px 6px; border-radius: 999px; font-size: 9px; font-weight: 800; }
.pill-sent { background: #dcfce7; color: #15803d; }
.pill-draft { background: #fef3c7; color: #b45309; }
.pill-read { background: #e2e8f0; color: #334155; }
.pill-err { background: #fee2e2; color: #b91c1c; }
.cat-tag { background: #f3e8ff; color: #6b21a8; padding: 2px 6px; border-radius: 6px; font-size: 9px; font-weight: 800; }
.log-subj { font-weight: 700; color: #0f172a; font-size: 11.5px; word-break: break-word; }
.log-meta { font-size: 10px; color: #64748b; margin-top: 2px; }
.log-links { display: flex; gap: 8px; margin-top: 4px; align-items: center; }
.mini-link { font-size: 10.5px; font-weight: 800; color: #2563eb; text-decoration: none; cursor: pointer; }
.peek-box {
display: none; margin-top: 5px; padding: 7px 8px; background: #f8fafc; border: 1px solid #cbd5e1;
border-radius: 7px; font-size: 10.5px; color: #0f172a; white-space: pre-wrap; line-height: 1.38;
}
#statusToast {
display: none; padding: 7px 9px; border-radius: 8px; font-size: 11px; font-weight: 700;
margin-bottom: 8px; background: #dcfce7; color: #166534;
}
</style>
</head>
<body>
<div class="hero">
<div class="hero-title">📧 AI Email, Single-POD &amp; RC Console v21</div>
<div class="hero-sub" id="pulseStamp">Last checked: —</div>
<div class="trig-bar">
<span id="trigLabel"></span>
<button type="button" id="trigToggleBtn" style="padding:2px 8px;border-radius:6px;border:none;font-size:10px;font-weight:800;cursor:pointer;" onclick="toggleTrigger()"></button>
</div>
<div class="trig-bar" style="margin-top:5px;">
<span id="arLabel"></span>
<button type="button" id="arToggleBtn" style="padding:2px 8px;border-radius:6px;border:none;font-size:10px;font-weight:800;cursor:pointer;" onclick="toggleAutoRead()"></button>
</div>
<div class="trig-bar" style="margin-top:5px;">
<span id="smsLabel"></span>
<button type="button" id="smsToggleBtn" style="padding:2px 8px;border-radius:6px;border:none;font-size:10px;font-weight:800;cursor:pointer;" onclick="toggleHeadsUpSms()"></button>
</div>
</div>
<button type="button" class="btn btn-primary" id="runNowBtn" onclick="runEmailsNow()">⚡ Check &amp; Process Unread Emails</button>
<button type="button" class="btn" style="background:#2563eb;color:#fff;box-shadow:0 2px 6px rgba(37,99,235,0.25);" id="scanSendersBtn" onclick="scanGmailFrequentSenders()">🔄 Scan Gmail (30d) &amp; Add Frequent Senders</button>
<button type="button" class="btn btn-purple" onclick="openAiStudio()">🧠 4-Tab AI Studio &amp; Lesson Manager</button>
<button type="button" class="btn btn-indigo" onclick="openLookupModal()">🔎 Order &amp; POD Photo Tester</button>
<button type="button" class="btn" style="background:#0f766e;color:#fff;" onclick="openChargeModal()">💲 Test Laura Charge Calculator</button>
<button type="button" class="btn btn-outline" id="designBtn" onclick="refreshDesign()">🎨 Refresh Tabs &amp; Purple AI Tab</button>
</div>
<div class="card">
<div class="card-hdr">
<span>📊 Live Console Metrics</span>
<span style="cursor:pointer;color:#4338ca;" onclick="reloadStats()">↻ Refresh</span>
</div>
<div class="kpi-grid">
<div class="kpi"><div class="kpi-num" id="kRules">0</div><div class="kpi-lbl">Active Rules</div></div>
<div class="kpi"><div class="kpi-num purple" id="kLessons">0</div><div class="kpi-lbl">AI Lessons</div></div>
<div class="kpi"><div class="kpi-num green" id="kSent">0</div><div class="kpi-lbl">Auto-Sent</div></div>
<div class="kpi"><div class="kpi-num amber" id="kDraft">0</div><div class="kpi-lbl">Drafts / Guardrails</div></div>
</div>
</div>
<div class="card">
<div class="card-hdr"><span>🕒 Activity Feed &amp; Gmail Triage</span></div>
<div class="filter-bar">
<button type="button" class="f-pill active" id="fp_all" onclick="setFilter('all')">All</button>
<button type="button" class="f-pill" id="fp_guard" onclick="setFilter('guard')">🛡️ Guardrails</button>
<button type="button" class="f-pill" id="fp_pod" onclick="setFilter('pod')">📎 PODs</button>
<button type="button" class="f-pill" id="fp_read" onclick="setFilter('read')">🧹 Auto-Read</button>
<button type="button" class="f-pill" id="fp_err" onclick="setFilter('err')">⚠️ Errors</button>
</div>
<div id="recentList"></div>
</div>
<div class="card">
<div class="card-hdr"><span>🔑 11 Connected DT Accounts</span></div>
<div class="acct-chips" id="acctChips"></div>
</div>
<script>
let STATE = ${safeInitJson};
let FILTER = 'all';
function esc(s) {
return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function showToast(msg, isErr) {
const el = document.getElementById('statusToast');
el.style.display = 'block';
el.style.background = isErr ? '#fee2e2' : '#dcfce7';
el.style.color = isErr ? '#991b1b' : '#166534';
el.textContent = msg;
}
function setFilter(f) {
FILTER = f;
['all', 'guard', 'pod', 'read', 'err'].forEach(function(k) {
document.getElementById('fp_' + k).className = 'f-pill' + (k === f ? ' active' : '');
});
renderFeed();
}
function togglePeek(idx) {
const el = document.getElementById('peek_' + idx);
if (el) el.style.display = el.style.display === 'block' ? 'none' : 'block';
}
function render() {
document.getElementById('pulseStamp').textContent = 'Last checked: ' + (STATE.lastCheckStamp || '—') + ' • 5d lookback';
const tl = document.getElementById('trigLabel');
const tb = document.getElementById('trigToggleBtn');
if (STATE.triggerOn) {
tl.innerHTML = '<span class="dot-on">●</span> 15-Min Auto-Sync ON';
tb.textContent = 'Pause'; tb.style.background = '#fee2e2'; tb.style.color = '#991b1b';
} else {
tl.innerHTML = '<span class="dot-off">●</span> Auto-Sync Paused';
tb.textContent = 'Turn ON'; tb.style.background = '#dcfce7'; tb.style.color = '#166534';
}
const al = document.getElementById('arLabel');
const ab = document.getElementById('arToggleBtn');
if (STATE.autoReadOn) {
al.innerHTML = '<span class="dot-on">●</span> 🧹 Safe Auto-Read ON';
ab.textContent = 'Pause'; ab.style.background = '#fee2e2'; ab.style.color = '#991b1b';
} else {
al.innerHTML = '<span class="dot-off">●</span> 🧹 Auto-Read OFF';
ab.textContent = 'Turn ON'; ab.style.background = '#dcfce7'; ab.style.color = '#166534';
}
const sl = document.getElementById('smsLabel');
const sb = document.getElementById('smsToggleBtn');
if (STATE.headsUpSmsOn !== false) {
sl.innerHTML = '<span class="dot-on">●</span> 💬 Unsched Heads-Up SMS ON';
sb.textContent = 'Pause'; sb.style.background = '#fee2e2'; sb.style.color = '#991b1b';
} else {
sl.innerHTML = '<span class="dot-off">●</span> 💬 Heads-Up SMS OFF';
sb.textContent = 'Turn ON'; sb.style.background = '#dcfce7'; sb.style.color = '#166534';
}
document.getElementById('kRules').textContent = STATE.activeRuleCount || 0;
document.getElementById('kLessons').textContent = STATE.activeLessonCount || 0;
document.getElementById('kSent').textContent = (STATE.totals && STATE.totals.autoSent) || 0;
document.getElementById('kDraft').textContent = ((STATE.totals && STATE.totals.drafts) || 0) + ' (' + ((STATE.totals && STATE.totals.guardrails) || 0) + '🛡️)';
document.getElementById('acctChips').innerHTML = (STATE.accounts || [])
.map(function(a) { return '<span class="chip">' + esc(a) + '</span>'; })
.join('');
renderFeed();
}
function renderFeed() {
const raw = STATE.recentLogs || [];
const list = raw.filter(function(it) {
if (FILTER === 'guard') return it.action.indexOf('GUARDRAIL') !== -1 || it.preview.indexOf('[') !== -1;
if (FILTER === 'pod') return it.pods > 0;
if (FILTER === 'read') return it.action.indexOf('AUTO-READ') !== -1 || it.action.indexOf('AUTO-DELETED') !== -1;
if (FILTER === 'err') return it.action === 'ERROR';
return true;
});
const box = document.getElementById('recentList');
if (list.length === 0) {
box.innerHTML = '<div style="color:#64748b;font-size:11px;text-align:center;padding:10px 0;">No matching activity items in this filter.</div>';
return;
}
box.innerHTML = list.map(function(it, idx) {
const cls = it.action.indexOf('AUTO-SENT') === 0 ? 'pill-sent' : ((it.action === 'ERROR' || it.action.indexOf('AUTO-DELETED') !== -1) ? 'pill-err' : (it.action.indexOf('AUTO-READ') !== -1 ? 'pill-read' : 'pill-draft'));
const podBadge = it.pods > 0 ? (' • 📎 ' + it.pods + ' POD') : '';
return '<div class="log-item">' +
<div class="log-top"><div><span class="pill ' + cls + '">' + esc(it.action) + '</span> <span class="cat-tag">' + esc(it.category) + '</span></div><span style="font-size:9.5px;color:#64748b;">' + esc(it.ts) + '</span></div>' +
<div class="log-subj">' + esc(it.subject) + '</div>' +
<div class="log-meta">' + esc(it.sender) + '<br><b>Order:</b> ' + esc(it.orders) + ' (' + esc(it.account) + ')' + podBadge + '</div>' +
<div class="log-links">' +
(it.gmailUrl ? '<a class="mini-link" href="' + esc(it.gmailUrl) + '" target="_blank">↗ Open in Gmail</a>' : '') +
(it.preview ? '<span class="mini-link" style="color:#6d28d9;" onclick="togglePeek(' + idx + ')">👁️ Peek Reply</span>' : '') +
</div>' +
(it.preview ? '<div class="peek-box" id="peek_' + idx + '">' + esc(it.preview) + '</div>' : '') +
</div>';
}).join('');
}
function reloadStats() {
google.script.run.withSuccessHandler(function(d) {
STATE = d;
render();
}).getEmailConsoleDashboardData();
}
function runEmailsNow() {
const btn = document.getElementById('runNowBtn');
btn.disabled = true;
btn.textContent = '⏳ Scanning Inbox & 11 DT Accounts...';
google.script.run
.withSuccessHandler(function(st) {
btn.disabled = false;
btn.textContent = '⚡ Check & Process Unread Emails';
if (st && st.lockedSkip) {
showToast('ℹ️ Another email check is already running — try again in a few seconds.', false);
return;
}
showToast('✅ Processed ' + st.processed + ' (' + st.autoSent + ' sent, ' + st.drafts + ' drafts, ' + st.podsAttached + ' PODs, ' + (st.autoRead || 0) + ' read, ' + (st.autoDeleted || 0) + ' deleted).', false);
reloadStats();
})
.withFailureHandler(function(err) {
btn.disabled = false;
btn.textContent = '⚡ Check & Process Unread Emails';
showToast('❌ ' + (err && err.message ? err.message : err), true);
})
.checkAndRespondToEmailsManual();
}
function openAiStudio() { google.script.run.openEmailAiLearningStudioModal(); }
function openLookupModal() { google.script.run.showVisualOrderLookupModal(); }
function openChargeModal() { google.script.run.showLauraChargeCalculatorModal(); }
function scanGmailFrequentSenders() {
const btn = document.getElementById('scanSendersBtn');
btn.disabled = true;
btn.textContent = '⏳ Scanning 30-Day Gmail Inbox...';
google.script.run
.withSuccessHandler(function(res) {
btn.disabled = false;
btn.textContent = '🔄 Scan Gmail (30d) & Add Frequent Senders';
showToast('✅ ' + (res && res.message ? res.message : 'Rules_&_Senders refreshed from Gmail!'), false);
reloadStats();
})
.withFailureHandler(function(err) {
btn.disabled = false;
btn.textContent = '🔄 Scan Gmail (30d) & Add Frequent Senders';
showToast('❌ ' + (err && err.message ? err.message : err), true);
})
.scanGmailAndRefreshSendersTab();
}
function refreshDesign() {
const btn = document.getElementById('designBtn');
btn.disabled = true;
google.script.run
.withSuccessHandler(function() {
btn.disabled = false;
showToast('🎨 All 3 tabs refreshed (rules & AI lessons preserved)!', false);
reloadStats();
})
.withFailureHandler(function(err) {
btn.disabled = false;
showToast('❌ ' + (err && err.message ? err.message : err), true);
})
.setupWorksheet();
}
function toggleTrigger() {
const fn = STATE.triggerOn ? 'disableAutoEmailTrigger' : 'enableAutoEmailTrigger';
google.script.run.withSuccessHandler(function() { reloadStats(); })[fn]();
}
function toggleAutoRead() {
google.script.run.withSuccessHandler(function() { reloadStats(); }).toggleAutoMarkReadSetting();
}
function toggleHeadsUpSms() {
google.script.run.withSuccessHandler(function() { reloadStats(); }).toggleProactiveHeadsUpSmsSetting();
}
render();
</script>
</body>
</html>`;
const out = HtmlService.createHtmlOutput(html).setTitle('📧 AI Email, Single-POD & RC Console v21');
SpreadsheetApp.getUi().showSidebar(out);
}
function showLauraChargeCalculatorModal() {
showVisualOrderLookupModal('charge');
}
function runLauraChargeCalcFromModal(proInput, regionMode) {
const rawInput = String(proInput || '').trim();
if (!rawInput) {
throw new Error('Please enter one or more Pilot / Maersk PRO or HAWB numbers to test.');
}
const tokens = extractOrderNumbers_(rawInput);
const proList = (tokens.length > 0 ? tokens : rawInput.split(/[\s,;]+/).map(s => s.trim()).filter(Boolean)).slice(0, 12);
if (proList.length === 0) {
throw new Error('No valid PRO / HAWB numbers detected.');
}
const regionHintsByPro = {};
if (regionMode === 'NORTH' || regionMode === 'GRR') {
proList.forEach(p => { regionHintsByPro[String(p).toUpperCase()] = regionMode === 'NORTH' ? 'TVC' : 'GRR'; });
}
const candidates = getDtCredentialCandidates_();
const dtLookup = lookupOrdersByServiceOrderId_(proList, candidates, 'Pilot / Maersk', 'l.smith@maersk.com');
const dtMatchesByPro = {};
(dtLookup.matches || []).forEach(m => {
if (m.orderNo) dtMatchesByPro[String(m.orderNo).toUpperCase()] = m;
if (m.queriedOrderNo) dtMatchesByPro[String(m.queriedOrderNo).toUpperCase()] = m;
});
const calcResults = calculatePreInvoiceChargesForPros_(proList, dtMatchesByPro, {
excludeThreadId: '',
regionHintsByPro: regionHintsByPro,
zeroChargeCheckPros: new Set()
});
const draftLines = calcResults.items.map(it => it.draftLine).join('\n');
return {
queried: proList,
tariffSources: calcResults.tariffSources,
items: calcResults.items,
readyReplyText: draftLines
};
}
function showVisualOrderLookupModal(defaultTab) {
const initialTab = defaultTab === 'charge' ? 'charge' : 'lookup';
const scopesJson = JSON.stringify(CONFIG.ACCOUNT_FILTER_OPTIONS).replace(/<\//g, '<\\/');
const html = `<!DOCTYPE html>
<html>
<head>
<base target="_top">
<style>
* { box-sizing: border-box; }
body {
font-family: 'Google Sans', Roboto, Arial, sans-serif;
margin: 0; padding: 14px 16px; background: #f8fafc; color: #0f172a; font-size: 13px;
}
.hdr {
background: linear-gradient(135deg, #1e1b4b 0%, #0f766e 100%);
color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px;
}
.hdr h3 { margin: 0 0 3px 0; font-size: 15.5px; font-weight: 800; }
.hdr p { margin: 0; font-size: 11px; color: #ccfbf1; }
.tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 10px; }
.tab-btn {
padding: 8.5px 10px; border-radius: 9px; border: 1.5px solid #cbd5e1;
background: #ffffff; color: #334155; font-size: 12px; font-weight: 800; cursor: pointer;
}
.tab-btn.active-lookup { background: #4338ca; color: #fff; border-color: #4338ca; }
.tab-btn.active-charge { background: #0f766e; color: #fff; border-color: #0f766e; }
.form-card {
background: #fff; border: 1px solid #e2e8f0; border-radius: 11px; padding: 12px 14px; margin-bottom: 10px;
}
.row { display: grid; grid-template-columns: 1.6fr 1fr; gap: 10px; margin-bottom: 9px; }
label { display: block; font-size: 10.5px; font-weight: 800; color: #475569; text-transform: uppercase; margin-bottom: 4px; }
input[type="text"], select {
width: 100%; padding: 8px 10px; font-size: 13px; border: 1.5px solid #cbd5e1; border-radius: 8px;
}
.actions { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.btn-go {
padding: 9px 17px; background: #16a34a; color: #fff; border: none; border-radius: 9px;
font-size: 12.5px; font-weight: 800; cursor: pointer;
}
.btn-teal { background: #0f766e; }
.btn-go:disabled { opacity: 0.6; cursor: not-allowed; }
.res-card {
background: #fff; border: 1.5px solid #bbf7d0; border-radius: 11px; padding: 11px 13px; margin-bottom: 9px;
}
.res-card.warn { border-color: #fde047; background: #fefce8; }
.res-card.err { border-color: #fecaca; background: #fff5f5; }
.res-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 7px; flex-wrap: wrap; }
.acct-pill { background: #e0e7ff; color: #3730a3; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; }
.st-pill { background: #dcfce7; color: #15803d; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; }
.warn-pill { background: #fef08a; color: #854d0e; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; }
.err-pill { background: #fee2e2; color: #991b1b; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; }
.copy-btn {
padding: 4px 9px; border-radius: 7px; border: 1px solid #cbd5e1; background: #f8fafc;
color: #1e293b; font-size: 11px; font-weight: 800; cursor: pointer;
}
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; font-size: 12px; }
.pod-box { margin-top: 8px; padding: 8px 10px; background: #f0fdf4; border-radius: 8px; font-size: 12px; color: #166534; font-weight: 700; }
.math-box {
margin-top: 8px; padding: 8px 10px; background: #ecfeff; border: 1px solid #a5f3fc;
border-radius: 8px; font-size: 12.5px; color: #0f172a; font-weight: 800;
}
.thumb-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.thumb-item {
border: 1px solid #bbf7d0; background: #fff; border-radius: 8px; padding: 5px; width: 108px; text-align: center;
}
.thumb-item img { width: 96px; height: 74px; object-fit: cover; border-radius: 5px; cursor: zoom-in; display: block; margin: 0 auto 4px auto; }
.err-box { background: #fff; border: 1.5px solid #fecaca; border-radius: 11px; padding: 12px 14px; color: #991b1b; }
#zoomModal {
display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.86); z-index: 999;
align-items: center; justify-content: center; padding: 16px; cursor: zoom-out;
}
#zoomModal img { max-width: 96%; max-height: 92%; border-radius: 10px; box-shadow: 0 6px 24px rgba(0,0,0,0.45); }
</style>
</head>
<body>
<div class="hdr">
<h3>🔎 DispatchTrack + Signed-POD + RC SMS Tester &amp; 💲 Laura Charge Calculator (v17)</h3>
<p>All 11 Carrier Accounts • Authoritative Gmail POD Weight Extractor (Never DT Weight) • Live Pilot &amp; North Tariff Tabs</p>
</div>
<div class="tabs">
<button type="button" id="tabLookupBtn" class="tab-btn" onclick="switchMode('lookup')">🔎 1. Order &amp; POD Photo Lookup (11 Accts)</button>
<button type="button" id="tabChargeBtn" class="tab-btn" onclick="switchMode('charge')">💲 2. Test Laura Charge Calculator (GRR &amp; North)</button>
</div>
<div id="panelLookup">
<div class="form-card">
<div class="row">
<div>
<label>Order / HAWB / PRO / Segment Number(s)</label>
<input type="text" id="ordInput" placeholder="e.g. 402680079, HB#409- 9067383, RR25381108, Pro 229 0234170..." onkeydown="if(event.key==='Enter')runTest()" />
</div>
<div>
<label>Priority Account Scope</label>
<select id="scopeSel"></select>
</div>
</div>
<div class="actions">
<label style="display:flex;align-items:center;gap:6px;text-transform:none;font-size:12px;color:#0f172a;margin:0;">
<input type="checkbox" id="podCheck" checked /> Download, deduplicate &amp; preview inline POD thumbnails
</label>
<button type="button" class="btn-go" id="goBtn" onclick="runTest()">🔎 Search DispatchTrack</button>
</div>
</div>
<div id="outputArea"></div>
</div>
<div id="panelCharge" style="display:none;">
<div class="form-card">
<div class="row">
<div>
<label>Pilot / Maersk PRO or HAWB Number(s)</label>
<input type="text" id="chargeProInput" placeholder="e.g. 390883476, 390862516, 402631739..." onkeydown="if(event.key==='Enter')runChargeTest()" />
</div>
<div>
<label>Tariff Region Routing</label>
<select id="chargeRegionSel">
<option value="AUTO">Auto-Detect by 5-Digit ZIP (North Zone vs GRR Miles)</option>
<option value="NORTH">Force TVC / Pilot North Zone Check</option>
<option value="GRR">Force GRR / Lower MI Mileage Tariff</option>
</select>
</div>
</div>
<div class="actions">
<span style="font-size:11px;color:#475569;font-weight:700;">Checks recent Drive invoices &rarr; Reads Gmail POD weight &amp; printed service zones &rarr; Live bottom-tab rates + FSC</span>
<button type="button" class="btn-go btn-teal" id="chargeGoBtn" onclick="runChargeTest()">💲 Calculate Pre-Invoice Charges</button>
</div>
</div>
<div id="chargeOutputArea"></div>
</div>
<script>
const SCOPES = ${scopesJson};
let LAST_CARDS = [];
let LAST_CHARGE_REPLY = '';
const sel = document.getElementById('scopeSel');
SCOPES.forEach(function(s) {
const o = document.createElement('option');
o.value = s; o.textContent = s;
sel.appendChild(o);
});
function switchMode(mode) {
const isCharge = mode === 'charge';
document.getElementById('panelLookup').style.display = isCharge ? 'none' : 'block';
document.getElementById('panelCharge').style.display = isCharge ? 'block' : 'none';
document.getElementById('tabLookupBtn').className = 'tab-btn' + (!isCharge ? ' active-lookup' : '');
document.getElementById('tabChargeBtn').className = 'tab-btn' + (isCharge ? ' active-charge' : '');
}
function esc(s) {
return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function openZoom(idx, fIdx) {
const c = LAST_CARDS[idx];
if (!c || !c.podFiles || !c.podFiles[fIdx]) return;
const src = c.podFiles[fIdx].thumbSrc || c.podFiles[fIdx].rawUrl;
if (!src) return;
document.getElementById('zoomImg').src = src;
document.getElementById('zoomModal').style.display = 'flex';
}
function copyStatusLine(idx, btnEl) {
const c = LAST_CARDS[idx];
if (!c) return;
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(c.statusLine);
}
btnEl.textContent = '✅ Copied!';
setTimeout(function() { btnEl.textContent = '📋 Copy Clean Status Line'; }, 1600);
}
function copyLauraReplyAll(btnEl) {
if (!LAST_CHARGE_REPLY) return;
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(LAST_CHARGE_REPLY);
}
btnEl.textContent = '✅ Copied Draft Lines for Laura!';
setTimeout(function() { btnEl.textContent = '📋 Copy All Charge Lines for Laura'; }, 1800);
}
function runTest() {
const ord = document.getElementById('ordInput').value.trim();
const out = document.getElementById('outputArea');
if (!ord) {
out.innerHTML = '<div class="err-box">Please type an Order / HAWB / PRO number above.</div>';
return;
}
const btn = document.getElementById('goBtn');
btn.disabled = true;
btn.textContent = '⏳ Searching 11 Accounts...';
out.innerHTML = '<div style="padding:14px;text-align:center;color:#4338ca;font-weight:700;">Querying DispatchTrack XML endpoints &amp; building POD previews...</div>';
google.script.run
.withSuccessHandler(function(res) {
btn.disabled = false;
btn.textContent = '🔎 Search DispatchTrack';
LAST_CARDS = res.cards || [];
if (LAST_CARDS.length === 0) {
const drvMsg = res.driveFallbackCount > 0
? ('<br><br>✅ Found <b>' + res.driveFallbackCount + ' signed POD PDF(s)</b> in your Google Drive POD Archive!')
: '';
const rcMsg = res.rcNoDtSummary
? ('<div style="margin-top:10px;padding:9px 11px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;color:#1e3a8a;font-size:12px;white-space:pre-wrap;">' + esc(res.rcNoDtSummary) + '</div>')
: '';
out.innerHTML = '<div class="err-box"><b>No live DispatchTrack XML match found for:</b> ' + esc(res.queried.join(', ')) + drvMsg + rcMsg +
(res.diagnostics && res.diagnostics.length ? ('<div style="margin-top:8px;font-size:11px;color:#64748b;">' + esc(res.diagnostics.join(' | ')) + '</div>') : '') +
</div>';
return;
}
out.innerHTML = LAST_CARDS.map(function(c, cIdx) {
const filesTxt = (c.podFiles && c.podFiles.length)
? ('📎 Deduplicated POD Attachments Ready (' + c.podFiles.length + '): ' + c.podFiles.map(function(f) { return f.name + ' [' + f.kb + ' KB]'; }).join(', '))
: ('ℹ️ Unique POD URLs in XML: ' + c.podUrlCount + (c.podNote ? (' — ' + c.podNote) : ''));
const thumbsHtml = (c.podFiles && c.podFiles.length)
? ('<div class="thumb-row">' + c.podFiles.map(function(f, fIdx) {
if (f.isImg && f.thumbSrc) {
return '<div class="thumb-item"><img src="' + esc(f.thumbSrc) + '" onclick="openZoom(' + cIdx + ',' + fIdx + ')" title="Click to zoom" /><div style="font-size:9.5px;color:#334155;word-break:break-all;">' + esc(f.name) + '</div></div>';
}
return '<div class="thumb-item" style="display:flex;flex-direction:column;justify-content:center;"><div style="font-size:22px;">📄</div><div style="font-size:10px;color:#1e293b;font-weight:800;word-break:break-all;">' + esc(f.name) + '</div><div style="font-size:9.5px;color:#64748b;">' + f.kb + ' KB PDF</div></div>';
}).join('') + '</div>')
: '';
return '<div class="res-card">' +
<div class="res-top">' +
<span style="font-size:15px;font-weight:800;">Order #' + esc(c.orderNo) + '</span>' +
<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
<span class="acct-pill">🔑 ' + esc(c.rawAccount) + ' &rarr; "' + esc(c.cleanAccount) + '"</span>' +
<span class="st-pill">' + esc(c.status) + '</span>' +
<button type="button" class="copy-btn" onclick="copyStatusLine(' + cIdx + ', this)">📋 Copy Clean Status Line</button>' +
</div>' +
</div>' +
<div class="grid">' +
<div><b>Date:</b> ' + esc(c.date) + '</div>' +
<div><b>Time Window:</b> ' + esc(c.window) + '</div>' +
<div><b>Customer:</b> ' + esc(c.customer) + (c.cityState ? (' (' + esc(c.cityState) + ')') : '') + '</div>' +
<div><b>Customer Phone (DT):</b> ' + esc(c.phone || '—') + '</div>' +
<div style="grid-column:span 2;"><b>Items:</b> ' + esc(c.description || '—') + '</div>' +
(c.notes ? '<div style="grid-column:span 2;"><b>Notes:</b> ' + esc(c.notes) + '</div>' : '') +
</div>' +
(c.rcSmsSummary ? '<div style="margin-top:8px;padding:8px 10px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;font-size:11.5px;color:#1e3a8a;white-space:pre-wrap;line-height:1.4;"><b>💬 RingCentral Customer SMS Cross-Reference:</b><br>' + esc(c.rcSmsSummary) + '</div>' : '') +
<div class="pod-box">' + esc(filesTxt) + thumbsHtml + '</div>' +
</div>';
}).join('');
})
.withFailureHandler(function(err) {
btn.disabled = false;
btn.textContent = '🔎 Search DispatchTrack';
out.innerHTML = '<div class="err-box">❌ ' + esc(err && err.message ? err.message : err) + '</div>';
})
.runVisualOrderLookupFromModal(ord, sel.value, document.getElementById('podCheck').checked);
}
function runChargeTest() {
const proTxt = document.getElementById('chargeProInput').value.trim();
const reg = document.getElementById('chargeRegionSel').value;
const out = document.getElementById('chargeOutputArea');
if (!proTxt) {
out.innerHTML = '<div class="err-box">Please enter at least one Pilot / Maersk PRO or HAWB number above.</div>';
return;
}
const btn = document.getElementById('chargeGoBtn');
btn.disabled = true;
btn.textContent = '⏳ Reading Invoices, Gmail PODs & Tariffs...';
out.innerHTML = '<div style="padding:14px;text-align:center;color:#0f766e;font-weight:700;">Stage 1: Checking recent Pilot &amp; Pilot North invoices &rarr; Stage 2: Extracting Gmail POD weight/ZIP &amp; upper-right / Special Instructions service level &rarr; Stage 3: Live bottom-tab rate &amp; FSC calculation...</div>';
google.script.run
.withSuccessHandler(function(res) {
btn.disabled = false;
btn.textContent = '💲 Calculate Pre-Invoice Charges';
LAST_CHARGE_REPLY = res.readyReplyText || '';
const items = res.items || [];
const srcBanner = res.tariffSources
? ('<div style="display:flex;justify-content:space-between;align-items:center;background:#f0fdfa;border:1px solid #99f6e4;border-radius:9px;padding:7px 11px;margin-bottom:9px;font-size:11.5px;color:#115e59;font-weight:700;flex-wrap:wrap;gap:6px;">' +
<span>📊 Live Rate Sources: ' + esc(res.tariffSources) + '</span>' +
<button type="button" class="copy-btn" onclick="copyLauraReplyAll(this)">📋 Copy All Charge Lines for Laura</button>' +
</div>')
: '';
out.innerHTML = srcBanner + items.map(function(it) {
const cardCls = it.state === 'NOT_FOUND' ? 'res-card err' : (it.hasPlaceholder ? 'res-card warn' : 'res-card');
const badgeHtml = it.state === 'ALREADY_BILLED'
? '<span class="acct-pill">📄 Already Billed (' + esc(it.invoiceLabel) + ')</span>'
: (it.state === 'NOT_FOUND'
? '<span class="err-pill">🛑 Not Found in System / PODs</span>'
: (it.hasPlaceholder
? '<span class="warn-pill">⚠️ Guardrail Placeholder (Review Needed)</span>'
: '<span class="st-pill">✅ Live Pre-Invoice Calc (' + esc(it.regionLabel) + ')</span>'));
return '<div class="' + cardCls + '">' +
<div class="res-top">' +
<span style="font-size:15px;font-weight:800;">PRO #' + esc(it.proNo) + (it.consignee ? (' — ' + esc(it.consignee)) : '') + '</span>' +
badgeHtml +
</div>' +
<div class="grid">' +
<div><b>POD Weight (Gmail Only):</b> ' + esc(it.weightDisplay) + '</div>' +
<div><b>Stop / ZIP:</b> ' + esc(it.locationDisplay) + '</div>' +
<div><b>Zone / Driving Miles:</b> ' + esc(it.zoneOrMilesDisplay) + '</div>' +
<div><b>Service Level:</b> ' + esc(it.serviceDisplay) + '</div>' +
<div><b>Completion / FSC Date:</b> ' + esc(it.dateDisplay) + '</div>' +
<div><b>Tariff / FSC Source:</b> ' + esc(it.sourceDisplay) + '</div>' +
(it.extraNotes ? '<div style="grid-column:span 2;color:#b45309;font-weight:700;"><b>Notes / Accessorials:</b> ' + esc(it.extraNotes) + '</div>' : '') +
</div>' +
<div class="math-box">✉️ Draft Line: ' + esc(it.draftLine) + '</div>' +
<div style="margin-top:5px;font-size:11px;color:#475569;"><b>Audit Log:</b> ' + esc(it.auditNote) + '</div>' +
</div>';
}).join('');
})
.withFailureHandler(function(err) {
btn.disabled = false;
btn.textContent = '💲 Calculate Pre-Invoice Charges';
out.innerHTML = '<div class="err-box">❌ ' + esc(err && err.message ? err.message : err) + '</div>';
})
.runLauraChargeCalcFromModal(proTxt, reg);
}
switchMode('${initialTab}');
</script>
</body>
</html>`;
const dlg = HtmlService.createHtmlOutput(html).setWidth(750).setHeight(630);
SpreadsheetApp.getUi().showModalDialog(dlg, '🔎 Order/POD/RC SMS Tester & 💲 Laura Charge Calculator (v17)');
}
function showConfiguredAccountsModal() {
const cands = getDtCredentialCandidates_();
const rowsHtml = cands.map((c, idx) =>
`<tr>
<td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;font-weight:700;">${idx + 1}</td>
<td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;font-weight:800;color:#1e1b4b;">${escapeHtmlServer_(c.account)}</td>
<td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;color:#15803d;font-weight:700;">${escapeHtmlServer_(formatPartnerFacingAccount_(c.account))}</td>
<td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;font-family:monospace;color:#475569;">${escapeHtmlServer_(c.apiKey.slice(0, 5))}••••••••${escapeHtmlServer_(c.apiKey.slice(-3))}</td>
</tr>`
).join('');
const html = `<!DOCTYPE html><html><head><base target="_top"></head>
<body style="font-family:'Google Sans',Arial,sans-serif;margin:0;padding:16px;background:#f8fafc;color:#0f172a;">
<div style="background:#1e1b4b;color:#fff;padding:12px 15px;border-radius:10px;margin-bottom:12px;">
<div style="font-size:15px;font-weight:800;">🔑 All Configured DispatchTrack Accounts &amp; Keys (${cands.length})</div>
<div style="font-size:11.5px;color:#c7d2fe;margin-top:2px;">Internal "Dummy" &amp; "Pilot" labels are automatically cleaned in outgoing partner emails.</div>
</div>
<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
<table style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left;">
<thead>
<tr style="background:#eef2ff;color:#3730a3;font-size:11px;text-transform:uppercase;">
<th style="padding:8px 10px;">#</th>
<th style="padding:8px 10px;">DispatchTrack Account</th>
<th style="padding:8px 10px;">Clean Name in Email</th>
<th style="padding:8px 10px;">API Key</th>
</tr>
</thead>
<tbody>${rowsHtml}</tbody>
</table>
</div>
</body></html>`;
SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(620).setHeight(490), '🔑 Connected DispatchTrack Accounts');
}
function launchEmailMenuActionFromGuide(fnName) {
const allowed = {
showEmailResponderSidebar: showEmailResponderSidebar,
checkAndRespondToEmailsManual: checkAndRespondToEmailsManual,
showSelectAndPrintPodsModal: showSelectAndPrintPodsModal,
scanGmailAndRefreshSendersTab: scanGmailAndRefreshSendersTab,
openEmailAiLearningStudioModal: openEmailAiLearningStudioModal,
showVisualOrderLookupModal: showVisualOrderLookupModal,
toggleAutoEmailTriggerSetting: toggleAutoEmailTriggerSetting,
toggleProactiveHeadsUpSmsSetting: toggleProactiveHeadsUpSmsSetting,
toggleAutoMarkReadSetting: toggleAutoMarkReadSetting,
toggleGlobalNoiseSweeperSetting: toggleGlobalNoiseSweeperSetting,
toggleAutoGmailLabelsSetting: toggleAutoGmailLabelsSetting,
setupWorksheet: setupWorksheet
};
const target = allowed[String(fnName || '').trim()];
if (!target) throw new Error('Unknown menu tool: ' + fnName);
return target();
}
function showEmailMenuGuideModal() {
const sections = [
{
group: '🚀 Daily Email, Printing & AI Tools (Top of Menu)',
items: [
{ name: '📧 Open Live Email Responder Sidebar', fn: 'showEmailResponderSidebar', desc: 'Opens the right-hand command center showing live reply counters, recent categorized replies/drafts, active AI rules, and 1-click Run / Pause controls.' },
{ name: '⚡ Check Unread Emails & Manifest Queue Now', fn: 'checkAndRespondToEmailsManual', desc: 'ALL-IN-ONE RUN (also runs automatically every 15 mins): Auto-downloads all PDF attachments from Amber Trongo, Bradly Neal, Dickerson Customer Care, EFW Home Returns, EFW Updates & Michelle Murry into your Incoming POD Drive folder, replies/drafts unread Gmail emails, stages unscheduled PODs, and processes your Daily Manifest queue!' },
{ name: '🖨️ Print Queued PODs (Regular vs. Pickup Paper)...', fn: 'showSelectAndPrintPodsModal', desc: 'Shows every waiting Regular Delivery POD vs. Pickup POD side-by-side with exact paper-color counts, lets you pick individual PODs or Select All, merges each color into 1 print job (converting Google Docs automatically), and moves printed files to Printed_Archive.' },
{ name: '🔄 Scan Gmail (30 Days) & Update Senders List', fn: 'scanGmailAndRefreshSendersTab', desc: 'Keeps Rules_&_Senders strictly exact-email-only (automatically removing any @domain catch-alls or shifted artifact rows, and never re-adding emails you deleted) while scanning your last 30 days of Gmail for new frequent individual senders (3+ threads).' },
{ name: '🧠 Train & Test AI Email Replies (AI Learning Studio)', fn: 'openEmailAiLearningStudioModal', desc: 'Syncs your bottom purple AI Learning tab and opens the 4-Tab Studio where you can load any Reply_Log row, teach AI better wording, or test sample carrier emails live.' },
{ name: '🔎 Lookup Order / POD or Calculate Laura Charges...', fn: 'showVisualOrderLookupModal', desc: 'Two tools in one popup: Tab 1 looks up any Order / PRO / HAWB across all 11 DispatchTrack accounts + POD photos; Tab 2 runs Laura’s Pilot/Maersk pre-invoice weight & mile charge calculator.' }
]
},
{
group: '⚙️ Auto-Schedule, Settings & Sheet Repair Submenu',
items: [
{ name: '⏱️ 15-Min Automatic Email Responder (ON / OFF)', fn: 'toggleAutoEmailTriggerSetting', desc: '1-click switch that turns the automatic 15-minute background email & Manifest-queue processor ON or OFF.' },
{ name: '💬 Auto-Text Unscheduled Customers on Status Inquiries (ON / OFF)', fn: 'toggleProactiveHeadsUpSmsSetting', desc: 'When ON (8 AM–8 PM), if a carrier emails asking for a status on an unscheduled order with 0 prior texts, RingCentral texts the customer a polite heads-up that we are routing their order.' },
{ name: '🧹 Auto-Mark "Thank You" & Portal Tenders Read (ON / OFF)', fn: 'toggleAutoMarkReadSetting', desc: 'Automatically marks zero-reply carrier "Thank you" acknowledgments and automated portal tender alerts as Read while keeping morning BOL packets UNREAD.' },
{ name: '🌐 Auto-Sweep Non-Carrier Promo Noise (ON / OFF)', fn: 'toggleGlobalNoiseSweeperSetting', desc: 'Safely marks obvious non-carrier promotional/system noise as Read while strictly protecting billing, NetSuite, insurance, and carrier threads.' },
{ name: '🏷️ Apply AI Triage Labels in Gmail (ON / OFF)', fn: 'toggleAutoGmailLabelsSetting', desc: 'Applies color-coded Gmail labels ("🤖 AI-Replied", "📝 AI-Drafted", "🛡️ Needs-Mark-Review") to processed threads.' },
{ name: '🔧 Repair / Refresh Sheet Tabs & Formatting (Safe)', fn: 'setupWorksheet', desc: 'Safely rebuilds headers, checkboxes, conditional colors, and KPI formulas across Rules_&_Senders, Reply_Log, and AI Learning without losing your rules or logs.' }
]
},
{
group: '📋 Quick Reference: Checkboxes on Rules_&_Senders (Cols F–J)',
items: [
{ name: 'Cols F & G: Use DispatchTrack?  |  Use RingCentral?', fn: '', desc: 'Col F checks live DispatchTrack status, dates, time windows & signed PODs across all 11 accounts. Col G checks RingCentral customer SMS history (and flags unresponsive 2-text pickups to cancel).' },
{ name: 'Cols H & I: Always Mark as Read  |  Always Delete', fn: '', desc: 'Col H automatically marks unread emails from that sender as Read (no AI reply). Col I moves inbox emails from that sender straight to Trash (no AI reply).' },
{ name: 'Col J: Send a Complete AI Response', fn: '', desc: 'When checked, AI reads the full thread, pulls DispatchTrack + verified signed single-order PODs + RingCentral context, writes a 100% complete reply with zero bracketed placeholders, and sends it live!' }
]
}
];
const safeSecJson = JSON.stringify(sections).replace(/<\//g, '<\\/');
const html = `<!DOCTYPE html>
<html>
<head>
<base target="_top">
<style>
* { box-sizing: border-box; }
body { font-family: 'Google Sans', Roboto, Arial, sans-serif; margin: 0; padding: 15px 18px; background: #f1f5f9; color: #0f172a; font-size: 13px; }
.hdr { background: linear-gradient(135deg, #1e1b4b 0%, #6d28d9 100%); color: #fff; border-radius: 12px; padding: 13px 16px; margin-bottom: 11px; }
.hdr h2 { margin: 0 0 3px 0; font-size: 16.5px; font-weight: 800; }
.hdr p { margin: 0; font-size: 12px; color: #ede9fe; }
.search-box { width: 100%; padding: 9px 12px; font-size: 13px; border: 1.5px solid #cbd5e1; border-radius: 9px; background: #fff; margin-bottom: 11px; }
.search-box:focus { outline: none; border-color: #6d28d9; }
.scroll-area { max-height: 455px; overflow-y: auto; padding-right: 3px; }
.grp-title { font-size: 11.5px; font-weight: 800; color: #4c1d95; text-transform: uppercase; letter-spacing: 0.4px; margin: 10px 0 6px 2px; }
.item-card { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 13px; margin-bottom: 7px; }
.item-card:hover { border-color: #7c3aed; background: #faf5ff; }
.item-name { font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 3px; }
.item-desc { font-size: 12px; color: #475569; line-height: 1.42; }
.run-btn { padding: 7px 13px; border-radius: 8px; border: 1px solid #ddd6fe; background: #f5f3ff; color: #6d28d9; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap; flex-shrink: 0; }
.run-btn:hover { background: #6d28d9; color: #fff; }
</style>
</head>
<body>
<div class="hdr">
<h2>📖 AI Email Responder v29 — Plain-English Menu Guide</h2>
<p>Search what any button or column does — or click <b>Open &rarr;</b> next to any tool to run it right now.</p>
</div>
<input type="text" class="search-box" id="searchInp" placeholder="🔍 Search buttons or columns (e.g. print, POD, Laura, scan, Complete AI, trigger)..." oninput="renderGuide()" autofocus />
<div class="scroll-area" id="guideWrap"></div>
<script>
const SECTIONS = ${safeSecJson};
function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function renderGuide() {
const q = document.getElementById('searchInp').value.trim().toLowerCase();
let html = '';
SECTIONS.forEach(function(sec) {
const filtered = (sec.items || []).filter(function(it) {
return !q || it.name.toLowerCase().indexOf(q) !== -1 || it.desc.toLowerCase().indexOf(q) !== -1;
});
if (!filtered.length) return;
html += '<div class="grp-title">' + esc(sec.group) + '</div>';
filtered.forEach(function(it) {
const btnHtml = it.fn
? '<button type="button" class="run-btn" data-fn="' + esc(it.fn) + '" onclick="launchTool(this.getAttribute(&quot;data-fn&quot;))">Open &rarr;</button>'
: '';
html += '<div class="item-card"><div><div class="item-name">' + esc(it.name) + '</div><div class="item-desc">' + esc(it.desc) + '</div></div>' + btnHtml + '</div>';
});
});
document.getElementById('guideWrap').innerHTML = html || '<div style="text-align:center;color:#64748b;padding:24px;">No items matched your search.</div>';
}
function launchTool(fnName) {
google.script.run.withSuccessHandler(function() { google.script.host.close(); }).launchEmailMenuActionFromGuide(fnName);
}
renderGuide();
</script>
</body>
</html>`;
SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(700).setHeight(620), '📖 Menu Guide — What Every Button Does');
}
function inspectDispatchTrackXmlTags() {
const ui = SpreadsheetApp.getUi();
const promptRes = ui.prompt(
Inspect Raw Order XML (All 11 Accounts)',
Enter an Order / HAWB / PRO number to inspect (e.g., 402680079):',
ui.ButtonSet.OK_CANCEL
);
if (promptRes.getSelectedButton() !== ui.Button.OK) return;
const orderInput = String(promptRes.getResponseText() || '').trim();
if (!orderInput) return;
const candidates = prioritizeCandidatesForRuleAndSender_(getDtCredentialCandidates_(), 'Auto (All Accounts)', '', orderInput);
let winningBody = '';
let winningAcct = '';
const errors = [];
for (const cred of candidates) {
const res = fetchDtOrderXml_(cred, orderInput);
const status = res.getResponseCode();
const raw = String(res.getContentText() || '').trim();
if (status === 200 && raw.startsWith('<') && !raw.startsWith('<error')) {
const tempIdx = {};
parseXmlOrdersIntoIndex_(raw, cred.account, tempIdx);
if (Object.keys(tempIdx).length > 0) {
winningBody = raw;
winningAcct = `${cred.account} (key ${cred.apiKey.slice(0, 4)}***)`;
break;
}
} else if (status !== 200) {
errors.push(`${cred.account} (${cred.apiKey.slice(0, 4)}***): HTTP ${status}`);
}
}
if (!winningBody) {
ui.alert('Order Not Returned', `Checked all ${candidates.length} DispatchTrack keys for "${orderInput}", but 0 <service_order> nodes were returned.\n\n${errors.join('\n')}`, ui.ButtonSet.OK);
return;
}
const doc = XmlService.parse(winningBody);
const root = doc.getRootElement();
const orderNodes = [];
const collect = (el) => {
const n = el.getName().toLowerCase();
if (n === 'service_order' || n === 'order') {
orderNodes.push(el);
return;
}
el.getChildren().forEach(collect);
};
collect(root);
const first = orderNodes[0];
const tags = new Set();
const urls = [];
const walk = (el, path) => {
const cur = path ? `${path}/${el.getName()}` : el.getName();
tags.add(cur);
const txt = String(el.getText() || '').trim();
const matches = txt.match(/https?:\/\/[^\s,<>"']+/gi) || [];
matches.forEach(u => urls.push(`${cur} = ${u.slice(0, 85)}`));
el.getAttributes().forEach(a => {
const av = String(a.getValue() || '').trim();
if (/^https?:\/\//i.test(av)) urls.push(`${cur}@${a.getName()} = ${av.slice(0, 85)}`);
});
el.getChildren().forEach(ch => walk(ch, cur));
};
walk(first, '');
const summary =
`Authenticated & Matched via: ${winningAcct}\n` +
`Orders returned: ${orderNodes.length}\n\n` +
`URLs found:\n${urls.length ? urls.slice(0, 10).join('\n') : '(none)'}\n\n` +
`Tags (first 25):\n${Array.from(tags).slice(0, 25).join('\n')}`;
ui.alert('DispatchTrack XML Inspector', summary, ui.ButtonSet.OK);
}
// ============================================================================
// PRE-INVOICE PILOT & NORTH ZONE CHARGE CALCULATOR MODULE (v11 — LAURA & LAUREN)
// ============================================================================
var PILOT_LIVE_TARIFF_MEMO_ = null;
var PILOT_RECENT_BILLED_MEMO_ = null;
/**
* Detects whether an incoming email is a delivery/pickup charge or cost-list request
* from Laura Smith (`l.smith@maersk.com`), Lauren Ross (`lauren.ross@maersk.com`),
* or a Maersk / Pilot DTW billing thread, and splits mixed POD vs Charge PROs,
* PRO typo updates, `$0` confirmations, and whole-day batch report requests!
*/
function detectLauraChargeRequestScenario_(senderRaw, toCcRaw, subjectRaw, latestTurnRaw, fullBodyRaw, allOrders, optionalAccountScope) {
const sender = String(senderRaw || '').toLowerCase();
const participants = `${sender} ${String(toCcRaw || '').toLowerCase()}`;
const subj = String(subjectRaw || '').replace(/[\u2018\u2019`]/g, "'").trim();
const latestTurn = String(latestTurnRaw || '').replace(/[\u2018\u2019`]/g, "'").trim();
const combinedTurn = `${subj}\n${latestTurn}`;
const scopeLow = String(optionalAccountScope || '').toLowerCase();
const isLauraOrLaurenSender = (CONFIG.LAURA_BILLING_SENDERS || []).some(em => sender.includes(em.toLowerCase()));
const isTestAdminSender = (CONFIG.TEST_ADMIN_SENDERS || []).some(em => sender.includes(em.toLowerCase()));
const isMaerskOrPilotThread = /(?:@maersk\.com|@lns\.maersk\.com|@pilotdelivers\.com)/i.test(sender) || scopeLow.includes('maersk');
const hasPilotFormatOrders = (allOrders || []).some(o => /^(?:3[389]\d{7}|40\d{7,8}|801\d{6}|104\d{6})$/.test(String(o || '').trim()));
const involvesLauraOrTest = isLauraOrLaurenSender || isTestAdminSender ||
(CONFIG.LAURA_BILLING_SENDERS || []).some(em => participants.includes(em.toLowerCase()));
if (!isMaerskOrPilotThread && !isLauraOrLaurenSender && !isTestAdminSender) {
return { isChargeScenario: false };
}
// Prevent non-Maersk carriers (e.g. AIT, Hub Group, Estes) from entering the Pilot/North Tariff calculator
if (/(?:@aitworldwide\.com|@hubgroup\.com|@nonstopdelivery\.com|@easo\.com|@estes|@efwnow\.com|@werner\.com|@jbhunt\.com|@dickerson)/i.test(sender)) {
return { isChargeScenario: false };
}
// Keep pre-dispatch NuStep / Beyond / rate quotes in Playbook #2 (`QUOTE_REQUEST`)
if (!isLauraOrLaurenSender && /\b(?:provide\s+(?:a|an)\s+(?:all[- ]in\s+)?quote|deluxe\s+delivery|nustep|beyond\s+for\s+you|packing\s+quote|cost\s+to\s+dispose)\b/i.test(combinedTurn)) {
return { isChargeScenario: false };
}
// Keep genuine billing disputes / overcharge claims in Playbook #1 (`ESCALATION_OR_BILLING`)
if (/\b(?:closed\s+out\s+yesterday\s+with\s+a\s+charge|is\s+the\s+\$?\d+(?:\.\d{2})?\s+additional|overcharge|chargeback|claim\s+filed|reported\s+rude|wg\s+not\s+completed|assembly\s+was\s+not\s+completed|cannot\s+download[e]?\s+this|exactly\s+the\s+[ds]ame)\b/i.test(latestTurn)) {
return { isChargeScenario: false };
}
const explicitChargeAsk =
/\b(?:advise\s+(?:(?:grr|tvc|final|del|delivery|pickup)\s+)?charges?|need(?:s|\s+in\s+need\s+of)?\s+(?:(?:grr|tvc|north|delivery|pickup)\s+)?charges?|send\s+charges|not\s+sent\s+the\s+charges|charges?\s+needed|charges?\s+for\b|charges?\s+from\b|confirm\s+final\s+del(?:ivery)?\s+charges|update\s+on\s+charges|add\s+[A-Z0-9-]{7,14}\s+to\s+your\s+next\s+cost\s+list|isnt\s+on\s+the\s+cost\s+list|isn'?t\s+on\s+the\s+cost\s+list|not\s+charge\s+on\s+this\s+one|no\s+charge\s+on\s+this\s+one|approve\s+your\s+charges)\b/i.test(combinedTurn) ||
((isLauraOrLaurenSender || isTestAdminSender) && /\b(?:outstanding\s+are|and\s+this\s+one\s+for\s+(?:tvc|grr)|and\s+\d{8,10}\b|still\s+need\s+charges)\b/i.test(latestTurn)) ||
((isLauraOrLaurenSender || isTestAdminSender) && /\b(?:update|correct\s+pro\s+for)\s+\d{7,12}\s+(?:to|is)\s+\d{7,12}\b/i.test(latestTurn));
if (!explicitChargeAsk) {
return { isChargeScenario: false };
}
if (!involvesLauraOrTest && !isMaerskOrPilotThread && !hasPilotFormatOrders) {
return { isChargeScenario: false };
}
return splitMixedPodAndChargeRequest_(subj, latestTurn, fullBodyRaw, allOrders || []);
}
/**
* Splits an incoming Laura/Maersk billing message into:
*  - `podOrders`: PROs where Laura asked for PODs (`need pods 402611768`)
*  - `chargeOrders`: PROs where Laura asked for charges (`need charges for 402635539...`)
*  - `regionHintsByPro`: `'TVC'` or `'GRR'` when Laura specifies a station for specific PROs
*  - `proTypoUpdates`: `[{ wrongPro, rightPro }]` (e.g., `update 4025600420 to 402600420`)
*  - `zeroChargeCheckPros`: Set of PROs where Laura asks `"confirming there is not charge on this one correct?"`
*  - `wholeDayBatchRequested` & `wholeDayDatesLabel`: when Laura asks for an entire day's charges without PROs (`12/21 tvc/grr`)
*/
function splitMixedPodAndChargeRequest_(subj, latestTurn, fullBody, fallbackOrders) {
const proTypoUpdates = [];
const typoTokens = new Set();
const typoRegex = /\b(?:update|change|correct\s+pro\s+for)\s+#?(\d{7,12})\s+(?:to|is)\s+#?(\d{7,12})\b/gi;
let tm;
while ((tm = typoRegex.exec(latestTurn)) !== null) {
proTypoUpdates.push({ wrongPro: tm[1], rightPro: tm[2] });
typoTokens.add(tm[1].toUpperCase());
typoTokens.add(tm[2].toUpperCase());
}
// Normalize curly apostrophes (`POD’s` -> `POD's`) & split inline mixed clauses onto separate virtual lines
// so even single-paragraph emails ("please advise charges for X and Y. I still need POD's for Z") split cleanly!
const normalizedTurn = String(latestTurn || '')
.replace(/[\u2018\u2019`]/g, "'")
.replace(/([.?!;]|\b\d{7,12}\b)\s+(?=(?:i\s+)?(?:still\s+|also\s+)?(?:need|missing|please\s+(?:send|provide|advise))\s+(?:pods?|p\.o\.d\.|charges?))/gi, '$1\n');
const cleanLines = [];
for (const rawLn of normalizedTurn.split(/\r?\n/)) {
const t = rawLn.trim();
if (/^(?:Laura\s+(?:J\.\s+)?Smith|Lauren\s+Ross|Billing\s+(?:Associate|Supervisor)|Classification:\s*Internal|11505\s+Wayne\s+Rd)/i.test(t)) {
break;
}
cleanLines.push(t);
}
const cleanTurnText = cleanLines.join('\n').trim();
const podOrders = [];
const chargeOrders = [];
const podSeen = new Set();
const chargeSeen = new Set();
const regionHintsByPro = {};
const zeroChargeCheckPros = new Set();
// Default region hint from subject if unambiguous (e.g. "DT:TVC" or "GRR Approval Charges")
let activeRegionHint = '';
if (/\b(?:dt:\s*tvc|tvc)\b/i.test(subj) && !/\bgrr\b/i.test(subj)) activeRegionHint = 'TVC';
else if (/\bgrr\b/i.test(subj) && !/\btvc\b/i.test(subj)) activeRegionHint = 'GRR';
const isZeroChargeAsk = /\b(?:not\s+charge|no\s+charge)\s+on\s+this\s+one\b/i.test(cleanTurnText);
let currentBucket = 'CHARGE';
let sawPodSection = false;
let sawChargeClause = false;
const chargeClauseTextParts = [];
for (const ln of cleanLines) {
if (!ln) continue;
const low = ln.toLowerCase();
const mentionsPodAsk = /\b(?:need\s+(?:the\s+)?(?:pod(?:'?s)?|p\.o\.d\.(?:'?s)?)|missing\s+(?:pod(?:'?s)?|p\.o\.d\.)|send\s+(?:over\s+)?(?:the\s+)?(?:pod(?:'?s)?|p\.o\.d\.)|provide\s+(?:the\s+)?(?:pod(?:'?s)?|p\.o\.d\.))(?![a-z0-9])/i.test(low) &&
!/\bnot\s+the\s+pod/i.test(low);
const mentionsChargeAsk = /\b(?:need(?:s|\s+in\s+need\s+of)?\s+(?:(?:grr|tvc|north)\s+)?charges?|advise\s+charges?|send\s+charges?|not\s+sent\s+the\s+charges?|charges?\s+for\b|charges?\s+from\b|and\s+this\s+one\s+for\s+(?:tvc|grr)|cost\s+list|outstanding\s+are)\b/i.test(low);
if (mentionsPodAsk && !mentionsChargeAsk) {
currentBucket = 'POD';
sawPodSection = true;
} else if (mentionsChargeAsk) {
currentBucket = 'CHARGE';
sawChargeClause = true;
chargeClauseTextParts.push(ln);
} else if (currentBucket === 'CHARGE') {
chargeClauseTextParts.push(ln);
}
if (/\b(?:tvc|north\s+zone)\b/i.test(low) && !/\bgrr\b/i.test(low)) activeRegionHint = 'TVC';
else if (/\bgrr\b/i.test(low) && !/\btvc\b/i.test(low)) activeRegionHint = 'GRR';
const lineOrders = extractOrderNumbers_(ln).filter(o => !typoTokens.has(String(o).toUpperCase()));
for (const ord of lineOrders) {
const key = String(ord).toUpperCase();
if (currentBucket === 'POD') {
if (!podSeen.has(key)) { podSeen.add(key); podOrders.push(ord); }
} else {
if (!chargeSeen.has(key)) { chargeSeen.add(key); chargeOrders.push(ord); }
if (activeRegionHint) regionHintsByPro[key] = activeRegionHint;
if (isZeroChargeAsk) zeroChargeCheckPros.add(key);
}
}
}
// Check if the charge request is asking for an entire day's batch report (e.g., "Please send charges for 12/21", "charges for tvc 12/21", "in need of charges for 12/14 for tvc and 12/15 for grr")
const chargeTextJoined = `${/\bcharges?\b/i.test(subj) ? subj : ''}\n${chargeClauseTextParts.join('\n')}`.trim();
const dateMentions = chargeTextJoined.match(/\b(?:0?[1-9]|1[0-2])\/(?:0?[1-9]|[12]\d|3[01])(?:\/\d{2,4})?\b/g) || [];
let wholeDayBatchRequested = false;
let wholeDayDatesLabel = '';
if (chargeOrders.length === 0 && dateMentions.length > 0 && /\b(?:send\s+charges|not\s+sent\s+the\s+charges|in\s+need\s+of\s+charges|charges\s+needed|advise\s+charges\s+from)\b/i.test(`${subj}\n${cleanTurnText}`)) {
// Wait: check if the subject line itself has a specific single PRO (like `Subject: Re: hi please confirm final del charges 402559135` where body says `please advise charges from 11/25`)!
const subjOrders = extractOrderNumbers_(subj).filter(o => !typoTokens.has(String(o).toUpperCase()));
if (subjOrders.length > 0 && !/\b(?:invoice\s*#\s*\d+|delivery\s+costs\s+report|charges\s+needed)\b/i.test(subj)) {
subjOrders.forEach(so => {
const k = String(so).toUpperCase();
if (!chargeSeen.has(k)) {
chargeSeen.add(k);
chargeOrders.push(so);
if (activeRegionHint) regionHintsByPro[k] = activeRegionHint;
if (isZeroChargeAsk) zeroChargeCheckPros.add(k);
}
});
} else {
wholeDayBatchRequested = true;
const regTags = [];
if (/\btvc\b|\bnorth\b/i.test(chargeTextJoined)) regTags.push('TVC / North Zone');
if (/\bgrr\b/i.test(chargeTextJoined)) regTags.push('GRR / Lower MI');
const uniqueDates = [...new Set(dateMentions)];
wholeDayDatesLabel = uniqueDates.join(', ') + (regTags.length > 0 ? ` (${regTags.join(' & ')})` : '');
}
}
// Fallback: if no PROs were in latestTurn body AND it is NOT a whole-day batch request AND not purely a typo update, check Subject / earlier thread orders
if (chargeOrders.length === 0 && podOrders.length === 0 && !wholeDayBatchRequested && proTypoUpdates.length === 0) {
const subjOrders = extractOrderNumbers_(subj).filter(o => !typoTokens.has(String(o).toUpperCase()));
const pool = subjOrders.length > 0 ? subjOrders : (fallbackOrders || []).filter(o => !typoTokens.has(String(o).toUpperCase()));
pool.slice(0, 12).forEach(so => {
const k = String(so).toUpperCase();
if (!chargeSeen.has(k)) {
chargeSeen.add(k);
chargeOrders.push(so);
if (activeRegionHint) regionHintsByPro[k] = activeRegionHint;
if (isZeroChargeAsk) zeroChargeCheckPros.add(k);
}
});
}
let isActive = r[0] === true;
// Auto-activate brand-new rows where user typed an ideal response in Col E and Col F hasn't been distilled yet
if (!isActive && idealResponse && !learnedRule) {
isActive = true;
vals[i][0] = true;
sheetDirty = true;
}
const scope = String(r[1] || 'All Emails').trim() || 'All Emails';
if (!String(r[1] || '').trim()) {
vals[i][1] = scope;
sheetDirty = true;
}
if (idealResponse && (!learnedRule || opts.forceRedistill) && !opts.skipGeminiDistill && apiKey) {
const distilled = distillEmailAiLessonWithGemini_(apiKey, scope, situation, whatAiSaid, idealResponse);
learnedRule = `✅ [${stamp}] ${distilled}`;
vals[i][5] = learnedRule;
newlyDistilledCount++;
sheetDirty = true;
} else if (idealResponse && !learnedRule) {
learnedRule = `✅ [${stamp}] Follow ideal reply pattern provided in Col E.`;
vals[i][5] = learnedRule;
sheetDirty = true;
}
lessons.push({
active: isActive,
scope: scope,
situation: situation,
whatAiSaid: whatAiSaid,
idealResponse: idealResponse,
learnedRule: learnedRule
});
}
if (sheetDirty) {
aiSheet.getRange(4, 1, numRows, 6).setValues(vals);
}
}
writeDriveEmailAiMasterBrain_(lessons);
try {
CacheService.getScriptCache().put('EMAIL_AI_LEARNING_CACHE_V9', JSON.stringify(lessons).slice(0, 95000), 600);
} catch (e) {}
const activeCount = lessons.filter(l => l.active).length;
return {
lessons,
totalRows: lessons.length,
activeCount,
newlyDistilledCount,
syncedAt: stamp
};
}
function trainEmailAiLearningFromMenu() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const res = syncEmailAiLearningToMasterBrain_(ss, { skipGeminiDistill: false });
ss.toast(
`Synced ${res.activeCount} active AI Email lesson(s) (${res.newlyDistilledCount} newly distilled) & backed up to Google Drive!`,
'🧠 Email AI Trained',
6
);
return res;
}
function getActiveEmailAiLessons_() {
let dynamicList = null;
try {
const cached = CacheService.getScriptCache().get('EMAIL_AI_LEARNING_CACHE_V9');
if (cached) dynamicList = JSON.parse(cached);
} catch (e) {}
if (!Array.isArray(dynamicList)) {
try {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const aiSheet = ss ? ss.getSheetByName(CONFIG.AI_LEARNING_TAB) : null;
if (aiSheet && aiSheet.getLastRow() >= 4) {
const vals = aiSheet.getRange(4, 1, aiSheet.getLastRow() - 3, 6).getValues();
dynamicList = [];
for (const r of vals) {
if (!String(r[3] || '').trim() && !String(r[4] || '').trim()) continue;
const autoActive = (r[0] === true) || (r[0] !== true && !String(r[5] || '').trim() && Boolean(String(r[4] || '').trim()));
dynamicList.push({
active: autoActive,
scope: String(r[1] || 'All Emails').trim() || 'All Emails',
situation: String(r[2] || '').trim(),
whatAiSaid: String(r[3] || '').trim(),
idealResponse: String(r[4] || '').trim(),
learnedRule: String(r[5] || '').trim()
});
}
try {
CacheService.getScriptCache().put('EMAIL_AI_LEARNING_CACHE_V9', JSON.stringify(dynamicList).slice(0, 95000), 600);
} catch (ce) {}
} else {
dynamicList = readDriveEmailAiMasterBrain_();
}
} catch (e) {
dynamicList = [];
}
}
const all = [...(Array.isArray(dynamicList) ? dynamicList : []), ...(HARDCODED_EMAIL_AI_LEARNING_RULES || [])];
return all.filter(l => l && l.active && (l.idealResponse || l.learnedRule));
}
function doesEmailLessonMatchContext_(lessonScope, intentCode, accountLabel, senderStr) {
const s = String(lessonScope || 'All Emails').trim().toLowerCase();
if (!s || s === 'all emails' || s === 'all orders') return true;
const code = String(intentCode || '').toLowerCase();
const acct = `${String(accountLabel || '')} ${String(senderStr || '')}`.toLowerCase();
if (s.includes('status') && code === 'status_or_pod') return true;
if (s.includes('multi-order') && code === 'bulk_sweep_list') return true;
if (s.includes('quote') && code === 'quote_request') return true;
if ((s.includes('os&d') || s.includes('dock')) && code === 'osd_dock_or_damage') return true;
if ((s.includes('pickup') || s.includes('return')) && code === 'pickup_return_routing') return true;
if ((s.includes('bsr') || s.includes('cancel') || s.includes('recovery')) && code === 'service_change_or_recovery') return true;
if (s.includes('inbound') && code === 'warehouse_inbound_appt') return true;
if ((s.includes('laura') || s.includes('pre-invoice') || s.includes('charge')) && code === 'laura_charge_calc') return true;
if ((s.includes('escalation') || s.includes('billing')) && (code === 'escalation_or_billing' || code === 'laura_charge_calc')) return true;
if (s.includes('maersk') && (acct.includes('maersk') || acct.includes('pilot'))) return true;
if ((s.includes('nsd') || s.includes('hub')) && (acct.includes('nsd') || acct.includes('hub'))) return true;
if (s.includes('ait') && acct.includes('ait')) return true;
if ((s.includes('estes') || s.includes('efw')) && (acct.includes('estes') || acct.includes('efw'))) return true;
if (s.includes('werner') && acct.includes('werner')) return true;
if (s.includes('jb hunt') && (acct.includes('jb hunt') || acct.includes('jbhunt'))) return true;
if (s.includes('dickerson') && acct.includes('dickerson')) return true;
return false;
}
function buildEmailAiLearningPromptBlock_(intentCode, accountLabel, senderStr) {
const lessons = getActiveEmailAiLessons_().filter(l =>
doesEmailLessonMatchContext_(l.scope, intentCode, accountLabel, senderStr)
);
if (lessons.length === 0) return '';
const lines = [
=== OWNER-TAUGHT AI LEARNING RULES FROM ZZZZZ\'S MOVING (HIGHEST PRIORITY — FOLLOW STRICTLY!) ==='
];
lessons.slice(0, 25).forEach((l, idx) => {
const cleanRule = String(l.learnedRule || '').replace(/^✅\s*\[[^\]]+\]\s*/, '').trim();
lines.push(`${idx + 1}. [${l.scope}] ${cleanRule ? ('RULE: ' + cleanRule + ' | ') : ''}${l.situation ? ('When email says: "' + l.situation.slice(0, 140) + '" | ') : ''}${l.whatAiSaid ? ('DO NOT WRITE: "' + l.whatAiSaid.slice(0, 140) + '" | ') : ''}IDEAL REPLY STYLE: "${String(l.idealResponse || '').slice(0, 240)}"`);
});
return lines.join('\n');
}
// ============================================================================
// GEMINI 3.x FLASH FALLBACK ENGINE (WITH 9 PLAYBOOKS + AI LEARNING INJECTION)
// ============================================================================
function getActiveGeminiFlashModels_(apiKey) {
const primary = CONFIG.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const defaults = [...new Set([primary, 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash'])];
if (!apiKey) return defaults;
try {
const cache = CacheService.getScriptCache();
const cached = cache.get('EMAIL_RESPONDER_GEMINI_MODELS_V9');
if (cached) {
const parsed = JSON.parse(cached);
if (Array.isArray(parsed) && parsed.length > 0) return parsed;
}
const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models', {
method: 'get',
headers: { 'x-goog-api-key': apiKey },
muteHttpExceptions: true
});
if (res.getResponseCode() === 200) {
const data = JSON.parse(res.getContentText() || '{}');
const skipHint = /(-tts|-image|-audio|-live|-embedding|-veo|-imagen|learnlm|aqa|robotics|computer-use)/i;
const available = (data.models || [])
.filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent'))
.map(m => String(m.name || '').replace(/^models\//, ''))
.filter(name => name.includes('flash') && !skipHint.test(name));
if (available.length > 0) {
const availSet = new Set(available);
const preferred = defaults.filter(m => availSet.has(m));
const others = available.filter(m => !preferred.includes(m));
const merged = [...new Set([...preferred, ...others, ...defaults])];
cache.put('EMAIL_RESPONDER_GEMINI_MODELS_V9', JSON.stringify(merged), 21600);
return merged;
}
}
} catch (e) {
Logger.log('Model discovery note: ' + e);
}
return defaults;
}
function sanitizePartnerEmailReply_(rawReply, forceNoPlaceholders) {
let cleaned = String(rawReply || '')
.replace(/\bNSD\s+Dummy\b/gi, 'NSD')
.replace(/\bAIT\s+Dummy\b/gi, 'AIT')
.replace(/\bDummy\s+EFW\b/gi, 'EFW')
.replace(/\bPilot\s*\/\s*Maersk\b/gi, 'Maersk')
.replace(/\bDummy\b/gi, '')
.replace(/\s+with a time window of N\/A/gi, '')
.replace(/\s+during the time window of N\/A/gi, '')
.replace(/\s+within the time window of N\/A/gi, '')
.replace(/\n+(?:best\s+regards|regards|sincerely|thank\s+you|thanks)[,!]?\s*(?:\n+mark\s+james)?\s*\n+zzzzz'?s\s+moving\s*(?:&|and)\s*delivery\s*$/i, '');
// Safety net when Column J (`Send a Complete AI Response`) is checked: ensure NO raw `[ENTER ...]` or `[CONFIRM ...]` brackets ever go out in a live email!
if (forceNoPlaceholders) {
cleaned = cleaned
.replace(/\[(?:ENTER|CONFIRM|VERIFY|INCLUDE|MISSING|RUN\s*&\s*SEND|HIGH\s+MILEAGE)[\s\S]{0,160}?\]/gi, 'We are verifying that detail on our end and will follow right up with confirmation.')
.replace(/\[NOT\s+FOUND\s+IN\s+OUR\s+SYSTEM[\s\S]{0,160}?\]/gi, 'We do not currently show that order in our system — please verify if it was assigned to another agent.');
}
return cleaned
.replace(/[ \t]{2,}/g, ' ')
.replace(/\n{3,}/g, '\n\n')
.trim();
}
function callGeminiForReply_(apiKey, sender, subject, body, instructions, dtContext, optionalIntent, optionalAccountLabel, optionalOpts) {
const opts = optionalOpts || {};
const isCompleteLiveSend = Boolean(opts.sendCompleteAI);
const models = getActiveGeminiFlashModels_(apiKey);
const intent = optionalIntent || classifyIncomingEmailIntent_(sender, '', subject, body, extractOrderNumbers_(`${subject}\n${body}`), isPodRequested_(`${subject}\n${body}`));
const learnedBlock = buildEmailAiLearningPromptBlock_(intent.code, optionalAccountLabel || '', sender);
const customerCcNotice = intent.customerCopied
? '\n⚠️ IMPORTANT — END-CUSTOMER OR SHIPPER IS COPIED ON THIS THREAD: Keep wording extra polished and customer-friendly (never mention internal agent rates, internal disputes, or raw carrier jargon).'
: '';
const completeAiLiveDirective = isCompleteLiveSend
? [
',
🤖 CRITICAL LIVE AUTO-SEND MODE ("Send a Complete AI Response" IS CHECKED FOR THIS SENDER):',
  '- This email reply is being SENT IMMEDIATELY AND DIRECTLY to the sender WITHOUT human draft editing!',
  '- Read and analyze the ENTIRE incoming email / thread carefully and address EVERY question, order number, request, and detail thoroughly and clearly.',
  - STRICTLY FORBIDDEN: NEVER output ANY bracketed fill-in placeholders such as `[ENTER QUOTE...]`, `[CONFIRM DOCK...]`, `[VERIFY BILLING...]`, `[MISSING POD WEIGHT...]`, or `$___`! Every sentence must be 100% finished, natural, and ready for the recipient to read right now.',
  - Override any instruction below that asks for `[ENTER ...]` or `[CONFIRM ...]` brackets:',
      * For all confirmed facts in DISPATCHTRACK & RINGCENTRAL LOOKUP DATA (or pre-calculated charges / attached PODs), state them clearly and completely.',
      * If a question asks for an uncalculated custom rate quote, physical dock inventory check, warehouse appointment approval, or missing POD weight that is NOT yet confirmed in the lookup data below, NEVER guess a number or physical dock status — instead, state naturally and professionally in Mark\'s dispatch voice that we have received their request and are verifying that specific detail with our dock/dispatch team right now and will follow up shortly with confirmation.'
].join('\n')
: '';
const effectiveSenderInstructions = isCompleteLiveSend
? String(instructions || '').replace(/force\s+DRAFT[^.;]*/gi, 'send a complete, polished live response with zero bracketed placeholders')
: (instructions || 'Follow the scenario playbook above accurately and concisely.');
const prompt = [
You are the dispatch & operations email assistant for Mark James at Zzzzz's Moving & Delivery (Grand Rapids, MI final-mile carrier).,
Write ONLY the plain-text body of the email reply. Do NOT include a "Subject:" line, do NOT use markdown bolding (`**`), and do NOT include a closing signature (the signature is appended automatically).',
Match Zzzzz\'s Moving & Delivery\'s real operational voice: warm, concise, direct, action-oriented, and 100% factual.',
HARD ACCURACY & FORMATTING RULES:',
  '1. Never invent a delivery date, time window, dollar rate, or physical dock inventory status that is not in DISPATCHTRACK & RINGCENTRAL LOOKUP DATA below. When an order is unscheduled in DispatchTrack and RINGCENTRAL CUSTOMER SMS OUTREACH is present below, use that exact SMS outreach history to give a helpful, factual scheduling update.',
  2. NEVER include internal labels like "Dummy" or "Pilot / Maersk" (refer to accounts cleanly as Maersk, NSD, Hub Group, AIT, Estes Final Mile, EFW, Werner, JB Hunt, or Dickerson Transportation).',
  3. Format dates as MM-DD-YYYY (e.g., 12-26-2026).',
  4. Whenever a valid 12-hour time window is present in DISPATCHTRACK LOOKUP DATA, include it; if no time window is listed, NEVER write "time window of N/A" — simply state the date and status cleanly.',
customerCcNotice,
completeAiLiveDirective,
',
`DETECTED EMAIL SCENARIO (${intent.badge}):\n${intent.playbookPrompt}`,
learnedBlock ? ('\n' + learnedBlock) : '',
',
`SENDER-SPECIFIC RULE INSTRUCTIONS: ${effectiveSenderInstructions}`,
',
`DISPATCHTRACK LOOKUP DATA:\n${dtContext}`,
',
`INCOMING EMAIL FROM: ${sender}`,
`SUBJECT: ${subject}`,
`EMAIL BODY:\n${body}`
].filter(Boolean).join('\n');
const payload = {
contents: [{ parts: [{ text: prompt }] }],
generationConfig: {
temperature: 0.2,
maxOutputTokens: 900
}
};
let lastErr = '';
for (let i = 0; i < models.length; i++) {
const model = models[i];
const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
const response = UrlFetchApp.fetch(url, {
method: 'post',
contentType: 'application/json',
headers: { 'x-goog-api-key': apiKey },
payload: JSON.stringify(payload),
muteHttpExceptions: true
});
const code = response.getResponseCode();
const rawText = response.getContentText() || '';
if (code !== 200) {
lastErr = `Gemini API HTTP ${code} (${model}): ${rawText.slice(0, 220)}`;
if ((code === 404 || code === 429 || code === 500 || code === 503) && i < models.length - 1) {
Utilities.sleep(350);
continue;
}
throw new Error(lastErr);
}
const json = JSON.parse(rawText);
const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
if (text && String(text).trim()) {
return String(text).trim();
}
lastErr = `Gemini API (${model}) returned an empty response.`;
}
throw new Error(lastErr || 'Gemini API failed across all candidate models.');
}
// ============================================================================
// AUDIT LOGGING (12-COLUMN `Reply_Log` WITH EMAIL CATEGORY BADGE)
// ============================================================================
function extractRawIdsFromLogCell_(displayVal, formulaVal) {
const ids = [];
const f = String(formulaVal || '').trim();
const d = String(displayVal || '').trim();
const urlMatches = f.match(/#all\/([0-9a-f]{14,20})(?:[?&]msg=([0-9a-f]{14,20}))?/i);
if (urlMatches) {
if (urlMatches[1]) ids.push(urlMatches[1]);
if (urlMatches[2]) ids.push(urlMatches[2]);
}
const bracketMatch = (f + ' ' + d).match(/\[([0-9a-f]{14,20})\]/i);
if (bracketMatch && bracketMatch[1]) ids.push(bracketMatch[1]);
if (/^[0-9a-f]{14,20}$/i.test(d)) ids.push(d);
return ids;
}
function getProcessedMessageIds_(logSheet) {
const set = new Set();
const lastRow = logSheet.getLastRow();
const lastCol = logSheet.getLastColumn();
if (lastRow < 2 || lastCol < 7) return set;
const readCols = Math.min(lastCol, 12);
const allVals = logSheet.getRange(1, 1, lastRow, readCols).getValues();
const allFormulas = logSheet.getRange(1, 1, lastRow, readCols).getFormulas();
let headerIdx = 0;
for (let r = 0; r < Math.min(10, allVals.length); r++) {
const lower = allVals[r].map(c => String(c || '').trim().toLowerCase());
if (lower.some(h => h.includes('timestamp')) && lower.some(h => h.includes('action'))) {
headerIdx = r;
break;
}
}
const hdrs = allVals[headerIdx].map(c => String(c || '').trim().toLowerCase());
const msgColIdx = hdrs.findIndex(h => h.includes('message id') || h.includes('thread') || h.includes('gmail'));
const colToRead = msgColIdx !== -1 ? msgColIdx : 9;
for (let r = headerIdx + 1; r < allVals.length; r++) {
const extracted = extractRawIdsFromLogCell_(allVals[r][colToRead], allFormulas[r][colToRead]);
extracted.forEach(id => set.add(id));
}
return set;
}
function logAction_(logSheet, action, categoryBadge, sender, subject, orderNos, matchedAccount, dtStatus, podCount, msgId, preview, notes, optionalThreadId) {
const hdrCol3 = logSheet.getLastRow() >= 4 ? String(logSheet.getRange(4, 3).getValue() || '').toLowerCase() : '';
const isV9TwelveCol = hdrCol3.includes('category');
const hdrCol2 = logSheet.getLastRow() >= 4 ? String(logSheet.getRange(4, 2).getValue() || '').toLowerCase() : '';
const isV8ElevenCol = !isV9TwelveCol && hdrCol2.includes('action');
const safeMsgId = String(msgId || '').replace(/[^0-9a-zA-Z_-]/g, '');
const safeThreadId = String(optionalThreadId || safeMsgId).replace(/[^0-9a-zA-Z_-]/g, '');
const gmailUrl = safeThreadId ? `https://mail.google.com/mail/u/0/#all/${safeThreadId}?msg=${safeMsgId}` : '';
if (!isV9TwelveCol && !isV8ElevenCol) {
logSheet.appendRow([
new Date(), action, sender, subject, orderNos,
`[${categoryBadge}] ${matchedAccount !== '—' ? '[' + matchedAccount + '] ' : ''}${dtStatus}`,
safeMsgId, preview, notes
]);
return;
}
if (isV8ElevenCol) {
logSheet.insertRowBefore(5);
logSheet.getRange(5, 1, 1, 11).setValues([[
new Date(), action, sender, subject, orderNos || '—',
matchedAccount || '—', `[${categoryBadge}] ${dtStatus || '—'}`, Number(podCount || 0),
safeMsgId, preview, notes
]]);
return;
}
logSheet.insertRowBefore(5);
const newRowRange = logSheet.getRange(5, 1, 1, 12);
newRowRange.setValues([[
new Date(),
action,
categoryBadge || '🚚 Status / Window',
sender,
subject,
orderNos || '—',
matchedAccount || '—',
dtStatus || '—',
Number(podCount || 0),
safeMsgId,
preview,
notes
]]);
if (gmailUrl) {
logSheet.getRange(5, 10).setFormula(`=HYPERLINK("${gmailUrl}", "🔗 Open Email ↗ [${safeMsgId}]")`);
}
newRowRange
.setFontFamily('Arial')
.setFontSize(9.5)
.setFontWeight('normal')
.setFontColor('#0f172a')
.setVerticalAlignment('top');
logSheet.getRange(5, 1).setNumberFormat('mm-dd-yyyy hh:mm:ss am/pm').setHorizontalAlignment('center');
logSheet.getRange(5, 2, 1, 2).setHorizontalAlignment('center').setFontWeight('bold');
logSheet.getRange(5, 6, 1, 2).setHorizontalAlignment('center').setFontWeight('bold');
logSheet.getRange(5, 9).setHorizontalAlignment('center').setFontWeight('bold');
logSheet.getRange(5, 10).setHorizontalAlignment('center').setFontColor('#2563eb').setFontWeight('bold');
logSheet.getRange(5, 5).setWrap(true);
logSheet.getRange(5, 8).setWrap(true);
logSheet.getRange(5, 11, 1, 2).setWrap(true);
logSheet.setRowHeight(5, 54);
}
// ============================================================================
// `🧠 AI Learning Studio & Trainer` MODAL + LIVE EMAIL SANDBOX HANDLERS
// ============================================================================
function inspectSelectedLogRowForAiStudio_(ss) {
try {
const sheet = ss.getActiveSheet();
if (!sheet || sheet.getName() !== CONFIG.LOG_TAB) return null;
const row = sheet.getActiveRange() ? sheet.getActiveRange().getRow() : 0;
if (row < 5 || row > sheet.getLastRow()) return null;
const hdr3 = String(sheet.getRange(4, 3).getValue() || '').toLowerCase();
const isV9 = hdr3.includes('category');
const vals = sheet.getRange(row, 1, 1, isV9 ? 12 : 11).getValues()[0];
const category = isV9 ? String(vals[2] || '') : '';
const sender = String(vals[isV9 ? 3 : 2] || '').trim();
const subject = String(vals[isV9 ? 4 : 3] || '').trim();
const orders = String(vals[isV9 ? 5 : 4] || '').trim();
const acct = String(vals[isV9 ? 6 : 5] || '').trim();
const preview = String(vals[isV9 ? 10 : 9] || '').replace(/\n*Best regards,\s*Zzzzz's Moving & Delivery\s*$/i, '').trim();
let mappedScope = 'All Emails';
if (category.includes('Laura') || category.includes('Charges') || category.includes('Batch Costs')) mappedScope = 'Laura / Maersk Pre-Invoice Charges';
else if (category.includes('Quote')) mappedScope = 'Rate & Beyond Quotes';
else if (category.includes('OS&D')) mappedScope = 'OS&D / Damage / Missing Piece / Dock Check';
else if (category.includes('Pickup')) mappedScope = 'Pickups / Returns / Swaps / Routing';
else if (category.includes('Multi-Order')) mappedScope = 'Multi-Order Sweep Lists';
else if (category.includes('Dock Appt')) mappedScope = 'Inbound Dock Appointments & Hours';
else if (category.includes('Escalation')) mappedScope = 'Escalations & Billing';
else if (category.includes('Cancel') || category.includes('Service')) mappedScope = 'BSR / Cancel / Reschedule / Airport Recovery';
else if (category.includes('POD') || category.includes('Status')) mappedScope = 'Status & POD Requests';
return {
label: `Reply_Log Row ${row} — ${subject || sender} (${acct || 'Auto'})`,
scope: mappedScope,
situation: `From: ${sender} | Subject: ${subject}${orders && orders !== '—' ? ' | Orders: ' + orders : ''}`,
whatAiSaid: preview
};
} catch (e) {
return null;
}
}
function buildHardcodedEmailAiRulesSnippet_(lessons) {
const active = (lessons || []).filter(l => l && l.active && (l.idealResponse || l.learnedRule));
return 'const HARDCODED_EMAIL_AI_LEARNING_RULES = ' + JSON.stringify(active, null, 2) + ';';
}
function saveLessonFromEmailAiStudio(payload) {
const p = payload || {};
const scope = String(p.scope || 'All Emails').trim() || 'All Emails';
const situation = String(p.situation || '').trim();
const whatAiSaid = String(p.whatAiSaid || '').trim();
const idealResponse = String(p.idealResponse || '').trim();
if (!idealResponse) {
throw new Error('Please type how AI should have responded in the green box.');
}
const ss = SpreadsheetApp.getActiveSpreadsheet();
const aiSheet = ensureEmailAiLearningTabExists_(ss, false);
const lastRow = Math.max(3, aiSheet.getLastRow());
let writeRow = 4;
if (lastRow >= 4) {
const colDE = aiSheet.getRange(4, 3, lastRow - 3, 3).getValues();
let foundBlank = -1;
for (let i = 0; i < colDE.length; i++) {
if (!String(colDE[i][0] || '').trim() && !String(colDE[i][1] || '').trim() && !String(colDE[i][2] || '').trim()) {
foundBlank = 4 + i;
break;
}
}
writeRow = foundBlank !== -1 ? foundBlank : (lastRow + 1);
}
if (writeRow > aiSheet.getMaxRows()) {
aiSheet.insertRowAfter(aiSheet.getMaxRows());
}
aiSheet.getRange(writeRow, 1, 1, 6).setValues([[true, scope, situation, whatAiSaid, idealResponse, '']]);
aiSheet.getRange(writeRow, 1).insertCheckboxes().setValue(true);
aiSheet.setRowHeight(writeRow, 64);
const syncRes = syncEmailAiLearningToMasterBrain_(ss, { skipGeminiDistill: false });
return {
ok: true,
addedAtRow: writeRow,
activeCount: syncRes.activeCount,
jsSnippet: buildHardcodedEmailAiRulesSnippet_(syncRes.lessons)
};
}
function testEmailReplyInAiStudio(payload) {
const p = payload || {};
const sender = String(p.sender || 'partner@maersk.com').trim();
const subject = String(p.subject || 'Order Update').trim();
const body = String(p.body || '').trim();
const scopeHint = String(p.accountScope || 'Auto (All Accounts)').trim();
if (!subject && !body) {
throw new Error('Please enter a sample email subject or body to test.');
}
const geminiKey = getGeminiApiKey_();
let orders = extractOrderNumbers_(`${subject}\n${body}`);
if (orders.length === 0) {
const recSim = recoverMissingOrdersByPhoneOrCustomerInEmail_(subject, body, '');
if (recSim.orders.length > 0) orders = recSim.orders;
}
const podReq = isPodRequested_(`${subject}\n${body}`);
const intent = classifyIncomingEmailIntent_(sender, '', subject, body, orders, podReq, scopeHint);
let dtContext = 'No order numbers detected in sample email.';
let matchedAcct = scopeHint;
if (orders.length > 0) {
const cands = getDtCredentialCandidates_();
const lookup = lookupOrdersByServiceOrderId_(orders.slice(0, 12), cands, scopeHint, sender);
if (lookup.matches.length > 0) {
matchedAcct = [...new Set(lookup.matches.map(m => formatPartnerFacingAccount_(m.matchedAccount)))].join(', ');
dtContext = lookup.matches.map(m => {
const winDisp = m.window ? ` | Scheduled Time Window: ${m.window}` : ' | Scheduled Time Window: (None listed — omit time window)';
return `FOUND — Order #${m.orderNo} | Carrier: ${formatPartnerFacingAccount_(m.matchedAccount)} | Date: ${m.date || 'Not scheduled'}${winDisp} | Status: ${m.status} | Customer: ${m.customer || 'N/A'} | Unique PODs in DT: ${m.podUrls.length}`;
}).join('\n');
if (podReq) {
const totalPods = lookup.matches.reduce((acc, m) => acc + (m.podUrls ? m.podUrls.length : 0), 0);
dtContext += totalPods > 0
? `\nPOD ATTACHMENTS STATUS: ${Math.min(totalPods, CONFIG.MAX_POD_ATTACHMENTS)} POD file(s) WOULD BE ATTACHED automatically.`
: '\nPOD ATTACHMENTS STATUS: POD requested, 0 POD files currently on order.';
}
} else {
dtContext = `Checked all 11 DispatchTrack accounts for ${orders.join(', ')} — 0 live XML matches returned.`;
}
if (intent.code !== 'LAURA_CHARGE_CALC' && CONFIG.USE_RINGCENTRAL_SMS_FALLBACK !== false) {
try {
const rcSim = enrichUnscheduledOrdersWithRingCentralSms_(
orders.slice(0, 12),
lookup.matches || [],
`${subject}\n${body}`,
{ allowProactiveSms: false, simulateProactivePreview: isProactiveHeadsUpSmsEnabled_() }
);
if (rcSim.contextBlock) {
dtContext += `\n\n${rcSim.contextBlock}`;
}
} catch (rcSimErr) {}
}
}
if (intent.code === 'LAURA_CHARGE_CALC') {
const dtMap = {};
if (orders.length > 0) {
const cands = getDtCredentialCandidates_();
const lkp = lookupOrdersByServiceOrderId_(orders.slice(0, 12), cands, 'Pilot / Maersk', sender);
lkp.matches.forEach(m => {
if (m.orderNo) dtMap[String(m.orderNo).toUpperCase()] = m;
if (m.queriedOrderNo) dtMap[String(m.queriedOrderNo).toUpperCase()] = m;
});
}
const calcOut = runLauraPreInvoiceChargeWorkflow_(intent.lauraParsed, dtMap, {
excludeThreadId: '',
sender: sender,
subject: subject,
bodyText: body
});
dtContext = calcOut.promptContextBlock + (dtContext ? ('\n\n' + dtContext) : '');
matchedAcct = 'Maersk';
}
const rawReply = callGeminiForReply_(geminiKey, sender, subject, body, '', dtContext, intent, matchedAcct);
const finalPreview = sanitizePartnerEmailReply_(rawReply) + CONFIG.SIGNATURE;
return {
categoryBadge: intent.badge,
ordersExtracted: orders,
matchedAccount: matchedAcct,
forcedDraft: intent.forceDraft,
forcedDraftReason: intent.forceDraftReason,
dtSummary: dtContext,
replyPreview: finalPreview
};
}
function getEmailAiLessonsForManager_() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const aiSheet = ensureEmailAiLearningTabExists_(ss, false);
const items = [];
if (aiSheet && aiSheet.getLastRow() >= 4) {
const vals = aiSheet.getRange(4, 1, aiSheet.getLastRow() - 3, 6).getValues();
for (let i = 0; i < vals.length; i++) {
const r = vals[i];
if (!String(r[2] || '').trim() && !String(r[3] || '').trim() && !String(r[4] || '').trim()) continue;
items.push({
sheetRow: 4 + i,
active: r[0] === true,
scope: String(r[1] || 'All Emails').trim() || 'All Emails',
situation: String(r[2] || '').trim(),
whatAiSaid: String(r[3] || '').trim(),
idealResponse: String(r[4] || '').trim(),
learnedRule: String(r[5] || '').trim()
});
}
}
return items;
}
function toggleEmailAiLessonActiveFromStudio(sheetRow, nextActive) {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const aiSheet = ensureEmailAiLearningTabExists_(ss, false);
const r = Number(sheetRow || 0);
if (r < 4 || r > aiSheet.getLastRow()) throw new Error('Invalid AI Learning row.');
aiSheet.getRange(r, 1).setValue(Boolean(nextActive));
const syncRes = syncEmailAiLearningToMasterBrain_(ss, { skipGeminiDistill: true });
return {
ok: true,
activeCount: syncRes.activeCount,
lessonsList: getEmailAiLessonsForManager_(),
jsSnippet: buildHardcodedEmailAiRulesSnippet_(syncRes.lessons)
};
}
function deleteEmailAiLessonFromStudio(sheetRow) {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const aiSheet = ensureEmailAiLearningTabExists_(ss, false);
const r = Number(sheetRow || 0);
if (r < 4 || r > aiSheet.getLastRow()) throw new Error('Invalid AI Learning row.');
aiSheet.getRange(r, 1, 1, 6).setValues([[false, 'All Emails', '', '', '', '']]);
aiSheet.getRange(r, 1).insertCheckboxes().setValue(false);
const syncRes = syncEmailAiLearningToMasterBrain_(ss, { skipGeminiDistill: true });
return {
ok: true,
activeCount: syncRes.activeCount,
lessonsList: getEmailAiLessonsForManager_(),
jsSnippet: buildHardcodedEmailAiRulesSnippet_(syncRes.lessons)
};
}
function openEmailAiLearningStudioModal() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
ss.toast('Syncing purple "AI Learning" tab & loading 4-Tab AI Studio...', '🧠 Loading AI Studio...', 4);
const syncRes = syncEmailAiLearningToMasterBrain_(ss, { skipGeminiDistill: false });
const selectedRow = inspectSelectedLogRowForAiStudio_(ss);
const initData = {
activeCount: syncRes.activeCount,
newlyDistilledCount: syncRes.newlyDistilledCount,
syncedAt: syncRes.syncedAt,
scopes: EMAIL_AI_LEARNING_SCOPES,
accountFilters: CONFIG.ACCOUNT_FILTER_OPTIONS,
selectedRow: selectedRow,
lessonsList: getEmailAiLessonsForManager_(),
jsSnippet: buildHardcodedEmailAiRulesSnippet_(syncRes.lessons)
};
const safeInitJson = JSON.stringify(initData).replace(/<\//g, '<\\/');
const html = `<!DOCTYPE html>
<html>
<head>
<base target="_top">
<style>
* { box-sizing: border-box; }
body {
font-family: 'Google Sans', Roboto, Arial, sans-serif;
margin: 0; padding: 14px 17px; background: #f1f5f9; color: #0f172a; font-size: 13px;
}
.hdr {
background: linear-gradient(135deg, #2e1065 0%, #6d28d9 100%);
color: #fff; border-radius: 13px; padding: 12px 16px; margin-bottom: 11px;
display: flex; justify-content: space-between; align-items: center; gap: 12px;
box-shadow: 0 4px 14px rgba(46, 16, 101, 0.2);
}
.hdr h2 { margin: 0 0 2px 0; font-size: 16.5px; font-weight: 800; }
.hdr p { margin: 0; font-size: 11.5px; color: #ede9fe; }
.pill {
background: rgba(255,255,255,0.18); border: 1px solid rgba(255,255,255,0.35);
padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 800; white-space: nowrap;
}
.tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 11px; }
.tab-btn {
padding: 8.5px 8px; border-radius: 9px; border: 1.5px solid #cbd5e1;
background: #ffffff; color: #334155; font-size: 11.5px; font-weight: 800; cursor: pointer;
}
.tab-btn.active { background: #6d28d9; color: #ffffff; border-color: #6d28d9; }
.panel {
background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 13px 15px;
box-shadow: 0 1px 3px rgba(15,23,42,0.04);
}
.row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; margin-bottom: 9px; }
label {
display: block; font-size: 10.5px; font-weight: 800; color: #475569;
text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 4px;
}
select, input[type="text"], textarea {
width: 100%; padding: 7.5px 10px; font-size: 12.5px; font-family: inherit;
border: 1.5px solid #cbd5e1; border-radius: 8px; color: #0f172a; background: #fff;
}
textarea { resize: vertical; min-height: 90px; line-height: 1.42; }
.bad-box { background: #fff5f5; border-color: #fca5a5; }
.good-box { background: #f0fdf4; border-color: #86efac; }
.grab-bar {
display: none; justify-content: space-between; align-items: center; gap: 8px;
background: #f3e8ff; border: 1px solid #d8b4fe; border-radius: 9px;
padding: 7px 11px; margin-bottom: 10px; font-size: 12px; color: #4c1d95; font-weight: 700;
}
.preset-bar { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px; }
.preset-chip {
padding: 4px 9px; border-radius: 999px; border: 1px solid #d8b4fe; background: #faf5ff;
color: #5b21b6; font-size: 11px; font-weight: 800; cursor: pointer;
}
.preset-chip:hover { background: #ede9fe; }
.btn-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 10px; }
button.action {
padding: 8.5px 15px; border-radius: 9px; border: 1px solid #cbd5e1;
background: #ffffff; color: #0f172a; font-size: 12.5px; font-weight: 800; cursor: pointer;
}
button.primary { background: #6d28d9; color: #fff; border-color: #6d28d9; }
button.green { background: #15803d; color: #fff; border-color: #15803d; }
button.mini-purple {
padding: 5px 10px; border-radius: 7px; border: none; background: #6d28d9;
color: #fff; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap;
}
button:disabled { opacity: 0.6; cursor: not-allowed; }
.sim-out {
margin-top: 10px; background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 11px;
display: none;
}
.lesson-card {
border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; background: #fff;
}
.lesson-card.inactive { opacity: 0.62; background: #f8fafc; }
.lesson-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 5px; }
.scope-tag { background: #ede9fe; color: #5b21b6; padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; }
#statusBar {
margin-top: 9px; padding: 8px 11px; border-radius: 8px; font-size: 12px;
font-weight: 700; color: #166534; background: #dcfce7; display: none;
}
#statusBar.err { color: #991b1b; background: #fee2e2; }
#statusBar.info { color: #4c1d95; background: #f3e8ff; }
</style>
</head>
<body>
<div class="hdr">
<div>
<h2>🧠 Email AI Learning Studio &amp; Lesson Manager (v10)</h2>
<p>Trained <b id="newlyCnt"></b> new/edited lesson(s) at <span id="syncStamp"></span> • Synced to Purple Tab &amp; Google Drive</p>
</div>
<span class="pill" id="activeBadge"></span>
</div>
<div class="tabs">
<button type="button" class="tab-btn active" id="tabBtnTeach" onclick="switchTab('teach')">✏️ 1. Teach AI</button>
<button type="button" class="tab-btn" id="tabBtnTest" onclick="switchTab('test')">🧪 2. Test Email Live</button>
<button type="button" class="tab-btn" id="tabBtnManage" onclick="switchTab('manage')">📚 3. Manage Lessons</button>
<button type="button" class="tab-btn" id="tabBtnCode" onclick="switchTab('code')">⚙️ 4. Export Code</button>
</div>
<div class="panel" id="panelTeach">
<div class="grab-bar" id="grabBar">
<span id="grabText"></span>
<button type="button" class="mini-purple" onclick="loadSelectedLogRow()">📥 Load Selected Reply_Log Row</button>
</div>
<div class="row-2">
<div>
<label>Applies To Email Category / Carrier</label>
<select id="teachScope"></select>
</div>
<div>
<label>Incoming Email / Situation (Optional)</label>
<input type="text" id="teachSit" placeholder="e.g. Vickie NuStep quote, Dawn missing 1pc dock check..." />
</div>
</div>
<div class="row-2">
<div>
<label style="color:#b91c1c;">❌ What AI Wrote (Optional — Avoid This)</label>
<textarea class="bad-box" id="teachBad" placeholder="Paste what AI drafted that you want changed..."></textarea>
</div>
<div>
<label style="color:#047857;">✅ How AI Should Respond (Type Ideal Email Reply)</label>
<textarea class="good-box" id="teachGood" placeholder="Type the exact phrasing/style you want AI to follow..."></textarea>
</div>
</div>
<div class="btn-row">
<button type="button" class="action" onclick="jumpToPurpleTab()">📑 Open Purple "AI Learning" Tab</button>
<button type="button" class="action green" id="saveLessonBtn" onclick="saveLessonNow()">💾 Save &amp; Train Email AI Now</button>
</div>
</div>
<div class="panel" id="panelTest" style="display:none;">
<label>⚡ 1-Click Real Carrier Scenario Presets</label>
<div class="preset-bar">
<button type="button" class="preset-chip" onclick="loadPreset('nustep')">💲 NuStep Quote</button>
<button type="button" class="preset-chip" onclick="loadPreset('beyond')">✈️ AIT Beyond Quote</button>
<button type="button" class="preset-chip" onclick="loadPreset('sweep')">📋 5-Order Sweep</button>
<button type="button" class="preset-chip" onclick="loadPreset('dock')">📦 Missing Piece Dock Check</button>
<button type="button" class="preset-chip" onclick="loadPreset('routing')">🔄 AIT Return Routing</button>
<button type="button" class="preset-chip" onclick="loadPreset('pod')">📎 Single POD Request</button>
<button type="button" class="preset-chip" onclick="loadPreset('laura')">💲 Laura Charge Calc</button>
</div>
<div class="row-2">
<div>
<label>Sample Sender Email</label>
<input type="text" id="simSender" value="anita.barrios@maersk.com" />
</div>
<div>
<label>Account Scope</label>
<select id="simAcct"></select>
</div>
</div>
<div style="margin-bottom:8px;">
<label>Sample Email Subject</label>
<input type="text" id="simSubj" placeholder="e.g. NuStep Deluxe Delivery - Pro Number 402691413" />
</div>
<div>
<label>Sample Incoming Email Body (Queries All 11 Live DispatchTrack Accounts!)</label>
<textarea id="simBody" style="min-height:78px;" placeholder="Click a preset chip above or paste any real carrier email here..."></textarea>
</div>
<div class="btn-row">
<span style="font-size:11px;color:#64748b;font-weight:600;">100% safe sandbox — zero emails are sent or drafted.</span>
<button type="button" class="action primary" id="simBtn" onclick="runLiveSim()">🧪 Simulate AI Email Reply</button>
</div>
<div class="sim-out" id="simOutput"></div>
</div>
<div class="panel" id="panelManage" style="display:none;">
<div class="row-2" style="margin-bottom:10px;">
<div>
<input type="text" id="mgrSearch" placeholder="🔍 Search lessons by keyword, carrier, or rule..." oninput="renderLessonsManager()" />
</div>
<div>
<select id="mgrScopeFilter" onchange="renderLessonsManager()"></select>
</div>
</div>
<div id="lessonsListBox" style="max-height:355px;overflow-y:auto;padding-right:3px;"></div>
</div>
<div class="panel" id="panelCode" style="display:none;">
<label>Optional Hardcoded Rules Export (Already Backed Up to Purple Tab &amp; Google Drive JSON!)</label>
<textarea id="codeBox" style="font-family:Consolas,monospace;font-size:11.5px;min-height:220px;background:#f8fafc;" readonly></textarea>
</div>
const subject = latestMsg.getSubject() || '(No Subject)';
const combinedTailPlain = unreadTailMsgs
.map(m => String(m.getPlainBody() || '').slice(0, 4500))
.join('\n\n--- [Additional Unread Message in Thread] ---\n\n')
.slice(0, 7500);
const toCcStr = `${latestMsg.getTo() || ''} ${latestMsg.getCc() || ''}`;
// Layer A: Zero-Reply Carrier Evaluation (Morning BOLs kept unread; Closing Acks / Portal Tenders marked read)
const zeroReplyCheck = evaluateZeroReplyCarrierEmail_(thread, latestMsg, sender, subject, combinedTailPlain, rule.senderPattern);
if (zeroReplyCheck.skip) {
processedMsgIds.add(msgId);
unreadTailMsgs.forEach(m => processedMsgIds.add(m.getId()));
stats.skippedBots++;
if (zeroReplyCheck.markRead && autoReadEnabled && !isProtectedFromAutoRead_(thread, sender)) {
thread.markRead();
stats.autoRead++;
if (zeroReplyCheck.logCode) {
logAction_(
logSheet, zeroReplyCheck.logCode, zeroReplyCheck.badge || '🧹 Auto-Read',
sender, subject, '—', '—', zeroReplyCheck.reason || 'Marked read automatically',
0, msgId, '', zeroReplyCheck.reason || '', threadId
);
}
}
continue;
}
if (existingDraftByThreadId[threadId]) {
processedMsgIds.add(msgId);
continue;
}
const tailLatestTurns = unreadTailMsgs.map(m => extractLatestEmailTurnOnly_(m.getPlainBody() || '')).join('\n');
let orderNumbers = extractOrderNumbers_(`${subject}\n${tailLatestTurns}`);
if (orderNumbers.length === 0) {
orderNumbers = extractOrderNumbers_(`${subject}\n${combinedTailPlain}`);
}
if (orderNumbers.length === 0 && messages.length > unreadTailMsgs.length) {
for (let i = messages.length - unreadTailMsgs.length - 1; i >= 0; i--) {
const prevBody = String(messages[i].getPlainBody() || '').slice(0, 4500);
orderNumbers = extractOrderNumbers_(`${messages[i].getSubject()}\n${prevBody}`);
if (orderNumbers.length > 0) break;
}
}
let recoveredOrderHintsNote = '';
if (orderNumbers.length === 0) {
const recovered = recoverMissingOrdersByPhoneOrCustomerInEmail_(subject, combinedTailPlain, threadId);
if (recovered.orders.length > 0) {
orderNumbers = recovered.orders;
recoveredOrderHintsNote = recovered.note;
}
}
if (orderNumbers.length > CONFIG.MAX_ORDERS_PER_EMAIL) {
orderNumbers = orderNumbers.slice(0, CONFIG.MAX_ORDERS_PER_EMAIL);
}
const podRequested = isPodRequested_(`${subject}\n${tailLatestTurns}`) ||
(orderNumbers.length <= 2 && isPodRequested_(`${subject}\n${combinedTailPlain.slice(0, 2000)}`));
const intent = classifyIncomingEmailIntent_(sender, toCcStr, subject, combinedTailPlain, orderNumbers, podRequested, rule.accountScope);
if (/(?:@flstransport\.com|@firstchoicetransportation\.net|@forwardair\.com|claims-finalmile@hubgroup\.com)/i.test(senderLow) && !intent.forceDraft) {
intent.forceDraft = true;
intent.forceDraftReason = 'Dock appointment / Forward Air tracing / Claims sender — forced DRAFT for Mark\'s review.';
}
if (/\*escalated\*|\bcancel\//i.test(subject) && !intent.forceDraft) {
intent.forceDraft = true;
intent.forceDraftReason = 'Escalated or Cancel subject flag — forced DRAFT.';
}
const isLauraChargeCalc = intent.code === 'LAURA_CHARGE_CALC';
const isMissingSigFollowup = intent.code === 'MISSING_POD_SIGNATURE_FOLLOWUP';
const isStatusOrSweepIntent = ['STATUS_OR_POD', 'BULK_SWEEP_LIST', 'PICKUP_RETURN_ROUTING'].includes(intent.code);
const lauraSpec = isLauraChargeCalc ? (intent.lauraParsed || null) : null;
const ordersForPodAttachment = (isLauraChargeCalc && lauraSpec)
? (lauraSpec.podOrders || [])
: orderNumbers;
let dtContext = 'No DispatchTrack lookup requested or no order number found in email.';
let dtMatchSummary = 'None';
let matchedAccountsLabel = isLauraChargeCalc ? 'Maersk' : '—';
let podAttachments = [];
let podNote = '';
let dtMatchesByPro = {};
let unsignedHeldOrderNotes = [];
if (rule.useDT && orderNumbers.length > 0) {
if (dtCandidates.length === 0) {
dtContext = 'No DispatchTrack API keys configured.';
dtMatchSummary = 'No API Key';
} else {
const lookupResult = lookupOrdersByServiceOrderId_(orderNumbers, dtCandidates, isLauraChargeCalc ? 'Pilot / Maersk' : rule.accountScope, sender);
const matches = lookupResult.matches;
matches.forEach(m => {
if (m.orderNo) dtMatchesByPro[String(m.orderNo).toUpperCase()] = m;
if (m.queriedOrderNo) dtMatchesByPro[String(m.queriedOrderNo).toUpperCase()] = m;
});
// Auto-attach PODs whenever explicitly requested, OR on OS&D/Missing-Sig follow-ups, OR for ANY order already Finished/Delivered on a status/sweep list!
const hasAnyDeliveredMatch = isStatusOrSweepIntent && matches.some(m => isOrderDeliveredInDispatchTrack_(m));
const shouldAttachPhotos = isLauraChargeCalc
? (ordersForPodAttachment.length > 0)
: (podRequested || isMissingSigFollowup || intent.code === 'OSD_DOCK_OR_DAMAGE' || hasAnyDeliveredMatch);
if (matches.length > 0) {
matchedAccountsLabel = [...new Set(matches.map(m => formatPartnerFacingAccount_(m.matchedAccount)))].join(', ');
let attachedPodOrdersList = [];
let missingPodOrdersList = [];
let unsignedHeldSet = new Set();
if (shouldAttachPhotos) {
const podTargetSet = new Set(ordersForPodAttachment.map(o => String(o).toUpperCase()));
let matchesForPods = isLauraChargeCalc
? matches.filter(m => podTargetSet.has(String(m.queriedOrderNo || m.orderNo).toUpperCase()))
: matches;
// On general status/sweep lists where POD wasn't explicitly asked in text, only pull PODs for Finished/Delivered orders!
if (!isLauraChargeCalc && !podRequested && !isMissingSigFollowup && intent.code !== 'OSD_DOCK_OR_DAMAGE') {
matchesForPods = matchesForPods.filter(m => isOrderDeliveredInDispatchTrack_(m));
}
if (matchesForPods.length > 0) {
// On `MISSING_POD_SIGNATURE_FOLLOWUP`: only attach if a signed Pilot hardcopy exists in Mark's Lower/North hardcopy Drive folders (do NOT re-attach the unsigned DT photo they just complained about!)
const podResult = downloadPodAttachmentsFromMatches_(matchesForPods, {
verifySignature: CONFIG.VERIFY_POD_SIGNATURE_WITH_AI !== false,
hardcopyOnlyForPilot: isMissingSigFollowup,
skipDtIfMissingSigFollowup: isMissingSigFollowup
});
podAttachments = podResult.blobs;
podNote = podResult.note;
attachedPodOrdersList = podResult.attachedOrderNos || [];
(podResult.unsignedHeldOrders || []).forEach(uo => {
unsignedHeldSet.add(String(uo).toUpperCase());
unsignedHeldOrderNotes.push(uo);
});
}
const attachedUpperSet = new Set(attachedPodOrdersList.map(o => String(o).toUpperCase()));
// CRITICAL CARRIER RULE: Only check Pilot Hardcopy Drive folders for Pilot / Maersk orders!
// Non-Pilot carriers (Hub Group, Dickerson, Estes, EFW, AIT, JB Hunt, Werner) strictly come ONLY from DispatchTrack!
const stillMissingPilotPros = matchesForPods
.filter(m => !attachedUpperSet.has(String(m.queriedOrderNo || m.orderNo).toUpperCase()) && isPilotMaerskAccount_(m.matchedAccount))
.map(m => ({ orderNo: String(m.queriedOrderNo || m.orderNo), zip: m.zip || '' }));
if (stillMissingPilotPros.length > 0 && podAttachments.length < (CONFIG.MAX_POD_ATTACHMENTS || 12)) {
for (const mpObj of stillMissingPilotPros) {
if (podAttachments.length >= (CONFIG.MAX_POD_ATTACHMENTS || 12)) break;
const hcBlobs = findSignedPilotHardcopyPodInDrive_(mpObj.orderNo, mpObj.zip);
if (hcBlobs.length > 0) {
podAttachments.push(hcBlobs[0]);
attachedPodOrdersList.push(mpObj.orderNo);
attachedUpperSet.add(mpObj.orderNo.toUpperCase());
unsignedHeldSet.delete(mpObj.orderNo.toUpperCase());
podNote = [podNote, `Attached signed Pilot hardcopy PDF for ${mpObj.orderNo}.`].filter(Boolean).join(' ');
}
}
}
const targetCandidateNos = matchesForPods.map(m => String(m.queriedOrderNo || m.orderNo));
missingPodOrdersList = targetCandidateNos.filter(o => !attachedUpperSet.has(String(o).toUpperCase()));
}
const matchedSet = new Set(matches.map(m => String(m.queriedOrderNo || m.orderNo).toUpperCase()));
const unmatchedOrders = orderNumbers.filter(o => !matchedSet.has(String(o).toUpperCase()));
const attachedOrderLookupSet = new Set(attachedPodOrdersList.map(o => String(o).toUpperCase()));
dtContext = matches.map(m => {
const cleanAcct = formatPartnerFacingAccount_(m.matchedAccount);
const qKey = String(m.queriedOrderNo || m.orderNo).toUpperCase();
let podAttachedFlag = '';
if (shouldAttachPhotos) {
if (attachedOrderLookupSet.has(qKey)) {
podAttachedFlag = ' | POD FILE ATTACHED TO THIS REPLY: YES';
} else if (unsignedHeldSet.has(qKey)) {
podAttachedFlag = ' | POD FILE ATTACHED TO THIS REPLY: NO (UNSIGNED DT POD HELD — driver took DT photo prior to customer signature; signed hardcopy not in Drive folder yet)';
} else {
podAttachedFlag = ' | POD FILE ATTACHED TO THIS REPLY: NO';
}
}
const winDisplay = m.window ? ` | Scheduled Time Window: ${m.window}` : ' | Scheduled Time Window: (None listed — omit time window in reply; NEVER write "N/A")';
const notesDisplay = m.notes ? ` | Driver/Dispatch Notes: ${m.notes}` : '';
const svcDisplay = m.serviceType ? ` | Service Type: ${m.serviceType}` : '';
return `FOUND — Order #${m.orderNo} | Carrier: ${cleanAcct} | Date: ${m.date || 'Not scheduled yet'}${winDisplay} | Status: ${m.status}${m.finishedAt ? ' (Completed at ' + m.finishedAt + ')' : ''} | Customer: ${m.customer || 'N/A'}${m.cityState ? ' (' + m.cityState + ')' : ''}${svcDisplay}${m.description ? ' | Items: ' + m.description : ''}${notesDisplay} | Unique Photos/PODs in DT: ${m.podUrls.length}${podAttachedFlag}`;
}).join('\n');
if (unmatchedOrders.length > 0) {
dtContext += `\nNOT FOUND IN DISPATCHTRACK LIVE XML: ${unmatchedOrders.join(', ')}`;
}
if (shouldAttachPhotos || podRequested) {
if (podAttachments.length > 0) {
dtContext += `\nPOD ATTACHMENTS STATUS: ${podAttachments.length} verified POD/photo file(s) ARE ATTACHED covering Order(s): ${attachedPodOrdersList.join(', ')}.` +
(missingPodOrdersList.length > 0 ? ` (NO POD file was attached for: ${missingPodOrdersList.join(', ')} — do NOT claim POD attached on those!)` : ' Confirm clearly that the PODs are attached.');
} else if (unsignedHeldSet.size > 0) {
dtContext += `\nPOD ATTACHMENTS STATUS: DispatchTrack had an unsigned POD photo (taken before customer signature) for ${Array.from(unsignedHeldSet).join(', ')}, so it was held back while we pull the signed hardcopy POD.`;
} else {
dtContext += '\nPOD ATTACHMENTS STATUS: No signed POD image or PDF is available to attach on file yet.';
}
}
dtMatchSummary = matches.slice(0, 6).map(m => `${m.orderNo}: ${m.date || 'No Date'} (${m.status})`).join('; ') +
(matches.length > 6 ? ` (+${matches.length - 6} more)` : '') +
(unmatchedOrders.length > 0 ? ` | Not in DT: ${unmatchedOrders.length}` : '');
} else {
// 0 live DispatchTrack XML matches -> ONLY check Pilot Hardcopy Drive folders if sender/scope/order format is Pilot / Maersk!
const canUsePilotHardcopyFallback = isPilotMaerskSenderOrScope_(sender, rule.accountScope, ordersForPodAttachment);
if (shouldAttachPhotos && canUsePilotHardcopyFallback) {
const hcFallbackBlobs = [];
for (const pOrd of ordersForPodAttachment) {
if (hcFallbackBlobs.length >= (CONFIG.MAX_POD_ATTACHMENTS || 12)) break;
const foundHc = findSignedPilotHardcopyPodInDrive_(pOrd, '');
if (foundHc.length > 0) hcFallbackBlobs.push(foundHc[0]);
}
if (hcFallbackBlobs.length > 0) {
podAttachments = hcFallbackBlobs;
matchedAccountsLabel = 'Maersk (Hardcopy Archive)';
podNote = `Attached ${hcFallbackBlobs.length} signed Pilot hardcopy POD PDF(s) from Drive.`;
dtContext = `Order(s) ${orderNumbers.join(', ')} were not returned by DispatchTrack live XML, ` +
`but ${hcFallbackBlobs.length} signed hardcopy POD PDF(s) were found in our Pilot Hardcopy Google Drive folder and ARE ATTACHED to this reply.`;
dtMatchSummary = `Signed Hardcopy POD attached (${hcFallbackBlobs.length})`;
}
}
if (podAttachments.length === 0) {
const errHint = lookupResult.allAuthFailed
? ' (DispatchTrack returned HTTP 401 — verify API Key & Account pairing)'
: '';
dtContext = `Checked all 11 DispatchTrack accounts by service_order_id for ${orderNumbers.join(', ')} — 0 matching orders returned${errHint}.`;
dtMatchSummary = lookupResult.allAuthFailed ? 'DT Auth Error (401)' : 'Not in DispatchTrack';
if (lookupResult.diagnostics.length > 0) {
podNote = lookupResult.diagnostics.slice(0, 3).join('; ');
}
}
}
// If carrier emailed reporting a missing customer signature on a POD (`MISSING_POD_SIGNATURE_FOLLOWUP`)
// and we didn't already attach a scanned signed hardcopy right above, alert Mark immediately at 616-292-2837 via RingCentral!
if (isMissingSigFollowup && podAttachments.length === 0) {
try {
const alertRes = sendMarkHardcopyPodRequestAlertSms_({
orderNumbers: orderNumbers,
dtMatchesByPro: dtMatchesByPro,
sender: sender,
subject: subject,
bodyText: combinedTailPlain
});
if (alertRes && alertRes.auditNote) {
podNote = [alertRes.auditNote, podNote].filter(Boolean).join(' | ');
}
} catch (markSmsErr) {
Logger.log('sendMarkHardcopyPodRequestAlertSms_ error: ' + markSmsErr);
}
}
// STEP 2b (v13/v15): Check DispatchTrack FIRST — for any order NOT yet scheduled in DispatchTrack,
// cross-reference RingCentral SMS, and if 0 texts exist yet (on status/pickup/sweep inquiries),
// detect exact Delivery vs Pickup service tier from DispatchTrack and send 1 proactive heads-up SMS!
const isCancelOrReconsignEmail = /\b(?:do\s+not\s+deliver|is\s+cancel(?:l)?ed|cancel\s+and\s+return|reconsign)\b/i.test(`${subject}\n${tailLatestTurns}`);
const eligibleForProactiveHeadsUp = (rule.useRC !== false) &&
(CONFIG.USE_RINGCENTRAL_SMS_FALLBACK !== false) &&
isProactiveHeadsUpSmsEnabled_() &&
['STATUS_OR_POD', 'BULK_SWEEP_LIST', 'PICKUP_RETURN_ROUTING'].includes(intent.code) &&
!isCancelOrReconsignEmail;
// Always evaluate unscheduled orders immediately on every 15-min run throughout the day so needed PODs
// (or Missing-POD Customer Info Google Docs) are pulled & staged into the Print Queue folders right away!
if (!isLauraChargeCalc) {
try {
const rcEnrich = enrichUnscheduledOrdersWithRingCentralSms_(
orderNumbers,
matches,
`${subject}\n${combinedTailPlain}`,
{
allowProactiveSms: eligibleForProactiveHeadsUp,
skipRingCentralLookup: (rule.useRC === false || CONFIG.USE_RINGCENTRAL_SMS_FALLBACK === false),
alwaysStageUnscheduledPod: !isCancelOrReconsignEmail && (CONFIG.STAGE_POD_TO_PRINT_AFTER_SMS !== false),
accountScope: rule.accountScope,
sender: sender,
subject: subject,
threadId: threadId,
threadMessages: messages
}
);
if (rcEnrich.contextBlock) {
dtContext += `\n\n${rcEnrich.contextBlock}`;
}
if (rcEnrich.shortSummaryTag) {
dtMatchSummary = dtMatchSummary === 'Not in DispatchTrack'
? rcEnrich.shortSummaryTag
: `${dtMatchSummary} | ${rcEnrich.shortSummaryTag}`;
}
if (rcEnrich.auditNote) {
podNote = [rcEnrich.auditNote, podNote].filter(Boolean).join(' | ');
}
} catch (rcStepErr) {
Logger.log('RingCentral SMS cross-reference note: ' + rcStepErr);
}
}
}
} else if (isMissingSigFollowup) {
try {
const alertResNoOrd = sendMarkHardcopyPodRequestAlertSms_({
orderNumbers: [],
dtMatchesByPro: {},
sender: sender,
subject: subject,
bodyText: combinedTailPlain
});
if (alertResNoOrd && alertResNoOrd.auditNote) {
podNote = [alertResNoOrd.auditNote, podNote].filter(Boolean).join(' | ');
}
} catch (e) {}
} else if (rule.useDT && rule.useRC !== false && !isLauraChargeCalc && CONFIG.USE_RINGCENTRAL_SMS_FALLBACK !== false) {
try {
const eligibleDirectSms = isProactiveHeadsUpSmsEnabled_() &&
['STATUS_OR_POD', 'BULK_SWEEP_LIST', 'PICKUP_RETURN_ROUTING'].includes(intent.code) &&
!/\b(?:do\s+not\s+deliver|is\s+cancel(?:l)?ed|reconsign)\b/i.test(`${subject}\n${tailLatestTurns}`);
const rcDirect = enrichDirectEmailPhonesWithRingCentralSms_(`${subject}\n${combinedTailPlain}`, {
allowProactiveSms: eligibleDirectSms,
accountScope: rule.accountScope,
sender: sender,
subject: subject,
threadId: threadId,
threadMessages: messages
});
if (rcDirect.contextBlock) {
dtContext = `No order number was listed in the email, so we cross-referenced the customer's phone number directly in RingCentral SMS:\n\n${rcDirect.contextBlock}`;
dtMatchSummary = rcDirect.shortSummaryTag || 'RC SMS Phone Match';
if (rcDirect.auditNote) podNote = [rcDirect.auditNote, podNote].filter(Boolean).join(' | ');
}
} catch (rcDirectErr) {}
}
if (recoveredOrderHintsNote) {
podNote = [recoveredOrderHintsNote, podNote].filter(Boolean).join(' | ');
}
let chargeAuditTrail = '';
if (isLauraChargeCalc) {
const calcOutcome = runLauraPreInvoiceChargeWorkflow_(lauraSpec, dtMatchesByPro, {
excludeThreadId: threadId,
sender: sender,
subject: subject,
bodyText: combinedTailPlain
});
dtContext = calcOutcome.promptContextBlock + (dtContext ? ('\n\n--- DISPATCHTRACK DELIVERY CONTEXT (ADDRESS / STATUS ONLY — NEVER WEIGHT) ---\n' + dtContext) : '');
if (calcOutcome.shortStatusSummary) {
dtMatchSummary = calcOutcome.shortStatusSummary;
}
chargeAuditTrail = calcOutcome.auditLogNotes || '';
}
const isSendCompleteAi = Boolean(rule.sendCompleteAI);
const effectiveMode = isSendCompleteAi
? 'AUTO-SEND'
: ((rule.mode === 'AUTO-SEND' && !intent.forceDraft) ? 'AUTO-SEND' : 'DRAFT');
// When Col J (`Send a Complete AI Response`) is checked, feed Gemini full thread context (up to last 4 messages)
// so AI reads & analyzes the entire conversation before sending a complete, placeholder-free reply!
let emailAnalysisBody = combinedTailPlain;
if (isSendCompleteAi && messages.length > unreadTailMsgs.length) {
const startHistIdx = Math.max(0, messages.length - 4);
emailAnalysisBody = messages.slice(startHistIdx).map((m, idx) => {
const mFrom = String(m.getFrom() || '');
const mDate = m.getDate() ? Utilities.formatDate(m.getDate(), CONFIG.TIMEZONE, 'MM-dd-yyyy h:mm a') : '';
const mTxt = extractLatestEmailTurnOnly_(m.getPlainBody() || '') || String(m.getPlainBody() || '').slice(0, 2500);
return `[Thread Message ${startHistIdx + idx + 1}/${messages.length} — From: ${mFrom} (${mDate})]:\n${mTxt.slice(0, 3000)}`;
}).join('\n\n---\n\n').slice(0, 10000);
}
let combinedNotes = [
isSendCompleteAi ? '🤖 Col J "Send a Complete AI Response" ON (Full analysis + live auto-send)' : '',
chargeAuditTrail,
(!isSendCompleteAi && !isLauraChargeCalc && intent.forceDraft && rule.mode === 'AUTO-SEND') ? intent.forceDraftReason : '',
podNote
].filter(Boolean).join(' | ');
// Route Maersk CoPilot (`copilot_noreply@maersk.com`) replies to `dtw_PLT@maersk.com` (+ Anita if signed by Anita)
const isCoPilotDispatch = senderLow.includes('copilot_noreply@maersk.com');
let coPilotTo = '';
if (isCoPilotDispatch) {
const toRecipients = ['dtw_PLT@maersk.com'];
if (/\banita\b/i.test(`${combinedTailPlain} ${toCcStr}`)) {
toRecipients.push('anita.barrios@maersk.com');
}
coPilotTo = toRecipients.join(', ');
combinedNotes = [`Routed CoPilot reply -> ${coPilotTo}`, combinedNotes].filter(Boolean).join(' | ');
}
try {
const replyText = callGeminiForReply_(
geminiKey,
sender,
subject,
emailAnalysisBody,
rule.instructions,
dtContext,
intent,
matchedAccountsLabel !== '—' ? matchedAccountsLabel : rule.accountScope,
{ sendCompleteAI: isSendCompleteAi }
);
const fullReply = sanitizePartnerEmailReply_(replyText, isSendCompleteAi) + CONFIG.SIGNATURE;
const replyOptions = buildSafeReplyOptions_(
latestMsg,
messages,
myEmail,
podAttachments,
isCoPilotDispatch ? ['dtw_plt@maersk.com', 'anita.barrios@maersk.com', 'copilot_noreply@maersk.com'] : []
);
const cleanReSubj = /^re:/i.test(subject) ? subject : `Re: ${subject}`;
if (effectiveMode === 'AUTO-SEND') {
if (isCoPilotDispatch && coPilotTo) {
GmailApp.sendEmail(coPilotTo, cleanReSubj, fullReply, replyOptions);
} else {
latestMsg.reply(fullReply, replyOptions);
}
thread.markRead();
if (labelsEnabled) {
const lbl = getOrCreateGmailLabelCached_(labelCache, CONFIG.TRIAGE_LABELS.REPLIED);
if (lbl) thread.addLabel(lbl);
}
const sentActionBadge = isSendCompleteAi ? 'AUTO-SENT (COMPLETE AI)' : 'AUTO-SENT';
logAction_(
logSheet, sentActionBadge, intent.badge, sender, subject,
orderNumbers.join(', '), matchedAccountsLabel, dtMatchSummary,
podAttachments.length, msgId, fullReply.slice(0, 600), combinedNotes, threadId
);
stats.autoSent++;
} else {
const isGuardrail = Boolean(intent.forceDraft);
const actionLabel = isLauraChargeCalc
? 'DRAFT (CHARGE CALC)'
: ((isGuardrail && rule.mode === 'AUTO-SEND') ? 'DRAFT (GUARDRAIL)' : 'DRAFT CREATED');
if (isCoPilotDispatch && coPilotTo) {
GmailApp.createDraft(coPilotTo, cleanReSubj, fullReply, replyOptions);
} else {
latestMsg.createDraftReply(fullReply, replyOptions);
}
thread.markRead();
if (labelsEnabled) {
const targetLblName = isGuardrail ? CONFIG.TRIAGE_LABELS.REVIEW : CONFIG.TRIAGE_LABELS.DRAFTED;
const lbl = getOrCreateGmailLabelCached_(labelCache, targetLblName);
if (lbl) thread.addLabel(lbl);
}
logAction_(
logSheet, actionLabel, intent.badge, sender, subject,
orderNumbers.join(', '), matchedAccountsLabel, dtMatchSummary,
podAttachments.length, msgId, fullReply.slice(0, 600), combinedNotes, threadId
);
stats.drafts++;
}
stats.processed++;
stats.podsAttached += podAttachments.length;
processedMsgIds.add(msgId);
unreadTailMsgs.forEach(m => processedMsgIds.add(m.getId()));
} catch (err) {
stats.errors++;
logAction_(
logSheet, 'ERROR', intent.badge, sender, subject,
orderNumbers.join(', '), matchedAccountsLabel, dtMatchSummary,
0, msgId, '', String(err), threadId
);
}
}
}
stats.bridgeEmailsReplied = 0;
stats.bridgePodsStaged = 0;
if (!stats.timedOutEarly && (Date.now() - runStartMs < 255000)) {
try {
const bridgeStats = processManifestGmailBridgeQueue_(logSheet, geminiKey, dtCandidates, myEmail);
stats.bridgeEmailsReplied = bridgeStats.emailsReplied || 0;
stats.bridgePodsStaged = bridgeStats.podsStaged || 0;
stats.autoSent += stats.bridgeEmailsReplied;
stats.processed += stats.bridgeEmailsReplied + stats.bridgePodsStaged;
} catch (brErr) {
Logger.log('processManifestGmailBridgeQueue_ note: ' + brErr);
}
}
if (!stats.timedOutEarly && (Date.now() - runStartMs < 245000)) {
stats.autoRead += sweepNonActionableUnreadInbox_();
}
PropertiesService.getDocumentProperties().setProperty(
'LAST_EMAIL_CHECK_STAMP',
Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'MM/dd h:mm:ss a')
);
return stats;
} finally {
try { lock.releaseLock(); } catch (le) {}
}
}
// ============================================================================
// DISPATCHTRACK MULTI-ACCOUNT ORDER LOOKUP (WITH HYPHEN/BASE VARIANT FALLBACKS)
// ============================================================================
/**
* Generates candidate `service_order_id` query variants for hyphenated carrier IDs:
*  - `156-8533356` -> `['156-8533356', '1568533356']`
*  - `404-9085182` -> `['404-9085182', '49085182', '9085182']`
*  - `DTSODR014744-1-2` -> `['DTSODR014744-1-2', 'DTSODR014744-1', 'DTSODR014744']`
*/
function buildOrderQueryVariants_(rawOrderNo) {
const s = String(rawOrderNo || '').trim();
if (!s) return [];
const variants = [s];
const addV = (v) => {
const c = String(v || '').trim();
if (c && c.length >= 6 && !variants.includes(c)) variants.push(c);
};
if (/^DTSODR\d+-\d+/i.test(s)) {
const parts = s.split('-');
if (parts.length >= 3) addV(`${parts[0]}-${parts[1]}`);
addV(parts[0]);
} else if (/^\d{3}-\d{7,8}$/.test(s)) {
addV(s.replace(/-/g, ''));
addV(s.split('-')[1]);
} else if (/^(?:404|409|411)\d{7}$/.test(s)) {
addV(s.slice(3));
addV(`${s.slice(0, 3)}-${s.slice(3)}`);
} else if (/^RR\d{7,9}$/i.test(s)) {
addV(s.slice(1));
addV(s.slice(2));
} else if (s.includes('-')) {
addV(s.replace(/-/g, ''));
}
return variants;
}
function lookupOrdersByServiceOrderId_(orderNumbers, candidates, optionalAccountScope, optionalSender) {
const matches = [];
const diagnostics = [];
let any200 = false;
let any401 = false;
let stickyWinningCred = null;
for (const num of orderNumbers) {
let matchedOrder = null;
let orderedCandidates = prioritizeCandidatesForRuleAndSender_(candidates, optionalAccountScope, optionalSender, num);
if (stickyWinningCred) {
orderedCandidates = [
stickyWinningCred,
...orderedCandidates.filter(c => !(c.account === stickyWinningCred.account && c.apiKey === stickyWinningCred.apiKey))
];
}
for (const cred of orderedCandidates) {
for (const qv of queryVariants) {
try {
const res = fetchDtOrderXml_(cred, qv);
const status = res.getResponseCode();
const raw = String(res.getContentText() || '').trim();
if (status === 401 || status === 403) {
any401 = true;
diagnostics.push(`${cred.account} (${cred.apiKey.slice(0, 4)}***): HTTP ${status}`);
break; // Key rejected for this account; move to next cred
}
if (status === 200 && raw.startsWith('<') && !raw.startsWith('<error')) {
any200 = true;
const tempIndex = {};
parseXmlOrdersIntoIndex_(raw, cred.account, tempIndex);
const allKeys = Object.keys(tempIndex);
if (allKeys.length === 0) continue;
const exactKey = allKeys.find(k => k.toUpperCase() === String(qv).toUpperCase() || k.toUpperCase() === String(num).toUpperCase());
if (exactKey) {
matchedOrder = tempIndex[exactKey];
} else {
const cleanTarget = String(qv).replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const hitKey = allKeys.find(k => k.replace(/[^A-Za-z0-9]/g, '').toUpperCase() === cleanTarget);
if (hitKey) {
matchedOrder = tempIndex[hitKey];
} else {
const digitsTarget = String(qv).replace(/\D/g, '');
const digitKey = digitsTarget.length >= 6
? allKeys.find(k => k.replace(/\D/g, '') === digitsTarget)
: '';
if (digitKey) {
matchedOrder = tempIndex[digitKey];
} else if (allKeys.length === 1) {
matchedOrder = tempIndex[allKeys[0]];
}
}
}
if (matchedOrder) {
matchedOrder.queriedOrderNo = num;
stickyWinningCred = cred;
break;
}
} else if (status !== 200) {
diagnostics.push(`${cred.account} (${cred.apiKey.slice(0, 4)}***): HTTP ${status}`);
}
} catch (e) {
diagnostics.push(`Fetch error (${qv} / ${cred.account}): ${e}`);
}
}
if (matchedOrder) break;
}
if (matchedOrder) {
matches.push(matchedOrder);
}
}
return {
matches,
allAuthFailed: !any200 && any401,
diagnostics
};
}
function isPodRequested_(text) {
const norm = String(text || '').replace(/[\u2018\u2019`]/g, "'");
return /\b(pod(?:'?s)?|p\.o\.d\.(?:'?s)?|hcpod(?:'?s)?|proof\s+of\s+delivery|signed\s+(?:copy|delivery|bol|receipt|paperwork|packing\s+slip)|delivery\s+(?:receipt|photo|photos|pic|pics|picture|pictures|image|images|paperwork)|missing\s+pods?|photo|photos|picture|pictures|pic|pics|image|images|signature)\b/i.test(norm);
}
function computeBytesSha256Hex_(bytes) {
const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes);
return digest.map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}
function canonicalizeAndScorePodUrl_(rawUrl, tagContext) {
const clean = String(rawUrl || '').trim().replace(/[);\]]+$/, '');
if (!clean) return null;
const baseNoQuery = clean.split('?')[0].split('#')[0];
if (/(?:favicon|spacer\.gif|logo|avatar|blank\.gif)/i.test(baseNoQuery)) return null;
let resRank = 3;
if (/\/(?:original|full|raw|master)\//i.test(baseNoQuery) || /[/_-]original\./i.test(baseNoQuery)) resRank = 4;
else if (/\/(?:large|big)\//i.test(baseNoQuery) || /[/_-]large\./i.test(baseNoQuery)) resRank = 2;
else if (/\/(?:medium|med|preview)\//i.test(baseNoQuery) || /[/_-](?:medium|preview)\./i.test(baseNoQuery)) resRank = 1;
else if (/\/(?:thumbs?|thumbnails?|small|sm|mini|icon)\//i.test(baseNoQuery) || /(?:^|\/)(?:thumb_|small_|tn_)/i.test(baseNoQuery) || /[/_-](?:thumb|thumbnail|small|sm)\./i.test(baseNoQuery)) resRank = 0;
let canonPath = baseNoQuery;
try { canonPath = decodeURIComponent(baseNoQuery); } catch (e) {}
canonPath = canonPath
.toLowerCase()
.replace(/^https?:\/\/[^/]+/, '')
.replace(/\/(?:original|full|raw|master|large|big|medium|med|preview|thumbs?|thumbnails?|small|sm|mini)\//g, '/')
.replace(/\/(?:thumb_|thumbnail_|small_|medium_|large_|original_)/g, '/')
.replace(/[_-](?:thumb|thumbnail|small|medium|large|original|preview)(?=\.[a-z0-9]{2,5}$)/g, '')
.replace(/\/+/g, '/');
const isPdf = /\.pdf$/i.test(baseNoQuery);
return {
url: clean,
canonKey: canonPath || baseNoQuery.toLowerCase(),
resRank: resRank,
isPdf: isPdf,
tagContext: String(tagContext || '')
};
}
function dedupePodUrlEntries_(entries) {
const byKey = new Map();
let seq = 0;
for (const item of (entries || [])) {
const parsed = canonicalizeAndScorePodUrl_(item.url, item.tagContext);
if (!parsed) continue;
const prev = byKey.get(parsed.canonKey);
if (!prev) {
byKey.set(parsed.canonKey, { ...parsed, seq: seq++ });
} else if (parsed.resRank > prev.resRank) {
byKey.set(parsed.canonKey, { ...parsed, seq: prev.seq });
}
}
return Array.from(byKey.values())
.sort((a, b) => (a.isPdf !== b.isPdf ? (a.isPdf ? -1 : 1) : a.seq - b.seq))
.map(x => x.url);
}
function ensureNonNullTypedBlob_(res, url, baseName) {
const bytes = res.getContent();
if (!bytes || bytes.length === 0) {
return { blob: null, contentHash: '', error: 'Empty file (0 bytes)' };
}
const headers = res.getAllHeaders ? (res.getAllHeaders() || {}) : {};
const headerCt = String(headers['Content-Type'] || headers['content-type'] || '')
.split(';')[0]
.trim()
.toLowerCase();
const u8 = (i) => (bytes.length > i ? (bytes[i] & 0xff) : -1);
let detectedMime = '';
if (u8(0) === 0x25 && u8(1) === 0x50 && u8(2) === 0x44 && u8(3) === 0x46) {
detectedMime = 'application/pdf';
} else if (u8(0) === 0x89 && u8(1) === 0x50 && u8(2) === 0x4e && u8(3) === 0x47) {
detectedMime = 'image/png';
} else if (u8(0) === 0xff && u8(1) === 0xd8 && u8(2) === 0xff) {
detectedMime = 'image/jpeg';
} else if (u8(0) === 0x47 && u8(1) === 0x49 && u8(2) === 0x46 && u8(3) === 0x38) {
detectedMime = 'image/gif';
} else if (
u8(0) === 0x52 && u8(1) === 0x49 && u8(2) === 0x46 && u8(3) === 0x46 &&
u8(8) === 0x57 && u8(9) === 0x45 && u8(10) === 0x42 && u8(11) === 0x50
) {
detectedMime = 'image/webp';
} else {
const headSample = Utilities.newBlob(bytes.slice(0, Math.min(bytes.length, 250)))
.getDataAsString()
.trim()
.toLowerCase();
if (
headerCt.includes('text/html') ||
headSample.startsWith('<!doctype html') ||
headSample.startsWith('<html') ||
(headSample.startsWith('<?xml') && headSample.includes('<error>'))
) {
return { blob: null, contentHash: '', error: 'URL returned an HTML/XML error page (link may have expired)' };
}
}
let finalMime = detectedMime;
if (!finalMime) {
if (headerCt && headerCt !== 'application/octet-stream' && headerCt !== 'binary/octet-stream' && headerCt.includes('/')) {
finalMime = headerCt;
} else if (/\.pdf(\?|#|$)/i.test(url)) finalMime = 'application/pdf';
else if (/\.png(\?|#|$)/i.test(url)) finalMime = 'image/png';
else if (/\.gif(\?|#|$)/i.test(url)) finalMime = 'image/gif';
else if (/\.webp(\?|#|$)/i.test(url)) finalMime = 'image/webp';
else finalMime = 'image/jpeg';
}
const extMap = {
application/pdf': 'pdf',
image/png': 'png',
image/gif': 'gif',
image/webp': 'webp',
image/jpeg': 'jpg',
image/jpg': 'jpg'
};
const ext = extMap[finalMime] || (finalMime.includes('pdf') ? 'pdf' : 'jpg');
const fileName = `${baseName}.${ext}`;
const safeBlob = Utilities.newBlob(bytes, finalMime, fileName);
safeBlob.setContentType(finalMime);
const contentHash = computeBytesSha256Hex_(bytes);
return { blob: safeBlob, contentHash: contentHash, error: '' };
}
/**
* Downloads & deduplicates POD attachments across `matches` using ROUND-ROBIN per-order fairness:
*  - Pass 1 attaches the #1 primary POD (signed PDF first, else top photo) for EVERY matched order
*    so Order #1's 5 camera photos can NEVER starve Order #2 or Order #3 of their POD!
*  - Pass 2+ attaches additional unique photos per order in round-robin turns up to `MAX_POD_ATTACHMENTS` (12)
*    and `MAX_POD_TOTAL_BYTES` (20 MB).
*  - Returns `attachedOrderNos` & `unattachedOrderNos` so Gemini states with 100% accuracy which exact orders have PODs attached!
*/
function isOrderDeliveredInDispatchTrack_(dtOrder) {
if (!dtOrder) return false;
const st = String(dtOrder.status || '').trim().toLowerCase();
return /\b(?:finish|finished|deliver|delivered|complete|completed|reconcil)\b/.test(st);
}
function isPilotMaerskAccount_(rawAccount) {
const s = String(rawAccount || '').trim().toLowerCase();
return s.includes('pilot') || s.includes('maersk');
}
function isPilotMaerskSenderOrScope_(senderRaw, scopeRaw, orderList) {
const combined = `${String(senderRaw || '')} ${String(scopeRaw || '')}`.toLowerCase();
if (/(?:@aitworldwide\.com|@hubgroup\.com|@nonstopdelivery\.com|@easo\.com|@estes|@efwnow\.com|@werner\.com|@jbhunt\.com|@dickerson)/i.test(combined)) {
return false;
}
if (/(?:maersk|pilotdelivers|gorocketshipping|itiworldwide|povison)/i.test(combined)) {
return true;
}
return (orderList || []).some(o => /^(?:3[389]\d{7}|40\d{7,8}|801\d{6}|104\d{6})$/.test(String(o || '').trim()));
}
/**
* Searches ONLY Mark's scanned Pilot/Maersk Signed Hardcopy Drive folders (+ any `Processed` subfolder inside them):
*  - Lower Michigan Pilot/Maersk Hardcopy Folder: `1hVt_SaYHRHi88VB5KdeSruLSZzAUe5gn`
*  - Northern Michigan Pilot/Maersk Hardcopy Folder: `1x_3BoT-DjA_AUIuz3Zq5s3O6Q0kLg12-`
* Auto-orders North vs Lower first based on the order's 5-digit Michigan ZIP (checking both so a misfiled hardcopy is still found!).
*/
// ============================================================================
// SINGLE-ORDER POD PAGE EXTRACTOR FOR MULTI-POD BATCH PDFs (`v20`)
// ============================================================================
// Scans multi-POD batch PDFs (such as `12-22-2026 #2.pdf`, `Woodland Mall POD's.pdf`,
// `Transfer BOL's`) for the unique Order / HAWB / PRO number on each page and slices out
// ONLY the 1–2 pages belonging to that single order — NEVER sending a whole batch file!
if (newRowsToInsert.length > 0 && firstInsertedSheetRow >= 5) {
try {
rulesSheet.activate();
rulesSheet.setActiveRange(rulesSheet.getRange(firstInsertedSheetRow, 1, newRowsToInsert.length, 11));
} catch (navErr) {}
}
const cleanNote = purgedArtifactOrDomainRows > 0
? `Removed ${purgedArtifactOrDomainRows} @domain / shifted artifact row(s). `
: '';
const totalAdded = newRowsToInsert.length + seededTopCount;
const summaryMsg = newRowsToInsert.length > 0
? `${cleanNote}Added ${newRowsToInsert.length} new exact Gmail sender(s) (${minAbundance}+ emails in 30d) to Rules_&_Senders!`
: (purgedArtifactOrDomainRows > 0
? `${cleanNote}All ${finalRows.length} rows on Rules_&_Senders are now clean, exact email addresses!`
: `Checked last 30 days of Gmail — all frequent exact senders (${minAbundance}+ emails) are already on Rules_&_Senders!`);
ss.toast(summaryMsg, '✅ Exact-Sender Gmail Sync Complete', 8);
return {
ok: true,
purgedRowsCount: purgedArtifactOrDomainRows,
newlyDiscoveredCount: newRowsToInsert.length,
seededTopCount: seededTopCount,
totalAdded: totalAdded,
totalRulesOnSheet: finalRows.length,
message: summaryMsg
};
}
function seedSampleCarrierRulesPrompt() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
let rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
if (!rulesSheet || rulesSheet.getLastRow() < 4) {
setupWorksheet();
return;
}
const existing = extractExistingRulesBeforeDesign_(rulesSheet);
const existingSenders = new Set(existing.map(r => String(r[1] || '').toLowerCase()));
const defaults = buildDefaultCarrierSeedRules_();
let added = 0;
for (const d of defaults) {
if (!existingSenders.has(String(d[1]).toLowerCase())) {
existing.push(d);
added++;
}
}
if (added === 0) {
SpreadsheetApp.getUi().alert(
'Carrier Rules Already Present',
All Top 25 30-day senders and carrier catch-all rules are already on Rules_&_Senders!\n\nTip: Click "🔄 Scan Gmail (Last 30 Days) & Refresh Frequent Senders Tab" anytime to check your live inbox for new high-volume senders.',
SpreadsheetApp.getUi().ButtonSet.OK
);
return;
}
writeTenColRulesAndDesign_(rulesSheet, existing);
ss.toast(`Added ${added} Top-25 & carrier rules (all set to inactive DRAFT mode until you check Active?).`, '➕ Carrier Rules Added', 6);
}
// ============================================================================
// CORE EMAIL PROCESSING ENGINE (ALL 11 ACCOUNTS + 9 PLAYBOOKS + AI LEARNING)
// ============================================================================
function checkAndRespondToEmailsManual() {
const stats = checkAndRespondToEmails();
const ss = SpreadsheetApp.getActiveSpreadsheet();
if (stats) {
const pdfExtra = ((stats.pdfsDownloaded || 0) + (stats.podPdfsProcessedToArchive || 0)) > 0
? `  |  📥 POD PDFs Saved: ${stats.pdfsDownloaded || 0}, Archived & Indexed: ${stats.podPdfsProcessedToArchive || 0} (${stats.podOrdersIndexed || 0} orders)`
: '';
const brExtra = ((stats.bridgeEmailsReplied || 0) + (stats.bridgePodsStaged || 0)) > 0
? `  |  Manifest Queue: ${stats.bridgeEmailsReplied || 0} VM Email(s), ${stats.bridgePodsStaged || 0} Unable POD(s)`
: '';
ss.toast(
`Processed: ${stats.processed}  |  Sent: ${stats.autoSent}  |  Drafts: ${stats.drafts}  |  PODs: ${stats.podsAttached}${pdfExtra}  |  Auto-Read: ${stats.autoRead || 0}  |  Deleted: ${stats.autoDeleted || 0}${brExtra}  |  Errors: ${stats.errors}`,
'✅ Emails, Carrier PDFs & Manifest Queue Checked',
8
);
}
return stats;
}
function loadActiveRulesFromSheet_(rulesSheet) {
const lastRow = rulesSheet.getLastRow();
const lastCol = Math.max(rulesSheet.getLastColumn(), 6);
if (lastRow < 2) return [];
const vals = rulesSheet.getRange(1, 1, lastRow, Math.min(lastCol, 13)).getValues();
let headerIdx = 0;
for (let r = 0; r < Math.min(10, vals.length); r++) {
const lower = vals[r].map(c => String(c || '').trim().toLowerCase());
if (lower.some(h => h.includes('sender'))) {
headerIdx = r;
break;
}
}
const hdrs = vals[headerIdx].map(c => String(c || '').trim().toLowerCase());
const findCol = (pred) => hdrs.findIndex(pred);
const idxSender = findCol(h => h.includes('sender')) !== -1 ? findCol(h => h.includes('sender')) : 1;
const idxMode = findCol(h => h.includes('mode')) !== -1 ? findCol(h => h.includes('mode')) : 2;
const idxScope = findCol(h => h.includes('scope') || h.includes('account'));
const idxLabel = findCol(h => h.includes('label'));
const idxUseDt = findCol(h => h.includes('dispatchtrack'));
const idxAlwaysRead = findCol(h => h.includes('always mark') || h.includes('mark as read'));
const idxAlwaysDel = findCol(h => h.includes('always delete') || (h.includes('delete') && !h.includes('instruction')));
const idxUseRc = findCol(h => h.includes('ringcentral'));
const idxSendCompleteAi = findCol(h => h.includes('complete ai') || h.includes('send a complete'));
const idxInstr = findCol(h => h.includes('instruction'));
function refreshBannerSubtitles_() {
try {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
if (!rulesSheet || rulesSheet.getLastRow() < 4) return;
const hdrCheck = String(rulesSheet.getRange(4, 2).getValue() || '').toLowerCase();
if (!hdrCheck.includes('sender')) return;
ensureHardFrozenColumns_(ss);
const acctCount = getDtCredentialCandidates_().length;
const trigText = isAutoTriggerEnabled_() ? '🟢 15-Min Auto-Trigger: ON' : '⚪ Auto-Trigger: OFF';
const arText = isAutoMarkReadEnabled_() ? '🧹 Safe Auto-Read: ON (Morning BOLs Kept Unread)' : '⚪ Auto-Read: OFF';
if (rulesSheet.getFrozenColumns() === 2) {
rulesSheet.getRange(2, 1).setValue(`   ${trigText}`);
rulesSheet.getRange(2, 3).setValue(
`   ${arText}   •   🔑 11 DT Accounts (${acctCount} Keys)   •   💬 Col G "Use RingCentral?"   •   🤖 Col J "Send a Complete AI Response"`
);
} else {
rulesSheet.getRange(2, 1).setValue(
`   ${trigText}   •   ${arText}   •   🔑 11 DT Accounts (${acctCount} Keys)   •   💬 Col G "Use RingCentral?"   •   🤖 Col J "Send a Complete AI Response"`
);
}
} catch (e) {}
}
function parseSheetBool_(rawVal, defaultVal) {
if (rawVal === true) return true;
if (rawVal === false) return false;
const s = String(rawVal === null || rawVal === undefined ? '' : rawVal).trim().toUpperCase();
if (s === 'TRUE' || s === 'YES') return true;
if (s === 'FALSE' || s === 'NO') return false;
return Boolean(defaultVal);
}
function inferAccountScopeForSender_(senderEmailOrDomain) {
const s = String(senderEmailOrDomain || '').trim().toLowerCase();
if (!s) return 'Auto (All Accounts)';
if (s.includes('maersk.com') || s.includes('pilotdelivers.com') || s.includes('gorocketshipping.com') ||
s.includes('itiworldwide.com') || s.includes('povison') || s.includes('hunterdouglas.com')) {
return 'Pilot / Maersk';
}
if (s.includes('hubgroup.com') || s.includes('easo.com') || s.includes('nonstopdelivery.com') ||
s.includes('shipnsd.com') || s.includes('flstransport.com') || s.includes('ashleyfurniture.com')) {
return 'NSD (All)';
}
if (s.includes('aitworldwide.com')) {
return 'AIT (All)';
}
if (s.includes('estesfm.com') || s.includes('estes-express.com') || s.includes('efwnow.com')) {
return 'Estes / EFW (All)';
}
if (s.includes('dickersontransportation')) {
return 'Dickerson Transportation';
}
if (s.includes('werner.com') || s.includes('firstchoicetransportation.net') || s.includes('kithkitchens.com')) {
return 'Werner';
}
if (s.includes('jbhunt.com')) {
return 'JB Hunt';
}
return 'Auto (All Accounts)';
}
function inferDefaultUseDispatchTrackForSender_(senderPattern, accountScope) {
const s = String(senderPattern || '').trim().toLowerCase();
if (s.includes('flstransport.com') || s.includes('firstchoicetransportation.net')) return false;
if (/(?:shared1\.ccsend\.com|123refills|surepayroll|docusign|zapier|moverstech|naiwwm|govsubscriptions|ringcentral\.com|netsuite\.com|certificial\.com|moveblueprintpro|rxo\.com)/.test(s)) {
return false;
}
return true;
}
function inferDefaultUseRingCentralForSender_(senderPattern, accountScope, useDt) {
if (!useDt) return false;
const s = String(senderPattern || '').trim().toLowerCase();
const nonCustomerSmsSenders = [
'l.smith@maersk.com',
'lauren.ross@maersk.com',
'amber.trongo@maersk.com',
'bradly.neal@maersk.com',
'robert.grove@maersk.com',
'julioprieto@maersk.com',
'tppastdues_plt@maersk.com',
'remits@hubgroup.com',
'apinfo@werner.com',
'pods@hubgroup.com',
'alerts@shipnsd.com',
'agentemails@pilotdelivers.com',
'homedelivery@maersk.com',
'homedelivery@pilotdelivers.com',
'efwupdates@efwnow.com'
];
if (nonCustomerSmsSenders.includes(s)) return false;
if (/(?:noreply|no-reply|donotreply)/.test(s) && !s.includes('copilot_noreply@maersk.com')) return false;
if (accountScope === 'Auto (All Accounts)' && !s.includes('forwardair.com')) return false;
return true;
}
function extractExistingRulesBeforeDesign_(rulesSheet) {
const lastRow = rulesSheet.getLastRow();
const lastCol = rulesSheet.getLastColumn();
if (lastRow < 2 || lastCol < 6) return [];
const allVals = rulesSheet.getRange(1, 1, lastRow, Math.min(lastCol, 13)).getValues();
let headerRowIdx = -1;
for (let r = 0; r < Math.min(10, allVals.length); r++) {
const rowLower = allVals[r].map(c => String(c || '').trim().toLowerCase());
if (rowLower.some(h => h.includes('sender'))) {
headerRowIdx = r;
break;
}
}
if (headerRowIdx === -1) return [];
const hdrs = allVals[headerRowIdx].map(c => String(c || '').trim().toLowerCase());
const findCol = (pred) => hdrs.findIndex(pred);
const idxActive = 0;
const idxSender = findCol(h => h.includes('sender')) !== -1 ? findCol(h => h.includes('sender')) : 1;
const idxMode = findCol(h => h.includes('mode')) !== -1 ? findCol(h => h.includes('mode')) : 2;
const idxScope = findCol(h => h.includes('scope') || h.includes('account'));
const idxLabel = findCol(h => h.includes('label'));
const idxUseDt = findCol(h => h.includes('dispatchtrack'));
const idxAlwaysRead = findCol(h => h.includes('always mark') || h.includes('mark as read'));
const idxAlwaysDel = findCol(h => h.includes('always delete') || (h.includes('delete') && !h.includes('instruction')));
const idxUseRc = findCol(h => h.includes('ringcentral'));
const idxSendCompleteAi = findCol(h => h.includes('complete ai') || h.includes('send a complete'));
const idxInstr = findCol(h => h.includes('instruction'));
// Build lookup of default instructions by sender so any row where a prior column shift put `TRUE` or `FALSE`
// into Column K (`AI Reply Instructions`) is automatically healed back to clean dispatch instructions!
const defaultInstrBySender = new Map();
try {
buildDefaultCarrierSeedRules_().forEach(sr => {
const sk = String(sr[1] || '').trim().toLowerCase();
if (sk && sr[10]) defaultInstrBySender.set(sk, String(sr[10]));
});
} catch (seedMapErr) {}
const preserved = [];
const seenExactEmails = new Set();
for (let r = headerRowIdx + 1; r < allVals.length; r++) {
const row = allVals[r];
// STRICT EXACT-EMAIL FILTER (v27):
//  - Automatically drops ALL `@domain.com` catch-all rows (Rows 58–76)!
//  - Automatically drops ALL orphaned shifted banner/header/boolean artifact rows (Rows 30–33: `Auto-Trigger...`, `Active Rules: 1`, `Active?`, `TRUE`)!
//  - Deduplicates any duplicate exact sender rows!
const sender = normalizeExactSenderEmail_(row[idxSender]);
if (!sender || seenExactEmails.has(sender)) continue;
seenExactEmails.add(sender);
const instrFallbackIdx = idxInstr !== -1 ? idxInstr : (idxScope !== -1 ? 6 : 5);
const rawInstrVal = row[instrFallbackIdx];
let instr = String(rawInstrVal === null || rawInstrVal === undefined ? '' : rawInstrVal).trim();
// Detect if a boolean (`true`/`false` or `"TRUE"`/`"FALSE"`) leaked into AI Reply Instructions (Col K) from an earlier column shift!
const instrWasShiftedBool = typeof rawInstrVal === 'boolean' || /^(?:true|false)$/i.test(instr);
if (instrWasShiftedBool) {
instr = '';
}
const isActive = parseSheetBool_(row[idxActive], false);
const sendCompleteAi = (idxSendCompleteAi !== -1 && !instrWasShiftedBool)
? parseSheetBool_(row[idxSendCompleteAi], false)
: false;
const rawMode = String(row[idxMode] || 'DRAFT').trim().toUpperCase();
const mode = (rawMode === 'AUTO-SEND' || sendCompleteAi) ? 'AUTO-SEND' : 'DRAFT';
const rawScope = idxScope !== -1 ? String(row[idxScope] || '').trim() : '';
const scope = (rawScope && rawScope !== 'Auto (All Accounts)')
? rawScope
: (inferAccountScopeForSender_(sender) || 'Auto (All Accounts)');
const label = idxLabel !== -1 ? String(row[idxLabel] || '').trim() : '';
const useDt = idxUseDt !== -1
? parseSheetBool_(row[idxUseDt], true)
: inferDefaultUseDispatchTrackForSender_(sender, scope);
const alwaysMarkRead = idxAlwaysRead !== -1 ? parseSheetBool_(row[idxAlwaysRead], false) : false;
const alwaysDelete = idxAlwaysDel !== -1 ? parseSheetBool_(row[idxAlwaysDel], false) : false;
const useRc = idxUseRc !== -1
? (instrWasShiftedBool && typeof rawInstrVal === 'boolean'
? rawInstrVal
: parseSheetBool_(row[idxUseRc], inferDefaultUseRingCentralForSender_(sender, scope, useDt)))
: inferDefaultUseRingCentralForSender_(sender, scope, useDt);
// Restore clean instructions if `instr` was wiped by `TRUE`/`FALSE` (or check Col L index 11 in case text shifted 1 col right!)
if (!instr && sender) {
const colLText = String(row[11] || '').trim();
if (colLText && !/^(?:true|false)$/i.test(colLText)) {
instr = colLText;
} else if (defaultInstrBySender.has(sender.toLowerCase())) {
instr = defaultInstrBySender.get(sender.toLowerCase());
} else if (scope !== 'Auto (All Accounts)') {
instr = `Provide DispatchTrack status, scheduled/completed date (MM-DD-YYYY), time window, verified signed single-order PODs when requested, and RingCentral outreach on unscheduled orders (${scope}).`;
}
}
preserved.push([
isActive || alwaysMarkRead || alwaysDelete || sendCompleteAi,
sender,
mode,
scope,
label,
useDt,
useRc,
alwaysMarkRead,
alwaysDelete,
sendCompleteAi,
instr
]);
}
return preserved;
}
/**
* Preserves existing audit log rows across v7 (9-col), v8 (11-col), and v9 (12-col with Email Category)!
*/
function extractExistingLogsBeforeDesign_(logSheet) {
const lastRow = logSheet.getLastRow();
const lastCol = logSheet.getLastColumn();
if (lastRow < 2 || lastCol < 7) return [];
const readCols = Math.min(lastCol, 13);
const allVals = logSheet.getRange(1, 1, lastRow, readCols).getValues();
const allFormulas = logSheet.getRange(1, 1, lastRow, readCols).getFormulas();
let headerRowIdx = -1;
for (let r = 0; r < Math.min(10, allVals.length); r++) {
const rowLower = allVals[r].map(c => String(c || '').trim().toLowerCase());
if (rowLower.some(h => h.includes('timestamp')) && rowLower.some(h => h.includes('action'))) {
headerRowIdx = r;
break;
}
}
if (headerRowIdx === -1) return [];
const hdrs = allVals[headerRowIdx].map(c => String(c || '').trim().toLowerCase());
const hasCategoryCol = hdrs.some(h => h.includes('category'));
const hasMatchedAcctCol = hdrs.some(h => h.includes('matched account'));
const preserved = [];
for (let r = headerRowIdx + 1; r < allVals.length; r++) {
const row = allVals[r];
if (!row[0] && !row[1] && !row[2]) continue;
if (hasCategoryCol) {
const fCol9 = (allFormulas[r] && allFormulas[r][9]) ? allFormulas[r][9] : '';
preserved.push([
row[0], row[1], row[2] || '—', row[3] || '', row[4] || '',
row[5] || '—', row[6] || '—', row[7] || '', Number(row[8] || 0),
fCol9 || row[9] || '', row[10] || '', row[11] || ''
]);
} else if (hasMatchedAcctCol) {
// Migrate v8 11-column row -> v9 12-column row
preserved.push([
row[0], row[1], '🚚 Status / POD', row[2] || '', row[3] || '',
row[4] || '—', row[5] || '—', row[6] || '', Number(row[7] || 0),
row[8] || '', row[9] || '', row[10] || ''
]);
} else {
// Migrate legacy v7 9-column row -> v9 12-column row
const podMatch = String(row[5] || '').match(/PODs attached:\s*(\d+)/i);
const podCnt = podMatch ? Number(podMatch[1]) : 0;
preserved.push([
row[0], row[1], '🚚 Status / POD', row[2] || '', row[3] || '',
row[4] || '—', '—', row[5] || '', podCnt,
row[6] || '', row[7] || '', row[8] || ''
]);
}
}
return preserved;
}
function buildTop25GmailSenders30DaysRules_() {
return [
[false, 'dawn.zurro@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#1 Top 30d Sender — Dawn Zurro (Maersk DTW Ops Support): Missing POD sweeps, status requests & cancellations. Verify signed PODs (or Pilot Lower/North Drive hardcopy), cross-reference RingCentral SMS on unscheduled orders, and force DRAFT on cancellations/missing pieces.'],
[false, 'chelsea.mariegallahar@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#2 Top 30d Sender — Chelsea Gallahar (Maersk DTW Domestic CS): Single & multi-HAWB pickup/delivery status sweeps and pickup cancellations. Give clean line-by-line bullets; check RingCentral SMS & stage unscheduled orders to Print Queue.'],
[false, 'anita.barrios@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#3 Top 30d Sender — Anita Barrios (Maersk DTW CS Manager): Priority PODs, pickup confirmations, shortages & consignee escalations. Reply concisely in Mark\'s dispatch voice with DT status/window + RingCentral outreach status.'],
[false, 'l.smith@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, false, false, false, false, '#4 Top 30d Sender — Laura Smith (Maersk DTW Billing): Check recent Pilot & North Invoices first, extract authoritative weight/ZIP/service tier strictly from Gmail PODs (never DT weight), calculate GRR Mileage or North Zone charges + FSC, attach PODs if requested, and force DRAFT.'],
[false, 'ayanna.bell@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#5 Top 30d Sender — Ayanna Bell (Maersk DTW Domestic CS): Multi-shipment & pickup update lists and shipper outreach requests. Provide bullet-by-bullet DT status or RingCentral outreach/2+ unanswered pickup cancel notice.'],
[false, 'alvandermotten@hubgroup.com', 'DRAFT', 'NSD (All)', '', true, true, false, false, false, '#6 Top 30d Sender — Amanda Vandermotten (Hub Group / NSD): Online scheduled orders, HD cancelled pickups & consolidated return BOLs. Confirm DT schedule or return BOL receipt; force DRAFT on cancellations/holds.'],
[false, 'nlee@aitworldwide.com', 'DRAFT', 'AIT (All)', '', true, true, false, false, false, '#7 Top 30d Sender — Nina Lee (AIT Domestic Tracking Supervisor): OFD, OHD, delivery & ForwardAir recovery checks. Share exact DT status/date/window, attach verified signed HCPODs, or cross-reference RingCentral customer SMS.'],
[false, 'ian.nichols@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#8 Top 30d Sender — Ian Nichols (Maersk DTW Ops Manager): Critical missing PODs, past-due deliveries, consignee escalations & unmanifested dock checks. Force DRAFT on escalations and physical dock checks.'],
[false, 'copilot_noreply@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#9 Top 30d Sender — Maersk CoPilot Pickup Dispatches (Anita Barrios): Whitelisted & routed back to dtw_PLT@maersk.com / anita.barrios@maersk.com. Confirm pickup HAWB/auto-appointment or check RingCentral outreach & stage to Pick ups to Print.'],
[false, 'amber.trongo@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, false, false, false, false, '#10 Top 30d Sender — Amber Trongo (Maersk DTW Afternoon Dispatch): Daily Transfer BOL packets for next-day deliveries & pickups (Tip: leave unchecked to keep morning BOLs unread, or check Always Mark as Read if preferred).'],
[false, 'ops@estesfm.com', 'DRAFT', 'Estes / EFW (All)', '', true, true, false, false, false, '#11 Top 30d Sender — Estes Final Mile Operations (Leslie Wade, Owen Wisner, Hezekiah Turner): PRO delivery scheduling, manifest confirmations & urgent status requests. Share DT status/window or RingCentral customer outreach.'],
[false, 'mdrios@easo.com', 'DRAFT', 'NSD (All)', '', true, true, false, false, false, '#12 Top 30d Sender — Marianne Rios (Hub Group / NSD Nearshore CS): Urgent & *escalated* return pickup scheduling (R13...). Cross-reference DT + RingCentral SMS (advise cancel if 2+ unanswered pickup texts); force DRAFT on *escalated*.'],
[false, 'hubgroupfinalmile@hubgroup.com', 'DRAFT', 'NSD (All)', '', true, true, false, false, false, '#13 Top 30d Sender — Hub Group Final Mile Portal: Consumer return pickup scheduling requests & Terminal Follow-Up escalations to AG_ZMOV@hubgroup.com. Check DT & RingCentral SMS outreach on customer phone in email body.'],
[false, 'efwhomereturns@efwnow.com', 'DRAFT', 'Estes / EFW (All)', '', true, true, false, false, false, '#14 Top 30d Sender — EFW Home Returns: Scheduled EFW return pickup packets & 48-hour linehaul return disposition notices. Check DT pickup status & RingCentral customer outreach.'],
[false, 'courtny.smith@estesfm.com', 'DRAFT', 'Estes / EFW (All)', '', true, true, false, false, false, '#15 Top 30d Sender — Courtny Smith (Estes Final Mile): Daily Home Depot Priority monitoring lists to gdr068@estesfm.com. Provide line-by-line DT schedule/completion updates + RingCentral outreach on unscheduled PROs.'],
[false, 'ed.domestic.us@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#16 Top 30d Sender — Maersk E-Delivery Domestic US (Yalonda Dennis, Ricardo Lopez, Diego Chavez, Al Batta): Peloton/BSR signature opt-out updates & Hunter Douglas delivery confirmations.'],
[false, 'julioprieto@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, false, false, false, false, '#17 Top 30d Sender — Julio Prieto (Maersk ORD Linehaul Supervisor): Unscanned freight dock checks & holiday linehaul receiving schedule confirmations. Always force DRAFT for physical dock/hours confirmation.'],
[false, 'lbushrod@hubgroup.com', 'DRAFT', 'NSD (All)', '', true, true, false, false, false, '#18 Top 30d Sender — Lasheka Bushrod (Hub Group Field Ops Supervisor): Daily ZMOV OTP scorecards & Home Depot POD/reroute escalations. Provide DT facts, attach verified signed PODs, and force DRAFT on escalations.'],
[false, 'jkahn@hubgroup.com', 'DRAFT', 'NSD (All)', '', true, true, false, false, false, '#19 Top 30d Sender — Jill Kahn (Hub Group): Daily ZMOV At-Risk OTP Scheduling Reports. Check listed NSD orders in DT + RingCentral SMS outreach and report scheduled dates/windows.'],
[false, 'dickersontransportationcomcustomercare@dickersontransportationaccounting.freshdesk.com', 'DRAFT', 'Dickerson Transportation', '', true, true, false, false, false, '#20 Top 30d Sender — Dickerson Transportation Customer Care (Jalline Tayco): Multi-order DTSODR status checks & 2-Man White Glove onsite assembly quote requests. Force DRAFT on quotes/escalations.'],
[false, 'vickie.franklin@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#21 Top 30d Sender — Vickie Franklin (Maersk DTW Domestic CS): NuStep Deluxe 2-Man White Glove quote & delivery update requests. Include [ENTER QUOTE: $___ plus fuel] and DT/RingCentral scheduling status in DRAFT.'],
[false, 'alyssa.degroot@estes-express.com', 'DRAFT', 'Estes / EFW (All)', '', true, true, false, false, false, '#22 Top 30d Sender — Alyssa DeGroot (Estes Express 068 Grand Rapids): Urgent business delivery window requests & aging PRO dock checks. Check DT + RingCentral and force DRAFT on dock checks.'],
[false, 'tierra.bennett@estesfm.com', 'DRAFT', 'Estes / EFW (All)', '', true, true, false, false, false, '#23 Top 30d Sender — Tierra Bennett (Estes Final Mile): Missing POD Photo Dwell lists (<=19 days) & Lowe\'s EFM Pre-Alerts. Check DT PRO statuses, attach compliant POD photos, or check RingCentral outreach.'],
[false, 'maribel.calle@efwnow.com', 'DRAFT', 'Estes / EFW (All)', '', true, true, false, false, false, '#24 Top 30d Sender — Maribel Calle (Estes Forwarding Worldwide): Housebill OHD at Forward Air (FA) recovery & delivery scheduling requests. Check DT + RingCentral SMS and stage unscheduled orders.'],
[false, 'ops@gorocketshipping.com', 'DRAFT', 'Pilot / Maersk', '', true, true, false, false, false, '#25 Top 30d Sender — Dakota / Rocket Shipping: Pilot PRO pickup status & next pickup date confirmations (Sofa4life / Coja). Share DT pickup schedule or RingCentral outreach status.']
];
}
function buildCarrierCatchAllSeedRules_() {
// v27: Strictly exact individual email addresses ONLY — ALL `@domain` catch-all entries permanently removed!
return [
[false, 'lauren.ross@maersk.com', 'DRAFT', 'Pilot / Maersk', '', true, false, false, false, false, 'Lauren Ross (Maersk DTW Billing Supervisor): Run live Pre-Invoice Pilot & North Zone Charge Calculator on charge inquiries, or pull DT + invoice facts in DRAFT.'],
[false, 'hdbey@aitworldwide.com', 'DRAFT', 'AIT (All)', '', true, false, false, false, false, 'AIT Beyond / Forward Air GRR recovery quote requests: include [ENTER ALL-IN QUOTE: $___] and note rural delivery dates depend on our weekly area route day.'],
[false, 'claims-finalmile@hubgroup.com', 'DRAFT', 'NSD (All)', '', true, false, false, false, false, 'Hub Group Claims (Nonstop Delivery Agent Claim Notice): pull DispatchTrack delivery facts & photos and force DRAFT for Mark\'s personal review.']
];
}function buildDefaultCarrierSeedRules_() {
return buildTop25GmailSenders30DaysRules_().concat(buildCarrierCatchAllSeedRules_());
}
function writeTenColRulesAndDesign_(rulesSheet, elevenColRows) {
const minCols = 11;
if (rulesSheet.getMaxColumns() < minCols) {
rulesSheet.insertColumnsAfter(rulesSheet.getMaxColumns(), minCols - rulesSheet.getMaxColumns());
}
// Clear BOTH contents AND old checkbox data validations first so shifted checkboxes never coerce text to TRUE/FALSE!
try {
rulesSheet.getRange(1, 1, rulesSheet.getMaxRows(), rulesSheet.getMaxColumns()).clearDataValidations();
} catch (dvErr) {}
rulesSheet.clearContents();
rulesSheet.getRange(4, 1, 1, 11).setValues([[
Active?', 'Sender Email Address', 'Reply Mode', 'Account Scope', 'Optional Gmail Label',
Use DispatchTrack?', 'Use RingCentral?', 'Always Mark as Read', 'Always Delete',
Send a Complete AI Response', 'AI Reply Instructions'
]]);
if (elevenColRows.length > 0) {
const normalizedRows = elevenColRows
.filter(r => Array.isArray(r) && isValidExactSenderEmail_(r[1]))
.map(r => {
const copy = r.slice(0, 11);
while (copy.length < 11) copy.push('');
copy[1] = normalizeExactSenderEmail_(copy[1]);
if (typeof copy[10] === 'boolean' || /^(?:true|false)$/i.test(String(copy[10] || '').trim())) {
copy[10] = '';
}
return copy;
});
if (normalizedRows.length > 0) {
rulesSheet.getRange(5, 1, normalizedRows.length, 11).setValues(normalizedRows);
}
}
SpreadsheetApp.flush();
setupWorksheet();
}
function scanGmailAndRefreshSendersTab() {
const ss = SpreadsheetApp.getActiveSpreadsheet();
ss.toast('Cleaning @domain catch-alls / shifted rows & scanning Gmail (last 30 days) for exact sender emails...', '🔄 Scanning Gmail (30d)', 6);
let rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
if (!rulesSheet) {
setupWorksheet();
rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
}
// Count non-empty Column B cells below Row 4 BEFORE filtering so we can report how many @domain / shifted artifact rows were purged!
let rawNonEmptyColBCount = 0;
try {
if (rulesSheet.getLastRow() >= 5) {
const colBVals = rulesSheet.getRange(5, 2, rulesSheet.getLastRow() - 4, 1).getValues();
rawNonEmptyColBCount = colBVals.filter(c => String(c[0] === null || c[0] === undefined ? '' : c[0]).trim() !== '').length;
}
} catch (cntErr) {}
let existing = extractExistingRulesBeforeDesign_(rulesSheet);
const purgedArtifactOrDomainRows = Math.max(0, rawNonEmptyColBCount - existing.length);
const existingSendersSet = new Set(existing.map(r => String(r[1] || '').trim().toLowerCase()).filter(Boolean));
// Detect any exact sender rows the user intentionally deleted since the last refresh so we NEVER re-add deleted emails!
const prevSheetSenders = loadJsonSetFromDocProp_('PREV_SHEET_SENDERS_V27');
const userDeletedSenders = loadJsonSetFromDocProp_('USER_DELETED_SENDERS_V27');
prevSheetSenders.forEach(prevEm => {
if (isValidExactSenderEmail_(prevEm) && !existingSendersSet.has(prevEm)) {
userDeletedSenders.add(prevEm);
}
});
existingSendersSet.forEach(curEm => {
if (userDeletedSenders.has(curEm)) userDeletedSenders.delete(curEm);
});
// Only seed initial exact-email defaults if the sheet is completely empty (`existing.length === 0`) — never overwrite or force-reinsert deleted senders!
let seededTopCount = 0;
if (existing.length === 0) {
const initialDefaults = buildDefaultCarrierSeedRules_().filter(r => !userDeletedSenders.has(String(r[1]).toLowerCase()));
existing = initialDefaults;
initialDefaults.forEach(r => existingSendersSet.add(String(r[1]).toLowerCase()));
seededTopCount = initialDefaults.length;
}
const myEmail = String(Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
const internalSkip = new Set([
'mark@zzzzzsmoving.com',
'zmov1zmov1@gmail.com',
'zzzzzsmoving@gmail.com',
'jacob@zsmoving.com',
'tricia@zzzzzsmoving.com',
'markdjames23@yahoo.com'
]);
if (myEmail) internalSkip.add(myEmail);
const query = 'in:inbox newer_than:30d -from:me';
const maxThreads = CONFIG.ABUNDANCE_SCAN_MAX_THREADS || 300;
const minAbundance = CONFIG.ABUNDANCE_MIN_THREADS_30D || 3;
const threadCounts = {};
const displayNames = {};
const sampleSubjects = {};
for (let start = 0; start < maxThreads; start += 50) {
const batch = GmailApp.search(query, start, 50);
if (!batch || batch.length === 0) break;
for (const th of batch) {
const msgs = th.getMessages();
const seenInThread = new Set();
for (const m of msgs) {
const rawFrom = String(m.getFrom() || '').trim();
if (!rawFrom) continue;
const angleMatch = rawFrom.match(/<([^>]+)>/);
const email = normalizeExactSenderEmail_(rawFrom);
if (!email) continue;
if (internalSkip.has(email)) continue;
if (email.endsWith('@zzzzzsmoving.com') || email.endsWith('@zsmoving.com')) continue;
if (/(?:mailer-daemon|postmaster)/i.test(email)) continue;
if (seenInThread.has(email)) continue;
seenInThread.add(email);
threadCounts[email] = (threadCounts[email] || 0) + 1;
if (!displayNames[email]) {
const cleanName = angleMatch ? rawFrom.replace(/<[^>]+>/g, '').replace(/["']/g, '').trim() : '';
displayNames[email] = cleanName || email;
}
if (!sampleSubjects[email]) {
sampleSubjects[email] = String(m.getSubject() || '').trim().slice(0, 65);
}
}
}
if (batch.length < 50) break;
}
const abundantNewEmails = Object.keys(threadCounts)
.filter(em => threadCounts[em] >= minAbundance && !existingSendersSet.has(em) && !userDeletedSenders.has(em))
.sort((a, b) => threadCounts[b] - threadCounts[a])
.slice(0, 35);
const seedMap = new Map();
buildDefaultCarrierSeedRules_().forEach(r => seedMap.set(String(r[1]).trim().toLowerCase(), r));
const newRowsToInsert = [];
for (const em of abundantNewEmails) {
const cnt = threadCounts[em];
const seed = seedMap.get(em);
if (seed) {
const cloned = seed.slice();
cloned[10] = `🆕 (${cnt} emails in 30d) ${cloned[10]}`;
newRowsToInsert.push(cloned);
existingSendersSet.add(em);
continue;
}
const scope = inferAccountScopeForSender_(em);
const useDt = inferDefaultUseDispatchTrackForSender_(em, scope);
const useRc = inferDefaultUseRingCentralForSender_(em, scope, useDt);
const disp = displayNames[em] || em;
const subjHint = sampleSubjects[em] ? ` — e.g. "${sampleSubjects[em]}"` : '';
const instr = scope !== 'Auto (All Accounts)'
? `🆕 Auto-Added (${cnt} emails in 30d${subjHint}) — ${disp} (${scope}): Check Send a Complete AI Response (Col J), Active? (Col A), Always Mark as Read (Col H), or Always Delete (Col I).`
: `🆕 Auto-Added (${cnt} emails in 30d${subjHint}) — ${disp}: High-volume inbox sender. Check Always Mark as Read (Col H), Always Delete (Col I), or Send a Complete AI Response (Col J).`;
newRowsToInsert.push([
false,
em,
'DRAFT',
scope,
',
useDt,
useRc,
false,
false,
false,
instr
]);
existingSendersSet.add(em);
}
const finalRows = existing.concat(newRowsToInsert);
const firstInsertedSheetRow = newRowsToInsert.length > 0 ? (5 + existing.length) : -1;
// Save updated snapshot of exact emails on sheet + user-deleted blocklist
saveJsonSetToDocProp_('USER_DELETED_SENDERS_V27', userDeletedSenders);
saveJsonSetToDocProp_('PREV_SHEET_SENDERS_V27', new Set(finalRows.map(r => String(r[1] || '').trim().toLowerCase())));
const rawMode = String(row[idxMode] || 'DRAFT').trim().toUpperCase();
const mode = (rawMode === 'AUTO-SEND' || sendCompleteAI) ? 'AUTO-SEND' : 'DRAFT';
const accountScope = idxScope !== -1 ? (String(row[idxScope] || '').trim() || 'Auto (All Accounts)') : 'Auto (All Accounts)';
const label = idxLabel !== -1 ? String(row[idxLabel] || '').trim() : '';
const useDT = idxUseDt !== -1 ? parseSheetBool_(row[idxUseDt], true) : true;
const useRC = idxUseRc !== -1
? parseSheetBool_(row[idxUseRc], inferDefaultUseRingCentralForSender_(senderPattern, accountScope, useDT))
: inferDefaultUseRingCentralForSender_(senderPattern, accountScope, useDT);
const instrFallbackIdx = idxInstr !== -1 ? idxInstr : (idxScope !== -1 ? 6 : 5);
const rawInstrCell = String(row[instrFallbackIdx] || '').trim();
const instructions = /^(?:true|false)$/i.test(rawInstrCell) ? '' : rawInstrCell;
activeRules.push({
rowNumber: r + 1,
senderPattern,
mode,
accountScope,
label,
useDT,
alwaysMarkRead,
alwaysDelete,
useRC,
sendCompleteAI,
instructions
});
}
// Sort more specific email rules (`anita.barrios@maersk.com`) AHEAD of catch-all domain rules (`@maersk.com`)!
activeRules.sort((a, b) => {
const aIsExact = !a.senderPattern.startsWith('@') && a.senderPattern.includes('@');
const bIsExact = !b.senderPattern.startsWith('@') && b.senderPattern.includes('@');
if (aIsExact !== bIsExact) return aIsExact ? -1 : 1;
return a.rowNumber - b.rowNumber;
});
return activeRules;
}
/**
* Builds bounce-safe Reply-All CC options so carrier teammates stay in the loop
* while dead/restricted addresses (`tricia@zzzzzsmoving.com`, `DTWDispatch@maersk.com`,
* `support_CSC@maersk.com`) are automatically filtered out!
*/
function extractDynamicBouncedAddressesInThread_(messages) {
const bounced = new Set();
for (const m of (messages || [])) {
try {
const f = String(m.getFrom() || '').toLowerCase();
if (!/(?:mailer-daemon|postmaster)/i.test(f)) continue;
const b = String(m.getPlainBody() || '').slice(0, 2500);
const hits = b.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
hits.forEach(em => {
const low = em.toLowerCase();
if (!low.includes('zzzzzsmoving.com') || low === 'tricia@zzzzzsmoving.com') {
bounced.add(low);
}
});
} catch (e) {}
}
return bounced;
}
function buildSafeReplyOptions_(latestMsg, threadMessages, myEmail, podAttachments, extraExcludeList) {
const opts = {};
if (podAttachments && podAttachments.length > 0) {
opts.attachments = podAttachments;
}
if (!CONFIG.PRESERVE_SAFE_REPLY_ALL_CC) return opts;
try {
const rawTo = String(latestMsg.getTo() || '');
const rawCc = String(latestMsg.getCc() || '');
const rawFrom = String(latestMsg.getFrom() || '').toLowerCase();
const combined = `${rawTo}, ${rawCc}`;
const emailMatches = combined.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
const blockedSet = new Set((CONFIG.BLOCKED_BOUNCE_CC_ADDRESSES || []).map(x => x.toLowerCase()));
(CONFIG.TEAMMATE_EMAILS || []).forEach(t => blockedSet.add(t.toLowerCase()));
(extraExcludeList || []).forEach(x => blockedSet.add(String(x || '').toLowerCase()));
extractDynamicBouncedAddressesInThread_(threadMessages).forEach(b => blockedSet.add(b));
const myClean = String(myEmail || '').toLowerCase();
const safeCcs = [];
const seen = new Set();
for (const em of emailMatches) {
const low = em.toLowerCase();
if (seen.has(low)) continue;
seen.add(low);
if (myClean && low === myClean) continue;
if (rawFrom.includes(low)) continue;
if (blockedSet.has(low)) continue;
if (/(?:noreply|no-reply|mailer-daemon|postmaster|agentemails@pilotdelivers\.com)/i.test(low)) continue;
safeCcs.push(em);
}
if (safeCcs.length > 0) {
opts.cc = safeCcs.join(', ');
}
} catch (e) {
Logger.log('buildSafeReplyOptions_ CC parse note: ' + e);
}
return opts;
}
function getOrCreateGmailLabelCached_(cacheObj, labelName) {
if (!labelName) return null;
if (cacheObj[labelName]) return cacheObj[labelName];
try {
let lbl = GmailApp.getUserLabelByName(labelName);
if (!lbl) lbl = GmailApp.createLabel(labelName);
cacheObj[labelName] = lbl;
return lbl;
} catch (e) {
Logger.log('Gmail label note (' + labelName + '): ' + e);
return null;
}
}
function checkAndRespondToEmails() {
const lock = LockService.getScriptLock();
if (!lock.tryLock(10000)) {
Logger.log('Skipped overlapping checkAndRespondToEmails run (ScriptLock active).');
return { activeRules: 0, processed: 0, autoSent: 0, drafts: 0, podsAttached: 0, skippedBots: 0, autoRead: 0, autoDeleted: 0, errors: 0, lockedSkip: true };
}
const runStartMs = Date.now();
try {
const ss = SpreadsheetApp.getActiveSpreadsheet();
const rulesSheet = ss.getSheetByName(CONFIG.RULES_TAB);
const logSheet = ss.getSheetByName(CONFIG.LOG_TAB);
if (!rulesSheet || !logSheet) {
throw new Error('Missing required tabs. Click "🤖 AI Email Responder -> 🎨 Design / Refresh Worksheet & AI Learning Tabs" first.');
}
const stats = { activeRules: 0, processed: 0, autoSent: 0, drafts: 0, podsAttached: 0, skippedBots: 0, autoRead: 0, autoDeleted: 0, errors: 0, timedOutEarly: false };
const geminiKey = getGeminiApiKey_();
const dtCandidates = getDtCredentialCandidates_();
const myEmail = String(Session.getActiveUser().getEmail() || Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
const teammateSet = new Set((CONFIG.TEAMMATE_EMAILS || []).map(x => x.toLowerCase()));
if (myEmail) teammateSet.add(myEmail);
// STEP 0 (v26): Automatically download ALL PDF attachments from Mark's 6 configured carrier BOL/POD senders
// directly into Google Drive Folder `1v_DGfIf_D3oaz3QVAzJxxePUrCnWMK40` (runs regardless of `Rules_&_Senders` checkmarks
// and leaves read/unread status untouched so downstream AI reply rules & morning BOL visibility work normally!).
stats.pdfsDownloaded = 0;
stats.pdfEmailsSaved = 0;
stats.podPdfsProcessedToArchive = 0;
stats.podOrdersIndexed = 0;
try {
const pdfDlRes = autoDownloadCarrierPdfAttachmentsToDrive_(logSheet, runStartMs);
stats.pdfsDownloaded = pdfDlRes.pdfsSaved || 0;
stats.pdfEmailsSaved = pdfDlRes.messagesWithPdfs || 0;
} catch (pdfDlErr) {
Logger.log('autoDownloadCarrierPdfAttachmentsToDrive_ error: ' + pdfDlErr);
}
try {
const procRes = autoProcessIncomingPodFolderToArchiveV29_(geminiKey, runStartMs);
stats.podPdfsProcessedToArchive = procRes.filesProcessed || 0;
stats.podOrdersIndexed = procRes.ordersIndexed || 0;
} catch (podProcErr) {
Logger.log('autoProcessIncomingPodFolderToArchiveV29_ error: ' + podProcErr);
}
const activeRules = loadActiveRulesFromSheet_(rulesSheet);
stats.activeRules = activeRules.length;
if (activeRules.length === 0) {
// Still process any queued Manifest Voicemail emails / Unable PODs even when 0 sender rules are checked!
stats.bridgeEmailsReplied = 0;
stats.bridgePodsStaged = 0;
try {
const bridgeOnly = processManifestGmailBridgeQueue_(logSheet, geminiKey, dtCandidates, myEmail);
stats.bridgeEmailsReplied = bridgeOnly.emailsReplied || 0;
stats.bridgePodsStaged = bridgeOnly.podsStaged || 0;
stats.autoSent += stats.bridgeEmailsReplied;
stats.processed += stats.bridgeEmailsReplied + stats.bridgePodsStaged;
} catch (brZeroErr) {}
PropertiesService.getDocumentProperties().setProperty('LAST_EMAIL_CHECK_STAMP', Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'MM/dd h:mm:ss a'));
return stats;
}
const processedMsgIds = getProcessedMessageIds_(logSheet);
const autoReadEnabled = isAutoMarkReadEnabled_();
const labelsEnabled = isAutoGmailLabelsEnabled_();
const labelCache = {};
// Index existing unsent Gmail drafts by Thread ID via GmailApp.getDrafts() so duplicate drafts never stack!
const existingDraftByThreadId = {};
try {
const allDrafts = GmailApp.getDrafts();
for (const dr of allDrafts) {
try {
const tid = dr.getMessage().getThread().getId();
if (tid && !existingDraftByThreadId[tid]) existingDraftByThreadId[tid] = dr;
} catch (de) {}
}
} catch (draftListErr) {}
outerRuleLoop:
for (const rule of activeRules) {
if (Date.now() - runStartMs >= (CONFIG.MAX_EXECUTION_MS || 270000)) {
stats.timedOutEarly = true;
break;
}
const sweepWindow = CONFIG.RULES_SWEEP_NEWER_THAN || '14d';
let query;
if (rule.alwaysDelete) {
query = `in:inbox newer_than:${sweepWindow} from:${rule.senderPattern}`;
} else if (rule.alwaysMarkRead) {
query = `is:unread newer_than:${sweepWindow} from:${rule.senderPattern}`;
} else {
query = `is:unread newer_than:${CONFIG.EMAIL_NEWER_THAN} from:${rule.senderPattern}`;
}
if (rule.label) {
query += ` label:"${rule.label}"`;
}

// ============================================================================
// CROSS-WORKFLOW BRIDGE & RUNTIME SAFETY HELPERS (EMAIL <-> MANIFEST <-> INVENTORY)
// ============================================================================
const WORKFLOW_BRIDGE_V29 = Object.freeze({
  LOCK_WAIT_MS: 20000,
  TIME_BUDGET_MS: 285000,
  POD_CACHE_FILE: '_POD_Descriptions_Master_Cache.json',
  MANIFEST_QUEUE_FILE: '_Manifest_Gmail_Bridge_Queue.json',
  FORCE_DRAFT_KEYWORDS: ['cancel', 'cancelled', 'canceled', 'dispute', 'claim', 'refund', 'hold']
});

function isStrictExactSender_v29_(val) {
  const s = String(val || '').trim().toLowerCase();
  if (!s || s.startsWith('@') || s === 'true' || s === 'false') return false;
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(s);
}

function writeValidatedJsonToDrive_v29_(folderId, fileName, payloadObj) {
  const lock = LockService.getScriptLock();
  lock.waitLock(WORKFLOW_BRIDGE_V29.LOCK_WAIT_MS);
  try {
    const serialized = JSON.stringify(payloadObj, null, 2);
    JSON.parse(serialized);
    const folder = DriveApp.getFolderById(String(folderId || '').trim());
    const existing = folder.getFilesByName(fileName);
    if (existing.hasNext()) {
      const f = existing.next();
      f.setContent(serialized);
      return f.getId();
    }
    return folder.createFile(fileName, serialized, MimeType.PLAIN_TEXT).getId();
  } finally {
    lock.releaseLock();
  }
}

function shouldForceDraftResponse_v29_(subject, body, mode) {
  const m = String(mode || 'DRAFT').trim().toUpperCase();
  if (m !== 'SEND' && m !== 'AUTO-SEND' && m !== 'AUTO_SEND') return true;
  const hay = (String(subject || '') + ' ' + String(body || '')).toLowerCase();
  if (WORKFLOW_BRIDGE_V29.FORCE_DRAFT_KEYWORDS.some(k => hay.includes(k))) return true;
  if (/\[TODO[^\]]*\]|\{\{[^}]+\}\}|<INSERT[^>]*>/i.test(String(body || ''))) return true;
  return false;
}

function hasWorkflowTimeBudget_v29_(startMs) {
  return (Date.now() - startMs) < WORKFLOW_BRIDGE_V29.TIME_BUDGET_MS;
}
