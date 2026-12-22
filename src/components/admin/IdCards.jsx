import { useState, useEffect } from "react"
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { IdCard, Search, Loader2, Palette } from "lucide-react"
import EmployeeBadgeCard from "@/components/employee/EmployeeBadgeCard"

export default function IdCards() {
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [search, setSearch] = useState("")
  const [customizationDialogOpen, setCustomizationDialogOpen] = useState(false)

  const [customization, setCustomization] = useState({
    background_color: "#ffffff",
    text_color: "#0f172a",
    accent_color: "#0D3B8E",
    background_style: "solid",
    font_family: "sans-serif",
    header_height: 140,
    qr_code_size: 76,
    border_radius: 18,
    card_width: 340,
    card_height: 540,
    show_phone: true,
    show_department: true,
    font_size: "normal",
  })

  const { data: employees, isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false })
      if (error) throw error
      return data
    },
  })

  const { data: companySettings } = useQuery({
    queryKey: ["company-settings"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("company_settings")
          .select("*")
          .maybeSingle()
        if (error) throw error
        return data || null
      } catch {
        return null
      }
    },
  })

  // Initialize customization from company settings
  useEffect(() => {
    if (companySettings) {
      setCustomization({
        background_color: companySettings.id_card_background_color || "#ffffff",
        text_color: companySettings.id_card_text_color || "#0f172a",
        accent_color: companySettings.id_card_accent_color || "#0D3B8E",
        background_style: "solid",
        font_family: companySettings.id_card_font_family || "sans-serif",
        font_size: companySettings.id_card_font_size || "normal",
        qr_code_size: companySettings.id_card_qr_code_size || 76,
        border_radius: companySettings.id_card_border_radius || 18,
        card_width: companySettings.id_card_card_width || 340,
        card_height: companySettings.id_card_card_height || 540,
        header_height: companySettings.id_card_header_height || 140,
        show_phone: companySettings.id_card_show_phone !== false,
        show_department: companySettings.id_card_show_department !== false,
      })
    }
  }, [companySettings])

  const qc = useQueryClient()

  const saveCustomizationMutation = useMutation({
    mutationFn: async (settings) => {
      const { error } = await supabase
        .from("company_settings")
        .update({
          id_card_background_color: settings.background_color,
          id_card_text_color: settings.text_color,
          id_card_accent_color: settings.accent_color,
          id_card_font_family: settings.font_family,
          id_card_font_size: settings.font_size,
          id_card_qr_code_size: settings.qr_code_size,
          id_card_border_radius: settings.border_radius,
          id_card_card_width: settings.card_width,
          id_card_card_height: settings.card_height,
          id_card_header_height: settings.header_height,
          id_card_show_phone: settings.show_phone,
          id_card_show_department: settings.show_department,
        })
        .eq("id", companySettings?.id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success("Customization saved successfully")
      qc.invalidateQueries({ queryKey: ["company-settings"] })
      setCustomizationDialogOpen(false)
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const filteredEmployees =
    employees?.filter(
      (emp) =>
        !search ||
        emp.first_name?.toLowerCase().includes(search.toLowerCase()) ||
        emp.last_name?.toLowerCase().includes(search.toLowerCase()) ||
        emp.email?.toLowerCase().includes(search.toLowerCase()) ||
        emp.employee_id?.toLowerCase().includes(search.toLowerCase())
    ) || []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="size-8 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-[#071B3B] to-[#0D3B8E] text-white">
            <IdCard className="size-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Employee ID Badges
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Generate, download, and print official front &amp; back company badges with logo and profile photo
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Employee Selection */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 lg:sticky lg:top-28 space-y-4 h-fit print:hidden">
          <div>
            <Label htmlFor="search">Search Employee</Label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <Input
                id="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or ID..."
                className="pl-10 h-10 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto">
            {filteredEmployees.length === 0 ? (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
                No employees found
              </div>
            ) : (
              filteredEmployees.map((employee) => (
                <button
                  key={employee.id}
                  onClick={() => setSelectedEmployee(employee)}
                  className={`w-full p-3 rounded-lg border transition-all text-left ${
                    selectedEmployee?.id === employee.id
                      ? "border-[#0D3B8E] bg-blue-50 dark:bg-blue-900/20"
                      : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="size-10 bg-gradient-to-br from-[#071B3B] to-[#0D3B8E]">
                      {employee.profile_image_url ? (
                        <img
                          src={employee.profile_image_url}
                          alt={`${employee.first_name} ${employee.last_name}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <AvatarFallback className="text-white font-semibold text-sm">
                          {employee.first_name?.[0]}
                          {employee.last_name?.[0]}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white text-sm truncate">
                        {employee.first_name} {employee.last_name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {employee.job_title || employee.employee_id}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* ID Badge Preview */}
        <div className="space-y-4">
          {!selectedEmployee ? (
            <div className="bg-white dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-12 text-center">
              <IdCard className="mx-auto size-16 text-slate-400" />
              <p className="mt-4 font-semibold text-slate-900 dark:text-white">
                Select an Employee
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Choose an employee from the list to preview, download, or print their official company ID badge
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Badge Preview
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {selectedEmployee.first_name} {selectedEmployee.last_name}
                    {selectedEmployee.employee_id
                      ? ` • ${selectedEmployee.employee_id}`
                      : ""}
                  </p>
                </div>

                <Dialog
                  open={customizationDialogOpen}
                  onOpenChange={setCustomizationDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Palette className="mr-2 size-4" /> Customize Style
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Customize ID Badge</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="bg-color">Background Color</Label>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Input
                              id="bg-color"
                              type="color"
                              value={customization.background_color}
                              onChange={(e) =>
                                setCustomization({
                                  ...customization,
                                  background_color: e.target.value,
                                })
                              }
                              className="w-16 h-10 p-1"
                            />
                            <Input
                              value={customization.background_color}
                              onChange={(e) =>
                                setCustomization({
                                  ...customization,
                                  background_color: e.target.value,
                                })
                              }
                              className="flex-1"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="text-color">Text Color</Label>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Input
                              id="text-color"
                              type="color"
                              value={customization.text_color}
                              onChange={(e) =>
                                setCustomization({
                                  ...customization,
                                  text_color: e.target.value,
                                })
                              }
                              className="w-16 h-10 p-1"
                            />
                            <Input
                              value={customization.text_color}
                              onChange={(e) =>
                                setCustomization({
                                  ...customization,
                                  text_color: e.target.value,
                                })
                              }
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="accent-color">Accent Color</Label>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Input
                            id="accent-color"
                            type="color"
                            value={customization.accent_color}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                accent_color: e.target.value,
                              })
                            }
                            className="w-16 h-10 p-1"
                          />
                          <Input
                            value={customization.accent_color}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                accent_color: e.target.value,
                              })
                            }
                            className="flex-1"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="font-family">Font Family</Label>
                          <Select
                            value={customization.font_family}
                            onValueChange={(value) =>
                              setCustomization({
                                ...customization,
                                font_family: value,
                              })
                            }
                          >
                            <SelectTrigger className="mt-1.5">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="sans-serif">
                                Sans Serif
                              </SelectItem>
                              <SelectItem value="serif">Serif</SelectItem>
                              <SelectItem value="monospace">
                                Monospace
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="font-size">Font Size</Label>
                          <Select
                            value={customization.font_size}
                            onValueChange={(value) =>
                              setCustomization({
                                ...customization,
                                font_size: value,
                              })
                            }
                          >
                            <SelectTrigger className="mt-1.5">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="small">Small</SelectItem>
                              <SelectItem value="normal">Normal</SelectItem>
                              <SelectItem value="large">Large</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="qr-size">QR Code Size</Label>
                          <Input
                            id="qr-size"
                            type="number"
                            value={customization.qr_code_size}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                qr_code_size: parseInt(e.target.value) || 76,
                              })
                            }
                            min="52"
                            max="120"
                            className="mt-1.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="border-radius">Border Radius</Label>
                          <Input
                            id="border-radius"
                            type="number"
                            value={customization.border_radius}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                border_radius: parseInt(e.target.value) || 18,
                              })
                            }
                            min="0"
                            max="32"
                            className="mt-1.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="header-height">Header Height</Label>
                          <Input
                            id="header-height"
                            type="number"
                            value={customization.header_height}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                header_height: parseInt(e.target.value) || 140,
                              })
                            }
                            min="110"
                            max="200"
                            className="mt-1.5"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="card-width">Card Width</Label>
                          <Input
                            id="card-width"
                            type="number"
                            value={customization.card_width}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                card_width: parseInt(e.target.value) || 340,
                              })
                            }
                            min="300"
                            max="400"
                            className="mt-1.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="card-height">Card Height</Label>
                          <Input
                            id="card-height"
                            type="number"
                            value={customization.card_height}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                card_height: parseInt(e.target.value) || 540,
                              })
                            }
                            min="460"
                            max="700"
                            className="mt-1.5"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="show-phone"
                            checked={customization.show_phone}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                show_phone: e.target.checked,
                              })
                            }
                            className="w-4 h-4"
                          />
                          <Label htmlFor="show-phone" className="cursor-pointer">
                            Show Phone Number
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="show-department"
                            checked={customization.show_department}
                            onChange={(e) =>
                              setCustomization({
                                ...customization,
                                show_department: e.target.checked,
                              })
                            }
                            className="w-4 h-4"
                          />
                          <Label
                            htmlFor="show-department"
                            className="cursor-pointer"
                          >
                            Show Department
                          </Label>
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setCustomizationDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() =>
                          saveCustomizationMutation.mutate(customization)
                        }
                        disabled={saveCustomizationMutation.isPending}
                      >
                        {saveCustomizationMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 size-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          "Save Changes"
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <EmployeeBadgeCard
                employee={selectedEmployee}
                companySettings={companySettings}
                customization={customization}
                defaultView="both"
                showControls={true}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
