import { BookOpen, PenLine } from 'lucide-react'
import { Link, NavLink } from 'react-router'

const NAV_ITEMS = [
  { to: '/creator', label: '작성', icon: PenLine },
  { to: '/gallery', label: '도감', icon: BookOpen },
] as const

export function Header() {
  return (
    <header className="site-header">
      <Link to="/creator" className="brand">
        <span className="brand-title">Darkness Studio</span>
        <span className="brand-note">이미지 제작 작업실</span>
      </Link>
      <nav className="site-nav" aria-label="주요 메뉴">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                isActive ? 'nav-link is-active' : 'nav-link'
              }
            >
              <Icon aria-hidden="true" size={18} />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
    </header>
  )
}
