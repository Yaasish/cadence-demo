# Meetings end. Work starts.

Turn a messy meeting into clear decisions, assigned next steps, and a follow-up draft you can send.

**Cadence** puts the notes beside the transcript so you can check what people actually said. In this fictional print fair meeting, Eli corrects a deadline and the team leaves one question open.

![Cadence shows the print fair transcript beside the decision, two assigned tasks, an open question about entry fees and a follow-up draft.](docs/cadence.png)

## Quick start

1. Download and unzip the project, or clone the repository.
2. Open `index.html` in a modern browser. Keep the files together.

The demo works offline with no installation, account or API key. Edits last until you reload the page or choose **Reset demo**.

## 60-second walkthrough

- **0–15 seconds** · Read the decision to use the main hall. Choose **00:20** beside Eli’s task to see him correct the deadline from May 4 to May 5.
- **15–35 seconds** · Choose **Edit notes**. Change June’s task to “Fix the venue on the poster” and save. Check the updated draft.
- **35–50 seconds** · Confirm the entry fee is still an open question. Choose **Edit draft** and add a closing line.
- **50–60 seconds** · Choose **Copy draft** to copy the subject and message. Nothing is sent. Use **Reset demo** to start over.

## How it works

`index.html` holds the fictional transcript. `style.css` lays out the two panels. `app.js` links the sample notes to the transcript and fills in a draft from a template. Once you edit the draft, it keeps your wording. Choose **Use latest notes** in the draft editor to rebuild it. The illustrations and icons were drawn for this demo.

The demo uses sample outputs and makes no network requests. The **full Windows app** sends audio or transcripts to OpenAI for live processing.
