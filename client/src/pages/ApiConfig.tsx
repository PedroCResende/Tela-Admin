import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNewsAuth } from "@/hooks/useNewsAuth";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function ApiConfig() {
  const { saveConfig, config } = useNewsAuth();
  const [, setLocation] = useLocation();
  const [baseUrl, setBaseUrl] = useState(config?.baseUrl || "");
  const [authToken, setAuthToken] = useState(config?.authToken || "");

  const handleSave = () => {
    if (!baseUrl.trim()) {
      toast.error("URL base é obrigatória");
      return;
    }

    if (!authToken.trim()) {
      toast.error("Token de autenticação é obrigatório");
      return;
    }

    saveConfig({
      baseUrl: baseUrl.trim(),
      authToken: authToken.trim(),
    });

    toast.success("Configura\u00e7\u00e3o salva com sucesso!");
    
    // Aguarda o estado ser atualizado antes de redirecionar
    setTimeout(() => {
      setLocation("/dashboard");
    }, 100);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Configuração da API</CardTitle>
          <CardDescription>
            Configure a URL base e o token de autenticação para conectar com a API de notícias
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="baseUrl">URL Base da API</Label>
            <Input
              id="baseUrl"
              type="url"
              placeholder="https://api.exemplo.com"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Exemplo: https://api.exemplo.com (sem barra no final)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="authToken">Token de Autenticação (JWT)</Label>
            <Input
              id="authToken"
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Obtenha o token fazendo login no endpoint /auth/login da API
            </p>
          </div>

          <div className="pt-4 space-y-2">
            <Button onClick={handleSave} className="w-full">
              Salvar Configuração
            </Button>
            {config && (
              <Button
                variant="outline"
                onClick={() => setLocation("/")}
                className="w-full"
              >
                Cancelar
              </Button>
            )}
          </div>

          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              <strong>Dica:</strong> Para obter o token, faça uma requisição POST para{" "}
              <code className="bg-slate-100 px-1 py-0.5 rounded">
                {baseUrl || "{baseUrl}"}/auth/login
              </code>{" "}
              com suas credenciais (email e password) e copie o access_token retornado.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
