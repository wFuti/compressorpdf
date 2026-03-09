# 📄 Sistema de Otimização de Documentos (PDF)

Sistema interno para vendedores que recebe documentos em diferentes formatos (PDF, JPG, PNG) e gera um único PDF otimizado com no máximo 7MB.

## 🎯 Objetivo

- Receber documentos em diferentes formatos (PDF, JPG, PNG, etc.)
- Normalizar a qualidade das páginas
- Reduzir o tamanho dos arquivos
- Gerar um único PDF final padronizado
- **Todo o processamento ocorre localmente** (sem APIs externas)

## 🏗️ Arquitetura

```
Frontend (React) → Backend Node.js → Processamento → PDF Otimizado
```

## 🛠️ Tecnologias Utilizadas

**Backend:**
- Express.js (servidor web)
- Multer (upload de arquivos)
- Sharp (processamento de imagens)
- pdf-lib (criação de PDFs)
- CORS (segurança)

**Frontend:**
- React 18
- CSS moderno com gradientes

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

### Passo 1: Instalar dependências do Backend

```powershell
cd server
npm install
```

Dependências instaladas:
- express
- multer
- sharp
- pdf-lib
- cors
- nodemon (dev)

### Passo 2: Instalar dependências do Frontend

```powershell
cd ..\client
npm install
```

Dependências instaladas:
- react
- react-dom
- react-scripts

### Passo 3: Iniciar o Backend

```powershell
cd ..\server
npm start
```

O servidor iniciará na porta **3000**.

### Passo 4: Iniciar o Frontend

Em outro terminal:

```powershell
cd client
npm start
```

A interface React abrirá automaticamente em **http://localhost:3001** (ou próxima porta disponível).

## 📋 Como Usar

1. **Abra a interface web** em seu navegador
2. **Clique na área de upload** ou arraste arquivos
3. **Selecione os arquivos** (PDF, JPG, PNG, GIF, BMP, WebP)
4. **Clique em "Otimizar e Gerar PDF"**
5. **Aguarde o processamento**
6. **O PDF otimizado será baixado automaticamente**

## ⚙️ Regras de Padronização

Todas as páginas seguem os padrões:

| Configuração      | Valor          |
|-------------------|----------------|
| Largura máxima    | 1500px         |
| Formato           | JPEG           |
| Qualidade inicial | 65%            |
| DPI recomendado   | 150-200        |
| Tamanho por página| 100kb - 250kb  |

### Otimização Automática

- Se o PDF > 7MB, a qualidade é reduzida automaticamente
- Redução progressiva: 65% → 55% → 45% → 35%
- Garantia de máximo 7MB no arquivo final

## 🔐 Segurança e Privacidade

✅ **Processamento 100% local**  
✅ **Nenhum dado enviado para APIs externas**  
✅ **Arquivos temporários são deletados automaticamente**  
✅ **Limpeza automática de uploads e outputs**

## 📊 API Endpoints

### POST /upload
Faz upload e processa documentos.

**Parâmetros:**
- `files`: Array de arquivos (multipart/form-data)

**Resposta:**
- Download do PDF otimizado

**Exemplo:**
```javascript
const formData = new FormData();
formData.append('files', file1);
formData.append('files', file2);

fetch('http://localhost:3000/upload', {
  method: 'POST',
  body: formData
});
```

### POST /analyze
Analisa tamanho dos arquivos sem processar.

**Resposta:**
```json
{
  "files": 5,
  "totalSizeMB": 12.5,
  "estimatedOutputMB": 3.75
}
```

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

### Porta 3000 já está em uso
```powershell
# Encontrar processo usando a porta
Get-NetTCPConnection -LocalPort 3000

# Ou use outra porta
$env:PORT=3001; npm start
```

### Erro ao instalar Sharp (Windows)
```powershell
npm install --platform=win32 --arch=x64 sharp
```

### CORS bloqueando requisições
Certifique-se de que o backend está rodando na porta 3000 e o frontend configurado com proxy correto.

## 📝 Limitações Conhecidas

1. **Conversão de PDFs existentes**: A implementação atual processa PDFs de forma simplificada. Para produção, considere adicionar:
   - `pdf-poppler` para converter PDF → imagem
   - `ghostscript` para otimização avançada

2. **Processamento de PDFs complexos**: PDFs com múltiplas camadas, formulários ou anotações podem não ser processados corretamente.

## 🔧 Desenvolvimento

### Modo desenvolvimento (Backend)
```powershell
cd server
npm run dev  # Usa nodemon para auto-reload
```

### Build de produção (Frontend)
```powershell
cd client
npm run build
```

## 📄 Licença

MIT

## 👥 Suporte

Para problemas ou dúvidas, entre em contato com o time de desenvolvimento.

---

## 🎉 Resultado Esperado

**Antes:**
- PDF de 20MB
- Páginas despadronizadas
- Qualidade inconsistente

**Depois:**
- PDF de 3-6MB
- Páginas padronizadas
- Qualidade otimizada
- Texto nítido

---

**Este sistema substitui ferramentas externas como iLovePDF e SmallPDF, garantindo controle total da qualidade e segurança dos documentos internos.**
