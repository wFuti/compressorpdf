const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const processPDF = require("./pdfProcessor");
const { analyzePDF, processPDFWithSettings } = require("./pdfAnalyzer");

const app = express();

// Configurar CORS para permitir requisições do frontend
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Aumentar limite para suportar thumbnails base64

// Configurar Multer para upload de arquivos
const upload = multer({ 
  dest: "uploads/",
  limits: {
    fileSize: 50 * 1024 * 1024 // Limite de 50MB por arquivo
  }
});

// Rota de health check
app.get("/", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Servidor de otimização de documentos está rodando",
    version: "1.0.0"
  });
});

// Rota para upload e processamento de arquivos
app.post("/upload", upload.array("files"), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "Nenhum arquivo foi enviado" });
    }

    console.log(`Recebidos ${req.files.length} arquivo(s) para processamento`);

    // Processar os arquivos e gerar PDF otimizado
    const output = await processPDF(req.files);

    // Obter tamanho do arquivo gerado
    const stats = fs.statSync(output);
    const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);

    console.log(`PDF gerado: ${output} (${fileSizeMB}MB)`);

    // Enviar arquivo para download
    res.download(output, "documento-otimizado.pdf", (err) => {
      if (err) {
        console.error("Erro ao enviar arquivo:", err);
      }

      // Limpar arquivos temporários após o download
      setTimeout(() => {
        // Remover arquivos de upload
        req.files.forEach((file) => {
          try {
            if (fs.existsSync(file.path)) {
              fs.unlinkSync(file.path);
            }
          } catch (err) {
            console.error("Erro ao remover arquivo temporário:", err);
          }
        });

        // Remover arquivo de saída
        try {
          if (fs.existsSync(output)) {
            fs.unlinkSync(output);
          }
        } catch (err) {
          console.error("Erro ao remover arquivo de saída:", err);
        }
      }, 1000);
    });

  } catch (err) {
    console.error("Erro ao processar PDF:", err);
    
    // Limpar arquivos em caso de erro
    if (req.files) {
      req.files.forEach((file) => {
        try {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        } catch (cleanupErr) {
          console.error("Erro ao limpar arquivo:", cleanupErr);
        }
      });
    }

    res.status(500).json({ 
      error: "Erro ao processar PDF",
      message: err.message 
    });
  }
});

// Rota para analisar PDF e retornar metadados de cada página
app.post("/analyze", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Nenhum arquivo foi enviado" });
    }

    console.log(`Analisando arquivo: ${req.file.originalname}`);

    // Verificar se é PDF
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (ext !== '.pdf') {
      // Limpar arquivo
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: "Apenas arquivos PDF são suportados para análise" });
    }

    // Analisar PDF e gerar thumbnails
    const analysis = await analyzePDF(req.file.path);
    
    // Adicionar caminho do arquivo para uso posterior
    analysis.tempFilePath = req.file.path;

    res.json(analysis);

  } catch (err) {
    console.error("Erro ao analisar arquivo:", err);
    
    // Limpar arquivo em caso de erro
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({ 
      error: "Erro ao analisar arquivo",
      message: err.message 
    });
  }
});

// Rota para processar PDF com configurações customizadas por página
app.post("/process-with-settings", express.json(), async (req, res) => {
  try {
    const { tempFilePath, pageSettings } = req.body;

    if (!tempFilePath || !pageSettings) {
      return res.status(400).json({ error: "Parâmetros inválidos" });
    }

    // Verificar se arquivo temporário existe
    if (!fs.existsSync(tempFilePath)) {
      return res.status(404).json({ error: "Arquivo temporário não encontrado" });
    }

    console.log(`Processando PDF com ${pageSettings.length} páginas configuradas`);

    // Processar PDF com configurações customizadas
    const outputPath = await processPDFWithSettings(tempFilePath, pageSettings);

    // Obter tamanho do arquivo gerado
    const stats = fs.statSync(outputPath);
    const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);

    console.log(`PDF processado: ${outputPath} (${fileSizeMB}MB)`);

    // Enviar arquivo para download
    res.download(outputPath, "documento-otimizado.pdf", (err) => {
      if (err) {
        console.error("Erro ao enviar arquivo:", err);
      }

      // Limpar arquivos temporários após o download
      setTimeout(() => {
        // Remover arquivo original
        try {
          if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
          }
        } catch (err) {
          console.error("Erro ao remover arquivo temporário:", err);
        }

        // Remover arquivo de saída
        try {
          if (fs.existsSync(outputPath)) {
            fs.unlinkSync(outputPath);
          }
        } catch (err) {
          console.error("Erro ao remover arquivo de saída:", err);
        }
      }, 1000);
    });

  } catch (err) {
    console.error("Erro ao processar PDF:", err);
    res.status(500).json({ 
      error: "Erro ao processar PDF",
      message: err.message 
    });
  }
});

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`\n🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📄 URL local: http://localhost:${PORT}`);
  console.log(`🌐 URL rede: http://192.168.0.178:${PORT}`);
  console.log(`\n✅ Sistema de Otimização de Documentos ativo\n`);
});
