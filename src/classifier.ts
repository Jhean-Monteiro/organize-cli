import path from "node:path"; // importa o utilitário "path" do node para extrair a extensão do arquivo

const EXTENSION_MAP: Record<string, string> = {
    // imagens
    ".jpg": "Imagens",
    ".jpeg": "Imagens",
    ".png": "Imagens",
    ".webp": "Imagens",
    ".svg": "Imagens",
    ".gif": "Imagens",

    // pdfs
    ".pdf": "PDFs",

    // áudios
    ".mp3": "Audios",
    ".wav": "Audios",
    ".ogg": "Audios",
    ".pcm": "Audios",
    ".flac": "Audios",

    // vídeos
    ".mp4": "Videos",
    ".mkv": "Videos",
    ".mov": "Videos",

    // arquivos compactados
    ".zip": "Compactados",
    ".tar": "Compactados",
    ".gz": "Compactados",
    ".zst": "Compactados",
    ".rar": "Compactados",

    // documentos de texto
    ".txt": "Documentos",
    ".md": "Documentos",
    ".docx": "Documentos",
    ".csv": "Documentos",

    // código
    ".ts": "Codigo",
    ".js": "Codigo",
    ".json": "Codigo",
    ".html": "Codigo",
    ".css": "Codigo",

    // apresentações
    ".pptx": "Apresentações",
    ".ppt": "Apresentações",

    // planilhas
    ".xlsx": "Planilhas",
    ".xls": "Planilhas"
};


// recebe o nome de um arquivo (ex: "FOTO.PNG") e devolve a categoria (ex: "Imagens")
export function classifyFile(fileName: string): string {
    // extrai a extensão (ex: ".PNG") e converte para minúsculo (".png")
    const ext = path.extname(fileName).toLowerCase();

    // busca no dicionario; se a extensão não existir no mapa, cai em "Outros"
    return EXTENSION_MAP[ext] ?? "Outros";
}