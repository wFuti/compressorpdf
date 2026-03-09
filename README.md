# 📄 Sistema de Otimização de Documentos (PDF)

Sistema completo para análise e otimização de PDFs com controle granular por página. Oferece preview com miniaturas, ajuste de qualidade/DPI individual e estimativas em tempo real.

## 🎯 Objetivo

- Receber documentos PDF e analisar cada página individualmente
- Oferecer controle detalhado de compressão por página
- Detectar páginas grandes automaticamente e sugerir otimizações
- Reduzir tamanho de arquivos mantendo qualidade adequada
- **Todo o processamento ocorre localmente** (sem APIs externas)
- Gerar PDF final otimizado com feedback em tempo real

## ✨ Recursos Principais

### 🔍 Análise Inteligente de Páginas
- **Preview com miniaturas** de todas as páginas (geradas com Ghostscript)
- **Detecção automática de páginas grandes** (>30% acima da média)
- **Cálculo de tamanho estimado** por página
- **Fator de ampliação** mostrando quanto cada página é maior que a média

### ⚙️ Controle Granular
- **Qualidade individual**: Ajuste de 20% a 100% por página
- **DPI personalizado**: De 50 a 150 DPI por página
- **Redimensionar para A4**: Opção seletiva para páginas grandes
- **Manter original**: Páginas que não devem ser comprimidas
- **Excluir páginas**: Remova páginas desnecessárias

### 🎯 Auto-Ajuste Inteligente
- **Compressão proporcional**: Páginas 3x maiores recebem quality/DPI 3x menores
- **Qualidade padrão 80%**: Balance entre qualidade e tamanho
- **Presets otimizados**: Configurações automáticas baseadas no tamanho da página

### 📊 Estimativas em Tempo Real
- **Tamanho original vs ajustado** por página
- **Percentual de redução** individual
- **Total do arquivo** antes e depois
- **Atualização dinâmica** conforme ajustes são feitos

### 🎨 Interface Moderna
- **Filtro de páginas grandes**: Visualize apenas páginas problemáticas
- **Loading detalhado**: Steps visíveis durante processamento
- **Validação de tamanho**: Limite de 50MB com feedback claro
- **Design responsivo**: Funciona em desktop e tablets

### 🚀 Processamento com Ghostscript
- **Compressão avançada** de imagens e vetores
- **Redimensionamento preciso** mantendo proporções
- **Separação de páginas** em grupos (original/resize/compress)
- **Cross-platform**: Windows e Linux (detecta automaticamente)

## 🏗️ Arquitetura

```
Frontend (React) → Backend Node.js → Processamento → PDF Otimizado
```

## 🛠️ Tecnologias Utilizadas

**Backend:**
- Express.js (servidor web)
- Multer (upload de arquivos até 50MB)
- Sharp (processamento de imagens e miniaturas)
- pdf-lib (manipulação e criação de PDFs)
- **Ghostscript** (compressão avançada de PDFs)
- CORS (segurança)

**Frontend:**
- React 18 (componentes funcionais + Hooks)
- CSS moderno (gradientes, animações, grid responsivo)
- Fetch API (requisições assíncronas)
- Base64 thumbnails (preview de páginas)

