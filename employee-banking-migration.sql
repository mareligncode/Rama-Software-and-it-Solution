-- Migration: Add payment method, bank account, and account holder fields to employees
-- Run this in Supabase SQL Editor if using remote database

ALTER TABLE public.employees
ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'bank_transfer',
ADD COLUMN IF NOT EXISTS bank_name text,
ADD COLUMN IF NOT EXISTS account_number text,
ADD COLUMN IF NOT EXISTS account_holder_name text,
ADD COLUMN IF NOT EXISTS bank_branch text;

-- Add comments for schema documentation
COMMENT ON COLUMN public.employees.payment_method IS 'Default salary payment method: bank_transfer, telebirr, cbe_birr, cash, cheque, other';
COMMENT ON COLUMN public.employees.bank_name IS 'Bank or digital payment service name (e.g., Commercial Bank of Ethiopia, Awash Bank, Telebirr)';
COMMENT ON COLUMN public.employees.account_number IS 'Bank account number or mobile money account identifier';
COMMENT ON COLUMN public.employees.account_holder_name IS 'Registered name on the bank account or mobile wallet';
COMMENT ON COLUMN public.employees.bank_branch IS 'Bank branch location or branch code';
