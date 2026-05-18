import React, {useEffect, useState} from 'react'

export default function Home(){
  const [summary,setSummary] = useState(null)

  useEffect(()=>{
    fetch('/api/summary').then(r=>r.json()).then(setSummary)
  },[])

  return (
    <section className="hero-section compact">
      <div className="hero-copy">
        <span className="eyebrow">GATE CSE</span>
        <h2>Focused revision, anytime</h2>
        <p className="section-description">Short landing with quick search and featured subjects to get you started fast.</p>

        <div className="search-wrap">
          <input className="search-input" placeholder="Search subjects or topics (e.g. Algorithms)" />
          <div className="search-results"></div>
        </div>

        <div className="hero-buttons">
          <a className="primary-btn" href="/mock">Start Mock</a>
          <a className="secondary-btn" href="/explore">Explore</a>
        </div>
      </div>

      <div className="hero-panel glass-panel">
        <h3>Live Summary</h3>
        <div className="summary-grid">
          <div><p className="summary-label">Next Mock</p><strong>{summary?.nextMock ?? '--'}</strong></div>
          <div><p className="summary-label">Progress</p><strong>{summary?.progressPercentage ?? '--'}%</strong></div>
          <div><p className="summary-label">Focus Topic</p><strong>{summary?.focusSubject ?? '--'}</strong></div>
          <div><p className="summary-label">Days Left</p><strong>{summary?.daysLeft ?? '--'}</strong></div>
        </div>
      </div>
    </section>
  )
}
