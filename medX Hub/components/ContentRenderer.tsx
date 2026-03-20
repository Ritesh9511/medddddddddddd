'use client'

interface ContentProps {
  type: 'video' | 'audio' | 'pdf' | 'pyq' | 'shortnotes' | 'image'
  link: string
  title: string
}

export default function ContentRenderer({ type, link, title }: ContentProps) {
  // Universal URL parsing
  let processedLink = link;
  
  // Extract src from iframe tag if user pastes embed code
  if (processedLink.includes('<iframe')) {
      const match = processedLink.match(/src="([^"]+)"/);
      if (match) processedLink = match[1];
  }
  
  // Google drive translation
  if (processedLink.includes('drive.google.com') && !processedLink.includes('/preview')) {
      processedLink = processedLink.replace('/view?usp=sharing', '/preview').replace('/view', '/preview'); 
  }
  // Youtube embed translation
  if (processedLink.includes('youtube.com/watch?v=')) {
      let vid = processedLink.split('v=')[1].split('&')[0];
      processedLink = `https://www.youtube.com/embed/${vid}`;
  } else if (processedLink.includes('youtu.be/')) {
      let vid = processedLink.split('.be/')[1].split('?')[0];
      processedLink = `https://www.youtube.com/embed/${vid}`;
  }
  // Bunny.net Stream translation
  if (processedLink.includes('iframe.mediadelivery.net/play/')) {
      processedLink = processedLink.replace('/play/', '/embed/');
  }

  const renderMedia = () => {
    switch (type) {
      case 'video':
        return (
          <div className="video-container">
            <iframe 
              src={processedLink} 
              loading="lazy" 
              allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;" 
              allowFullScreen>
            </iframe>
          </div>
        )
      case 'audio':
        return (
          <div style={{padding: '3rem 2rem', textAlign: 'center', background: 'var(--secondary-color)', borderRadius: '8px'}}>
            <h3 style={{color: 'var(--primary-color)', marginBottom: '1.5rem'}}>Play {title}</h3>
            <audio controls style={{width: '100%', maxWidth: '600px', outline: 'none'}}>
              <source src={processedLink} />
              Your browser does not support the audio element.
            </audio>
          </div>
        )
      case 'pdf':
      case 'pyq':
      case 'shortnotes':
        return (
          <div className="pdf-container" style={{height: '80vh', border: '1px solid #ccc', borderRadius: '12px', overflow: 'hidden'}}>
            <iframe src={processedLink} title={title} style={{width: '100%', height: '100%', border: 'none'}}></iframe>
          </div>
        )
      case 'image':
        return (
          <div style={{textAlign: 'center', padding: '1rem'}}>
            <img 
              src={processedLink} 
              alt={title} 
              style={{maxWidth: '100%', maxHeight: '75vh', borderRadius: '12px', objectFit: 'contain', boxShadow: '0 4px 15px rgba(0,0,0,0.1)'}} 
            />
          </div>
        )
      default:
        return <p>Unsupported format.</p>
    }
  }

  return (
    <div className="media-container">
      {renderMedia()}
    </div>
  )
}
