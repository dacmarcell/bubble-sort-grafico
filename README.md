# Bubble Sort 3D

Visualização tridimensional e interativa do algoritmo **Bubble Sort**, construída com React e Three.js. Cada elemento do array é renderizado como uma barra 3D colorida por altura, e o processo de ordenação é animado passo a passo (comparações, trocas e elementos "assentados"), com controles de câmera, velocidade e entrada de dados customizada.

## Demonstração

- Barras em 3D com cor proporcional ao valor (gradiente de matiz) e altura proporcional ao valor normalizado.
- Iluminação cinematográfica (spot, rim e fill lights) + pós-processamento com bloom (`UnrealBloomPass`).
- Câmera orbital com rotação automática (`OrbitControls`).
- Piso com grid, campo de estrelas no fundo e neblina exponencial para profundidade.
- HUD com formulário de entrada, botão de array aleatório, play/pause, controle de velocidade e barra de progresso.

## Stack

- **React 18** — UI e gerenciamento de estado.
- **Three.js** — cena 3D, câmera, luzes, pós-processamento e animação.
- **Vite** — dev server e build.
- **ESLint** — lint de código.

## Como funciona

O projeto separa claramente lógica de ordenação, renderização 3D e UI:

- `src/sortEngine.js` — gera a lista de **passos** do Bubble Sort (`init`, `compare`, `swap`, `settle`, `done`) a partir de um array de entrada, sem nenhuma dependência visual.
- `src/scene3d.js` — classe `SortScene`, responsável por toda a cena Three.js: criação das barras, cores/estado visual, câmera, luzes, resize e loop de animação. Expõe `setValues(array)` para (re)criar as barras e `applyStep(step)` para aplicar visualmente cada passo gerado pelo `sortEngine`.
- `src/App.jsx` — componente React que orquestra tudo: mantém os passos em `refs` para controlar play/pause/velocidade sem re-renderizações desnecessárias, e conecta o HUD (formulário, slider de velocidade, status) à cena 3D.

Fluxo de dados: `input do usuário → generateBubbleSortSteps → array de steps → tick() percorre os steps → scene.applyStep(step)` anima a barra correspondente (cor de comparação, cor de troca, cor de "ordenado").

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18+ (recomendado)
- npm (ou outro gerenciador de pacotes compatível)

## Instalação

```bash
npm install
```

## Uso

### Ambiente de desenvolvimento

```bash
npm run dev
```

Abre o Vite dev server (por padrão em `http://localhost:5173`) com hot-reload.

### Build de produção

```bash
npm run build
```

Gera os arquivos otimizados na pasta `dist/`.

### Preview do build

```bash
npm run preview
```

Serve localmente o conteúdo gerado em `dist/` para conferência antes do deploy.

### Lint

```bash
npm run lint
```

## Interagindo com a aplicação

1. **Array de entrada** — digite números separados por vírgula (ex.: `5,3,8,1,9`) e clique em **Carregar**.
2. **Aleatório** — gera um array aleatório (entre 8 e 15 elementos, valores de 1 a 99).
3. **▶ Ordenar / ❚❚ Pausar** — inicia ou pausa a animação da ordenação.
4. **Velocidade** — controla o intervalo entre passos da animação.
5. **Câmera** — arraste com o mouse para orbitar a cena manualmente (a rotação automática continua entre interações).

### Legenda de cores das barras

| Cor | Significado |
|---|---|
| Gradiente azul→vermelho (por matiz) | Cor base, proporcional ao valor do elemento |
| Amarelo | Elementos sendo comparados no momento |
| Vermelho/rosa vibrante | Elementos sendo trocados |
| Verde | Elementos já na posição final (ordenados) |

## Estrutura do projeto

```
.
├── index.html            # Ponto de entrada HTML
├── src/
│   ├── main.jsx          # Bootstrap do React
│   ├── App.jsx           # Componente principal / HUD / orquestração
│   ├── sortEngine.js     # Geração dos passos do Bubble Sort
│   ├── scene3d.js        # Cena Three.js (SortScene)
│   └── index.css         # Estilos do HUD e layout
├── vite.config.js        # Configuração do Vite
└── .eslintrc.cjs         # Configuração do ESLint
```

## Licença

Este projeto não possui licença definida.
