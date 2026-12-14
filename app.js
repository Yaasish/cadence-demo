'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);

// This fixture is the entire source of the sample notes.
const sample = {
  decision: 'We’ll hold the print fair in the main hall.',
  'task-1': 'Book the venue', 'owner-1': 'Eli', 'date-1': '2027-05-05',
  'task-2': 'Update the poster', 'owner-2': 'June', 'date-2': '2027-05-07',
  question: 'Should we charge for entry?'
};
const portraits = new Map([['Nora', 'nora.svg'], ['Eli', 'eli.svg'], ['June', 'june.svg']]);
let notes = sample;
let draft = makeDraft(notes);
let customMessage = false;
let reviewNeeded = false;

function dateLabel(iso) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', {
    timeZone: 'UTC', month: 'short', day: 'numeric',
    year: iso.startsWith('2027-') ? undefined : 'numeric'
  });
}

function makeDraft(data) {
  const steps = [1, 2].map(n => {
    const task = data['task-' + n].replace(/[.!?]+$/, '');
    const action = task.replace(/^[A-Z](?=[a-z])/, letter => letter.toLowerCase());
    return data['owner-' + n] + ' will ' + action + ' by ' + dateLabel(data['date-' + n]) + '.';
  });
  const decision = data.decision.replace(/([^.!?])$/, '$1.');
  return {
    subject: 'Next steps for the print fair',
    body: 'Hi team,\n\n' + decision + ' ' + steps.join(' ') + '\n\n' +
      'One question is still open. ' + data.question
  };
}

function render() {
  $('#decision-text').textContent = notes.decision;
  $('#question-text').textContent = notes.question;
  all('#tasks li').forEach((row, index) => {
    const n = index + 1;
    const owner = notes['owner-' + n];
    const date = notes['date-' + n];
    const image = row.querySelector('img');
    const time = row.querySelector('time');
    row.querySelector('.action').textContent = notes['task-' + n];
    row.querySelector('.owner span').textContent = owner;
    image.hidden = !portraits.has(owner);
    if (!image.hidden) image.src = portraits.get(owner);
    time.dateTime = date;
    time.textContent = dateLabel(date);
    time.setAttribute('aria-label', 'Due ' + dateLabel(date));
  });
  $('#subject-text').textContent = draft.subject;
  $('#body-text').textContent = draft.body;
  $('#notice').hidden = !reviewNeeded;
  $('#sample').textContent = hasEdits() ? 'Edited sample' : 'Sample output';
}

function hasEdits() {
  return Object.keys(sample).some(key => notes[key] !== sample[key]) || customMessage;
}

let toastTimer;
function report(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 2800);
}

// Each timestamp always points to the original, unedited meeting.
const back = $('.back');
let origin;
function clearSource() {
  $('.highlighted')?.classList.remove('highlighted');
  origin?.removeAttribute('aria-current');
  back.hidden = true;
}

all('.stamp').forEach(button => {
  const turn = $('#turn-' + button.dataset.source);
  const description = 'Show original transcript at ' + button.textContent.trim();
  button.setAttribute('aria-label', description);
  button.title = description;
  button.addEventListener('click', () => {
    clearSource();
    origin = button;
    origin.setAttribute('aria-current', 'true');
    turn.classList.add('highlighted');
    turn.lastElementChild.append(back);
    back.hidden = false;
    turn.focus({ preventScroll: true });
    turn.scrollIntoView({ block: 'nearest' });
  });
});
back.addEventListener('click', () => {
  clearSource();
  origin.focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('dialog[open]') && $('.highlighted')) back.click();
});

// Work on a separate form copy until Save changes is pressed.
function fillFields(data) {
  for (const [id, value] of Object.entries(data)) {
    const field = document.getElementById(id);
    field.value = value;
    field.setCustomValidity('');
  }
}

function editor(name, getData, save) {
  const dialog = $('#' + name + '-dialog');
  const form = dialog.querySelector('form');
  $('#edit-' + name).addEventListener('click', () => {
    fillFields(getData());
    dialog.showModal();
    if (name === 'notes') $('#decision').setSelectionRange(0, 0);
  });
  form.addEventListener('input', event => event.target.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = {};
    for (const field of form.querySelectorAll('input, textarea')) {
      if (!field.value.trim()) {
        field.setCustomValidity('Please enter some text.');
        field.reportValidity();
        return;
      }
      data[field.id] = field.value.trim();
    }
    save(data);
    dialog.close();
    clearSource();
    render();
  });
}

editor('notes', () => {
  $('#draft-hint').textContent = customMessage
    ? 'Your custom draft will stay as written. You can update it in Edit draft.'
    : 'Saving updates the follow-up draft. The transcript stays the same.';
  return notes;
}, data => {
  const changed = Object.keys(notes).some(key => notes[key] !== data[key]);
  notes = data;
  if (!customMessage) draft = makeDraft(notes);
  if (changed && customMessage) reviewNeeded = true;
  report(reviewNeeded ? 'Notes saved. Review your custom draft.' : 'Notes saved.');
});

editor('draft', () => draft, data => {
  draft = data;
  const suggested = makeDraft(notes);
  customMessage = draft.subject !== suggested.subject || draft.body !== suggested.body;
  reviewNeeded = false;
  report('Draft saved.');
});

$('#rebuild').addEventListener('click', () => {
  fillFields(makeDraft(notes));
  $('#body').focus();
});

$('#copy-draft').addEventListener('click', async () => {
  const text = 'Subject: ' + draft.subject + '\n\n' + draft.body;
  try {
    await navigator.clipboard.writeText(text);
    report('Draft copied.');
  } catch {
    const field = $('#manual-dialog textarea');
    field.value = text;
    $('#manual-dialog').showModal();
    field.select();
  }
});

function reset() {
  notes = sample;
  draft = makeDraft(notes);
  customMessage = false;
  reviewNeeded = false;
  clearSource();
  render();
  report('Demo reset.');
}
$('#reset').addEventListener('click', () => {
  if (hasEdits()) $('#reset-dialog').showModal();
  else reset();
});
$('#confirm-reset').addEventListener('click', () => {
  $('#reset-dialog').close();
  reset();
});
$('#walkthrough').addEventListener('click', () => $('#tour-dialog').showModal());
all('[data-close]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

render();
