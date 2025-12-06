# News Admin Portal - TODO

## Configuração e Autenticação

- [x] Tela de configuração da API (URL base e token)
- [x] Armazenamento local das configurações (localStorage)
- [x] Tela de login com credenciais
- [x] Gerenciamento de sessão e token JWT

## Dashboard e Listagem

- [x] Layout do dashboard com sidebar
- [x] Listagem de notícias com tabela
- [x] Filtros por status (DRAFT/PUBLISHED)
- [x] Busca por título
- [ ] Paginação
- [x] Indicadores visuais de status

## Gerenciamento de Notícias

- [x] Formulário de criação de notícia
- [x] Formulário de edição de notícia
- [x] Editor de conteúdo HTML
- [x] Seleção de categorias (multi-select)
- [x] Seleção de sites (multi-select)
- [x] Upload de imagem destaque
- [x] Validação de campos obrigatórios

## Ações

- [x] Botão de publicar/despublicar notícia
- [x] Botão de deletar notícia com confirmação
- [x] Feedback visual de sucesso/erro
- [x] Estados de loading durante operações

## Interface e UX

- [x] Design responsivo
- [x] Tema moderno e profissional
- [x] Mensagens de erro amigáveis
- [ ] Skeleton loaders
- [x] Toasts de notificação

## Correções

- [x] Corrigir scripts do package.json para compatibilidade com Windows

## Bugs

- [x] Corrigir loop infinito e redirecionamento após salvar configuração

## Novas Funcionalidades

- [x] Botão para cadastrar categoria
- [x] Tornar campo slug opcional com geração automática
- [x] Editor rich text para conversão automática de texto para HTML

## Bugs Novos

- [x] Corrigir erro "property slug should not exist" ao criar categoria

## Ajustes

- [x] Remover campo slug do formulário de criar categoria

- [x] Corrigir erro 400 Bad Request ao fazer upload de imagem

## Problemas de Infraestrutura

- [ ] Configurar CORS no bucket Cloudflare R2/S3 para permitir upload do frontend

- [x] Corrigir erro "property slug should not exist" ao criar notícia

## Novas Funcionalidades Solicitadas

- [x] Editar categorias
- [x] Deletar categorias
- [x] Deletar imagem destaque
