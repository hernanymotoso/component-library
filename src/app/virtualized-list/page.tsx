import { HorizontalScrollExample } from '@/components/lists/virtualized-list/example-horizontal-scroll'
import { PostsListExample } from '@/components/lists/virtualized-list/example-usage'

export default function VirtualizedList() {
  return (
    <div>
      <PostsListExample />
      <HorizontalScrollExample />
    </div>
  )
}
