/* Generated from checklist-source.md by scripts/build-data.mjs.
   Re-run the script after editing the source. Do not hand-edit item wording. */
(function (root) {
  root.CHECKLIST = {
  "title": "Webinar setup & delivery checklist",
  "subtitle": "Reusable HIS webinar template",
  "intros": [
    "Clone this checklist for each webinar. Fill in the event details and owners from the approved brief, check each item after you verify it, and record exceptions on Approvals. Complete launch prerequisites before the first promotional send, and move internal QA off weekends and company holidays.",
    "Assign a setup owner, live producer, technical QA reviewer, marketing approver and campaign/tracking owner on Webinar details before starting."
  ],
  "roles": [
    {
      "id": "setup",
      "label": "Setup owner"
    },
    {
      "id": "producer",
      "label": "Live producer"
    },
    {
      "id": "qa",
      "label": "Technical QA reviewer"
    },
    {
      "id": "marketing",
      "label": "Marketing approver"
    },
    {
      "id": "campaign",
      "label": "Campaign/tracking owner"
    }
  ],
  "ownersLine": "Owners from the approved brief",
  "templateChoices": [
    {
      "category": "Quality",
      "name": "HIS Webinar Template USA Quality"
    },
    {
      "category": "CDI Innovation",
      "name": "HIS Webinar Template USA CDI"
    },
    {
      "category": "Italian",
      "name": "HIS Webinar Template EMEA"
    },
    {
      "category": "Spanish",
      "name": "HIS Webinar Template EMEA"
    }
  ],
  "sections": [
    {
      "id": "s1",
      "number": 1,
      "title": "Meeting request (MRF)",
      "phase": null,
      "timing": "Start when the approved brief arrives",
      "owners": [
        "setup"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "Start when the approved brief arrives",
        "reason": "Timing is when the approved brief arrives. It is not counted from the event date."
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "Start when the approved brief arrives",
          "reason": "Timing is when the approved brief arrives. It is not counted from the event date."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup"
          ],
          "items": [
            {
              "text": "Check Jira and Cvent Events for an existing request; confirm approved brief, title, date/time zone, series, long/short descriptions, requester, capacity and campaign details.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i1"
            },
            {
              "text": "Open the HIS Standard Meeting Request Form. Select the approved region, country, language and event category, then choose HIS, Virtual, Cvent and External as applicable. Enter the requester, webinar title and Airtable project.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [
                {
                  "label": "Open MRF",
                  "url": "https://web.cvent.com/p/673ca1de-3181-487a-8693-c8949ac51c22/meetings_management/874c17a9-ba83-4d67-8b37-2a5451a997a2?goToSMMFormId=874c17a9-ba83-4d67-8b37-2a5451a997a2"
                }
              ],
              "id": "s1-g1-i2"
            },
            {
              "text": "Enter Salesforce L5 tactic name and ID, Eloqua campaign name, and Lead Source – Most Recent: Online Event/Webinar.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i3"
            },
            {
              "text": "Use the approved T1 send date and time for the MRF campaign launch. If missing, use the three-week MRF planning fallback and mark the actual T1 send TBD. Enter the approved event start, end, time zone and long description.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i4"
            },
            {
              "text": "Set Live and match the approved duration. For standard U.S. webinars, use 30 days of on-demand access, no Cvent series designation, no captions or translations and 250–500 anticipated attendees. Apply approved exceptions from the brief.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i5"
            },
            {
              "text": "Submit authorized MRF; locate matching request/event; record event code and verify Set up event on Overview. Check before retrying a failed submission.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i6"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s2",
      "number": 2,
      "title": "Overview and Details",
      "phase": "Cvent setup from the approved brief",
      "timing": "Continue as soon as the MRF creates the event shell",
      "owners": [
        "setup"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "Continue as soon as the MRF creates the event shell",
        "reason": "Timing follows the meeting request. It is not counted from the event date."
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "Continue as soon as the MRF creates the event shell",
          "reason": "Timing follows the meeting request. It is not counted from the event date."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup"
          ],
          "items": [
            {
              "text": "Overview → Set up event → Use template. Filter HIS Templates; leave Event Category blank. Select HIS Webinar Template USA Quality or HIS Webinar Template USA CDI; regional EMEA: HIS Webinar Template EMEA.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i1"
            },
            {
              "text": "Confirm EVENT TEMPLATE, title, start/end and event time zone. Verify Meeting, Virtual, language, country, HIS, region, External and Cvent against the brief. Verify the planner name and approved webinar mailbox.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i2"
            },
            {
              "text": "Review inherited Email and Attendee Hub Notifications settings. Create event; reopen Overview and verify event code and request link.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i3"
            },
            {
              "text": "Overview → Feature Status: leave Website Not live (close it if it shows Live). Only Registration and the Attendee Hub Website go live. Do not make Event App live.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i4"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s3",
      "number": 3,
      "title": "Website, Speakers and Agenda",
      "phase": "Cvent setup from the approved brief",
      "timing": "Continue in the same setup pass",
      "owners": [
        "setup"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "Continue in the same setup pass",
        "reason": "Timing is the same setup pass. It is not counted from the event date."
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "Continue in the same setup pass",
          "reason": "Timing is the same setup pass. It is not counted from the event date."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup"
          ],
          "items": [
            {
              "text": "Speakers → Speaker List: add approved names, emails, titles, companies, bios, headshots; Speakers category and Display to Attendees. Flag missing assets. To reorder (for example a customer first): Actions → Set order, drag and drop.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i1"
            },
            {
              "text": "Agenda → Session List: create or reuse the Included Virtual live session. Enter the title, approved description, date/time and How to Join instructions. Assign speakers and set Display on agenda to Yes. Reopen the session and verify its schedule against the event.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i2"
            },
            {
              "text": "Agenda → Session List → live session → Video Settings → Session Setup: Live; Session Type Live stream; Video Streaming Tool Studio; Video Player Cvent Video Player; Record Yes; Recording availability: Available as an on-demand video; Include recording in library: Don't include in the library, only in the session details; Stream to additional platforms: No.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i3"
            },
            {
              "text": "Live producer, only if there is a dry run: Agenda → Session List → add the dry run session (put \"Dry run\" at the start of the title). Use the same Video Settings as the live session.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i4"
            },
            {
              "text": "Live producer: Agenda → Session List → live session → Resources: add the slide PDF and any resource links.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i5"
            },
            {
              "text": "Set 30-day replay plan with the live producer. Use Archive Date only if Hub can close then; otherwise schedule manual replay disable. Keep survey access until approved survey close date.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i6"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s4",
      "number": 4,
      "title": "Registration and Marketing",
      "phase": "Cvent registration and Attendee Hub",
      "timing": "Continue in the same setup pass",
      "owners": [
        "setup"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "Continue in the same setup pass",
        "reason": "Timing is the same setup pass. It is not counted from the event date."
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "Continue in the same setup pass",
          "reason": "Timing is the same setup pass. It is not counted from the event date."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup"
          ],
          "items": [
            {
              "text": "Details → Registration Types; Registration → Admission Items → Event Registration: verify No Registration Type, Approved Virtual attendees, eligible assignment, capacity (usually Unlimited), deadline (usually 1 minute before end); follow brief exceptions.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i1"
            },
            {
              "text": "Registration → Registration Process: review Register now and Confirmation, fields, consent, routing, join/calendar instructions. Preview before launch.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i2"
            },
            {
              "text": "Marketing → Weblinks → Create link: Registration; one approved Claravine Reference ID per placement. Verify destination, code and reuse matching links.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i3"
            },
            {
              "text": "Marketing → Weblinks: create or reuse the internal registration test link. Verify its Reference ID and destination. If the link is unavailable before public launch, use the approved internal registration route or log the registration as pending.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i4"
            },
            {
              "text": "Verify the registration confirmation, then register the speakers and the designated internal test attendee. For Quality webinars, also register the designated Quality test attendee as an Approved Virtual attendee. Check for duplicates, enable confirmation and verify Accepted status and internal/test tracking.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i5"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s5",
      "number": 5,
      "title": "Attendee Hub",
      "phase": "Cvent registration and Attendee Hub",
      "timing": "Complete in the same setup pass",
      "owners": [
        "setup",
        "producer"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "Complete in the same setup pass",
        "reason": "Timing is the same setup pass. It is not counted from the event date."
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "Complete in the same setup pass",
          "reason": "Timing is the same setup pass. It is not counted from the event date."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup",
            "producer"
          ],
          "items": [
            {
              "text": "Live session → Attendee Hub → Approved Moderators. Assign the approved host, presenter and moderator roles. Grant Video host access to the designated live producer and anyone approved to run the broadcast. Grant Audience engagement access to the people assigned to manage Q&A or polls. Save and verify each person's permissions.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i1"
            },
            {
              "text": "Send approved presenter instructions and the correct Hub access link when available.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i2"
            },
            {
              "text": "Attendee Hub → Website and App → live session: add the slide PDF and resource links again here, and set up polls if there are any.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i3"
            },
            {
              "text": "Attendee Hub → Website and App → Activate the Attendee Website. Confirm the website shows as active and verify the attendee link through the approved test route. Open public registration separately after launch QA.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i4"
            },
            {
              "text": "Log any missing speaker assets, approved copy, links or resources and continue with the available setup. Recheck affected pages and access when the missing items arrive.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i5"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s6",
      "number": 6,
      "title": "Cvent emails and calendar invite",
      "phase": "Communications and evaluation",
      "timing": "Start in the setup pass with approved copy and links. Complete testing before registration launch. Review the calendar invite two weeks before the webinar.",
      "owners": [
        "setup",
        "producer"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "Start in the setup pass and test before registration launch",
        "reason": "Most of this section is done in the setup pass. That part is not a counted date.",
        "id": "setup"
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "Start in the setup pass and test before registration launch",
          "reason": "Most of this section is done in the setup pass. That part is not a counted date.",
          "id": "setup"
        },
        {
          "kind": "calendar",
          "days": -14,
          "label": "Calendar invite 2 weeks before",
          "reason": "The section says to review the calendar invite two weeks before the webinar.",
          "id": "calendar"
        }
      ],
      "groups": [
        {
          "owners": [
            "setup",
            "producer"
          ],
          "items": [
            {
              "text": "Email → Event Emails: registration confirmation (signup thank-you), cancellation confirmation, day-before reminder and day-of reminder (1 hour before). Verify From/Reply-To hiswebinars@solventum.com, title, subject, preview, body, tags, dates, join and calendar links.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i1"
            },
            {
              "text": "Schedule both reminders: Active, correct audience/date/time and time zone; not Manually. Check for duplicate Eloqua reminders. Confirm trigger-based confirmation/cancellation settings separately.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i2"
            },
            {
              "text": "Prepare custom calendar email if required; use short description, actual date/time and approved join link. For exported .ics, ensure VALARM has TRIGGER:-PT15M, ACTION:DISPLAY and DESCRIPTION:Webinar starts in 15 minutes. Test in Outlook and Google Calendar.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": -14,
                "label": "Calendar invite 2 weeks before",
                "reason": "The section says to review the calendar invite two weeks before the webinar.",
                "id": "calendar"
              },
              "scheduleId": "calendar",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i3"
            },
            {
              "text": "Send authorized confirmation/reminder tests to marketer. Check copy/layout; Cvent may disable calendar/Hub links in test reminders. Test real links after authorized live registration.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i4"
            },
            {
              "text": "Build one custom follow-up for Accepted Registrants, covering attendees and no-shows. Verify the replay and evaluation CTAs, approved resource name and description, final tracked URL and email design.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i5"
            },
            {
              "text": "Set approved next-day follow-up time or mark TBD; do not release before playback, evaluation and marketer/MarCom approval. Plan test to the live producer on webinar day; confirm certificate PDF with the live producer.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i6"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s7",
      "number": 7,
      "title": "During-webinar feedback survey",
      "phase": "Communications and evaluation",
      "timing": "Configure during setup when approved questions are available. Complete survey QA before launch if required, otherwise 10 days before the webinar.",
      "owners": [
        "setup"
      ],
      "schedule": {
        "kind": "calendar",
        "days": -10,
        "label": "10 days before",
        "reason": "Complete survey QA before launch when required, otherwise 10 days before the webinar."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -10,
          "label": "10 days before",
          "reason": "Complete survey QA before launch when required, otherwise 10 days before the webinar."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup"
          ],
          "items": [
            {
              "text": "Surveys → Feedback Surveys → Open Survey Designer: select the intended chapter; check questions, title and instructions.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s7-g1-i1"
            },
            {
              "text": "Cvent Home → hover Session Feedback → gear: Survey is always available, Automatically closes one month after the webinar date. Update selection: select the live session.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s7-g1-i2"
            },
            {
              "text": "Session Feedback: associate actual live session and verify Session Registrants are eligible. General Event Feedback: verify Event Registrants and opening/closing rules. Never assign to every session as a fallback; flag unsupported requirements.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s7-g1-i3"
            },
            {
              "text": "Activate/publish approved chapter and verify correct follow-up evaluation link. Test attendee/no-show paths and saved test response; agree with moderator when survey is prompted live.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s7-g1-i4"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s8",
      "number": 8,
      "title": "Create the Eloqua invitation campaign",
      "phase": "Eloqua invitations",
      "timing": "3 weeks before; begin when Cvent code is known",
      "owners": [
        "setup"
      ],
      "schedule": {
        "kind": "calendar",
        "days": -21,
        "label": "3 weeks before",
        "reason": "The section says 3 weeks before, and to begin when the Cvent code is known."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -21,
          "label": "3 weeks before",
          "reason": "The section says 3 weeks before, and to begin when the Cvent code is known."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup"
          ],
          "items": [
            {
              "text": "Check the intended Eloqua environment and search for the target campaign name. Copy the approved source campaign for this series and region.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i1"
            },
            {
              "text": "Rename the campaign using the approved series naming convention and webinar month/year. Save in the designated campaign folder and verify a distinct asset ID and preserved canvas.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i2"
            },
            {
              "text": "Update wait steps: T1/T2 from approved brief or leave corresponding blank/unconfigured; remove stale dates. T3 always webinar date; confirm approved send times and time zone and chronological order. Do not invent times or activate incomplete waits.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i3"
            },
            {
              "text": "Orange Compare Contact Fields: replace old Cvent code in Label and Value; preserve field/operator and Yes/No routing.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i4"
            },
            {
              "text": "Copy the approved registered segment. Rename it using the new campaign name and Cvent code. Update the event-specific filter and verify the destination folder and new asset ID. Replace the corresponding segment on the campaign canvas.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i5"
            },
            {
              "text": "Clone the email assets required by the brief. Keep the existing naming convention and update the date and touch. Save in the approved series and year folder. Replace the corresponding email assets on the new canvas.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i6"
            },
            {
              "text": "Review/approve each subject, preview, content, title/date, registration URL and tracking; preserve branding, email group and unsubscribe settings. Verify unique asset IDs, new code, waits, segment and all canvas connections; Save → Verify → reopen. Keep Draft until authorized.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i7"
            },
            {
              "text": "Confirm T1 agrees with approved MRF launch (fallback alone does not schedule T1). Record links, asset IDs, dates/times, warnings and pending approvals; activation after live registration QA and approval only.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i8"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s9",
      "number": 9,
      "title": "Initial QA and registration launch",
      "phase": "Launch and calendar handoff",
      "timing": "Before the first promotional send",
      "owners": [
        "setup",
        "producer",
        "qa"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "Before the first promotional send",
        "reason": "The first promotional send is not a fixed offset from the event date."
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "Before the first promotional send",
          "reason": "The first promotional send is not a fixed offset from the event date."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup",
            "producer",
            "qa"
          ],
          "items": [
            {
              "text": "The setup owner and live producer complete initial workflow QA. The technical QA reviewer completes technical Cvent QA and interim go/no-go. Confirm launch-critical setup, public content, tracking, email and attendee surfaces; resolve blockers.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g1-i1"
            },
            {
              "text": "After approval: Overview → Registration → Change status → open registration; verify Active. Open Register now and tracked links in private browser. Submit identifiable authorized test; check Reference ID, confirmation, calendar, live session assignment and Hub access.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g1-i2"
            },
            {
              "text": "Recheck any internal registrations and permissions that were pending during the Cvent setup pass. Prepare the Outlook for Mac .emltpl QA draft with the title, date/time zone, live test link in the body and as a .url attachment, registration/confirmation/calendar/Hub review and reminder samples. Cvent test reminders may have disabled links. Exclude the cancellation email.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g1-i3"
            },
            {
              "text": "Propose QA recipients from the approved moderator list and add any missing reviewers. Reviewers who are already registered need another accessible address for registration testing. Send the QA draft when authorized and resolve feedback before promo launch.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g1-i4"
            },
            {
              "text": "Obtain authorization to activate Eloqua; verify schedule and launch. Check daily saved Registration Tracking Report / Scheduled Reports for correct event and cadence.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g1-i5"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s10",
      "number": 10,
      "title": "Outlook calendar handoff",
      "phase": "Launch and calendar handoff",
      "timing": "After setup, before the first send where practical",
      "owners": [
        "setup"
      ],
      "schedule": {
        "kind": "text",
        "days": null,
        "label": "After setup, before the first send where practical",
        "reason": "This handoff is not a fixed offset from the event date."
      },
      "schedules": [
        {
          "kind": "text",
          "days": null,
          "label": "After setup, before the first send where practical",
          "reason": "This handoff is not a fixed offset from the event date."
        }
      ],
      "groups": [
        {
          "owners": [
            "setup"
          ],
          "items": [
            {
              "text": "Prepare one copy-ready Outlook Copilot instruction email to the designated setup owner; send only when authorized. Personal webinar appointment Busy, actual start/end + join link and 15-minute alarm; separate 5-minute Free reminders day before and morning of webinar.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s10-g1-i1"
            },
            {
              "text": "Create separate five-minute Free reminders to schedule Teams QA with the live producer five calendar days before the webinar and the technical QA reviewer four days before. Move weekend or holiday reminders to the preceding business day and keep producer QA first.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s10-g1-i2"
            },
            {
              "text": "Add Cvent reminder checks one day before each scheduled send and +5 minutes after; Eloqua checks one day before each send and +1 hour after. Use actual dates/times and time zone; prechecks on business days, flag weekend/holiday coverage for actual sends.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s10-g1-i3"
            },
            {
              "text": "Add next-day morning recording/approval check, follow-up send check, replay cutoff and survey close checks. Include title, platform, admin link, owner; update existing entries rather than duplicating. Keep unconfirmed send times TBD.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s10-g1-i4"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s11",
      "number": 11,
      "title": "Rehearsal and final readiness",
      "phase": "Rehearsal, live event and closeout",
      "timing": "3 business days and 1–2 business days before",
      "owners": [
        "producer",
        "setup",
        "qa"
      ],
      "schedule": {
        "kind": "business",
        "days": -3,
        "label": "Rehearsal 3 business days before",
        "reason": "The section says 3 business days before. Weekends are skipped.",
        "id": "rehearsal"
      },
      "schedules": [
        {
          "kind": "business",
          "days": -3,
          "label": "Rehearsal 3 business days before",
          "reason": "The section says 3 business days before. Weekends are skipped.",
          "id": "rehearsal"
        },
        {
          "kind": "business",
          "days": -1,
          "label": "Final QA 1 to 2 business days before",
          "reason": "The section says 1–2 business days before. The due date is the last business day before the event. Weekends are skipped.",
          "id": "qa"
        }
      ],
      "groups": [
        {
          "owners": [
            "producer",
            "setup",
            "qa"
          ],
          "items": [
            {
              "text": "Dry run, if there is one: register the speakers and moderators first, then Attendees → select them → Bulk action → Update session registration → add them to the dry run session. Add them as moderators on both sessions. Resources not required in dry run.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": -3,
                "label": "Rehearsal 3 business days before",
                "reason": "The section says 3 business days before. Weekends are skipped.",
                "id": "rehearsal"
              },
              "scheduleId": "rehearsal",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s11-g1-i1"
            },
            {
              "text": "Load PDF slides, background and stock content; test AV, slide control, recording, backup, join, Q&A, polls and evaluation. Try alternate browser/private window and check VPN if access fails.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": -3,
                "label": "Rehearsal 3 business days before",
                "reason": "The section says 3 business days before. Weekends are skipped.",
                "id": "rehearsal"
              },
              "scheduleId": "rehearsal",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s11-g1-i2"
            },
            {
              "text": "Setup owner and live producer complete final end-to-end QA: registration/confirmation/calendar, reminders, join, survey, follow-up preview/replay destination; verify links, dates, audience, support/run of show. Retest changes; obtain final broadcast go/no-go from the technical QA reviewer or designated approver.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": -1,
                "label": "Final QA 1 to 2 business days before",
                "reason": "The section says 1–2 business days before. The due date is the last business day before the event. Weekends are skipped.",
                "id": "qa"
              },
              "scheduleId": "qa",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s11-g1-i3"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s12",
      "number": 12,
      "title": "Webinar day and next-day follow-up",
      "phase": "Rehearsal, live event and closeout",
      "timing": "Day before, event day, next day",
      "owners": [
        "producer",
        "setup"
      ],
      "schedule": {
        "kind": "calendar",
        "days": -1,
        "label": "Day before",
        "reason": "The section covers the day before the webinar.",
        "id": "eve"
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -1,
          "label": "Day before",
          "reason": "The section covers the day before the webinar.",
          "id": "eve"
        },
        {
          "kind": "calendar",
          "days": 0,
          "label": "Event day",
          "reason": "The section covers webinar day.",
          "id": "day"
        },
        {
          "kind": "calendar",
          "days": 1,
          "label": "Next day",
          "reason": "The next-morning follow-up is the calendar day after the webinar.",
          "id": "next"
        }
      ],
      "groups": [
        {
          "owners": [
            "producer",
            "setup"
          ],
          "items": [
            {
              "text": "Verify actual Cvent day-before and one-hour reminder sends (+5 min) and each Eloqua invite (+1 hr); use reports/send history, not schedule alone.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": -1,
                "label": "Day before",
                "reason": "The section covers the day before the webinar.",
                "id": "eve"
              },
              "scheduleId": "eve",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s12-g1-i1"
            },
            {
              "text": "The live producer joins Studio at the time agreed in the run of show. Verify AV, permissions and backups, then manage the broadcast, engagement and survey prompt. Confirm the stream ended.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": 0,
                "label": "Event day",
                "reason": "The section covers webinar day.",
                "id": "day"
              },
              "scheduleId": "day",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s12-g1-i2"
            },
            {
              "text": "Send authorized follow-up test to the live producer on webinar day; after recording is ready, the live producer verifies playback as eligible attendee and retrieves recording for accessibility. Route unanswered Q&A.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": 0,
                "label": "Event day",
                "reason": "The section covers webinar day.",
                "id": "day"
              },
              "scheduleId": "day",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s12-g1-i3"
            },
            {
              "text": "Next morning: verify recording, evaluation, resource URLs and marketer/MarCom approval; release approved follow-up at confirmed time. Reports → Reports → Report Templates → Email Overview → Custom: Sent, Pending, Message Accepted, Undeliverable; Sent Email Details for actual timestamp.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": 1,
                "label": "Next day",
                "reason": "The next-morning follow-up is the calendar day after the webinar.",
                "id": "next"
              },
              "scheduleId": "next",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s12-g1-i4"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    },
    {
      "id": "s13",
      "number": 13,
      "title": "Reporting and closure",
      "phase": "Rehearsal, live event and closeout",
      "timing": "Next business day; replay and survey cutoff",
      "owners": [
        "setup",
        "producer"
      ],
      "schedule": {
        "kind": "business",
        "days": 1,
        "label": "Next business day",
        "reason": "Reporting is the next business day. Weekends are skipped.",
        "id": "after"
      },
      "schedules": [
        {
          "kind": "business",
          "days": 1,
          "label": "Next business day",
          "reason": "Reporting is the next business day. Weekends are skipped.",
          "id": "after"
        },
        {
          "kind": "calendar",
          "days": 30,
          "label": "Replay cutoff 30 days after",
          "reason": "The section verifies the approved 30-day replay cutoff. Survey close is one calendar month and is recorded with that check.",
          "id": "replay"
        }
      ],
      "groups": [
        {
          "owners": [
            "setup",
            "producer"
          ],
          "items": [
            {
              "text": "Run saved Registration Tracking Report and registration history; group by Reference ID, map Marketing → Weblinks/Claravine placements, reconcile counts; show untagged and test records explicitly. Verify Scheduled Reports.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": 1,
                "label": "Next business day",
                "reason": "Reporting is the next business day. Weekends are skipped.",
                "id": "after"
              },
              "scheduleId": "after",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s13-g1-i1"
            },
            {
              "text": "Agenda → Session Overview / attendance report: attendance, live/on-demand views, time spent, engagement; Surveys → Feedback Surveys: response counts and chapter-level metrics. Keep check-ins, attendees and views distinct.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": 1,
                "label": "Next business day",
                "reason": "Reporting is the next business day. Weekends are skipped.",
                "id": "after"
              },
              "scheduleId": "after",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s13-g1-i2"
            },
            {
              "text": "Share aggregate stakeholder results, source percentages, reporting date, limitations, replay cutoff and actions. If requested, .emltpl draft; no recipients unless supplied. Hand checklist and template-change tracker to the live producer for SharePoint.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": 1,
                "label": "Next business day",
                "reason": "Reporting is the next business day. Weekends are skipped.",
                "id": "after"
              },
              "scheduleId": "after",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s13-g1-i3"
            },
            {
              "text": "At approved 30-day replay cutoff and one-calendar-month survey close, verify intended access closure with owner. Record evidence and unresolved items.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": 30,
                "label": "Replay cutoff 30 days after",
                "reason": "The section verifies the approved 30-day replay cutoff. Survey close is one calendar month and is recorded with that check.",
                "id": "replay"
              },
              "scheduleId": "replay",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s13-g1-i4"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    }
  ],
  "decisionsTitle": "",
  "decisionsHint": "",
  "decisions": [],
  "approvalsNote": "Record actual approval dates and evidence. Unchecked items stay open unless marked N/A with a reason.",
  "milestones": [
    {
      "id": "workflow",
      "label": "Initial workflow QA",
      "owner": "Setup owner + live producer"
    },
    {
      "id": "technical",
      "label": "Technical QA / registration go-no-go",
      "owner": "Technical QA reviewer"
    },
    {
      "id": "promo",
      "label": "Promotional send approval",
      "owner": "Marketer / campaign owner"
    },
    {
      "id": "broadcast",
      "label": "Broadcast go-no-go",
      "owner": "Designated broadcast approver"
    },
    {
      "id": "recording",
      "label": "Recording readiness / replay cutoff",
      "owner": "Live producer"
    },
    {
      "id": "followup",
      "label": "Follow-up release",
      "owner": "Marketer + MarCom"
    },
    {
      "id": "survey",
      "label": "Survey close / reporting",
      "owner": "Setup owner"
    }
  ]
};
})(typeof globalThis !== "undefined" ? globalThis : this);
