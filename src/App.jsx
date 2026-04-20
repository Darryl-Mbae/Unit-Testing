import React from 'react'
import Navbar from './components/Navbar'
import Layout from './components/Layout'

const App = () => {
  return (
    <div>
      <Navbar />
      <main>
        <Layout/>
      </main>
    </div>
  )
}

export default App