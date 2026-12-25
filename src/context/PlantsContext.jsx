import { createContext, useCallback, useContext, useMemo } from 'react'
import { plants as defaultPlants } from '../data/data.js'
import useLocalStorage from '../hooks/useLocalStorage.js'

// Holds the live plant list. It starts from data.js, and plants the owner
// adds from the Admin Dashboard are stored with useLocalStorage, so they
// survive a refresh and appear on every public page straight away.
const PlantsContext = createContext(null)

const defaultsById = new Map(defaultPlants.map((plant) => [plant.id, plant]))

export function PlantsProvider({ children }) {
  const [stored, setStored] = useLocalStorage('sabzbagh-plants', defaultPlants)

  // Plants saved by an older version may miss the newer stock/rating
  // fields, so they are filled in from data.js when the list is read.
  const plants = useMemo(
    () =>
      stored.map((plant) => {
        const base = defaultsById.get(plant.id)
        return {
          ...(base || {}),
          ...plant,
          stock: plant.stock ?? base?.stock ?? 10,
          rating: plant.rating ?? base?.rating ?? 4.5,
          salePrice: plant.salePrice ?? base?.salePrice,
        }
      }),
    [stored],
  )

  const addPlant = useCallback(
    (plant) => {
      setStored((prev) => {
        const nextId = prev.length > 0 ? Math.max(...prev.map((p) => p.id)) + 1 : 1
        return [...prev, { stock: 10, rating: 4.5, ...plant, id: nextId }]
      })
    },
    [setStored],
  )

  const updatePlant = useCallback(
    (id, patch) => {
      setStored((prev) => prev.map((plant) => (plant.id === id ? { ...plant, ...patch } : plant)))
    },
    [setStored],
  )

  const removePlant = useCallback(
    (id) => {
      setStored((prev) => prev.filter((plant) => plant.id !== id))
    },
    [setStored],
  )

  const resetPlants = useCallback(() => {
    setStored(defaultPlants)
  }, [setStored])

  const value = useMemo(
    () => ({ plants, addPlant, updatePlant, removePlant, resetPlants }),
    [plants, addPlant, updatePlant, removePlant, resetPlants],
  )

  return <PlantsContext.Provider value={value}>{children}</PlantsContext.Provider>
}

export function usePlants() {
  return useContext(PlantsContext)
}
