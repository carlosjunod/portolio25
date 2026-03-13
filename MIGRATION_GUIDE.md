# 📤 Migrating Your Content to Sanity

This guide will help you automatically export all your existing portfolio content directly to Sanity CMS.

## Prerequisites

1. **Sanity Account & Project**
   - Sign up at [sanity.io](https://www.sanity.io/)
   - Create a new project (choose "Blank" template)
   - Note your Project ID

2. **API Token**
   - Go to your [Sanity Dashboard](https://www.sanity.io/manage)
   - Select your project → API → Tokens
   - Click "Add API token"
   - Name: "Migration Token"
   - Permissions: **Editor** (required for creating content)
   - Copy the generated token

## Setup Steps

### 1. Configure Environment Variables

Add your Sanity credentials to `.env.local`:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=your_token_here
```

### 2. Configure CORS

In Sanity Dashboard → API → CORS Origins:
- Add `http://localhost:3333`
- Add your production URL when ready

### 3. Run the Migration

Execute the migration script:

```bash
npm run migrate
```

## What Gets Migrated

The script automatically migrates:

### ✅ Work Experiences
- All companies, roles, and date ranges
- Achievement bullets
- Technology stacks
- Proper ordering

### ✅ Personal Information
- Name and professional title
- Contact information
- Bio and social links

### ✅ Sample Projects
- 3 sample projects to get you started
- You can edit/replace these in the Studio

### ✅ Skills
- Common frontend, backend, and tool skills
- Proficiency levels
- Categories for organization

## After Migration

1. **Access Sanity Studio**
   ```
   http://localhost:3333/studio
   ```

2. **Sign in** with your Sanity account

3. **Review & Customize**:
   - Edit the sample personal information
   - Add real project details and images
   - Upload your profile image
   - Add your resume PDF
   - Adjust skill proficiency levels

4. **Add Missing Content**:
   - Project screenshots and galleries
   - GitHub/live URLs for projects
   - Additional skills
   - More detailed project descriptions

## Troubleshooting

### "Project ID not set"
- Make sure `NEXT_PUBLIC_SANITY_PROJECT_ID` is in `.env.local`
- Get your ID from sanity.io/manage

### "Token not set" 
- Add `SANITY_API_TOKEN` to `.env.local`
- Create token with Editor permissions in Sanity dashboard

### "Authentication error (401)"
- Your token is invalid or expired
- Generate a new token in Sanity dashboard

### "Permission error (403)"
- Your token needs "Editor" permissions
- Create a new token with proper permissions

## Manual Alternative

If you prefer to add content manually:
1. Go to http://localhost:3333/studio
2. Sign in with your Sanity account
3. Use the Studio interface to create content

## Next Steps

After successful migration:
- Your portfolio continues working with local data as fallback
- Sanity content takes priority when available
- Changes in Studio reflect immediately in development
- Deploy with confidence - fallback ensures no downtime