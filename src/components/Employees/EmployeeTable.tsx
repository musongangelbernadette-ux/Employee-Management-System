
import { Button, HStack, Table, Text, Box } from '@chakra-ui/react'
import { LuPencil, LuTrash2 } from 'react-icons/lu'
import { EMPLOYEE_FIELDS, type Employee } from '@/types/employee'
import { useAuth } from '@/context/AuthContext'

interface EmployeeTableProps {
    employees: Employee[]
    onEdit: (employee: Employee) => void
    onDelete: (id: string) => void
}

const pesoFormatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP'
})

export default function EmployeeTable({
    employees,
    onEdit,
    onDelete
}: EmployeeTableProps) {
    const { isAdmin } = useAuth()

    const visibleFields = isAdmin
        ? EMPLOYEE_FIELDS
        : EMPLOYEE_FIELDS.filter(
            field =>
                !['email', 'phone', 'salary', 'address'].includes(field.key)
        )

    if (employees.length === 0) {
        return (
            <Box
                py="3rem"
                px="1rem"
                textAlign="center"
                bg="#FFFFFF"
                border="1px solid"
                borderColor="#E9E5F2"
                borderRadius="xl"
            >
                <Text
                    fontSize="sm"
                    fontWeight="600"
                    color="#514B69"
                    mb="1"
                >
                    No employees found
                </Text>
                <Text fontSize="xs" color="#9690A8">
                    Employee records will appear here once available.
                </Text>
            </Box>
        )
    }

    return (
        <Table.ScrollArea
            border="1px solid"
            borderColor="#E9E5F2"
            borderRadius="xl"
            bg="#FFFFFF"
            shadow="0 4px 18px rgba(35, 28, 72, 0.04)"
        >
            <Table.Root size={{ base: 'sm', md: 'md' }} interactive>
                <Table.Header>
                    <Table.Row bg="#F0EDF8">
                        {visibleFields.map(col => (
                            <Table.ColumnHeader
                                key={col.key}
                                whiteSpace="nowrap"
                                fontSize="xs"
                                fontWeight="700"
                                color="#514B69"
                                textTransform="uppercase"
                                letterSpacing="0.04em"
                                py="4"
                                borderColor="#E9E5F2"
                            >
                                {col.label}
                            </Table.ColumnHeader>
                        ))}

                        {isAdmin && (
                            <Table.ColumnHeader
                                textAlign="right"
                                whiteSpace="nowrap"
                                fontSize="xs"
                                fontWeight="700"
                                color="#514B69"
                                textTransform="uppercase"
                                letterSpacing="0.04em"
                                py="4"
                                borderColor="#E9E5F2"
                            >
                                Actions
                            </Table.ColumnHeader>
                        )}
                    </Table.Row>
                </Table.Header>

                <Table.Body>
                    {employees.map(emp => (
                        <Table.Row
                            key={emp.id}
                            bg="#FFFFFF"
                            _hover={{ bg: '#F8F6FC' }}
                            transition="background 0.2s ease"
                        >
                            {visibleFields.map(col => {
                                const value = emp[col.key]

                                return (
                                    <Table.Cell
                                        key={col.key}
                                        whiteSpace={
                                            col.key === 'address'
                                                ? 'normal'
                                                : 'nowrap'
                                        }
                                        fontSize="sm"
                                        color="#514B69"
                                        py="3.5"
                                        borderColor="#F0EDF5"
                                    >
                                        {col.key === 'salary'
                                            ? emp.salary !== null &&
                                              emp.salary !== undefined
                                                ? pesoFormatter.format(emp.salary)
                                                : '—'
                                            : value || '—'}
                                    </Table.Cell>
                                )
                            })}

                            {isAdmin && (
                                <Table.Cell
                                    textAlign="right"
                                    whiteSpace="nowrap"
                                    borderColor="#F0EDF5"
                                >
                                    <HStack justify="flex-end" gap="2">
                                        <Button
                                            size="xs"
                                            variant="outline"
                                            borderColor="#D8D0F0"
                                            color="#6757B8"
                                            bg="#F8F6FF"
                                            _hover={{
                                                bg: '#EEEAFB',
                                                borderColor: '#A99BEF'
                                            }}
                                            onClick={() => onEdit(emp)}
                                        >
                                            <LuPencil />
                                            Update
                                        </Button>

                                        <Button
                                            size="xs"
                                            variant="subtle"
                                            colorPalette="red"
                                            bg="#FFF1F1"
                                            color="#C44B55"
                                            _hover={{
                                                bg: '#FFE3E3'
                                            }}
                                            onClick={() => onDelete(emp.id)}
                                        >
                                            <LuTrash2 />
                                            Delete
                                        </Button>
                                    </HStack>
                                </Table.Cell>
                            )}
                        </Table.Row>
                    ))}
                </Table.Body>
            </Table.Root>
        </Table.ScrollArea>
    )
}
