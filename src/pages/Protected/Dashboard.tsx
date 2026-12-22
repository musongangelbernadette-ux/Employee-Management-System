
import { useMemo } from 'react'
import {
    Box,
    Button,
    Flex,
    Heading,
    HStack,
    SimpleGrid,
    Spinner,
    Stack,
    Text
} from '@chakra-ui/react'
import {
    BiGroup,
    BiBuilding,
    BiBriefcase,
    BiCalendarCheck,
    BiArrowToRight,
    BiUserPlus,
    BiGridAlt
} from 'react-icons/bi'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useEmployees } from '@/hooks/useEmployees'

function StatCard({
    title,
    value,
    description,
    icon,
    iconBg,
    iconColor
}: {
    title: string
    value: number
    description: string
    icon: React.ReactNode
    iconBg: string
    iconColor: string
}) {
    return (
        <Box
            bg="#FFFFFF"
            border="1px solid"
            borderColor="#E9E5F2"
            borderRadius="2xl"
            p={{ base: 4, md: 5 }}
            shadow="0 4px 18px rgba(35, 28, 72, 0.04)"
            transition="all 0.2s ease"
            _hover={{
                transform: 'translateY(-3px)',
                shadow: '0 10px 25px rgba(35, 28, 72, 0.08)',
                borderColor: '#D5CCF0'
            }}
        >
            <Flex justify="space-between" align="start" gap={3}>
                <Box>
                    <Text
                        fontSize="sm"
                        fontWeight="600"
                        color="#817B96"
                    >
                        {title}
                    </Text>

                    <Heading
                        fontSize={{ base: '2xl', md: '3xl' }}
                        color="#25213D"
                        mt="3"
                        fontWeight="700"
                    >
                        {value}
                    </Heading>

                    <Text
                        fontSize="xs"
                        color="#9690A8"
                        mt="2"
                    >
                        {description}
                    </Text>
                </Box>

                <Flex
                    w="48px"
                    h="48px"
                    flexShrink={0}
                    bg={iconBg}
                    color={iconColor}
                    borderRadius="xl"
                    align="center"
                    justify="center"
                    fontSize="xl"
                >
                    {icon}
                </Flex>
            </Flex>
        </Box>
    )
}

function SectionHeading({
    title,
    description
}: {
    title: string
    description: string
}) {
    return (
        <Box mb="5">
            <Heading
                fontSize="md"
                fontWeight="700"
                color="#25213D"
            >
                {title}
            </Heading>

            <Text
                fontSize="sm"
                color="#9690A8"
                mt="1"
            >
                {description}
            </Text>
        </Box>
    )
}

