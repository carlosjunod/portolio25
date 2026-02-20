#!/usr/bin/env node

// Load environment variables
require('dotenv').config({path: '.env.local'})
require('dotenv').config({path: '.env'})

const {createClient} = require('@sanity/client')

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
})

// Helper to convert string dates to ISO format
function convertToISODate(dateStr) {
  if (!dateStr) return null
  
  // Already in ISO format
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}/)) {
    return dateStr.split('T')[0] // Just the date part
  }
  
  // Format like "Jul 2023"
  const monthMap = {
    'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
    'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
    'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
  }
  
  const parts = dateStr.split(' ')
  if (parts.length === 2) {
    const month = monthMap[parts[0]]
    const year = parts[1]
    if (month && year) {
      return `${year}-${month}-01` // First day of the month
    }
  }
  
  // Format like "2023"
  if (dateStr.match(/^\d{4}$/)) {
    return `${dateStr}-01-01`
  }
  
  return null
}

async function updateDates() {
  console.log('🔄 Updating date formats in Sanity...\n')

  try {
    // Fetch all experiences
    const experiences = await client.fetch(`*[_type == "experience"]`)
    
    console.log(`Found ${experiences.length} experiences to update\n`)
    
    for (const exp of experiences) {
      let updates = {}
      let needsUpdate = false
      
      // Check if startDate needs conversion
      if (exp.startDate && typeof exp.startDate === 'string' && !exp.startDate.match(/^\d{4}-\d{2}-\d{2}/)) {
        const newDate = convertToISODate(exp.startDate)
        if (newDate) {
          updates.startDate = newDate
          needsUpdate = true
          console.log(`  📅 ${exp.company}: Converting startDate "${exp.startDate}" to "${newDate}"`)
        }
      }
      
      // Check if endDate needs conversion
      if (exp.endDate && typeof exp.endDate === 'string' && !exp.endDate.match(/^\d{4}-\d{2}-\d{2}/)) {
        if (exp.endDate.toLowerCase() === 'present' || exp.endDate === null) {
          updates.currentlyWorking = true
          updates.endDate = null
          needsUpdate = true
          console.log(`  📅 ${exp.company}: Setting as currently working`)
        } else {
          const newDate = convertToISODate(exp.endDate)
          if (newDate) {
            updates.endDate = newDate
            updates.currentlyWorking = false
            needsUpdate = true
            console.log(`  📅 ${exp.company}: Converting endDate "${exp.endDate}" to "${newDate}"`)
          }
        }
      }
      
      // Update the document if needed
      if (needsUpdate) {
        await client.patch(exp._id).set(updates).commit()
        console.log(`  ✅ ${exp.company} updated\n`)
      } else {
        console.log(`  ⏭️  ${exp.company} already in correct format\n`)
      }
    }
    
    console.log('✅ Date format update completed!')
    console.log('\n📌 Next steps:')
    console.log('   1. Refresh your Studio at http://localhost:3333/studio')
    console.log('   2. Check that dates now show with date pickers')
    console.log('   3. Your site should work without errors now')
    
  } catch (error) {
    console.error('❌ Error updating dates:', error.message)
    process.exit(1)
  }
}

// Run the update
updateDates()