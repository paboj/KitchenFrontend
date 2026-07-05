import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, stockItemsApi } from '../api/client'
import {
  CATEGORY_LABELS,
  LOCATION_BY_INDEX,
  LOCATION_LABELS,
  STORAGE_LOCATIONS,
  UNIT_LABELS,
  type StockItem,
  type StorageLocation,
} from '../api/types'
import { Modal } from '../components/Modal'

interface FormState {
  name: string
  amount: string
  location: StorageLocation
}

const emptyForm: FormState = { name: '', amount: '0', location: 'Unspecified' }

const LOCATION_GROUPS: { location: StorageLocation; title: string }[] = [
  { location: 'Fridge', title: 'Lodówka' },
  { location: 'Pantry', title: 'Szafki' },
  { location: 'Freezer', title: 'Zamrażarka' },
  { location: 'Unspecified', title: 'Nieskategoryzowane' },
]

export function StockItemsPage() {
  const [items, setItems] = useState<StockItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [detailsItem, setDetailsItem] = useState<StockItem | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await stockItemsApi.getAll()
      setItems(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać danych.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function openCreateModal() {
    setEditingId(null)
    setForm(emptyForm)
    setFormError(null)
    setModalOpen(true)
  }

  function openEditModal(item: StockItem) {
    setEditingId(item.id.value)
    setForm({
      name: item.name.value,
      amount: String(item.amount),
      location: LOCATION_BY_INDEX[item.location] ?? 'Unspecified',
    })
    setFormError(null)
    setModalOpen(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    const amount = Number(form.amount)
    try {
      if (editingId) {
        await stockItemsApi.update(editingId, {
          name: form.name,
          amount,
          location: form.location,
        })
      } else {
        await stockItemsApi.create({ name: form.name, amount, location: form.location })
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Nie udało się zapisać.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item: StockItem) {
    if (!confirm(`Usunąć pozycję „${item.name.value}” z zapasów?`)) return
    try {
      await stockItemsApi.delete(item.id.value)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się usunąć.')
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Zapasy</h1>
        <button type="button" className="primary-button" onClick={openCreateModal}>
          + Dodaj pozycję
        </button>
      </div>

      {error && <p className="error-banner">{error}</p>}

      {loading ? (
        <p>Ładowanie…</p>
      ) : items.length === 0 ? (
        <p className="empty-state">Brak pozycji w zapasach.</p>
      ) : (
        LOCATION_GROUPS.map((group) => {
          const groupItems = items.filter(
            (item) => (LOCATION_BY_INDEX[item.location] ?? 'Unspecified') === group.location,
          )
          return (
            <section key={group.location} className="section">
              <h2 className="section-title">{group.title}</h2>
              {groupItems.length === 0 ? (
                <p className="empty-state">Brak pozycji.</p>
              ) : (
                <table className="data-table stock-table">
                  <thead>
                    <tr>
                      <th>Nazwa</th>
                      <th>Ilość</th>
                      <th>Jednostka</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupItems.map((item) => (
                      <tr key={item.id.value}>
                        <td>{item.name.value}</td>
                        <td>{item.amount}</td>
                        <td>{item.type ? UNIT_LABELS[item.type.unit] : '—'}</td>
                        <td className="actions-cell">
                          <button
                            type="button"
                            className="link-button"
                            onClick={() => setDetailsItem(item)}
                          >
                            Szczegóły
                          </button>
                          <button
                            type="button"
                            className="link-button"
                            onClick={() => openEditModal(item)}
                          >
                            Edytuj
                          </button>
                          <button
                            type="button"
                            className="link-button danger"
                            onClick={() => handleDelete(item)}
                          >
                            Usuń
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          )
        })
      )}

      {modalOpen && (
        <Modal
          title={editingId ? 'Edytuj pozycję' : 'Nowa pozycja w zapasach'}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit} className="form">
            <label className="field">
              <span>Nazwa</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="np. Mleko"
              />
            </label>
            <label className="field">
              <span>Ilość</span>
              <input
                required
                type="number"
                step="any"
                min="0"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Lokalizacja</span>
              <select
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value as StorageLocation })}
              >
                {STORAGE_LOCATIONS.map((location) => (
                  <option key={location} value={location}>
                    {LOCATION_LABELS[location]}
                  </option>
                ))}
              </select>
            </label>

            {formError && <p className="error-banner">{formError}</p>}

            <div className="form-actions">
              <button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>
                Anuluj
              </button>
              <button type="submit" className="primary-button" disabled={saving}>
                {saving ? 'Zapisywanie…' : 'Zapisz'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {detailsItem && (
        <Modal title={`Szczegóły: ${detailsItem.name.value}`} onClose={() => setDetailsItem(null)}>
          <div className="details-list">
            <div className="detail-row">
              <span>Ilość</span>
              <span>{detailsItem.amount}</span>
            </div>
            <div className="detail-row">
              <span>Lokalizacja</span>
              <span>{LOCATION_LABELS[LOCATION_BY_INDEX[detailsItem.location] ?? 'Unspecified']}</span>
            </div>
            <div className="detail-row">
              <span>Typ produktu</span>
              <span>{detailsItem.typeName?.value ?? '—'}</span>
            </div>
            {detailsItem.type ? (
              <>
                <div className="detail-row">
                  <span>Jednostka</span>
                  <span>{UNIT_LABELS[detailsItem.type.unit]}</span>
                </div>
                <div className="detail-row">
                  <span>Kategoria</span>
                  <span>{CATEGORY_LABELS[detailsItem.type.category]}</span>
                </div>
              </>
            ) : (
              <p className="empty-state">Brak zdefiniowanej definicji produktu dla tej nazwy.</p>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="secondary-button" onClick={() => setDetailsItem(null)}>
              Zamknij
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
