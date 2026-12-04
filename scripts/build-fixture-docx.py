#!/usr/bin/env python3
"""Build a synthetic Cvent briefing .docx. Fake data only. Do not put real briefings here."""
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).resolve().parents[1] / "fixtures" / "sample-briefing.docx"

SHORT = (
    "Sample calendar copy for a fictional quality webinar. "
    "It describes made-up measures for an imaginary audience and is not a real event. "
    * 4
).strip() + "\nKeep this sample under review for the character-count check only."


def p(text):
    return (
        '<w:p><w:r><w:t xml:space="preserve">'
        + escape(text)
        + "</w:t></w:r></w:p>"
    )


def paras(text):
    return "".join(p(line) for line in str(text).split("\n"))


def cell(text, span=1):
    span_xml = f'<w:tcPr><w:gridSpan w:val="{span}"/></w:tcPr>' if span != 1 else ""
    return "<w:tc>" + span_xml + paras(text) + "</w:tc>"


def checkbox(tag, checked, glyph):
    val = "1" if checked else "0"
    return (
        "<w:sdt><w:sdtPr><w:tag w:val=\""
        + tag
        + "\"/><w14:checkbox><w14:checked w14:val=\""
        + val
        + "\"/></w14:checkbox></w:sdtPr><w:sdtContent><w:r><w:t>"
        + glyph
        + "</w:t></w:r></w:sdtContent></w:sdt>"
    )


def cell_xml(inner, span=1):
    span_xml = f'<w:tcPr><w:gridSpan w:val="{span}"/></w:tcPr>' if span != 1 else ""
    return "<w:tc>" + span_xml + inner + "</w:tc>"


def row(cells):
    return "<w:tr>" + "".join(cells) + "</w:tr>"


def table(rows):
    return "<w:tbl>" + "".join(rows) + "</w:tbl>"


def pair(label, value):
    return row([cell(label), cell(value)])


def highlighted_cell(parts):
    runs = []
    for text, highlighted in parts:
        props = "<w:rPr><w:highlight w:val=\"yellow\"/></w:rPr>" if highlighted else ""
        runs.append("<w:r>" + props + "<w:t xml:space=\"preserve\">" + escape(text) + "</w:t></w:r>")
    return cell_xml("<w:p>" + "".join(runs) + "</w:p>")


def shaded_cell(text, fill):
    return (
        '<w:tc><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="'
        + fill
        + '"/></w:tcPr>'
        + paras(text)
        + "</w:tc>"
    )


def styled_cell(text, style="Placeholder"):
    inner = (
        '<w:p><w:r><w:rPr><w:rStyle w:val="'
        + style
        + '"/></w:rPr><w:t xml:space="preserve">'
        + escape(text)
        + "</w:t></w:r></w:p>"
    )
    return cell_xml(inner)


def stacked(label, value):
    return row([cell(label, 2)]) + row([cell(value, 2)])


def yes_no(label, yes_checked, no_checked):
    # Glyphs disagree with the control on purpose, so the parser must read w14:checked.
    inner = (
        p("")[:-6]
        + checkbox(label.split()[0] + "_Yes", yes_checked, "☐")
        + '<w:r><w:t xml:space="preserve"> Yes   </w:t></w:r>'
        + checkbox(label.split()[0] + "_No", no_checked, "☐")
        + '<w:r><w:t xml:space="preserve"> No</w:t></w:r></w:p>'
    )
    # p("") is a full paragraph; rebuild cleanly.
    inner = (
        "<w:p>"
        + checkbox("Yes_" + label[:12], yes_checked, "☐")
        + '<w:r><w:t xml:space="preserve"> Yes   </w:t></w:r>'
        + checkbox("No_" + label[:12], no_checked, "☐")
        + '<w:r><w:t xml:space="preserve"> No</w:t></w:r></w:p>'
    )
    return row([cell(label), cell_xml(inner)])


def speaker(name, title, company, email, bio):
    return table(
        [
            pair("Full name", name),
            pair("Job title", title),
            pair("Company", company),
            pair("Email address", email),
            stacked("Bio", bio),
        ]
    )


