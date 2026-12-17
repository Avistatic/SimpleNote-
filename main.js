let notes = JSON.parse(localStorage.getItem("notes")) || [];

const newnote = document.getElementById('new-note');
const list = document.getElementById('list');
const template = document.getElementById('note-card');
const topbar = document.querySelector('.topbar');

const popupOverlay = document.querySelector('.hiddenPopBg');
const popup = document.querySelector('.confirmation');
popup.classList.add("hide");

const delSure = document.querySelector('.delSure');
const noDelete = document.querySelector('.noDelete');

function toDay() {
  return new Date().toLocaleDateString("en-GB");
}

function saveNotes() {
  localStorage.setItem("notes", JSON.stringify(notes));
}

function newNote() {
  notes.push({ id: Date.now(), title: "New", text: "Text", date: toDay()});
  saveNotes();
  showNotes();
}
newnote.addEventListener('click', newNote);

function delNote(id){
  notes = notes.filter((s)=> s.id!==id);
  saveNotes();
}



//pop up appears
let deleteId = null;
let selectedCard = null;
function confirmPage(id, cardElement){
  popup.classList.remove("hide");
  popup.classList.add("confirmation");
  popupOverlay.classList.remove("hiddenPopBg");
  popupOverlay.classList.add("popbg");
  
  deleteId = id;
  delSure.onclick = ()=>{
    //delNote fires when sure is clicked
    delNote(deleteId);
    popup.classList.remove("confirmation");
    popup.classList.add("hide");

    popupOverlay.classList.remove("popbg");
    popupOverlay.classList.add("hiddenPopBg");
    showNotes();
  };
  selectedCard = cardElement;
  noDelete.onclick=() =>{
    popup.classList.remove("confirmation");
    popup.classList.add("hide");
    selectedCard.classList.remove("cardhighlit");
    //selectedCard.classList.add("notecard");
    popupOverlay.classList.remove("popbg");
    popupOverlay.classList.add("hiddenPopBg");
  };
}

//show notes as a list of note cards
function showNotes(arry=notes) {
  list.innerHTML="";
  arry.forEach((note)=>{
    const card = template.content.cloneNode(true);
    const notecard = card.querySelector('.notecard');
    notecard.dataset.id = note.id;
    card.querySelector(".title").textContent = note.title;
    card.querySelector(".preview").textContent = note.text;
    card.querySelector(".lastedit").textContent = note.date;
    card.querySelector(".delThisNote").addEventListener('click', () => {
      
     // notecard.classList.remove("notecard");
      notecard.classList.add("cardhighlit"); 
      confirmPage(note.id, notecard);
    });
    card.querySelector(".editThisNote").addEventListener('click', ()=> {
      openEditor(note.id);
    })
    list.appendChild(card);

    
  })
}

showNotes(notes);


let timerId;
let heldCard = null;
let dragging = false;
let startY = 0;

function middle(el) {
  const rect = el.getBoundingClientRect();
  return rect.top + rect.height / 2;
}

list.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return; // ignore a second finger
  if (sbar.value) return;
  if (e.target.closest('button')) return;
  const card = e.target.closest('.notecard');
  if (!card) return;

  heldCard = card;
  startY = e.clientY;
  timerId = setTimeout(() => {
    dragging = true;
    heldCard.style.opacity = '0.5';
    heldCard.style.zIndex = '5';
  }, 500);
});

window.addEventListener('pointermove', (e) => {
  if (!dragging || !heldCard || !e.isPrimary) return;

  heldCard.style.transform = `translateY(${e.clientY - startY}px)`;

  const above = heldCard.nextElementSibling;     // list is column-reverse
  const below = heldCard.previousElementSibling;
  const oldTop = heldCard.offsetTop;

  if (above && middle(heldCard) < middle(above)) {
    list.insertBefore(above, heldCard);
  } else if (below && middle(heldCard) > middle(below)) {
    list.insertBefore(below, heldCard.nextSibling);
  } else {
    return;
  }

  // keep the dragged card under your finger
  startY += heldCard.offsetTop - oldTop;
  heldCard.style.transform = `translateY(${e.clientY - startY}px)`;
});

// block scrolling only while dragging
list.addEventListener('touchmove', (e) => {
  if (dragging) e.preventDefault();
}, { passive: false });

function endHold() {
  if (dragging) {
  const ids = [...list.children].map(c => Number(c.dataset.id));
  notes.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  saveNotes();
  }
  clearTimeout(timerId);
  if (heldCard) {
    heldCard.style.opacity = '';
    heldCard.style.zIndex = '';
    heldCard.style.transform = '';
  }
  heldCard = null;
  dragging = false;
}

window.addEventListener('pointerup', endHold);
window.addEventListener('pointercancel', endHold);

// stop the long-press menu
list.addEventListener('contextmenu', (e) => e.preventDefault());

const searchBtn = document.getElementById('srchglass');
const searchBar = document.getElementById('navbox');
const backupActions = document.querySelector('.backup-actions');
backupActions.style.display = 'none';
function searchVisible() {
if (searchBar.style.visibility === "visible") {
    searchBar.style.visibility = "hidden";
    backupActions.style.display = 'none';
  } else {
    searchBar.style.visibility = "visible";
    backupActions.style.display = '';
  }
}
searchBtn.addEventListener('click', searchVisible);

const scrltoTopBtn = document.getElementById('scrolltoTop');
function goToTop() {
  window.scrollTo({top: 0, behavior: 'smooth'});
}
scrltoTopBtn.addEventListener('click', goToTop);

