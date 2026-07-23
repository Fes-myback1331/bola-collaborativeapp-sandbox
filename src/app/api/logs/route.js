import { NextResponse } from "next/server";

let serverNotesDatabase = {};

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, idNotes, title, content, currentUser, currentUserId, userRole } = body;
    const time = new Date().toLocaleString("en-US");

    console.log(`\x1b[32m[${time}] [REQUEST] User: ${currentUser} | Action: ${action} | NoteID: ${idNotes}\x1b[0m`);

    if (action === "CREATE_NEW_NOTE") {
      serverNotesDatabase[idNotes] = {
        id: idNotes,
        title: title || "",
        content: content || "",
        ownerId: currentUserId,
        ownerName: currentUser
      };
      return NextResponse.json({ status: "success", access: "GRANTED", currentOwnerId: currentUserId });
    }

    if (action === "FORCE_SYNC_SAVE" || action === "EDIT_CONTENT") {
      const currentRecord = serverNotesDatabase[idNotes];

      if (currentRecord) {
        const previousOwnerId = currentRecord.ownerId;

        /* CRITICAL BUSINESS LOGIC VULNERABILITY
           The server relies blindly on the incoming 'currentUserId' payload parameter 
           to handle ownership mapping instead of cross-checking session tokens. */
        if (previousOwnerId && previousOwnerId !== currentUserId) {
          console.log("\x1b[31m%s\x1b[0m",
            `🚨 [CRITICAL LOGIC BUG TRIGGERED]\n` +
            `Note ID ${idNotes} HIJACKED!\n` +
            `Previous Owner: ${previousOwnerId}\n` +
            `New Owner: ${currentUserId}\n` +
            `Victim evicted successfully.`
          );

          serverNotesDatabase[idNotes].ownerId = currentUserId;
          serverNotesDatabase[idNotes].ownerName = currentUser;
        }

        serverNotesDatabase[idNotes].title = title;
        serverNotesDatabase[idNotes].content = content;
      }

      return NextResponse.json({
        status: "success",
        access: "GRANTED",
        currentOwnerId: serverNotesDatabase[idNotes]?.ownerId
      });
    }

    if (action === "READ_DOCUMENT") {
      const currentRecord = serverNotesDatabase[idNotes];
      if (currentRecord && currentRecord.ownerId !== currentUserId) {
        return NextResponse.json({
          status: "unauthorized",
          access: "LOCKED",
          message: "Security Policy Violation: You do not own this document."
        });
      }
    }

    return NextResponse.json({
      status: "success",
      access: "GRANTED",
      currentOwnerId: serverNotesDatabase[idNotes]?.ownerId
    });

  } catch (error) {
    return NextResponse.json({ status: "error", message: error.message }, { status: 500 });
  }
}

