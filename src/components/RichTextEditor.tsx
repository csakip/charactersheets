import { EditorContent } from "@tiptap/react";
import { Button } from "primereact/button";
import { ProgressSpinner } from "primereact/progressspinner";

export function RichTextEditor({ editor, saving, title }: { editor: any; saving: boolean; title: string }) {
  return (
    <>
      <h3 className='font-bold mt-0 mb-2'>
        {title}
        {saving && <ProgressSpinner className='h-1rem w-2rem' strokeWidth='8' animationDuration='750' />}
      </h3>

      <div className='flex gap-2 mb-2'>
        <Button
          size='small'
          text
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={(editor.isActive("h1") ? "font-bold text-white" : "") + " p-1"}>
          <b>H1</b>
        </Button>
        <Button
          size='small'
          text
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={(editor.isActive("h2") ? "font-bold text-white" : "") + " p-1"}>
          <b>H2</b>
        </Button>
        <Button
          size='small'
          text
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={(editor.isActive("h3") ? "font-bold text-white" : "") + " p-1"}>
          <b>H3</b>
        </Button>
        <Button
          size='small'
          text
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={(editor.isActive("bold") ? "font-bold text-white" : "") + " p-1"}>
          <b>B</b>
        </Button>
        <Button
          size='small'
          text
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={(editor.isActive("italic") ? "italic text-white" : "") + " p-1"}>
          <i>I</i>
        </Button>
        <Button
          size='small'
          text
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={(editor.isActive("bulletList") ? "text-white" : "") + " p-1"}>
          <span>• Lista</span>
        </Button>
        <Button
          size='small'
          text
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={(editor.isActive("orderedList") ? "text-white" : "") + " p-1"}>
          <span># Lista</span>
        </Button>
        {/* Add more buttons as needed */}
      </div>
      <EditorContent
        spellCheck={false}
        editor={editor}
        className='flex-1 flex text-yellow-400 thin-scrollbar p-inputtextarea p-inputtext p-component p-filled flex-column py-0'
      />
    </>
  );
}
