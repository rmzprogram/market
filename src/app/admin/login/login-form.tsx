"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginAction } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label" htmlFor="email">البريد الإلكتروني</label>
        <input id="email" name="email" type="email" className="input" dir="ltr" autoComplete="username" required />
      </div>
      <div>
        <label className="label" htmlFor="password">كلمة المرور</label>
        <input id="password" name="password" type="password" className="input" dir="ltr" autoComplete="current-password" required />
      </div>
      {state?.error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
      <button className="btn-primary w-full py-3" disabled={pending}>
        {pending && <Loader2 className="size-4 animate-spin" />} تسجيل الدخول
      </button>
    </form>
  );
}
