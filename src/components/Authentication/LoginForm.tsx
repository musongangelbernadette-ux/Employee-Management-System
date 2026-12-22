
import { useState, type FormEvent } from 'react'
import {
    Box,
    Button,
    Field,
    Heading,
    IconButton,
    Input,
    Stack,
    Text,
    Flex,
} from '@chakra-ui/react'
import { LuEye, LuEyeOff, LuUsers, LuShieldCheck } from 'react-icons/lu'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/utils/supabase'

type LoginValues = {
    email: string
    password: string
}

export default function LoginForm() {
    const navigate = useNavigate()

    const [values, setValues] = useState<LoginValues>({
        email: '',
        password: '',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleChange = (name: keyof LoginValues, value: string) => {
        if (error) setError('')

        setValues((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setError('')

        if (!values.email.trim() || !values.password) {
            setError('Please enter your email and password.')
            return
        }

        setIsLoading(true)

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: values.email.trim(),
                password: values.password,
            })

            if (error) {
                setError('Invalid email or password. Please try again.')
                return
            }

            navigate('/dashboard')
        } catch {
            setError(
                'Unable to sign in. Please check your connection and try again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Box
            as="form"
            onSubmit={handleSubmit}
            w="100%"
            maxW="26rem"
            bg="bg.panel"
            borderWidth="1px"
            borderColor="border"
            borderRadius="xl"
            p={{ base: '1.5rem', md: '2.25rem' }}
            boxShadow="lg"
        >
            <Stack gap="1.75rem">

                {/* EMS Branding */}
                <Stack align="center" gap="1rem">
                    <Flex
                        align="center"
                        justify="center"
                        w="3.75rem"
                        h="3.75rem"
                        bg="blue.600"
                        color="white"
                        borderRadius="xl"
                    >
                        <LuUsers size={30} />
                    </Flex>

                    <Stack gap="0.25rem" textAlign="center">
                        <Heading
                            fontSize="1.5rem"
                            fontWeight="700"
                            letterSpacing="-0.04em"
                        >
                            Employee Management
                        </Heading>

                        <Text fontSize="0.875rem" color="fg.muted">
                            Management System
                        </Text>
                    </Stack>
                </Stack>

                {/* Login Heading */}
                <Stack gap="0.375rem">
                    <Heading fontSize="1.25rem" fontWeight="600">
                        Welcome back
                    </Heading>

                    <Text fontSize="0.875rem" color="fg.muted">
                        Sign in to access your employee management dashboard.
                    </Text>
                </Stack>

                {/* Login Fields */}
                <Stack gap="1.125rem">
                    <Field.Root required>
                        <Field.Label fontSize="0.875rem" fontWeight="500">
                            Email Address
                        </Field.Label>

                        <Input
                            type="email"
                            value={values.email}
                            onChange={(e) =>
                                handleChange('email', e.target.value)
                            }
                            placeholder="name@company.com"
                            autoComplete="email"
                            h="2.875rem"
                            fontSize="0.9375rem"
                            bg="bg"
                            borderRadius="md"
                        />
                    </Field.Root>

                    <Field.Root required>
                        <Field.Label fontSize="0.875rem" fontWeight="500">
                            Password
                        </Field.Label>

                        <Box position="relative" w="100%">
                            <Input
                                type={showPassword ? 'text' : 'password'}
                                value={values.password}
                                onChange={(e) =>
                                    handleChange('password', e.target.value)
                                }
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                h="2.875rem"
                                fontSize="0.9375rem"
                                bg="bg"
                                borderRadius="md"
                                pr="3rem"
                            />

                            <IconButton
                                type="button"
                                aria-label={
                                    showPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                }
                                variant="ghost"
                                size="sm"
                                position="absolute"
                                right="0.375rem"
                                top="50%"
                                transform="translateY(-50%)"
                                onClick={() =>
                                    setShowPassword((prev) => !prev)
                                }
                            >
                                {showPassword ? (
                                    <LuEyeOff />
                                ) : (
                                    <LuEye />
                                )}
                            </IconButton>
                        </Box>
                    </Field.Root>
                </Stack>

                {/* Error Message */}
                {error && (
                    <Box
                        bg="red.subtle"
                        borderWidth="1px"
                        borderColor="red.muted"
                        borderRadius="md"
                        px="3"
                        py="2.5"
                    >
                        <Text
                            fontSize="0.8125rem"
                            color="red.fg"
                            role="alert"
                        >
                            {error}
                        </Text>
                    </Box>
                )}

                {/* Submit Button */}
                <Button
                    type="submit"
                    w="100%"
                    h="2.875rem"
                    colorPalette="blue"
                    fontSize="0.9375rem"
                    fontWeight="600"
                    loading={isLoading}
                    disabled={isLoading}
                >
                    Sign In
                </Button>

                {/* Security Information */}
                <Flex
                    align="center"
                    justify="center"
                    gap="2"
                    color="fg.muted"
                >
                    <LuShieldCheck size={15} />

                    <Text fontSize="0.75rem">
                        Secure employee access
                    </Text>
                </Flex>

                {/* Footer */}
                <Box borderTopWidth="1px" borderColor="border" pt="1rem">
                    <Text
                        fontSize="0.75rem"
                        color="fg.muted"
                        textAlign="center"
                    >
                        Employee Management System
                    </Text>
                </Box>

            </Stack>
        </Box>
    )
}
