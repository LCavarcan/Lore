import { Link, NavLink, Outlet } from 'react-router'
import { Avatar } from '@/components/ui/Avatar'
import { useMembership } from '@/features/auth/hooks'
import { useMyProfile } from '@/features/profiles/hooks'
import { cx } from '@/lib/cx'

const ICONS = {
  home: 'M3 11l9-8 9 8v10h-6v-7H9v7H3z',
  invite: 'M3 6h18v13H3zM3 7l9 7 9-7',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6',
}

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
      <path d={path} />
    </svg>
  )
}

export function AppLayout() {
  const profile = useMyProfile().data
  const isAdmin = useMembership().data?.role === 'admin'
  const items = [
    { to: '/', label: 'Início', icon: <Icon path={ICONS.home} /> },
    ...(isAdmin ? [{ to: '/convites', label: 'Convites', icon: <Icon path={ICONS.invite} /> }] : []),
    { to: '/ajustes', label: 'Ajustes', icon: <Icon path={ICONS.settings} /> },
    ...(profile
      ? [{ to: `/perfil/${profile.username}`, label: 'Perfil', icon: <Avatar name={profile.displayName} src={profile.avatarUrl} /> }]
      : []),
  ]

  return (
    <div className="flex min-h-dvh flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] sm:pb-0">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-fundo focus:p-3">
        Ir para o conteúdo
      </a>
      <header className="bg-campo">
        <div className="margem flex items-center gap-10 py-4">
          <Link to="/" aria-label="LORE, início" className="font-obra text-[2.6rem] leading-none font-black text-destaque-campo">
            LORE
          </Link>
          {/* Uma só navegação: barra inferior no celular, linha no topo em telas maiores. */}
          <nav
            aria-label="Principal"
            className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-linha bg-fundo pb-[env(safe-area-inset-bottom)] sm:static sm:flex-1 sm:justify-start sm:gap-7 sm:border-0 sm:bg-transparent sm:pb-0"
          >
            {items.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end
                className={({ isActive }) =>
                  cx(
                    'flex min-h-20 min-w-16 flex-col items-center justify-center gap-1 text-[0.82rem] font-semibold sm:min-h-11 sm:min-w-0 sm:text-base',
                    item.label === 'Perfil' && 'sm:ml-auto sm:flex-row-reverse sm:gap-3',
                    isActive ? 'text-destaque sm:text-destaque-campo sm:underline sm:decoration-2 sm:underline-offset-8' : 'text-texto',
                  )
                }
              >
                <span className={cx(item.label !== 'Perfil' && 'sm:hidden')}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <div id="conteudo" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </div>
    </div>
  )
}
