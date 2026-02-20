# Sanity CMS Integration Guide

## Setup Instructions

### 1. Create a Sanity Project

1. Go to [sanity.io](https://www.sanity.io/) and sign up/login
2. Create a new project from the dashboard
3. Choose the "Blank" template
4. Note your Project ID and Dataset name (usually "production")

### 2. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`:
```bash
cp .env.local.example .env.local
```

2. Add your Sanity project details:
```
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
```

### 3. Configure CORS Settings

In your Sanity project dashboard:
1. Go to Settings → API
2. Add your development URL to CORS origins: `http://localhost:3000`
3. Add your production URL when deploying

### 4. Access Sanity Studio

The Sanity Studio is embedded in your Next.js app at:
```
http://localhost:3000/studio
```

### 5. Content Structure

The CMS includes the following schemas:

#### Personal Information
- Name, title, contact info
- Bio and about section
- Social links
- Resume file upload

#### Work Experience
- Company name and role
- Date range
- Key achievements (bullets)
- Technology stack
- Display order

#### Projects
- Title and description
- Images and gallery
- Technology stack
- Live URL and GitHub links
- Featured flag for homepage display

#### Skills
- Skill name and category
- Proficiency level (1-10)
- Optional icon
- Display order

## Usage in Components

### Fetching Data

The portfolio uses a hybrid approach:
1. Attempts to fetch from Sanity CMS
2. Falls back to local data if Sanity is unavailable

Example usage:
```tsx
import {getExperiences} from '../sanity/lib/fetch'

const experiences = await getExperiences()
```

### Image Handling

Use the `urlFor` helper for Sanity images:
```tsx
import {urlFor} from '../sanity/lib/client'

<img src={urlFor(image).url()} alt="..." />
```

## Content Management

1. Navigate to `/studio` in your app
2. Log in with your Sanity account
3. Create and manage content through the intuitive interface
4. Content updates are reflected immediately (or after cache refresh in production)

## Deployment Notes

When deploying to production:
1. Add your production URL to Sanity CORS settings
2. Ensure environment variables are set in your hosting platform
3. The studio will be available at `yoursite.com/studio`

## Troubleshooting

- **No content showing**: Check environment variables and CORS settings
- **Studio not loading**: Verify project ID and dataset name
- **Images not loading**: Check CORS settings include your domain
- **Fallback data showing**: This is normal if Sanity is not configured yet