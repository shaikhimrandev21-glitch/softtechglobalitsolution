import { z } from 'zod';
import type { ContentNode } from './schema';

/** Validate editor content before writing it to the local JSON store. */
export function toStoredContent(content: ContentNode): ContentNode {
  return z.json().parse(JSON.parse(JSON.stringify(content))) as ContentNode;
}
