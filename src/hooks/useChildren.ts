import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import type { Child, ChildInsert } from '../types'

const STORAGE_KEY = 'fostercare_children'

export function useChildren() {
  const [children, setChildren] = useState<Child[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchChildren = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from('children')
        .select('*')
        .order('last_name')

      if (error) {
        setError(error.message)
      } else {
        setChildren(data || [])
      }
    } else {
      const stored = localStorage.getItem(STORAGE_KEY)
      setChildren(stored ? JSON.parse(stored) : [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchChildren()
  }, [fetchChildren])

  const saveToLocal = (data: Child[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    setChildren(data)
  }

  const addChild = async (child: ChildInsert): Promise<Child | null> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from('children')
        .insert(child)
        .select()
        .single()

      if (error) {
        setError(error.message)
        return null
      }
      setChildren((prev) => [...prev, data])
      return data
    } else {
      const newChild: Child = {
        id: crypto.randomUUID(),
        first_name: child.first_name,
        last_name: child.last_name,
        date_of_birth: child.date_of_birth,
        gender: child.gender,
        entry_date: child.entry_date,
        exit_date: child.exit_date ?? null,
        placement_type: child.placement_type,
        home_id: child.home_id ?? null,
        outcome: child.outcome ?? null,
        outcome_date: child.outcome_date ?? null,
        notes: child.notes ?? null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      saveToLocal([...children, newChild])
      return newChild
    }
  }

  const updateChild = async (id: string, updates: Partial<ChildInsert>): Promise<boolean> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from('children')
        .update(updates)
        .eq('id', id)

      if (error) {
        setError(error.message)
        return false
      }
      await fetchChildren()
      return true
    } else {
      const updated = children.map((c) =>
        c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c
      )
      saveToLocal(updated)
      return true
    }
  }

  const deleteChild = async (id: string): Promise<boolean> => {
    setError(null)

    if (isSupabaseConfigured()) {
      const { error } = await supabase.from('children').delete().eq('id', id)

      if (error) {
        setError(error.message)
        return false
      }
      setChildren((prev) => prev.filter((c) => c.id !== id))
      return true
    } else {
      saveToLocal(children.filter((c) => c.id !== id))
      return true
    }
  }

  return {
    children,
    loading,
    error,
    addChild,
    updateChild,
    deleteChild,
    refetch: fetchChildren,
  }
}
