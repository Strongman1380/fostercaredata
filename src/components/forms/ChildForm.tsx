import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import type { Child, ChildInsert, Home } from '../../types'

const childSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  date_of_birth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female']),
  entry_date: z.string().min(1, 'Entry date is required'),
  exit_date: z.string().optional(),
  placement_type: z.enum(['foster', 'kinship', 'relative']),
  home_id: z.string().optional(),
  outcome: z.union([z.enum(['adoption', 'guardianship', 'reunification']), z.literal('none')]).optional(),
  outcome_date: z.string().optional(),
  notes: z.string().optional(),
})

type ChildFormData = z.infer<typeof childSchema>

interface ChildFormProps {
  child?: Child
  homes: Home[]
  onSubmit: (data: ChildInsert) => Promise<void>
  onCancel: () => void
}

export function ChildForm({ child, homes, onSubmit, onCancel }: ChildFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ChildFormData>({
    resolver: zodResolver(childSchema),
    defaultValues: {
      first_name: child?.first_name || '',
      last_name: child?.last_name || '',
      date_of_birth: child?.date_of_birth || '',
      gender: child?.gender || 'male',
      entry_date: child?.entry_date || '',
      exit_date: child?.exit_date || '',
      placement_type: child?.placement_type || 'foster',
      home_id: child?.home_id || 'none',
      outcome: child?.outcome || 'none',
      outcome_date: child?.outcome_date || '',
      notes: child?.notes || '',
    },
  })

  const gender = useWatch({ control, name: 'gender' }) || 'male'
  const placementType = useWatch({ control, name: 'placement_type' }) || 'foster'
  const outcome = useWatch({ control, name: 'outcome' }) || 'none'
  const homeId = useWatch({ control, name: 'home_id' }) || 'none'
  const selectedHomeId = homeId || 'none'
  const selectedOutcome = outcome || 'none'

  const onFormSubmit = async (data: ChildFormData) => {
    await onSubmit({
      ...data,
      exit_date: data.exit_date || null,
      home_id: data.home_id === 'none' ? null : data.home_id,
      outcome: data.outcome === 'none' ? null : data.outcome,
      outcome_date: data.outcome_date || null,
      notes: data.notes || null,
    })
  }

  const activeHomes = homes.filter((h) => h.is_active)

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="first_name">First Name</Label>
          <Input id="first_name" {...register('first_name')} />
          {errors.first_name && (
            <p className="text-sm text-red-500 mt-1">{errors.first_name.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="last_name">Last Name</Label>
          <Input id="last_name" {...register('last_name')} />
          {errors.last_name && (
            <p className="text-sm text-red-500 mt-1">{errors.last_name.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="date_of_birth">Date of Birth</Label>
          <Input id="date_of_birth" type="date" {...register('date_of_birth')} />
          {errors.date_of_birth && (
            <p className="text-sm text-red-500 mt-1">{errors.date_of_birth.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="gender">Gender</Label>
          <Select value={gender} onValueChange={(v) => setValue('gender', v as 'male' | 'female')}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="entry_date">Entry Date</Label>
          <Input id="entry_date" type="date" {...register('entry_date')} />
          {errors.entry_date && (
            <p className="text-sm text-red-500 mt-1">{errors.entry_date.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="exit_date">Exit Date (if applicable)</Label>
          <Input id="exit_date" type="date" {...register('exit_date')} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="placement_type">Placement Type</Label>
          <Select value={placementType} onValueChange={(v) => setValue('placement_type', v as 'foster' | 'kinship' | 'relative')}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="foster">Foster</SelectItem>
              <SelectItem value="kinship">Kinship</SelectItem>
              <SelectItem value="relative">Relative</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="home_id">Assigned Home</Label>
          <Select
            value={selectedHomeId}
            onValueChange={(v) => setValue('home_id', v, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a home" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {activeHomes.map((home) => (
                <SelectItem key={home.id} value={home.id}>
                  {home.home_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="outcome">Outcome (if exited)</Label>
          <Select
            value={selectedOutcome}
            onValueChange={(v) =>
              setValue('outcome', v as ChildFormData['outcome'], { shouldValidate: true })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select outcome" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="adoption">Adoption</SelectItem>
              <SelectItem value="guardianship">Guardianship</SelectItem>
              <SelectItem value="reunification">Reunification</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="outcome_date">Outcome Date</Label>
          <Input id="outcome_date" type="date" {...register('outcome_date')} />
        </div>
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <textarea
          id="notes"
          {...register('notes')}
          className="flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Optional notes..."
        />
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : child ? 'Update Child' : 'Add Child'}
        </Button>
      </div>
    </form>
  )
}
