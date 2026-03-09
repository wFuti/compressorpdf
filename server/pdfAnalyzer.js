const { PDFDocument } = require("pdf-lib");
const sharp = require("sharp");
const fs = require("fs");
const { exec } = require("child_process");
const { promisify } = require("util");
const path = require("path");

const execPromise = promisify(exec);

async function resolveGhostscriptExecutable() {
  const candidates = [
    process.env.GS_PATH,
    "gs",
    "gswin64c",
    "C:\\Program Files\\gs\\gs10.06.0\\bin\\gswin64c.exe",
    "C:\\Program Files\\gs\\gs10.05.0\\bin\\gswin64c.exe",
    "C:\\Program Files\\gs\\gs10.04.0\\bin\\gswin64c.exe"
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (candidate.includes("\\") && fs.existsSync(candidate)) {
      return candidate;
    }

    try {
      await execPromise(`${candidate} -version`, { timeout: 3000 });
      return candidate;
    } catch (err) {
      continue;
    }
  }

  throw new Error("Ghostscript não encontrado. Instale 'gs' no Ubuntu ou defina GS_PATH.");
}

function quoteCmdArg(value) {
  return value.includes(" ") ? `"${value}"` : value;
}

/**
 * Analisa um arquivo PDF e retorna metadados detalhados de cada página
 * @param {string} filePath - Caminho do arquivo PDF
 * @returns {Promise<Object>} - Objeto com informações do PDF e suas páginas
 */