export default function Dashboard() {
    const navigate = useNavigate()
    const { isAdmin } = useAuth()
    const { employees, loading } = useEmployees(isAdmin)

    const dashboardData = useMemo(() => {
        const departments = employees.reduce<Record<string, number>>(
            (result, employee) => {
                const department =
                    employee.department?.trim() || 'Unassigned'

                result[department] = (result[department] || 0) + 1

                return result
            },
            {}
        )

        const departmentList = Object.entries(departments)
            .sort((a, b) => b[1] - a[1])

        const positions = new Set(
            employees
                .map(employee => employee.position?.trim())
                .filter(Boolean)
        )

        const recentEmployees = [...employees]
            .filter(employee => employee.created_at)
            .sort((a, b) =>
                new Date(b.created_at!).getTime() -
                new Date(a.created_at!).getTime()
            )
            .slice(0, 5)

        const now = Date.now()
        const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000

        const recentlyAdded = employees.filter(employee => {
            if (!employee.created_at) return false

            const createdAt = new Date(employee.created_at).getTime()

            return createdAt >= thirtyDaysAgo && createdAt <= now
        }).length

        return {
            departmentList,
            positionCount: positions.size,
            recentEmployees,
            recentlyAdded
        }
    }, [employees])

    if (loading) {
        return (
            <Flex
                minH="350px"
                align="center"
                justify="center"
                gap={3}
                direction="column"
            >
                <Spinner size="xl" color="#7567D8" />

                <Text color="#817B96" fontSize="sm">
                    Loading dashboard information...
                </Text>
            </Flex>
        )
    }

    return (
        <Stack gap={{ base: 5, md: 7 }} w="100%">

            {/* Welcome Banner */}
            <Box
                position="relative"
                overflow="hidden"
                bg="#17172F"
                borderRadius="2xl"
                px={{ base: 5, md: 8 }}
                py={{ base: 7, md: 9 }}
                shadow="0 10px 30px rgba(23, 23, 47, 0.12)"
            >
                <Box
                    position="absolute"
                    w="230px"
                    h="230px"
                    borderRadius="full"
                    bg="#7567D8"
                    opacity="0.18"
                    filter="blur(2px)"
                    right="-55px"
                    top="-110px"
                />

                <Box
                    position="absolute"
                    w="150px"
                    h="150px"
                    borderRadius="full"
                    border="1px solid"
                    borderColor="#A99BEF"
                    opacity="0.2"
                    right="90px"
                    bottom="-100px"
                />

                <Flex
                    position="relative"
                    zIndex={1}
                    justify="space-between"
                    align={{ base: 'start', md: 'center' }}
                    direction={{ base: 'column', md: 'row' }}
                    gap={5}
                >
                    <Box>
                        <HStack
                            gap="2"
                            mb="3"
                            color="#B9AEF5"
                        >
                            <BiGridAlt size={17} />

                            <Text
                                fontSize="xs"
                                fontWeight="700"
                                letterSpacing="0.12em"
                                textTransform="uppercase"
                            >
                                Employee Management System
                            </Text>
                        </HStack>

                        <Heading
                            color="#FFFFFF"
                            fontSize={{ base: '2xl', md: '3xl' }}
                            fontWeight="700"
                            letterSpacing="-0.03em"
                        >
                            Welcome to your Dashboard
                        </Heading>

                        <Text
                            color="#B9B6CE"
                            fontSize="sm"
                            mt="2"
                            maxW="520px"
                            lineHeight="1.7"
                        >
                            Manage employee information, monitor
                            organizational data, and access your
                            system features in one place.
                        </Text>
                    </Box>

                    <Button
                        bg="#7567D8"
                        color="#FFFFFF"
                        size="lg"
                        borderRadius="xl"
                        px="5"
                        flexShrink={0}
                        _hover={{
                            bg: '#8879E8',
                            transform: 'translateY(-2px)'
                        }}
                        transition="all 0.2s ease"
                        onClick={() => navigate('/employees')}
                    >
                        <BiGroup />
                        View Employees
                        <BiArrowToRight />
                    </Button>
                </Flex>
            </Box>

            {/* Section Label */}
            <Box>
                <Heading
                    fontSize="lg"
                    color="#25213D"
                    fontWeight="700"
                >
                    Organization Overview
                </Heading>

                <Text
                    color="#9690A8"
                    fontSize="sm"
                    mt="1"
                >
                    A quick look at your employee records and organization.
                </Text>
            </Box>

            {/* Statistics Cards */}
            <SimpleGrid
                columns={{ base: 1, sm: 2, xl: 4 }}
                gap={4}
            >
                <StatCard
                    title="Total Employees"
                    value={employees.length}
                    description="Employee records"
                    icon={<BiGroup />}
                    iconBg="#EEEAFB"
                    iconColor="#7567D8"
                />

                <StatCard
                    title="Departments"
                    value={dashboardData.departmentList.filter(
                        ([name]) => name !== 'Unassigned'
                    ).length}
                    description="Represented departments"
                    icon={<BiBuilding />}
                    iconBg="#E9F2FF"
                    iconColor="#5687C8"
                />

                <StatCard
                    title="Positions"
                    value={dashboardData.positionCount}
                    description="Unique job positions"
                    icon={<BiBriefcase />}
                    iconBg="#E9F6F0"
                    iconColor="#469B78"
                />

                <StatCard
                    title="Recently Added"
                    value={dashboardData.recentlyAdded}
                    description="Added within the last 30 days"
                    icon={<BiCalendarCheck />}
                    iconBg="#FFF2E8"
                    iconColor="#D58B55"
                />
            </SimpleGrid>

            {/* Department Distribution and Quick Actions */}
            <SimpleGrid
                columns={{ base: 1, lg: 2 }}
                gap={5}
                alignItems="stretch"
            >

                {/* Department Distribution */}
                <Box
                    bg="#FFFFFF"
                    border="1px solid"
                    borderColor="#E9E5F2"
                    borderRadius="2xl"
                    p={{ base: 4, md: 6 }}
                    shadow="0 4px 18px rgba(35, 28, 72, 0.04)"
                >
                    <SectionHeading
                        title="Department Distribution"
                        description="Employee count by department"
                    />

                    {dashboardData.departmentList.length === 0 ? (
                        <Box
                            py="8"
                            textAlign="center"
                            bg="#F8F6FC"
                            borderRadius="xl"
                        >
                            <BiBuilding
                                size={30}
                                color="#A99BEF"
                            />

                            <Text
                                color="#817B96"
                                fontSize="sm"
                                mt="3"
                            >
                                No department information available yet.
                            </Text>
                        </Box>
                    ) : (
                        <Stack gap={5}>
                            {dashboardData.departmentList.map(
                                ([department, count], index) => {
                                    const percentage = employees.length
                                        ? (count / employees.length) * 100
                                        : 0

                                    const barColors = [
                                        '#7567D8',
                                        '#8E82E5',
                                        '#A99BEF',
                                        '#BDB3ED',
                                        '#D0C9EE'
                                    ]

                                    return (
                                        <Box key={department}>
                                            <Flex
                                                justify="space-between"
                                                mb="2"
                                                gap={2}
                                            >
                                                <Text
                                                    fontSize="sm"
                                                    fontWeight="600"
                                                    color="#514B69"
                                                >
                                                    {department}
                                                </Text>

                                                <Text
                                                    fontSize="sm"
                                                    fontWeight="700"
                                                    color="#514B69"
                                                >
                                                    {count}
                                                    <Text
                                                        as="span"
                                                        color="#9690A8"
                                                        fontWeight="400"
                                                    >
                                                        {' '}({Math.round(percentage)}%)
                                                    </Text>
                                                </Text>
                                            </Flex>

                                            <Box
                                                h="9px"
                                                bg="#F0EDF8"
                                                borderRadius="full"
                                                overflow="hidden"
                                            >
                                                <Box
                                                    h="100%"
                                                    w={`${percentage}%`}
                                                    bg={barColors[
                                                        index % barColors.length
                                                    ]}
                                                    borderRadius="full"
                                                    transition="width 0.4s ease"
                                                />
                                            </Box>
                                        </Box>
                                    )
                                }
                            )}
                        </Stack>
                    )}
                </Box>

                {/* Quick Actions */}
                <Box
                    bg="#FFFFFF"
                    border="1px solid"
                    borderColor="#E9E5F2"
                    borderRadius="2xl"
                    p={{ base: 4, md: 6 }}
                    shadow="0 4px 18px rgba(35, 28, 72, 0.04)"
                >
                    <SectionHeading
                        title="Quick Actions"
                        description="Quickly access system features"
                    />

                    <Stack gap={3}>

                        {/* Manage Employees */}
                        <Button
                            variant="outline"
                            justifyContent="space-between"
                            h="72px"
                            px="4"
                            borderColor="#E9E5F2"
                            borderRadius="xl"
                            bg="#FFFFFF"
                            whiteSpace="normal"
                            _hover={{
                                bg: '#F8F6FC',
                                borderColor: '#C9BFF0'
                            }}
                            onClick={() => navigate('/employees')}
                        >
                            <HStack gap={3}>
                                <Flex
                                    w="42px"
                                    h="42px"
                                    flexShrink={0}
                                    bg="#EEEAFB"
                                    color="#7567D8"
                                    align="center"
                                    justify="center"
                                    borderRadius="lg"
                                    fontSize="xl"
                                >
                                    <BiGroup />
                                </Flex>

                                <Box textAlign="left">
                                    <Text
                                        color="#25213D"
                                        fontWeight="700"
                                        fontSize="sm"
                                    >
                                        Manage Employees
                                    </Text>

                                    <Text
                                        color="#9690A8"
                                        fontSize="xs"
                                        fontWeight="400"
                                        mt="1"
                                    >
                                        View employee records
                                    </Text>
                                </Box>
                            </HStack>

                            <Box color="#7567D8" flexShrink={0}>
                                <BiArrowToRight size={20} />
                            </Box>
                        </Button>

                        {isAdmin && (
                            <>
                                {/* Add Employee */}
                                <Button
                                    variant="outline"
                                    justifyContent="space-between"
                                    h="72px"
                                    px="4"
                                    borderColor="#E9E5F2"
                                    borderRadius="xl"
                                    bg="#FFFFFF"
                                    whiteSpace="normal"
                                    _hover={{
                                        bg: '#F8F6FC',
                                        borderColor: '#C9BFF0'
                                    }}
                                    onClick={() => navigate('/employees')}
                                >
                                    <HStack gap={3}>
                                        <Flex
                                            w="42px"
                                            h="42px"
                                            flexShrink={0}
                                            bg="#E9F6F0"
                                            color="#469B78"
                                            align="center"
                                            justify="center"
                                            borderRadius="lg"
                                            fontSize="xl"
                                        >
                                            <BiUserPlus />
                                        </Flex>

                                        <Box textAlign="left">
                                            <Text
                                                color="#25213D"
                                                fontWeight="700"
                                                fontSize="sm"
                                            >
                                                Add Employee
                                            </Text>

                                            <Text
                                                color="#9690A8"
                                                fontSize="xs"
                                                fontWeight="400"
                                                mt="1"
                                            >
                                                Open employee management
                                            </Text>
                                        </Box>
                                    </HStack>

                                    <Box color="#7567D8" flexShrink={0}>
                                        <BiArrowToRight size={20} />
                                    </Box>
                                </Button>

                                {/* Manage Users */}
                                <Button
                                    variant="outline"
                                    justifyContent="space-between"
                                    h="72px"
                                    px="4"
                                    borderColor="#E9E5F2"
                                    borderRadius="xl"
                                    bg="#FFFFFF"
                                    whiteSpace="normal"
                                    _hover={{
                                        bg: '#F8F6FC',
                                        borderColor: '#C9BFF0'
                                    }}
                                    onClick={() => navigate('/users')}
                                >
                                    <HStack gap={3}>
                                        <Flex
                                            w="42px"
                                            h="42px"
                                            flexShrink={0}
                                            bg="#FFF2E8"
                                            color="#D58B55"
                                            align="center"
                                            justify="center"
                                            borderRadius="lg"
                                            fontSize="xl"
                                        >
                                            <BiBuilding />
                                        </Flex>

                                        <Box textAlign="left">
                                            <Text
                                                color="#25213D"
                                                fontWeight="700"
                                                fontSize="sm"
                                            >
                                                Manage Users
                                            </Text>

                                            <Text
                                                color="#9690A8"
                                                fontSize="xs"
                                                fontWeight="400"
                                                mt="1"
                                            >
                                                Manage system accounts
                                            </Text>
                                        </Box>
                                    </HStack>

                                    <Box color="#7567D8" flexShrink={0}>
                                        <BiArrowToRight size={20} />
                                    </Box>
                                </Button>
                            </>
                        )}
                    </Stack>
                </Box>
            </SimpleGrid>

            {/* Recently Added Employees */}
            <Box
                bg="#FFFFFF"
                border="1px solid"
                borderColor="#E9E5F2"
                borderRadius="2xl"
                p={{ base: 4, md: 6 }}
                shadow="0 4px 18px rgba(35, 28, 72, 0.04)"
            >
                <Flex
                    justify="space-between"
                    align="center"
                    mb="5"
                    gap={3}
                >
                    <Box>
                        <Heading
                            fontSize="md"
                            color="#25213D"
                            fontWeight="700"
                        >
                            Recently Added Employees
                        </Heading>

                        <Text
                            color="#9690A8"
                            fontSize="sm"
                            mt="1"
                        >
                            Latest employee records
                        </Text>
                    </Box>

                    <Button
                        size="sm"
                        variant="ghost"
                        color="#7567D8"
                        flexShrink={0}
                        _hover={{
                            bg: '#F0EDF8'
                        }}
                        onClick={() => navigate('/employees')}
                    >
                        View All
                        <BiArrowToRight />
                    </Button>
                </Flex>

                {dashboardData.recentEmployees.length === 0 ? (
                    <Box
                        textAlign="center"
                        py="10"
                        bg="#F8F6FC"
                        borderRadius="xl"
                    >
                        <Flex
                            w="52px"
                            h="52px"
                            mx="auto"
                            align="center"
                            justify="center"
                            bg="#EEEAFB"
                            color="#7567D8"
                            borderRadius="xl"
                            fontSize="2xl"
                        >
                            <BiGroup />
                        </Flex>

                        <Text
                            color="#514B69"
                            fontWeight="600"
                            mt="3"
                        >
                            No recent employee records
                        </Text>

                        <Text
                            color="#9690A8"
                            fontSize="sm"
                            mt="1"
                        >
                            New employee records will appear here.
                        </Text>
                    </Box>
                ) : (
                    <Stack gap={0}>
                        {dashboardData.recentEmployees.map(
                            (employee, index) => (
                                <Flex
                                    key={employee.id}
                                    py="4"
                                    borderBottomWidth={
                                        index ===
                                        dashboardData.recentEmployees.length - 1
                                            ? '0'
                                            : '1px'
                                    }
                                    borderColor="#F0EDF5"
                                    justify="space-between"
                                    align="center"
                                    gap={3}
                                    flexWrap="wrap"
                                >
                                    <HStack gap={3}>
                                        <Flex
                                            w="42px"
                                            h="42px"
                                            flexShrink={0}
                                            align="center"
                                            justify="center"
                                            bg="#EEEAFB"
                                            color="#7567D8"
                                            borderRadius="xl"
                                            fontWeight="700"
                                            fontSize="sm"
                                        >
                                            {employee.f_name?.charAt(0)?.toUpperCase() || 'E'}
                                            {employee.l_name?.charAt(0)?.toUpperCase() || ''}
                                        </Flex>

                                        <Box>
                                            <Text
                                                fontSize="sm"
                                                fontWeight="700"
                                                color="#25213D"
                                            >
                                                {[
                                                    employee.f_name,
                                                    employee.m_name,
                                                    employee.l_name,
                                                    employee.ext_name
                                                ].filter(Boolean).join(' ')}
                                            </Text>

                                            <Text
                                                fontSize="xs"
                                                color="#9690A8"
                                                mt="1"
                                            >
                                                {employee.position ||
                                                    'No position assigned'}
                                            </Text>
                                        </Box>
                                    </HStack>

                                    <Box textAlign="right">
                                        <Text
                                            fontSize="xs"
                                            fontWeight="600"
                                            color="#625C75"
                                        >
                                            {employee.department || 'Unassigned'}
                                        </Text>

                                        <Text
                                            fontSize="xs"
                                            color="#AAA5B8"
                                            mt="1"
                                        >
                                            {employee.created_at
                                                ? new Date(employee.created_at)
                                                    .toLocaleDateString()
                                                : 'Date unavailable'}
                                        </Text>
                                    </Box>
                                </Flex>
                            )
                        )}
                    </Stack>
                )}
            </Box>
        </Stack>
    )
}
