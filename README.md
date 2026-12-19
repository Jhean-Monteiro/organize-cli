# organize-cli

Ferramenta de linha de comando (CLI) escrita em **Node.js + TypeScript** (ESM, sem dependências externas de produção) para organizar arquivos de qualquer pasta por categoria, com simulação segura (`--dry-run`), proteção contra sobrescrita e comando para desfazer (`undo`).

## Funcionalidades
- Classificação automática por extensão (`Imagens`, `PDFs`, `Audios`, `Videos`, `Compactados`, `Documentos`, `Apresentacoes`, `Planilhas`, `Codigo` e `Outros`).
- Modo simulação (`--dry-run`) para visualizar o plano antes de mover qualquer arquivo.
- Proteção contra nomes duplicados: arquivos com o mesmo nome são renomeados automaticamente (`foto (1).png`, `foto (2).png`...) em vez de sobrescritos.
- Comando `organize undo` para restaurar arquivos ao local original e remover apenas subpastas vazias.
- Preserva arquivos ocultos (`.` no início) e subpastas já existentes.


## Requisitos
- Node.js `>= 20`

## Instalação

Instalação global direto do Github:

```bash
npm install -g github:Jhean-Monteiro/organize-cli
```

Ou rodando localmente a partir do repositório:

```bash
git clone https://github.com/Jhean-Monteiro/organize-cli.git
cd organize-cli
npm install
npm run build
npm link
```

## Uso

```bash
# simula a organização sem mover nenhum arquivo
organize ~/Downloads --dry-run

# organiza os arquivos da pasta em subpastas por categoria
organize ~/Downloads

# desfaz a última organização realizada
organize undo

# exibe ajuda e versão
organize --help
organize --version
```

## Estrutura do Projeto

```text
src/
├── cli.ts         # ponto de entrada, leitura de argumentos e Exit Codes
├── classifier.ts  # mapeamento de extensões para categorias
├── scanner.ts     # varredura de arquivos e geração do plano de movimentação
├── executor.ts    # criação de pastas, resolução de colisões, movimentação e log JSON
└── undo.ts        # leitura do histórico, restauração segura e limpeza de pastas vazias
```

## Licença

ISC