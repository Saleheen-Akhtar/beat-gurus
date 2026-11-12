export default {
  name: 'milestone',
  title: 'Milestones & Achievements',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Milestone Title (e.g. 500+ Shows Worldwide)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'subtitle',
      title: 'Subtitle or Metric',
      type: 'string',
    },
    {
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
    },
    {
      name: 'tag',
      title: 'Category Tag (e.g. Live Events, Global Reach)',
      type: 'string',
    },
    {
      name: 'image',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
    },
    {
      name: 'size',
      title: 'Card Size',
      type: 'string',
      options: {
        list: [
          { title: 'Standard (1 Column)', value: 'small' },
          { title: 'Large Featured (2 Columns)', value: 'large' },
        ],
        layout: 'radio',
      },
      initialValue: 'small',
    },
    {
      name: 'order',
      title: 'Display Order',
      type: 'number',
      initialValue: 10,
    },
  ],
};
