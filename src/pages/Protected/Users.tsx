
import { useState } from 'react'
import {
    Box,
    Button,
    Flex,
    Heading,
    SimpleGrid,
    Stack,
    Text
} from '@chakra-ui/react'
import {
    LuPlus,
    LuUsers,
    LuUserCheck,
    LuShieldCheck
} from 'react-icons/lu'

import UserFormDialog from '@/components/dialogs/UserFormDialog'
import UserTable from '@/components/Users/UserTable'
import { useUsers } from '@/hooks/useUsers'

export default function Users() {
    const { users, addUser } = useUsers()
    const [dialogOpen, setDialogOpen] = useState(false)

    const administratorCount = users.filter(
        user => user.is_admin === true
    ).length

    const regularUserCount = users.length - administratorCount

    return (
        <Stack w="100%" gap={6}>

            {/* Page Header */}
            <Box
                position="relative"
                overflow="hidden"
                bg="#17172F"
                borderRadius="2xl"
                p={{ base: 5, md: 8 }}
                shadow="lg"
            >
                <Box
                    position="absolute"
                    w="220px"
                    h="220px"
                    borderRadius="full"
                    bg="#7567D8"
                    opacity={0.18}
                    filter="blur(55px)"
                    top="-100px"
                    right="5%"
                />

                <Box
                    position="absolute"
                    w="140px"
                    h="140px"
                    borderRadius="full"
                    bg="#A99BEF"
                    opacity={0.12}
                    filter="blur(45px)"
                    bottom="-80px"
                    right="25%"
                />

                <Flex
                    position="relative"
                    justify="space-between"
                    align={{ base: 'start', md: 'center' }}
                    direction={{ base: 'column', md: 'row' }}
                    gap={5}
                >
                    <Box>
                        <Text
                            color="#A99BEF"
                            fontSize="xs"
                            fontWeight="bold"
                            letterSpacing="2px"
                            mb={2}
                        >
                            ADMINISTRATION
                        </Text>

                        <Heading
                            size={{ base: 'xl', md: '2xl' }}
                            color="white"
                            fontWeight="bold"
                        >
                            User Management
                        </Heading>

                        <Text
                            color="#C4C1D9"
                            fontSize="sm"
                            mt={2}
                            maxW="480px"
                        >
                            Manage system accounts, monitor user access,
                            and maintain administrator permissions.
                        </Text>
                    </Box>

                    <Button
                        bg="#7567D8"
                        color="white"
                        size="lg"
                        borderRadius="xl"
                        px={5}
                        shadow="md"
                        _hover={{
                            bg: '#6254C5',
                            transform: 'translateY(-2px)'
                        }}
                        transition="all 0.2s"
                        onClick={() => setDialogOpen(true)}
                    >
                        <LuPlus />
                        Add User
                    </Button>
                </Flex>
            </Box>

            {/* User Summary */}
            <SimpleGrid
                columns={{ base: 1, sm: 2, xl: 3 }}
                gap={4}
            >
                {/* Total Users */}
                <Box
                    bg="white"
                    borderWidth="1px"
                    borderColor="#E8E5F2"
                    borderRadius="2xl"
                    p={5}
                    shadow="sm"
                    transition="all 0.2s"
                    _hover={{
                        shadow: 'md',
                        transform: 'translateY(-3px)'
                    }}
                >
                    <Flex align="center" gap={4}>
                        <Flex
                            w="50px"
                            h="50px"
                            flexShrink={0}
                            align="center"
                            justify="center"
                            bg="#EEEAFE"
                            color="#7567D8"
                            borderRadius="xl"
                            fontSize="xl"
                        >
                            <LuUsers />
                        </Flex>

                        <Box>
                            <Text
                                fontSize="sm"
                                color="#85829A"
                                fontWeight="medium"
                            >
                                Total Users
                            </Text>

                            <Heading
                                size="2xl"
                                color="#17172F"
                                mt={1}
                            >
                                {users.length}
                            </Heading>

                            <Text
                                fontSize="xs"
                                color="#9692A8"
                                mt={1}
                            >
                                Registered system accounts
                            </Text>
                        </Box>
                    </Flex>
                </Box>

                {/* Administrators */}
                <Box
                    bg="white"
                    borderWidth="1px"
                    borderColor="#E8E5F2"
                    borderRadius="2xl"
                    p={5}
                    shadow="sm"
                    transition="all 0.2s"
                    _hover={{
                        shadow: 'md',
                        transform: 'translateY(-3px)'
                    }}
                >
                    <Flex align="center" gap={4}>
                        <Flex
                            w="50px"
                            h="50px"
                            flexShrink={0}
                            align="center"
                            justify="center"
                            bg="#F0EBFF"
                            color="#8067C9"
                            borderRadius="xl"
                            fontSize="xl"
                        >
                            <LuShieldCheck />
                        </Flex>

                        <Box>
                            <Text
                                fontSize="sm"
                                color="#85829A"
                                fontWeight="medium"
                            >
                                Administrators
                            </Text>

                            <Heading
                                size="2xl"
                                color="#17172F"
                                mt={1}
                            >
                                {administratorCount}
                            </Heading>

                            <Text
                                fontSize="xs"
                                color="#9692A8"
                                mt={1}
                            >
                                Accounts with admin access
                            </Text>
                        </Box>
                    </Flex>
                </Box>

                {/* Regular Users */}
                <Box
                    bg="white"
                    borderWidth="1px"
                    borderColor="#E8E5F2"
                    borderRadius="2xl"
                    p={5}
                    shadow="sm"
                    transition="all 0.2s"
                    _hover={{
                        shadow: 'md',
                        transform: 'translateY(-3px)'
                    }}
                >
                    <Flex align="center" gap={4}>
                        <Flex
                            w="50px"
                            h="50px"
                            flexShrink={0}
                            align="center"
                            justify="center"
                            bg="#E9F5F0"
                            color="#39866B"
                            borderRadius="xl"
                            fontSize="xl"
                        >
                            <LuUserCheck />
                        </Flex>

                        <Box>
                            <Text
                                fontSize="sm"
                                color="#85829A"
                                fontWeight="medium"
                            >
                                Regular Users
                            </Text>

                            <Heading
                                size="2xl"
                                color="#17172F"
                                mt={1}
                            >
                                {regularUserCount}
                            </Heading>

                            <Text
                                fontSize="xs"
                                color="#9692A8"
                                mt={1}
                            >
                                Accounts with standard access
                            </Text>
                        </Box>
                    </Flex>
                </Box>
            </SimpleGrid>

            {/* User Records */}
            <Box
                bg="white"
                borderWidth="1px"
                borderColor="#E8E5F2"
                borderRadius="2xl"
                shadow="sm"
                overflow="hidden"
            >
                <Flex
                    px={{ base: 4, md: 6 }}
                    py={5}
                    justify="space-between"
                    align="center"
                    borderBottomWidth="1px"
                    borderColor="#EEEAF5"
                    gap={3}
                    wrap="wrap"
                >
                    <Box>
                        <Heading
                            size="md"
                            color="#17172F"
                            fontWeight="bold"
                        >
                            System Accounts
                        </Heading>

                        <Text
                            fontSize="xs"
                            color="#89869D"
                            mt={1}
                        >
                            View and manage registered system users
                        </Text>
                    </Box>

                    <Box
                        bg="#EEEAFE"
                        color="#695AC6"
                        px={3}
                        py={2}
                        borderRadius="full"
                    >
                        <Text
                            fontSize="xs"
                            fontWeight="semibold"
                        >
                            Administrator View
                        </Text>
                    </Box>
                </Flex>

                <Box
                    p={{ base: 2, md: 4 }}
                    bg="#FBFAFE"
                >
                    <UserTable users={users} />
                </Box>
            </Box>

            {/* Add User Dialog */}
            {dialogOpen && (
                <UserFormDialog
                    open={dialogOpen}
                    user={null}
                    onClose={() => setDialogOpen(false)}
                    onSubmit={addUser}
                />
            )}
        </Stack>
    )
}
