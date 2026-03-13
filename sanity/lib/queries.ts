import {groq} from 'next-sanity'

export const experiencesQuery = groq`
  *[_type == "experience"] | order(order asc, startDate desc) {
    _id,
    company,
    role,
    startDate,
    endDate,
    currentlyWorking,
    bullets,
    techStack,
    order
  }
`

export const projectsQuery = groq`
  *[_type == "project"] | order(featured desc, order asc) {
    _id,
    title,
    slug,
    description,
    longDescription,
    image,
    gallery,
    techStack,
    liveUrl,
    githubUrl,
    featured,
    order
  }
`

export const featuredProjectsQuery = groq`
  *[_type == "project" && featured == true] | order(order asc) {
    _id,
    title,
    slug,
    description,
    image,
    techStack,
    liveUrl,
    githubUrl
  }
`

export const skillsQuery = groq`
  *[_type == "skill"] | order(category asc, order asc) {
    _id,
    name,
    category,
    proficiency,
    icon,
    order
  }
`

export const personalInfoQuery = groq`
  *[_type == "personalInfo"][0] {
    _id,
    name,
    title,
    email,
    phone,
    location,
    bio,
    aboutMe,
    resumeFile,
    profileImage,
    socialLinks
  }
`

export const projectBySlugQuery = groq`
  *[_type == "project" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    description,
    longDescription,
    image,
    gallery,
    techStack,
    liveUrl,
    githubUrl
  }
`