//Editor Mode leaving pop up
function clEditorNosavePopup() {
  const exitNosavepop = document.querySelector(".hiddenCloseEd");
  const closepopupBglay = document.querySelector(".hidbgCloseEd");
  const editor = document.querySelector(".editormode");
  const leaveEd = document.querySelector(".clSure");
  const stayEd = document.querySelector(".noStay");
  
  exitNosavepop.classList.remove("hiddenCloseEd");
  exitNosavepop.classList.add("confirmCloseEd");
  
  closepopupBglay.classList.remove("hidbgCloseEd");
  closepopupBglay.classList.add("CloseEdpopbg");
  
  leaveEd.onclick = () => {
    closepopupBglay.classList.remove("CloseEdpopbg");
    closepopupBglay.classList.add("hidbgCloseEd");
    exitNosavepop.classList.remove("confirmCloseEd");
    exitNosavepop.classList.add("hiddenCloseEd");
    editor.classList.remove("editormode");
    editor.classList.add("hiddenEdit");
  };
  stayEd.onclick = () => {
    exitNosavepop.classList.remove("confirmCloseEd");
    exitNosavepop.classList.add("hiddenCloseEd");
    closepopupBglay.classList.remove("CloseEdpopbg");
    closepopupBglay.classList.add("hidbgCloseEd");
  };
  
}

// edit and save 
function openEditor(id) {
  const editor = document.querySelector(".hiddenEdit");
  editor.classList.remove("hiddenEdit");
  editor.classList.add("editormode");
  
  const insTitle = document.querySelector(".titleInput");
  const insBody = document.querySelector(".bodyInput");
  const saveNgo = document.getElementById("saveNcloseEditor");
  const exitNosave = document.getElementById("exitEditorNosave");
  
  const targetNote = notes.find((t) => t.id===id);
  
  insTitle.value = targetNote.title;
  insBody.value = targetNote.text;
  
  saveNgo.onclick = () => {
    targetNote.title = insTitle.value;
    targetNote.text = insBody.value;
    targetNote.date = toDay();
    saveNotes();
    
    editor.classList.remove("editormode");
    editor.classList.add("hiddenEdit");
    showNotes();
  };

  exitNosave.onclick = () => {
    clEditorNosavePopup();
  };
}



// search titles and dates 
const sbar = document.getElementById("search");
sbar.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  const results = notes.filter((n)=>
    n.title.toLowerCase().includes(query)||
    n.text.toLowerCase().includes(query) ||
    n.date.includes(query)
  );
  showNotes(results);
});

// theme switch
const root = document.documentElement;
if (localStorage.getItem("swapped") === "1") root.classList.add("swapped");

document.getElementById("editorTheme").onclick = () => {
  const on = root.classList.toggle("swapped");
  localStorage.setItem("swapped", on ? "1" : "0");
};

const backupStatus = document.getElementById("backupStatus");
const restoreFile = document.getElementById("restoreFile");

function showBackupStatus(message) {
  backupStatus.textContent = message;
}

function createBackup() {
  return JSON.stringify({
    format: "simplenote-backup",
    version: 1,
    notes,
    swapped: localStorage.getItem("swapped") === "1"
  }, null, 2);
}

function restoreNotesFromBackup(contents) {
  try {
    const backup = JSON.parse(contents);
    if (backup?.format !== "simplenote-backup" ||
        backup.version !== 1 ||
        !Array.isArray(backup.notes) ||
        !backup.notes.every(note =>
          Number.isSafeInteger(note?.id) &&
          typeof note.title === "string" &&
          typeof note.text === "string" &&
          typeof note.date === "string")) {
      throw new Error("This is not a valid SimpleNote backup.");
    }

    localStorage.setItem("notes", JSON.stringify(backup.notes));
    if (typeof backup.swapped === "boolean") {
      localStorage.setItem("swapped", backup.swapped ? "1" : "0");
      root.classList.toggle("swapped", backup.swapped);
    }
    notes = backup.notes;
    showNotes();
    showBackupStatus("Backup restored.");
  } catch (error) {
    showBackupStatus(error.message || "Could not restore this backup.");
  }
}

window.restoreNotesFromBackup = restoreNotesFromBackup;
window.onBackupResult = (success, message) => {
  showBackupStatus(message || (success ? "Backup complete." : "Backup canceled."));
};

document.getElementById("backupNotes").addEventListener("click", () => {
  showBackupStatus("Choose where to save the backup.");
  if (window.AndroidBackup) {
    window.AndroidBackup.saveBackup(createBackup());
    return;
  }

  const blob = new Blob([createBackup()], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "simplenote-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
  showBackupStatus("Backup downloaded.");
});

document.getElementById("restoreNotes").addEventListener("click", () => {
  if (window.AndroidBackup) {
    showBackupStatus("Choose a SimpleNote backup file.");
    window.AndroidBackup.restoreBackup();
    return;
  }
  restoreFile.click();
});

restoreFile.addEventListener("change", async () => {
  const file = restoreFile.files[0];
  if (!file) return;
  restoreNotesFromBackup(await file.text());
  restoreFile.value = "";
});

if (window.AndroidBackup &&
    notes.length === 0 &&
    localStorage.getItem("restorePromptShown") !== "1") {
  localStorage.setItem("restorePromptShown", "1");
  showBackupStatus("Choose an existing backup to restore, or cancel to start fresh.");
  window.AndroidBackup.restoreBackup();
}


if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}



