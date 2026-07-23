"use client";
import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [activeNoteId, setActiveNoteId] = useState(null);

  /* Mock Sessions with realistic UUID format & OWNER/GUEST mapping */
  const [currentUser, setCurrentUser] = useState("user_one");
  const [currentUserId, setCurrentUserId] = useState("1a2b3c4d-5e6f-7g8h-9i0j-user111111");
  const [userRole, setUserRole] = useState("OWNER");

  useEffect(() => {
    const savedNotes = localStorage.getItem("app-notes");
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }, []);

  const handleUserChange = (user) => {
    setCurrentUser(user);
    if (user === "user_one") {
      setCurrentUserId("1a2b3c4d-5e6f-7g8h-9i0j-user111111");
      setUserRole("OWNER");
    } else {
      setCurrentUserId("9z8y7x6w-5v4u-3t2s-1r0q-user222222");
      setUserRole("GUEST");
    }
  };

  const sendRequestToBackend = async (action, noteData) => {
    try {
      const response = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: action,
          idNotes: noteData.id,
          title: noteData.title || "",
          content: noteData.content || "",
          currentUser: currentUser,
          currentUserId: currentUserId,
          userRole: userRole
        })
      });

      const data = await response.json();

      if (data.access === "LOCKED") {
        alert(`🔒 ACCESS DENIED:\n${data.message}`);
        setActiveNoteId(null);
        return false;
      }

      /* Ownership Shift Handler: Updates local state if the server reports a change in ownership */
      if (data.currentOwnerId && data.currentOwnerId !== noteData.ownerId && currentUser === "user_one") {
        alert("🚨 ACCESS UPDATE:\nYour ownership of this document has been updated by the server.");
        setActiveNoteId(null);
        const prunedNotes = notes.filter(n => n.id !== noteData.id);
        setNotes(prunedNotes);
        localStorage.setItem("app-notes", JSON.stringify(prunedNotes));
        return false;
      }

      return true;
    } catch (err) {
      console.error("Transaction failure:", err);
      return false;
    }
  };

  const handleAddNote = async () => {
    const newNote = {
      id: "doc-uuid-" + Date.now().toString(),
      title: "",
      content: "",
      ownerId: currentUserId,
      ownerName: currentUser
    };

    const authorized = await sendRequestToBackend("CREATE_NEW_NOTE", newNote);
    if (authorized) {
      const updatedList = [newNote, ...notes];
      setNotes(updatedList);
      localStorage.setItem("app-notes", JSON.stringify(updatedList));
      setActiveNoteId(newNote.id);
    }
  };

  const handleSelectNote = async (noteId) => {
    const targetNote = notes.find(n => n.id === noteId);
    if (!targetNote) return;

    const authorized = await sendRequestToBackend("READ_DOCUMENT", targetNote);
    if (authorized) {
      setActiveNoteId(noteId);
    }
  };

  const handleUpdateNote = (field, value) => {
    let updatedNote = null;
    const newNotes = notes.map((note) => {
      if (note.id === activeNoteId) {
        updatedNote = { ...note, [field]: value };
        return updatedNote;
      }
      return note;
    });

    setNotes(newNotes);
    localStorage.setItem("app-notes", JSON.stringify(newNotes));

    if (updatedNote) {
      sendRequestToBackend("EDIT_CONTENT", updatedNote);
    }
  };

  const activeNote = notes.find((note) => note.id === activeNoteId);

  return (
    <div className="flex flex-col h-screen bg-white text-zinc-800 font-sans">
      <header className="bg-zinc-900 text-white p-3 flex justify-between items-center text-sm shadow-md">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-yellow-400">🛡️ Dev Environment</span>
          <span className="text-zinc-400">|</span>
          <span>User: <strong className="text-green-400">{currentUser}</strong></span>
          <span className="text-zinc-500 font-mono text-[10px] bg-zinc-800 p-1 rounded">ID: {currentUserId}</span>
          <span className="bg-zinc-700 px-2 py-0.5 rounded text-xs font-mono">{userRole}</span>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-zinc-400 text-xs">Switch Session:</label>
          <select
            value={currentUser}
            onChange={(e) => handleUserChange(e.target.value)}
            className="bg-zinc-800 text-white border border-zinc-700 rounded px-2 py-1 text-xs focus:outline-none"
          >
            <option value="user_one">user_one (OWNER)</option>
            <option value="user_two">user_two (GUEST)</option>
          </select>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar notes={notes} activeNote={activeNoteId} setActiveNote={handleSelectNote} addNote={handleAddNote} />

        <main className="flex-1 overflow-y-auto p-16 flex justify-center relative">
          {activeNote && (
            <div className="absolute top-4 right-4">
              <button
                onClick={() => sendRequestToBackend("FORCE_SYNC_SAVE", activeNote)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded shadow transition-colors"
              >
                ⚡ Sync to Cloud
              </button>
            </div>
          )}

          <div className="max-w-3xl w-full flex flex-col space-y-4">
            {activeNote ? (
              <>
                <div className="text-xs text-zinc-400 font-mono bg-zinc-100 p-2 rounded border border-zinc-200 flex justify-between">
                  <span>Document ID: <strong className="text-zinc-700 select-all">{activeNote.id}</strong></span>
                  <span>Owner UUID: <strong className="text-blue-600">{activeNote.ownerId}</strong></span>
                </div>

                <input
                  type="text"
                  placeholder="Untitled"
                  value={activeNote.title}
                  onChange={(e) => handleUpdateNote("title", e.target.value)}
                  className="text-4xl font-bold border-none outline-none placeholder-zinc-300 text-zinc-900 focus:ring-0"
                />
                <textarea
                  placeholder="Type something here..."
                  value={activeNote.content}
                  onChange={(e) => handleUpdateNote("content", e.target.value)}
                  className="w-full h-full border-none outline-none resize-none placeholder-zinc-300 text-lg leading-relaxed text-zinc-700 focus:ring-0"
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-400 space-y-2">
                <span className="text-4xl">🗒️</span>
                <p>No active document. Create a note to begin testing.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

