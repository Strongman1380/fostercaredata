import { useState } from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { HomeForm } from '../forms/HomeForm'
import type { Home, HomeInsert } from '../../types'

interface HomesTableProps {
  homes: Home[]
  loading: boolean
  onAdd: (home: HomeInsert) => Promise<Home | null>
  onUpdate: (id: string, home: Partial<HomeInsert>) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
}

export function HomesTable({ homes, loading, onAdd, onUpdate, onDelete }: HomesTableProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingHome, setEditingHome] = useState<Home | undefined>()

  const handleAdd = async (data: HomeInsert) => {
    await onAdd(data)
    setIsDialogOpen(false)
  }

  const handleUpdate = async (data: HomeInsert) => {
    if (editingHome) {
      await onUpdate(editingHome.id, data)
      setEditingHome(undefined)
      setIsDialogOpen(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this home?')) {
      await onDelete(id)
    }
  }

  const openEdit = (home: Home) => {
    setEditingHome(home)
    setIsDialogOpen(true)
  }

  const openAdd = () => {
    setEditingHome(undefined)
    setIsDialogOpen(true)
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'foster': return 'Foster'
      case 'kinship': return 'Kinship'
      case 'relative': return 'Relative'
      default: return type
    }
  }

  const getTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'foster': return 'bg-blue-100 text-blue-800'
      case 'kinship': return 'bg-purple-100 text-purple-800'
      case 'relative': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading homes...</div>
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Foster Homes</CardTitle>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Add Home
        </Button>
      </CardHeader>
      <CardContent>
        {homes.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No homes added yet. Click "Add Home" to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Home Name</th>
                  <th className="text-left py-3 px-4 font-medium">Type</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {homes.map((home) => (
                  <tr key={home.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{home.home_name}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadgeClass(home.home_type)}`}>
                        {getTypeLabel(home.home_type)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${home.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {home.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(home)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(home.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingHome ? 'Edit Home' : 'Add New Home'}</DialogTitle>
              <DialogDescription>Enter details for the foster, kinship, or relative home.</DialogDescription>
            </DialogHeader>
            <HomeForm
              home={editingHome}
              onSubmit={editingHome ? handleUpdate : handleAdd}
              onCancel={() => setIsDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
