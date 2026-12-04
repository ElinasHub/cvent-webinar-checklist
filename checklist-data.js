/* Generated from checklist-source.md by scripts/build-data.mjs.
   Re-run the script after editing the source. Do not hand-edit item wording. */
(function (root) {
  root.CHECKLIST = {
  "ownersLine": "Owners: Elina + Lisa",
  "roles": [
    {
      "title": "Requester / webinar owner",
      "text": "Provides the completed brief, campaign and project details, speaker materials and event decisions. Approves the public title, copy and attendee experience."
    },
    {
      "title": "Elina / Marketing Operations",
      "text": "Checks the brief, submits the request, configures Cvent, builds and tests emails and registration, coordinates approvals, and compiles reporting."
    },
    {
      "title": "Lisa / webinar producer",
      "text": "Confirms Studio and moderator setup, leads rehearsal and live production, verifies the recording and replay, and coordinates post-event actions."
    },
    {
      "title": "Campaign and tracking owners",
      "text": "Supply Salesforce and Eloqua campaign values and Claravine tracking. Confirm launch, promotion and follow-up dates and resource URLs."
    },
    {
      "title": "Speakers and moderators",
      "text": "Provide or approve presenter materials, test access, attend rehearsal, and carry out their assigned live roles."
    },
    {
      "title": "Final approver",
      "text": "Confirm the named go/no-go owner before registration opens and before the broadcast."
    }
  ],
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
      "title": "Submit the meeting request",
      "schedule": {
        "kind": "calendar",
        "days": -49,
        "label": "7 weeks before",
        "reason": "Stated on the section: target 7 weeks before."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -49,
          "label": "7 weeks before",
          "reason": "Stated on the section: target 7 weeks before."
        }
      ],
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Open the HIS Standard Meeting Request Form. Enter HIS, USAC, the appropriate Quality or CDI Innovation category, requester name/email, English, the approved external title, Virtual, United States and the Airtable project name.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [
                {
                  "label": "Open request form",
                  "url": "https://web.cvent.com/p/673ca1de-3181-487a-8693-c8949ac51c22/meetings_management/874c17a9-ba83-4d67-8b37-2a5451a997a2?goToSMMFormId=874c17a9-ba83-4d67-8b37-2a5451a997a2"
                }
              ],
              "id": "s1-g1-i1"
            },
            {
              "text": "Enter the Salesforce L5 tactic name and ID and the Eloqua campaign name from their respective briefing fields. Select Online Event/Webinar as Lead Source – Most Recent. Confirm any discrepancy in campaign naming with Marketing Ops.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i2"
            },
            {
              "text": "Enter Email 1 (first promo) → Send date as Campaign launch date. Use the approved launch time if supplied. Enter the session start and end from the brief, select Eastern [US & Canada], and enter the long description. Verify Cvent and External.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i3"
            },
            {
              "text": "Select Next Page. Set webinar type to Live and choose the duration matching the start and end times. Select OnDemand Yes for 30 days, Webinar series No, No captions or translations are needed for this event, and 250–500 anticipated attendees for U.S. webinars.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i4"
            },
            {
              "text": "Elina submits the form and opens Cvent Events. Open the matching title and date from Events, or use the request's event link if available. Record the event code. Confirm that the overview offers Set up event.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s1-g1-i5"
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
      "title": "Apply the template for the webinar type",
      "schedule": {
        "kind": "calendar",
        "days": -42,
        "label": "6 weeks before",
        "reason": "Stated on the section: target 6 weeks before."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -42,
          "label": "6 weeks before",
          "reason": "Stated on the section: target 6 weeks before."
        }
      ],
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "From the submitted event's Overview, select Set up event → Use template. Filter Template category to HIS Templates. Leave Event Category unset so both U.S. templates appear under Meeting.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i1"
            },
            {
              "text": "In New event, verify the selected source says EVENT TEMPLATE and shows the template for the webinar type. Enter or confirm the new title, session date, both times and Eastern time zone. The template wizard can supply a placeholder title and schedule.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i2"
            },
            {
              "text": "Verify Meeting, Virtual, English, USA, HIS, USAC, External and Cvent. Verify the planner and set Planner Email to hiswebinars@solventum.com. The template wizard displayed Lisa Paulenich and this mailbox as defaults when checked.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i3"
            },
            {
              "text": "Review the email and Attendee Hub notification settings. Use manual during setup and testing. Select Create event and wait for processing. Verify the event code and meeting-request link on Overview so you can confirm the submitted record was configured.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i4"
            },
            {
              "text": "Open Details → Event Features. Verify Registration, Website, Speakers, Agenda, Attendee Hub and Surveys are enabled. Record approved template deviations in the template-change tracker.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i5"
            },
            {
              "text": "Open Details → Event Information and review the long description and event metadata. Compare the campaign fields, Airtable project and category to the submitted request and brief.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i6"
            },
            {
              "text": "Review Integrations if the brief calls for one. Both compared Quality events displayed No integrations found.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s2-g1-i7"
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
      "title": "Build the website and registration process",
      "schedule": {
        "kind": "calendar",
        "days": -28,
        "label": "4 weeks before",
        "reason": "Stated on the section: target 4 weeks before."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -28,
          "label": "4 weeks before",
          "reason": "Stated on the section: target 4 weeks before."
        }
      ],
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Open Website → Site Designer. In the page selector, preview the landing page and edit the widgets that carry the public title, date/time, description, images, presenter content and Register CTA. Preserve approved branding and layout. Confirm the CTA enters this event's registration path. In Summary, check the month-specific registration headline separately from the event title and date.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i1"
            },
            {
              "text": "In Details → Registration Types, verify No Registration Type and Approved Virtual attendees. In Registration → Admission Items, verify Event Registration. The Quality template supplied both types and Unlimited capacity. Verify the actual deadline. Both Quality events showed a cutoff one minute before the end. Change eligibility, capacity or cutoff when the approved brief calls for it.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i2"
            },
            {
              "text": "Under Registration → Registration Process, open the registration designer. Review Register now and Confirmation pages, required attendee fields, consent language, routing, confirmation instructions and applicable links. Save and preview the pages.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i3"
            },
            {
              "text": "In Marketing → Weblinks → Create link, choose Registration and set the approved Claravine code as the Cvent Reference ID. Create and test a link for each approved placement.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i4"
            },
            {
              "text": "Run a test registration through the new link. Check the confirmation page, email, calendar link, session access and registration record. Have stakeholders approve the site before opening registration and sharing the link.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s3-g1-i5"
            },
            {
              "text": "Confirm the test registration records the expected Cvent Reference ID.",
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
      "title": "Configure speakers, session and Attendee Hub",
      "schedule": {
        "kind": "calendar",
        "days": -28,
        "label": "4 weeks before",
        "reason": "Stated on the section: target 4 weeks before."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -28,
          "label": "4 weeks before",
          "reason": "Stated on the section: target 4 weeks before."
        }
      ],
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Go to Speakers → Speaker List. Add the speakers from the briefing and enter name, approved email, title, company, biography and headshot. Verify category and Display to Attendees. Review how speaker cards render. Send the approved presenter instructions and access link.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i1"
            },
            {
              "text": "Go to Agenda → Session List. Create an Included Virtual session if the template has none. The fresh Quality template had zero sessions. Set the approved session title, date, start and end, long description, How to Join instructions and Included availability. Set Display on agenda to Yes and assign each speaker. Save, reopen and check the actual session times. Cvent stores event and session times independently.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i2"
            },
            {
              "text": "Open Agenda → Session List → webinar session → Video Settings → Edit. Use Live → Live stream → Studio → Cvent Video Player. Set \"Do you want to record this session?\" to Yes and \"Recording availability after session is over\" to \"Available as an on-demand video.\" Enable recording and on-demand replay. In the session's Attendee Hub tab, assign the named moderators and verify Video host and Audience engagement permissions.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i3"
            },
            {
              "text": "Record the replay cutoff date (30 days) and its owner. Use the Archive Date if the whole Hub can close then; otherwise add a day-30 task to turn off replay.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g1-i4"
            }
          ]
        },
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Open Attendee Hub → Website and App and review the attendee session page, links, resource visibility and access. Add approved PDFs or resource links from the brief. Configure polls and Q&A when called for. Confirm the poll controls and visibility during rehearsal. Verify Hub access as an attendee and make the intended surfaces live after approval.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s4-g2-i1"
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
      "title": "Configure Cvent emails and optional certificates",
      "schedule": {
        "kind": "calendar",
        "days": -21,
        "label": "3 weeks before",
        "reason": "Stated on the section: target 3 weeks before."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -21,
          "label": "3 weeks before",
          "reason": "Stated on the section: target 3 weeks before."
        }
      ],
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Go to Email → Event Emails. Review registration confirmation, cancellation confirmation, the day-before reminder and the day-of reminder. Check the From and Reply-To fields against hiswebinars@solventum.com. Update subject, body, title, dates, data tags, registration or join CTAs and any calendar link.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i1"
            },
            {
              "text": "Treat the registration confirmation as the thank-you-for-signing-up email unless a separate email is specified. Preview and send an approved test to verify the recipient experience.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i2"
            },
            {
              "text": "Create the calendar invitation email if required. The Quality template did not include the reference webinar's custom calendar email or its all-registrants follow-up.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i3"
            },
            {
              "text": "Prepare one Cvent follow-up for all accepted registrants, including attendees and no-shows. Use the December 3 webinar's all-registrants follow-up as a reference. Verify the audience, recording CTA, evaluation CTA eligibility and the final tracked resource URL from the separate follow-up ticket. Add the approved resource name and description. Set the approved next-day send date/time after confirming recording readiness. Use TBD when the send date is awaiting approval.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i4"
            },
            {
              "text": "If the brief requires a certificate, use Attendees → Badges and Certificates. Configure the certificate, enable self-printing for the intended attendee registration type, verify attendance eligibility, add the certificate link to the follow-up and download it as a test attendee.",
              "showWhen": "certificates-yes",
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i5"
            },
            {
              "text": "Check active vs. manual send settings, time zone, dates, audience and competing sends. Schedule approved communications after testing.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s5-g1-i6"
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
      "title": "Coordinate Eloqua invites and calendar",
      "schedule": {
        "kind": "calendar",
        "days": -21,
        "label": "Invitations 3 weeks before",
        "reason": "Stated on the section: invitations 3 weeks before.",
        "id": "invitations"
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -21,
          "label": "Invitations 3 weeks before",
          "reason": "Stated on the section: invitations 3 weeks before.",
          "id": "invitations"
        },
        {
          "kind": "calendar",
          "days": -14,
          "label": "Calendar 2 weeks before",
          "reason": "Stated on the section: calendar 2 weeks before.",
          "id": "calendar"
        }
      ],
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Build and get approval for all three Eloqua promo emails. Use each approved send date, subject, preview text and tracked registration URL. Confirm Email 1 aligns to the Cvent campaign launch date.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": -21,
                "label": "Invitations 3 weeks before",
                "reason": "Stated on the section: invitations 3 weeks before.",
                "id": "invitations"
              },
              "scheduleId": "invitations",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i1"
            },
            {
              "text": "Use the briefing's short description for the calendar invitation. Confirm the date, ET time, join instructions and attendee access. If the brief calls for a calendar invite, include later registrants via the approved registration/calendar workflow.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": -14,
                "label": "Calendar 2 weeks before",
                "reason": "Stated on the section: calendar 2 weeks before.",
                "id": "calendar"
              },
              "scheduleId": "calendar",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s6-g1-i2"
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
      "title": "Configure the during-webinar evaluation",
      "schedule": {
        "kind": "calendar",
        "days": -10,
        "label": "10 days before",
        "reason": "Stated on the section: target 10 days before."
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": -10,
          "label": "10 days before",
          "reason": "Stated on the section: target 10 days before."
        }
      ],
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Go to Surveys → Feedback Surveys. Open the webinar evaluation or create one if needed. For a Session Feedback survey, set Session Registrants and Always, associate the live session, and check any automatic close date. For a General Event Feedback survey, set Event Registrants and check the opening rules. Review the questions in Survey Designer, then save and activate the survey. Verify the evaluation link in the Cvent follow-up.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s7-g1-i1"
            },
            {
              "text": "Check the survey header for old dates, then publish.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s7-g1-i2"
            }
          ]
        },
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Agree on when the moderator will prompt the evaluation during the live session and where to share the link. Test the link with a registered attendee and a registrant who did not attend. Submit a test response and confirm it appears in Cvent.",
              "showWhen": null,
              "schedule": null,
              "scheduleId": null,
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s7-g2-i1"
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
      "title": "Rehearse and complete final QA",
      "schedule": {
        "kind": "business",
        "days": -3,
        "label": "Rehearsal 3 business days before",
        "reason": "Stated on the section: rehearsal 3 business days before. Weekends are skipped.",
        "id": "rehearsal"
      },
      "schedules": [
        {
          "kind": "business",
          "days": -3,
          "label": "Rehearsal 3 business days before",
          "reason": "Stated on the section: rehearsal 3 business days before. Weekends are skipped.",
          "id": "rehearsal"
        },
        {
          "kind": "business",
          "days": -1,
          "label": "Final QA 1 to 2 business days before",
          "reason": "Stated on the section: final QA 1 to 2 business days before. The due date is the last business day before the event. Weekends are skipped.",
          "id": "qa"
        }
      ],
      "groups": [
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Create the dry-run session under Agenda → Session List and keep it out of the public agenda. Add testers and rehearsal participants, configure their host and presenter permissions, and share rehearsal access.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": -3,
                "label": "Rehearsal 3 business days before",
                "reason": "Stated on the section: rehearsal 3 business days before. Weekends are skipped.",
                "id": "rehearsal"
              },
              "scheduleId": "rehearsal",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i1"
            },
            {
              "text": "In Studio, load slides, background and stock content. Verify microphones, cameras, slide control, recording, backup arrangements, attendee join experience, Q&A, polls and the evaluation. If access fails, test an alternate browser or private window and check whether VPN interferes.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": -3,
                "label": "Rehearsal 3 business days before",
                "reason": "Stated on the section: rehearsal 3 business days before. Weekends are skipped.",
                "id": "rehearsal"
              },
              "scheduleId": "rehearsal",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g1-i2"
            }
          ]
        },
        {
          "owner": "Elina and Lisa",
          "items": [
            {
              "text": "QA the webinar set up from end to end before broadcast. Run the attendee journey from tracked registration through confirmation, calendar, reminder, live join and survey. Verify the replay configuration (not test playback) and preview the follow-up. Verify all event and session dates, URLs, sender and audience settings. Confirm owners, support contacts, run of show, readiness and final go/no-go authority. Retest changed settings.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": -1,
                "label": "Final QA 1 to 2 business days before",
                "reason": "Stated on the section: final QA 1 to 2 business days before. The due date is the last business day before the event. Weekends are skipped.",
                "id": "qa"
              },
              "scheduleId": "qa",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s8-g2-i1"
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
      "title": "Run the webinar and close out",
      "schedule": {
        "kind": "calendar",
        "days": 0,
        "label": "Webinar day",
        "reason": "Stated on the section: webinar day.",
        "id": "day"
      },
      "schedules": [
        {
          "kind": "calendar",
          "days": 0,
          "label": "Webinar day",
          "reason": "Stated on the section: webinar day.",
          "id": "day"
        },
        {
          "kind": "business",
          "days": 1,
          "label": "Next business day",
          "reason": "Stated on the section: the next business day. Weekends are skipped.",
          "id": "after"
        },
        {
          "kind": "calendar",
          "days": 30,
          "label": "30 days after the event",
          "reason": "Turn off replay access 30 calendar days after the event.",
          "id": "replay"
        }
      ],
      "groups": [
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Join Studio 30 minutes early. Verify access, AV, slides, permissions and backups. Check reminder delivery, start the stream, manage presenters and engagement, launch any approved polls and prompt the evaluation while live. Stop the stream and confirm the broadcast ended.",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": 0,
                "label": "Webinar day",
                "reason": "Stated on the section: webinar day.",
                "id": "day"
              },
              "scheduleId": "day",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g1-i1"
            }
          ]
        },
        {
          "owner": "Elina and Lisa",
          "items": [
            {
              "text": "Review and publish the approved recording. Test the attendee replay link and confirm the 30-day availability. Verify the recording before releasing the approved next-day Cvent follow-up. Route unanswered Q&A.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": 1,
                "label": "Next business day",
                "reason": "Stated on the section: the next business day. Weekends are skipped.",
                "id": "after"
              },
              "scheduleId": "after",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g2-i1"
            },
            {
              "text": "Turn off replay access (or confirm the Archive Date closed it).",
              "showWhen": null,
              "schedule": {
                "kind": "calendar",
                "days": 30,
                "label": "30 days after the event",
                "reason": "Turn off replay access 30 calendar days after the event.",
                "id": "replay"
              },
              "scheduleId": "replay",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g2-i2"
            }
          ]
        },
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Check Email Overview for sent, pending, accepted and undeliverable counts for the follow-up.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": 1,
                "label": "Next business day",
                "reason": "Stated on the section: the next business day. Weekends are skipped.",
                "id": "after"
              },
              "scheduleId": "after",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g3-i1"
            },
            {
              "text": "Run the saved reports for this webinar's series: Claravine registration tracking, session attendance and registration history, and session feedback. Group registrations by Cvent Reference ID, map them to Claravine placements, and reconcile totals, including blanks and test records. Verify filters and schedules. Compile registration, attendance, engagement, replay and survey results, and share closeout actions and the replay closure date.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": 1,
                "label": "Next business day",
                "reason": "Stated on the section: the next business day. Weekends are skipped.",
                "id": "after"
              },
              "scheduleId": "after",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g3-i2"
            },
            {
              "text": "Hand the master checklist and template-change tracker to Lisa for the agreed SharePoint folder.",
              "showWhen": null,
              "schedule": {
                "kind": "business",
                "days": 1,
                "label": "Next business day",
                "reason": "Stated on the section: the next business day. Weekends are skipped.",
                "id": "after"
              },
              "scheduleId": "after",
              "subs": null,
              "sources": [],
              "actions": [],
              "id": "s9-g3-i3"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    }
  ],
  "decisionsTitle": "Decisions to confirm",
  "decisionsHint": "Each decision has a free-text answer field.",
  "decisions": [
    {
      "text": "Confirm owner  Replay and upcoming webinar CTA destinations. For each CTA, specify the exact destination to use. For example, choose the new event's Cvent registration page for an upcoming webinar or its Attendee Hub session page for the replay. Confirm who supplies the final link and when.",
      "sources": [],
      "id": "d1"
    },
    {
      "text": "Confirm owner  Final go/no-go owner. Confirm who approves opening registration and who confirms readiness to broadcast.",
      "sources": [],
      "id": "d2"
    }
  ]
};
})(typeof globalThis !== "undefined" ? globalThis : this);
