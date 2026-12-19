#!/usr/bin/env node
// linha 1 acima (Shebang): avisa o Linux para rodar este arquivo usando o "node" do $PATH

import {scanDirectory} from "./scanner.js"

import path from "node:path"; // utilitário para mostrar caminhos curtos bonitos na saída do terminal
import { executePlan } from "./executor.js"; // importa o executor que cria pastas, move arquivos e salva o log JSON
import { undoLastOrganize } from "./undo.js"; // função responsável por desfazer a última organização

const VERSION = "1.0.0"; // versão atual da ferramenta

// função que imprime o manual de ajuda formatado no terminal
function printHelp(): void {
    console.log(`
organize-cli v${VERSION} — Organizador de pastas pelo terminal

Uso: 
  organize <pasta>              Organiza os arquivos da pasta por categoria
  organize <pasta> --dry-run    Simula a organização SEM mover nenhum arquivo
  organize undo                 Desfaz a última organização realizada
  organize --help, -h           Exibe ajuda
  organize --version, -v        Exibe a versão da ferramenta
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


    // se o usuário pediu para desfazer, executa a restauração pelo histórico salvo
    if (firstArg === "undo") {
        // executa a restauração com base em ~/.organize-cli-history.json
        const result = await undoLastOrganize();

        // se não houver histórico salvo, avisa o usuário e encerra com sucesso
        if (!result) {
            console.log("Nenhuma organização recente encontrada para desfazer.")
            process.exit(0);
        }

        // exibe a pasta restaurada e a data registrada no histórico
        console.log(`\nDesfazendo organização de: ${result.targetDir}`);
        console.log(`Data registrada: ${result.timestamp ?? "Não registrada"}`);

        // lista cada arquivo devolvido usando caminhos relativos curtos
        for (const move of result.restored) {
            // caminho curto de onde o arquivo estava na subpasta
            const shortCurrent = path.relative(result.targetDir, move.to)
            // caminho curto para onde o arquivo voltou na raiz
            const shortOriginal = path.relative(result.targetDir, move.from)
            // imprime a restauração no terminal
            console.log(`  ${shortCurrent}  --->  ${shortOriginal}`);
        }

        // exibe o total de arquivos restaurados
        console.log(`\nTotal: ${result.restored.length} arquivo(s) restaurado(s).`);

        // exibe quantas subpastas vazias foram removidas, se houver
        if (result.removedDirs.length > 0) {
            console.log(`Pastas vazias removidas: ${result.removedDirs.length}`);
        }

        // informa se algum arquivo precisou ser ignorado por segurança
        if (result.skipped.length > 0) {
            console.log(`Ignorados por segurança (${result.skipped.length}): ${result.skipped.join(", ")}`);
        }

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

    // se não houver nenhum arquivo comum para mover, avisa e encerra com sucesso
    if (plan.length === 0) {
        console.log("Nenhum arquivo encontrado para organizar nessa pasta.");
        process.exit(0);
    }

    
    // SE FOR SIMULAÇÃO (--dry-run): apenas mostra o plano e encerra sem mover nada
    if (isDryRun) {
        console.log("\n[MODO SIMULAÇÃO --dry-run] Nenhum arquivo foi movido:\n");
        for (const item of plan) {
            console.log(`  ${item.fileName}  --->  ${item.category}/${item.fileName}`);
        }
        console.log(`\nTotal: ${plan.length} arquivo(s) classificados(s).`);
        process.exit(0);
    }

    // se for execução real: chama o executor para mover os arquivos de verdade
    const moved = await executePlan(targetDir, plan);
    // guarda o caminho absoluto da pasta para mostrar caminhos curtos no terminal
    const baseDir = path.resolve(targetDir)

    console.log("\nOrganização concluída! Arquivos movidos:\n");
    for (const move of moved) {
        // path.basename pega só o nome original (ex: foto.png)
        const origName = path.basename(move.from);

        // path.relative mostra só o trecho curto relativo à pasta (ex: Imagens/foto (1).png)
        const shortDest = path.relative(baseDir,move.to);
        console.log(`  ${origName}  --->  ${shortDest}`);
    }

    console.log(`\nTotal: ${moved.length} arquivo(s) movido(s).`);
    console.log('O histórico foi salvo em ~/.organize-cli-history.json.');
}


// executa main() e trata erros comuns do Linux (pasta inexistente ou caminho que é arquivo)
main().catch((error: NodeJS.ErrnoException) => {
    // ENOENT = pasta não existe no disco
    if (error.code === "ENOENT") {
        console.error("Erro: a pasta informada não existe.");
        process.exit(1);
    }

    // EACCES = usuário atual não tem permissão para ler ou modificar a pasta
    if (error.code === "EACCES") {
        console.error("Erro: sem permissão para acessar ou modificar esta pasta");
        process.exit(1);
    }

    // ENOTDIR = o usuário passou um arquivo em vez de uma pasta
    if (error.code === "ENOTDIR") {
        console.error("Erro: o caminho informado é um arquivo, não uma pasta.");
        process.exit(1);
    }

    // qualquer outro erro inesperado
    console.error("Erro inesperado:", error.message);
    process.exit(2);
})