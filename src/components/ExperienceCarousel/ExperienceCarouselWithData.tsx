import {useEffect, useState} from 'react'
import CarouselContainer from './CarouselContainer'
import type {Experience} from './ExperienceCard'
import {getExperiences} from '../../../sanity/lib/fetch'
import {experiences as fallbackExperiences} from '../../data/experiences'

export default function ExperienceCarouselWithData() {
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const sanityExperiences = await getExperiences()
        
        if (sanityExperiences && sanityExperiences.length > 0) {
          const formattedExperiences: Experience[] = sanityExperiences.map((exp: any, idx: number) => {
            const slug = exp.company.toLowerCase().replace(/[^\w]+/g, '-').replace(/(^-|-$)/g, '')
            
            // Format dates properly (handle both date objects and strings)
            const formatDate = (date: any) => {
              if (!date) return null
              if (typeof date === 'string') {
                // If it's already a string (old format), check if it's a date string
                if (date.match(/^\d{4}-\d{2}-\d{2}/)) {
                  const d = new Date(date)
                  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                }
                return date // Return as-is if it's already formatted
              }
              return date
            }
            
            const startDate = formatDate(exp.startDate)
            const endDate = exp.currentlyWorking ? 'Present' : formatDate(exp.endDate) || 'Present'
            
            return {
              id: exp._id || String(idx + 1),
              companyLogo: `/logos/${slug}.png`,
              alt: `Logo de ${exp.company}`,
              companyName: exp.company,
              position: exp.role,
              dateRange: `${startDate} - ${endDate}`,
              responsibilities: exp.bullets || [],
              technologies: exp.techStack || [],
            }
          })
          setExperiences(formattedExperiences)
        } else {
          const fallback: Experience[] = fallbackExperiences.map((exp, idx) => {
            const slug = exp.company.toLowerCase().replace(/[^\w]+/g, '-').replace(/(^-|-$)/g, '')
            const end = exp.endDate ?? 'Present'
            return {
              id: String(idx + 1),
              companyLogo: `/logos/${slug}.png`,
              alt: `Logo de ${exp.company}`,
              companyName: exp.company,
              position: exp.role,
              dateRange: `${exp.startDate} - ${end}`,
              responsibilities: exp.bullets,
              technologies: exp.techStack,
            }
          })
          setExperiences(fallback)
        }
      } catch (error) {
        console.error('Error fetching experiences from Sanity:', error)
        const fallback: Experience[] = fallbackExperiences.map((exp, idx) => {
          const slug = exp.company.toLowerCase().replace(/[^\w]+/g, '-').replace(/(^-|-$)/g, '')
          const end = exp.endDate ?? 'Present'
          return {
            id: String(idx + 1),
            companyLogo: `/logos/${slug}.png`,
            alt: `Logo de ${exp.company}`,
            companyName: exp.company,
            position: exp.role,
            dateRange: `${exp.startDate} - ${end}`,
            responsibilities: exp.bullets,
            technologies: exp.techStack,
          }
        })
        setExperiences(fallback)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return <div>Loading experiences...</div>
  }

  return <CarouselContainer experiences={experiences} />
}