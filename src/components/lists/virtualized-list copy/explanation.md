# VirtualizedList Component

Este componente implementa uma **lista virtualizada com scroll infinito**, combinando duas bibliotecas do TanStack:

- `@tanstack/react-query` - para gerenciamento de dados e paginação infinita
- `@tanstack/react-virtual` - para virtualização da lista

## O que é Virtualização?

Virtualização é uma técnica de otimização onde apenas os itens **visíveis na tela** são renderizados no DOM. Em uma lista de 10.000 itens, apenas ~15-20 elementos existem no DOM de cada vez.

**Benefícios:**

- Reduz drasticamente o uso de memória
- Melhora a performance de scroll
- Permite listas com milhares de itens sem lag

---

## useInfiniteQuery - Paginação Infinita

### O que é?

O `useInfiniteQuery` é um hook do TanStack Query projetado para **carregar dados em páginas sequenciais**. Diferente do `useQuery` que busca dados uma vez, ele mantém um histórico de todas as páginas carregadas.

### Estrutura de dados

```typescript
data = {
  pages: [
    { rows: ['Item 0', 'Item 1', ...], nextOffset: 1 },  // Página 0
    { rows: ['Item 10', 'Item 11', ...], nextOffset: 2 }, // Página 1
    { rows: ['Item 20', 'Item 21', ...], nextOffset: 3 }, // Página 2
  ],
  pageParams: [0, 1, 2]  // Parâmetros usados em cada página
}
```

### Configuração no componente

```typescript
const {
  status, // 'pending' | 'error' | 'success'
  data, // Objeto com pages[] e pageParams[]
  error, // Erro se status === 'error'
  isFetching, // true durante qualquer fetch
  isFetchingNextPage, // true apenas ao carregar próxima página
  fetchNextPage, // Função para carregar próxima página
  hasNextPage, // true se existem mais páginas
} = useInfiniteQuery({
  queryKey: ['projects'],
  queryFn: ctx => fetchServerPage(10, ctx.pageParam),
  getNextPageParam: lastGroup => lastGroup.nextOffset,
  initialPageParam: 0,
})
```

### Parâmetros obrigatórios

| Parâmetro          | Descrição                                                        |
| ------------------ | ---------------------------------------------------------------- |
| `queryKey`         | Identificador único para cache. Usado para invalidação e refetch |
| `queryFn`          | Função assíncrona que busca os dados. Recebe `ctx.pageParam`     |
| `initialPageParam` | Valor inicial do pageParam (primeira página)                     |
| `getNextPageParam` | Extrai o parâmetro da próxima página da última resposta          |

