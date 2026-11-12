export default {
  name: 'show',
  title: 'Show Types & Formats',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Show Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug (URL path)',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'description',
      title: 'Card Summary (Short)',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'longDescription',
      title: 'Full Event Description',
      type: 'text',
      rows: 6,
    },
    {
      name: 'image',
      title: 'Cover / Hero Image',
      type: 'image',
      options: {
        hotspot: true, // Enables visual cropping so band faces/drums stay centered
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'duration',
      title: 'Performance Duration (e.g. 45-90 minutes)',
      type: 'string',
    },
    {
      name: 'idealFor',
      title: 'Ideal For (e.g. Corporate Galas, Weddings)',
      type: 'string',
    },
    {
      name: 'highlights',
      title: 'Key Highlights',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'gallery',
      title: 'Event Gallery (Photos)',
      type: 'array',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
        },
      ],
    },
    {
      name: 'order',
      title: 'Display Order',
      type: 'number',
      initialValue: 10,
    },
  ],
};
