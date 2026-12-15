#!/usr/bin/env node
// linha 1 acima (Shebang): avisa o Linux para rodar este arquivo usando o "node" do $PATH

const VERSION = "0.1.0"; // versão atual da ferramenta

// função que imprime o manual de ajuda formatado no terminal
function printHelp(): void {
    console.log(`
organize-cli v${VERSION} — Organizador de pastas pelo terminal

Uso: 
  organize <pasta>    Organiza os arquivos da pasta por categoria
  organize <pasta> --dry-run    Simula a organização SEM mover nenhum arquivo
  organize undo     Desfaz a última organização realizada
  organize --help, -h     Exibe ajuda
  organize --version, -v     Exibe a versão da ferramenta
    `)
}


const args = process.argv.slice(2); // captura apenas os argumentos reais digitados pelo usuário (ignorando node e caminho do arquivo)
const firstArg = args[0]; // pega o primeiro argumento digitado (ex: --help, undo ou uma pasta)


// se o usuário pediu ajuda, exibe o manual e encerra com sucesso (0)
if (firstArg === "--help" || firstArg === "-h") {
    printHelp();
    process.exit(0);
}


// se o usuário pediu a versão, exibe a versão e encerra com sucesso (0)
if (firstArg === "--version" || firstArg === "-v") {
    console.log(`organize-cli v${VERSION}`);
    process.exit(0);
}

// se não passou nenhum argumento, avisa no stderr e encerra com erro (Exit Code 1)
if (!firstArg) {
    console.error('Erro: informe uma pasta ou comando. Use "organize --help" para ver as opções.');
    process.exit(1);
}


console.log(`Argumentos recebidos pelo organize-cli:`, args);