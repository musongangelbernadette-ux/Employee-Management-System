
import { createClient } from "npm:@supabase/supabase-js@2";

// CORS configuration
const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Standard JSON response
function jsonResponse(data: unknown, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
        },
    });
}

// Environment variables
const supabaseUrl = Deno.env.get("SUPABASE_URL");
const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const encryptionKey = Deno.env.get("PHONE_ENCRYPTION_KEY");

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    throw new Error("Supabase environment configuration is incomplete.");
}

if (!encryptionKey) {
    throw new Error("PHONE_ENCRYPTION_KEY is missing.");
}

// Service-role client
const supabaseAdmin = createClient(
    supabaseUrl,
    serviceRoleKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    }
);

// Authentication client
const supabaseAuth = createClient(
    supabaseUrl,
    anonKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    }
);

// Decode Base64
function decodeBase64(value: string): Uint8Array {
    const binary = atob(value);

    return Uint8Array.from(
        binary,
        char => char.charCodeAt(0)
    );
}

// Validate encryption key
const keyBytes = decodeBase64(encryptionKey);

if (keyBytes.length !== 32) {
    throw new Error("Encryption key must be exactly 32 bytes.");
}

// Import AES-256-GCM key
const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
);

// Encrypt phone number
async function encryptPhone(phone: string): Promise<string> {
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encodedPhone = new TextEncoder().encode(phone);

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        cryptoKey,
        encodedPhone
    );

    const encryptedBytes = new Uint8Array(encrypted);

    const combined = new Uint8Array(
        iv.length + encryptedBytes.length
    );

    combined.set(iv);
    combined.set(encryptedBytes, iv.length);

    return "v1:" + btoa(
        Array.from(
            combined,
            byte => String.fromCharCode(byte)
        ).join("")
    );
}

// Decrypt phone number
async function decryptPhone(value: string): Promise<string> {
    if (!value.startsWith("v1:")) {
        throw new Error("Invalid encrypted phone format.");
    }

    const combined = decodeBase64(value.slice(3));

    if (combined.length < 29) {
        throw new Error("Invalid encrypted phone data.");
    }

    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);

    const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        cryptoKey,
        encrypted
    );

    return new TextDecoder().decode(decrypted);
}

// Validate phone number
function isValidPhone(phone: string): boolean {
    return /^\d{11}$/.test(phone);
}

// Validate optional text fields
function isValidOptionalText(value: unknown): boolean {
    return (
        value === undefined ||
        value === null ||
        typeof value === "string"
    );
}

// Validate salary
function isValidSalary(value: unknown): boolean {
    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return true;
    }

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        return false;
    }

    if (
        typeof value === "string" &&
        value.trim() === ""
    ) {
        return true;
    }

    const salary = Number(value);

    return Number.isFinite(salary) && salary >= 0;
}

// Validate employee information
function isValidEmployee(
    values: Record<string, unknown>
): boolean {
    return (
        typeof values.f_name === "string" &&
        values.f_name.trim().length > 0 &&

        typeof values.l_name === "string" &&
        values.l_name.trim().length > 0 &&

        typeof values.email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            values.email.trim()
        ) &&

        typeof values.phone === "string" &&
        isValidPhone(values.phone) &&

        isValidOptionalText(values.m_name) &&
        isValidOptionalText(values.ext_name) &&
        isValidOptionalText(values.department) &&
        isValidOptionalText(values.position) &&
        isValidOptionalText(values.address) &&

        isValidSalary(values.salary)
    );
}

// Prepare employee information for database
function employeePayload(
    values: Record<string, unknown>
) {
    const salaryValue = values.salary;

    return {
        f_name: (values.f_name as string).trim(),

        m_name:
            typeof values.m_name === "string"
                ? values.m_name.trim()
                : "",

        l_name: (values.l_name as string).trim(),

        ext_name:
            typeof values.ext_name === "string"
                ? values.ext_name.trim()
                : "",

        email: (values.email as string).trim(),

        department:
            typeof values.department === "string"
                ? values.department.trim()
                : "",

        position:
            typeof values.position === "string"
                ? values.position.trim()
                : "",

        salary:
            salaryValue === undefined ||
            salaryValue === null ||
            (
                typeof salaryValue === "string" &&
                salaryValue.trim() === ""
            )
                ? null
                : Number(salaryValue),

        address:
            typeof values.address === "string"
                ? values.address.trim()
                : "",
    };
}

