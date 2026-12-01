import { Brand } from "@/components/site";
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="auth-shell">
      <Brand />
      {children}
    </main>
  );
}
