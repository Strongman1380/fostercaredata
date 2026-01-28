import { useState } from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { AdultForm } from '../forms/AdultForm'
import { calculateAge } from '../../lib/utils'
import type { Adult, AdultInsert, Home } from '../../types'

interface AdultsTableProps {
  adults: Adult[]
  homes: Home[]
  loading: boolean
  onAdd: (adult: AdultInsert) => Promise<Adult | null>
  onUpdate: (id: string, adult: Partial<AdultInsert>) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
}

export function AdultsTable({ adults, homes, loading, onAdd, onUpdate, onDelete }: AdultsTableProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAdult, setEditingAdult] = useState<Adult | undefined>()

  const handleAdd = async (data: AdultInsert) => {
    await onAdd(data)
    setIsDialogOpen(false)
  }

  const handleUpdate = async (data: AdultInsert) => {
    if (editingAdult) {
      await onUpdate(editingAdult.id, data)
      setEditingAdult(undefined)
      setIsDialogOpen(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this adult record?')) {
      await onDelete(id)
    }
  }

  const openEdit = (adult: Adult) => {
    setEditingAdult(adult)
    setIsDialogOpen(true)
  }

  const openAdd = () => {
    setEditingAdult(undefined)
    setIsDialogOpen(true)
  }

  const getHomeName = (homeId: string | null) => {
    if (!homeId) return '-'
    const home = homes.find((h) => h.id === homeId)
    return home?.home_name || '-'
  }

  const getDemographicTags = (adult: Adult) => {
    const tags = []
    if (adult.is_foster_mother_with_young_children) tags.push('Foster Mom (young children)')
    if (adult.is_single_head_of_household) tags.push('Single HOH')
    if (adult.is_below_poverty_level) tags.push('Below Poverty')
    return tags
  }

  if (loading) {
    return <div className="text-center py-8">Loading adults...</div>
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Adults</CardTitle>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Add Adult
        </Button>
      </CardHeader>
      <CardContent>
        {adults.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No adults added yet. Click "Add Adult" to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Name</th>
                  <th className="text-left py-3 px-4 font-medium">Age</th>
                  <th className="text-left py-3 px-4 font-medium">Gender</th>
                  <th className="text-left py-3 px-4 font-medium">Home</th>
                  <th className="text-left py-3 px-4 font-medium">Demographics</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-right py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {adults.map((adult) => {
                  const tags = getDemographicTags(adult)
                  return (
                    <tr key={adult.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        {adult.first_name} {adult.last_name}
                      </td>
                      <td className="py-3 px-4">{calculateAge(adult.date_of_birth)} yrs</td>
                      <td className="py-3 px-4 capitalize">{adult.gender}</td>
                      <td className="py-3 px-4">{getHomeName(adult.home_id)}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {tags.length > 0 ? (
                            tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                              >
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {adult.exit_date ? (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            Exited
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(adult)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(adult.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingAdult ? 'Edit Adult' : 'Add New Adult'}</DialogTitle>
              <DialogDescription>Complete the form to add or update adult information.</DialogDescription>
            </DialogHeader>
            <AdultForm
              adult={editingAdult}
              homes={homes}
              onSubmit={editingAdult ? handleUpdate : handleAdd}
              onCancel={() => setIsDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
