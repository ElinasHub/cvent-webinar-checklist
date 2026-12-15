Webinar setup & delivery checklist

Intro: Clone this checklist for each webinar. Fill in the event details and owners from the approved brief, check each item after you verify it, and record exceptions on Approvals. Complete launch prerequisites before the first promotional send, and move internal QA off weekends and company holidays.
Intro: Assign a setup owner, live producer, technical QA reviewer, marketing approver and campaign/tracking owner on Webinar details before starting.

Role: setup | Setup owner
Role: producer | Live producer
Role: qa | Technical QA reviewer
Role: marketing | Marketing approver
Role: campaign | Campaign/tracking owner

1. Meeting request (MRF)

Timing: Start when the approved brief arrives
Owners: setup
- Check Jira and Cvent Events for an existing request; confirm approved brief, title, date/time zone, series, long/short descriptions, requester, capacity and campaign details.
- Open the HIS Standard Meeting Request Form. Select the approved region, country, language and event category, then choose HIS, Virtual, Cvent and External as applicable. Enter the requester, webinar title and Airtable project. [Action: Open MRF](https://web.cvent.com/p/673ca1de-3181-487a-8693-c8949ac51c22/meetings_management/874c17a9-ba83-4d67-8b37-2a5451a997a2?goToSMMFormId=874c17a9-ba83-4d67-8b37-2a5451a997a2)
- Enter Salesforce L5 tactic name and ID, Eloqua campaign name, and Lead Source – Most Recent: Online Event/Webinar.
- Use the approved T1 send date and time for the MRF campaign launch. If missing, use the three-week MRF planning fallback and mark the actual T1 send TBD. Enter the approved event start, end, time zone and long description.
- Set Live and match the approved duration. For standard U.S. webinars, use 30 days of on-demand access, no Cvent series designation, no captions or translations and 250–500 anticipated attendees. Apply approved exceptions from the brief.
- Submit authorized MRF; locate matching request/event; record event code and verify Set up event on Overview. Check before retrying a failed submission.

Phase: Cvent setup from the approved brief

2. Overview and Details

Timing: Continue as soon as the MRF creates the event shell
Owners: setup
- Overview → Set up event → Use template. Filter HIS Templates; leave Event Category blank. Select HIS Webinar Template USA Quality or HIS Webinar Template USA CDI; regional EMEA: HIS Webinar Template EMEA.
- Confirm EVENT TEMPLATE, title, start/end and event time zone. Verify Meeting, Virtual, language, country, HIS, region, External and Cvent against the brief. Verify the planner name and approved webinar mailbox.
- Review inherited Email and Attendee Hub Notifications settings. Create event; reopen Overview and verify event code and request link.
- Overview → Feature Status: leave Website Not live (close it if it shows Live). Only Registration and the Attendee Hub Website go live. Do not make Event App live.

3. Website, Speakers and Agenda

Timing: Continue in the same setup pass
Owners: setup
- Speakers → Speaker List: add approved names, emails, titles, companies, bios, headshots; Speakers category and Display to Attendees. Flag missing assets. To reorder (for example a customer first): Actions → Set order, drag and drop.
- Agenda → Session List: create or reuse the Included Virtual live session. Enter the title, approved description, date/time and How to Join instructions. Assign speakers and set Display on agenda to Yes. Reopen the session and verify its schedule against the event.
- Agenda → Session List → live session → Video Settings → Session Setup: Live; Session Type Live stream; Video Streaming Tool Studio; Video Player Cvent Video Player; Record Yes; Recording availability: Available as an on-demand video; Include recording in library: Don't include in the library, only in the session details; Stream to additional platforms: No.
- Live producer, only if there is a dry run: Agenda → Session List → add the dry run session (put "Dry run" at the start of the title). Use the same Video Settings as the live session.
- Live producer: Agenda → Session List → live session → Resources: add the slide PDF and any resource links.
- Set 30-day replay plan with the live producer. Use Archive Date only if Hub can close then; otherwise schedule manual replay disable. Keep survey access until approved survey close date.

Phase: Cvent registration and Attendee Hub

4. Registration and Marketing

Timing: Continue in the same setup pass
Owners: setup
- Details → Registration Types; Registration → Admission Items → Event Registration: verify No Registration Type, Approved Virtual attendees, eligible assignment, capacity (usually Unlimited), deadline (usually 1 minute before end); follow brief exceptions.
- Registration → Registration Process: review Register now and Confirmation, fields, consent, routing, join/calendar instructions. Preview before launch.
- Marketing → Weblinks → Create link: Registration; one approved Claravine Reference ID per placement. Verify destination, code and reuse matching links.
- Marketing → Weblinks: create or reuse the internal registration test link. Verify its Reference ID and destination. If the link is unavailable before public launch, use the approved internal registration route or log the registration as pending.
- Verify the registration confirmation, then register the speakers and the designated internal test attendee. For Quality webinars, also register the designated Quality test attendee as an Approved Virtual attendee. Check for duplicates, enable confirmation and verify Accepted status and internal/test tracking.

5. Attendee Hub

Timing: Complete in the same setup pass
Owners: setup, producer
- Live session → Attendee Hub → Approved Moderators. Assign the approved host, presenter and moderator roles. Grant Video host access to the designated live producer and anyone approved to run the broadcast. Grant Audience engagement access to the people assigned to manage Q&A or polls. Save and verify each person's permissions.
- Send approved presenter instructions and the correct Hub access link when available.
- Attendee Hub → Website and App → live session: add the slide PDF and resource links again here, and set up polls if there are any.
- Attendee Hub → Website and App → Activate the Attendee Website. Confirm the website shows as active and verify the attendee link through the approved test route. Open public registration separately after launch QA.
- Log any missing speaker assets, approved copy, links or resources and continue with the available setup. Recheck affected pages and access when the missing items arrive.

Phase: Communications and evaluation

6. Cvent emails and calendar invite

Timing: Start in the setup pass with approved copy and links. Complete testing before registration launch. Review the calendar invite two weeks before the webinar.
Owners: setup, producer
- Email → Event Emails: registration confirmation (signup thank-you), cancellation confirmation, day-before reminder and day-of reminder (1 hour before). Verify From/Reply-To hiswebinars@solventum.com, title, subject, preview, body, tags, dates, join and calendar links.
- Schedule both reminders: Active, correct audience/date/time and time zone; not Manually. Check for duplicate Eloqua reminders. Confirm trigger-based confirmation/cancellation settings separately.
- Prepare custom calendar email if required; use short description, actual date/time and approved join link. For exported .ics, ensure VALARM has TRIGGER:-PT15M, ACTION:DISPLAY and DESCRIPTION:Webinar starts in 15 minutes. Test in Outlook and Google Calendar. {target:calendar}
- Send authorized confirmation/reminder tests to marketer. Check copy/layout; Cvent may disable calendar/Hub links in test reminders. Test real links after authorized live registration.
- Build one custom follow-up for Accepted Registrants, covering attendees and no-shows. Verify the replay and evaluation CTAs, approved resource name and description, final tracked URL and email design.
- Set approved next-day follow-up time or mark TBD; do not release before playback, evaluation and marketer/MarCom approval. Plan test to the live producer on webinar day; confirm certificate PDF with the live producer.

7. During-webinar feedback survey

Timing: Configure during setup when approved questions are available. Complete survey QA before launch if required, otherwise 10 days before the webinar.
Owners: setup
- Surveys → Feedback Surveys → Open Survey Designer: select the intended chapter; check questions, title and instructions.
- Cvent Home → hover Session Feedback → gear: Survey is always available, Automatically closes one month after the webinar date. Update selection: select the live session.
- Session Feedback: associate actual live session and verify Session Registrants are eligible. General Event Feedback: verify Event Registrants and opening/closing rules. Never assign to every session as a fallback; flag unsupported requirements.
- Activate/publish approved chapter and verify correct follow-up evaluation link. Test attendee/no-show paths and saved test response; agree with moderator when survey is prompted live.

Phase: Eloqua invitations

8. Create the Eloqua invitation campaign

Timing: 3 weeks before; begin when Cvent code is known
Owners: setup
- Check the intended Eloqua environment and search for the target campaign name. Copy the approved source campaign for this series and region.
- Rename the campaign using the approved series naming convention and webinar month/year. Save in the designated campaign folder and verify a distinct asset ID and preserved canvas.
- Update wait steps: T1/T2 from approved brief or leave corresponding blank/unconfigured; remove stale dates. T3 always webinar date; confirm approved send times and time zone and chronological order. Do not invent times or activate incomplete waits.
- Orange Compare Contact Fields: replace old Cvent code in Label and Value; preserve field/operator and Yes/No routing.
- Copy the approved registered segment. Rename it using the new campaign name and Cvent code. Update the event-specific filter and verify the destination folder and new asset ID. Replace the corresponding segment on the campaign canvas.
- Clone the email assets required by the brief. Keep the existing naming convention and update the date and touch. Save in the approved series and year folder. Replace the corresponding email assets on the new canvas.
- Review/approve each subject, preview, content, title/date, registration URL and tracking; preserve branding, email group and unsubscribe settings. Verify unique asset IDs, new code, waits, segment and all canvas connections; Save → Verify → reopen. Keep Draft until authorized.
- Confirm T1 agrees with approved MRF launch (fallback alone does not schedule T1). Record links, asset IDs, dates/times, warnings and pending approvals; activation after live registration QA and approval only.

Phase: Launch and calendar handoff

9. Initial QA and registration launch

Timing: Before the first promotional send
Owners: setup, producer, qa
- The setup owner and live producer complete initial workflow QA. The technical QA reviewer completes technical Cvent QA and interim go/no-go. Confirm launch-critical setup, public content, tracking, email and attendee surfaces; resolve blockers.
- After approval: Overview → Registration → Change status → open registration; verify Active. Open Register now and tracked links in private browser. Submit identifiable authorized test; check Reference ID, confirmation, calendar, live session assignment and Hub access.
- Recheck any internal registrations and permissions that were pending during the Cvent setup pass. Prepare the Outlook for Mac .emltpl QA draft with the title, date/time zone, live test link in the body and as a .url attachment, registration/confirmation/calendar/Hub review and reminder samples. Cvent test reminders may have disabled links. Exclude the cancellation email.
- Propose QA recipients from the approved moderator list and add any missing reviewers. Reviewers who are already registered need another accessible address for registration testing. Send the QA draft when authorized and resolve feedback before promo launch.
- Obtain authorization to activate Eloqua; verify schedule and launch. Check daily saved Registration Tracking Report / Scheduled Reports for correct event and cadence.

10. Outlook calendar handoff

Timing: After setup, before the first send where practical
Owners: setup
- Prepare one copy-ready Outlook Copilot instruction email to the designated setup owner; send only when authorized. Personal webinar appointment Busy, actual start/end + join link and 15-minute alarm; separate 5-minute Free reminders day before and morning of webinar.
- Create separate five-minute Free reminders to schedule Teams QA with the live producer five calendar days before the webinar and the technical QA reviewer four days before. Move weekend or holiday reminders to the preceding business day and keep producer QA first.
- Add Cvent reminder checks one day before each scheduled send and +5 minutes after; Eloqua checks one day before each send and +1 hour after. Use actual dates/times and time zone; prechecks on business days, flag weekend/holiday coverage for actual sends.
- Add next-day morning recording/approval check, follow-up send check, replay cutoff and survey close checks. Include title, platform, admin link, owner; update existing entries rather than duplicating. Keep unconfirmed send times TBD.

Phase: Rehearsal, live event and closeout

11. Rehearsal and final readiness

Timing: 3 business days and 1–2 business days before
Owners: producer, setup, qa
- Dry run, if there is one: register the speakers and moderators first, then Attendees → select them → Bulk action → Update session registration → add them to the dry run session. Add them as moderators on both sessions. Resources not required in dry run. {target:rehearsal}
- Load PDF slides, background and stock content; test AV, slide control, recording, backup, join, Q&A, polls and evaluation. Try alternate browser/private window and check VPN if access fails. {target:rehearsal}
- Setup owner and live producer complete final end-to-end QA: registration/confirmation/calendar, reminders, join, survey, follow-up preview/replay destination; verify links, dates, audience, support/run of show. Retest changes; obtain final broadcast go/no-go from the technical QA reviewer or designated approver. {target:qa}

12. Webinar day and next-day follow-up

Timing: Day before, event day, next day
Owners: producer, setup
- Verify actual Cvent day-before and one-hour reminder sends (+5 min) and each Eloqua invite (+1 hr); use reports/send history, not schedule alone. {target:eve}
- The live producer joins Studio at the time agreed in the run of show. Verify AV, permissions and backups, then manage the broadcast, engagement and survey prompt. Confirm the stream ended. {target:day}
- Send authorized follow-up test to the live producer on webinar day; after recording is ready, the live producer verifies playback as eligible attendee and retrieves recording for accessibility. Route unanswered Q&A. {target:day}
- Next morning: verify recording, evaluation, resource URLs and marketer/MarCom approval; release approved follow-up at confirmed time. Reports → Reports → Report Templates → Email Overview → Custom: Sent, Pending, Message Accepted, Undeliverable; Sent Email Details for actual timestamp. {target:next}

13. Reporting and closure

Timing: Next business day; replay and survey cutoff
Owners: setup, producer
- Run saved Registration Tracking Report and registration history; group by Reference ID, map Marketing → Weblinks/Claravine placements, reconcile counts; show untagged and test records explicitly. Verify Scheduled Reports. {target:after}
- Agenda → Session Overview / attendance report: attendance, live/on-demand views, time spent, engagement; Surveys → Feedback Surveys: response counts and chapter-level metrics. Keep check-ins, attendees and views distinct. {target:after}
- Share aggregate stakeholder results, source percentages, reporting date, limitations, replay cutoff and actions. If requested, .emltpl draft; no recipients unless supplied. Hand checklist and template-change tracker to the live producer for SharePoint. {target:after}
- At approved 30-day replay cutoff and one-calendar-month survey close, verify intended access closure with owner. Record evidence and unresolved items. {target:replay}
