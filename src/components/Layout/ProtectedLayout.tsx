
import { useEffect, useState } from 'react'
import { Box, Flex, Spinner, Text } from '@chakra-ui/react'
import { Navigate, Outlet } from 'react-router-dom'
import Header from '@/components/Layout/Header'
import { supabase } from '@/utils/supabase'
import { AuthContext } from '@/context/AuthContext'

export default function ProtectedLayout() {
    const [loading, setLoading] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        let mounted = true

        const checkUser = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession()

            if (!session) {
                if (mounted) {
                    setIsAuthenticated(false)
                    setIsAdmin(false)
                    setLoading(false)
                }
                return
            }

            const { data, error } = await supabase
                .from('ems-users')
                .select('is_admin')
                .eq('id', session.user.id)
                .single()

            if (!mounted) return

            setIsAuthenticated(true)
            setIsAdmin(error ? false : data?.is_admin === true)
            setLoading(false)
        }

        checkUser()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(() => {
            checkUser()
        })

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    if (loading) {
        return (
            <Flex
                minH="100dvh"
                align="center"
                justify="center"
                bg="#F3F1FA"
                direction="column"
                gap={4}
            >
                <Flex
                    w="58px"
                    h="58px"
                    align="center"
                    justify="center"
                    borderRadius="2xl"
                    bgGradient="to-br"
                    gradientFrom="#A99BEF"
                    gradientTo="#7567D8"
                    color="white"
                    fontWeight="800"
                    fontSize="lg"
                    boxShadow="0 8px 24px rgba(117, 103, 216, 0.25)"
                >
                    EMS
                </Flex>

                <Spinner size="lg" color="#7567D8" />

                <Text
                    fontSize="sm"
                    color="#77738F"
                    fontWeight="500"
                >
                    Loading your workspace...
                </Text>
            </Flex>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    return (
        <AuthContext.Provider value={{ isAdmin }}>
            <Flex
                direction="column"
                minH="100dvh"
                w="100%"
                bg="#F3F1FA"
                color="#25243A"
            >
                <Header />

                <Box
                    as="main"
                    flex="1"
                    w="100%"
                    maxW="1600px"
                    mx="auto"
                    px={{
                        base: 4,
                        sm: 5,
                        md: 8,
                        lg: 10,
                    }}
                    py={{
                        base: 6,
                        md: 8,
                        lg: 10,
                    }}
                >
                    <Outlet context={{ isAdmin }} />
                </Box>

                <Box
                    as="footer"
                    w="100%"
                    textAlign="center"
                    py={4}
                    px={4}
                    color="#85819C"
                    fontSize="xs"
                    borderTopWidth="1px"
                    borderColor="#E5E1F0"
                    bg="#F8F7FC"
                >
                    © {new Date().getFullYear()} Employee Management System.
                    All rights reserved.
                </Box>
            </Flex>
        </AuthContext.Provider>
    )
}
