import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import type { Home, HomeInsert } from '../types'

const STORAGE_KEY = 'fostercare_homes'

export function useHomes() {
  const [homes, setHomes] = useState<Home[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHomes = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from('homes')
        .select('*')
        .order('home_name')

      if (error) {
        setError(error.message)
      } else {
        setHomes(data || [])
      }
    } else {
      const stored = localStorage.getItem(STORAGE_KEY)
      setHomes(stored ? JSON.parse(stored) : [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHomes()
  }, [fetchHomes])

  const saveToLocal = (data: Home[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    setHomes(data)
  }

  const addHome = async (home: HomeInsert): Promise<Home | null> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from('homes')
        .insert(home)
        .select()
        .single()

      if (error) {
        setError(error.message)
        return null
      }
      setHomes((prev) => [...prev, data])
      return data
    } else {
      const newHome: Home = {
        id: crypto.randomUUID(),
        home_name: home.home_name,
        home_type: home.home_type,
        is_active: home.is_active ?? true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      saveToLocal([...homes, newHome])
      return newHome
    }
  }

  const updateHome = async (id: string, updates: Partial<HomeInsert>): Promise<boolean> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from('homes')
        .update(updates)
        .eq('id', id)

      if (error) {
        setError(error.message)
        return false
      }
      await fetchHomes()
      return true
    } else {
      const updated = homes.map((h) =>
        h.id === id ? { ...h, ...updates, updated_at: new Date().toISOString() } : h
      )
      saveToLocal(updated)
      return true
    }
  }

  const deleteHome = async (id: string): Promise<boolean> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { error } = await supabase.from('homes').delete().eq('id', id)

      if (error) {
        setError(error.message)
        return false
      }
      setHomes((prev) => prev.filter((h) => h.id !== id))
      return true
    } else {
      saveToLocal(homes.filter((h) => h.id !== id))
      return true
    }
  }

  return {
    homes,
    loading,
    error,
    addHome,
    updateHome,
    deleteHome,
    refetch: fetchHomes,
  }
}
