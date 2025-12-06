import { useNewsAuth } from "@/hooks/useNewsAuth";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const { isConfigured } = useNewsAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isConfigured) {
      setLocation("/dashboard");
    } else {
      setLocation("/login");
    }
  }, [isConfigured]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-slate-600">Carregando...</div>
    </div>
  );
}
