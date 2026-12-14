"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Label, TextField } from "@heroui/react";
import { BadgeCheck, IdCard, Mail, Save, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { updateMyProfile } from "@/lib/action/users";
import { getErrorMessage } from "@/lib/core/errors";

interface ProfileUser {
  name: string;
  email: string;
  role: string;
  status: string;
  phone: string;
  department: string;
  designation: string;
  employeeCode: string;
}

export default function ProfileInformationView({ user }: { user: ProfileUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [department, setDepartment] = useState(user.department);
  const [designation, setDesignation] = useState(user.designation);
  const [saving, setSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await updateMyProfile({ name, phone, department, designation });
      toast.success("Information updated.");
      router.refresh();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Profile could not be updated."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          My information
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Update your basic details. Email, status and employee code are managed
          by the administrator.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="soft-panel rounded-2xl p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <Mail className="h-3.5 w-3.5" /> Email
          </div>
          <p className="mt-2 truncate text-sm font-semibold text-slate-800">
            {user.email}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">Read only</p>
        </div>
        <div className="soft-panel rounded-2xl p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Status
          </div>
          <p className="mt-2 text-sm font-semibold capitalize text-slate-800">
            {user.status} · {user.role}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">Read only</p>
        </div>
        <div className="soft-panel rounded-2xl p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <IdCard className="h-3.5 w-3.5" /> Employee code
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-800">
            {user.employeeCode || "Not assigned"}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-400">Read only</p>
        </div>
      </div>

      <form
        onSubmit={save}
        className="soft-panel space-y-4 rounded-2xl p-5"
      >
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900">Basic information</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            isRequired
            value={name}
            onChange={setName}
            className="sm:col-span-2"
          >
            <Label>Name</Label>
            <Input placeholder="Your name" />
          </TextField>
          <TextField value={phone} onChange={setPhone}>
            <Label>Phone</Label>
            <Input placeholder="+880..." />
          </TextField>
          <TextField value={department} onChange={setDepartment}>
            <Label>Department</Label>
            <Input placeholder="Operations" />
          </TextField>
          <TextField
            value={designation}
            onChange={setDesignation}
            className="sm:col-span-2"
          >
            <Label>Designation</Label>
            <Input placeholder="Store manager" />
          </TextField>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" isPending={saving}>
            <Save className="h-3.5 w-3.5" />
            Save information
          </Button>
        </div>
      </form>
    </div>
  );
}
