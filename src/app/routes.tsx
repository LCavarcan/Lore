import { Link, type RouteObject } from 'react-router'
import { RequireAdmin, RequireMember, RequireSession } from '@/features/auth/guards'
import { LoginPage } from '@/features/auth/LoginPage'
import { HomePage } from '@/features/home/HomePage'
import { InvitationsPage } from '@/features/invitations/InvitationsPage'
import { InviteLinkPage } from '@/features/invitations/InviteLinkPage'
import { WelcomePage } from '@/features/invitations/WelcomePage'
import { ProfilePage } from '@/features/profiles/ProfilePage'
import { SettingsPage } from '@/features/profiles/SettingsPage'
import { AppLayout } from './AppLayout'

function Message({ title, text }: { title: string; text: string }) {
  return (
    <main className="margem flex flex-col items-start gap-4 py-16">
      <h1 className="font-voz text-4xl">{title}</h1>
      <p>{text}</p>
      <Link to="/" reloadDocument className="inline-flex min-h-11 items-center font-semibold text-destaque underline underline-offset-4">
        Voltar ao início
      </Link>
    </main>
  )
}

export const routes: RouteObject[] = [
  {
    errorElement: <Message title="Algo quebrou nesta página" text="Recarregue para tentar de novo. Nada do que você salvou foi perdido." />,
    children: [
      { path: '/entrar', element: <LoginPage /> },
      { path: '/convite', element: <InviteLinkPage /> },
      {
        element: <RequireSession />,
        children: [
          { path: '/boas-vindas', element: <WelcomePage /> },
          {
            element: <RequireMember />,
            children: [
              {
                element: <AppLayout />,
                children: [
                  { path: '/', element: <HomePage /> },
                  { path: '/perfil/:username', element: <ProfilePage /> },
                  { path: '/ajustes', element: <SettingsPage /> },
                  { element: <RequireAdmin />, children: [{ path: '/convites', element: <InvitationsPage /> }] },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <Message title="Página não encontrada" text="O endereço pode ter mudado ou estar incompleto." /> },
    ],
  },
]
