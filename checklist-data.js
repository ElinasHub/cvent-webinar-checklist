/* Generated from checklist-source.md by scripts/build-data.mjs.
   Re-run the script after editing the source. Do not hand-edit item wording. */
(function (root) {
  root.CHECKLIST = {
  "ownersLine": "Owners: Elina + Lisa",
  "sections": [
    {
      "id": "s1",
      "number": 1,
      "title": "Submit the meeting request",
      "schedule": {
        "kind": "calendar",
        "days": -49,
        "label": "7 weeks before",
        "reason": "The meeting request starts the setup, about a week before the event is built."
      },
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Open the HIS Standard Meeting Request Form and submit it for this webinar. In Business information select HIS - Health Information Systems and the area from the brief. In Requester information enter the requester's name and email. In Technical configurations select the language, enter the public title, and choose Virtual. In Program specifics enter the audience country, lead source, Salesforce L5 tactic name and ID, and Eloqua campaign name. Enter the launch date, session start and end, time zone, and description. Set Platform Used to Cvent and the event to External.",
              "showWhen": null,
              "subs": null,
              "sources": [
                {
                  "label": "HIS Standard Meeting Request Form | Cvent",
                  "url": "https://web.cvent.com/p/673ca1de-3181-487a-8693-c8949ac51c22/meetings_management/874c17a9-ba83-4d67-8b37-2a5451a997a2?goToSMMFormId=874c17a9-ba83-4d67-8b37-2a5451a997a2"
                }
              ],
              "id": "s1-g1-i1"
            },
            {
              "text": "In Webinar details, select Live and enter this program's duration, replay window, series status, captions, and attendance. Finish the submission, then open the request in Cvent and use Links for the event.",
              "showWhen": null,
              "subs": null,
              "sources": [
                {
                  "label": "Reference webinar | Cvent",
                  "url": "https://events.app.cvent.com/events/home?evtstub=30351f35-2110-420f-b12c-771191112eb7"
                }
              ],
              "id": "s1-g1-i2"
            }
          ]
        }
      ],
      "notes": [
        {
          "text": "Tip (not a checkbox): The meeting form defaults to Central. For an Eastern schedule, set Eastern [US & Canada].",
          "sources": [],
          "id": "s1-note1"
        },
        {
          "text": "Tip (not a checkbox): Check the Salesforce name and ID by their field labels. A past request had those two values swapped.",
          "sources": [],
          "id": "s1-note2"
        },
        {
          "text": "Tip (not a checkbox): Do not copy duration or attendance from an older request. One past request used 1.5 hours, 30 days on demand, and an attendance range.",
          "sources": [],
          "id": "s1-note3"
        },
        {
          "text": "Tip (not a checkbox): For a rehearsal only, prefix the title with TEST, use future dates and approved test campaign values, invite only internal testers, and keep the event out of production promotion.",
          "sources": [],
          "id": "s1-note4"
        }
      ],
      "troubleshooting": null
    },
    {
      "id": "s2",
      "number": 2,
      "title": "Create the event: approximately six weeks before",
      "schedule": {
        "kind": "calendar",
        "days": -42,
        "label": "6 weeks before",
        "reason": "Stated on the section: approximately six weeks before the event."
      },
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Open the event linked from the meeting request, or create it from the request. If Create Event is missing, ask the planner who owns the request to create or link the event.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s2-g1-i1"
            },
            {
              "text": "Apply the approved Quality webinar template when creating the event. If the list is ambiguous, confirm the name with the planner. If an event already exists, see which template it used before you create a duplicate.",
              "showWhen": null,
              "subs": null,
              "sources": [
                {
                  "label": "Reference webinar | Cvent",
                  "url": "https://events.app.cvent.com/events/home?evtstub=30351f35-2110-420f-b12c-771191112eb7"
                }
              ],
              "id": "s2-g1-i2"
            },
            {
              "text": "When applying the template, select hiswebinars@solventum.com as the email sender. Otherwise, each email may need to be updated manually.",
              "showWhen": null,
              "subs": null,
              "sources": [
                {
                  "label": "Lisa Paulenich in chat | Teams",
                  "url": "https://teams.microsoft.com/l/message/19:37a7cf9be10e459ba2ff68bf21f3e9d3@thread.v2/1796308147230?context=%7B%22contextType%22:%22chat%22%7D"
                }
              ],
              "id": "s2-g1-i3"
            },
            {
              "text": "Open Details -> Event Information and enter the public title, description, virtual format, language, dates, time zone, archive date, and planner contact. Record the event code and the Cvent admin URL.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s2-g1-i4"
            },
            {
              "text": "Open Details -> Event Features and turn on Registration, Website, Speakers, Agenda, Attendee Hub, and Surveys.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s2-g1-i5"
            },
            {
              "text": "Record any changes made to the standard template in the template-change tracker.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s2-g1-i6"
            }
          ]
        }
      ],
      "notes": [
        {
          "text": "Tip (not a checkbox): Keep the title, date, and time on Cvent's dynamic fields. Avoid typing over them, because later edits may not update everywhere.",
          "sources": [
            {
              "label": "Lisa Paulenich in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:37a7cf9be10e459ba2ff68bf21f3e9d3@thread.v2/1796308147230?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s2-note1"
        }
      ],
      "troubleshooting": null
    },
    {
      "id": "s3",
      "number": 3,
      "title": "Webinar description and content",
      "schedule": {
        "kind": "calendar",
        "days": -35,
        "label": "5 weeks before",
        "reason": "Inferred from checklist order: description and content follow event creation and come before the registration page is built."
      },
      "groups": [
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Provide the final webinar-specific description.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s3-g1-i1"
            },
            {
              "text": "Keep the webinar-specific content to approximately 602 characters when the standard joining instructions will also be included.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s3-g1-i2"
            }
          ]
        },
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Add the standard How to Join the Webinar instructions.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s3-g2-i1"
            }
          ]
        }
      ],
      "notes": [
        {
          "text": "Tip (not a checkbox): Line breaks may increase the Cvent character count. The internal guideline is about 602 characters for webinar content, about 298 for joining instructions, and about 900 total.",
          "sources": [
            {
              "label": "Lisa Paulenich in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:37a7cf9be10e459ba2ff68bf21f3e9d3@thread.v2/1794229673578?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s3-note1"
        },
        {
          "text": "Tip (not a checkbox): Keep the description in the main event record. Do not maintain a separate copy in Site Designer.",
          "sources": [
            {
              "label": "Kathryn Hallgren in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:970d488d-a827-493a-9bad-a21eaa90af37_b587f611-9611-4034-9de3-13c9023f71c2@unq.gbl.spaces/1793627585513?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s3-note2"
        }
      ],
      "troubleshooting": null
    },
    {
      "id": "s4",
      "number": 4,
      "title": "Registration, website, speakers, and session",
      "schedule": {
        "kind": "calendar",
        "days": -28,
        "label": "4 weeks before",
        "reason": "Inferred from checklist order: registration, website, speakers, and the session follow the description and come before emails."
      },
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Under Registration -> Admission Items, set the registration deadline, capacity, and registration types.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i1"
            },
            {
              "text": "Under Registration -> Registration Process, open Site Designer and set the Register now and Confirmation pages, including required fields and consent text.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i2"
            },
            {
              "text": "Under Marketing -> Weblinks, create a tracked registration link for each approved campaign placement.",
              "showWhen": null,
              "subs": null,
              "sources": [
                {
                  "label": "Reference webinar | Cvent",
                  "url": "https://events.app.cvent.com/events/home?evtstub=30351f35-2110-420f-b12c-771191112eb7"
                }
              ],
              "id": "s4-g1-i3"
            },
            {
              "text": "Under Speakers -> Speaker List, add or update each speaker's name, email, title, company, bio, and headshot, and set Display to Attendees when they should be visible.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i4"
            },
            {
              "text": "Send each speaker the correct presenter access information.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i5"
            },
            {
              "text": "Under Agenda -> Session List, add or update one Included virtual session with the approved public title, start and end, description, and How to Join instructions. Set Display on agenda to Yes and assign the speakers.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i6"
            },
            {
              "text": "Under the session Video Settings, choose Live -> Live stream -> Studio -> Cvent Video Player. Turn recording on when a replay is required, and set when attendees can watch it.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i7"
            },
            {
              "text": "Under the session Attendee Hub tab, add the live-event moderators and assign Video host and Audience engagement permissions.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i8"
            },
            {
              "text": "Engagement: Add this webinar's poll questions to the session. Confirm the poll setup path in Cvent.",
              "showWhen": "polls",
              "subs": null,
              "sources": [],
              "id": "s4-g1-i9"
            },
            {
              "text": "Submit a test registration from the new registration link.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g1-i10"
            }
          ]
        },
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Get the registration page approved by stakeholders.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s4-g2-i1"
            }
          ]
        }
      ],
      "notes": [
        {
          "text": "Tip (not a checkbox): Use the approved public title on the event, website, session, and emails. Do not leave a working title on the agenda.",
          "sources": [],
          "id": "s4-note1"
        },
        {
          "text": "Tip (not a checkbox): A past session was set to Not available as an on-demand video even though the follow-up promised a replay. Set replay here, and play it back before the replay email goes out.",
          "sources": [
            {
              "label": "Reference webinar | Cvent",
              "url": "https://events.app.cvent.com/events/home?evtstub=30351f35-2110-420f-b12c-771191112eb7"
            }
          ],
          "id": "s4-note2"
        },
        {
          "text": "Tip (not a checkbox): Mobile attendees may not see surveys, polls, and resources.",
          "sources": [
            {
              "label": "Kathryn Hallgren in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:e536569a2eac4a389c0773d31abc5466@thread.v2/1793106140096?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s4-note3"
        }
      ],
      "troubleshooting": null
    },
    {
      "id": "s5",
      "number": 5,
      "title": "Cvent emails",
      "schedule": {
        "kind": "calendar",
        "days": -21,
        "label": "3 weeks before",
        "reason": "Inferred from checklist order: Cvent and Eloqua emails follow registration and come before the calendar check."
      },
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Communications / Eloqua: Build 3 invitation emails and get approvals.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s5-g1-i1"
            },
            {
              "text": "Communications / Cvent: Build thank you for signing up email in Cvent and get it approved. One email to all who attended and did not attend.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s5-g1-i2"
            },
            {
              "text": "Open Email -> Event Emails and set up registration confirmation, cancellation confirmation, and the day-before and day-of reminders. Set From and Reply-To to hiswebinars@solventum.com.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s5-g1-i3"
            },
            {
              "text": "Set up the certificate of completion:",
              "showWhen": "certificates",
              "subs": [
                {
                  "text": "Create it under Attendees, then Badges and Certificates, or Certificates if that is the label in this account",
                  "showWhen": null,
                  "id": "s5-g1-i4-s1"
                },
                {
                  "text": "On the certificate Details tab, choose Edit and turn on self-printing for the attendee registration type only",
                  "showWhen": null,
                  "id": "s5-g1-i4-s2"
                },
                {
                  "text": "In the follow-up email, keep the certificate section and insert the certificate link",
                  "showWhen": null,
                  "id": "s5-g1-i4-s3"
                },
                {
                  "text": "Register as a test attendee and download the certificate",
                  "showWhen": null,
                  "id": "s5-g1-i4-s4"
                }
              ],
              "sources": [],
              "id": "s5-g1-i4"
            },
            {
              "text": "Remove any unused or empty content widgets.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s5-g1-i5"
            },
            {
              "text": "Send test copies to yourself and Lisa.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s5-g1-i6"
            },
            {
              "text": "Set the scheduled send dates and times.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s5-g1-i7"
            }
          ]
        }
      ],
      "notes": [
        {
          "text": "Tip (not a checkbox): Cvent's public help documents certificates under Attendees, then Badges and Certificates or Certificates, then Details and Self-Printing. If this account also stores the file as an Attendee Hub resource, confirm that upload path in Cvent.",
          "sources": [],
          "id": "s5-note1"
        },
        {
          "text": "Tip (not a checkbox): Write subject lines and headers so they say webinar, not event or program. Write the follow-up so it says future webinars rather than a future program.",
          "sources": [
            {
              "label": "Lisa Paulenich in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:5503662f04e74d00ba282a3479f2228a@thread.v2/1796320505994?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s5-note2"
        },
        {
          "text": "Tip (not a checkbox): The thank-you for signing up goes to Accepted Registrants with no additional filter, so attendees and no-shows are both included. It typically sends the next day at 10:00 AM ET. Use the approved resource name, URL, and Claravine CID. A past preview showed a different resource than the brief.",
          "sources": [
            {
              "label": "Webinar Briefing Workshop | Teams",
              "url": "https://teams.microsoft.com/l/message/19:meeting_ZmE1YWJiYmYtNGEyMS00OWU5LTg1MDQtMzdmZWI0OTc1OWMx@thread.v2/1795038639182?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s5-note3"
        }
      ],
      "troubleshooting": null
    },
    {
      "id": "s6",
      "number": 6,
      "title": "Calendar invitation",
      "schedule": {
        "kind": "calendar",
        "days": -14,
        "label": "2 weeks before",
        "reason": "Inferred from checklist order: the calendar invitation check follows email setup."
      },
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Send the calendar invite when the brief calls for one, and include people who register later.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s6-g1-i1"
            }
          ]
        }
      ],
      "notes": [
        {
          "text": "Tip (not a checkbox): Calendar files from the registration confirmation page or event emails include the session link. Downloads from Attendee Hub may omit it, so say how to join in the confirmation and reminder emails if that option stays visible.",
          "sources": [
            {
              "label": "Cvent Connect | Teams",
              "url": "https://teams.microsoft.com/l/message/19:meeting_MzQ1ZjliYjEtYTFjMS00N2RhLTgzNWUtYjQ1YjZlNjg5OWQx@thread.v2/1794949668106?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s6-note1"
        }
      ],
      "troubleshooting": null
    },
    {
      "id": "s7",
      "number": 7,
      "title": "Survey setup",
      "schedule": {
        "kind": "calendar",
        "days": -10,
        "label": "10 days before",
        "reason": "Inferred from checklist order: survey setup follows the calendar check and comes before Attendee Hub testing."
      },
      "groups": [
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Under Surveys -> Feedback Surveys, create or link this webinar's evaluation, turn it on, and set who can open it and when it is available.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s7-g1-i1"
            },
            {
              "text": "Submit a test survey response.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s7-g1-i2"
            }
          ]
        },
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Decide whether the survey should go to all registrants or attendees only.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s7-g2-i1"
            },
            {
              "text": "Approve the survey questions.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s7-g2-i2"
            }
          ]
        }
      ],
      "notes": [
        {
          "text": "Tip (not a checkbox): Check the Automatically closes on date. It can carry forward from the template and must be updated for each webinar.",
          "sources": [
            {
              "label": "Kathryn Hallgren in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:37a7cf9be10e459ba2ff68bf21f3e9d3@thread.v2/1796322615610?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s7-note1"
        },
        {
          "text": "Recommended default (note, not a checkbox): Use Registrants + Always Available when advance testing and access for all registrants are required. If only attendees should complete the survey, use separate attendee and no-show follow-up emails. The usual Cvent follow-up is still one thank-you to everyone who registered, attended or not, unless the brief says otherwise.",
          "sources": [
            {
              "label": "Lisa Paulenich in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:37a7cf9be10e459ba2ff68bf21f3e9d3@thread.v2/1796308147230?context=%7B%22contextType%22:%22chat%22%7D"
            },
            {
              "label": "Kathryn Hallgren in chat | Teams",
              "url": "https://teams.microsoft.com/l/message/19:37a7cf9be10e459ba2ff68bf21f3e9d3@thread.v2/1796322615610?context=%7B%22contextType%22:%22chat%22%7D"
            }
          ],
          "id": "s7-note2"
        }
      ],
      "troubleshooting": null
    },
    {
      "id": "s8",
      "number": 8,
      "title": "Final quality check: one to two business days before",
      "schedule": {
        "kind": "business",
        "days": -1,
        "label": "1 to 2 business days before",
        "reason": "Stated on the section: one to two business days before. The due date is the last business day before the event. Weekends are skipped."
      },
      "groups": [
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Website & App: Review final attendee and moderator experiences, including resources and survey.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s8-g1-i1"
            },
            {
              "text": "End-to-end QA: Complete final attendee QA, approve follow-up emails, resolve rehearsal issues, and retest changed content/settings.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s8-g1-i2"
            },
            {
              "text": "Final review: Hold final readiness review; confirm owners, run of show, support contacts, reminder schedules, and no unresolved launch-blocking issues.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s8-g1-i3"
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
      "title": "Rehearsal",
      "schedule": {
        "kind": "business",
        "days": -3,
        "label": "Before final QA (3 business days before)",
        "reason": "Targeted before the final quality check. Three business days before the event. Weekends are skipped."
      },
      "groups": [
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Session List: Create the dry-run test session; keep it out of the public attendee agenda.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i1"
            },
            {
              "text": "Studio: Configure dry-run Studio settings: upload session presentation PDF, stage background, and stock content.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i2"
            },
            {
              "text": "Attendee List: Register testers and rehearsal participants for the event.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i3"
            },
            {
              "text": "Attendee List: Add testers & rehearsal participants to the dry run session.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i4"
            },
            {
              "text": "Permissions: Assign dry-run moderator, host, and speaker permissions.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i5"
            },
            {
              "text": "Joining instructions: Share the appropriate joining link and instructions with rehearsal participants.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i6"
            },
            {
              "text": "Studio: Conduct rehearsal: verify assignments, permissions, slide control, microphones, cameras, video/audio, and engagement activities; confirm backup arrangements.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i7"
            },
            {
              "text": "Remind speakers to turn off VPN if it interferes with access.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i8"
            },
            {
              "text": "Have speakers test an alternate browser or incognito window if they cannot join.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s9-g1-i9"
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
      "title": "Webinar day",
      "schedule": {
        "kind": "calendar",
        "days": 0,
        "label": "Webinar day",
        "reason": "The event date."
      },
      "groups": [
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Production call: Join 30 minutes early; confirm presenter access, microphones, cameras, final content, permissions, and backup arrangements.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s10-g1-i1"
            },
            {
              "text": "Communications: Verify scheduled reminders and any selected day-of invitation; resolve delivery or attendee access issues.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s10-g1-i2"
            },
            {
              "text": "Studio: Start the stream at the agreed time.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s10-g1-i3"
            },
            {
              "text": "Studio: Manage stage, slides, videos, and speakers.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s10-g1-i4"
            },
            {
              "text": "Q&A: Monitor and manage Q&A; route unanswered questions for follow-up if Q&A is used.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s10-g1-i5"
            },
            {
              "text": "Polls: Launch polls and display results if used.",
              "showWhen": "polls",
              "subs": null,
              "sources": [],
              "id": "s10-g1-i6"
            },
            {
              "text": "Studio: Prompt the survey if applicable, close on the final slide, stop the stream, and confirm the broadcast has ended.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s10-g1-i7"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": {
        "title": "If an attendee cannot join (troubleshooting reference, not checkboxes)",
        "lines": [
          {
            "text": "Confirm the attendee used the registration email address.",
            "sources": []
          },
          {
            "text": "Confirm the email address and mobile number are correct if verification is required.",
            "sources": []
          },
          {
            "text": "Ask the attendee to turn off VPN.",
            "sources": []
          },
          {
            "text": "Ask them to try another supported browser or an incognito/private window.",
            "sources": []
          },
          {
            "text": "Ask whether a hospital or corporate firewall may be blocking Cvent.",
            "sources": []
          },
          {
            "text": "Capture the attendee's email address and exact error message for a Cvent support ticket.",
            "sources": []
          },
          {
            "text": "Recommend a desktop browser because mobile access may omit engagement tools.",
            "sources": [
              {
                "label": "Kathryn Hallgren in chat | Teams",
                "url": "https://teams.microsoft.com/l/message/19:e536569a2eac4a389c0773d31abc5466@thread.v2/1793106140096?context=%7B%22contextType%22:%22chat%22%7D"
              },
              {
                "label": "Kathryn Hallgren in chat | Teams",
                "url": "https://teams.microsoft.com/l/message/19:37a7cf9be10e459ba2ff68bf21f3e9d3@thread.v2/1796322615610?context=%7B%22contextType%22:%22chat%22%7D"
              }
            ]
          }
        ]
      }
    },
    {
      "id": "s11",
      "number": 11,
      "title": "Post-webinar",
      "schedule": {
        "kind": "business",
        "days": 1,
        "label": "Next business day",
        "reason": "Post-webinar work. The due date is the next business day. Weekends are skipped."
      },
      "groups": [
        {
          "owner": "Lisa",
          "items": [
            {
              "text": "Recording: Review recording; make approved updates and confirm on-demand access and availability before sharing replay links.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s11-g1-i1"
            },
            {
              "text": "Reporting: Validate attendance classifications and follow-up audience segmentation.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s11-g1-i2"
            },
            {
              "text": "Reporting: Validate certificate eligibility.",
              "showWhen": "certificates",
              "subs": null,
              "sources": [],
              "id": "s11-g1-i3"
            },
            {
              "text": "Lead flow: Validate post-event attendance/engagement flow to Eloqua for fields supported by the integration.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s11-g1-i4"
            },
            {
              "text": "Follow-up: Send approved follow-up from the selected platform after audience and link validation; include replay only when ready.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s11-g1-i5"
            },
            {
              "text": "Q&A follow-up: Route and resolve unanswered attendee questions with the appropriate owner.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s11-g1-i6"
            }
          ]
        },
        {
          "owner": "Elina",
          "items": [
            {
              "text": "Reporting: Compile registration, attendance, engagement, and available survey reports.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s11-g2-i1"
            },
            {
              "text": "Closeout: Share performance, lessons learned, outstanding actions, and the agreed on-demand closure date.",
              "showWhen": null,
              "subs": null,
              "sources": [],
              "id": "s11-g2-i2"
            }
          ]
        }
      ],
      "notes": [],
      "troubleshooting": null
    }
  ],
  "decisionsTitle": "Decisions to finalize as your standard",
  "decisionsHint": "Open questions, each with a free-text answer field.",
  "decisions": [
    {
      "text": "Will follow-up emails always come from Cvent, or are there situations when they should come from Eloqua?",
      "sources": [],
      "id": "d1"
    },
    {
      "text": "Will surveys normally be available to all registrants or attendees only?",
      "sources": [],
      "id": "d2"
    },
    {
      "text": "Will attendees and no-shows receive separate follow-up emails?",
      "sources": [],
      "id": "d3"
    },
    {
      "text": "What is the standard destination for the upcoming/on-demand webinar link?",
      "sources": [],
      "id": "d4"
    },
    {
      "text": "Who owns the final go/no-go approval?",
      "sources": [],
      "id": "d5"
    },
    {
      "text": "Where will the master checklist and template-change tracker be stored?",
      "sources": [],
      "id": "d6"
    }
  ]
};
})(typeof globalThis !== "undefined" ? globalThis : this);
