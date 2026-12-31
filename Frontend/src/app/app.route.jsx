import { createBrowserRouter } from 'react-router-dom'
import Login from '../feature/auth/pages/Login'
import Register from '../feature/auth/pages/Register'
import VerifyOTP from '../feature/auth/pages/VerifyOTP'
import Home from '../feature/post/pages/Home'
import CreatePost from '../feature/post/pages/CreatePost'
import Profile from '../feature/auth/pages/Profile'
import ProfileEdit from '../feature/auth/pages/ProfileEdit'
import PostDetails from '../feature/post/pages/PostDetails'
import Protected from '../Componenet/Protected'
import Public from '../Componenet/Public'
import UserProfilePage from '../feature/auth/pages/UserProfilePage'
import Saved from '../feature/post/components/Saved'
import SearchBarPage from '../Componenet/SearchBarPage'
import ResetPassword from '../feature/auth/pages/ResetPassword'
import ForgotPassword from '../feature/auth/pages/ForgotPassword'
import ForgotVerifyOTP from '../feature/auth/pages/ForgotVerifyOTP'
import ToastCleanup from '../Componenet/ToastCleanup'
import { Outlet } from 'react-router-dom'
import FollowNotificationPage from '../feature/notification/pages/FollowNoficationsPage'
import ProtectedLayout from '../Componenet/ProtectedLayout'
import Reels from '../feature/reel/pages/Reels'


export const router = createBrowserRouter([

  {
    element: (
      <>
        <ToastCleanup />
        <Outlet />
      </>
    ),
    children: [
      // Public routes
      { path: "/login", element: <Public><Login /></Public> },
      { path: "/register", element: <Public><Register /></Public> },
      { path: "/verify-otp", element: <Public><VerifyOTP /></Public> },
      { path: "/reset-password", element: <Public><ResetPassword /></Public> },
      { path: "/forgot-password", element: <Public><ForgotPassword /></Public> },
      { path: "/ForgotVerifyOTP", element: <Public><ForgotVerifyOTP /></Public> },


      // Protected routes
      {
        element: (
          <Protected>
            <ProtectedLayout />
          </Protected>
        ),
        children: [
          { path: "/", element: <Home /> },
          { path: "/create-post", element: <CreatePost /> },
          { path: "/profile", element: <Profile /> },
          { path: "/profile/edit", element: <ProfileEdit /> },
          { path: "/post/:postid", element: <PostDetails /> },
          { path: "/search", element: <SearchBarPage /> },
          { path: "/user/:id", element: <UserProfilePage /> },
          { path: "/notifications", element: <FollowNotificationPage /> },
          { path: "/saved", element: <Saved /> },
          { path: "/reels", element: <Reels /> }
        ],
      }
    ]
  }
])