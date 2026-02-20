export default function StudioStatus() {
  return (
    <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Sanity Studio Status</h1>
      
      <div style={{ background: '#f0f0f0', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
        <h2>⚠️ Known Issue</h2>
        <p>The Sanity Studio has a compatibility issue with styled-components in the current setup.</p>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h2>✅ What's Working:</h2>
        <ul>
          <li>✅ Main portfolio site: <a href="http://localhost:3333">http://localhost:3333</a></li>
          <li>✅ Data fetching from Sanity CMS</li>
          <li>✅ Content is synced and displayed correctly</li>
          <li>✅ All your migrated data is safe in Sanity</li>
        </ul>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h2>🔧 Alternative Ways to Manage Content:</h2>
        <ol>
          <li>
            <strong>Use Sanity's hosted Studio:</strong>
            <br />
            Visit <a href="https://www.sanity.io/manage" target="_blank">sanity.io/manage</a> → Select your project → "Launch Studio"
            <br />
            This will give you the full Studio experience without local issues.
          </li>
          <li style={{ marginTop: '15px' }}>
            <strong>Use the API directly:</strong>
            <br />
            Your content can be managed via the migration scripts we created.
          </li>
          <li style={{ marginTop: '15px' }}>
            <strong>Use Sanity Vision:</strong>
            <br />
            Query and update content directly via GROQ queries.
          </li>
        </ol>
      </div>

      <div style={{ marginTop: '30px', background: '#e8f5e9', padding: '20px', borderRadius: '8px' }}>
        <h2>💡 Recommendation</h2>
        <p>
          Use <strong>Sanity's hosted Studio</strong> at{' '}
          <a href="https://wckryqy2.sanity.studio" target="_blank">
            https://wckryqy2.sanity.studio
          </a>
          {' '}for the best experience.
        </p>
        <p style={{ marginTop: '10px' }}>
          This avoids all local compatibility issues and provides the full Studio features including:
        </p>
        <ul>
          <li>Date pickers for experience dates</li>
          <li>Rich text editing for projects</li>
          <li>Image uploads and management</li>
          <li>Real-time preview of changes</li>
        </ul>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h3>Your Sanity Project Details:</h3>
        <code style={{ 
          display: 'block', 
          background: '#f5f5f5', 
          padding: '15px', 
          borderRadius: '4px',
          marginTop: '10px'
        }}>
          Project ID: wckryqy2<br />
          Dataset: production<br />
          Studio URL: https://wckryqy2.sanity.studio
        </code>
      </div>
    </div>
  )
}