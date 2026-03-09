const sharp = require("sharp");
const { PDFDocument, PDFImage, PDFRawStream } = require("pdf-lib");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const { promisify } = require("util");

const execPromise = promisify(exec);

/**
 * Processa e otimiza documentos (PDF, JPG, PNG) gerando um único PDF padronizado
 * @param {Array} files - Array de arquivos enviados via Multer
 * @returns {Promise<string>} - Caminho do PDF gerado
 */
async function processPDF(files) {
  console.log("Iniciando processamento de documentos...");

  // Criar novo documento PDF
  const pdfDoc = await PDFDocument.create();

  // Configurações de otimização
  const config = {
    maxWidth: 1500,        // Largura máxima em pixels
    quality: 50,           // Qualidade JPEG inicial mais baixa (50% em vez de 65%)
    maxFileSizeMB: 7,      // Tamanho máximo do arquivo final
    format: "jpeg"         // Formato de saída
  };

  // Processar cada arquivo
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    console.log(`Processando arquivo ${i + 1}/${files.length}: ${file.originalname || file.filename}`);

    try {
      // Verificar extensão do arquivo
      const ext = path.extname(file.originalname || file.filename).toLowerCase();

      if (ext === ".pdf") {
        // Se for PDF, copiar páginas diretamente
        await processPDFPages(file.path, pdfDoc, config);
      } else if ([".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"].includes(ext)) {
        // Se for imagem, processar e adicionar
        const buffer = await processImage(file.path, config);
        await addImageToPDF(pdfDoc, buffer);
      } else {
        console.warn(`Tipo de arquivo não suportado: ${ext}`);
        continue;
      }

    } catch (err) {
      console.error(`Erro ao processar arquivo ${file.filename}:`, err.message);
      // Continuar com os outros arquivos
    }
  }

  // Gerar PDF com otimização progressiva
  let pdfBytes = await pdfDoc.save({
    useObjectStreams: false // Melhor compressão
  });
  let currentQuality = config.quality;

  // Verificar tamanho e reduzir qualidade se necessário (apenas para imagens)
  let attempts = 0;
  const maxAttempts = 6; // Limitar tentativas para evitar loop infinito
  
  while (pdfBytes.length > config.maxFileSizeMB * 1024 * 1024 && currentQuality > 20 && attempts < maxAttempts) {
    attempts++;
    console.log(`PDF muito grande (${(pdfBytes.length / (1024 * 1024)).toFixed(2)}MB). Tentativa ${attempts}: reduzindo para ${currentQuality - 10}%...`);
    
    currentQuality -= 10;
    
    // Reprocessar com qualidade menor
    const newPdfDoc = await PDFDocument.create();
    const newConfig = { ...config, quality: currentQuality };

    for (const file of files) {
      try {
        const ext = path.extname(file.originalname || file.filename).toLowerCase();

        if (ext === ".pdf") {
          await processPDFPages(file.path, newPdfDoc, newConfig);
        } else if ([".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"].includes(ext)) {
          const buffer = await processImage(file.path, newConfig);
          await addImageToPDF(newPdfDoc, buffer);
        } else {
          continue;
        }
      } catch (err) {
        console.error(`Erro ao reprocessar arquivo:`, err.message);
      }
    }

    pdfBytes = await newPdfDoc.save({
      useObjectStreams: false
    });
  }

  // Salvar PDF final
  const outputPath = path.join("output", `output-${Date.now()}.pdf`);
  fs.writeFileSync(outputPath, pdfBytes);

  const finalSizeMB = (pdfBytes.length / (1024 * 1024)).toFixed(2);
  console.log(`✅ PDF gerado com sucesso: ${finalSizeMB}MB (qualidade: ${currentQuality}%)`);

  // Se ainda estiver muito grande, avisar
  if (pdfBytes.length > config.maxFileSizeMB * 1024 * 1024) {
    console.warn(`⚠️ Aviso: PDF final (${finalSizeMB}MB) excede o limite de ${config.maxFileSizeMB}MB`);
    console.warn(`   O arquivo tem páginas com imagens de alta resolução que não podem ser mais comprimidas`);
    console.warn(`   sem perda significativa de legibilidade. Sugestões:`);
    console.warn(`   1. Divida o documento em partes menores (ex: 20 páginas por arquivo)`);
    console.warn(`   2. Pré-processe as imagens antes de gerar o PDF`);
    console.warn(`   3. Remova páginas desnecessárias`);
  }

  return outputPath;
}

