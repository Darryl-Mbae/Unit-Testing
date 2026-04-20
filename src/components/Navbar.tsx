import React from 'react'
import { FaPlay } from 'react-icons/fa'
import { IoIosMenu } from 'react-icons/io'
const Navbar = () => {

  const NavLinks = ['File', 'Selection', 'Edit', 'View', 'Run', 'Terminal', 'Help']

  return (
    <div className='w-full h-[6vh] flex items-center justify-between px-2 py-1.5 bg-transparent border-b border-default/20'>
      <div className='flex items-center gap-2'>
        <img src="/images/vs-code.png" alt="vs code icon" className='h-4 w-4' />
        <ul className='hidden md:flex flex-row text-default text-sm gap-1'>
          {NavLinks.map((link) => (
            <li key={link} className='cursor-pointer py-1 px-1.5 rounded-[5px] flex items-center justify-center hover:text-white/80 hover:bg-default/20'>{link}</li>
          ))}
        </ul>
        <IoIosMenu className='md:hidden text-white/80'/>

      </div>
      <div className='flex flex-row items-center text-default text-sm gap-3 pr-4 cursor-pointer'>
        <FaPlay className='text-[#008540]'/>
        Run Code
      </div>

    </div>
  )
}

export default Navbar