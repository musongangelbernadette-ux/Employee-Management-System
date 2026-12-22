
import { Badge, Box, Table, Text } from '@chakra-ui/react'
import { USER_FIELDS, type AppUser } from '@/types/user'

interface UserTableProps {
    users: AppUser[]
}

export default function UserTable({ users }: UserTableProps) {
    if (users.length === 0) {
        return (
            <Box
                py={12}
                px={4}
                textAlign="center"
                bg="#FBFAFE"
                borderRadius="xl"
            >
                <Text
                    color="#7567D8"
                    fontSize="2xl"
                    mb={2}
                >
                    —
                </Text>

                <Text
                    color="#17172F"
                    fontSize="sm"
                    fontWeight="semibold"
                >
                    No users found
                </Text>

                <Text
                    color="#9692A8"
                    fontSize="xs"
                    mt={1}
                >
                    Registered system accounts will appear here.
                </Text>
            </Box>
        )
    }

    return (
        <Table.ScrollArea
            borderWidth="1px"
            borderColor="#E8E5F2"
            borderRadius="xl"
            bg="white"
        >
            <Table.Root
                size={{ base: 'sm', md: 'md' }}
                interactive
                variant="line"
            >
                <Table.Header bg="#F3F1FA">
                    <Table.Row>
                        {USER_FIELDS.map((col) => (
                            <Table.ColumnHeader
                                key={col.key}
                                whiteSpace="nowrap"
                                fontSize="xs"
                                fontWeight="bold"
                                color="#625C7D"
                                textTransform="uppercase"
                                letterSpacing="0.5px"
                                py={4}
                                px={4}
                                borderColor="#E8E5F2"
                            >
                                {col.label}
                            </Table.ColumnHeader>
                        ))}

                        <Table.ColumnHeader
                            whiteSpace="nowrap"
                            fontSize="xs"
                            fontWeight="bold"
                            color="#625C7D"
                            textTransform="uppercase"
                            letterSpacing="0.5px"
                            py={4}
                            px={4}
                            borderColor="#E8E5F2"
                        >
                            Role
                        </Table.ColumnHeader>
                    </Table.Row>
                </Table.Header>

                <Table.Body>
                    {users.map((u) => (
                        <Table.Row
                            key={u.id}
                            bg="white"
                            transition="background 0.2s"
                            _hover={{
                                bg: '#F8F6FD'
                            }}
                        >
                            {USER_FIELDS.map((col) => (
                                <Table.Cell
                                    key={col.key}
                                    whiteSpace="nowrap"
                                    fontSize="sm"
                                    color="#45415C"
                                    px={4}
                                    py={4}
                                    borderColor="#F0EDF6"
                                >
                                    {u[col.key] || '—'}
                                </Table.Cell>
                            ))}

                            <Table.Cell
                                whiteSpace="nowrap"
                                px={4}
                                py={4}
                                borderColor="#F0EDF6"
                            >
                                <Badge
                                    size="md"
                                    colorPalette={u.is_admin ? 'purple' : 'gray'}
                                    variant="subtle"
                                    borderRadius="full"
                                    px={3}
                                    py={1}
                                    fontWeight="semibold"
                                >
                                    {u.is_admin ? 'Administrator' : 'Regular User'}
                                </Badge>
                            </Table.Cell>
                        </Table.Row>
                    ))}
                </Table.Body>
            </Table.Root>
        </Table.ScrollArea>
    )
}
