import type {
  ApiConfig,
  Category,
  CreatePostInput,
  LoginCredentials,
  LoginResponse,
  Media,
  Post,
  PresignedUrlResponse,
  Site,
  UpdatePostInput,
} from "@shared/newsApiTypes";

const API_CONFIG_KEY = "news_api_config";

export class NewsApiClient {
  private config: ApiConfig | null = null;

  constructor() {
    this.loadConfig();
  }

  private loadConfig(): void {
    const stored = localStorage.getItem(API_CONFIG_KEY);
    if (stored) {
      try {
        this.config = JSON.parse(stored);
      } catch {
        this.config = null;
      }
    }
  }

  saveConfig(config: ApiConfig): void {
    this.config = config;
    localStorage.setItem(API_CONFIG_KEY, JSON.stringify(config));
  }

  getConfig(): ApiConfig | null {
    return this.config;
  }

  clearConfig(): void {
    this.config = null;
    localStorage.removeItem(API_CONFIG_KEY);
  }

  isConfigured(): boolean {
    return this.config !== null && !!this.config.baseUrl && !!this.config.authToken;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    if (!this.config) {
      throw new Error("API não configurada. Configure a URL base e o token de autenticação.");
    }

    const url = `${this.config.baseUrl}${endpoint}`;
    const headers = new Headers(options.headers);
    
    headers.set("Authorization", `Bearer ${this.config.authToken}`);
    headers.set("Content-Type", "application/json");

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `Erro ${response.status}: ${response.statusText}`;
      
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.message) {
          errorMessage = Array.isArray(errorJson.message) 
            ? errorJson.message.join(", ") 
            : errorJson.message;
        }
      } catch {
        // Se não for JSON, usa o texto direto
        if (errorText) errorMessage = errorText;
      }
      
      throw new Error(errorMessage);
    }

    // Para DELETE que pode retornar vazio
    const text = await response.text();
    return text ? JSON.parse(text) : ({} as T);
  }

  // Auth
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    if (!this.config?.baseUrl) {
      throw new Error("URL base da API não configurada");
    }

    const response = await fetch(`${this.config.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Erro ao fazer login");
    }

    const data: LoginResponse = await response.json();
    
    // Salva o token automaticamente
    this.saveConfig({
      baseUrl: this.config.baseUrl,
      authToken: data.access_token,
    });

    return data;
  }

  // Posts
  async getPosts(): Promise<Post[]> {
    return this.request<Post[]>("/posts");
  }

  async getPost(id: string): Promise<Post> {
    return this.request<Post>(`/posts/${id}`);
  }

  async createPost(input: CreatePostInput): Promise<Post> {
    return this.request<Post>("/posts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async updatePost(id: string, input: UpdatePostInput): Promise<Post> {
    return this.request<Post>(`/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  }

  async deletePost(id: string): Promise<void> {
    await this.request<void>(`/posts/${id}`, {
      method: "DELETE",
    });
  }

  async publishPost(id: string): Promise<Post> {
    return this.request<Post>(`/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "PUBLISHED" }),
    });
  }

  async unpublishPost(id: string): Promise<Post> {
    return this.request<Post>(`/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "DRAFT" }),
    });
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>("/categories");
  }

  async getCategory(id: string): Promise<Category> {
    return this.request<Category>(`/categories/${id}`);
  }

  async createCategory(input: { name: string }): Promise<Category> {
    return this.request<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  // Sites
  async getSites(): Promise<Site[]> {
    return this.request<Site[]>("/sites");
  }

  async getSite(id: string): Promise<Site> {
    return this.request<Site>(`/sites/${id}`);
  }

  // Media
  async getMediaList(): Promise<Media[]> {
    return this.request<Media[]>("/media");
  }

  async getPresignedUrl(filename: string, mimeType: string): Promise<PresignedUrlResponse> {
    return this.request<PresignedUrlResponse>("/media/presigned-url", {
      method: "POST",
      body: JSON.stringify({ fileName: filename, contentType: mimeType }),
    });
  }

  async uploadFile(presignedUrl: string, file: File): Promise<void> {
    const response = await fetch(presignedUrl, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type,
      },
    });

    if (!response.ok) {
      throw new Error("Erro ao fazer upload do arquivo");
    }
  }

  async saveMedia(url: string, mimeType: string, sizeBytes: number, altText?: string): Promise<Media> {
    // Determina o tipo baseado no mime type
    const type = mimeType.startsWith('image/') ? 'IMAGE' : 'VIDEO';
    
    return this.request<Media>("/media", {
      method: "POST",
      body: JSON.stringify({
        url,
        type,
        mime_type: mimeType,
        size_bytes: sizeBytes,
        alt_text: altText,
      }),
    });
  }

  async deleteMedia(id: string): Promise<void> {
    await this.request<void>(`/media/${id}`, {
      method: "DELETE",
    });
  }

  async updateCategory(id: string, name: string): Promise<Category> {
    return this.request<Category>(`/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    });
  }

  async deleteCategory(id: string): Promise<void> {
    await this.request<void>(`/categories/${id}`, {
      method: "DELETE",
    });
  }
}

// Instância singleton
export const newsApi = new NewsApiClient();
