
import { Navigate, useOutletContext } from 'react-router-dom'

interface AdminRouteProps {
    children: React.ReactNode
}

interface ProtectedContext {
    isAdmin: boolean
}

export default function AdminRoute({ children }: AdminRouteProps) {
    const { isAdmin } = useOutletContext<ProtectedContext>()

    if (!isAdmin) {
        return <Navigate to='/dashboard' replace />
    }

    return <>{children}</>
}

