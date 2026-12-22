
import { useState } from 'react'
import {
    Box,
    Button,
    Flex,
    HStack,
    Text,
} from '@chakra-ui/react'
import {
    BiLogOut,
    BiGridAlt,
    BiGroup,
    BiUser,
} from 'react-icons/bi'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '@/utils/supabase'
import { useAuth } from '@/context/AuthContext'

const NAV_ITEMS = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: BiGridAlt,
    },
    {
        label: 'Employees',
        path: '/employees',
        icon: BiGroup,
    },
    {
        label: 'Users',
        path: '/users',
        icon: BiUser,
        adminOnly: true,
    },
]

export default function Header() {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const { isAdmin } = useAuth()
    const [isLoading, setIsLoading] = useState(false)

    const handleLogout = async () => {
        setIsLoading(true)

        const { error } = await supabase.auth.signOut()

        setIsLoading(false)

        if (error) {
            console.error('Logout failed:', error.message)
            return
        }

        navigate('/login', { replace: true })
    }

    return (
        <Box
            as="header"
            w="100%"
            bg="#17172F"
            color="white"
            borderBottom="1px solid"
            borderColor="whiteAlpha.200"
            position="sticky"
            top="0"
            zIndex="100"
            boxShadow="0 4px 20px rgba(23, 23, 47, 0.12)"
        >
            <Flex
                maxW="1600px"
                mx="auto"
                minH="76px"
                px={{ base: 4, md: 8, lg: 10 }}
                py={3}
                align="center"
                justify="space-between"
                gap={4}
                flexWrap="wrap"
            >
                {/* EMS Branding */}
                <HStack gap={3}>
                    <Flex
                        w="44px"
                        h="44px"
                        flexShrink={0}
                        align="center"
                        justify="center"
                        borderRadius="xl"
                        bgGradient="to-br"
                        gradientFrom="#A99BEF"
                        gradientTo="#7567D8"
                        color="white"
                        fontWeight="800"
                        fontSize="sm"
                        letterSpacing="tight"
                        boxShadow="0 4px 14px rgba(117, 103, 216, 0.35)"
                    >
                        EMS
                    </Flex>

                    <Box>
                        <Text
                            fontSize="sm"
                            fontWeight="700"
                            color="white"
                            lineHeight="short"
                        >
                            Employee Management
                        </Text>

                        <Text
                            fontSize="xs"
                            color="#A7A6C2"
                            letterSpacing="0.03em"
                        >
                            MANAGEMENT SYSTEM
                        </Text>
                    </Box>
                </HStack>

                {/* Navigation */}
                <Flex
                    align="center"
                    gap={2}
                    flexWrap="wrap"
                    order={{ base: 3, md: 2 }}
                    w={{ base: '100%', md: 'auto' }}
                >
                    {NAV_ITEMS
                        .filter(item => !item.adminOnly || isAdmin)
                        .map(item => {
                            const isActive = pathname === item.path
                            const Icon = item.icon

                            return (
                                <Button
                                    key={item.path}
                                    size="sm"
                                    h="40px"
                                    px={4}
                                    borderRadius="lg"
                                    bg={isActive ? '#7567D8' : 'transparent'}
                                    color={isActive ? 'white' : '#C4C2DC'}
                                    fontWeight={isActive ? '600' : '500'}
                                    _hover={{
                                        bg: isActive
                                            ? '#8476E6'
                                            : 'rgba(169, 155, 239, 0.13)',
                                        color: 'white',
                                    }}
                                    onClick={() => navigate(item.path)}
                                >
                                    <Icon size={17} />
                                    {item.label}
                                </Button>
                            )
                        })}
                </Flex>

                {/* Account Information */}
                <HStack
                    gap={3}
                    order={{ base: 2, md: 3 }}
                    ml={{ base: 'auto', md: 0 }}
                >
                    <Flex
                        w="38px"
                        h="38px"
                        borderRadius="full"
                        bg="#302D52"
                        border="1px solid"
                        borderColor="#514A83"
                        align="center"
                        justify="center"
                        color="#C4B9FF"
                    >
                        {isAdmin ? (
                            <BiUser size={19} />
                        ) : (
                            <BiGroup size={19} />
                        )}
                    </Flex>

                    <Box display={{ base: 'none', sm: 'block' }}>
                        <Text
                            fontSize="xs"
                            fontWeight="600"
                            color="white"
                        >
                            {isAdmin ? 'Administrator' : 'Employee'}
                        </Text>

                        <Text
                            fontSize="xs"
                            color="#A7A6C2"
                        >
                            Account
                        </Text>
                    </Box>

                    <Button
                        size="sm"
                        h="38px"
                        px={3}
                        borderRadius="lg"
                        bg="rgba(255,255,255,0.07)"
                        color="#E1DDF5"
                        border="1px solid"
                        borderColor="whiteAlpha.200"
                        _hover={{
                            bg: 'rgba(239, 68, 68, 0.15)',
                            color: '#FCA5A5',
                            borderColor: 'rgba(239, 68, 68, 0.35)',
                        }}
                        onClick={handleLogout}
                        loading={isLoading}
                        disabled={isLoading}
                    >
                        <BiLogOut size={17} />
                        <Box display={{ base: 'none', sm: 'inline' }}>
                            Log out
                        </Box>
                    </Button>
                </HStack>
            </Flex>
        </Box>
    )
}
