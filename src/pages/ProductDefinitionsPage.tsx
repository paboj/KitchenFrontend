import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, productDefinitionsApi } from '../api/client'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  UNIT_LABELS,
  UNIT_TYPES,
  type Category,
  type ProductDefinition,
  type UnitType,
} from '../api/types'
import { Modal } from '../components/Modal'

interface FormState {
  name: string
  unit: UnitType
  category: Category
}

const emptyForm: FormState = { name: '', unit: 'Unspecified', category: 'Unspecified' }

const CATEGORY_GROUPS: { category: Category; title: string }[] = [
  { category: 'Dairy', title: 'Nabiał' },
  { category: 'Meat', title: 'Mięso' },
  { category: 'Vegetables', title: 'Warzywa' },
  { category: 'DryGoods', title: 'Sypkie' },
  { category: 'Spices', title: 'Przyprawy' },
  { category: 'Other', title: 'Inne' },
  { category: 'Unspecified', title: 'Nieskategoryzowane' },
]

export function ProductDefinitionsPage() {
  const [items, setItems] = useState<ProductDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingName, setEditingName] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await productDefinitionsApi.getAll()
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
    setEditingName(null)
    setForm(emptyForm)
    setFormError(null)
    setModalOpen(true)
  }

  function openEditModal(item: ProductDefinition) {
    setEditingName(item.name.value)
    setForm({ name: item.name.value, unit: item.unit, category: item.category })
    setFormError(null)
    setModalOpen(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      if (editingName) {
        await productDefinitionsApi.update(editingName, {
          unit: form.unit,
          category: form.category,
        })
      } else {
        await productDefinitionsApi.create({
          name: form.name,
          unit: form.unit,
          category: form.category,
        })
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Nie udało się zapisać.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(name: string) {
    if (!confirm(`Usunąć definicję produktu „${name}”?`)) return
    try {
      await productDefinitionsApi.delete(name)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się usunąć.')
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Katalog produktów</h1>
        <button type="button" className="primary-button" onClick={openCreateModal}>
          + Dodaj definicję
        </button>
      </div>

      {error && <p className="error-banner">{error}</p>}

      {loading ? (
        <p>Ładowanie…</p>
      ) : items.length === 0 ? (
        <p className="empty-state">Brak definicji produktów.</p>
      ) : (
        CATEGORY_GROUPS.map((group) => {
          const groupItems = items.filter((item) => item.category === group.category)
          return (
            <section key={group.category} className="section">
              <h2 className="section-title">{group.title}</h2>
              {groupItems.length === 0 ? (
                <p className="empty-state">Brak pozycji.</p>
              ) : (
                <table className="data-table product-table">
                  <thead>
                    <tr>
                      <th>Nazwa</th>
                      <th>Jednostka</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupItems.map((item) => (
                      <tr key={item.name.value}>
                        <td>{item.name.value}</td>
                        <td>{UNIT_LABELS[item.unit]}</td>
                        <td className="actions-cell">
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
                            onClick={() => handleDelete(item.name.value)}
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
          title={editingName ? `Edytuj: ${editingName}` : 'Nowa definicja produktu'}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit} className="form">
            {!editingName && (
              <label className="field">
                <span>Nazwa</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="np. Mleko"
                />
              </label>
            )}
            <label className="field">
              <span>Jednostka</span>
              <select
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value as UnitType })}
              >
                {UNIT_TYPES.map((unit) => (
                  <option key={unit} value={unit}>
                    {UNIT_LABELS[unit]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Kategoria</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABELS[category]}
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
    </div>
  )
}
