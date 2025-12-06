import { newsApi } from "@/lib/newsApi";
import type { ApiConfig, LoginCredentials } from "@shared/newsApiTypes";
import { useEffect, useState } from "react";

export function useNewsAuth() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [config, setConfig] = useState<ApiConfig | null>(null);

  useEffect(() => {
    const currentConfig = newsApi.getConfig();
    setConfig(currentConfig);
    setIsConfigured(newsApi.isConfigured());
  }, []);

  // Atualiza isConfigured quando config mudar
  useEffect(() => {
    setIsConfigured(newsApi.isConfigured());
  }, [config]);

  const saveConfig = (newConfig: ApiConfig) => {
    newsApi.saveConfig(newConfig);
    setConfig(newConfig);
    setIsConfigured(true);
  };

  const login = async (credentials: LoginCredentials) => {
    const response = await newsApi.login(credentials);
    const currentConfig = newsApi.getConfig();
    setConfig(currentConfig);
    setIsConfigured(true);
    return response;
  };

  const logout = () => {
    newsApi.clearConfig();
    setConfig(null);
    setIsConfigured(false);
  };

  return {
    isConfigured,
    config,
    saveConfig,
    login,
    logout,
  };
}
