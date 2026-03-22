import { Link } from 'react-router-dom'

type EntityLinkItem = {
  id: number
  name: string
}

type EntityLinkListProps = {
  items: EntityLinkItem[]
  to: (item: EntityLinkItem) => string
  emptyLabel?: string
}

export function EntityLinkList({ items, to, emptyLabel = '—' }: EntityLinkListProps) {
  if (!items.length) {
    return <p className="muted-text">{emptyLabel}</p>
  }

  return (
    <ul className="bullet-list linked-list">
      {items.map((item) => (
        <li key={item.id}>
          <Link to={to(item)} className="text-link">
            {item.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
