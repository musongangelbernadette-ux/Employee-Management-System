
import { useState, type FormEvent } from 'react'
import {
    Button,
    Checkbox,
    CloseButton,
    Dialog,
    Field,
    Input,
    Portal,
    Stack,
    Text,
    Box,
    Flex
} from '@chakra-ui/react'
import {
    LuUserPlus,
    LuShieldCheck
} from 'react-icons/lu'

import {
    EMPTY_USER_FORM,
    USER_FIELDS,
    type AppUser,
    type UserFormValues
} from '@/types/user'

interface UserFormDialogProps {
    open: boolean
    user: AppUser | null
    onClose: () => void
    onSubmit: (values: UserFormValues) => Promise<void>
}

export default function UserFormDialog({
    open,
    user,
    onClose,
    onSubmit
}: UserFormDialogProps) {
    const [values, setValues] = useState<UserFormValues>(() =>
        user
            ? {
                full_name: user.full_name,
                email: user.email,
                is_admin: user.is_admin
            }
            : EMPTY_USER_FORM
    )

    const [saving, setSaving] = useState(false)

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()

        if (saving) return

        setSaving(true)

        try {
            await onSubmit(values)
            onClose()
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(details) => {
                if (!details.open && !saving) onClose()
            }}
            placement="center"
        >
            <Portal>
                <Dialog.Backdrop
                    bg="rgba(23, 23, 47, 0.55)"
                    backdropFilter="blur(4px)"
                />

                <Dialog.Positioner px="1rem">
                    <Dialog.Content
                        maxW="28rem"
                        borderRadius="2xl"
                        overflow="hidden"
                        bg="white"
                        shadow="2xl"
                        borderWidth="1px"
                        borderColor="#E8E5F2"
                    >
                        <form onSubmit={handleSubmit}>

                            {/* Dialog Header */}
                            <Box
                                bg="#17172F"
                                px={6}
                                py={6}
                                position="relative"
                                overflow="hidden"
                            >
                                <Box
                                    position="absolute"
                                    w="130px"
                                    h="130px"
                                    borderRadius="full"
                                    bg="#7567D8"
                                    opacity={0.2}
                                    filter="blur(35px)"
                                    right="-35px"
                                    top="-55px"
                                />

                                <Flex
                                    position="relative"
                                    align="center"
                                    gap={3}
                                >
                                    <Flex
                                        w="46px"
                                        h="46px"
                                        align="center"
                                        justify="center"
                                        bg="#7567D8"
                                        color="white"
                                        borderRadius="xl"
                                        fontSize="xl"
                                        flexShrink={0}
                                    >
                                        <LuUserPlus />
                                    </Flex>

                                    <Box>
                                        <Dialog.Title
                                            fontSize="lg"
                                            fontWeight="bold"
                                            color="white"
                                        >
                                            {user ? 'Update User' : 'Add New User'}
                                        </Dialog.Title>

                                        <Text
                                            color="#C4C1D9"
                                            fontSize="xs"
                                            mt={1}
                                        >
                                            {user
                                                ? 'Update account information and access.'
                                                : 'Create a new system account.'}
                                        </Text>
                                    </Box>
                                </Flex>
                            </Box>

                            {/* Dialog Body */}
                            <Dialog.Body px={6} py={6}>
                                <Stack gap={5}>
                                    {USER_FIELDS.map((field) => (
                                        <Field.Root
                                            key={field.key}
                                            required={field.required}
                                        >
                                            <Field.Label
                                                color="#45415C"
                                                fontSize="sm"
                                                fontWeight="semibold"
                                                mb={1}
                                            >
                                                {field.label}
                                            </Field.Label>

                                            <Input
                                                type={field.type ?? 'text'}
                                                value={values[field.key]}
                                                onChange={(e) =>
                                                    setValues((prev) => ({
                                                        ...prev,
                                                        [field.key]: e.target.value
                                                    }))
                                                }
                                                placeholder={field.placeholder}
                                                h="2.75rem"
                                                fontSize="sm"
                                                bg="#FBFAFE"
                                                borderColor="#E4E0EF"
                                                color="#17172F"
                                                borderRadius="lg"
                                                _placeholder={{
                                                    color: '#A5A1B5'
                                                }}
                                                _hover={{
                                                    borderColor: '#A99BEF'
                                                }}
                                                _focus={{
                                                    borderColor: '#7567D8',
                                                    boxShadow: '0 0 0 1px #7567D8',
                                                    bg: 'white'
                                                }}
                                            />
                                        </Field.Root>
                                    ))}

                                    {/* Administrator Permission */}
                                    <Box
                                        bg="#F6F4FC"
                                        borderWidth="1px"
                                        borderColor="#E8E3F5"
                                        borderRadius="xl"
                                        p={4}
                                    >
                                        <Flex
                                            align="center"
                                            gap={3}
                                            mb={3}
                                        >
                                            <Flex
                                                w="36px"
                                                h="36px"
                                                align="center"
                                                justify="center"
                                                bg="#EEEAFE"
                                                color="#7567D8"
                                                borderRadius="lg"
                                            >
                                                <LuShieldCheck />
                                            </Flex>

                                            <Box>
                                                <Text
                                                    color="#17172F"
                                                    fontSize="sm"
                                                    fontWeight="semibold"
                                                >
                                                    Access Permissions
                                                </Text>

                                                <Text
                                                    color="#89869D"
                                                    fontSize="xs"
                                                >
                                                    Set the user's system access level.
                                                </Text>
                                            </Box>
                                        </Flex>

                                        <Checkbox.Root
                                            checked={values.is_admin}
                                            onCheckedChange={(details) =>
                                                setValues((prev) => ({
                                                    ...prev,
                                                    is_admin: Boolean(details.checked)
                                                }))
                                            }
                                            colorPalette="purple"
                                        >
                                            <Checkbox.HiddenInput />

                                            <Checkbox.Control
                                                borderColor="#A99BEF"
                                                _checked={{
                                                    bg: '#7567D8',
                                                    borderColor: '#7567D8'
                                                }}
                                            />

                                            <Checkbox.Label
                                                fontSize="sm"
                                                color="#45415C"
                                                fontWeight="medium"
                                            >
                                                Grant administrator access
                                            </Checkbox.Label>
                                        </Checkbox.Root>

                                        <Text
                                            color="#89869D"
                                            fontSize="xs"
                                            mt={2}
                                            ml={7}
                                        >
                                            Administrators have access to user
                                            management and restricted employee features.
                                        </Text>
                                    </Box>
                                </Stack>
                            </Dialog.Body>

                            {/* Dialog Footer */}
                            <Dialog.Footer
                                px={6}
                                py={4}
                                bg="#FBFAFE"
                                borderTopWidth="1px"
                                borderColor="#EEEAF5"
                                gap={3}
                            >
                                <Button
                                    type="button"
                                    variant="outline"
                                    color="#625C7D"
                                    borderColor="#DDD8EA"
                                    borderRadius="lg"
                                    onClick={onClose}
                                    disabled={saving}
                                    _hover={{
                                        bg: '#F0EDF7'
                                    }}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    bg="#7567D8"
                                    color="white"
                                    borderRadius="lg"
                                    loading={saving}
                                    _hover={{
                                        bg: '#6254C5'
                                    }}
                                >
                                    {user ? 'Save Changes' : 'Create User'}
                                </Button>
                            </Dialog.Footer>

                            <Dialog.CloseTrigger asChild>
                                <CloseButton
                                    size="sm"
                                    color="white"
                                    position="absolute"
                                    top={4}
                                    right={4}
                                    _hover={{
                                        bg: 'rgba(255,255,255,0.15)'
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
