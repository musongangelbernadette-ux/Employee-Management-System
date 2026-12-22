
import { useEffect, useState, type FormEvent } from 'react'
import {
    Button,
    CloseButton,
    Dialog,
    Field,
    Input,
    Portal,
    SimpleGrid,
    Text,
    Box
} from '@chakra-ui/react'

import {
    EMPTY_EMPLOYEE_FORM,
    EMPLOYEE_FIELDS,
    type Employee,
    type EmployeeFormValues
} from '@/types/employee'

interface EmployeeFormDialogProps {
    open: boolean
    employee: Employee | null
    onClose: () => void
    onSubmit: (values: EmployeeFormValues) => Promise<void>
}

function getInitialValues(
    employee: Employee | null
): EmployeeFormValues {
    return employee
        ? {
            f_name: employee.f_name ?? '',
            m_name: employee.m_name ?? '',
            l_name: employee.l_name ?? '',
            ext_name: employee.ext_name ?? '',
            email: employee.email ?? '',
            phone: employee.phone ?? '',
            department: employee.department ?? '',
            position: employee.position ?? '',
            salary: employee.salary != null
                ? String(employee.salary)
                : '',
            address: employee.address ?? ''
        }
        : { ...EMPTY_EMPLOYEE_FORM }
}

export default function EmployeeFormDialog({
    open,
    employee,
    onClose,
    onSubmit
}: EmployeeFormDialogProps) {
    const [values, setValues] = useState<EmployeeFormValues>(
        () => getInitialValues(employee)
    )

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (open) {
            setValues(getInitialValues(employee))
            setError('')
        }
    }, [open, employee])

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()

        if (!values.f_name.trim() || !values.l_name.trim()) {
            setError('First Name and Last Name are required.')
            return
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
            setError('Please enter a valid email address.')
            return
        }

        if (!/^\d{11}$/.test(values.phone)) {
            setError('Phone number must contain exactly 11 digits.')
            return
        }

        if (
            values.salary.trim() !== '' &&
            (!Number.isFinite(Number(values.salary)) ||
                Number(values.salary) < 0)
        ) {
            setError('Please enter a valid non-negative salary.')
            return
        }

        setError('')
        setSaving(true)

        try {
            await onSubmit({
                ...values,
                f_name: values.f_name.trim(),
                m_name: values.m_name.trim(),
                l_name: values.l_name.trim(),
                ext_name: values.ext_name.trim(),
                email: values.email.trim(),
                department: values.department.trim(),
                position: values.position.trim(),
                address: values.address.trim(),
                phone: values.phone,
                salary: values.salary.trim()
            })

            onClose()
        } catch {
            setError('Something went wrong. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={details => {
                if (!details.open) onClose()
            }}
            placement="center"
        >
            <Portal>
                <Dialog.Backdrop bg="rgba(23, 23, 47, 0.55)" />

                <Dialog.Positioner px="1rem" py="1rem">
                    <Dialog.Content
                        maxW="42rem"
                        borderRadius="2xl"
                        overflow="hidden"
                        bg="#FFFFFF"
                        border="1px solid"
                        borderColor="#E9E5F2"
                        shadow="0 20px 60px rgba(23, 23, 47, 0.18)"
                    >
                        <form onSubmit={handleSubmit}>
                            <Dialog.Header
                                bg="#F0EDF8"
                                px={{ base: '5', md: '7' }}
                                py="5"
                                borderBottom="1px solid"
                                borderColor="#E5E0F0"
                            >
                                <Box>
                                    <Text
                                        fontSize="xs"
                                        fontWeight="700"
                                        color="#7567D8"
                                        textTransform="uppercase"
                                        letterSpacing="0.08em"
                                        mb="1"
                                    >
                                        Employee Management
                                    </Text>

                                    <Dialog.Title
                                        fontSize="xl"
                                        fontWeight="700"
                                        color="#25213D"
                                    >
                                        {employee
                                            ? 'Update Employee'
                                            : 'Add New Employee'}
                                    </Dialog.Title>

                                    <Text
                                        fontSize="sm"
                                        color="#817B96"
                                        mt="1"
                                    >
                                        {employee
                                            ? 'Update the employee information below.'
                                            : 'Enter the employee details to create a new record.'}
                                    </Text>
                                </Box>
                            </Dialog.Header>

                            <Dialog.Body
                                px={{ base: '5', md: '7' }}
                                py="6"
                                maxH="65vh"
                                overflowY="auto"
                            >
                                <SimpleGrid
                                    columns={{ base: 1, md: 2 }}
                                    gap="5"
                                >
                                    {EMPLOYEE_FIELDS.map(field => (
                                        <Field.Root
                                            key={field.key}
                                            required={field.required}
                                        >
                                            <Field.Label
                                                fontSize="sm"
                                                fontWeight="600"
                                                color="#514B69"
                                                mb="1.5"
                                            >
                                                {field.label}
                                            </Field.Label>

                                            <Input
                                                type={
                                                    field.key === 'phone'
                                                        ? 'text'
                                                        : field.type ?? 'text'
                                                }
                                                required={field.required}
                                                value={values[field.key]}
                                                maxLength={
                                                    field.key === 'phone'
                                                        ? 11
                                                        : undefined
                                                }
                                                min={
                                                    field.key === 'salary'
                                                        ? 0
                                                        : undefined
                                                }
                                                step={
                                                    field.key === 'salary'
                                                        ? '0.01'
                                                        : undefined
                                                }
                                                inputMode={
                                                    field.key === 'phone'
                                                        ? 'numeric'
                                                        : undefined
                                                }
                                                onChange={e => {
                                                    setValues(prev => ({
                                                        ...prev,
                                                        [field.key]: e.target.value
                                                    }))
                                                    setError('')
                                                }}
                                                placeholder={field.placeholder}
                                                h="2.75rem"
                                                fontSize="sm"
                                                color="#25213D"
                                                bg="#FAF9FD"
                                                borderColor="#E5E0F0"
                                                borderRadius="lg"
                                                _placeholder={{
                                                    color: '#AAA5B8'
                                                }}
                                                _hover={{
                                                    borderColor: '#B9AFE5'
                                                }}
                                                _focusVisible={{
                                                    borderColor: '#7567D8',
                                                    bg: '#FFFFFF',
                                                    boxShadow: '0 0 0 1px #7567D8'
                                                }}
                                            />
                                        </Field.Root>
                                    ))}
                                </SimpleGrid>

                                {error && (
                                    <Box
                                        mt="5"
                                        p="3"
                                        bg="#FFF1F1"
                                        border="1px solid"
                                        borderColor="#F5D0D0"
                                        borderRadius="lg"
                                    >
                                        <Text
                                            color="#C44B55"
                                            fontSize="sm"
                                            fontWeight="500"
                                        >
                                            {error}
                                        </Text>
                                    </Box>
                                )}
                            </Dialog.Body>

                            <Dialog.Footer
                                px={{ base: '5', md: '7' }}
                                py="4"
                                gap="3"
                                borderTop="1px solid"
                                borderColor="#E9E5F2"
                                bg="#FCFBFE"
                            >
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="md"
                                    borderColor="#DED9EA"
                                    color="#625C75"
                                    _hover={{
                                        bg: '#F0EDF8'
                                    }}
                                    onClick={onClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    size="md"
                                    bg="#7567D8"
                                    color="#FFFFFF"
                                    px="6"
                                    _hover={{
                                        bg: '#6254C2'
                                    }}
                                    loading={saving}
                                    disabled={saving}
                                >
                                    {employee ? 'Save Changes' : 'Add Employee'}
                                </Button>
                            </Dialog.Footer>

                            <Dialog.CloseTrigger asChild>
                                <CloseButton
                                    size="sm"
                                    color="#625C75"
                                    _hover={{
                                        bg: '#E5E0F0'
                                    }}
                                />
                            </Dialog.CloseTrigger>
                        </form>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}
