"use client";

import { useState } from "react";
import { Input, Label, Modal, TextField } from "@heroui/react";
import { Save } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { updateEmployeeDetails } from "@/lib/action/operations";
import { getErrorMessage } from "@/lib/core/errors";
import type { ManagedUser } from "@/types";

export default function EmployeeEditDialog({
  user,
  onClose,
  onSaved,
}: {
  user: ManagedUser | null;
  onClose: () => void;
  onSaved: (user: ManagedUser) => void;
}) {
  const [form, setForm] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    department: user?.department ?? "",
    designation: user?.designation ?? "",
    employeeCode: user?.employeeCode ?? "",
    status: user?.status ?? "active",
  });
  const [saving, setSaving] = useState(false);

  const setField = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateEmployeeDetails({ id: user.id, ...form });
      onSaved({ ...user, ...form });
      toast.success("Employee profile updated.");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, "Update failed."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal.Backdrop isOpen={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[560px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>Edit employee</Modal.Heading>
            <p className="text-[11px] text-slate-500">{user?.email}</p>
          </Modal.Header>
          <Modal.Body>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField name="name" value={form.name} onChange={(value) => setField("name", value)}>
                <Label>Name</Label>
                <Input />
              </TextField>
              <TextField name="phone" value={form.phone} onChange={(value) => setField("phone", value)}>
                <Label>Phone</Label>
                <Input />
              </TextField>
              <TextField name="department" value={form.department} onChange={(value) => setField("department", value)}>
                <Label>Department</Label>
                <Input />
              </TextField>
              <TextField name="designation" value={form.designation} onChange={(value) => setField("designation", value)}>
                <Label>Designation</Label>
                <Input />
              </TextField>
              <TextField name="employeeCode" value={form.employeeCode} onChange={(value) => setField("employeeCode", value)}>
                <Label>Employee code</Label>
                <Input />
              </TextField>
              <FilterSelect
                label="Status"
                className="w-full"
                value={form.status}
                options={[
                  { value: "active", label: "Active" },
                  { value: "suspended", label: "Suspended" },
                ]}
                onChange={(value) => setField("status", value)}
              />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" isPending={saving} onClick={save}>
              <Save />
              Save changes
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