/**
 * Processa uma imagem aplicando redimensionamento e compressão
 */
async function processImage(filePath, config) {
  const imageBuffer = await sharp(filePath)
    .resize({ 
      width: config.maxWidth,
      fit: "inside",
      withoutEnlargement: true
    })
    .jpeg({ 
      quality: config.quality,
      progressive: true,
      mozjpeg: true
    })
    .toBuffer();

  return imageBuffer;
}

/**
 * Processa páginas de um PDF usando compressão com Ghostscript ou otimização nativa
 */
async function processPDFPages(filePath, targetPdfDoc, config) {
  try {
    // Verificar tamanho do arquivo de entrada
    const inputStats = fs.statSync(filePath);
    console.log(`  Tamanho do arquivo de entrada: ${(inputStats.size / (1024 * 1024)).toFixed(2)}MB`);
    
    // Tentar usar Ghostscript para compressão (se disponível)
    const compressedPath = await tryGhostscriptCompression(filePath, config);
    
    if (compressedPath) {
      // Se Ghostscript funcionou, carregar o PDF comprimido
      const compressedBytes = fs.readFileSync(compressedPath);
      
      if (compressedBytes.length === 0) {
        console.log(`  ⚠️ Arquivo comprimido está vazio - usando original`);
        fs.unlinkSync(compressedPath);
        await extractAndCompressImages(filePath, targetPdfDoc, config);
        return;
      }
      
      const compressedPdf = await PDFDocument.load(compressedBytes);
      const pageCount = compressedPdf.getPageCount();
      
      console.log(`  ✓ PDF comprimido com Ghostscript: ${pageCount} página(s)`);
      
      // Copiar páginas do PDF comprimido
      const copiedPages = await targetPdfDoc.copyPages(compressedPdf, compressedPdf.getPageIndices());
      copiedPages.forEach((page) => targetPdfDoc.addPage(page));
      
      // Limpar arquivo temporário
      fs.unlinkSync(compressedPath);
      
    } else {
      // Se Ghostscript não está disponível, copiar páginas normalmente
      console.log(`  Usando compressão nativa (sem Ghostscript)`);
      await extractAndCompressImages(filePath, targetPdfDoc, config);
    }
    
  } catch (err) {
    console.error("Erro ao processar PDF:", err.message);
    throw err;
  }
}

/**
 * Tenta comprimir PDF usando Ghostscript (se instalado)
 */
