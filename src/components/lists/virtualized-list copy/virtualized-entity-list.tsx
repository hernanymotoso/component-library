'use client'

import { cn } from '@/shared/utils/tailwind'
import { useVirtualizer } from '@tanstack/react-virtual'
import React from 'react'

type VirtualizedEntityListProps<T> = {
  items: T[]
  renderItem: (item: T, index: number) => React.ReactNode
  getKey?: (item: T, index: number) => string | number
  className?: string
  emptyView?: React.ReactNode
  containerHeight?: number | string
  estimateSize?: number
  overscan?: number
  isLoading?: boolean
  hasNextPage?: boolean
  isFetchingNextPage?: boolean
  onLoadMore?: () => void
  loadingView?: React.ReactNode
  loadingMoreView?: React.ReactNode
  endOfListView?: React.ReactNode
  header?: React.ReactNode
  /** Rodapé fixo abaixo da lista (ex: totais, resumo) */
  footer?: React.ReactNode
  /** Habilita scroll horizontal automático quando o conteúdo exceder o container */
  horizontalScroll?: boolean
  /** Classe CSS para customizar o estilo da scrollbar (default: 'custom-scrollbar') */
  scrollbarClassName?: string
}

export function VirtualizedEntityList<T>({
  items,
  renderItem,
  getKey,
  className,
  emptyView,
  containerHeight = 500,
  estimateSize = 80,
  overscan = 5,
  isLoading = false,
  hasNextPage = false,
  isFetchingNextPage = false,
  onLoadMore,
  loadingView,
  loadingMoreView,
  endOfListView,
  header,
  footer,
  horizontalScroll = false,
  scrollbarClassName = 'custom-scrollbar',
}: VirtualizedEntityListProps<T>) {
  const parentRef = React.useRef<HTMLDivElement>(null)

  // Adiciona +1 ao count para a footer row (loading more ou end of list)
  const showFooterRow = hasNextPage || endOfListView
  const totalCount = showFooterRow ? items.length + 1 : items.length

  const rowVirtualizer = useVirtualizer({
    count: totalCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  })

  // Detecta quando o usuário chegou ao final para carregar mais
  React.useEffect(() => {
    const [lastItem] = [...rowVirtualizer.getVirtualItems()].reverse()

    if (!lastItem || !onLoadMore) return

    // Se o último item visível é o último do array e existe próxima página
    if (
      lastItem.index >= items.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      onLoadMore()
    }
  }, [
    hasNextPage,
    onLoadMore,
    items.length,
    isFetchingNextPage,
    rowVirtualizer.getVirtualItems(),
  ])

  // Estado de loading inicial
  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        {loadingView ?? <p>Carregando...</p>}
      </div>
    )
  }

  // Lista vazia
  if (items.length === 0 && emptyView) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="mx-auto max-w-sm">{emptyView}</div>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <div
        ref={parentRef}
        className={cn('overflow-auto', scrollbarClassName)}
        style={{
          height:
            typeof containerHeight === 'number'
              ? `${containerHeight}px`
              : containerHeight,
        }}
      >
        <div
          style={{
            width: horizontalScroll ? 'max-content' : '100%',
            minWidth: horizontalScroll ? '100%' : undefined,
          }}
        >
          {header && <div className="sticky top-0 z-10">{header}</div>}
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map(virtualRow => {
              const isFooterRow = virtualRow.index > items.length - 1
              const item = items[virtualRow.index]

              return (
                <div
                  key={
                    isFooterRow
                      ? 'loader-row'
                      : getKey
                        ? getKey(item, virtualRow.index)
                        : virtualRow.index
                  }
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {isFooterRow ? (
                    <div className="flex h-full items-center justify-center">
                      {hasNextPage
                        ? (loadingMoreView ?? <p>Carregando mais...</p>)
                        : (endOfListView ?? null)}
                    </div>
                  ) : (
                    renderItem(item, virtualRow.index)
                  )}
                </div>
              )
            })}
          </div>
          {footer && <div className="sticky bottom-0 z-10">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
