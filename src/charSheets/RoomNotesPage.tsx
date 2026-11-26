import { User } from "@supabase/supabase-js";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import { RichTextEditor } from "../components/RichTextEditor";
import { supabase } from "../supabase";

export default function RoomNotesPage({ roomId, user }: { roomId: string; user: User }) {
  const [saving, setSaving] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [triggerSave, setTriggerSave] = useState(false);
  const firstLoad = useRef(true);

  const editor = useEditor({
    extensions: [StarterKit],
    editorProps: { attributes: { class: "flex-1 outline-none my-0" } },
    onUpdate: () => {
      setTriggerSave(!triggerSave);
    },
  });

  useEffect(() => {
    function fetchRoomNotes() {
      supabase
        .from("room_notes")
        .select("text")
        .eq("room_id", roomId)
        .then(({ data, error }) => {
          if (error) {
            console.error(error);
          } else {
            if (data[0]) {
              editor?.commands.setContent(data[0].text);
            }
          }
        });
    }

    fetchRoomNotes();
    return () => {
      editor?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  useEffect(() => {
    const channel = supabase
      .channel("room_notes_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "room_notes",
          filter: `room_id=eq.${roomId}`, // dynamic filtering
        },
        (payload) => {
          // @ts-expect-error but there is
          if (payload.new.lastEditedBy !== user.id) {
            // @ts-expect-error but there is
            editor?.commands.setContent(payload.new.text);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }

    function saveRoomNotes() {
      supabase
        .from("room_notes")
        .upsert({ room_id: roomId, text: editor!.getHTML(), lastEditedBy: user.id })
        .eq("room_id", roomId)
        .then(() => setSaving(false));
    }

    setSaving(true);
    timeout.current = setTimeout(saveRoomNotes, 3000);

    return () => {
      setSaving(false);
      clearTimeout(timeout.current!);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerSave]);

  if (!editor) {
    return <div>Loading editor...</div>;
  }

  return (
    <>
      <div
        className='charactersheet flex flex-column  p-4 mt-3 border-round-md'
        style={{ maxWidth: "1000px", margin: "auto", backgroundColor: "#1f2937" }}>
        <RichTextEditor editor={editor} saving={saving} title='Közös jegyzetek' />
      </div>
    </>
  );
}
