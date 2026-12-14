import { defineCatalog } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { z } from 'zod';

export const blocks = {
  Stack: { props: z.strictObject({}), description: 'Vertical layout.' },
  Card: { props: z.strictObject({ title: z.string() }), description: 'A grouping with a heading.' },
  Metric: { props: z.strictObject({ label: z.string(), value: z.string() }), description: 'One measured value.' },
  Badge: { props: z.strictObject({ text: z.string() }), description: 'A short label.' },
  Text: { props: z.strictObject({ text: z.string() }), description: 'Plain text.' },
  DataTable: { props: z.strictObject({ query: z.string() }), description: 'Server-paged quality table.' },
};

export const catalog = defineCatalog(schema, { components: blocks, actions: {} });
