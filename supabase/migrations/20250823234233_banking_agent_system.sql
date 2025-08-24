-- Location: supabase/migrations/20250823234233_banking_agent_system.sql
-- Schema Analysis: Fresh project - no existing schema
-- Integration Type: Complete banking AI agent system
-- Dependencies: None - fresh implementation

-- 1. Types and Enums
CREATE TYPE public.user_role AS ENUM ('admin', 'agent', 'customer');
CREATE TYPE public.appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
CREATE TYPE public.complaint_status AS ENUM ('submitted', 'in_review', 'resolved', 'closed');
CREATE TYPE public.complaint_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE public.service_level AS ENUM ('appointments', 'complaints', 'assistance');

-- 2. Core User Management
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    role public.user_role DEFAULT 'customer'::public.user_role,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Appointment Booking System (Level 1)
CREATE TABLE public.appointment_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    appointment_slot_id UUID REFERENCES public.appointment_slots(id) ON DELETE CASCADE,
    appointment_type TEXT NOT NULL,
    description TEXT,
    status public.appointment_status DEFAULT 'pending'::public.appointment_status,
    agent_notes TEXT,
    confirmation_number TEXT UNIQUE DEFAULT 'APT-' || EXTRACT(YEAR FROM NOW()) || '-' || LPAD(EXTRACT(DOY FROM NOW())::TEXT, 3, '0') || '-' || LPAD(EXTRACT(HOUR FROM NOW())::TEXT || EXTRACT(MINUTE FROM NOW())::TEXT, 4, '0'),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Complaints Management System (Level 2)
CREATE TABLE public.complaint_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT true
);

CREATE TABLE public.complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.complaint_categories(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status public.complaint_status DEFAULT 'submitted'::public.complaint_status,
    priority public.complaint_priority DEFAULT 'medium'::public.complaint_priority,
    tracking_number TEXT UNIQUE DEFAULT 'CMP-' || EXTRACT(YEAR FROM NOW()) || '-' || LPAD(EXTRACT(DOY FROM NOW())::TEXT, 3, '0') || '-' || LPAD(EXTRACT(HOUR FROM NOW())::TEXT || EXTRACT(MINUTE FROM NOW())::TEXT, 4, '0'),
    assigned_agent_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    resolution_notes TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Banking Assistance System (Level 3)
CREATE TABLE public.assistance_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    parent_category_id UUID REFERENCES public.assistance_categories(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true
);

CREATE TABLE public.assistance_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.assistance_categories(id) ON DELETE SET NULL,
    session_title TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    started_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMPTZ
);

-- 6. Chat Messages for all service levels
CREATE TABLE public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE,
    complaint_id UUID REFERENCES public.complaints(id) ON DELETE CASCADE,
    assistance_session_id UUID REFERENCES public.assistance_sessions(id) ON DELETE CASCADE,
    service_level public.service_level NOT NULL,
    message_content TEXT NOT NULL,
    sender_type TEXT CHECK (sender_type IN ('customer', 'agent', 'system')) NOT NULL,
    sender_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Indexes for Performance
CREATE INDEX idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX idx_appointments_customer_id ON public.appointments(customer_id);
CREATE INDEX idx_appointments_date ON public.appointments(appointment_slot_id);
CREATE INDEX idx_appointments_status ON public.appointments(status);
CREATE INDEX idx_complaints_customer_id ON public.complaints(customer_id);
CREATE INDEX idx_complaints_status ON public.complaints(status);
CREATE INDEX idx_complaints_tracking_number ON public.complaints(tracking_number);
CREATE INDEX idx_chat_messages_customer_id ON public.chat_messages(customer_id);
CREATE INDEX idx_chat_messages_service_level ON public.chat_messages(service_level);
CREATE INDEX idx_assistance_sessions_customer_id ON public.assistance_sessions(customer_id);

