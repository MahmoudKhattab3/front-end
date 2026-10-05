import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { Icon } from "@/shared/ui/Icon";
import type { LoginData, RegistrationData } from "../types/user";

type AuthPageProps = {
  onLogin: (data: LoginData) => Promise<void>;
  onRegister: (data: RegistrationData) => Promise<void>;
};

type Mode = "login" | "register";
type LoginMethod = "email" | "phone";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  password: "",
};

const PHONE_PATTERN = /^\+[1-9][0-9\s-]{6,14}$/;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function AuthPage({ onLogin, onRegister }: AuthPageProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("email");
  const [form, setForm] = useState(emptyForm);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setForm(emptyForm);
    setPhotoFile(null);
    setPhotoPreview("");
    setError("");
  }

  function changeLoginMethod(method: LoginMethod) {
    setLoginMethod(method);
    updateField("email", "");
  }

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setError("Profile photo must be a JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Profile photo must be smaller than 2 MB.");
      return;
    }

    setPhotoFile(file);
    setError("");
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  }

  function validateForm() {
    if (mode === "register") {
      if (form.name.trim().length < 2) {
        return "Full name must be at least 2 characters.";
      }
      if (!PHONE_PATTERN.test(form.phone.trim())) {
        return "Enter a valid international phone number, starting with +.";
      }
      if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
        return "Password must contain at least 8 characters, including a letter and a number.";
      }
    }

    if (form.password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    return "";
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      if (mode === "register") {
        await onRegister({
          name: form.name,
          phone: form.phone,
          email: form.email,
          password: form.password,
          photo: photoFile ?? undefined,
        });
      } else {
        await onLogin({ identifier: form.email, password: form.password });
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Something went wrong.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen min-w-[900px] grid-cols-[minmax(420px,0.9fr)_minmax(520px,1.1fr)] bg-white">
      <section className="relative flex min-h-screen flex-col overflow-hidden bg-[#123f38] px-12 py-10 text-white lg:px-16">
        <div className="auth-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-white text-[#176b5b]">
            <Icon name="chat" size={22} />
          </span>
          <span className="text-[20px] font-extrabold tracking-[-0.04em]">Connecta</span>
        </div>

        <div className="relative my-auto max-w-[540px] py-12">
          <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#76c6b4]">Your conversations, connected</p>
          <h1 className="text-[45px] font-extrabold leading-[1.08] tracking-[-0.05em] lg:text-[58px]">
            Work better when everyone is in the conversation.
          </h1>
          <p className="mt-6 max-w-[480px] text-[14px] leading-7 text-[#b5ccc7]">
            A secure, focused workspace for the messages, people, and decisions that move your team forward.
          </p>
          <div className="mt-10 grid max-w-[470px] grid-cols-3 gap-3">
            {[
              ["10k+", "teams connected"],
              ["99.9%", "uptime"],
              ["24/7", "secure access"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-[16px] border border-white/10 bg-white/5 p-4">
                <p className="text-[19px] font-extrabold">{value}</p>
                <p className="mt-1 text-[9px] text-[#9bb9b2]">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-[9px] text-[#7ca49b]">Private by design · Built for professional teams</p>
      </section>

      <section className="flex min-h-screen items-center justify-center overflow-y-auto bg-[#f8faf9] px-10 py-12">
        <div className="w-full max-w-[430px]">
          <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#1b8a74]">
            {mode === "login" ? "Welcome back" : "Join Connecta"}
          </p>
          <h2 className="mt-3 text-[32px] font-extrabold tracking-[-0.045em] text-[#143d36]">
            {mode === "login" ? "Sign in to your account" : "Create your account"}
          </h2>
          <p className="mt-2 text-[12px] leading-5 text-[#7b8985]">
            {mode === "login"
              ? "Enter your account details to continue to your workspace."
              : "Set up your profile and start connecting with your team."}
          </p>

          <div className="mt-7 grid grid-cols-2 rounded-[14px] bg-[#e9efed] p-1">
            <button onClick={() => changeMode("login")} className={`h-10 rounded-[11px] text-[11px] font-bold transition ${mode === "login" ? "bg-white text-[#176b5b] shadow-sm" : "text-[#788682]"}`}>
              Log in
            </button>
            <button onClick={() => changeMode("register")} className={`h-10 rounded-[11px] text-[11px] font-bold transition ${mode === "register" ? "bg-white text-[#176b5b] shadow-sm" : "text-[#788682]"}`}>
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {mode === "login" && (
              <fieldset>
                <legend className="mb-2 text-[10px] font-bold text-[#536660]">Choose how to log in</legend>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => changeLoginMethod("email")}
                    className={`flex h-11 items-center justify-center gap-2 rounded-[12px] border text-[10px] font-bold transition ${
                      loginMethod === "email"
                        ? "border-[#72aa9d] bg-[#e7f2ef] text-[#176b5b]"
                        : "border-[#dfe7e5] bg-white text-[#7b8985] hover:border-[#b9cdc8]"
                    }`}
                  >
                    <Icon name="mail" size={16} />
                    Email address
                  </button>
                  <button
                    type="button"
                    onClick={() => changeLoginMethod("phone")}
                    className={`flex h-11 items-center justify-center gap-2 rounded-[12px] border text-[10px] font-bold transition ${
                      loginMethod === "phone"
                        ? "border-[#72aa9d] bg-[#e7f2ef] text-[#176b5b]"
                        : "border-[#dfe7e5] bg-white text-[#7b8985] hover:border-[#b9cdc8]"
                    }`}
                  >
                    <Icon name="phone" size={16} />
                    Phone number
                  </button>
                </div>
              </fieldset>
            )}
            {mode === "register" && (
              <>
                <div className="flex items-center gap-4 rounded-[15px] border border-[#dfe7e5] bg-white p-3">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-[#e6f1ee] text-[#176b5b]">
                    {photoPreview ? <img src={photoPreview} alt="Profile preview" className="h-full w-full object-cover" /> : <Icon name="upload" size={19} />}
                  </button>
                  <div>
                    <p className="text-[11px] font-bold text-[#36534d]">Profile photo <span className="font-medium text-[#98a39f]">(optional)</span></p>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-1 text-[10px] font-semibold text-[#1b8a74]">Choose an image · Max 2 MB</button>
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} className="hidden" />
                  </div>
                </div>
                <AuthField icon="users" label="Full name" type="text" placeholder="Your full name" value={form.name} onChange={(value) => updateField("name", value)} autoComplete="name" />
                <AuthField icon="phone" label="Phone number" type="tel" placeholder="+1 555 000 0000" value={form.phone} onChange={(value) => updateField("phone", value)} autoComplete="tel" />
              </>
            )}
            <AuthField
              icon={mode === "login" && loginMethod === "phone" ? "phone" : "mail"}
              label={mode === "login" && loginMethod === "phone" ? "Phone number" : "Email address"}
              type={mode === "login" && loginMethod === "phone" ? "tel" : "email"}
              placeholder={mode === "login" && loginMethod === "phone" ? "+1 555 000 0000" : "you@company.com"}
              value={form.email}
              onChange={(value) => updateField("email", value)}
              autoComplete={mode === "login" && loginMethod === "phone" ? "tel" : "email"}
            />
            <AuthField icon="lock" label="Password" type="password" placeholder="Minimum 8 characters" value={form.password} onChange={(value) => updateField("password", value)} autoComplete={mode === "login" ? "current-password" : "new-password"} />

            {error && <p role="alert" className="rounded-xl border border-[#f0c9c4] bg-[#fff2f0] px-4 py-3 text-[10px] font-semibold text-[#a34d43]">{error}</p>}

            <button disabled={isSubmitting} className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#176b5b] text-[12px] font-bold text-white shadow-[0_10px_24px_rgba(23,107,91,0.18)] transition hover:bg-[#12584c] disabled:cursor-wait disabled:opacity-60">
              {isSubmitting ? "Please wait..." : mode === "login" ? "Log in to Connecta" : "Create account"}
              {!isSubmitting && <Icon name="back" size={15} className="rotate-180" />}
            </button>
          </form>

          <p className="mt-6 text-center text-[9px] leading-4 text-[#929d99]">
            Use a password with at least 8 characters, including a letter and a number.
          </p>
        </div>
      </section>
    </main>
  );
}

type AuthFieldProps = {
  icon: "users" | "phone" | "mail" | "lock";
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
};

function AuthField({ icon, label, type, placeholder, value, onChange, autoComplete }: AuthFieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-bold text-[#536660]">{label}</span>
      <span className="flex h-12 items-center gap-3 rounded-[13px] border border-[#dfe7e5] bg-white px-4 text-[#8a9894] focus-within:border-[#78ad9f] focus-within:ring-2 focus-within:ring-[#dfeeea]">
        <Icon name={icon} size={17} />
        <input
          required
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="min-w-0 flex-1 bg-transparent text-[12px] text-[#294740] outline-none placeholder:text-[#a2aca9]"
        />
      </span>
    </label>
  );
}
