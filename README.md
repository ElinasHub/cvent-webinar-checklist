# Cvent Webinar Checklist

Internal checklist for Solventum HIS Marketing Ops. Elina Glazer and Lisa Paulenich use it to run each Cvent webinar.

Live site, after the one-time Pages setup below: [https://elinashub.github.io/cvent-webinar-checklist/](https://elinashub.github.io/cvent-webinar-checklist/)

## One-time GitHub Pages setup

The deploy workflow is already in this repo. GitHub still needs Pages pointed at GitHub Actions once:

1. Open this repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Merge to `main`. That push runs **Deploy to GitHub Pages**. You can also run it from the Actions tab.
5. When the workflow succeeds, the checklist is at [https://elinashub.github.io/cvent-webinar-checklist/](https://elinashub.github.io/cvent-webinar-checklist/).

The site is a static page. Paths are relative, so the same files work on your computer and under the `/cvent-webinar-checklist/` project path.

## Use the checklist

There is no backend. Webinars, checks, notes, and decisions stay in this browser. Export a JSON file before you switch computers or clear site data.

- Create a webinar and fill in Webinar, Event date, Cvent event/template, and Marketing owner. Cvent event code and landing page link are optional.
- Work the 11 sections. Where an item lists parts separated by semicolons, those parts are sub-checkboxes. Teams references are **Source** links and open in a new tab.
- Notes and the troubleshooting block stay as reference text. Each checklist item also has its own note field.
- **Decisions to finalize** are open questions with free-text answers, saved with that webinar.
- Filter by All, Elina, or Lisa. Elina and Lisa both see the shared items. Hide completed items when you want a shorter list.
- Each section shows a target date counted back from the event date, and an Overdue flag when unfinished work is past that date. Open **How target dates are calculated** on the webinar for the exact rule.
- Use **New from briefing** to upload a Cvent / Quality Webinar Request `.docx`. The page reads it in the browser and opens a new checklist with the title, event date, time, dry-run date, briefing details, and notes filled in. It does not check any boxes. A `.docx` can contain names and emails; nothing from a briefing is stored in this repository.
- Each checklist has its own address (`#/w/...`). **Copy link** opens it in this browser. **Copy share link** puts that webinar in the address so someone else, such as Lisa, can import it. The share link contains the webinar's details.
- Use the webinar switcher to create, switch, duplicate, archive, or delete. Deleting asks you to confirm.
- Export JSON for a backup and import it in another browser. Print, or copy the checklist as text, when you need a copy outside the page.

## Run it locally

From this folder:

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080/](http://localhost:8080/).

## Target dates

Counted back from the event date:

| Section | Target |
| --- | --- |
| 1. Submit the meeting request | 7 weeks before |
| 2. Apply the template for the webinar type | 6 weeks before |
| 3. Build the website and registration process | 4 weeks before |
| 4. Configure speakers, session and Attendee Hub | 4 weeks before |
| 5. Configure Cvent emails and optional certificates | 3 weeks before |
| 6. Coordinate Eloqua invites and calendar | Invitations 3 weeks before, calendar 2 weeks before |
| 7. Configure the during-webinar evaluation | 10 days before |
| 8. Rehearse and complete final QA | Rehearsal 3 business days before, final QA 1 to 2 business days before |
| 9. Run the webinar and close out | Webinar day and the next business day |

Rehearsal is scheduled before the final quality check. Business-day targets skip weekends and do not skip holidays. Items hidden because certificates or polls are set to No are not counted.

## Checklist wording

Item text lives in `checklist-source.md`. Regenerate the page data after editing it:

```bash
node scripts/build-data.mjs
```

The script keeps every item, note, troubleshooting line, decision, owner, and Teams link aligned with that file.
