"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">حدث خطأ غير متوقع</h1>
      <p className="text-zinc-500">نعتذر عن ذلك، حاول مرة أخرى.</p>
      <button onClick={reset} className="btn-primary">إعادة المحاولة</button>
    </div>
  );
}
