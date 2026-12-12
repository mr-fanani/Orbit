import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
const Landing = lazy(() => import('../pages/Landing'))
const Login = lazy(() => import('../pages/Login'))
const Register = lazy(() => import('../pages/Register'))
const Overview = lazy(() => import('../pages/Overview'))
const Tasks = lazy(() => import('../pages/Tasks'))
const Today = lazy(() => import('../pages/Today'))
const Upcoming = lazy(() => import('../pages/Upcoming'))
const Overdue = lazy(() => import('../pages/Overdue'))
const Completed = lazy(() => import('../pages/Completed'))
const Category = lazy(() => import('../pages/Category'))
const Trash = lazy(() => import('../pages/Trash'))
const Settings = lazy(() => import('../pages/Settings'))
const NotFound = lazy(() => import('../pages/NotFound'))
const RequireSession = lazy(() => import('./RequireSession'))
export default function Router() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/app" element={<RequireSession />}>
        <Route index element={<Overview />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="today" element={<Today />} />
        <Route path="upcoming" element={<Upcoming />} />
        <Route path="overdue" element={<Overdue />} />
        <Route path="completed" element={<Completed />} />
        <Route path="categories/:id" element={<Category />} />
        <Route path="trash" element={<Trash />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
