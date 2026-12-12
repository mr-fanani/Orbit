import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ListChecks,
  CalendarDays,
  CalendarRange,
  Clock3,
  CircleCheckBig,
  Trash2,
  Settings,
  PanelLeft,
  User,
  Briefcase,
  GraduationCap,
  Code,
  Tag,
} from 'lucide-react'
import { useSpace } from '../../types/ui'
import { Brand } from './AuthLayout'
export const iconMap = { User, Briefcase, GraduationCap, Code, Tag }
const links = [
  ['', 'Overview', LayoutDashboard],
  ['/tasks', 'All Tasks', ListChecks],
  ['/today', 'Today', CalendarDays],
  ['/upcoming', 'Upcoming', CalendarRange],
  ['/overdue', 'Overdue', Clock3],
  ['/completed', 'Completed', CircleCheckBig],
  ['/trash', 'Trash', Trash2],
  ['/settings', 'Settings', Settings],
] as const
export function Sidebar({ toggle, close }: { toggle?: () => void; close?: () => void }) {
  const { categories, user } = useSpace()
  const nav = links.map(([path, title, Icon]) => (
    <NavLink key={path} end to={'/app' + path} aria-label={title} title={title} onClick={close}>
      <Icon />
      <span>{title}</span>
    </NavLink>
  ))
  return (
    <nav className="sidebar">
      {toggle && (
        <div className="between">
          <Brand />
          <button className="toggle" aria-label="Toggle sidebar" onClick={toggle}>
            <PanelLeft />
          </button>
        </div>
      )}
      {nav.slice(0, 6)}
      <h4>Categories</h4>
      {categories.map((c) => {
        const Icon = iconMap[c.icon as keyof typeof iconMap]
        return (
          <NavLink
            key={c.id}
            aria-label={c.name}
            title={c.name}
            onClick={close}
            to={'/app/categories/' + c.id}
          >
            <Icon color={c.color} />
            <span>{c.name}</span>
          </NavLink>
        )
      })}
      <div className="bottom">
        {nav.slice(6)}
        <div className="line profile">
          <b>{user.name[0]}</b>
          <span>
            {user.name}
            <p>{user.isDemo ? 'Demo workspace' : user.email}</p>
          </span>
        </div>
      </div>
    </nav>
  )
}