// Main Edge Function
Deno.serve(async (req: Request) => {

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response("ok", {
            headers: corsHeaders,
        });
    }

    if (req.method !== "POST") {
        return jsonResponse(
            { error: "Method not allowed." },
            405
        );
    }

    try {

        // STEP 1: Authenticate user
        const authorization = req.headers.get("Authorization");

        if (!authorization?.startsWith("Bearer ")) {
            return jsonResponse(
                { error: "Authentication required." },
                401
            );
        }

        const token = authorization.slice(7);

        const {
            data: userData,
            error: authError,
        } = await supabaseAuth.auth.getUser(token);

        if (authError || !userData.user) {
            console.error(
                "Authentication error:",
                authError?.message
            );

            return jsonResponse(
                { error: "Invalid or expired session." },
                401
            );
        }

        const userId = userData.user.id;

        // STEP 2: Verify administrator
        const supabaseUser = createClient(
            supabaseUrl,
            anonKey,
            {
                global: {
                    headers: {
                        Authorization: authorization,
                    },
                },
                auth: {
                    autoRefreshToken: false,
                    persistSession: false,
                },
            }
        );

        const {
            data: profile,
            error: profileError,
        } = await supabaseUser
            .from("ems-users")
            .select("is_admin")
            .eq("id", userId)
            .maybeSingle();

        if (profileError) {
            console.error(
                "Administrator verification failed:",
                profileError.message,
                profileError.code
            );

            return jsonResponse(
                {
                    error: "Administrator verification failed.",
                },
                500
            );
        }

        if (!profile) {
            return jsonResponse(
                { error: "Administrator profile not found." },
                403
            );
        }

        if (profile.is_admin !== true) {
            return jsonResponse(
                { error: "Administrator access required." },
                403
            );
        }

        // STEP 3: Read request body
        const body = await req.json();

        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) {
            return jsonResponse(
                { error: "Invalid request body." },
                400
            );
        }

        const action = body.action;

        // ==========================================
        // LIST EMPLOYEES
        // ==========================================
        if (action === "list") {

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .select("*")
                .order("f_name", { ascending: true });

            if (error) throw error;

            const employees = await Promise.all(
                (data ?? []).map(async employee => {

                    let phone = employee.phone ?? "";

                    // Decrypt only encrypted phone numbers
                    if (
                        typeof phone === "string" &&
                        phone.startsWith("v1:")
                    ) {
                        phone = await decryptPhone(phone);
                    }

                    return {
                        ...employee,
                        phone,
                    };
                })
            );

            return jsonResponse({ employees });
        }

        // ==========================================
        // CREATE EMPLOYEE
        // ==========================================
        if (action === "create") {

            const values = body.values;

            if (
                !values ||
                typeof values !== "object" ||
                Array.isArray(values) ||
                !isValidEmployee(values)
            ) {
                return jsonResponse(
                    { error: "Invalid employee information." },
                    400
                );
            }

            const encryptedPhone = await encryptPhone(
                values.phone
            );

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .insert({
                    ...employeePayload(values),
                    phone: encryptedPhone,
                })
                .select("*")
                .single();

            if (error) throw error;

            return jsonResponse({
                employee: {
                    ...data,
                    phone: values.phone,
                },
            }, 201);
        }

        // ==========================================
        // UPDATE EMPLOYEE
        // ==========================================
        if (action === "update") {

            const { id, values } = body;

            if (
                typeof id !== "string" ||
                !values ||
                typeof values !== "object" ||
                Array.isArray(values) ||
                !isValidEmployee(values)
            ) {
                return jsonResponse(
                    { error: "Invalid employee information." },
                    400
                );
            }

            const encryptedPhone = await encryptPhone(
                values.phone
            );

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .update({
                    ...employeePayload(values),
                    phone: encryptedPhone,
                })
                .eq("id", id)
                .select("*")
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                return jsonResponse(
                    { error: "Employee not found." },
                    404
                );
            }

            return jsonResponse({
                employee: {
                    ...data,
                    phone: values.phone,
                },
            });
        }

        // ==========================================
        // DELETE EMPLOYEE
        // ==========================================
        if (action === "delete") {

            const { id } = body;

            if (typeof id !== "string") {
                return jsonResponse(
                    { error: "Invalid employee ID." },
                    400
                );
            }

            const { data, error } = await supabaseAdmin
                .from("ems-employees")
                .delete()
                .eq("id", id)
                .select("id")
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                return jsonResponse(
                    { error: "Employee not found." },
                    404
                );
            }

            return jsonResponse({
                success: true,
            });
        }

        // Unknown action
        return jsonResponse(
            { error: "Unknown action." },
            400
        );

    } catch (error) {

        console.error(
            "Employee function error:",
            error instanceof Error
                ? error.message
                : "Unknown error"
        );

        return jsonResponse(
            {
                error: "The employee operation could not be completed.",
            },
            500
        );
    }
});
