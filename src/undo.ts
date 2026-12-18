import fs from "node:fs/promises";
import path from "node:path"
import { LOG_FILE, type ExecutedMove, type OrganizeLog } from "./executor.js";

// formato do resultado retornado após desfazer uma organização
export interface UndoResult {
    timestamp?: string
    targetDir: string // pasta principal que havia sido organizada
    restored: ExecutedMove[]
    skipped: string[]; // nomes dos arquivos ignorados por segurança
    removedDirs: string[] // subpastas de categoria removidas por terem ficado vazias
}

async function fileExists(filePath: string): Promise<boolean> {
    try {
        await fs.access(filePath); // testa acesso ao caminho informado
        return true; // retorna true se o arquivo existe
    } catch {
        return false // retorna false se o caminho não existe
    }
}

// lê o histórico salvo, devolve os arquivos à origem e remove pastas vazias
export async function undoLastOrganize(): Promise<UndoResult | null> {
    // returna null se não existir nenhum arquivo de histórico salvo
    if (!(await fileExists(LOG_FILE))) return null

    // lê o conteúdo textual do arquivo de histórico em UTF-8
    const rawContent = await fs.readFile(LOG_FILE, "utf-8")
    // converte o texto JSON para um objeto JavaScript
    const log = JSON.parse(rawContent) as Partial<OrganizeLog>

    // valida se o JSON contém a pasta alvo e a lista de movimentações
    if (!log.targetDir || !Array.isArray(log.moves)) {
        throw new Error("Arquivo de histórico inválido ou corrompido")
    }

    // guarda os arquivos restaurados com sucesso
    const restored: ExecutedMove[] = []
    // guarda os arquivos ignorados pra evitar perda ou sobrescrita
    const skipped: string[] = []
    // conjunto sem duplicatas das subpastas de onde saíram arquivos
    const touchedDirs = new Set<string>();

    // percorre as movimentações de trás para frente (do ultimo movido ao primeiro)
    for (const move of [...log.moves].reverse()) {
        // confere se o arquivo ainda está no destino registrado no log
        const existsAtDest = await fileExists(move.to)
        // confere se já existe outro arquivo ocupando o caminho original
        const occupiedAtOrigin = await fileExists(move.from)

        // pula o arquivo se ele não existir mais no destino ou se a origem estiver ocupada
        if (!existsAtDest || occupiedAtOrigin) {
            skipped.push(path.basename(move.to));
            continue;
        }

        // move o arquivo de volta do destino para o caminho original
        await fs.rename(move.to, move.from)

        // registra o movimento desfeito
        restored.push(move)
        // anota a subpasta para checar depois se ficou fazia
        touchedDirs.add(path.dirname(move.to));
    }

    // guarda as subpastas removidas por estarem vazias
    const removedDirs: string[] = []

    // verifica cada subpasta tocada e remove somente as que ficaram vazias
    for (const dir of touchedDirs) {
        // impede a remoção acidental da pasta principal organizada
        if (dir === log.targetDir) {
            continue
        }

        try {
            // lista os itens restantes dentro da subpasta
            const remaining = await fs.readdir(dir)
            // remove apenas se a subpasta estiver completamente vazia
            if (remaining.length === 0) {
                await fs.rmdir(dir);
                removedDirs.push(dir);
            }
        } catch {
            // ignora caso a subpasta já tenha sido removida manualmente
        }
    }

    // apaga o arquivo de histórico para impedir que o mesmo undo rode duas vezes
    await fs.unlink(LOG_FILE)

    // retorna o resumo completo da restauração
    return {
        timestamp: log.timestamp,
        targetDir: log.targetDir,
        restored,
        skipped,
        removedDirs
    }
}