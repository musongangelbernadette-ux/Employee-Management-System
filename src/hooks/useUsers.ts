
import { useEffect, useState } from 'react'
import { USER_TABLE, type AppUser, type UserFormValues } from '@/types/user'
import { notifyTransaction } from '@/utils/notify'
import { supabase } from '@/utils/supabase'

const sortByFullName = (list: AppUser[]) =>
    [...list].sort((a, b) => a.full_name.localeCompare(b.full_name))

export function useUsers() {
    const [users, setUsers] = useState<AppUser[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true

        const fetchUsers = async () => {
            const { data, error } = await supabase
                .from(USER_TABLE)
                .select('*')
                .order('full_name', { ascending: true })

            if (!active) return

            if (error) {
                console.error('Failed to load users:', error.message)
            } else {
                setUsers(sortByFullName(data as AppUser[]))
            }

            setLoading(false)
        }

        fetchUsers()

        return () => {
            active = false
        }
    }, [])

    const addUser = async (values: UserFormValues) => {
        const { data, error } = await supabase
            .from(USER_TABLE)
            .insert(values)
            .select()
            .single()

        if (error || !data) {
            console.error('Failed to add user:', error?.message)
            notifyTransaction(false, 'User added', 'Failed to add user')
            return
        }

        setUsers(prev => sortByFullName([...prev, data as AppUser]))
        notifyTransaction(true, 'User added', 'Failed to add user')
    }

    return { users, loading, addUser }
}