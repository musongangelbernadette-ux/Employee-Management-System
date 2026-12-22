
import { createContext, useContext } from 'react'

interface AuthContextType {
    isAdmin: boolean
}

export const AuthContext = createContext<AuthContextType>({
    isAdmin: false,
})

export function useAuth() {
    return useContext(AuthContext)
}
