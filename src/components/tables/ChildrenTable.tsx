import { useState } from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { ChildForm } from '../forms/ChildForm'
import { formatDate, calculateAge } from '../../lib/utils'
import type { Child, ChildInsert, Home } from '../../types'

interface ChildrenTableProps {
  children: Child[]
  homes: Home[]
  loading: boolean
  onAdd: (child: ChildInsert) => Promise<Child | null>
  onUpdate: (id: string, child: Partial<ChildInsert>) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
}

export function ChildrenTable({ children, homes, loading, onAdd, onUpdate, onDelete }: ChildrenTableProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingChild, setEditingChild] = useState<Child | undefined>()

  const handleAdd = async (data: ChildInsert) => {
    await onAdd(data)
    setIsDialogOpen(false)
  }

  const handleUpdate = async (data: ChildInsert) => {
    if (editingChild) {
      await onUpdate(editingChild.id, data)
      setEditingChild(undefined)
      setIsDialogOpen(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this child record?')) {
      await onDelete(id)
    }
  }

  const openEdit = (child: Child) => {
    setEditingChild(child)
    setIsDialogOpen(true)
  }

  const openAdd = () => {
    setEditingChild(undefined)
    setIsDialogOpen(true)
  }

  const getHomeName = (homeId: string | null) => {
    if (!homeId) return '-'
    const home = homes.find((h) => h.id === homeId)
    return home?.home_name || '-'
  }

  const getAgeGroup = (dob: string) => {
    const age = calculateAge(dob)
    if (age <= 5) return '5 & under'
    if (age <= 12) return '6-12'
    if (age <= 19) return '13-19'
    return '19+'
  }

  if (loading) {
    return <div className="text-center py-8">Loading children...</div>
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Children in Care</CardTitle>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Add Child
        </Button>
      </CardHeader>
      <CardContent>
        {children.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No children added yet. Click "Add Child" to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Name</th>
                  <th className="text-left py-3 px-4 font-medium">Age</th>
                  <th className="text-left py-3 px-4 font-medium">Gender</th>
                  <th className="text-left py-3 px-4 font-medium">Entry Date</th>
                  <th className="text-left py-3 px-4 font-medium">Home</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {children.map((child) => (
                  <tr key={child.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      {child.first_name} {child.last_name}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm">
                        {calculateAge(child.date_of_birth)} yrs
                        <span className="text-gray-400 ml-1">({getAgeGroup(child.date_of_birth)})</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 capitalize">{child.gender}</td>
                    <td className="py-3 px-4">{formatDate(child.entry_date)}</td>
                    <td className="py-3 px-4">{getHomeName(child.home_id)}</td>
                    <td className="py-3 px-4">
                      {child.exit_date ? (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Exited {child.outcome && `(${child.outcome})`}
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          In Care
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(child)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(child.id)}>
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
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingChild ? 'Edit Child' : 'Add New Child'}</DialogTitle>
              <DialogDescription>Complete the form to add or update child information.</DialogDescription>
            </DialogHeader>
            <ChildForm
              child={editingChild}
              homes={homes}
              onSubmit={editingChild ? handleUpdate : handleAdd}
              onCancel={() => setIsDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
