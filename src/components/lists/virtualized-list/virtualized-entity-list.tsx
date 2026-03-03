'use client'

import { cn } from '@/shared/utils/tailwind'
import { useVirtualizer } from '@tanstack/react-virtual'
import React from 'react'

const PAGE_SIZE_OPTIONS = [10, 20, 40, 100] as const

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
  loadingView?: React.ReactNode
  header?: React.ReactNode
  /** Rodapé fixo abaixo da lista (ex: totais, resumo) */
  footer?: React.ReactNode
  /** Habilita scroll horizontal automático quando o conteúdo exceder o container */
  horizontalScroll?: boolean
  /** Classe CSS para customizar o estilo da scrollbar (default: 'custom-scrollbar') */
  scrollbarClassName?: string
  /** Paginação */
  totalItems: number
  page: number
  onPageChange: (page: number) => void
  pageSize: number
  onPageSizeChange: (size: number) => void
}

function ChevronLeft() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 12L6 8L10 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 4L10 8L6 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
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
  loadingView,
  header,
  footer,
  horizontalScroll = false,
  scrollbarClassName = 'custom-scrollbar',
  totalItems,
  page,
  onPageChange,
  pageSize,
  onPageSizeChange,
}: VirtualizedEntityListProps<T>) {
  const parentRef = React.useRef<HTMLDivElement>(null)

  const totalPages = Math.ceil(totalItems / pageSize)

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
  })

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
              const item = items[virtualRow.index]

              return (
                <div
                  key={
                    getKey ? getKey(item, virtualRow.index) : virtualRow.index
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
                  {renderItem(item, virtualRow.index)}
                </div>
              )
            })}
          </div>
          {footer && <div className="sticky bottom-0 z-10">{footer}</div>}
        </div>
      </div>

      {/* Paginação */}
      <div className="flex items-center justify-between border-t px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Itens por página:</span>
          <select
            value={pageSize}
            onChange={e => {
              onPageSizeChange(Number(e.target.value))
              onPageChange(1)
            }}
            className="rounded-sm border border-gray-300 px-2 py-1 text-sm"
          >
            {PAGE_SIZE_OPTIONS.map(size => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="
              rounded-sm p-1 text-gray-600
              hover:bg-gray-100
              disabled:opacity-40
            "
            aria-label="Página anterior"
          >
            <ChevronLeft />
          </button>
          <span className="min-w-8 text-center text-sm">{page}</span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="
              rounded-sm p-1 text-gray-600
              hover:bg-gray-100
              disabled:opacity-40
            "
            aria-label="Próxima página"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  )
}