-- 8. Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistance_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- 9. Helper Functions (MUST BE BEFORE RLS POLICIES)
CREATE OR REPLACE FUNCTION public.is_admin_from_auth()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM auth.users au
    WHERE au.id = auth.uid() 
    AND (au.raw_user_meta_data->>'role' = 'admin' 
         OR au.raw_app_meta_data->>'role' = 'admin')
)
$$;

CREATE OR REPLACE FUNCTION public.is_agent_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = auth.uid() 
    AND up.role IN ('admin', 'agent')
)
$$;

-- 10. RLS Policies

-- User Profiles - Pattern 1 (Core User Table)
CREATE POLICY "users_manage_own_user_profiles"
ON public.user_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Admin access to all profiles
CREATE POLICY "admin_full_access_user_profiles"
ON public.user_profiles
FOR ALL
TO authenticated
USING (public.is_admin_from_auth())
WITH CHECK (public.is_admin_from_auth());

-- Appointment Slots - Public read, admin manage
CREATE POLICY "public_can_read_appointment_slots"
ON public.appointment_slots
FOR SELECT
TO public
USING (true);

CREATE POLICY "admin_manage_appointment_slots"
ON public.appointment_slots
FOR ALL
TO authenticated
USING (public.is_admin_from_auth())
WITH CHECK (public.is_admin_from_auth());

-- Appointments - Pattern 2 (Simple User Ownership)
CREATE POLICY "users_manage_own_appointments"
ON public.appointments
FOR ALL
TO authenticated
USING (customer_id = auth.uid())
WITH CHECK (customer_id = auth.uid());

-- Agents can view and update appointments
CREATE POLICY "agents_manage_appointments"
ON public.appointments
FOR ALL
TO authenticated
USING (public.is_agent_or_admin())
WITH CHECK (public.is_agent_or_admin());

-- Complaint Categories - Public read, admin manage
CREATE POLICY "public_can_read_complaint_categories"
ON public.complaint_categories
FOR SELECT
TO public
USING (true);

CREATE POLICY "admin_manage_complaint_categories"
ON public.complaint_categories
FOR ALL
TO authenticated
USING (public.is_admin_from_auth())
WITH CHECK (public.is_admin_from_auth());

-- Complaints - Pattern 2 (Simple User Ownership)
CREATE POLICY "users_manage_own_complaints"
ON public.complaints
FOR ALL
TO authenticated
USING (customer_id = auth.uid())
WITH CHECK (customer_id = auth.uid());

-- Agents can view and manage complaints
CREATE POLICY "agents_manage_complaints"
ON public.complaints
FOR ALL
TO authenticated
USING (public.is_agent_or_admin())
WITH CHECK (public.is_agent_or_admin());

-- Assistance Categories - Public read, admin manage
CREATE POLICY "public_can_read_assistance_categories"
ON public.assistance_categories
FOR SELECT
TO public
USING (true);

CREATE POLICY "admin_manage_assistance_categories"
ON public.assistance_categories
FOR ALL
TO authenticated
USING (public.is_admin_from_auth())
WITH CHECK (public.is_admin_from_auth());

-- Assistance Sessions - Pattern 2 (Simple User Ownership)
CREATE POLICY "users_manage_own_assistance_sessions"
ON public.assistance_sessions
FOR ALL
TO authenticated
USING (customer_id = auth.uid())
WITH CHECK (customer_id = auth.uid());

-- Agents can view assistance sessions
CREATE POLICY "agents_view_assistance_sessions"
ON public.assistance_sessions
FOR SELECT
TO authenticated
USING (public.is_agent_or_admin());

-- Chat Messages - Pattern 2 (Simple User Ownership)
CREATE POLICY "users_manage_own_chat_messages"
ON public.chat_messages
FOR ALL
TO authenticated
USING (customer_id = auth.uid())
WITH CHECK (customer_id = auth.uid());

-- Agents can view and respond to chat messages
CREATE POLICY "agents_manage_chat_messages"
ON public.chat_messages
FOR ALL
TO authenticated
USING (public.is_agent_or_admin())
WITH CHECK (public.is_agent_or_admin());

