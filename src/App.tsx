import { useState } from 'react'
import { ProductDefinitionsPage } from './pages/ProductDefinitionsPage'
import { StockItemsPage } from './pages/StockItemsPage'

type Tab = 'stock' | 'catalog'

function App() {
  const [tab, setTab] = useState<Tab>('stock')

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">🍽️ Kitchen</h1>
        <nav className="tabs">
          <button
            type="button"
            className={tab === 'stock' ? 'tab active' : 'tab'}
            onClick={() => setTab('stock')}
          >
            Zapasy
          </button>
          <button
            type="button"
            className={tab === 'catalog' ? 'tab active' : 'tab'}
            onClick={() => setTab('catalog')}
          >
            Katalog produktów
          </button>
        </nav>
      </header>

      <main className="app-main">
        {tab === 'stock' ? <StockItemsPage /> : <ProductDefinitionsPage />}
      </main>
    </div>
  )
}

export default App