### Fluxo de execução

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Componente monta                                         │
│    ↓                                                        │
│ 2. queryFn(ctx) executa com ctx.pageParam = 0              │
│    ↓                                                        │
│ 3. API retorna { rows: [...], nextOffset: 1 }              │
│    ↓                                                        │
│ 4. getNextPageParam(lastPage) retorna 1                    │
│    → hasNextPage = true                                     │
│    ↓                                                        │
│ 5. Usuário scrolla até o final                             │
│    ↓                                                        │
│ 6. fetchNextPage() é chamado                               │
│    ↓                                                        │
│ 7. queryFn(ctx) executa com ctx.pageParam = 1              │
│    ↓                                                        │
│ 8. Nova página é adicionada a data.pages[]                 │
│    ↓                                                        │
│ 9. Repete até getNextPageParam retornar undefined          │
│    → hasNextPage = false                                    │
└─────────────────────────────────────────────────────────────┘
```

### Quando hasNextPage é false?

Quando `getNextPageParam` retorna `undefined` ou `null`, indicando que não há mais dados.

---

## useVirtualizer - Virtualização da Lista

### O que é?

O `useVirtualizer` do TanStack Virtual calcula quais itens estão visíveis na viewport e retorna apenas esses para renderização.

### Configuração no componente

```typescript
const rowVirtualizer = useVirtualizer({
  count: hasNextPage ? allRows.length + 1 : allRows.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 50, // altura estimada de cada item em pixels
  overscan: 5, // itens extras renderizados fora da viewport
})
```

### Parâmetros

| Parâmetro          | Descrição                                               |
| ------------------ | ------------------------------------------------------- |
| `count`            | Total de itens (incluindo loader row se hasNextPage)    |
| `getScrollElement` | Função que retorna o elemento com scroll                |
| `estimateSize`     | Altura estimada de cada item (pode ser dinâmica)        |
| `overscan`         | Itens extras acima/abaixo da viewport para scroll suave |

### Valores retornados

| Método/Propriedade  | Descrição                        |
| ------------------- | -------------------------------- |
| `getVirtualItems()` | Array de itens virtuais visíveis |
| `getTotalSize()`    | Altura total calculada da lista  |

### Estrutura de um Virtual Item

```typescript
{
  index: 5,      // índice no array original
  start: 250,    // posição Y do topo (em pixels)
  size: 50,      // altura do item
  end: 300,      // posição Y do fim
  key: 5,        // chave única
}
```

---

## Como o componente funciona

### 1. Flatten das páginas

```typescript
const allRows = data ? data.pages.flatMap(d => d.rows) : []
```

Transforma:

```
pages: [
  { rows: ['A', 'B'] },
  { rows: ['C', 'D'] }
]
```

Em:

```
allRows: ['A', 'B', 'C', 'D']
```

### 2. Detecção de scroll para carregar mais

```typescript
React.useEffect(() => {
  const [lastItem] = [...rowVirtualizer.getVirtualItems()].reverse()

  if (!lastItem) return

  // Se o último item visível é o último do array E existe próxima página
  if (
    lastItem.index >= allRows.length - 1 &&
    hasNextPage &&
    !isFetchingNextPage
  ) {
    fetchNextPage() // Carrega próxima página automaticamente
  }
}, [
  hasNextPage,
  fetchNextPage,
  allRows.length,
  isFetchingNextPage,
  rowVirtualizer.getVirtualItems(),
])
```

### 3. Estrutura do DOM virtualizado

```jsx
<div ref={parentRef} style={{ height: '500px', overflow: 'auto' }}>
  {/* Container com altura total calculada */}
  <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
    {/* Apenas itens visíveis são renderizados */}
    {rowVirtualizer.getVirtualItems().map(virtualRow => (
      <div
        key={virtualRow.index}
        style={{
          position: 'absolute',
          top: 0,
          transform: `translateY(${virtualRow.start}px)`, // Posiciona via transform
          height: virtualRow.size,
        }}
      >
        {/* Conteúdo do item */}
      </div>
    ))}
  </div>
</div>
```

### 4. Loader Row

O componente adiciona uma "loader row" extra quando `hasNextPage` é true:

```typescript
count: hasNextPage ? allRows.length + 1 : allRows.length
```

Essa row extra aparece no final e exibe "Loading more..." ou "Nothing more to load":

```typescript
const isLoaderRow = virtualRow.index > allRows.length - 1

{
  isLoaderRow
    ? hasNextPage
      ? 'Loading more...'
      : 'Nothing more to load'
    : post
}
```

---

## Diagrama visual

```
┌────────────────────────────────────────┐
│         Viewport (500px height)        │
│  ┌──────────────────────────────────┐  │
│  │  ████████████████████████████    │  │ ← Itens renderizados
│  │  Item 5                          │  │
│  │  ────────────────────────────    │  │
│  │  Item 6                          │  │
│  │  ────────────────────────────    │  │
│  │  Item 7                          │  │
│  │  ────────────────────────────    │  │
│  │  Item 8                          │  │
│  │  ────────────────────────────    │  │
│  │  Item 9                          │  │
│  │  ────────────────────────────    │  │
│  │  Item 10                         │  │
│  │  ────────────────────────────    │  │
│  │  Loading more...                 │  │ ← Loader row (trigger)
│  └──────────────────────────────────┘  │
└────────────────────────────────────────┘

Items 0-4: Não renderizados (acima da viewport)
Items 5-10: Renderizados + overscan
Items 11+: Não existem ainda (serão carregados)

Container interno tem height: getTotalSize() para
simular o tamanho total da lista e permitir scroll.
```

---

## Resumo das tecnologias

| Biblioteca                | Responsabilidade                           |
| ------------------------- | ------------------------------------------ |
| `@tanstack/react-query`   | Fetch, cache, paginação infinita           |
| `@tanstack/react-virtual` | Virtualização, performance de renderização |

A combinação dessas duas bibliotecas permite criar listas com **milhares de itens** que carregam sob demanda e mantêm **60fps** durante o scroll.
