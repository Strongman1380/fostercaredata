import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import type { Home, HomeInsert } from '../../types'

const homeSchema = z.object({
  home_name: z.string().min(1, 'Home name is required'),
  home_type: z.enum(['foster', 'kinship', 'relative']),
  is_active: z.boolean(),
})

type HomeFormData = z.infer<typeof homeSchema>

interface HomeFormProps {
  home?: Home
  onSubmit: (data: HomeInsert) => Promise<void>
  onCancel: () => void
}

export function HomeForm({ home, onSubmit, onCancel }: HomeFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<HomeFormData>({
    resolver: zodResolver(homeSchema),
    defaultValues: {
      home_name: home?.home_name || '',
      home_type: home?.home_type || 'foster',
      is_active: home?.is_active ?? true,
    },
  })

  const homeType = useWatch({ control, name: 'home_type' }) || 'foster'

  const onFormSubmit = async (data: HomeFormData) => {
    await onSubmit(data)
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="home_name">Home Name</Label>
        <Input
          id="home_name"
          {...register('home_name')}
          placeholder="e.g., Smith Family Home"
        />
        {errors.home_name && (
          <p className="text-sm text-red-500 mt-1">{errors.home_name.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="home_type">Home Type</Label>
        <Select value={homeType} onValueChange={(v) => setValue('home_type', v as HomeFormData['home_type'])}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="foster">Foster Home</SelectItem>
            <SelectItem value="kinship">Kinship Home</SelectItem>
            <SelectItem value="relative">Relative Home</SelectItem>
          </SelectContent>
        </Select>
        {errors.home_type && (
          <p className="text-sm text-red-500 mt-1">{errors.home_type.message}</p>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="is_active"
          {...register('is_active')}
          className="h-4 w-4 rounded border-gray-300"
        />
        <Label htmlFor="is_active">Active</Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : home ? 'Update Home' : 'Add Home'}
        </Button>
      </div>
    </form>
  )
}
