import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import type { Adult, AdultInsert } from '../types'

const STORAGE_KEY = 'fostercare_adults'

export function useAdults() {
  const [adults, setAdults] = useState<Adult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAdults = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from('adults')
        .select('*')
        .order('last_name')

      if (error) {
        setError(error.message)
      } else {
        setAdults(data || [])
      }
    } else {
      const stored = localStorage.getItem(STORAGE_KEY)
      setAdults(stored ? JSON.parse(stored) : [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAdults()
  }, [fetchAdults])

  const saveToLocal = (data: Adult[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    setAdults(data)
  }

  const addAdult = async (adult: AdultInsert): Promise<Adult | null> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from('adults')
        .insert(adult)
        .select()
        .single()

      if (error) {
        setError(error.message)
        return null
      }
      setAdults((prev) => [...prev, data])
      return data
    } else {
      const newAdult: Adult = {
        id: crypto.randomUUID(),
        first_name: adult.first_name,
        last_name: adult.last_name,
        date_of_birth: adult.date_of_birth,
        gender: adult.gender,
        is_foster_mother_with_young_children: adult.is_foster_mother_with_young_children ?? false,
        is_single_head_of_household: adult.is_single_head_of_household ?? false,
        is_below_poverty_level: adult.is_below_poverty_level ?? false,
        home_id: adult.home_id ?? null,
        entry_date: adult.entry_date,
        exit_date: adult.exit_date ?? null,
        notes: adult.notes ?? null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      saveToLocal([...adults, newAdult])
      return newAdult
    }
  }

  const updateAdult = async (id: string, updates: Partial<AdultInsert>): Promise<boolean> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from('adults')
        .update(updates)
        .eq('id', id)

      if (error) {
        setError(error.message)
        return false
      }
      await fetchAdults()
      return true
    } else {
      const updated = adults.map((a) =>
        a.id === id ? { ...a, ...updates, updated_at: new Date().toISOString() } : a
      )
      saveToLocal(updated)
      return true
    }
  }

  const deleteAdult = async (id: string): Promise<boolean> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { error } = await supabase.from('adults').delete().eq('id', id)

      if (error) {
        setError(error.message)
        return false
      }
      setAdults((prev) => prev.filter((a) => a.id !== id))
      return true
    } else {
      saveToLocal(adults.filter((a) => a.id !== id))
      return true
    }
  }

  return {
    adults,
    loading,
    error,
    addAdult,
    updateAdult,
    deleteAdult,
    refetch: fetchAdults,
  }
}
