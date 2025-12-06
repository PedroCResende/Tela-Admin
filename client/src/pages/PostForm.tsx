import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { newsApi } from "@/lib/newsApi";
import { RichTextEditor } from "@/components/RichTextEditor";
import { CreateCategoryDialog } from "@/components/CreateCategoryDialog";
import { EditCategoryDialog } from "@/components/EditCategoryDialog";
import type { Category, CreatePostInput, Post, Site } from "@shared/newsApiTypes";
import { ArrowLeft, Loader2, Upload, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";

export default function PostForm() {
  const [, params] = useRoute("/post/:id");
  const [, setLocation] = useLocation();
  const isEdit = params?.id && params.id !== "new";

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);
  const [uploading, setUploading] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");
  const [selectedSiteIds, setSelectedSiteIds] = useState<string[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [featuredMediaId, setFeaturedMediaId] = useState<string | null>(null);
  const [featuredMediaUrl, setFeaturedMediaUrl] = useState<string | null>(null);

  // Reference data
  const [sites, setSites] = useState<Site[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Category management
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  useEffect(() => {
    loadReferenceData();
    if (isEdit) {
      loadPost(params.id);
    }
  }, []);

  const loadReferenceData = async () => {
    try {
      const [sitesData, categoriesData] = await Promise.all([
        newsApi.getSites(),
        newsApi.getCategories(),
      ]);
      setSites(sitesData);
      setCategories(categoriesData);
    } catch (error) {
      toast.error("Erro ao carregar dados de refer\u00eancia");
    }
  };

  const generateSlug = (text: string): string => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais (mant\u00e9m apenas letras, n\u00fameros, espa\u00e7os e h\u00edfens)
      .trim()
      .replace(/\s+/g, '-') // Substitui espa\u00e7os por h\u00edfens
      .replace(/-+/g, '-') // Remove h\u00edfens duplicados
      .replace(/^-+|-+$/g, ''); // Remove h\u00edfens no in\u00edcio e fim
  };



  const loadPost = async (id: string) => {
    setLoadingData(true);
    try {
      const post: Post = await newsApi.getPost(id);
      setTitle(post.title);
      setSummary(post.summary || "");
      setContentHtml(post.content_html);
      setStatus(post.status);
      setSelectedSiteIds(post.sites?.map((s) => s.id) || []);
      setSelectedCategoryIds(post.categories?.map((c) => c.id) || []);
      setFeaturedMediaId(post.featured_media_id);
      if (post.featured_media) {
        setFeaturedMediaUrl(post.featured_media.url);
      }
    } catch (error) {
      toast.error("Erro ao carregar notícia");
      setLocation("/dashboard");
    } finally {
      setLoadingData(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Apenas imagens são permitidas");
      return;
    }

    setUploading(true);
    try {
      // 1. Get presigned URL
      const { presignedUrl, publicUrl } = await newsApi.getPresignedUrl(
        file.name,
        file.type
      );

      // 2. Upload file to S3
      await newsApi.uploadFile(presignedUrl, file);

      // 3. Save media metadata
      const media = await newsApi.saveMedia(publicUrl, file.type, file.size);

      setFeaturedMediaId(media.id);
      setFeaturedMediaUrl(media.url);
      toast.success("Imagem enviada com sucesso");
    } catch (error) {
      toast.error("Erro ao fazer upload da imagem");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !contentHtml.trim()) {
      toast.error("Preencha todos os campos obrigat\u00f3rios");
      return;
    }

    if (selectedSiteIds.length === 0) {
      toast.error("Selecione pelo menos um site");
      return;
    }

    if (selectedCategoryIds.length === 0) {
      toast.error("Selecione pelo menos uma categoria");
      return;
    }

    setLoading(true);
    try {
      const input: CreatePostInput = {
        title,
        content_html: contentHtml,
        summary: summary || undefined,
        status,
        siteIds: selectedSiteIds,
        categoryIds: selectedCategoryIds,
        featured_media_id: featuredMediaId || undefined,
      };

      if (isEdit) {
        await newsApi.updatePost(params.id, input);
        toast.success("Notícia atualizada com sucesso");
      } else {
        await newsApi.createPost(input);
        toast.success("Notícia criada com sucesso");
      }

      setLocation("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao salvar notícia");
    } finally {
      setLoading(false);
    }
  };

  const toggleSite = (siteId: string) => {
    setSelectedSiteIds((prev) =>
      prev.includes(siteId) ? prev.filter((id) => id !== siteId) : [...prev, siteId]
    );
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setEditDialogOpen(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Tem certeza que deseja deletar esta categoria?")) {
      return;
    }

    try {
      await newsApi.deleteCategory(categoryId);
      toast.success("Categoria deletada com sucesso");
      loadReferenceData();
      // Remove from selected if was selected
      setSelectedCategoryIds((prev) => prev.filter((id) => id !== categoryId));
    } catch (error) {
      toast.error("Erro ao deletar categoria");
    }
  };

  const handleRemoveFeaturedImage = async () => {
    if (!featuredMediaId) return;

    if (!confirm("Tem certeza que deseja remover a imagem destaque?")) {
      return;
    }

    try {
      await newsApi.deleteMedia(featuredMediaId);
      setFeaturedMediaId(null);
      setFeaturedMediaUrl(null);
      toast.success("Imagem removida com sucesso");
    } catch (error) {
      toast.error("Erro ao remover imagem");
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-4xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? "Editar Notícia" : "Nova Notícia"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">
                  Título <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Digite o t\u00edtulo da not\u00edcia"
                  required
                />
              </div>

              {/* Summary */}
              <div className="space-y-2">
                <Label htmlFor="summary">Resumo</Label>
                <Textarea
                  id="summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Breve resumo da notícia (opcional)"
                  rows={3}
                />
              </div>

              {/* Content HTML */}
              <div className="space-y-2">
                <Label htmlFor="content">
                  Conte\u00fado <span className="text-red-500">*</span>
                </Label>
                <RichTextEditor
                  content={contentHtml}
                  onChange={setContentHtml}
                  placeholder="Escreva o conte\u00fado da not\u00edcia..."
                />
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Rascunho</SelectItem>
                    <SelectItem value="PUBLISHED">Publicado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Featured Image */}
              <div className="space-y-2">
                <Label>Imagem Destaque</Label>
                <div className="flex items-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("file-upload")?.click()}
                    disabled={uploading}
                    className="gap-2"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {uploading ? "Enviando..." : "Escolher Imagem"}
                  </Button>
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  {featuredMediaUrl && (
                    <div className="relative inline-block">
                      <img
                        src={featuredMediaUrl}
                        alt="Preview"
                        className="h-16 w-16 object-cover rounded border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                        onClick={handleRemoveFeaturedImage}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Sites */}
              <div className="space-y-2">
                <Label>
                  Sites <span className="text-red-500">*</span>
                </Label>
                <div className="border rounded-md p-4 space-y-2 max-h-40 overflow-y-auto">
                  {sites.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhum site disponível
                    </p>
                  ) : (
                    sites.map((site) => (
                      <div key={site.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`site-${site.id}`}
                          checked={selectedSiteIds.includes(site.id)}
                          onCheckedChange={() => toggleSite(site.id)}
                        />
                        <label
                          htmlFor={`site-${site.id}`}
                          className="text-sm cursor-pointer"
                        >
                          {site.name} ({site.domain})
                        </label>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>
                    Categorias <span className="text-red-500">*</span>
                  </Label>
                  <CreateCategoryDialog onCategoryCreated={loadReferenceData} />
                </div>
                <div className="border rounded-md p-4 space-y-2 max-h-40 overflow-y-auto">
                  {categories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhuma categoria disponível
                    </p>
                  ) : (
                    categories.map((category) => (
                      <div key={category.id} className="flex items-center justify-between group">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`category-${category.id}`}
                            checked={selectedCategoryIds.includes(category.id)}
                            onCheckedChange={() => toggleCategory(category.id)}
                          />
                          <label
                            htmlFor={`category-${category.id}`}
                            className="text-sm cursor-pointer"
                          >
                            {category.name}
                          </label>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => handleEditCategory(category)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteCategory(category.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Salvando...
                    </>
                  ) : isEdit ? (
                    "Atualizar Notícia"
                  ) : (
                    "Criar Notícia"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/dashboard")}
                  disabled={loading}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>

      {/* Edit Category Dialog */}
      <EditCategoryDialog
        category={editingCategory}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={loadReferenceData}
      />
    </div>
  );
}
