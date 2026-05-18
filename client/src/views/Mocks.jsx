import React, {useEffect, useState} from 'react'

export default function Mocks(){
  const [mocks,setMocks] = useState([])
  useEffect(()=>{ fetch('/api/mock-tests').then(r=>r.json()).then(setMocks) },[])
  return (
    <section className="section-block">
      <div className="section-header">
        <div>
          <p className="eyebrow">Mocks</p>
          <h2>Attempt Full-Length Mock Papers</h2>
        </div>
      </div>
      <div className="card-grid">
        {mocks.map(m=> (
          <article className="mock-card card" key={m.id}>
            <div>
              <h3>{m.title}</h3>
              <p>{m.description}</p>
            </div>
            <div className="btn-row">
              <button className="primary-btn">Attempt Test</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
