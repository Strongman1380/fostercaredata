import { useState, useRef } from 'react'
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { importExcelFile, type ImportResult } from '../lib/import'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export function ImportData() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear() - 1) // Default to last year (2025)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      alert('Please select an Excel file (.xlsx or .xls)')
      return
    }

    setSelectedFile(file)
    setImportResult(null)
    setIsProcessing(true)

    try {
      // Process the Excel file with selected year
      const result = await importExcelFile(file, selectedYear)
      setImportResult(result)
    } catch (error) {
      setImportResult({
        success: false,
        data: [],
        errors: [error instanceof Error ? error.message : 'Failed to process file'],
        warnings: [],
        sheetsProcessed: []
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleImportToDatabase = async () => {
    if (!importResult?.data || importResult.data.length === 0) return

    // Check Supabase configuration
    if (!isSupabaseConfigured()) {
      alert('Supabase is not configured. Please check your .env file and ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.')
      return
    }

    setIsImporting(true)

    try {
      let successCount = 0
      let errorCount = 0
      const errors: string[] = []

      console.log('Starting import of', importResult.data.length, 'records')
      console.log('Supabase configured:', isSupabaseConfigured())

      // Import each record
      for (const metric of importResult.data) {
        console.log('Importing:', metric)

        const { data, error } = await supabase
          .from('monthly_metrics')
          .upsert({
            year: metric.year,
            month: metric.month,
            foster_homes: metric.foster_homes,
            relative_homes: metric.relative_homes,
            kinship_homes: metric.kinship_homes,
            reunifications: metric.reunifications,
            placement_changes: metric.placement_changes,
            adoptions_guardianships: metric.adoptions_guardianships,
            end_of_month_total: metric.end_of_month_total,
            children_under_5: metric.children_under_5,
            children_6_to_12: metric.children_6_to_12,
            children_13_to_19: metric.children_13_to_19,
            foster_mothers_with_young_children: metric.foster_mothers_with_young_children,
            women_18_plus: metric.women_18_plus,
            single_mother_head_of_household: metric.single_mother_head_of_household,
            single_father_head_of_household: metric.single_father_head_of_household
          }, {
            onConflict: 'year,month'
          })
          .select()

        if (error) {
          console.error('Import error:', error)
          errorCount++
          errors.push(`${metric.year}-${metric.month}: ${error.message}`)
        } else {
          console.log('Import success:', data)
          successCount++
        }
      }

      // Update result with import status
      setImportResult({
        ...importResult,
        success: errorCount === 0,
        errors: [...importResult.errors, ...errors],
        warnings: [
          ...importResult.warnings,
          `Successfully imported ${successCount} records`,
          ...(errorCount > 0 ? [`Failed to import ${errorCount} records`] : [])
        ]
      })

      if (errorCount === 0) {
        const yearsImported = [...new Set(importResult.data.map(m => m.year))]
        const yearsText = yearsImported.join(', ')

        alert(
          `✅ Successfully imported ${successCount} records!\n\n` +
          `Year(s): ${yearsText}\n\n` +
          `📊 To view your data:\n` +
          `1. Go to "Data Entry" tab\n` +
          `2. Make sure you're viewing year ${yearsText}\n` +
          `3. Your imported data will be displayed in the grid`
        )

        // Reset form
        setSelectedFile(null)
        setImportResult(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }

        // Trigger a page reload to refresh all data
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        alert(`Import completed with ${errorCount} errors. Check the warnings below for details.`)
      }
    } catch (error) {
      alert(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsImporting(false)
    }
  }

  const handleReset = () => {
    setSelectedFile(null)
    setImportResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Generate year options (current year - 5 to current year + 1)
  const currentYear = new Date().getFullYear()
  const yearOptions = Array.from({ length: 7 }, (_, i) => currentYear - 5 + i)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Import Excel Data</h2>
        <p className="mt-1 text-sm text-gray-500">
          Upload an Excel file to automatically import monthly metrics data
        </p>
      </div>

      {/* Year Selector */}
      <Card className="p-6">
        <div className="space-y-2">
          <label htmlFor="year-select" className="block text-sm font-medium text-gray-900">
            Select Year for Import
          </label>
          <select
            id="year-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {yearOptions.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <p className="text-sm text-gray-500">
            All data from the Excel file will be imported for the year <strong>{selectedYear}</strong>
          </p>
        </div>
      </Card>

      {/* File Upload */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {selectedFile ? (
                  <>
                    <FileSpreadsheet className="w-12 h-12 mb-3 text-green-500" />
                    <p className="mb-2 text-sm font-semibold text-gray-700">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(selectedFile.size / 1024).toFixed(2)} KB
                    </p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 mb-3 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">Excel files (.xlsx, .xls)</p>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                id="file-upload"
                type="file"
                className="hidden"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                disabled={isProcessing || isImporting}
              />
            </label>
          </div>

          {selectedFile && (
            <div className="flex gap-2">
              <Button
                onClick={handleReset}
                variant="outline"
                disabled={isProcessing || isImporting}
                className="w-full"
              >
                Select Different File
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Processing Status */}
      {isProcessing && (
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <p className="text-sm text-gray-600">Processing Excel file...</p>
          </div>
        </Card>
      )}

      {/* Import Results */}
      {importResult && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              {importResult.success ? (
                <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">
                  {importResult.success ? 'File Processed Successfully' : 'Processing Issues Found'}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Found {importResult.data.length} records from {importResult.sheetsProcessed.length} sheet(s)
                </p>
              </div>
            </div>

            {/* Sheets Processed */}
            {importResult.sheetsProcessed.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Sheets Processed:</p>
                    <p className="text-sm text-blue-700 mt-1">
                      {importResult.sheetsProcessed.join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Warnings */}
            {importResult.warnings.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-900">Warnings:</p>
                    <ul className="mt-2 text-sm text-yellow-700 space-y-1">
                      {importResult.warnings.map((warning, idx) => (
                        <li key={idx}>• {warning}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Errors */}
            {importResult.errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-900">Errors:</p>
                    <ul className="mt-2 text-sm text-red-700 space-y-1">
                      {importResult.errors.map((error, idx) => (
                        <li key={idx}>• {error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Preview Data */}
            {importResult.data.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Data Preview ({importResult.data.length} records)
                </h4>
                <div className="border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto max-h-64">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Year</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Foster</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Relative</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Kinship</th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {importResult.data.slice(0, 10).map((record, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-3 py-2 text-sm text-gray-900">{record.year}</td>
                            <td className="px-3 py-2 text-sm text-gray-900">{record.month}</td>
                            <td className="px-3 py-2 text-sm text-gray-900">{record.foster_homes}</td>
                            <td className="px-3 py-2 text-sm text-gray-900">{record.relative_homes}</td>
                            <td className="px-3 py-2 text-sm text-gray-900">{record.kinship_homes}</td>
                            <td className="px-3 py-2 text-sm text-gray-900">{record.end_of_month_total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {importResult.data.length > 10 && (
                    <div className="bg-gray-50 px-3 py-2 text-xs text-gray-500 text-center">
                      Showing 10 of {importResult.data.length} records
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Import Button */}
            {importResult.success && importResult.data.length > 0 && (
              <Button
                onClick={handleImportToDatabase}
                disabled={isImporting}
                className="w-full"
              >
                {isImporting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Importing to Database...
                  </>
                ) : (
                  <>Import {importResult.data.length} Records to Database</>
                )}
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Instructions */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-2">How to Use</h3>
        <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
          <li>Select the year for which you want to import data (defaults to {currentYear - 1})</li>
          <li>Click the upload area or drag and drop your Excel file</li>
          <li>The system will automatically detect and read all sheets in the file</li>
          <li>Column headers will be matched automatically (Foster Homes, Kinship, etc.)</li>
          <li>Review the processed data and any warnings or errors</li>
          <li>Click "Import to Database" to save the data</li>
        </ol>
        <p className="text-xs text-blue-700 mt-4">
          <strong>Note:</strong> Existing records with the same year/month will be updated. The page will automatically refresh after a successful import.
        </p>
      </Card>
    </div>
  )
}
