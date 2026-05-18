import React, {useEffect, useState} from 'react'

export default function Papers(){
  const [papers,setPapers] = useState([])
  useEffect(()=>{ fetch('/api/papers').then(r=>r.json()).then(setPapers) },[])
  return (
    <section className="section-block">
      <div className="section-header">
        <div>
          <p className="eyebrow">Papers</p>
          <h2>Year-wise PDFs</h2>
        </div>
      </div>
      <div className="card-grid">
        {papers.map(g=> (
          <article className="card" key={g.year}>
            <h3>{g.year}</h3>
            <ul>{g.files.map(f=> <li key={f.name}><a href={f.url} target="_blank" rel="noreferrer">{f.name}</a></li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  )
}