parts = []
parts.append(p("Cvent / Quality Webinar Request"))
parts.append(p("1 Requester and related docs/folders"))
parts.append(
    table(
        [
            pair("Name *", "Riley Sample"),
            pair("Email address *", ""),
            pair("Related Teams Folder (Lisa)", "Example / Webinars / Sample"),
            pair("Related Airtable Project (Lisa)", "Sample project"),
        ]
    )
)
parts.append(p("2 Webinar Dates"))
parts.append(
    table(
        [
            pair("Date *", "March 18, 2027"),
            pair("Time (ET) *", "1:00-2:00 p.m. ET"),
            pair("Dry run date and time (if available)", "March 16, 2027, 10:00 a.m. ET"),
        ]
    )
)
parts.append(p("3 Webinar title and descriptions"))
parts.append(
    table(
        [
            pair("Webinar title *", "Sample Quality Webinar"),
            stacked(
                "Webinar Description (long) *",
                "This is a sample long description for a fictional webinar. It is not a real event.",
            ),
        ]
    )
)
parts.append(
    table(
        [
            pair(
                "Webinar Description (short) (required for the calendar invite) *",
                "Easiest option: paste your full webinar description into the Cvent Session Description Copilot agent.\n\n"
                "Type your description here >\n"
                + SHORT,
            )
        ]
    )
)
parts.append(p("Added by Elina/Lisa (no need to fill in)"))
parts.append(
    table(
        [
            pair(
                "Add this language : (Elina)",
                "How to Join the Webinar\n\nSample join instructions for a fictional event. Paste the session URL into a browser.",
            )
        ]
    )
)
parts.append(p("4 Speakers"))
parts.append(speaker("Sample Speaker", "Director of Examples", "Example Health", "speaker@example.com", "Speaks about sample topics only."))
parts.append(speaker("Alex Example", "Advisor", "Example Clinic", "alex.example@example.com", "Bio"))
parts.append(speaker("", "", "", "", ""))
parts.append(p("5 Event moderators (internal team)"))
parts.append(
    table(
        [
            row([cell(""), cell("Name"), cell("Email")]),
            row(
                [
                    cell_xml(
                        "<w:p>"
                        + checkbox("Mod_Sample", True, "☐")
                        + "</w:p>"
                    ),
                    cell("Jordan Sample"),
                    cell("jordan.sample@example.com"),
                ]
            ),
            row([cell("☐"), cell(""), cell("")]),
        ]
    )
)
parts.append(p("6 Campaigns"))
parts.append(
    table(
        [
            row([
                cell("SFDC campaign name"),
                shaded_cell("SAMPLE-Quality-Webinar", "F1F6F4"),
            ]),
            pair("SFDC campaign ID", "701Jw00001KsHW8IAN"),
            row([
                cell("Eloqua campaign name"),
                cell("HIS-SAMPLE-ELOQUA-NOT-DEFAULT"),
            ]),
        ]
    )
)
parts.append(p("7 Promotional emails"))
parts.append(
    table(
        [
            row([cell("Email"), cell("Send date"), cell("Subject line"), cell("Preview text")]),
            row([
                cell("Email 1 (first promo)"),
                cell("March 1, 2027"),
                highlighted_cell([
                    ("Register today I ", False),
                    ("January", True),
                    (" 2027 Solventum Quality Webinar", False),
                ]),
                cell("A sample preview"),
            ]),
            row([
                cell("Email 2"),
                cell(""),
                shaded_cell("March 2027 reminder subject", "FFF2CC"),
                cell("Sample reminder preview"),
            ]),
            row([
                cell("Email 3 (last call)"),
                cell("March 18, 2027"),
                styled_cell("Styled placeholder subject"),
                cell("Sample last-call preview"),
            ]),
        ]
    )
)
parts.append(table([stacked("Body copy for Emails 1, 2, and 3", "Sample invite body for the three fictional emails.")]))
parts.append(p("8 Post-webinar thank-you emails"))
parts.append(
    table(
        [
            pair("Resource name", "Sample handout"),
            pair("Final resource URL with Claravine CID", "https://example.com/resource?cid=SAMPLE"),
            stacked("Webinar-specific resource blurb", "A sample handout for this practice webinar."),
        ]
    )
)
parts.append(p("9 Event setup"))
parts.append(
    table(
        [
            yes_no("Certificates of completion needed? *", True, False),
            yes_no("Use polls during the event? *", False, True),
            pair("Poll questions (if yes)", ""),
            pair("Session Resources - PDFs to share with attendees", "Sample handout PDF"),
            pair("Attendee Hub Resources – links to share", "https://example.com/hub-sample"),
        ]
    )
)
parts.append(p("10 Claravine promotional tracking links"))
parts.append(
    table(
        [
            row([cell("Channel"), cell("Claravine code"), cell("Full registration link")]),
            row([cell("Email 1"), cell("SAMPLE-E1"), cell("https://example.com/register?c=SAMPLE-E1")]),
            row([cell("LinkedIn Post"), cell(""), cell("")]),
        ]
    )
)

document = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
    'xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml">'
    "<w:body>"
    + "".join(parts)
    + "<w:sectPr/></w:body></w:document>"
)

content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>
"""

rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
"""

OUT.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(OUT, "w", compression=zipfile.ZIP_DEFLATED) as zf:
    zf.writestr("[Content_Types].xml", content_types)
    zf.writestr("_rels/.rels", rels)
    zf.writestr("word/document.xml", document)
    zf.writestr(
        "word/styles.xml",
        """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="character" w:styleId="Placeholder">
    <w:name w:val="Placeholder"/>
    <w:rPr><w:highlight w:val="yellow"/></w:rPr>
  </w:style>
</w:styles>
""",
    )
print("wrote", OUT)
