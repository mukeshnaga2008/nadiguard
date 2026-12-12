/**
 * NADIGUARD AI — Clinical Authentication & User Accounts Store
 * Real-time persistent credential verification, signup registration,
 * password reset (OTP flow), and nurse profile management.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ClinicalRole } from './uiStore';

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string; // Plain/hashed simulation for client-side storage
  name: string;
  nurseName: string;
  role: ClinicalRole;
  facility: string;
  createdAt: string;
  resetOtp?: string;
  resetOtpExpires?: number;
}

interface AuthStoreState {
  accounts: UserAccount[];
  activeUser: UserAccount | null;
  
  // Real authentication actions
  signIn: (email: string, password: string) => { success: boolean; error?: string; user?: UserAccount };
  signUp: (params: {
    name: string;
    email: string;
    password: string;
    role?: ClinicalRole;
    facility?: string;
  }) => { success: boolean; error?: string; user?: UserAccount };
  
  signInWithGoogleAccount: (googleData: {
    name: string;
    email: string;
    role?: ClinicalRole;
    facility?: string;
  }) => UserAccount;

  requestPasswordReset: (email: string) => { success: boolean; otp?: string; error?: string };
  verifyAndResetPassword: (email: string, otp: string, newPassword: string) => { success: boolean; error?: string };
  
  updateUserProfile: (updates: {
    name?: string;
    nurseName?: string;
    facility?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => { success: boolean; error?: string };

  signOut: () => void;
  getUserByEmail: (email: string) => UserAccount | undefined;
}

// Default seeded accounts for the prototype demonstration
const INITIAL_ACCOUNTS: UserAccount[] = [
  {
    id: 'user-001',
    email: 'you@hospital.org',
    passwordHash: 'demo1234',
    name: 'Sister S. Rao, RM',
    nurseName: 'Sister S. Rao, RM',
    role: 'CLINICAL_OBSERVER',
    facility: 'St. Mary’s Maternity Hospital · Ward 3',
    createdAt: '2026-04-01T08:00:00.000Z'
  },
  {
    id: 'user-002',
    email: 'priya.sharma.maternity@gmail.com',
    passwordHash: 'priya2026',
    name: 'Sister Priya Sharma, RM',
    nurseName: 'Sister Priya Sharma, RM',
    role: 'CLINICAL_OBSERVER',
    facility: 'District Hospital LDR Unit',
    createdAt: '2026-04-10T08:00:00.000Z'
  },
  {
    id: 'user-003',
    email: 'anita.mehta.obs@hospital.org',
    passwordHash: 'doctor2026',
    name: 'Dr. Anita Mehta, MD (Obs)',
    nurseName: 'Sister S. Rao, RM',
    role: 'CLINICAL_REVIEWER',
    facility: 'Apex Maternity Referral Centre',
    createdAt: '2026-04-12T08:00:00.000Z'
  },
  {
    id: 'user-004',
    email: 'k.patel.referrals@gmail.com',
    passwordHash: 'referral123',
    name: 'Sister K. Patel, BSc(N)',
    nurseName: 'Sister K. Patel, BSc(N)',
    role: 'REFERRAL_COORDINATOR',
    facility: 'District Hospital LDR Unit',
    createdAt: '2026-04-15T08:00:00.000Z'
  }
];

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set, get) => ({
      accounts: INITIAL_ACCOUNTS,
      activeUser: INITIAL_ACCOUNTS[0],

      signIn: (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        const account = get().accounts.find(
          (a) => a.email.toLowerCase() === cleanEmail
        );

        if (!account) {
          return {
            success: false,
            error: 'No account registered with this email. Please check your spelling or click "Sign Up" to create an account.'
          };
        }

        if (account.passwordHash !== password) {
          return {
            success: false,
            error: 'Incorrect password. Please verify and try again, or use "Forgot password?".'
          };
        }

        set({ activeUser: account });
        return { success: true, user: account };
      },

      signUp: ({ name, email, password, role = 'CLINICAL_OBSERVER', facility = 'St. Mary’s Maternity Hospital · Ward 3' }) => {
        const cleanEmail = email.trim().toLowerCase();
        const cleanName = name.trim();

        if (!cleanName) {
          return { success: false, error: 'Full name is required.' };
        }

        if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
          return { success: false, error: 'Please enter a valid hospital or clinical email address.' };
        }

        if (!password || password.length < 6) {
          return { success: false, error: 'Password must be at least 6 characters long.' };
        }

        const existing = get().accounts.find(
          (a) => a.email.toLowerCase() === cleanEmail
        );

        if (existing) {
          return {
            success: false,
            error: 'An account with this email address already exists. Please Sign In instead.'
          };
        }

        const newAccount: UserAccount = {
          id: `user-${Date.now()}`,
          email: cleanEmail,
          passwordHash: password,
          name: cleanName,
          nurseName: cleanName.includes('Sister') || cleanName.includes('Dr.') ? cleanName : `Nurse ${cleanName}`,
          role,
          facility,
          createdAt: new Date().toISOString()
        };

        set((state) => ({
          accounts: [...state.accounts, newAccount],
          activeUser: newAccount
        }));

        return { success: true, user: newAccount };
      },

      signInWithGoogleAccount: (googleData) => {
        const cleanEmail = googleData.email.trim().toLowerCase();
        const cleanName = googleData.name.trim();

        let account = get().accounts.find(
          (a) => a.email.toLowerCase() === cleanEmail
        );

        if (!account) {
          account = {
            id: `google-user-${Date.now()}`,
            email: cleanEmail,
            passwordHash: 'google-oauth-authenticated',
            name: cleanName,
            nurseName: cleanName.includes('Sister') || cleanName.includes('Dr.') ? cleanName : `Sister ${cleanName}, RM`,
            role: googleData.role || 'CLINICAL_OBSERVER',
            facility: googleData.facility || 'St. Mary’s Maternity Hospital · Ward 3',
            createdAt: new Date().toISOString()
          };

          set((state) => ({
            accounts: [...state.accounts, account!],
            activeUser: account
          }));
        } else {
          set({ activeUser: account });
        }

        return account;
      },

      requestPasswordReset: (email) => {
        const cleanEmail = email.trim().toLowerCase();
        const account = get().accounts.find(
          (a) => a.email.toLowerCase() === cleanEmail
        );

        if (!account) {
          return {
            success: false,
            error: 'Email address not found. Please register or verify the entered address.'
          };
        }

        // Generate 6-digit recovery OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = Date.now() + 15 * 60 * 1000; // 15 minutes

        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.email.toLowerCase() === cleanEmail
              ? { ...a, resetOtp: otp, resetOtpExpires: expires }
              : a
          )
        }));

        return { success: true, otp };
      },

      verifyAndResetPassword: (email, otp, newPassword) => {
        const cleanEmail = email.trim().toLowerCase();
        const cleanOtp = otp.trim();

        if (!newPassword || newPassword.length < 6) {
          return { success: false, error: 'New password must be at least 6 characters.' };
        }

        const account = get().accounts.find(
          (a) => a.email.toLowerCase() === cleanEmail
        );

        if (!account) {
          return { success: false, error: 'Account not found.' };
        }

        if (!account.resetOtp || account.resetOtp !== cleanOtp) {
          return { success: false, error: 'Invalid verification code. Please check the code provided.' };
        }

        if (account.resetOtpExpires && account.resetOtpExpires < Date.now()) {
          return { success: false, error: 'Verification code has expired. Please request a new one.' };
        }

        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.email.toLowerCase() === cleanEmail
              ? {
                  ...a,
                  passwordHash: newPassword,
                  resetOtp: undefined,
                  resetOtpExpires: undefined
                }
              : a
          )
        }));

        return { success: true };
      },

      updateUserProfile: (updates) => {
        const active = get().activeUser;
        if (!active) return { success: false, error: 'No active session.' };

        // If changing password, verify current password
        if (updates.newPassword) {
          if (!updates.currentPassword) {
            return { success: false, error: 'Current password is required to set a new password.' };
          }
          if (active.passwordHash !== updates.currentPassword) {
            return { success: false, error: 'Current password does not match.' };
          }
          if (updates.newPassword.length < 6) {
            return { success: false, error: 'New password must be at least 6 characters.' };
          }
        }

        const updatedAccount: UserAccount = {
          ...active,
          name: updates.name ? updates.name.trim() : active.name,
          nurseName: updates.nurseName ? updates.nurseName.trim() : active.nurseName,
          facility: updates.facility ? updates.facility.trim() : active.facility,
          passwordHash: updates.newPassword || active.passwordHash
        };

        set((state) => ({
          activeUser: updatedAccount,
          accounts: state.accounts.map((a) => (a.id === active.id ? updatedAccount : a))
        }));

        return { success: true };
      },

      signOut: () => {
        set({ activeUser: null });
      },

      getUserByEmail: (email) => {
        return get().accounts.find(
          (a) => a.email.toLowerCase() === email.trim().toLowerCase()
        );
      }
    }),
    {
      name: 'nadiguard_auth_accounts'
    }
  )
);
