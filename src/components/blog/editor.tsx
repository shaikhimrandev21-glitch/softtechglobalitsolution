import { useState } from 'react';
import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import { Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, Underline, Strikethrough, Heading2, Heading3, List, ListOrdered, Quote, Code, Minus, Link2, ImagePlus, Film, Undo2, Redo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { articleSchema, extractYouTubeId, type ContentNode } from '@/lib/blog/schema';
import { toEditorContent } from '@/lib/blog/editor-content';
import { MediaPicker } from './media-picker';

const MediaImage = Image.extend({
  addAttributes() {
    return { ...this.parent?.(), mediaId: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute('data-media-id'), renderHTML: (a: { mediaId?: string | null }) => (a.mediaId ? { 'data-media-id': a.mediaId } : {}) } };
  },
});
const Video = Node.create({
  name: 'video', group: 'block', atom: true,
  addAttributes() { return { mediaId: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute('data-media-id'), renderHTML: (a: { mediaId?: string | null }) => (a.mediaId ? { 'data-media-id': a.mediaId } : {}) }, youtubeId: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute('data-youtube-id'), renderHTML: (a: { youtubeId?: string | null }) => (a.youtubeId ? { 'data-youtube-id': a.youtubeId } : {}) }, src: { default: null }, title: { default: null } }; },
  parseHTML() { return [{ tag: 'video[data-media-id]' }, { tag: 'iframe[data-youtube-id]' }]; },
  renderHTML({ node, HTMLAttributes }) { return node.attrs.youtubeId ? ['iframe', mergeAttributes(HTMLAttributes, { src: `https://www.youtube-nocookie.com/embed/${node.attrs.youtubeId}`, allowfullscreen: 'true' })] : ['video', mergeAttributes(HTMLAttributes, { controls: 'true', preload: 'metadata' })]; },
});

export function ArticleEditor({ initial, onChange }: { initial: ContentNode; onChange: (c: ContentNode) => void }) {
  const [picker, setPicker] = useState<'image' | 'video' | null>(null);
  const editor = useEditor({
    immediatelyRender: false, shouldRerenderOnTransaction: true,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }), MediaImage, Video, Placeholder.configure({ placeholder: 'Write your article…' })],
    content: toEditorContent(initial),
    editorProps: { attributes: { class: 'article-content tiptap px-5 py-4', 'aria-label': 'Article content' } },
    onUpdate: ({ editor: e }) => onChange(articleSchema.shape.content.parse(e.getJSON())),
  });
  if (!editor) return <div className="min-h-[380px] rounded-md border border-input" />;
  return <div className="rounded-md border border-input bg-background">
    <Toolbar editor={editor} onMedia={(kind) => {
      if (kind === 'image') { setPicker('image'); return; }
      const url = window.prompt('Paste a YouTube video URL');
      if (url === null) return;
      const youtubeId = extractYouTubeId(url);
      if (!youtubeId) { window.alert('Enter a valid YouTube video URL.'); return; }
      editor.chain().focus().insertContent({ type: 'video', attrs: { youtubeId, title: 'YouTube video' } }).run();
    }} />
    <EditorContent editor={editor} />
    <MediaPicker open={picker !== null} kind="image" onOpenChange={(v) => !v && setPicker(null)} onPick={(m) => {
      editor.chain().focus().insertContent({ type: 'image', attrs: { src: m.url, alt: m.label.replace(/\.[a-z0-9]+$/i, ''), mediaId: m.id } }).run();
    }} />
  </div>;
}

function Toolbar({ editor, onMedia }: { editor: Editor; onMedia: (k: 'image' | 'video') => void }) {
  const items = [
    { label: 'Bold', Icon: Bold, active: editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
    { label: 'Italic', Icon: Italic, active: editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
    { label: 'Underline', Icon: Underline, active: editor.isActive('underline'), run: () => editor.chain().focus().toggleUnderline().run() },
    { label: 'Strikethrough', Icon: Strikethrough, active: editor.isActive('strike'), run: () => editor.chain().focus().toggleStrike().run() },
    { label: 'Heading', Icon: Heading2, active: editor.isActive('heading', { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: 'Subheading', Icon: Heading3, active: editor.isActive('heading', { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: 'Bullet list', Icon: List, active: editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: 'Numbered list', Icon: ListOrdered, active: editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: 'Quote', Icon: Quote, active: editor.isActive('blockquote'), run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: 'Code block', Icon: Code, active: editor.isActive('codeBlock'), run: () => editor.chain().focus().toggleCodeBlock().run() },
    { label: 'Divider', Icon: Minus, active: false, run: () => editor.chain().focus().setHorizontalRule().run() },
    { label: 'Link', Icon: Link2, active: editor.isActive('link'), run: () => {
      const prev = editor.getAttributes('link')['href'] as string | undefined;
      const url = window.prompt('Link address (https://…). Leave empty to remove.', prev ?? 'https://');
      if (url === null) return;
      if (!url.trim()) { editor.chain().focus().unsetLink().run(); return; }
      if (!/^(https?:\/\/|mailto:|tel:)/i.test(url)) { window.alert('Links must start with https://, mailto: or tel:'); return; }
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    } },
    { label: 'Insert image', Icon: ImagePlus, active: false, run: () => onMedia('image') },
    { label: 'Insert video', Icon: Film, active: false, run: () => onMedia('video') },
    { label: 'Undo', Icon: Undo2, active: false, run: () => editor.chain().focus().undo().run() },
    { label: 'Redo', Icon: Redo2, active: false, run: () => editor.chain().focus().redo().run() },
  ];
  return <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-border bg-card p-2">{items.map(({ label, Icon, active, run }) =>
    <Button key={label} type="button" size="icon" variant={active ? 'secondary' : 'ghost'} title={label} aria-label={label} aria-pressed={active} onClick={run}><Icon /></Button>)}</div>;
}
