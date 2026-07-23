"use client";

export default function Sidebar({ notes, activeNote, setActiveNote, addNote }) {
  return (
    <aside className="w-64 bg-zinc-50 border-r border-zinc-200 h-screen flex flex-col p-4">
      <button
        onClick={addNote}
        className="w-full bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-300 rounded-md py-1.5 px-3 text-sm font-medium mb-4 shadow-sm transition-colors text-left"
      >
        ➕ New Document
      </button>

      <div className="flex-1 overflow-y-auto space-y-1">
        <p className="text-xs font-semibold text-zinc-400 px-2 mb-2 uppercase tracking-wider">My Documents</p>
        {notes.map((note) => (
          <button
            key={note.id}
            onClick={() => setActiveNote(note.id)}
            className={`w-full text-left px-3 py-2 rounded-md text-sm truncate block ${activeNote === note.id
                ? "bg-zinc-200 font-medium text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100"
              }`}
          >
            📄 {note.title || "Untitled"}
          </button>
        ))}
      </div>
    </aside>
  );
}

