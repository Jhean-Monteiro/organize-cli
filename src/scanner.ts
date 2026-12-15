import fs from "node:fs/promises"; //módulo assíncrono de sistema de arquivos do Node
import path from "node:path"; // utilitário para montar e resolver caminhos no Linux/Windows
import {classifyFile} from "./classifier.js"

// define o formato de cada item do plano de movimentação
export interface MovePlanItem {
    fileName: string; // nome original do arquivo (ex: curriculo.pdf)
    category: string; // pasta destino escolhida(ex: PDFs)
    from: string; // caminho absoluto atual do arquivo
    to: string; // caminho absoluto futuro do arquivo
}

// lê a pasta alvo e devolve a lista de arquivos que seriam movidos
export async function scanDirectory(targetDir: string) {
    // transforma caminhos relativos (como "." ou "~/...") em caminho absoluto completo 
    const absoluteDir = path.resolve(targetDir);

    // lê todas as entradas da pasta já trazendo se cada item é arquivo ou subpasta
    const entries = await fs.readdir(absoluteDir, {withFileTypes: true})

    // array onde vamos acumular o plano de movimentação
    const plan: MovePlanItem[] = []

    // percorre cada item encontrado dentro da pasta
    for (const entry of entries) {
        // pula subpastas e links simbólicos
        if (!entry.isFile()) continue;

        // pula arquivos ocultos do Linux (ex: .env, .gitignore)
        if (entry.name.startsWith(".")) continue;

        // descobre a categoria do arquivo usando o classifier.ts
        const category = classifyFile(entry.name)
        // monta o endereço atual do arquivo (ex: /tmp/teste-organize/foto.png)
        const from = path.join(absoluteDir, entry.name);
        // monta o endereço futuro do arquivo (ex: /tmp/teste-organize/Imagens/foto.png)
        const to = path.join(absoluteDir, category, entry.name);

        // adiciona esse movimento planejado na lista
        plan.push({ fileName: entry.name, category, from, to });
    }

    // devolve o plano completo para o cli.ts exibir (ou pro executor mover)
    return plan;
}