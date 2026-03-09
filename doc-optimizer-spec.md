# Sistema Interno de Otimização de Documentos (PDF)

## Objetivo

Criar um sistema interno para vendedores que:

-   Recebe documentos em diferentes formatos (PDF, JPG, PNG).
-   Normaliza a qualidade das páginas.
-   Reduz o tamanho dos arquivos.
-   Gera um único PDF final padronizado.
-   Garante que o arquivo final tenha no máximo **7MB**.

Todo o processamento deve ocorrer **localmente no servidor**, sem enviar
dados para APIs externas.

------------------------------------------------------------------------

# Arquitetura do Sistema

    Frontend (React)
          ↓
    Upload de arquivos
          ↓
    Backend Node.js (API)
          ↓
    Processamento de imagens e PDFs
          ↓
    Geração de PDF otimizado
          ↓
    Download ou envio para o sistema interno

------------------------------------------------------------------------

# Tecnologias Utilizadas

Backend:

-   Express.js
-   Multer (upload de arquivos)
-   Sharp (processamento de imagens)
-   pdf-lib (criação de PDFs)
-   Ghostscript (opcional, otimização avançada)

Frontend:

-   React

Processamento avançado opcional:

-   OpenCV
-   OCRmyPDF

------------------------------------------------------------------------

# Estrutura do Projeto

    doc-optimizer
    │
    ├── server
    │   ├── index.js
    │   ├── pdfProcessor.js
    │   ├── uploads/
    │   └── output/
    │
    └── client
        └── React upload interface

------------------------------------------------------------------------

# Instalação do Backend

Criar o projeto:

    npm init -y

Instalar dependências:

    npm install express multer sharp pdf-lib

------------------------------------------------------------------------

# Servidor Node.js

Arquivo: `server/index.js`

``` javascript
const express = require("express");
const multer = require("multer");
const processPDF = require("./pdfProcessor");

const app = express();
const upload = multer({ dest: "uploads/" });

app.post("/upload", upload.array("files"), async (req, res) => {
  try {
    const output = await processPDF(req.files);
    res.download(output);
  } catch (err) {
    res.status(500).send("Erro ao processar PDF");
  }
});

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
```

------------------------------------------------------------------------

# Processamento de Documentos

Arquivo: `server/pdfProcessor.js`

``` javascript
const sharp = require("sharp");
const { PDFDocument } = require("pdf-lib");
const fs = require("fs");

async function processPDF(files) {

  const pdfDoc = await PDFDocument.create();

  for (const file of files) {

    const img = await sharp(file.path)
      .resize({ width: 1500 })
      .jpeg({ quality: 65 })
      .toBuffer();

    const image = await pdfDoc.embedJpg(img);

    const page = pdfDoc.addPage([image.width, image.height]);

    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height
    });

  }

  const pdfBytes = await pdfDoc.save();

  const output = "output/output.pdf";

  fs.writeFileSync(output, pdfBytes);

  return output;
}

module.exports = processPDF;
```

------------------------------------------------------------------------

# Regras de Padronização

Todas as páginas devem seguir os padrões:

  Configuração      Valor
  ----------------- -----------
  Largura máxima    1500px
  Formato           JPEG
  Qualidade         65%
  DPI recomendado   150--200
  Modo opcional     grayscale

Estimativa de tamanho por página:

100kb -- 250kb

Isso permite aproximadamente:

20--30 páginas dentro do limite de 7MB.

------------------------------------------------------------------------

# Frontend React (Upload)

Exemplo simples de componente:

``` javascript
function Upload(){

  const sendFiles = async (files) => {

    const form = new FormData();

    for(let f of files){
      form.append("files", f);
    }

    await fetch("/upload",{
      method:"POST",
      body:form
    });

  };

  return(
    <input
      type="file"
      multiple
      onChange={(e)=>sendFiles(e.target.files)}
    />
  );
}
```

------------------------------------------------------------------------

# Fluxo do Sistema

    Vendedor envia arquivos
            ↓
    API recebe upload
            ↓
    Arquivos convertidos para imagem
            ↓
    Redimensionamento e compressão
            ↓
    Páginas padronizadas
            ↓
    PDF final gerado
            ↓
    Download ou envio para sistema

------------------------------------------------------------------------

# Melhorias Futuras

## Limite automático de 7MB

Implementar lógica:

    se PDF > 7MB
        reduzir qualidade progressivamente

Exemplo:

    qualidade 65 → 55 → 45

------------------------------------------------------------------------

## Correção automática de rotação

Usar:

OpenCV

------------------------------------------------------------------------

## Remoção de fundo de scanner

Pipeline:

    imagem
    ↓
    detecção de borda
    ↓
    normalização de fundo
    ↓
    contraste automático

------------------------------------------------------------------------

## OCR de documentos

Ferramenta recomendada:

OCRmyPDF

Benefícios:

-   texto pesquisável
-   compressão inteligente
-   melhor organização

------------------------------------------------------------------------

# Segurança e Privacidade

Requisitos:

-   processamento local
-   nenhum envio para APIs externas
-   armazenamento temporário de arquivos
-   limpeza automática da pasta `uploads`

------------------------------------------------------------------------

# Sugestão de Evolução do Sistema

Versão 1:

-   upload
-   compressão
-   geração de PDF

Versão 2:

-   correção automática de documentos
-   OCR
-   integração com CRM

Versão 3:

-   análise automática de documentos
-   validação de qualidade
-   organização automática de arquivos

------------------------------------------------------------------------

# Resultado Esperado

Antes:

    PDF 20MB
    páginas despadronizadas
    imagens ilegíveis

Depois:

    PDF 3–6MB
    páginas padronizadas
    texto nítido

------------------------------------------------------------------------

# Observação

Este sistema substitui ferramentas externas de compressão como:

-   iLovePDF
-   SmallPDF

Permitindo controle total da qualidade e segurança dos documentos.