-- 11. Triggers for automatic profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')::public.user_role
  );  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 12. Mock Data
DO $$
DECLARE
    customer_uuid UUID := gen_random_uuid();
    agent_uuid UUID := gen_random_uuid();
    admin_uuid UUID := gen_random_uuid();
    slot1_uuid UUID := gen_random_uuid();
    slot2_uuid UUID := gen_random_uuid();
    appointment_uuid UUID := gen_random_uuid();
    complaint_category_uuid UUID := gen_random_uuid();
    complaint_uuid UUID := gen_random_uuid();
    assistance_category_uuid UUID := gen_random_uuid();
    assistance_session_uuid UUID := gen_random_uuid();
BEGIN
    -- Create auth users with required fields
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        (customer_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'customer@bank.com', crypt('password123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "John Customer", "role": "customer"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (agent_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'agent@bank.com', crypt('password123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Sarah Agent", "role": "agent"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@bank.com', crypt('password123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Admin User", "role": "admin"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

    -- Create appointment slots
    INSERT INTO public.appointment_slots (id, date, start_time, end_time, is_available) VALUES
        (slot1_uuid, CURRENT_DATE + INTERVAL '1 day', '10:00:00', '10:30:00', true),
        (slot2_uuid, CURRENT_DATE + INTERVAL '1 day', '11:00:00', '11:30:00', true);

    -- Create sample appointment
    INSERT INTO public.appointments (id, customer_id, appointment_slot_id, appointment_type, description) VALUES
        (appointment_uuid, customer_uuid, slot1_uuid, 'Account Opening', 'Open new savings account');

    -- Create complaint categories
    INSERT INTO public.complaint_categories (id, name, description) VALUES
        (complaint_category_uuid, 'Service Quality', 'Issues related to customer service quality'),
        (gen_random_uuid(), 'Technical Issues', 'Problems with online banking or mobile app'),
        (gen_random_uuid(), 'Account Issues', 'Problems with account management');

    -- Create sample complaint
    INSERT INTO public.complaints (id, customer_id, category_id, title, description) VALUES
        (complaint_uuid, customer_uuid, complaint_category_uuid, 'Long wait times', 'Had to wait 45 minutes at the branch counter');

    -- Create assistance categories
    INSERT INTO public.assistance_categories (id, name, description) VALUES
        (assistance_category_uuid, 'Account Balance', 'Help with checking account balances'),
        (gen_random_uuid(), 'Fund Transfers', 'Assistance with transferring money between accounts'),
        (gen_random_uuid(), 'Card Services', 'Support for debit and credit card issues'),
        (gen_random_uuid(), 'Loan Information', 'Information about loans and mortgages');

    -- Create sample assistance session
    INSERT INTO public.assistance_sessions (id, customer_id, category_id, session_title) VALUES
        (assistance_session_uuid, customer_uuid, assistance_category_uuid, 'Account Balance Inquiry');

    -- Create sample chat messages
    INSERT INTO public.chat_messages (customer_id, assistance_session_id, service_level, message_content, sender_type, sender_id) VALUES
        (customer_uuid, assistance_session_uuid, 'assistance', 'Hi, I need help checking my account balance', 'customer', customer_uuid),
        (customer_uuid, assistance_session_uuid, 'assistance', 'I would be happy to help you check your account balance. Can you please provide your account number?', 'agent', agent_uuid),
        (customer_uuid, assistance_session_uuid, 'assistance', 'My account number ends with 1234', 'customer', customer_uuid);

EXCEPTION
    WHEN foreign_key_violation THEN
        RAISE NOTICE 'Foreign key error: %', SQLERRM;
    WHEN unique_violation THEN
        RAISE NOTICE 'Unique constraint error: %', SQLERRM;
    WHEN OTHERS THEN
        RAISE NOTICE 'Unexpected error: %', SQLERRM;
END $$;