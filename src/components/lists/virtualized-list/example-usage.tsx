'use client'

import { useInfiniteQuery } from '@tanstack/react-query'

import { VirtualizedEntityList } from './virtualized-entity-list'

// Exemplo de tipo de dado
type Post = {
  id: number
  title: string
  author: string
  createdAt: string
}

type PostsResponse = {
  posts: Post[]
  nextCursor: number | null
}

// Simulação de fetch de API
async function fetchPosts(cursor: number = 0): Promise<PostsResponse> {
  // Simula delay de rede
  await new Promise(r => setTimeout(r, 500))

  // Simula 100 posts no total, 10 por página
  const posts: Post[] = Array.from({ length: 10 }, (_, i) => ({
    id: cursor * 10 + i + 1,
    title: `Post #${cursor * 10 + i + 1}`,
    author: `Autor ${((cursor * 10 + i) % 5) + 1}`,
    createdAt: new Date().toISOString(),
  }))

  return {
    posts,
    nextCursor: cursor < 9 ? cursor + 1 : null, // 10 páginas no total
  }
}

// Componente de card para renderizar cada post
function PostCard({ post }: { post: Post }) {
  return (
    <div
      className="
        flex w-full gap-2 border-b bg-white p-4 transition-colors
        hover:bg-gray-50
      "
    >
      <span className="flex-1 truncate font-semibold">{post.title}</span>
      <span className="w-32 text-sm text-gray-600">{post.author}</span>
      <span className="w-24 text-sm text-gray-400">
        {new Date(post.createdAt).toLocaleDateString('pt-BR')}
      </span>
    </div>
  )
}

// Exemplo de uso do VirtualizedEntityList
export function PostsListExample() {
  const { data, status, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey: ['posts'],
      queryFn: ({ pageParam }) => fetchPosts(pageParam),
      getNextPageParam: lastPage => lastPage.nextCursor,
      initialPageParam: 0,
    })

  // Flatten de todas as páginas em um único array
  const allPosts = data?.pages.flatMap(page => page.posts) ?? []

  return (
    <div className="w-full p-4">
      <h1 className="mb-4 text-2xl font-bold">Lista de Posts</h1>

      <VirtualizedEntityList<Post>
        className="w-full"
        header={
          <div className="flex gap-2 border-b bg-gray-100 p-4 font-semibold">
            <span className="flex-1">Título</span>
            <span className="w-32">Autor</span>
            <span className="w-24">Data</span>
          </div>
        }
        items={allPosts}
        renderItem={post => <PostCard post={post} />}
        getKey={post => post.id}
        containerHeight={600}
        estimateSize={62}
        overscan={3}
        isLoading={status === 'pending'}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={fetchNextPage}
        emptyView={<p className="text-gray-500">Nenhum post encontrado.</p>}
        loadingView={<p className="text-gray-500">Carregando posts...</p>}
        loadingMoreView={
          <div className="flex items-center gap-2">
            <div
              className="
                size-4 animate-spin rounded-full border-2 border-blue-500
                border-t-transparent
              "
            />
            <span className="text-gray-500">Carregando mais posts...</span>
          </div>
        }
        endOfListView={
          <p className="text-sm text-gray-400">Você chegou ao final da lista</p>
        }
      />
    </div>
  )
}
