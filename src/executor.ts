import fs from "node:fs/promises"; // importa funções assincronas de arquivos/pastas do Node (mkdir, rename, access, writeFile)
import os from "node:os" // modulo do sistema operacional para descobrir a pasta pessoal do usuário (os.homedir)
import path from "node:path" // utilitario para manipular caminhos (join, dirname, parse, resolve)
import type { MovePlanItem } from "./scanner.js"; // apenas a interface de tipo


// formato de cada movimentação que realmente aconteceu no disco (usado no log pro undo)
export interface ExecutedMove {
    from: string; // caminho antigo onde o arquivo estava
    to: string; // caminho final real onde o arquivo foi parar (já com (1) se houve colisão)
}

// formato completo do arquivo JSON salvo em ~/.organize-cli-history.json
export interface OrganizeLog {
    timestamp: string; // data/hora em que a organização aconteceu
    targetDir: string; // pasta que foi organizada
    moves: ExecutedMove[] // lista de todos os arquivos movidos
}

// endereço fixo do arquivo oculto de histórico na Home do usuário (/home/jhean/.organize-cli-history.json)
export const LOG_FILE = path.join(os.homedir(), ".organize-cli-history.json")


// função auxiliar: devolve true se o arquivo já existe no disco ou false se não existe
async function fileExists(filePath: string) {
    try {
        // tenta verificar acesso ao caminho, se existir, não dá erro e retorna true
        await fs.access(filePath);
        return true;
    } catch {
        // se caiu no catch (ENOENT), o caminho está livre -> retorna false
        return false;
    }
}

// se o destino já existir (ex: Imagens/foto.png), gera um nome livre (ex: Imagens/foto (1).png)
async function resolveUniquePath(desiredPath: string) {
    // caso normal: se não existe ninguém com esse nome, usa ele mesmo!
    if (!(await fileExists(desiredPath))) {
        return desiredPath;
    }

    // desmonta "/tmp/Imagens/foto.png" em dir="/temp/Imagens", name="foto", ext=".png"
    const {dir, name, ext} = path.parse(desiredPath);
    // começa tentando o sufixo (1)
    let counter = 1;

    // repete incrementando (1), (2), (3)... até achar um nome que não exista ainda
    while (true) {
        // monta o candidato (ex: /tmp/Imagens/foto (1).png)
        const candidate = path.join(dir, `${name} (${counter})${ext}`);

        // se esse nome candidato estiver livre, devolve ele
        if (!(await fileExists(candidate))) {
            return candidate;
        }

        // se já existir, tenta o proximo numero
        counter++
    }
}


// executa o plano real: cria pastas, resolve colisões, move os arquivos e salva o log JSON
export async function executePlan(
    targetDir: string,
    plan: MovePlanItem[],
) {
    // guarda cada comivendo concluido para gravar no log do undo
    const executedMoves: ExecutedMove[] = []

    // percore cada arquivo de cada vez do plano gerado pelo scanner.ts
    for (const item of plan) {
        // descobre qual é a subpasta destino (ex: /tmp/teste-organize/Imagens)
        const destDir = path.dirname(item.to);
        // cria a subpasta destino se ela ainda não existir
        await fs.mkdir(destDir, {recursive: true})

        // garante que não vamos sobrescrever nenhum arquivo já existente com o mesmo nome
        const safeDest = await resolveUniquePath(item.to)
        // move o arquivo de verdade no disco (equivalente ao mv do Linux)
        await fs.rename(item.from, safeDest);
        
        executedMoves.push({from: item.from, to: safeDest})
    }

    // monta o objeto de histórico completo da operação
    const log: OrganizeLog = {
        timestamp: new Date().toISOString(),
        targetDir: path.resolve(targetDir),
        moves: executedMoves,
    }

    // grava o histórico formatado em JSON na Home para o "organize undo"
    await fs.writeFile(LOG_FILE, JSON.stringify(log, null, 2), "utf-8");

    // devolve a lista do que foi movido para o cli.ts exibir no terminal
    return executedMoves;
}