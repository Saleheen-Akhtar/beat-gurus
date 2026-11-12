export default {
  name: 'instrument',
  title: 'Instruments',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Instrument Name (e.g. Djembe)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'subtitle',
      title: 'Short Subtitle / Hook',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'origin',
      title: 'Cultural Origin (e.g. West Africa, Australia)',
      type: 'string',
    },
    {
      name: 'role',
      title: 'Role in Performance (e.g. Primary Rhythm Anchor)',
      type: 'string',
    },
    {
      name: 'desc',
      title: 'Full Description',
      type: 'text',
      rows: 4,
    },
    {
      name: 'image',
      title: 'Instrument Photo',
      type: 'image',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'order',
      title: 'Display Order',
      type: 'number',
      initialValue: 10,
    },
  ],
};
