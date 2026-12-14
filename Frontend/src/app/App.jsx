
import React, { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './app.route'
import "../feature/shared/style/global.scss"
import { PostContextProvider } from '../feature/post/context/post.context'
import { NotificationProvider } from '../feature/notification/context/notification.context'
import { Toaster } from "react-hot-toast"
import { socket } from "../socket/socket"
import { useAuth } from '../feature/auth/hook/useAuth'
import { CommentProvider } from '../feature/comments/context/CommentContext'
import SplashScreen from '../Componenet/SplashScreen'
import Loader from '../Componenet/Loader'

const App = () => {

  const { user, authLoading } = useAuth()

  const [showSplash] = useState(() => {
    return sessionStorage.getItem("snapsphere-opened") !== "true"
  })

  useEffect(() => {
    if (showSplash) {
      sessionStorage.setItem("snapsphere-opened", "true")
    }
  }, [showSplash])

  useEffect(() => {
    if (user?._id) {
      socket.emit("join", user._id)
    }
  }, [user])

  if (authLoading) {
    return showSplash ? <SplashScreen /> : <Loader />
  }

  return (
    <>
      <Toaster position="top-right" />

      <PostContextProvider>
        <NotificationProvider>
          <CommentProvider>
            <RouterProvider router={router} />
          </CommentProvider>
        </NotificationProvider>
      </PostContextProvider>
    </>
  )
}

export default App