async function tryGhostscriptCompression(inputPath, config) {
  try {
    // Validar arquivo de entrada
    if (!fs.existsSync(inputPath)) {
      console.log(`  ⚠️ Arquivo de entrada não encontrado`);
      return null;
    }
    
    const inputSize = fs.statSync(inputPath).size;
    if (inputSize === 0) {
      console.log(`  ⚠️ Arquivo de entrada está vazio`);
      return null;
    }
    
    // Garantir que o outputPath seja sempre diferente do inputPath
    const outputPath = inputPath + '_gs_compressed.pdf';
    
    // Definir nível de qualidade baseado na config - mais agressivo
    const dpiLevel = config.quality >= 55 ? 100 : config.quality >= 40 ? 90 : config.quality >= 30 ? 80 : 72;
    
    // Definir tamanho máximo de página em pixels (largura x altura)
    // A4 em 100 DPI = redução mais agressiva
    const maxPageWidth = config.maxWidth || 1500;
    const maxPageHeight = Math.floor(maxPageWidth * 1.414); // Proporção A4
    
    // Perfil de compressão baseado na qualidade
    const pdfSettings = config.quality >= 50 ? '/ebook' : '/screen'; // /screen é mais agressivo
    
    // Qualidade JPEG para imagens
    const jpegQuality = Math.max(20, Math.min(75, config.quality)); // Entre 20% e 75%
    
    // Configurações adicionais de compressão agressiva
    const compressionSettings = [
      `-dPDFSETTINGS=${pdfSettings}`,
      '-dCompatibilityLevel=1.4',
      '-dNOPAUSE',
      '-dBATCH',
      '-dSAFER',
      // Redimensionamento e normalização de páginas
      `-dDEVICEWIDTHPOINTS=${maxPageWidth}`,
      `-dDEVICEHEIGHTPOINTS=${maxPageHeight}`,
      '-dPDFFitPage',
      '-dFIXEDMEDIA',
      // Compressão de imagens coloridas - MUITO AGRESSIVA
      '-dDownsampleColorImages=true',
      `-dColorImageResolution=${dpiLevel}`,
      '-dColorImageDownsampleType=/Bicubic',
      '-dColorImageDownsampleThreshold=1.0',
      '-dEncodeColorImages=true',
      '-dColorImageFilter=/DCTEncode',
      // Compressão de imagens em escala de cinza - MUITO AGRESSIVA
      '-dDownsampleGrayImages=true',
      `-dGrayImageResolution=${dpiLevel}`,
      '-dGrayImageDownsampleType=/Bicubic',
      '-dGrayImageDownsampleThreshold=1.0',
      '-dEncodeGrayImages=true',
      '-dGrayImageFilter=/DCTEncode',
      // Compressão de imagens monocromáticas
      '-dDownsampleMonoImages=true',
      `-dMonoImageResolution=${Math.floor(dpiLevel * 1.2)}`, // Mono pode ser um pouco mais alto
      '-dMonoImageDownsampleType=/Subsample',
      '-dEncodeMonoImages=true',
      '-dMonoImageFilter=/CCITTFaxEncode',
      // Otimizações extras
      '-dDetectDuplicateImages=true',
      '-dCompressFonts=true',
      '-dSubsetFonts=true',
      '-dEmbedAllFonts=true',
      '-dAutoRotatePages=/None',
      '-dColorConversionStrategy=/LeaveColorUnchanged',
      '-dDoThumbnails=false'
    ].join(' ');
    
    // Tentar diferentes caminhos do Ghostscript
    const gsPaths = [
      process.env.GS_PATH,
      'gs', // Linux/Ubuntu
      'gswin64c', // Se estiver no PATH
      'C:\\Program Files\\gs\\gs10.06.0\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.05.0\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.04.0\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.03.1\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.03.0\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.02.1\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.02.0\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.01.2\\bin\\gswin64c.exe',
      'C:\\Program Files\\gs\\gs10.00.0\\bin\\gswin64c.exe',
      'C:\\Program Files (x86)\\gs\\gs10.06.0\\bin\\gswin32c.exe',
      'C:\\Program Files (x86)\\gs\\gs10.04.0\\bin\\gswin32c.exe',
      'C:\\Program Files (x86)\\gs\\gs10.03.1\\bin\\gswin32c.exe',
    ];
    
    // Procurar qual caminho existe
    let gsExecutable = null;
    for (const gsPath of gsPaths.filter(Boolean)) {
      if (gsPath === 'gswin64c' || gsPath === 'gs') {
        // Testar se está no PATH
        try {
          await execPromise(`${gsPath} -version`, { timeout: 3000 });
          gsExecutable = gsPath;
          break;
        } catch (err) {
          continue;
        }
      } else if (fs.existsSync(gsPath)) {
        gsExecutable = `"${gsPath}"`;
        break;
      }
    }
    
    if (!gsExecutable) {
      console.log(`  ℹ️ Ghostscript não encontrado - usando compressão básica`);
      console.log(`     Instale: https://ghostscript.com/releases/gsdnld.html`);
      return null;
    }
    
    // Converter caminhos para caminho absoluto e escapar corretamente
    const absoluteInputPath = path.resolve(inputPath);
    const absoluteOutputPath = path.resolve(outputPath);
    
    console.log(`  Arquivo de entrada: ${absoluteInputPath}`);
    console.log(`  Arquivo de saída: ${absoluteOutputPath}`);
    
    // Comando Ghostscript com normalização de páginas
    const gsCommand = `${gsExecutable} -sDEVICE=pdfwrite ${compressionSettings} -sOutputFile="${absoluteOutputPath}" "${absoluteInputPath}"`;
    
    console.log(`  Comprimindo (Perfil: ${pdfSettings}, DPI: ${dpiLevel}, JPEG: ${jpegQuality}%, Max: ${maxPageWidth}x${maxPageHeight}px)...`);
    
    // Executar Ghostscript e capturar stdout/stderr
    const { stdout, stderr } = await execPromise(gsCommand, { 
      timeout: 120000,
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer para output
    });
    
    // Log simplificado - apenas erros importantes
    if (stderr && stderr.includes('Error') || stderr.includes('Fatal')) {
      console.log(`  ⚠️ Ghostscript erro: ${stderr.substring(0, 300)}`);
    }
    
    // Validar arquivo de saída
    if (!fs.existsSync(outputPath)) {
      console.log(`  ⚠️ Ghostscript não gerou arquivo de saída em: ${outputPath}`);
      console.log(`  ⚠️ Verificando caminho absoluto: ${absoluteOutputPath}`);
      
      if (fs.existsSync(absoluteOutputPath)) {
        console.log(`  ℹ️ Arquivo encontrado no caminho absoluto, usando esse`);
        const compressedSize = fs.statSync(absoluteOutputPath).size;
        
        if (compressedSize === 0) {
          console.log(`  ⚠️ Arquivo comprimido está vazio - usando método nativo`);
          fs.unlinkSync(absoluteOutputPath);
          return null;
        }
        
        const reduction = ((1 - compressedSize / inputSize) * 100).toFixed(1);
        console.log(`  ✓ Ghostscript: ${(inputSize / (1024 * 1024)).toFixed(2)}MB → ${(compressedSize / (1024 * 1024)).toFixed(2)}MB (${reduction}% redução)`);
        
        return absoluteOutputPath;
      }
      
      return null;
    }
    
    const compressedSize = fs.statSync(outputPath).size;
    console.log(`  Tamanho do arquivo de saída: ${(compressedSize / (1024 * 1024)).toFixed(2)}MB`);
    
    // Validar se arquivo tem conteúdo
    if (compressedSize === 0) {
      console.log(`  ⚠️ Arquivo comprimido está vazio - usando método nativo`);
      fs.unlinkSync(outputPath);
      return null;
    }
    
    // Validar se compressão foi significativa (pelo menos > 1KB)
    if (compressedSize < 1024) {
      console.log(`  ⚠️ Arquivo muito pequeno (${compressedSize} bytes) - possível erro`);
      fs.unlinkSync(outputPath);
      return null;
    }
    
    const reduction = ((1 - compressedSize / inputSize) * 100).toFixed(1);
    
    console.log(`  ✓ Ghostscript: ${(inputSize / (1024 * 1024)).toFixed(2)}MB → ${(compressedSize / (1024 * 1024)).toFixed(2)}MB (${reduction}% redução)`);
    
    return outputPath;
    
  } catch (err) {
    // Ghostscript falhou
    console.log(`  ⚠️ Erro ao executar Ghostscript: ${err.message.substring(0, 200)}`);
    return null;
  }
}

