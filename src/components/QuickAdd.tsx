import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { Plus, Users, Baby } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { PlacementType } from '../types/children'
import type { AdultFormData, PovertyLevel, HouseholdHeadType } from '../types/families'

type QuickAddChildForm = {
  date_of_birth: string
  gender: 'male' | 'female'
  entry_date: string
  placement_type: PlacementType
  is_on_spectrum: boolean
  has_substance_abuse_needs: boolean
  notes: string
}

export function QuickAdd() {
  const [activeForm, setActiveForm] = useState<'child' | 'family' | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Child form state
  const [childForm, setChildForm] = useState<QuickAddChildForm>({
    date_of_birth: '',
    gender: 'male',
    entry_date: new Date().toISOString().split('T')[0],
    placement_type: 'foster',
    is_on_spectrum: false,
    has_substance_abuse_needs: false,
    notes: ''
  })

  // Family form state
  const [familyForm, setFamilyForm] = useState<AdultFormData>({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: 'male',
    poverty_level: undefined,
    household_head_type: undefined,
    entry_date: new Date().toISOString().split('T')[0],
    notes: ''
  })

  const handleAddChild = async () => {
    if (!childForm.date_of_birth || !childForm.entry_date || !childForm.gender || !childForm.placement_type) {
      alert('Please fill in the required fields: Date of Birth, Gender, Entry Date, and Placement Type')
      return
    }

    setIsSaving(true)
    try {
      // Insert child record (names are optional in quick add; details can be added later or in notes)
      const { data: childData, error: childError } = await supabase
        .from('children')
        .insert({
          first_name: '',
          last_name: '',
          date_of_birth: childForm.date_of_birth,
          gender: childForm.gender,
          entry_date: childForm.entry_date,
          placement_type: childForm.placement_type,
          is_on_spectrum: childForm.is_on_spectrum,
          // Legacy column name used to store the substance abuse needs flag
          has_mental_health_needs: childForm.has_substance_abuse_needs,
          notes: childForm.notes
        })
        .select()
        .single()

      if (childError) throw childError

      // Create admission event
      const { error: eventError } = await supabase
        .from('change_events')
        .insert({
          event_type: 'admission',
          event_date: childForm.entry_date,
          child_id: childData.id,
          notes: `Admitted to ${childForm.placement_type} placement`
        })

      if (eventError) console.warn('Failed to create change event:', eventError)

      alert(
        `✅ Child added successfully!\n\nNew record created for a ${childForm.gender} child born ${childForm.date_of_birth} in a ${childForm.placement_type} placement.`
      )

      // Reset form
      setChildForm({
        date_of_birth: '',
        gender: 'male',
        entry_date: new Date().toISOString().split('T')[0],
        placement_type: 'foster',
        is_on_spectrum: false,
        has_substance_abuse_needs: false,
        notes: ''
      })
      setActiveForm(null)
    } catch (error) {
      console.error('Error adding child:', error)
      alert(`Failed to add child: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddFamily = async () => {
    if (!familyForm.first_name || !familyForm.last_name || !familyForm.date_of_birth) {
      alert('Please fill in required fields: First Name, Last Name, and Date of Birth')
      return
    }

    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('adults')
        .insert({
          first_name: familyForm.first_name,
          last_name: familyForm.last_name,
          date_of_birth: familyForm.date_of_birth,
          gender: familyForm.gender,
          poverty_level: familyForm.poverty_level,
          household_head_type: familyForm.household_head_type,
          is_foster_mother_with_young_children: false,
          is_single_head_of_household: familyForm.household_head_type?.includes('single') || false,
          is_below_poverty_level: familyForm.poverty_level === 'below',
          entry_date: familyForm.entry_date,
          notes: familyForm.notes
        })

      if (error) throw error

      alert(`✅ Family member added successfully!\n\n${familyForm.first_name} ${familyForm.last_name} has been added to the system.`)

      // Reset form
      setFamilyForm({
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: 'male',
        poverty_level: undefined,
        household_head_type: undefined,
        entry_date: new Date().toISOString().split('T')[0],
        notes: ''
      })
      setActiveForm(null)
    } catch (error) {
      console.error('Error adding family member:', error)
      alert(`Failed to add family member: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#1B3B5E]">Quick Add</h2>
        <p className="text-gray-600">Quickly add children or families to the system</p>
      </div>

      {/* Action Buttons */}
      {!activeForm && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-[#1B3B5E]"
            onClick={() => setActiveForm('child')}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#1B3B5E] rounded-lg">
                  <Baby className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#1B3B5E]">Add Child</h3>
                  <p className="text-sm text-gray-600">Add a new child to the system</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-[#E59323]"
            onClick={() => setActiveForm('family')}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#E59323] rounded-lg">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#1B3B5E]">Add Family Member</h3>
                  <p className="text-sm text-gray-600">Add a new family/adult to the system</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Child Form */}
      {activeForm === 'child' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Baby className="h-5 w-5" />
              Add New Child
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="child_dob">Date of Birth *</Label>
                <input
                  id="child_dob"
                  type="date"
                  value={childForm.date_of_birth}
                  onChange={(e) => setChildForm({ ...childForm, date_of_birth: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1B3B5E] focus:border-[#1B3B5E]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="child_gender">Gender *</Label>
                <select
                  id="child_gender"
                  value={childForm.gender}
                  onChange={(e) => setChildForm({ ...childForm, gender: e.target.value as 'male' | 'female' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1B3B5E] focus:border-[#1B3B5E]"
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="child_entry_date">Entry Date *</Label>
                <input
                  id="child_entry_date"
                  type="date"
                  value={childForm.entry_date}
                  onChange={(e) => setChildForm({ ...childForm, entry_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1B3B5E] focus:border-[#1B3B5E]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="child_placement_type">Placement Type *</Label>
                <select
                  id="child_placement_type"
                  value={childForm.placement_type}
                  onChange={(e) => setChildForm({ ...childForm, placement_type: e.target.value as PlacementType })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1B3B5E] focus:border-[#1B3B5E]"
                  required
                >
                  <option value="foster">Foster</option>
                  <option value="kinship">Kinship</option>
                  <option value="relative">Relative</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 border-t pt-4">
              <Label className="text-base font-semibold">Characteristics</Label>

              <div className="flex items-center gap-2">
                <input
                  id="child_spectrum"
                  type="checkbox"
                  checked={childForm.is_on_spectrum}
                  onChange={(e) => setChildForm({ ...childForm, is_on_spectrum: e.target.checked })}
                  className="h-4 w-4 text-[#1B3B5E] border-gray-300 rounded focus:ring-[#1B3B5E]"
                />
                <Label htmlFor="child_spectrum" className="font-normal cursor-pointer">
                  On the Spectrum (Autism Spectrum Disorder)
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="child_substance_use"
                  type="checkbox"
                  checked={childForm.has_substance_abuse_needs}
                  onChange={(e) => setChildForm({ ...childForm, has_substance_abuse_needs: e.target.checked })}
                  className="h-4 w-4 text-[#1B3B5E] border-gray-300 rounded focus:ring-[#1B3B5E]"
                />
                <Label htmlFor="child_substance_use" className="font-normal cursor-pointer">
                  Substance Abuse Needs
                </Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="child_notes">Notes (Optional for name and details)</Label>
              <textarea
                id="child_notes"
                value={childForm.notes}
                onChange={(e) => setChildForm({ ...childForm, notes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1B3B5E] focus:border-[#1B3B5E]"
                placeholder="Optional: add the child's name or other identifiers here"
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleAddChild}
                disabled={isSaving}
                className="flex-1 bg-[#1B3B5E] hover:bg-[#1B3B5E]/90"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Child
                  </>
                )}
              </Button>
              <Button
                onClick={() => setActiveForm(null)}
                variant="outline"
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Family Form */}
      {activeForm === 'family' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Add New Family Member
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="family_first_name">First Name *</Label>
                <input
                  id="family_first_name"
                  type="text"
                  value={familyForm.first_name}
                  onChange={(e) => setFamilyForm({ ...familyForm, first_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="family_last_name">Last Name *</Label>
                <input
                  id="family_last_name"
                  type="text"
                  value={familyForm.last_name}
                  onChange={(e) => setFamilyForm({ ...familyForm, last_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="family_dob">Date of Birth *</Label>
                <input
                  id="family_dob"
                  type="date"
                  value={familyForm.date_of_birth}
                  onChange={(e) => setFamilyForm({ ...familyForm, date_of_birth: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="family_gender">Gender</Label>
                <select
                  id="family_gender"
                  value={familyForm.gender}
                  onChange={(e) => setFamilyForm({ ...familyForm, gender: e.target.value as 'male' | 'female' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="family_entry_date">Entry Date</Label>
                <input
                  id="family_entry_date"
                  type="date"
                  value={familyForm.entry_date}
                  onChange={(e) => setFamilyForm({ ...familyForm, entry_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                />
              </div>
            </div>

            <div className="space-y-3 border-t pt-4">
              <Label className="text-base font-semibold">Household Characteristics</Label>

              <div className="space-y-2">
                <Label htmlFor="family_poverty">Poverty Level</Label>
                <select
                  id="family_poverty"
                  value={familyForm.poverty_level || ''}
                  onChange={(e) => setFamilyForm({ ...familyForm, poverty_level: e.target.value as PovertyLevel || undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                >
                  <option value="">Select...</option>
                  <option value="below">Below Poverty</option>
                  <option value="at">At Poverty</option>
                  <option value="above">Above Poverty</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="family_household_type">Household Head Type</Label>
                <select
                  id="family_household_type"
                  value={familyForm.household_head_type || ''}
                  onChange={(e) => setFamilyForm({ ...familyForm, household_head_type: e.target.value as HouseholdHeadType || undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                >
                  <option value="">Select...</option>
                  <option value="single_mother">Single Mother</option>
                  <option value="single_father">Single Father</option>
                  <option value="two_parent">Two Parent</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="family_notes">Notes (Optional)</Label>
              <textarea
                id="family_notes"
                value={familyForm.notes}
                onChange={(e) => setFamilyForm({ ...familyForm, notes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#E59323] focus:border-[#E59323]"
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleAddFamily}
                disabled={isSaving}
                className="flex-1 bg-[#E59323] hover:bg-[#E59323]/90"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Family Member
                  </>
                )}
              </Button>
              <Button
                onClick={() => setActiveForm(null)}
                variant="outline"
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-blue-900 mb-2">How It Works</h3>
          <ul className="text-sm text-blue-800 space-y-2 list-disc list-inside">
            <li>Click "Add Child" or "Add Family Member" to begin</li>
            <li>For children, only Date of Birth, Gender, Entry Date, and Placement Type are required; add names or other identifiers in Notes if you want them captured</li>
            <li>Age group and gender classifications are calculated automatically from the provided date of birth and gender, and placement type is captured for reporting and change events</li>
            <li>The system automatically tracks admission dates and creates change events</li>
            <li>All changes are recorded with timestamps for monthly reporting</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
