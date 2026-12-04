import { describe, expect, it } from 'vitest';
import { toStoredContent } from '@/lib/blog/content-storage';
import type { ContentNode } from '@/lib/blog/schema';

describe('Article content storage', () => {
  it('preserves nested text, formatting and media references', () => {
    const content: ContentNode = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Business growth', marks: [{ type: 'bold' }] }],
        },
        { type: 'image', attrs: { mediaId: '3a499fd1-0902-491b-9721-cb3639b8fb03', alt: 'Our team' } },
      ],
    };

    expect(toStoredContent(content)).toEqual(content);
  });

  it('omits optional undefined properties without changing empty paragraphs', () => {
    const content: ContentNode = {
      type: 'doc',
      text: undefined,
      content: [{ type: 'paragraph', attrs: { title: undefined }, content: undefined }],
    };

    expect(toStoredContent(content)).toEqual({
      type: 'doc',
      content: [{ type: 'paragraph', attrs: {} }],
    });
  });
});