/**
 * Extrai imagens de um PDF e as recomprime
 */
async function extractAndCompressImages(filePath, targetPdfDoc, config) {
  try {
    const existingPdfBytes = fs.readFileSync(filePath);
    const existingPdf = await PDFDocument.load(existingPdfBytes);
    const pageCount = existingPdf.getPageCount();

    console.log(`PDF contém ${pageCount} página(s) - processando...`);

    // Copiar páginas (método básico)
    const copiedPages = await targetPdfDoc.copyPages(existingPdf, existingPdf.getPageIndices());
    copiedPages.forEach((page) => targetPdfDoc.addPage(page));

    console.log(`✓ ${pageCount} página(s) copiada(s)`);
    console.log(`  ℹ️ Para compressão máxima, instale Ghostscript: https://ghostscript.com/`);
    
  } catch (err) {
    console.error("Erro ao extrair imagens:", err.message);
    throw err;
  }
}

/**
 * Adiciona uma imagem ao documento PDF
 */
async function addImageToPDF(pdfDoc, imageBuffer) {
  try {
    // Tentar incorporar como JPEG
    let image;
    try {
      image = await pdfDoc.embedJpg(imageBuffer);
    } catch (jpgErr) {
      // Se falhar como JPEG, tentar como PNG
      try {
        image = await pdfDoc.embedPng(imageBuffer);
      } catch (pngErr) {
        console.error("Erro ao incorporar imagem:", pngErr.message);
        return;
      }
    }

    // Criar página com as dimensões da imagem
    const page = pdfDoc.addPage([image.width, image.height]);

    // Desenhar imagem na página
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height
    });

  } catch (err) {
    console.error("Erro ao adicionar imagem ao PDF:", err.message);
    throw err;
  }
}

module.exports = processPDF;