async function analyzePDF(filePath) {
  console.log("Analisando PDF:", filePath);

  try {
    const pdfBytes = fs.readFileSync(filePath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const totalPages = pdfDoc.getPageCount();
    const totalSizeKB = (fs.statSync(filePath).size / 1024).toFixed(2);
    
    console.log(`PDF tem ${totalPages} páginas e ${totalSizeKB}KB`);

    const pages = [];
    
    // Calcular área média das páginas
    let totalArea = 0;
    const pageAreas = [];
    for (let i = 0; i < totalPages; i++) {
      const page = pdfDoc.getPage(i);
      const { width, height } = page.getSize();
      const area = width * height;
      pageAreas.push(area);
      totalArea += area;
    }
    const avgArea = totalArea / totalPages;

    // Analisar cada página
    for (let i = 0; i < totalPages; i++) {
      const page = pdfDoc.getPage(i);
      const { width, height } = page.getSize();
      const area = pageAreas[i];
      
      // Estimar tamanho baseado na proporção da área
      const estimatedSizeKB = (area / totalArea) * parseFloat(totalSizeKB);
      
      // Considerar página "grande" se área for > 30% maior que a média
      const isLarge = area > avgArea * 1.3;
      
      // Calcular fator de tamanho (quanto maior que a média)
      const sizeFactor = area / avgArea;
      
      // Auto-ajuste inteligente para páginas grandes
      let quality, dpi, resizeToA4;
      if (isLarge) {
        // Reduzir qualidade e DPI proporcionalmente ao tamanho
        // Ex: página 3x maior → quality≈27%, dpi≈33
        quality = Math.max(20, Math.round(80 / sizeFactor));
        dpi = Math.max(50, Math.round(100 / sizeFactor));
        resizeToA4 = true; // Habilitar redimensionamento
      } else {
        // Páginas normais: qualidade padrão 80%
        quality = 80;
        dpi = 100;
        resizeToA4 = false;
      }
      
      // Gerar thumbnail da página
      const thumbnail = await generatePageThumbnail(filePath, i);

      pages.push({
        pageNumber: i + 1,
        width: Math.round(width),
        height: Math.round(height),
        aspectRatio: (width / height).toFixed(2),
        estimatedSizeKB: estimatedSizeKB.toFixed(2),
        isLarge: isLarge,
        sizeFactor: sizeFactor.toFixed(2), // Fator de ampliação
        thumbnail: thumbnail, // Base64 da miniatura
        // Configurações otimizadas automaticamente
        quality: quality,
        dpi: dpi,
        include: true, // Por padrão, incluir todas as páginas
        resizeToA4: resizeToA4,
        keepOriginal: false // Por padrão, aplicar compressão
      });

      console.log(`Página ${i + 1}: ${Math.round(width)}x${Math.round(height)}px, ~${estimatedSizeKB.toFixed(2)}KB${isLarge ? ' (GRANDE)' : ''}`);
    }

    const avgSizePerPage = parseFloat(totalSizeKB) / totalPages;

    return {
      filename: path.basename(filePath),
      totalPages: totalPages,
      totalSizeKB: parseFloat(totalSizeKB),
      totalSizeMB: (parseFloat(totalSizeKB) / 1024).toFixed(2),
      averageSizePerPageKB: avgSizePerPage.toFixed(2),
      pages: pages,
      hasLargePages: pages.some(p => p.isLarge)
    };

  } catch (error) {
    console.error("Erro ao analisar PDF:", error);
    throw error;
  }
}

/**
 * Gera thumbnail de uma página específica do PDF usando Ghostscript
 * @param {string} pdfPath - Caminho do arquivo PDF
 * @param {number} pageIndex - Índice da página (0-based)
 * @returns {Promise<string>} - Base64 da imagem thumbnail
 */
async function generatePageThumbnail(pdfPath, pageIndex) {
  const outputPath = pdfPath + `_thumb_${pageIndex}.png`;
  const pageNumber = pageIndex + 1;

  try {
    // Usar Ghostscript para extrair página como PNG
    const gsPath = await resolveGhostscriptExecutable();
    
    const command = `${quoteCmdArg(gsPath)} -dNOPAUSE -dBATCH -dSAFER -sDEVICE=png16m -r72 -dFirstPage=${pageNumber} -dLastPage=${pageNumber} -sOutputFile=${quoteCmdArg(outputPath)} ${quoteCmdArg(pdfPath)}`;
    
    await execPromise(command);

    // Redimensionar para thumbnail usando Sharp (200px de largura)
    const thumbnailBuffer = await sharp(outputPath)
      .resize(200, null, { fit: 'inside' })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Converter para base64
    const base64 = thumbnailBuffer.toString('base64');
    
    // Limpar arquivo temporário
    fs.unlinkSync(outputPath);

    return `data:image/jpeg;base64,${base64}`;

  } catch (error) {
    console.error(`Erro ao gerar thumbnail da página ${pageNumber}:`, error);
    // Retornar imagem placeholder em caso de erro
    return "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI4MCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5QYWdlICMke3BhZ2VOdW1iZXJ9PC90ZXh0Pjwvc3ZnPg==";
  }
}

/**
 * Processa PDF com configurações customizadas por página
 * @param {string} inputPath - Caminho do PDF original
 * @param {Array} pageSettings - Array com configurações de cada página
 * @returns {Promise<string>} - Caminho do PDF processado
 */
async function processPDFWithSettings(inputPath, pageSettings) {
  console.log("Processando PDF com configurações customizadas...");

  try {
    const pdfBytes = fs.readFileSync(inputPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    
    // Separar páginas em grupos
    const pagesToKeepOriginal = [];
    const pagesToResize = [];
    const pagesToCompress = [];

    for (const settings of pageSettings) {
      if (!settings.include) {
        console.log(`Página ${settings.pageNumber} - EXCLUÍDA`);
        continue;
      }

      console.log(`Página ${settings.pageNumber} - Quality: ${settings.quality}%, DPI: ${settings.dpi}, ResizeA4: ${settings.resizeToA4}, KeepOriginal: ${settings.keepOriginal}`);

      if (settings.keepOriginal) {
        pagesToKeepOriginal.push(settings);
      } else if (settings.resizeToA4) {
        pagesToResize.push(settings);
      } else {
        pagesToCompress.push(settings);
      }
    }

    // Estratégia: criar 3 PDFs temporários e depois mesclar na ordem correta
    const tempPdfs = [];

    // 1. Processar páginas originais (sem modificação)
    if (pagesToKeepOriginal.length > 0) {
      console.log(`\n📄 Mantendo ${pagesToKeepOriginal.length} página(s) sem modificação`);
      const originalPdf = await PDFDocument.create();
      for (const settings of pagesToKeepOriginal) {
        const [copiedPage] = await originalPdf.copyPages(pdfDoc, [settings.pageNumber - 1]);
        originalPdf.addPage(copiedPage);
      }
      const tempPath = inputPath + '_original.pdf';
      fs.writeFileSync(tempPath, await originalPdf.save());
      tempPdfs.push({ path: tempPath, pages: pagesToKeepOriginal });
    }

    // 2. Processar páginas com redimensionamento para A4
    if (pagesToResize.length > 0) {
      console.log(`\n📐 Redimensionando ${pagesToResize.length} página(s) para A4 (595x842px)`);
      const resizePdf = await PDFDocument.create();
      for (const settings of pagesToResize) {
        const [copiedPage] = await resizePdf.copyPages(pdfDoc, [settings.pageNumber - 1]);
        resizePdf.addPage(copiedPage);
      }
      const tempPath = inputPath + '_resize.pdf';
      fs.writeFileSync(tempPath, await resizePdf.save());
      
      // Redimensionar usando Ghostscript
      const resizedPath = await resizeWithGhostscript(tempPath, 595, 842);
      
      // Calcular qualidade média para esse grupo
      const avgQuality = Math.round(pagesToResize.reduce((sum, p) => sum + p.quality, 0) / pagesToResize.length);
      const avgDpi = Math.round(pagesToResize.reduce((sum, p) => sum + p.dpi, 0) / pagesToResize.length);
      
      // Comprimir após redimensionar
      const compressedPath = await compressWithGhostscript(resizedPath, avgQuality, avgDpi);
      
      // Limpar temporários (verificar se são arquivos diferentes)
      if (resizedPath !== tempPath && fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
      if (compressedPath !== resizedPath && fs.existsSync(resizedPath)) {
        fs.unlinkSync(resizedPath);
      }
      
      tempPdfs.push({ path: compressedPath, pages: pagesToResize });
    }

    // 3. Processar páginas com compressão normal
    if (pagesToCompress.length > 0) {
      console.log(`\n🗜️  Comprimindo ${pagesToCompress.length} página(s)`);
      const compressPdf = await PDFDocument.create();
      for (const settings of pagesToCompress) {
        const [copiedPage] = await compressPdf.copyPages(pdfDoc, [settings.pageNumber - 1]);
        compressPdf.addPage(copiedPage);
      }
      const tempPath = inputPath + '_compress.pdf';
      fs.writeFileSync(tempPath, await compressPdf.save());
      
      // Calcular qualidade média ponderada
      const totalArea = pagesToCompress.reduce((sum, p) => {
        const page = pdfDoc.getPage(p.pageNumber - 1);
        const { width, height } = page.getSize();
        return sum + (width * height);
      }, 0);

      let weightedQuality = 0;
      let weightedDpi = 0;

      pagesToCompress.forEach(settings => {
        const page = pdfDoc.getPage(settings.pageNumber - 1);
        const { width, height } = page.getSize();
        const area = width * height;
        const weight = area / totalArea;
        
        weightedQuality += settings.quality * weight;
        weightedDpi += settings.dpi * weight;
      });

      const avgQuality = Math.round(weightedQuality);
      const avgDpi = Math.round(weightedDpi);
      
      console.log(`Qualidade média ponderada: ${avgQuality}%, DPI médio: ${avgDpi}`);
      
      const compressedPath = await compressWithGhostscript(tempPath, avgQuality, avgDpi);
      
      // Só deletar arquivo temporário se a compressão gerou um arquivo diferente
      if (compressedPath !== tempPath && fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
      
      tempPdfs.push({ path: compressedPath, pages: pagesToCompress });
    }

    // 4. Mesclar todos os PDFs na ordem original
    console.log(`\n🔄 Mesclando ${tempPdfs.length} grupo(s) de páginas...`);
    const finalPdf = await PDFDocument.create();
    const includedPages = pageSettings.filter(p => p.include).sort((a, b) => a.pageNumber - b.pageNumber);

    for (const pageSettings of includedPages) {
      // Encontrar qual grupo contém esta página
      const group = tempPdfs.find(g => g.pages.some(p => p.pageNumber === pageSettings.pageNumber));
      if (!group) {
        console.warn(`⚠️  Grupo não encontrado para página ${pageSettings.pageNumber}`);
        continue;
      }

      // Verificar se arquivo do grupo existe
      if (!fs.existsSync(group.path)) {
        console.error(`❌ Arquivo não encontrado: ${group.path}`);
        continue;
      }

      // Encontrar índice da página dentro do grupo
      const indexInGroup = group.pages.findIndex(p => p.pageNumber === pageSettings.pageNumber);
      
      // Carregar PDF do grupo e copiar página
      const groupPdfBytes = fs.readFileSync(group.path);
      const groupPdf = await PDFDocument.load(groupPdfBytes);
      const [copiedPage] = await finalPdf.copyPages(groupPdf, [indexInGroup]);
      finalPdf.addPage(copiedPage);
    }

    // Salvar PDF final
    const outputPath = inputPath + '_compressed.pdf';
    fs.writeFileSync(outputPath, await finalPdf.save());

    // Limpar arquivos temporários
    tempPdfs.forEach(group => {
      try {
        fs.unlinkSync(group.path);
      } catch (err) {
        console.error(`Erro ao limpar ${group.path}:`, err);
      }
    });

    console.log(`\n✅ Processamento concluído!`);
    return outputPath;

  } catch (error) {
    console.error("Erro ao processar PDF com configurações:", error);
    throw error;
  }
}

/**
 * Redimensiona PDF usando Ghostscript
 */
async function resizeWithGhostscript(inputPath, width, height) {
  const outputPath = inputPath.replace('.pdf', '_resized.pdf');
  const gsPath = await resolveGhostscriptExecutable();

  const command = [
    quoteCmdArg(gsPath),
    '-sDEVICE=pdfwrite',
    '-dCompatibilityLevel=1.4',
    '-dNOPAUSE',
    '-dQUIET',
    '-dBATCH',
    '-dSAFER',
    '-dPDFFitPage',
    '-dFIXEDMEDIA',
    `-dDEVICEWIDTHPOINTS=${width}`,
    `-dDEVICEHEIGHTPOINTS=${height}`,
    `-sOutputFile="${outputPath}"`,
    `"${inputPath}"`
  ].join(' ');

  console.log(`  Redimensionando para ${width}x${height}px...`);
  
  try {
    await execPromise(command);
    return outputPath;
  } catch (error) {
    console.error("Erro ao redimensionar:", error);
    // Em caso de erro, retornar o arquivo original
    return inputPath;
  }
}

/**
 * Comprime PDF usando Ghostscript
 */
async function compressWithGhostscript(inputPath, quality, dpi) {
  // Gerar outputPath de forma genérica (adiciona _compressed antes de .pdf)
  const outputPath = inputPath.replace(/\.pdf$/i, '_compressed.pdf');
  const gsPath = await resolveGhostscriptExecutable();

  const command = [
    quoteCmdArg(gsPath),
    '-sDEVICE=pdfwrite',
    '-dCompatibilityLevel=1.4',
    '-dPDFSETTINGS=/ebook',
    '-dNOPAUSE',
    '-dQUIET',
    '-dBATCH',
    '-dSAFER',
    '-dAutoRotatePages=/None',
    '-dCompressFonts=true',
    '-dDetectDuplicateImages=true',
    '-dDownsampleColorImages=true',
    `-dColorImageResolution=${dpi}`,
    '-dColorImageDownsampleType=/Bicubic',
    '-dEncodeColorImages=true',
    '-dColorImageFilter=/DCTEncode',
    '-dDownsampleGrayImages=true',
    `-dGrayImageResolution=${dpi}`,
    '-dGrayImageDownsampleType=/Bicubic',
    '-dEncodeGrayImages=true',
    '-dGrayImageFilter=/DCTEncode',
    '-dDownsampleMonoImages=true',
    `-dMonoImageResolution=${Math.min(dpi * 2, 300)}`,
    '-dMonoImageDownsampleType=/Bicubic',
    `-sOutputFile="${outputPath}"`,
    `"${inputPath}"`
  ].join(' ');

  console.log("Executando Ghostscript...");
  
  try {
    await execPromise(command);
    
    // Verificar se arquivo foi criado
    if (fs.existsSync(outputPath)) {
      console.log("Compressão concluída!");
      return outputPath;
    } else {
      console.warn("⚠️  Arquivo comprimido não foi criado, usando original");
      return inputPath;
    }
  } catch (error) {
    console.error("Erro ao executar Ghostscript:", error.message);
    // Em caso de erro, retornar o arquivo original
    return inputPath;
  }
}

module.exports = {
  analyzePDF,
  processPDFWithSettings
};
