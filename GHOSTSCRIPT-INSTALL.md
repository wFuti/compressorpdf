# Instalação do Ghostscript (Opcional - Recomendado)

O Ghostscript oferece compressão avançada de PDFs, reduzindo significativamente o tamanho dos arquivos.

## Windows

1. **Baixe o Ghostscript:**  
   https://ghostscript.com/releases/gsdnld.html
   
   - Escolha: **GPL Ghostscript** (versão gratuita)
   - Baixe: `Ghostscript 10.x.x for Windows (64 bit)` ou `(32 bit)`

2. **Instale o executável baixado**  
   - Execute o instalador `.exe`
   - Aceite as configurações padrão
   - O Ghostscript será instalado em `C:\Program Files\gs\`

3. **Adicione ao PATH (opcional mas recomendado):**
   
   a. Abra "Variáveis de Ambiente":
      - Tecle `Windows + R`
      - Digite `sysdm.cpl` e pressione Enter
      - Clique em "Variáveis de Ambiente"
   
   b. Na seção "Variáveis do sistema", encontre `Path` e clique em "Editar"
   
   c. Clique em "Novo" e adicione:  
      `C:\Program Files\gs\gs10.xx.x\bin`  
      (substitua `10.xx.x` pela versão instalada)
   
   d. Clique em "OK" em todas as janelas

4. **Verifique a instalação:**
   
   Abra um novo PowerShell e execute:
   ```powershell
   gswin64c -version
   ```
   
   Se aparecer a versão, está instalado corretamente!

## Como funciona no sistema

### Com Ghostscript instalado:
- ✅ **PDFs são comprimidos em até 70-80%**
- ✅ Redução automática de DPI (150/120/96 baseado na qualidade)
- ✅ Otimização de imagens incorporadas
- ✅ Melhor relação qualidade/tamanho

**Exemplo:**  
PDF de 7.6MB → 1.5MB - 3MB (dependendo do conteúdo)

### Sem Ghostscript:
- ⚠️ PDFs são apenas copiados com compressão básica
- ⚠️ Redução mínima (5-15%)
- ℹ️ Imagens JPG/PNG continuam sendo comprimidas normalmente

## Testando após instalação

1. Reinicie o terminal/servidor Node.js
2. Faça upload de um PDF
3. Você verá no console:
   ```
   ✓ PDF comprimido com Ghostscript: 37 página(s)
   Ghostscript: 7.60MB → 2.15MB (71.7% redução)
   ```

## Alternativas

Se não puder instalar Ghostscript, o sistema ainda funciona mas com compressão limitada para PDFs. Para compressão total, considere:

1. Converter PDFs para imagens antes de enviar
2. Usar ferramentas externas para pré-processar PDFs
3. Reduzir o número de páginas por upload
