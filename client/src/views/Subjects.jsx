import React, {useEffect, useState} from 'react'

export default function Subjects(){
  const [subjects,setSubjects] = useState([])
  useEffect(()=>{ fetch('/api/subjects').then(r=>r.json()).then(setSubjects) },[])
  return (
    <section className="section-block">
      <div className="section-header">
        <div>
          <p className="eyebrow">Core subjects</p>
          <h2>Important GATE CSE Subjects</h2>
        </div>
      </div>
      <div className="card-grid">
        {subjects.map(s=> (
          <article className="subject-card card" key={s.id}>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
            <ul>{s.topics.map(t=> <li key={t}>• {t}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  )
}
