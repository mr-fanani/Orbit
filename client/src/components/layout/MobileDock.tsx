import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ListChecks, Plus, CalendarDays, Menu } from 'lucide-react'
import { useState } from 'react'
import { useSpace } from '../../types/ui'
import { Modal } from '../ui/Modal'
import { Sidebar } from './Sidebar'
export function MobileDock() {
  const [menu, set] = useState(false)
  const { add } = useSpace()
  return (
    <>
      <nav className="dock">
        <NavLink end to="/app">
          <LayoutDashboard />
          Overview
        </NavLink>
        <NavLink to="/app/tasks">
          <ListChecks />
          Tasks
        </NavLink>
        <button className="primary" onClick={add}>
          <Plus />
          Add
        </button>
        <NavLink to="/app/today">
          <CalendarDays />
          Today
        </NavLink>
        <button onClick={() => set(true)}>
          <Menu />
          Menu
        </button>
      </nav>
      {menu && (
        <Modal title="Menu" close={() => set(false)}>
          <Sidebar close={() => set(false)} />
        </Modal>
      )}
    </>
  )
}
