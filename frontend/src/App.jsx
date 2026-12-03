import { useState } from 'react'
import './App.css'
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import LandingPage from './components/landingpage'
import Login from './components/login'
import Signup from './components/signup'
import Dashboard from './components/dashboard'
import Upload from './components/leftTabs/upload'
import Result from './components/leftTabs/result'
import Prompts from './components/leftTabs/prompts'
import Allcontracts from './components/leftTabs/allcontracts'
import Recent from './components/leftTabs/recent'

function App() {

  const Router = createBrowserRouter([
    {
      path: '/',
      element: <div><LandingPage /></div>
    },
    {
      path: '/login',
      element: <div><Login /></div>
    },
    {
      path:'/signup',
      element:<div><Signup/></div>
    },{
      path:"/dashboard",
      element:<div><Dashboard/></div>,
      children:[{
        path:'upload',
        element:<div><Upload/></div>
      },{
        path:'result/:contractId',
        element:<div><Result/></div>
      }
      ,{
        path:'prompts',
        element:<div><Prompts/></div>
      }
      ,{
        path:'allcontracts',
        element:<div><Allcontracts/></div>
      }
      ,{
        path:'recent',
        element:<div><Recent/></div>
      }
    ]
  }
]
  )

  return (
    <>
      <RouterProvider router={Router}></RouterProvider>
    </>
  )
}

export default App
