export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      homes: {
        Row: {
          id: string
          home_name: string
          home_type: 'foster' | 'kinship' | 'relative'
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          home_name: string
          home_type: 'foster' | 'kinship' | 'relative'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          home_name?: string
          home_type?: 'foster' | 'kinship' | 'relative'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      children: {
        Row: {
          id: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: 'male' | 'female'
          entry_date: string
          exit_date: string | null
          placement_type: 'foster' | 'kinship' | 'relative'
          home_id: string | null
          outcome: 'adoption' | 'guardianship' | 'reunification' | null
          outcome_date: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: 'male' | 'female'
          entry_date: string
          exit_date?: string | null
          placement_type: 'foster' | 'kinship' | 'relative'
          home_id?: string | null
          outcome?: 'adoption' | 'guardianship' | 'reunification' | null
          outcome_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          first_name?: string
          last_name?: string
          date_of_birth?: string
          gender?: 'male' | 'female'
          entry_date?: string
          exit_date?: string | null
          placement_type?: 'foster' | 'kinship' | 'relative'
          home_id?: string | null
          outcome?: 'adoption' | 'guardianship' | 'reunification' | null
          outcome_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      adults: {
        Row: {
          id: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: 'male' | 'female'
          is_foster_mother_with_young_children: boolean
          is_single_head_of_household: boolean
          is_below_poverty_level: boolean
          home_id: string | null
          entry_date: string
          exit_date: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          first_name: string
          last_name: string
          date_of_birth: string
          gender: 'male' | 'female'
          is_foster_mother_with_young_children?: boolean
          is_single_head_of_household?: boolean
          is_below_poverty_level?: boolean
          home_id?: string | null
          entry_date: string
          exit_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          first_name?: string
          last_name?: string
          date_of_birth?: string
          gender?: 'male' | 'female'
          is_foster_mother_with_young_children?: boolean
          is_single_head_of_household?: boolean
          is_below_poverty_level?: boolean
          home_id?: string | null
          entry_date?: string
          exit_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      monthly_snapshots: {
        Row: {
          id: string
          snapshot_month: string
          data: Json
          created_at: string
        }
        Insert: {
          id?: string
          snapshot_month: string
          data: Json
          created_at?: string
        }
        Update: {
          id?: string
          snapshot_month?: string
          data?: Json
          created_at?: string
        }
      }
    }
  }
}

export type Home = Database['public']['Tables']['homes']['Row']
export type HomeInsert = Database['public']['Tables']['homes']['Insert']
export type Child = Database['public']['Tables']['children']['Row']
export type ChildInsert = Database['public']['Tables']['children']['Insert']
export type Adult = Database['public']['Tables']['adults']['Row']
export type AdultInsert = Database['public']['Tables']['adults']['Insert']
