import { User } from "@supabase/supabase-js";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { setProperty } from "dot-prop";
import { Button } from "primereact/button";
import { useEffect, useRef, useState } from "react";
import BoxDrawer from "../components/BoxDrawer";
import CharacterSheetBottom from "../components/CharacterSheetBottom";
import { RichTextEditor } from "../components/RichTextEditor";
import { CharacterData, Charsheet } from "../constants";
import { useStore } from "../store";
import { saveCharsheet } from "../supabase";

export default function ImageCharacterSheetPage({
  loadedCharsheet,
  updateCharacterDisplay,
  isRoomOwner = false,
}: {
  loadedCharsheet: Charsheet;
  updateCharacterDisplay: (charsheet: Charsheet) => void;
  isRoomOwner: boolean;
}) {
  const [charsheet, setCharsheet] = useState<Charsheet>(loadedCharsheet);
  const [isDirty, setIsDirty] = useState(false);

  const user: User = useStore((state) => state.user)!;
  const isCharacterOwner = loadedCharsheet.user_id === user.id;
  const [editable, setEditable] = useState(isCharacterOwner);
  const [triggerSave, setTriggerSave] = useState(false);

  const [tab, setTab] = useState(0);

  const charsheetData = charsheet.data as CharacterData;

  const containerRef = useRef(null);
  const firstLoad = useRef(true);

  const editor = useEditor({
    extensions: [StarterKit],
    editorProps: { attributes: { class: "flex-1 outline-none my-0" } },
    onUpdate: () => {
      setTriggerSave(!triggerSave);
    },
  });

  useEffect(() => {
    //@ts-expect-error but there is
    editor?.commands.setContent(charsheetData.notes3 || "");
    return () => {
      editor?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  useEffect(() => {
    setCharsheet(loadedCharsheet);
    setTab(0);
    return () => {
      if (isDirty) {
        setIsDirty(false);
        saveCharsheet(charsheet);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedCharsheet]);

  useEffect(() => {
    if (!isDirty) return;

    updateCharacterDisplay(charsheet);

    const timeoutId = setTimeout(() => {
      saveCharsheet(charsheet);
      setIsDirty(false);
    }, 1000); // Delay the save

    return () => clearTimeout(timeoutId); // Clear the timer if `isDirty` changes again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charsheet, isDirty]);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }

    setValue("notes3", editor?.getHTML());

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerSave]);

  function updateData(updateFunction: (prev: any) => any) {
    if (!editable) return;
    const newCharsheet = {
      ...charsheet,
      data: updateFunction(charsheetData),
    };
    setCharsheet(newCharsheet);
    setIsDirty(true);
  }

  function setValue(property: string, value: any) {
    updateData((prev) => {
      const newValues = { ...prev };
      setProperty(newValues, property, value);
      return newValues;
    });
  }

  return (
    <div
      ref={containerRef}
      className='charactersheet image-page flex-1 flex flex-column align-items-start'
      style={{
        backgroundColor: editable && isRoomOwner && !isCharacterOwner ? "#6f0000" : "transparent",
      }}>
      <div className='w-full flex gap-2 ml-2 mb-2 mt-1'>
        <Button severity='secondary' outlined={tab !== 0} size='small' onClick={() => setTab(0)} className='px-3 py-2'>
          Karakterlap
        </Button>
        <Button severity='secondary' outlined={tab !== 1} size='small' onClick={() => setTab(1)} className='px-3 py-2'>
          Jegyzetek
        </Button>
      </div>
      {tab === 0 && <BoxDrawer data={charsheetData} updateData={setValue} />}
      {tab === 1 && editable && (
        <div className='flex p-4 flex-column w-full h-full'>
          <RichTextEditor editor={editor} saving={false} title='Jegyzetek' />
        </div>
      )}

      {(isCharacterOwner || isRoomOwner) && (
        <CharacterSheetBottom charsheet={charsheet} setCharsheet={setCharsheet} style={{ maxWidth: "1024px", margin: "auto" }}>
          {isRoomOwner && !isCharacterOwner && (
            <Button severity='danger' size='small' text onClick={() => setEditable(!editable)}>
              {editable ? "Szerkesztés mód vége" : "Szerkesztés mód"}
            </Button>
          )}
        </CharacterSheetBottom>
      )}
    </div>
  );
}
