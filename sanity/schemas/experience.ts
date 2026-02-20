import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'experience',
  title: 'Work Experience',
  type: 'document',
  fields: [
    defineField({
      name: 'company',
      title: 'Company Name',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Job Role',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'startDate',
      title: 'Start Date',
      type: 'date',
      options: {
        dateFormat: 'MMM YYYY',
      },
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'endDate',
      title: 'End Date',
      type: 'date',
      options: {
        dateFormat: 'MMM YYYY',
      },
      description: 'Leave empty if currently working here',
      hidden: ({document}) => document?.currentlyWorking === true,
    }),
    defineField({
      name: 'currentlyWorking',
      title: 'Currently Working Here',
      type: 'boolean',
      description: 'Check if this is your current position',
      initialValue: false,
    }),
    defineField({
      name: 'bullets',
      title: 'Key Achievements',
      type: 'array',
      of: [{
        type: 'text',
        rows: 2,
      }],
      validation: Rule => Rule.required().min(1).max(5),
      description: 'Add 1-5 key achievements or responsibilities',
    }),
    defineField({
      name: 'techStack',
      title: 'Technologies Used',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        layout: 'tags',
      },
      validation: Rule => Rule.max(10),
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first',
      initialValue: 0,
      validation: Rule => Rule.min(0),
    }),
  ],
  preview: {
    select: {
      title: 'company',
      subtitle: 'role',
      startDate: 'startDate',
      endDate: 'endDate',
      currentlyWorking: 'currentlyWorking',
    },
    prepare({title, subtitle, startDate, endDate, currentlyWorking}) {
      const formatDate = (date: string) => {
        if (!date) return ''
        const d = new Date(date)
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      }
      
      const start = formatDate(startDate)
      const end = currentlyWorking ? 'Present' : formatDate(endDate)
      const dateRange = end ? `${start} - ${end}` : start
      
      return {
        title: `${title}`,
        subtitle: `${subtitle} (${dateRange})`,
      }
    },
  },
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [
        {field: 'order', direction: 'asc'}
      ]
    },
    {
      title: 'Start Date (Newest First)',
      name: 'startDateDesc',
      by: [
        {field: 'startDate', direction: 'desc'}
      ]
    },
  ],
})