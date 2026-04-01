import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Lock,
  Package,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { Part, PartDTO } from "../backend";
import { useActor } from "../hooks/useActor";

interface AdminPageProps {
  isAdminLoggedIn: boolean;
  onLoginSuccess: () => void;
  parts: Part[];
  onPartsChange: () => void;
}

interface PartFormData {
  partNumber: string;
  partName: string;
  category: string;
  description: string;
  specifications: string;
  imageFile: File | null;
  existingImage: ExternalBlob | null;
}

const emptyForm = (): PartFormData => ({
  partNumber: "",
  partName: "",
  category: "",
  description: "",
  specifications: "",
  imageFile: null,
  existingImage: null,
});

export default function AdminPage({
  isAdminLoggedIn,
  onLoginSuccess,
  parts,
  onPartsChange,
}: AdminPageProps) {
  if (!isAdminLoggedIn) {
    return <LoginForm onLoginSuccess={onLoginSuccess} />;
  }
  return <Dashboard parts={parts} onPartsChange={onPartsChange} />;
}

function LoginForm({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const { actor } = useActor();
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [isLogging, setIsLogging] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) return;
    setIsLogging(true);
    setError("");
    try {
      const ok = await actor.verifyAdmin(adminId, password);
      if (ok) {
        onLoginSuccess();
        toast.success("Welcome, Admin!");
      } else {
        setError("Invalid ID or password");
      }
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setIsLogging(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6">
      <div
        className="w-full bg-[#1A1A1A] rounded-2xl p-6 shadow-xl"
        data-ocid="admin.panel"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-[#FFD700] rounded-full flex items-center justify-center mb-3">
            <Lock size={28} className="text-[#1A1A1A]" />
          </div>
          <h2 className="text-[#F2F2F2] font-bold text-xl">Admin Login</h2>
          <p className="text-[#B8BDC6] text-sm mt-1">Restricted area</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="login-admin-id"
              className="text-[#B8BDC6] text-xs uppercase tracking-wider block mb-1.5"
            >
              Admin ID
            </label>
            <input
              id="login-admin-id"
              type="text"
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              placeholder="Enter admin ID"
              required
              className="w-full bg-[#2D2D2D] text-[#F2F2F2] placeholder-[#B8BDC6] px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#FFD700] text-base"
              data-ocid="admin.input"
            />
          </div>
          <div>
            <label
              htmlFor="login-password"
              className="text-[#B8BDC6] text-xs uppercase tracking-wider block mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              className="w-full bg-[#2D2D2D] text-[#F2F2F2] placeholder-[#B8BDC6] px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#FFD700] text-base"
              data-ocid="admin.textarea"
            />
          </div>

          {error && (
            <p
              className="text-red-400 text-sm text-center"
              data-ocid="admin.error_state"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLogging}
            className="w-full bg-[#FFD700] text-[#1A1A1A] font-bold text-base py-4 rounded-full mt-2 disabled:opacity-60 flex items-center justify-center gap-2"
            data-ocid="admin.submit_button"
          >
            {isLogging ? <Loader2 size={18} className="animate-spin" /> : null}
            {isLogging ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Dashboard({
  parts,
  onPartsChange,
}: { parts: Part[]; onPartsChange: () => void }) {
  const { actor, isFetching: actorFetching } = useActor();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingPart, setEditingPart] = useState<Part | null>(null);
  const [form, setForm] = useState<PartFormData>(emptyForm());
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  function startEdit(part: Part) {
    setEditingPart(part);
    setForm({
      partNumber: part.partNumber,
      partName: part.partName,
      category: part.category,
      description: part.description,
      specifications: part.specifications,
      imageFile: null,
      existingImage: part.image ?? null,
    });
    setShowAddForm(false);
  }

  function cancelForm() {
    setEditingPart(null);
    setShowAddForm(false);
    setForm(emptyForm());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) {
      toast.error("Network not ready. Please wait a moment and try again.");
      return;
    }
    setIsSaving(true);
    try {
      let imageBlob: ExternalBlob | undefined;
      if (form.imageFile) {
        const buffer = await form.imageFile.arrayBuffer();
        imageBlob = ExternalBlob.fromBytes(new Uint8Array(buffer));
      }

      const finalImage = imageBlob ?? form.existingImage ?? undefined;

      const dto: PartDTO = {
        partNumber: form.partNumber,
        partName: form.partName,
        category: form.category,
        description: form.description,
        specifications: form.specifications,
        ...(finalImage ? { image: finalImage } : {}),
      };

      if (editingPart) {
        await actor.editPart(editingPart.id, dto);
        toast.success("Part updated!");
      } else {
        await actor.addPart(dto);
        toast.success("Part added!");
      }

      cancelForm();
      onPartsChange();
    } catch (err) {
      console.error("Save part error:", err);
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Failed to save part: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: bigint) {
    if (!actor) {
      toast.error("Network not ready. Please try again.");
      return;
    }
    setDeletingId(id);
    try {
      await actor.deletePart(id);
      toast.success("Part deleted");
      onPartsChange();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(msg ? `Delete failed: ${msg}` : "Failed to delete");
    } finally {
      setDeletingId(null);
    }
  }

  const categories = [
    "Engine",
    "Transmission",
    "Brakes",
    "Suspension",
    "Electrical",
    "Body",
    "Other",
  ];

  return (
    <div className="px-4 pt-4 pb-4">
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-[#1A1A1A] rounded-xl p-4" data-ocid="admin.card">
          <p className="text-[#FFD700] text-2xl font-bold">{parts.length}</p>
          <p className="text-[#B8BDC6] text-xs uppercase tracking-wider mt-1">
            Total Parts
          </p>
        </div>
        <div className="bg-[#1A1A1A] rounded-xl p-4">
          <p className="text-[#FFD700] text-2xl font-bold">
            {new Set(parts.map((p) => p.category).filter(Boolean)).size}
          </p>
          <p className="text-[#B8BDC6] text-xs uppercase tracking-wider mt-1">
            Categories
          </p>
        </div>
      </div>

      {!editingPart && (
        <button
          type="button"
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingPart(null);
            setForm(emptyForm());
          }}
          className="w-full bg-[#FFD700] text-[#1A1A1A] font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 mb-4"
          data-ocid="admin.primary_button"
        >
          <Plus size={20} />
          Add New Part
          {showAddForm ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      )}

      {(showAddForm || editingPart) && (
        <div
          className="bg-[#1A1A1A] rounded-2xl p-4 mb-4"
          data-ocid="admin.panel"
        >
          <h3 className="text-[#FFD700] font-bold text-base mb-4">
            {editingPart ? "Edit Part" : "Add New Part"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field
                id="field-part-number"
                label="Part Number *"
                value={form.partNumber}
                onChange={(v) => setForm({ ...form, partNumber: v })}
                placeholder="e.g. TM-4521"
                required
              />
              <Field
                id="field-part-name"
                label="Part Name *"
                value={form.partName}
                onChange={(v) => setForm({ ...form, partName: v })}
                placeholder="e.g. Brake Pad"
                required
              />
            </div>

            <div>
              <label
                htmlFor="field-category"
                className="text-[#B8BDC6] text-xs uppercase tracking-wider block mb-1.5"
              >
                Category
              </label>
              <select
                id="field-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-[#2D2D2D] text-[#F2F2F2] px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#FFD700] text-base"
                data-ocid="admin.select"
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="field-description"
                className="text-[#B8BDC6] text-xs uppercase tracking-wider block mb-1.5"
              >
                Description
              </label>
              <textarea
                id="field-description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Part description..."
                rows={2}
                className="w-full bg-[#2D2D2D] text-[#F2F2F2] placeholder-[#B8BDC6] px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#FFD700] resize-none text-base"
                data-ocid="admin.textarea"
              />
            </div>

            <div>
              <label
                htmlFor="field-specs"
                className="text-[#B8BDC6] text-xs uppercase tracking-wider block mb-1.5"
              >
                Specifications
              </label>
              <textarea
                id="field-specs"
                value={form.specifications}
                onChange={(e) =>
                  setForm({ ...form, specifications: e.target.value })
                }
                placeholder="Technical specs..."
                rows={2}
                className="w-full bg-[#2D2D2D] text-[#F2F2F2] placeholder-[#B8BDC6] px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#FFD700] resize-none text-base"
                data-ocid="admin.textarea"
              />
            </div>

            <div>
              <label
                htmlFor="field-image"
                className="text-[#B8BDC6] text-xs uppercase tracking-wider block mb-1.5"
              >
                Part Image
              </label>
              <label
                htmlFor="field-image"
                className="flex items-center gap-3 bg-[#2D2D2D] rounded-lg px-4 py-3 cursor-pointer hover:bg-[#333] transition-colors"
                data-ocid="admin.upload_button"
              >
                <Package size={18} className="text-[#FFD700]" />
                <span className="text-[#B8BDC6] text-sm">
                  {form.imageFile
                    ? form.imageFile.name
                    : editingPart && form.existingImage
                      ? "Current image kept"
                      : "Choose image file"}
                </span>
                <input
                  id="field-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      imageFile: e.target.files?.[0] ?? null,
                    })
                  }
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={cancelForm}
                className="flex-1 bg-[#2D2D2D] text-[#B8BDC6] font-semibold py-3 rounded-xl"
                data-ocid="admin.cancel_button"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving || actorFetching || !actor}
                className="flex-1 bg-[#FFD700] text-[#1A1A1A] font-bold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
                data-ocid="admin.save_button"
              >
                {isSaving || actorFetching ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : null}
                {actorFetching || !actor
                  ? "Connecting..."
                  : isSaving
                    ? "Saving..."
                    : editingPart
                      ? "Update"
                      : "Add Part"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Parts list */}
      <div>
        <p className="text-[#B8BDC6] text-xs uppercase tracking-widest font-semibold mb-3">
          All Parts ({parts.length})
        </p>
        {parts.length === 0 ? (
          <div
            className="flex flex-col items-center py-10 text-center bg-[#1A1A1A] rounded-2xl"
            data-ocid="admin.empty_state"
          >
            <Package size={40} className="text-[#B8BDC6] mb-3" />
            <p className="text-[#F2F2F2] font-semibold">No parts yet</p>
            <p className="text-[#B8BDC6] text-sm">Add your first part above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {parts.map((part, i) => {
              const imageUrl = part.image ? part.image.getDirectURL() : null;
              return (
                <div
                  key={String(part.id)}
                  className="bg-[#1A1A1A] rounded-xl p-3 flex gap-3 items-center"
                  data-ocid={`admin.item.${i + 1}`}
                >
                  <div className="w-14 h-14 bg-white rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={part.partName}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Package size={24} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#FFD700] font-bold text-sm truncate">
                      {part.partName}
                    </p>
                    <p className="text-[#B8BDC6] text-xs font-mono">
                      {part.partNumber}
                    </p>
                    {part.category && (
                      <span className="text-[10px] bg-[#2D2D2D] text-[#B8BDC6] px-2 py-0.5 rounded-full mt-1 inline-block uppercase tracking-wide">
                        {part.category}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(part)}
                      className="w-9 h-9 bg-[#2D2D2D] rounded-lg flex items-center justify-center"
                      data-ocid={`admin.edit_button.${i + 1}`}
                    >
                      <Pencil size={14} className="text-[#FFD700]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(part.id)}
                      disabled={deletingId === part.id}
                      className="w-9 h-9 bg-[#2D2D2D] rounded-lg flex items-center justify-center disabled:opacity-50"
                      data-ocid={`admin.delete_button.${i + 1}`}
                    >
                      {deletingId === part.id ? (
                        <Loader2
                          size={14}
                          className="text-red-400 animate-spin"
                        />
                      ) : (
                        <Trash2 size={14} className="text-red-400" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center text-[#B8BDC6] text-xs">
        &copy; {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#FFD700] hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-[#B8BDC6] text-xs uppercase tracking-wider block mb-1.5"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full bg-[#2D2D2D] text-[#F2F2F2] placeholder-[#B8BDC6] px-3 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#FFD700] text-sm"
        data-ocid="admin.input"
      />
    </div>
  );
}
