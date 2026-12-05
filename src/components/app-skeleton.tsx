export function AppSkeleton() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-black px-5 pt-[max(4.5rem,env(safe-area-inset-top))] text-white">
      <p className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">月記</p>
      <p className="mt-6 text-[32px] leading-[1.2] font-normal tracking-[-0.04em]">正在打開這個月</p>
    </div>
  );
}
