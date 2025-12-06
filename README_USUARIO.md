# News Admin Portal - Guia de Uso

Portal de administração para gerenciar notícias através da API de Portais de Notícias.

## 🚀 Funcionalidades

- ✅ Configuração da API (URL base e token JWT)
- ✅ Autenticação via login
- ✅ Listagem de notícias com filtros e busca
- ✅ Criar nova notícia
- ✅ Editar notícia existente
- ✅ Deletar notícia
- ✅ Publicar/Despublicar notícia
- ✅ Upload de imagem destaque
- ✅ Seleção de categorias e sites
- ✅ Editor de conteúdo HTML

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Acesso à API de Portais de Notícias
- Credenciais de login (email e senha)

## 🔧 Instalação

1. **Instale as dependências:**
   ```bash
   pnpm install
   ```

2. **Inicie o servidor de desenvolvimento:**
   ```bash
   pnpm dev
   ```

3. **Acesse no navegador:**
   ```
   http://localhost:3000
   ```

## 🎯 Como Usar

### 1. Primeira Configuração

Ao abrir o sistema pela primeira vez, você verá a tela de login. Clique no ícone de **engrenagem** (⚙️) no canto superior direito para configurar a API.

**Configuração da API:**
- **URL Base da API**: Digite a URL completa da sua API (ex: `https://api.exemplo.com`)
- **Token de Autenticação**: Você pode deixar em branco inicialmente e obter depois do login

Clique em **Salvar Configuração**.

### 2. Fazer Login

Na tela de login, digite:
- **Email**: Seu email de acesso
- **Senha**: Sua senha

Clique em **Entrar**.

O sistema automaticamente:
1. Fará a requisição para `/auth/login`
2. Receberá o `access_token`
3. Salvará o token automaticamente
4. Redirecionará para o dashboard

### 3. Dashboard

No dashboard você pode:

**Buscar notícias:**
- Use o campo de busca para filtrar por título
- Use o filtro de status (Todos, Rascunho, Publicado)

**Ações rápidas:**
- ✅ **Publicar/Despublicar**: Clique no ícone verde (publicar) ou laranja (despublicar)
- ✏️ **Editar**: Clique no ícone de lápis azul
- 🗑️ **Deletar**: Clique no ícone de lixeira vermelho (pedirá confirmação)

**Criar nova notícia:**
- Clique no botão **"+ Nova Notícia"**

### 4. Criar/Editar Notícia

**Campos obrigatórios (marcados com *):**
- **Título**: Título da notícia
- **Slug**: URL amigável (use apenas letras minúsculas, números e hífens)
- **Conteúdo (HTML)**: Conteúdo em formato HTML
- **Sites**: Selecione pelo menos um site
- **Categorias**: Selecione pelo menos uma categoria

**Campos opcionais:**
- **Resumo**: Breve descrição da notícia
- **Imagem Destaque**: Clique em "Escolher Imagem" para fazer upload
- **Status**: Escolha entre Rascunho ou Publicado

**Salvar:**
- Clique em **"Criar Notícia"** ou **"Atualizar Notícia"**
- Ou clique em **"Cancelar"** para voltar sem salvar

### 5. Upload de Imagem

O sistema gerencia automaticamente o upload de imagens:
1. Clique em "Escolher Imagem"
2. Selecione uma imagem do seu computador
3. O sistema:
   - Solicita uma URL pré-assinada
   - Faz upload para o S3
   - Registra a mídia no banco de dados
   - Associa à notícia

### 6. Logout

Clique no ícone de **logout** (🚪) no canto superior direito do dashboard.

### 7. Reconfigurar API

Se precisar alterar a URL da API ou o token:
1. Clique no ícone de **engrenagem** (⚙️) no dashboard
2. Atualize as configurações
3. Clique em **Salvar Configuração**

## 🔑 Estrutura da API

O sistema espera os seguintes endpoints:

### Autenticação
- `POST /auth/login` - Login com email e senha

### Posts (Notícias)
- `GET /posts` - Listar todas as notícias
- `GET /posts/:id` - Obter uma notícia específica
- `POST /posts` - Criar nova notícia
- `PATCH /posts/:id` - Atualizar notícia
- `DELETE /posts/:id` - Deletar notícia

### Categorias
- `GET /categories` - Listar categorias

### Sites
- `GET /sites` - Listar sites

### Mídia
- `POST /media/presigned-url` - Obter URL pré-assinada para upload
- `PUT {presignedUrl}` - Upload do arquivo
- `POST /media` - Registrar mídia no banco
- `GET /media` - Listar mídias
- `DELETE /media/:id` - Deletar mídia

## 📱 Responsividade

O sistema é totalmente responsivo e funciona em:
- 💻 Desktop
- 📱 Tablet
- 📱 Mobile

## 🎨 Personalização

### Alterar Cores

Edite o arquivo `client/src/index.css` e ajuste as variáveis CSS:

```css
:root {
  --primary: ...;
  --secondary: ...;
  /* etc */
}
```

### Alterar Título

Edite o arquivo `client/src/const.ts`:

```ts
export const APP_TITLE = "Seu Título Aqui";
```

## 🐛 Solução de Problemas

### "API não configurada"
- Vá em Configurações (⚙️) e configure a URL base da API

### "Erro ao fazer login"
- Verifique se a URL da API está correta
- Verifique suas credenciais (email e senha)
- Verifique se o endpoint `/auth/login` está funcionando

### "Erro ao carregar notícias"
- Verifique se você está autenticado
- Verifique se o token JWT é válido
- Verifique se o endpoint `/posts` está acessível

### Imagem não aparece
- Verifique se o upload foi concluído com sucesso
- Verifique se a URL da imagem está acessível
- Verifique as permissões do bucket S3

## 📦 Build para Produção

Para gerar uma versão otimizada para produção:

```bash
pnpm build
```

Os arquivos estarão na pasta `dist/`.

## 🔒 Segurança

- O token JWT é armazenado no `localStorage` do navegador
- Todas as requisições incluem o header `Authorization: Bearer {token}`
- Faça logout ao sair de computadores compartilhados
- Use HTTPS em produção

## 📞 Suporte

Para dúvidas sobre a API de Portais de Notícias, consulte a documentação da API ou entre em contato com o administrador do sistema.

---

**Desenvolvido com React 19 + TypeScript + Tailwind CSS**
