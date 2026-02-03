/* eslint-disable @typescript-eslint/no-explicit-any */
// components/users/UserForm.tsx
import { useState } from "react";

export type UserRole = "admin" | "principal" | "teacher" | "student";

export interface UserFormData {
  fullName: string;
  email: string;
  phone?: string;
  password?: string;
  roles: UserRole[];
}

interface UserFormProps {
  initialData: UserFormData;
  onSubmit: (data: UserFormData) => void;
  submitText: string;
  showPassword?: boolean;
}

export function UserForm({
  initialData,
  onSubmit,
  submitText,
  showPassword = false,
}: UserFormProps) {
  const [form, setForm] = useState<UserFormData>(initialData);

  const update = (key: keyof UserFormData, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="space-y-4 mt-4"
    >
      {/* FULL NAME */}
      <Input
        label="FULL NAME"
        value={form.fullName}
        onChange={(v: string) => update("fullName", v)}
        required
      />

      {/* EMAIL */}
      <Input
        label="EMAIL"
        type="email"
        value={form.email}
        onChange={(v: string) => update("email", v)}
        required
      />

      {/* PHONE */}
      <Input
        label="PHONE"
        value={form.phone ?? ""}
        onChange={(v: string) => update("phone", v)}
      />

      {/* PASSWORD */}
      {showPassword && (
        <Input
          label="PASSWORD"
          type="password"
          value={form.password ?? ""}
          onChange={(v: string) => update("password", v)}
        />
      )}

      {/* ROLE */}
      <div>
        <label className="block text-xs font-mono text-soc-slate mb-1">
          ROLE
        </label>
        <select
          value={form.roles[0]}
          onChange={(e) =>
            update("roles", [e.target.value as UserRole])
          }
          className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white"
        >
          <option value="teacher">Teacher</option>
          <option value="principal">Principal</option>
          <option value="admin">Admin</option>
          <option value="student">Student</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full bg-soc-blue/10 border border-soc-blue/50 rounded py-2 text-soc-blue font-bold"
      >
        {submitText}
      </button>
    </form>
  );
}

/* --- Small Input component --- */
function Input({
  label,
  value,
  onChange,
  type = "text",
  required,
}: any) {
  return (
    <div>
      <label className="block text-xs font-mono text-soc-slate mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white"
      />
    </div>
  );
}
