import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import type { Adult, AdultInsert, Home } from '../../types'

const adultSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  date_of_birth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female']),
  is_foster_mother_with_young_children: z.boolean(),
  is_single_head_of_household: z.boolean(),
  is_below_poverty_level: z.boolean(),
  home_id: z.string().optional(),
  entry_date: z.string().min(1, 'Entry date is required'),
  exit_date: z.string().optional(),
  notes: z.string().optional(),
})

type AdultFormData = z.infer<typeof adultSchema>

interface AdultFormProps {
  adult?: Adult
  homes: Home[]
  onSubmit: (data: AdultInsert) => Promise<void>
  onCancel: () => void
}

export function AdultForm({ adult, homes, onSubmit, onCancel }: AdultFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AdultFormData>({
    resolver: zodResolver(adultSchema),
    defaultValues: {
      first_name: adult?.first_name || '',
      last_name: adult?.last_name || '',
      date_of_birth: adult?.date_of_birth || '',
      gender: adult?.gender || 'female',
      is_foster_mother_with_young_children: adult?.is_foster_mother_with_young_children || false,
      is_single_head_of_household: adult?.is_single_head_of_household || false,
      is_below_poverty_level: adult?.is_below_poverty_level || false,
      home_id: adult?.home_id || 'none',
      entry_date: adult?.entry_date || '',
      exit_date: adult?.exit_date || '',
      notes: adult?.notes || '',
    },
  })

  const gender = useWatch({ control, name: 'gender' }) || 'female'
  const homeId = useWatch({ control, name: 'home_id' }) || 'none'
  const selectedHomeId = homeId || 'none'

  const onFormSubmit = async (data: AdultFormData) => {
    await onSubmit({
      ...data,
      home_id: data.home_id === 'none' ? null : data.home_id,
      exit_date: data.exit_date || null,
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

      <div>
        <Label htmlFor="home_id">Associated Home</Label>
        <Select value={selectedHomeId} onValueChange={(v) => setValue('home_id', v, { shouldValidate: true })}>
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

      <div className="space-y-3 border-t pt-4">
        <Label className="text-base font-medium">Demographics</Label>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="is_foster_mother_with_young_children"
            {...register('is_foster_mother_with_young_children')}
            className="h-4 w-4 rounded border-gray-300"
          />
          <Label htmlFor="is_foster_mother_with_young_children" className="font-normal">
            Foster mother with children under 5
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="is_single_head_of_household"
            {...register('is_single_head_of_household')}
            className="h-4 w-4 rounded border-gray-300"
          />
          <Label htmlFor="is_single_head_of_household" className="font-normal">
            Single head of household
          </Label>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="is_below_poverty_level"
            {...register('is_below_poverty_level')}
            className="h-4 w-4 rounded border-gray-300"
          />
          <Label htmlFor="is_below_poverty_level" className="font-normal">
            Below poverty level
          </Label>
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
          {isSubmitting ? 'Saving...' : adult ? 'Update Adult' : 'Add Adult'}
        </Button>
      </div>
    </form>
  )
}
