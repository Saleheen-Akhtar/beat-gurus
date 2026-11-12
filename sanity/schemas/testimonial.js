export default {
  name: 'testimonial',
  title: 'Testimonials & Reviews',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Client / Reviewer Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'role',
      title: 'Role or Event Type (e.g. Corporate Event, Wedding)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'text',
      title: 'Review / Quote',
      type: 'text',
      rows: 4,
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