**Dependências Externas:**
- **Ghostscript 9.50+** (necessário instalar separadamente)
  - Windows: [Download aqui](https://ghostscript.com/releases/gsdnld.html)
  - Linux: `sudo apt install ghostscript`
  - macOS: `brew install ghostscript`

## 📁 Estrutura do Projeto

```
doc-optimizer/
│
├── server/                 # Backend Node.js
│   ├── index.js           # Servidor Express
│   ├── pdfProcessor.js    # Lógica de processamento
│   ├── package.json       # Dependências do backend
│   ├── uploads/           # Arquivos temporários (entrada)
│   └── output/            # PDFs gerados (saída)
│
└── client/                # Frontend React
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js         # Componente principal
    │   ├── App.css        # Estilos
    │   ├── index.js       # Entrada React
    │   └── index.css      # Estilos globais
    └── package.json       # Dependências do frontend
```

## 🚀 Instalação e Configuração

### Pré-requisitos

1. **Node.js 16+** ([Download](https://nodejs.org/))
2. **Ghostscript 9.50+** - **OBRIGATÓRIO**
   - **Windows**: Baixe e instale de [ghostscript.com](https://ghostscript.com/releases/gsdnld.html)
   - **Linux**: `sudo apt install ghostscript`
   - **macOS**: `brew install ghostscript`

### Passo 1: Clonar o repositório

```bash
git clone https://github.com/wFuti/compressorpdf.git
cd compressorpdf
```

### Passo 2: Configurar variáveis de ambiente

**Backend** (`server/.env`):
```env
PORT=3000
HOST=0.0.0.0
# Opcional: caminho customizado do Ghostscript
# GS_PATH=C:\Program Files\gs\gs10.06.0\bin\gswin64c.exe
```

**Frontend** (`client/.env`):
```env
HOST=0.0.0.0
PORT=3001
# Para acesso local
REACT_APP_API_BASE=http://localhost:3000
# Para acesso na rede (ajuste o IP)
# REACT_APP_API_BASE=http://192.168.0.178:3000
```

💡 **Dica**: Use os arquivos `.env.example` como base.

### Passo 3: Instalar dependências do Backend

```bash
cd server
npm install
```

### Passo 4: Instalar dependências do Frontend

```bash
cd ../client
npm install
```

### Passo 5: Iniciar o Backend

```bash
cd ../server
npm start
```

O servidor iniciará em **http://localhost:3000** (ou IP configurado).

### Passo 6: Iniciar o Frontend

Em outro terminal:

```bash
cd client
npm start
```

A interface React abrirá em **http://localhost:3001**.

---

### 🌐 Acesso na Rede Local

Para permitir que outros dispositivos na mesma rede acessem:

1. Configure `HOST=0.0.0.0` nos arquivos `.env`
2. Descubra seu IP local:
   - Windows: `ipconfig`
   - Linux/Mac: `ifconfig` ou `ip addr`
3. Atualize `REACT_APP_API_BASE` no frontend para `http://SEU_IP:3000`
4. Acesse de outros dispositivos: `http://SEU_IP:3001`

**Firewall**: Certifique-se de que as portas 3000 e 3001 estão liberadas.

## 📋 Como Usar

### 📤 Fluxo Básico

1. **Abra a interface**: `http://localhost:3001`
2. **Selecione um arquivo PDF** (máximo 50MB)
3. **Clique em "🔍 Analisar e Editar Páginas"**
4. **Aguarde a análise** - o sistema irá:
   - Extrair metadados de todas as páginas
   - Gerar miniaturas (thumbnails) de cada página
   - Detectar páginas grandes automaticamente
   - Calcular configurações otimizadas

### 🎛️ Tela de Visualização

Após análise, você verá:

**Painel Superior:**
- **Estimativa de compressão**: Tamanho original → Tamanho ajustado (-XX%)
- **Controles globais**: Aplicar qualidade/DPI para todas as páginas
- **Filtros**: Ver todas as páginas ou apenas páginas grandes
- **Contador**: Páginas selecionadas

**Grid de Páginas:**
Cada página mostra:
- 📸 **Miniatura** da página
- 📏 **Dimensões** (largura x altura em pixels)
- 💾 **Tamanho**: `original KB → ajustado KB` (% menor)
- ⚠️ **Badge GRANDE** (se detectado)
- ⚙️ **Controles individuais**:
  - ✅ Incluir/excluir página
  - 📐 Redimensionar para A4
  - 🔒 Manter original (sem compressão)
  - 🎚️ Slider de qualidade (20-100%)
  - 🎚️ Slider de DPI (50-150)

### 🎯 Dicas de Uso

**Para comprimir ao máximo:**
- Qualidade: 30-50%
- DPI: 70-90
- Redimensionar A4: ✅ ativado
- Páginas grandes serão muito reduzidas

**Para manter qualidade:**
- Qualidade: 80-100%
- DPI: 100-150
- Redimensionar A4: ❌ desativado
- Use apenas para páginas importantes

**Uso inteligente:**
- Deixe a **auto-configuração** trabalhar (já vem otimizada!)
- Use o **filtro de páginas grandes** para focar no problema
- Ajuste **apenas páginas específicas** se necessário
- Veja a **estimativa em tempo real** ao mover os sliders

### ⚡ Processamento

1. Clique em **"✅ Processar e Baixar PDF"**
2. Acompanhe os **steps de progresso**:
   - Preparando X páginas...
   - Enviando configurações...
   - Aplicando compressão Ghostscript...
   - Otimizando imagens e redimensionando...
   - Mesclando páginas no PDF final...
   - Preparando download...
3. **Download automático** do PDF otimizado
4. Verifique o tamanho final no navegador

### 🚫 Excluir Páginas

- Desmarque "Incluir página" para removê-la do PDF final
- Útil para remover páginas em branco ou desnecessárias
- O contador mostra quantas páginas serão incluídas

## ⚙️ Configurações Padrão

### Auto-Ajuste Inteligente

O sistema detecta páginas grandes e aplica configurações proporcionais:

| Tipo de Página | Qualidade | DPI | Resize A4 | Observação |
|----------------|-----------|-----|-----------|------------|
| Normal         | 80%       | 100 | ❌        | Mantém qualidade boa |
| Grande (1.5x)  | 53%       | 67  | ✅        | Reduz proporcionalmente |
| Muito Grande (3x) | 27%    | 33  | ✅        | Compressão agressiva |

**Fórmula:**
```javascript
sizeFactor = areaDaPágina / áreaMédia
quality = 80 / sizeFactor
dpi = 100 / sizeFactor
```

### Dimensões

- **A4 padrão**: 595x842 pixels (8.27" x 11.69" @ 72 DPI)
- **Detecção de página grande**: Área > 130% da média
- **Resize automático**: Páginas grandes redimensionadas para A4

### Limites

| Parâmetro | Valor |
|-----------|-------|
| Tamanho máximo upload | 50 MB |
| Qualidade mínima | 20% |
| Qualidade máxima | 100% |
| DPI mínimo | 50 |
| DPI máximo | 150 |
| Timeout de request | 50MB payload JSON |

## 🔐 Segurança e Privacidade

✅ **Processamento 100% local**  
✅ **Nenhum dado enviado para APIs externas**  
✅ **Arquivos temporários são deletados automaticamente**  
✅ **Limpeza automática de uploads e outputs**

## 📊 API Endpoints

### GET /
Health check do servidor.

**Resposta:**
```json
{
  "status": "OK",
  "message": "Servidor de otimização de documentos está rodando",
  "version": "1.0.0"
}
```

### POST /analyze
Analisa um PDF e retorna metadados de todas as páginas com miniaturas.

**Parâmetros:**
- `file`: Arquivo PDF (multipart/form-data, máximo 50MB)

**Resposta:**
```json
{
  "fileName": "documento.pdf",
  "totalPages": 37,
  "totalSizeKB": "7485.23",
  "avgPageSizeKB": "202.30",
  "tempFilePath": "/uploads/xyz123.pdf",
  "pages": [
    {
      "pageNumber": 1,
      "width": 595,
      "height": 842,
      "aspectRatio": "0.71",
      "estimatedSizeKB": "185.50",
      "isLarge": false,
      "sizeFactor": "0.92",
      "thumbnail": "data:image/png;base64,...",
      "quality": 80,
      "dpi": 100,
      "include": true,
      "resizeToA4": false,
      "keepOriginal": false
    },
    {
      "pageNumber": 34,
      "width": 2189,
      "height": 3286,
      "aspectRatio": "0.67",
      "estimatedSizeKB": "2116.82",
      "isLarge": true,
      "sizeFactor": "3.21",
      "thumbnail": "data:image/png;base64,...",
      "quality": 25,
      "dpi": 31,
      "include": true,
      "resizeToA4": true,
      "keepOriginal": false
    }
  ]
}
```

### POST /process-with-settings
Processa PDF com configurações personalizadas por página.

**Parâmetros (JSON):**
```json
{
  "tempFilePath": "/uploads/xyz123.pdf",
  "pageSettings": [
    {
      "pageNumber": 1,
      "include": true,
      "quality": 80,
      "dpi": 100,
      "resizeToA4": false,
      "keepOriginal": false
    },
    {
      "pageNumber": 34,
      "include": true,
      "quality": 30,
      "dpi": 70,
      "resizeToA4": true,
      "keepOriginal": false
    }
  ]
}
```

**Resposta:**
- Download do PDF otimizado (application/pdf)
- Nome: `documento-otimizado.pdf`

**Exemplo JavaScript:**
```javascript
const response = await fetch('http://localhost:3000/process-with-settings', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    tempFilePath: analysis.tempFilePath,
    pageSettings: pageSettings
  })
});

const blob = await response.blob();
// Criar URL de download
```

## 🎨 Interface

A interface inclui:

- **Área de drag & drop** para upload de arquivos
- **Lista de arquivos selecionados** com tamanhos
- **Barra de progresso** durante processamento
- **Mensagens de feedback** (sucesso/erro)
- **Design responsivo** para mobile e desktop
- **Gradientes modernos** e animações suaves

## 🔄 Fluxo do Sistema

```
1. Vendedor seleciona arquivos
   ↓
2. Frontend envia para API
   ↓
3. Backend recebe upload (Multer)
   ↓
4. Processamento de imagens (Sharp)
   ↓
5. Conversão e compressão
   ↓
6. Montagem do PDF (pdf-lib)
   ↓
7. Verificação de tamanho (< 7MB)
   ↓
8. Download automático
   ↓
9. Limpeza de arquivos temporários
```

## 🚧 Melhorias Futuras

### Versão 2.0
- [ ] Correção automática de rotação (OpenCV)
- [ ] Remoção de fundo de scanner
- [ ] OCR para texto pesquisável (OCRmyPDF)
- [ ] Detecção de bordas e normalização

### Versão 3.0
- [ ] Análise automática de documentos
- [ ] Validação de qualidade
- [ ] Integração com CRM
- [ ] Organização automática de arquivos

## 🐛 Troubleshooting

### Ghostscript não encontrado

**Erro:** `Ghostscript não encontrado. Instale 'gs' no Ubuntu ou defina GS_PATH.`

**Solução:**
1. Instale o Ghostscript:
   - Windows: [Download aqui](https://ghostscript.com/releases/gsdnld.html)
   - Linux: `sudo apt install ghostscript`
   - macOS: `brew install ghostscript`

2. Ou configure manualmente no `.env`:
   ```env
   GS_PATH=C:\Program Files\gs\gs10.06.0\bin\gswin64c.exe
   ```

3. Verifique a instalação:
   ```bash
   # Windows
   gswin64c -version
   
   # Linux/macOS
   gs -version
   ```

### Erro: File too large (50MB)

O sistema limita uploads a 50MB. Para arquivos maiores:

1. **Divida o PDF** em partes menores
2. **Ou aumente o limite** em `server/index.js`:
   ```javascript
   const upload = multer({ 
     dest: "uploads/",
     limits: {
       fileSize: 100 * 1024 * 1024 // 100MB
     }
   });
   ```
3. Atualize também o frontend (`client/src/App.js`):
   ```javascript
   const MAX_FILE_SIZE_MB = 100;
   ```

### Porta 3000/3001 já em uso

```bash
# Windows
Get-NetTCPConnection -LocalPort 3000
Stop-Process -Id <PID> -Force

# Linux/macOS
lsof -i :3000
kill -9 <PID>
```

Ou use outra porta:
```bash
PORT=3005 npm start
```

### Erro ao instalar Sharp (Windows)

```bash
npm install --platform=win32 --arch=x64 sharp
```

### CORS bloqueando requisições

Certifique-se:
- Backend rodando em `http://localhost:3000`
- Frontend configurado com proxy correto em `package.json`
- Variável `REACT_APP_API_BASE` apontando para o backend

### Miniaturas não aparecem

- Verifique se Ghostscript está instalado
- Confira os logs do servidor para erros de geração
- Teste o Ghostscript manualmente:
  ```bash
  gs -dBATCH -dNOPAUSE -sDEVICE=png16m -r72 -dFirstPage=1 -dLastPage=1 -sOutputFile=test.png input.pdf
  ```

### Performance lenta

- PDFs muito grandes (>30MB) podem demorar
- Ghostscript processa página por página
- Reduza número de páginas ou divida o processamento
- Em produção, considere processamento em fila (Bull/Redis)

## 📝 Limitações Conhecidas

1. **Apenas PDFs**: Sistema atual processa apenas arquivos PDF (não aceita mais JPG/PNG individuais)
   
2. **Estimativas aproximadas**: Cálculo de tamanho é estimado, resultado real pode variar ±20-30%
   
3. **PDFs complexos**: Documentos com formulários interativos, assinaturas digitais ou camadas podem perder funcionalidades
   
4. **Fontes incorporadas**: Fontes embutidas não são otimizadas e mantêm tamanho original
   
5. **Processamento síncrono**: Sem fila de processamento - cada PDF é processado individualmente

6. **Tamanho máximo**: Limite de 50MB por arquivo (configurável mas pode causar timeout)

7. **Miniaturas em memória**: Thumbnails base64 carregadas no frontend (pode ser pesado para PDFs com 100+ páginas)

## 🚧 Melhorias Futuras

### Versão 2.0
- [ ] **Suporte a múltiplos arquivos**: Processar vários PDFs em lote
- [ ] **Fila de processamento**: Redis + Bull para processar em background
- [ ] **WebSockets**: Progresso em tempo real durante compressão Ghostscript
- [ ] **Histórico de processamentos**: Salvar configurações usadas
- [ ] **Templates de configuração**: Presets salvos (ex: "Documentos Internos", "Contratos")
- [ ] **Comparação lado a lado**: Visualizar original vs otimizado

### Versão 3.0
- [ ] **OCR**: Adicionar texto pesquisável em PDFs escaneados (Tesseract)
- [ ] **Correção de orientação**: Detectar e corrigir páginas giradas
- [ ] **Remoção de páginas em branco**: Detectar automaticamente
- [ ] **Marca d'água**: Adicionar timestamps ou logos
- [ ] **Criptografia**: Proteger PDFs com senha  
- [ ] **API REST completa**: Endpoints para integração com outros sistemas

### Versão 4.0 (Produção)
- [ ] **Docker**: Containerização completa
- [ ] **CI/CD**: Pipeline automatizado
- [ ] **Monitoramento**: Logs estruturados, métricas (Prometheus)
- [ ] **Autenticação**: Login de usuários
- [ ] **Multi-tenant**: Separação por empresas/departamentos
- [ ] **Cloud storage**: S3/Azure Blob para armazenar PDFs processados

---

## 🔧 Desenvolvimento

### Modo desenvolvimento com auto-reload

**Backend:**
```bash
cd server
npm run dev  # Usa nodemon
```

**Frontend:**
```bash
cd client
npm start    # Hot reload automático
```

### Build de produção

```bash
# Frontend
cd client
npm run build

# Servidor pode servir build estático
cd ../server
# Configurar: app.use(express.static('../client/build'))
```

### Estrutura de arquivos importantes

```
server/
├── index.js              # Rotas e configuração Express
├── pdfAnalyzer.js        # Análise de PDFs + Ghostscript
├── pdfProcessor.js       # Processamento legado (não usado)
└── test-ghostscript.js   # Testes de Ghostscript

client/src/
├── App.js                # Componente principal com toda lógica
├── App.css               # Estilos completos
└── index.js              # Entry point React
```

### Testando localmente

1. Prepare um PDF de teste (recomendado: 5-20 páginas, 5-15MB)
2. Acesse `http://localhost:3001`
3. Faça upload e teste todas as funcionalidades:
   - ✅ Análise e thumbnails
   - ✅ Filtro de páginas grandes
   - ✅ Ajuste de qualidade/DPI
   - ✅ Estimativas em tempo real
   - ✅ Processamento e download

### Logs de debug

Backend mostra no console:
- Requests recebidas
- Ghostscript path detectado
- Páginas sendo processadas
- Erros detalhados

Frontend mostra no DevTools:
- Requisições fetch
- Erros de API
- Estados do React (use React DevTools)

---

## 🏗️ Stack Técnico Detalhado

### Backend (Node.js)

| Pacote | Versão | Uso |
|--------|--------|-----|
| express | ^4.18.2 | Servidor HTTP e rotas |
| multer | ^1.4.5-lts.1 | Upload multipart/form-data |
| sharp | ^0.32.0 | Redimensionamento de imagens thumbnail |
| pdf-lib | ^1.17.1 | Leitura e manipulação de PDFs |
| cors | ^2.8.5 | Cross-Origin Resource Sharing |

**Ghostscript** (binário externo):
- Versão mínima: 9.50
- Uso: Compressão avançada de PDFs via linha de comando
- Parâmetros: `-dPDFSETTINGS=/ebook`, `-dColorImageResolution`, `-dDownsampleColorImages`

### Frontend (React)

| Pacote | Versão | Uso |
|--------|--------|-----|
| react | ^18.2.0 | Biblioteca UI |
| react-dom | ^18.2.0 | Renderização DOM |
| react-scripts | 5.0.1 | Tooling (Webpack, Babel, etc) |

**Recursos CSS:**
- Grid responsivo (auto-fill, minmax)
- Flexbox para layouts
- Animações (@keyframes pulse)
- Gradientes lineares
- Box-shadow e transformações

**Não usa:**
- ❌ Redux/Context (estado local com useState)
- ❌ React Router (SPA única página)
- ❌ UI libraries (Bootstrap, Material-UI)
- ❌ Axios (usa Fetch API nativo)

---

## 🎯 Casos de Uso

### 1. Documentos Corporativos
**Problema:** PDFs escaneados de 20-50MB  
**Solução:** Redimensionar A4 + Quality 50% + DPI 90 → 3-7MB  
**Resultado:** Arquivos leves para email e compartilhamento

### 2. Contratos Digitalizados
**Problema:** Páginas desproporcionais (A3, A5 misturados)  
**Solução:** Auto-resize páginas grandes + manter páginas assinadas originais  
**Resultado:** PDF padronizado mantenendo integridade de assinaturas

### 3. Manuais Técnicos
**Problema:** Imagens de alta resolução desnecessárias  
**Solução:** DPI 70-90 para páginas com diagramas + Quality 60%  
**Resultado:** Leitura digital perfeita com 70% menos tamanho

### 4. Arquivos para Licitações
**Problema:** Limite de tamanho no upload (7MB)  
**Solução:** Análise página a página + compressão seletiva  
**Resultado:** Cumprir requisitos sem perder documentos

---

## 📸 Demo

### Tela de Upload
```
┌─────────────────────────────────────────┐
│  📄 Otimizador de Documentos            │
│  Converta e otimize seus documentos PDF │
├─────────────────────────────────────────┤
│                                         │
│         📎  Clique para selecionar      │
│            arquivo PDF                  │
│         ou arraste e solte aqui        │
│                                         │
│      📦 Tamanho máximo: 50MB           │
└─────────────────────────────────────────┘
```

### Tela de Preview (após análise)
```
┌─────────────────────────────────────────┐
│ 📊 Estimativa: 7.48 MB → 2.15 MB (-71%) │
├─────────────────────────────────────────┤
│ Qualidade: [========] 80%              │
│ DPI:       [========] 100              │
│ [📄 Todas (37)] [⚠️ Grandes (2)]       │
│ ✅ 35 de 37 páginas selecionadas       │
├─────────────────────────────────────────┤
│ ┌───────┐ ┌───────┐ ┌───────┐         │
││ [img]  │ │ [img] │ │ [img] │         │
││ Pág 1  │ │ Pág 2 │ │⚠️Pág34│         │
││185→148 │ │190→152│ │2116→310│        │
││ [-20%] │ │[-20%] │ │[-85%] │         │
│ └───────┘ └───────┘ └───────┘         │
└─────────────────────────────────────────┘
```

---

## 📄 Licença

**MIT License**

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para grandes mudanças:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Add: nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

### Guidelines

- ✅ Mantenha o código limpo e comentado
- ✅ Teste todas as funcionalidades antes do PR
- ✅ Atualize o README se adicionar features
- ✅ Siga o padrão de commits semânticos (Add/Fix/Update/Remove)

---

## 👥 Suporte

- **Issues**: [GitHub Issues](https://github.com/wFuti/compressorpdf/issues)
- **Discussões**: [GitHub Discussions](https://github.com/wFuti/compressorpdf/discussions)

---

## 🎉 Resultado

### Antes
❌ PDF de 20MB  
❌ Páginas desproporcionais  
❌ Qualidade inconsistente  
❌ Dependência de ferramentas online  
❌ Riscos de segurança com upload externo

### Depois
✅ PDF de 2-6MB  
✅ Páginas padronizadas (A4)  
✅ Qualidade otimizada e consistente  
✅ **100% local** - sem envio de dados  
✅ Controle total página por página  
✅ Estimativas em tempo real  
✅ Interface intuitiva e moderna

---

**⭐ Se este projeto foi útil, considere dar uma estrela no GitHub!**

**Este sistema substitui ferramentas externas como iLovePDF, SmallPDF e PDF24, garantindo controle total da qualidade, privacidade e segurança dos documentos.**
