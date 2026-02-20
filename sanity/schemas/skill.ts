import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'skill',
  title: 'Skills',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Skill Name',
      type: 'string',
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          {title: 'Frontend', value: 'frontend'},
          {title: 'Backend', value: 'backend'},
          {title: 'Database', value: 'database'},
          {title: 'DevOps', value: 'devops'},
          {title: 'Tools', value: 'tools'},
          {title: 'Languages', value: 'languages'},
          {title: 'Frameworks', value: 'frameworks'},
          {title: 'Other', value: 'other'},
        ],
      },
      validation: Rule => Rule.required(),
    }),
    defineField({
      name: 'proficiency',
      title: 'Proficiency Level',
      type: 'number',
      description: '1-10 scale',
      validation: Rule => Rule.required().min(1).max(10),
    }),
    defineField({
      name: 'icon',
      title: 'Skill Icon',
      type: 'image',
      description: 'Optional icon or logo for the skill',
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first',
      initialValue: 0,
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'category',
      media: 'icon',
      proficiency: 'proficiency',
    },
    prepare({title, subtitle, media, proficiency}) {
      return {
        title,
        subtitle: `${subtitle} - Level ${proficiency}/10`,
        media,
      }
    },
  },
})