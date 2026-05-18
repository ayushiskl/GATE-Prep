import React, {useEffect, useState} from 'react'
import { Link } from 'react-router-dom'

export default function Explore(){
  const [items,setItems] = useState([])

  useEffect(async ()=>{
    const [subjectsRes,papersRes,mocksRes] = await Promise.all([
      fetch('/api/subjects'),
      fetch('/api/papers'),
      fetch('/api/mock-tests')
    ])
    const subjects = await subjectsRes.json()
    const papers = await papersRes.json()
    const mocks = await mocksRes.json()
    const paperFiles = papers.reduce((s,g)=>s+(g.files?g.files.length:0),0)
    setItems([
      {to:'/subjects', title:'Subjects', desc:'Study core topics and subtopics.', count:subjects.length, icon:'📚'},
      {to:'/papers', title:'Papers', desc:'Download year-wise PDFs.', count:paperFiles, icon:'📄'},
      {to:'/mock', title:'Mocks', desc:'Attempt full-length mock tests.', count:mocks.length, icon:'📝'},
      {to:'/analytics', title:'Analytics', desc:'Track your progress.', count:null, icon:'📊'}
    ])
  },[])

  return (
    <section className="section-block">
      <div className="section-header">
        <div>
          <p className="eyebrow">Explore</p>
          <h2>Jump to a section</h2>
        </div>
        <p className="section-description">Beautiful cards for quick navigation.</p>
      </div>

      <div className="card-grid">
        {items.map((it)=> (
          <article className="card glass-panel route-card" key={it.to}>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div className="route-icon">{it.icon}</div>
              <div>
                <h3>{it.title}</h3>
                <p>{it.desc}</p>
              </div>
            </div>
            <div style={{marginTop:12,display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
              <Link className="primary-btn" to={it.to}>Open</Link>
              {it.count!==null? <div className="route-count">{it.count} items</div> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
