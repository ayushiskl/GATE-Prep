import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Home from './views/Home'
import Explore from './views/Explore'
import Subjects from './views/Subjects'
import Papers from './views/Papers'
import Mocks from './views/Mocks'

export default function App(){
  return (
    <div>
      <nav className="topbar">
        <div className="nav-inner">
          <div><h1>GATE CSE Prep</h1></div>
          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/explore">Explore</Link>
            <Link to="/subjects">Subjects</Link>
            <Link to="/papers">Papers</Link>
            <Link to="/mock">Mocks</Link>
          </div>
        </div>
      </nav>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/explore" element={<Explore/>} />
          <Route path="/subjects" element={<Subjects/>} />
          <Route path="/papers" element={<Papers/>} />
          <Route path="/mock" element={<Mocks/>} />
        </Routes>
      </main>
    </div>
  )
}
