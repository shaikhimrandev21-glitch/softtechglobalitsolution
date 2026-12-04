import type { JSONContent } from '@tiptap/core';
import type { ContentNode } from './schema';

/** Omit absent optional fields at the editor's strict JSON boundary. */
export function toEditorContent(node: ContentNode): JSONContent {
  return {
    type: node.type,
    ...(node.text !== undefined ? { text: node.text } : {}),
    ...(node.attrs !== undefined ? { attrs: node.attrs } : {}),
    ...(node.marks !== undefined ? { marks: node.marks.map(mark => ({
      type: mark.type,
      ...(mark.attrs !== undefined ? { attrs: mark.attrs } : {}),
    })) } : {}),
    ...(node.content !== undefined ? { content: node.content.map(toEditorContent) } : {}),
  };
}