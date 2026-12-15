#!/usr/bin/env node
// linha 1 acima (Shebang): avisa o Linux para rodar este arquivo usando o "node" do $PATH

import {scanDirectory} from "./scanner.js"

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

async function main() {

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


    if (firstArg === "undo") {
        console.log("Comando 'undo' ainda será implementado");
        process.exit(0);
    }

    // verifica se o usuário passou a flag "--dry-run" em qualquer posição
    const isDryRun = args.includes("--dry-run");
    // pega o primeiro argumento que não começa com "-" (ou seja, o caminho da pasta)
    const targetDir = args.find((arg) => !arg.startsWith("-"));


    // se o usuário digitou só "organize --dry-run" sem dizer qual pasta, avisa o erro
    if (!targetDir) {
        console.error('Erro: faltou informar a pasta! Ex: organize ~/Downloads --dry-run');
        process.exit(1);
    }

    // chama o scanner assíncrono para montar o plano de movimentação da pasta
    const plan = await scanDirectory(targetDir);

    // se não houver nenhum arquivo comum par mover, avisa e encerra com sucesso
    if (plan.length === 0) {
        console.log("Nenhum arquivo encontrado para organizar nessa pasta.");
        process.exit(0);
    }

    // imprime um cabeçalho indicando o modo atual
    console.log(isDryRun ? "\n[MODO SIMULAÇÃO --dry-run] Nenhum arquivo foi movido:\n" : "\nPlano encontrado:\n");

    // percorre cada movimento planejado e mostra de forma clara no terminal
    for (const item of plan) {
        console.log(
            `   ${item.fileName} ---> ${item.category}/${item.fileName}`
        );
    }

    // mostra o resumo final com a quantidade de arquivos encontrados
    console.log(`\nTotal: ${plan.length} arquivos(s) classificado(s).`);

    // aviso temporário até implementar a movimentação real
    if (!isDryRun) {
        console.log("falta implementar a movimentação real")
    }
}


// executa main() e trata erros comuns do Linux (pasta inexistente ou caminho que é arquivo)
main().catch((error: NodeJS.ErrnoException) => {
    // ENOENT = pasta não existe no disco
    if (error.code === "ENOENT") {
        console.error("Erro: a pasta informada não existe.");
        process.exit(1);
    }

    //ENOTDIR = o usuário passou um arquivo em vez de uma pasta
    if (error.code === "ENOTDIR") {
        console.error("Erro: o caminho informado é um arquivo, não uma pasta.");
        process.exit(1);
    }

    // qualquer outro erro inesperado
    console.error("Erro inesperado:", error.message);
    process.exit(2);
})