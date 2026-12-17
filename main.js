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
  function middle(el) {
  const r = el.getBoundingClientRect();
  return r.top + r.height / 2;
}

window.addEventListener('pointermove', (e) => {
  if (!dragging || !e.isPrimary) return;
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
function searchVisible() {
if (searchBar.style.visibility === "visible") {
    searchBar.style.visibility = "hidden";
  } else {
    searchBar.style.visibility = "visible";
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



if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}



