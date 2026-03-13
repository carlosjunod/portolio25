#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({path: '.env.local'})
require('dotenv').config({path: '.env'})

const {createClient} = require('@sanity/client')
const {experiences} = require('../src/data/experiences')

// Sanity client configuration
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
})

// Sample data for other content types
const personalInfo = {
  _type: 'personalInfo',
  _id: 'personal-info-singleton',
  name: 'Carlos Junod',
  title: 'Senior Front-End Developer',
  email: 'your.email@example.com',
  location: 'Your Location',
  bio: 'Experienced Front-End Developer with a strong background in React, TypeScript, and modern web technologies.',
  socialLinks: {
    github: 'https://github.com/yourusername',
    linkedin: 'https://linkedin.com/in/yourusername',
  }
}

const sampleProjects = [
  {
    _type: 'project',
    title: 'E-Commerce Platform',
    slug: {current: 'e-commerce-platform'},
    description: 'A full-featured e-commerce platform built with Next.js and Stripe',
    techStack: ['Next.js', 'React', 'Stripe', 'Tailwind CSS'],
    featured: true,
    order: 1,
  },
  {
    _type: 'project',
    title: 'Task Management App',
    slug: {current: 'task-management-app'},
    description: 'A collaborative task management application with real-time updates',
    techStack: ['React', 'Node.js', 'Socket.io', 'MongoDB'],
    featured: true,
    order: 2,
  },
  {
    _type: 'project',
    title: 'Weather Dashboard',
    slug: {current: 'weather-dashboard'},
    description: 'A responsive weather dashboard with location-based forecasts',
    techStack: ['React', 'TypeScript', 'Weather API', 'Chart.js'],
    featured: false,
    order: 3,
  }
]

const sampleSkills = [
  // Frontend
  {_type: 'skill', name: 'React.js', category: 'frontend', proficiency: 10, order: 1},
  {_type: 'skill', name: 'Next.js', category: 'frontend', proficiency: 9, order: 2},
  {_type: 'skill', name: 'TypeScript', category: 'frontend', proficiency: 9, order: 3},
  {_type: 'skill', name: 'JavaScript', category: 'frontend', proficiency: 10, order: 4},
  {_type: 'skill', name: 'HTML/CSS', category: 'frontend', proficiency: 10, order: 5},
  {_type: 'skill', name: 'Tailwind CSS', category: 'frontend', proficiency: 8, order: 6},
  
  // Backend
  {_type: 'skill', name: 'Node.js', category: 'backend', proficiency: 8, order: 1},
  {_type: 'skill', name: 'Express.js', category: 'backend', proficiency: 7, order: 2},
  {_type: 'skill', name: 'Spring Boot', category: 'backend', proficiency: 6, order: 3},
  
  // Tools
  {_type: 'skill', name: 'Git', category: 'tools', proficiency: 9, order: 1},
  {_type: 'skill', name: 'Docker', category: 'tools', proficiency: 7, order: 2},
  {_type: 'skill', name: 'Jest', category: 'tools', proficiency: 9, order: 3},
  {_type: 'skill', name: 'Webpack', category: 'tools', proficiency: 8, order: 4},
]

async function migrateData() {
  console.log('🚀 Starting migration to Sanity...\n')

  // Check if we have the necessary environment variables
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    console.error('❌ Error: NEXT_PUBLIC_SANITY_PROJECT_ID is not set in .env.local')
    console.log('\n📝 Please add your Sanity project ID to .env.local:')
    console.log('   NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id')
    process.exit(1)
  }

  if (!process.env.SANITY_API_TOKEN) {
    console.warn('⚠️  Warning: SANITY_API_TOKEN is not set')
    console.log('\n📝 To create a token:')
    console.log('   1. Go to https://www.sanity.io/manage')
    console.log('   2. Select your project → API → Tokens')
    console.log('   3. Add new token with "Editor" permissions')
    console.log('   4. Add to .env.local: SANITY_API_TOKEN=your_token\n')
    console.log('For now, you can manually add content via the Studio.\n')
    process.exit(1)
  }

  try {
    // Migrate Personal Info
    console.log('📝 Migrating personal info...')
    await client.createOrReplace(personalInfo)
    console.log('   ✅ Personal info migrated')

    // Migrate Experiences
    console.log('\n💼 Migrating work experiences...')
    for (let i = 0; i < experiences.length; i++) {
      const exp = experiences[i]
      const doc = {
        _type: 'experience',
        _id: `experience-${i + 1}`,
        company: exp.company,
        role: exp.role,
        startDate: exp.startDate,
        endDate: exp.endDate || null,
        bullets: exp.bullets,
        techStack: exp.techStack,
        order: i,
      }
      await client.createOrReplace(doc)
      console.log(`   ✅ ${exp.company} - ${exp.role}`)
    }

    // Migrate Projects
    console.log('\n🚀 Migrating projects...')
    for (const project of sampleProjects) {
      const id = project.slug.current
      await client.createOrReplace({...project, _id: `project-${id}`})
      console.log(`   ✅ ${project.title}`)
    }

    // Migrate Skills
    console.log('\n🎯 Migrating skills...')
    for (let i = 0; i < sampleSkills.length; i++) {
      const skill = sampleSkills[i]
      await client.createOrReplace({...skill, _id: `skill-${i + 1}`})
      console.log(`   ✅ ${skill.name} (${skill.category})`)
    }

    console.log('\n🎉 Migration completed successfully!')
    console.log('\n📌 Next steps:')
    console.log('   1. Visit http://localhost:3333/studio')
    console.log('   2. Sign in with your Sanity account')
    console.log('   3. Review and edit your migrated content')
    console.log('   4. Add images, additional projects, and customize as needed')

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message)
    if (error.statusCode === 401) {
      console.log('\n🔑 Authentication error. Please check your SANITY_API_TOKEN')
    } else if (error.statusCode === 403) {
      console.log('\n🔒 Permission error. Make sure your token has "Editor" permissions')
    }
    process.exit(1)
  }
}

// Run migration
migrateData()