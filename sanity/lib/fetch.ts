import {client} from './client'
import {
  experiencesQuery,
  projectsQuery,
  featuredProjectsQuery,
  skillsQuery,
  personalInfoQuery,
  projectBySlugQuery,
} from './queries'

export async function getExperiences() {
  return await client.fetch(experiencesQuery)
}

export async function getProjects() {
  return await client.fetch(projectsQuery)
}

export async function getFeaturedProjects() {
  return await client.fetch(featuredProjectsQuery)
}

export async function getSkills() {
  return await client.fetch(skillsQuery)
}

export async function getPersonalInfo() {
  return await client.fetch(personalInfoQuery)
}

export async function getProjectBySlug(slug: string) {
  return await client.fetch(projectBySlugQuery, {slug})
}