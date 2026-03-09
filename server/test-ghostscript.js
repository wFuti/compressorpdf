// Script de teste para verificar se o Ghostscript está acessível
const { exec } = require('child_process');
const { promisify } = require('util');

const execPromise = promisify(exec);

async function testGhostscript() {
  console.log('🔍 Verificando Ghostscript...\n');
  
  try {
    const { stdout, stderr } = await execPromise('gswin64c -version', { timeout: 5000 });
    console.log('✅ Ghostscript ENCONTRADO!');
    console.log('Versão:', stdout.trim().split('\n')[0]);
    console.log('\n✅ O servidor conseguirá usar compressão avançada!\n');
    process.exit(0);
  } catch (err) {
    console.log('❌ Ghostscript NÃO ENCONTRADO');
    console.log('\nErro:', err.message);
    console.log('\n📝 Soluções:');
    console.log('1. Feche TODOS os terminais PowerShell e VS Code');
    console.log('2. Abra um novo PowerShell');
    console.log('3. Execute: gswin64c -version');
    console.log('4. Se funcionar, reinicie o servidor Node.js');
    console.log('\n5. Se não funcionar, verifique se o PATH foi adicionado:');
    console.log('   - Abra "Variáveis de Ambiente" (sysdm.cpl)');
    console.log('   - Verifique se está em "Variáveis do sistema > Path":');
    console.log('   - C:\\Program Files\\gs\\gs10.xx.x\\bin\n');
    process.exit(1);
  }
}

testGhostscript();
