'use client'

import { useState } from 'react'

import { VirtualizedEntityList } from './virtualized-entity-list'

// Tipo de dado com muitas colunas
type User = {
  id: number
  name: string
  email: string
  phone: string
  department: string
  role: string
  status: string
  location: string
  startDate: string
  salary: string
}

// Gera dados mock
function generateUsers(count: number): User[] {
  const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance']
  const roles = ['Manager', 'Senior', 'Junior', 'Lead', 'Intern']
  const statuses = ['Active', 'Inactive', 'On Leave']
  const locations = [
    'São Paulo',
    'Rio de Janeiro',
    'Belo Horizonte',
    'Curitiba',
  ]

  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    phone: `(11) 9${String(Math.random()).slice(2, 10)}`,
    department: departments[i % departments.length],
    role: roles[i % roles.length],
    status: statuses[i % statuses.length],
    location: locations[i % locations.length],
    startDate: new Date(
      2020 + (i % 5),
      i % 12,
      (i % 28) + 1
    ).toLocaleDateString('pt-BR'),
    salary: `R$ ${(5000 + i * 100).toLocaleString('pt-BR')}`,
  }))
}

const users = generateUsers(100)

// Definição das colunas
const columns = [
  { key: 'id', label: 'ID', width: 'w-16' },
  { key: 'name', label: 'Nome', width: 'w-40' },
  { key: 'email', label: 'Email', width: 'w-56' },
  { key: 'phone', label: 'Telefone', width: 'w-40' },
  { key: 'department', label: 'Departamento', width: 'w-36' },
  { key: 'role', label: 'Cargo', width: 'w-28' },
  { key: 'status', label: 'Status', width: 'w-28' },
  { key: 'location', label: 'Localização', width: 'w-36' },
  { key: 'startDate', label: 'Data Início', width: 'w-32' },
  { key: 'salary', label: 'Salário', width: 'w-32' },
] as const

// Header da tabela
function TableHeader() {
  return (
    <div
      className="
        flex gap-2 border-b bg-gray-100 px-4 py-3 font-semibold text-gray-700
      "
    >
      {columns.map(col => (
        <span
          key={col.key}
          className={`
            ${col.width}
            shrink-0
          `}
        >
          {col.label}
        </span>
      ))}
    </div>
  )
}

// Footer da tabela
function TableFooter({ count }: { count: number }) {
  return (
    <div
      className="
        flex gap-2 border-t bg-gray-50 px-4 py-3 font-semibold text-gray-700
      "
    >
      <span className="w-16 shrink-0">Total:</span>
      <span className="w-40 shrink-0">{count} usuários</span>
      <span className="w-56 shrink-0" />
      <span className="w-40 shrink-0" />
      <span className="w-36 shrink-0" />
      <span className="w-28 shrink-0" />
      <span className="w-28 shrink-0" />
      <span className="w-36 shrink-0" />
      <span className="w-32 shrink-0" />
      <span className="w-32 shrink-0" />
    </div>
  )
}

// Row da tabela
function UserRow({ user }: { user: User }) {
  return (
    <div
      className="
        flex gap-2 border-b bg-white px-4 py-3 transition-colors
        hover:bg-gray-50
      "
    >
      <span className="w-16 shrink-0 text-gray-500">{user.id}</span>
      <span className="w-40 shrink-0 truncate font-medium">{user.name}</span>
      <span className="w-56 shrink-0 truncate text-blue-600">{user.email}</span>
      <span className="w-40 shrink-0">{user.phone}</span>
      <span className="w-36 shrink-0">{user.department}</span>
      <span className="w-28 shrink-0">{user.role}</span>
      <span className="w-28 shrink-0">
        <span
          className={`
            rounded-full px-2 py-1 text-xs
            ${
              user.status === 'Active'
                ? 'bg-green-100 text-green-700'
                : user.status === 'Inactive'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-yellow-100 text-yellow-700'
            }
          `}
        >
          {user.status}
        </span>
      </span>
      <span className="w-36 shrink-0">{user.location}</span>
      <span className="w-32 shrink-0">{user.startDate}</span>
      <span className="w-32 shrink-0 font-medium text-gray-700">
        {user.salary}
      </span>
    </div>
  )
}

export function HorizontalScrollExample() {
  const [horizontalScroll, setHorizontalScroll] = useState(true)

  return (
    <div className="mx-auto max-w-4xl p-4">
      <h1 className="mb-2 text-2xl font-bold">Exemplo de Scroll Horizontal</h1>
      <p className="mb-4 text-gray-600">
        Esta tabela tem 10 colunas. Redimensione a janela ou o container para
        ver o scroll horizontal em ação.
      </p>

      <label className="mb-4 flex items-center gap-2">
        <input
          type="checkbox"
          checked={horizontalScroll}
          onChange={e => setHorizontalScroll(e.target.checked)}
          className="size-4"
        />
        <span>horizontalScroll habilitado</span>
      </label>

      <VirtualizedEntityList<User>
        className="rounded-md border border-gray-300"
        items={users}
        renderItem={user => <UserRow user={user} />}
        getKey={user => user.id}
        header={<TableHeader />}
        footer={<TableFooter count={users.length} />}
        containerHeight={500}
        estimateSize={52}
        horizontalScroll={horizontalScroll}
        emptyView={<p className="text-gray-500">Nenhum usuário encontrado.</p>}
        endOfListView={
          <p className="py-4 text-center text-sm text-gray-400">
            Fim da lista - {users.length} usuários
          </p>
        }
      />

      <div className="mt-4 rounded-sm bg-gray-100 p-4 text-sm">
        <p className="font-semibold">Como funciona:</p>
        <ul className="mt-2 list-inside list-disc space-y-1 text-gray-600">
          <li>
            Com{' '}
            <code className="rounded-sm bg-gray-200 px-1">
              horizontalScroll=true
            </code>
            : O conteúdo expande para caber todas as colunas e scroll horizontal
            aparece
          </li>
          <li>
            Com{' '}
            <code className="rounded-sm bg-gray-200 px-1">
              horizontalScroll=false
            </code>
            : O conteúdo fica limitado à largura do container (colunas podem
            ficar cortadas)
          </li>
        </ul>
      </div>
    </div>
  )
}
