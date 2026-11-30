import { useState } from "react"
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, Plus, Edit, Trash2, Search, Upload, X, Loader2, 
  Mail, Phone, MapPin, Calendar, Building, 
  User, Briefcase, AlertCircle, CheckCircle2, FileText,
  Download, FolderOpen, Eye, Landmark, CreditCard, Wallet
} from "lucide-react"

// Helper to generate auto-incrementing Employee ID with "RAMA-" prefix
export function getNextEmployeeId(existingEmployees = []) {
  let maxSeq = 0
  let allEmps = Array.isArray(existingEmployees) ? [...existingEmployees] : []
  try {
    const local = localStorage.getItem("rama_employees")
    if (local) {
      const parsed = JSON.parse(local)
      if (Array.isArray(parsed)) {
        allEmps = [...allEmps, ...parsed]
      }
    }
  } catch {
    // ignore
  }

  allEmps.forEach((e) => {
    const id = (e?.employee_id || "").trim()
    if (!id) return
    const match = id.match(/RAMA-(?:EMP-)?(\d+)/i)
    if (match && match[1]) {
      const num = parseInt(match[1], 10)
      if (!isNaN(num) && num > maxSeq) maxSeq = num
      return
    }
    const numDirect = id.match(/(\d+)/)
    if (numDirect && numDirect[1]) {
      const num = parseInt(numDirect[1], 10)
      if (!isNaN(num) && num > maxSeq && num < 1000) maxSeq = num
    }
  })

  if (maxSeq === 0 && allEmps.length > 0) {
    maxSeq = allEmps.length
  }

  const nextSeq = maxSeq + 1
  return `RAMA-EMP-${String(nextSeq).padStart(3, "0")}`
}

export default function Employees() {
  const qc = useQueryClient()
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [documentsDialogOpen, setDocumentsDialogOpen] = useState(false)
  const [viewingEmployee, setViewingEmployee] = useState(null)
  const [selectedEmployeeForDocs, setSelectedEmployeeForDocs] = useState(null)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadingProfile, setUploadingProfile] = useState(false)
  const [formData, setFormData] = useState({
    employee_id: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    hire_date: "",
    job_title: "",
    department: "",
    salary: "",
    address: "",
    city: "",
    country: "Ethiopia",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    status: "active",
    profile_image_url: "",
    user_id: "",
    payment_method: "bank_transfer",
    bank_name: "",
    account_number: "",
    account_holder_name: "",
    bank_branch: "",
  })
  const [newDocument, setNewDocument] = useState({
    document_name: "",
    document_type: "other",
    description: "",
  })

  const { data: employees, isLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      let dbData = []
      try {
        const { data, error } = await supabase
          .from("employees")
          .select("*")
          .order("created_at", { ascending: false })
        if (!error && Array.isArray(data)) {
          dbData = data
        }
      } catch (err) {
        console.warn("Could not fetch employees from Supabase:", err)
      }

      // Merge local storage for seamless banking data persistence
      try {
        const local = localStorage.getItem("rama_employees")
        if (local) {
          const parsed = JSON.parse(local)
          if (Array.isArray(parsed)) {
            const dbMap = new Map(dbData.map((e) => [e.id, e]))
            parsed.forEach((localEmp) => {
              if (dbMap.has(localEmp.id)) {
                const existing = dbMap.get(localEmp.id)
                dbMap.set(localEmp.id, {
                  ...localEmp,
                  ...existing,
                  payment_method: existing.payment_method || localEmp.payment_method || "bank_transfer",
                  bank_name: existing.bank_name || localEmp.bank_name || "",
                  account_number: existing.account_number || localEmp.account_number || "",
                  account_holder_name: existing.account_holder_name || localEmp.account_holder_name || "",
                  bank_branch: existing.bank_branch || localEmp.bank_branch || "",
                })
              } else {
                dbData.push(localEmp)
              }
            })
            dbData = Array.from(dbMap.values())
          }
        }
      } catch {
        // ignore
      }

      return dbData
    },
  })

  const { data: authUsers } = useQuery({
    queryKey: ["auth-users"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.admin.listUsers()
      if (error) throw error
      return data.users
    },
  })

  const { data: employeeDocuments, isLoading: documentsLoading } = useQuery({
    queryKey: ["employee-documents", selectedEmployeeForDocs?.id],
    queryFn: async () => {
      if (!selectedEmployeeForDocs?.id) return []
      const { data, error } = await supabase
        .from("employee_documents")
        .select("*")
        .eq("employee_id", selectedEmployeeForDocs.id)
        .order("uploaded_at", { ascending: false })
      if (error) throw error
      return data
    },
    enabled: !!selectedEmployeeForDocs?.id,
  })

  const createMutation = useMutation({
    mutationFn: async (data) => {
      // Check if employee_id already exists
      if (data.employee_id) {
        const { data: existing } = await supabase
          .from("employees")
          .select("employee_id")
          .eq("employee_id", data.employee_id)
          .maybeSingle()
        
        if (existing) {
          throw new Error("Employee ID already exists. Please use a unique ID.")
        }
      }

      let createdEmp = null
      let { data: newEmp, error } = await supabase.from("employees").insert(data).select().maybeSingle()

      if (error) {
        // Fallback: If Supabase table does not yet have the new banking columns
        if (error.message?.includes("column") || error.code === "42703") {
          const { payment_method, bank_name, account_number, account_holder_name, bank_branch, ...coreData } = data
          const retry = await supabase.from("employees").insert(coreData).select().maybeSingle()
          if (retry.error) throw retry.error
          createdEmp = retry.data || { id: `emp-${Date.now()}`, ...data }
        } else {
          throw error
        }
      } else {
        createdEmp = newEmp
      }

      // Persist full employee data with banking fields to localStorage
      try {
        const recordToStore = { ...data, id: createdEmp?.id || `emp-${Date.now()}`, created_at: new Date().toISOString() }
        const local = JSON.parse(localStorage.getItem("rama_employees") || "[]")
        localStorage.setItem("rama_employees", JSON.stringify([recordToStore, ...local.filter((e) => e.id !== recordToStore.id)]))
      } catch {
        // ignore
      }

      // Assign employee role if user_id is provided
      if (data.user_id) {
        const { error: roleError } = await supabase.from("user_roles").insert({
          user_id: data.user_id,
          role: "employee"
        })
        if (roleError && !roleError.message.includes('duplicate key')) {
          console.error('Role assignment error:', roleError)
        }
      }
    },
    onSuccess: () => {
      toast.success("Employee created successfully")
      qc.invalidateQueries({ queryKey: ["employees"] })
      setDialogOpen(false)
      resetForm()
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data, previousUserId }) => {
      let { error } = await supabase.from("employees").update(data).eq("id", id)

      if (error) {
        // Fallback: If Supabase table does not yet have the new banking columns
        if (error.message?.includes("column") || error.code === "42703") {
          const { payment_method, bank_name, account_number, account_holder_name, bank_branch, ...coreData } = data
          const retry = await supabase.from("employees").update(coreData).eq("id", id)
          if (retry.error) throw retry.error
        } else {
          throw error
        }
      }

      // Persist full employee data with banking fields to localStorage
      try {
        const fullRecord = { ...data, id }
        const local = JSON.parse(localStorage.getItem("rama_employees") || "[]")
        localStorage.setItem(
          "rama_employees",
          JSON.stringify([fullRecord, ...local.filter((e) => e.id !== id)])
        )
      } catch {
        // ignore
      }

      // Handle role assignment when user_id changes
      if (previousUserId && previousUserId !== data.user_id) {
        await supabase.from("user_roles").delete().eq("user_id", previousUserId).eq("role", "employee")
      }
      
      if (data.user_id && data.user_id !== previousUserId) {
        const { error: roleError } = await supabase.from("user_roles").insert({
          user_id: data.user_id,
          role: "employee"
        })
        if (roleError && !roleError.message.includes('duplicate key')) {
          console.error('Role assignment error:', roleError)
        }
      }
    },
    onSuccess: () => {
      toast.success("Employee updated successfully")
      qc.invalidateQueries({ queryKey: ["employees"] })
      setDialogOpen(false)
      resetForm()
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase.from("employees").delete().eq("id", id)
      try {
        const local = JSON.parse(localStorage.getItem("rama_employees") || "[]")
        localStorage.setItem("rama_employees", JSON.stringify(local.filter((e) => e.id !== id)))
      } catch {
        // ignore
      }
      if (error) throw error
    },
    onSuccess: () => {
      toast.success("Employee deleted successfully")
      qc.invalidateQueries({ queryKey: ["employees"] })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ employeeId, file, documentData }) => {
      const fileExt = file.name.split('.').pop()
      const fileName = `${employeeId}/${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('employees')
        .upload(fileName, file)
      
      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('employees')
        .getPublicUrl(fileName)

      const { error: dbError } = await supabase.from("employee_documents").insert({
        employee_id: employeeId,
        document_name: documentData.document_name,
        document_type: documentData.document_type,
        file_url: publicUrl,
        file_size: file.size,
        description: documentData.description,
      })

      if (dbError) throw dbError
    },
    onSuccess: () => {
      toast.success("Document uploaded successfully")
      qc.invalidateQueries({ queryKey: ["employee-documents", selectedEmployeeForDocs?.id] })
      setNewDocument({ document_name: "", document_type: "other", description: "" })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId) => {
      const { error } = await supabase.from("employee_documents").delete().eq("id", documentId)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success("Document deleted successfully")
      qc.invalidateQueries({ queryKey: ["employee-documents", selectedEmployeeForDocs?.id] })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const uploadProfileImageMutation = useMutation({
    mutationFn: async ({ file, employeeId }) => {
      const fileExt = file.name.split('.').pop()
      const fileName = `profiles/${employeeId || 'temp'}-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('employees')
        .upload(fileName, file)
      
      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('employees')
        .getPublicUrl(fileName)

      return publicUrl
    },
    onSuccess: (publicUrl) => {
      setFormData({ ...formData, profile_image_url: publicUrl })
      toast.success("Profile image uploaded successfully")
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  function resetForm() {
    setFormData({
      employee_id: getNextEmployeeId(employees),
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      date_of_birth: "",
      hire_date: "",
      job_title: "",
      department: "",
      salary: "",
      address: "",
      city: "",
      country: "Ethiopia",
      emergency_contact_name: "",
      emergency_contact_phone: "",
      status: "active",
      profile_image_url: "",
      user_id: "",
      payment_method: "bank_transfer",
      bank_name: "",
      account_number: "",
      account_holder_name: "",
      bank_branch: "",
    })
    setEditingEmployee(null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const finalEmpId = (formData.employee_id || "").trim() || (!editingEmployee ? getNextEmployeeId(employees) : "")
    const payload = {
      ...formData,
      employee_id: finalEmpId,
      salary: formData.salary ? parseFloat(formData.salary) : null,
      date_of_birth: formData.date_of_birth || null,
      hire_date: formData.hire_date || null,
      user_id: formData.user_id && formData.user_id !== "none" ? formData.user_id : null,
      profile_image_url: formData.profile_image_url || null,
      payment_method: formData.payment_method || "bank_transfer",
      bank_name: (formData.bank_name || "").trim(),
      account_number: (formData.account_number || "").trim(),
      account_holder_name: (formData.account_holder_name || "").trim(),
      bank_branch: (formData.bank_branch || "").trim(),
    }

    if (editingEmployee) {
      updateMutation.mutate({ 
        id: editingEmployee.id, 
        data: payload,
        previousUserId: editingEmployee.user_id 
      })
    } else {
      createMutation.mutate(payload)
    }
  }

  function handleEdit(employee) {
    setEditingEmployee(employee)
    setFormData({
      employee_id: employee.employee_id || "",
      first_name: employee.first_name || "",
      last_name: employee.last_name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      date_of_birth: employee.date_of_birth || "",
      hire_date: employee.hire_date || "",
      job_title: employee.job_title || "",
      department: employee.department || "",
      salary: employee.salary?.toString() || "",
      address: employee.address || "",
      city: employee.city || "",
      country: employee.country || "Ethiopia",
      emergency_contact_name: employee.emergency_contact_name || "",
      emergency_contact_phone: employee.emergency_contact_phone || "",
      status: employee.status || "active",
      profile_image_url: employee.profile_image_url || "",
      user_id: employee.user_id || "",
      payment_method: employee.payment_method || "bank_transfer",
      bank_name: employee.bank_name || "",
      account_number: employee.account_number || "",
      account_holder_name: employee.account_holder_name || "",
      bank_branch: employee.bank_branch || "",
    })
    setDialogOpen(true)
  }

  function handleDelete(id) {
    if (confirm("Are you sure you want to delete this employee?")) {
      deleteMutation.mutate(id)
    }
  }

  function handleProfileImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    
    setUploadingProfile(true)
    uploadProfileImageMutation.mutate(
      { 
        file, 
        employeeId: editingEmployee?.id || formData.employee_id || 'temp'
      },
      {
        onSettled: () => {
          setUploadingProfile(false)
        }
      }
    )
  }

  function handleOpenDocuments(employee) {
    setSelectedEmployeeForDocs(employee)
    setDocumentsDialogOpen(true)
  }

  function handleDocumentUpload(e) {
    e.preventDefault()
    const fileInput = document.getElementById('document-file')
    const file = fileInput?.files?.[0]
    
    if (!file) {
      toast.error("Please select a file to upload")
      return
    }

    if (!newDocument.document_name) {
      toast.error("Please enter a document name")
      return
    }

    setUploading(true)
    uploadDocumentMutation.mutate(
      { 
        employeeId: selectedEmployeeForDocs.id, 
        file, 
        documentData: newDocument 
      },
      {
        onSettled: () => {
          setUploading(false)
          if (fileInput) fileInput.value = ''
        }
      }
    )
  }

  function handleDeleteDocument(documentId) {
    if (confirm("Are you sure you want to delete this document?")) {
      deleteDocumentMutation.mutate(documentId)
    }
  }

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const filteredEmployees = employees?.filter(emp =>
    !search ||
    emp.first_name?.toLowerCase().includes(search.toLowerCase()) ||
    emp.last_name?.toLowerCase().includes(search.toLowerCase()) ||
    emp.email?.toLowerCase().includes(search.toLowerCase()) ||
    emp.employee_id?.toLowerCase().includes(search.toLowerCase()) ||
    emp.job_title?.toLowerCase().includes(search.toLowerCase()) ||
    emp.bank_name?.toLowerCase().includes(search.toLowerCase()) ||
    emp.account_number?.toLowerCase().includes(search.toLowerCase()) ||
    emp.account_holder_name?.toLowerCase().includes(search.toLowerCase())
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
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 text-white">
            <Users className="size-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Employee Management</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {filteredEmployees.length} employee{filteredEmployees.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees..."
              className="pl-10 h-10 w-full sm:w-64 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
            />
          </div>

          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open)
            if (!open) resetForm()
          }}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 size-4" /> Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full">
              <DialogHeader>
                <DialogTitle>{editingEmployee ? "Edit Employee" : "Add New Employee"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="employee_id">Employee ID</Label>
                      {!editingEmployee && (
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, employee_id: getNextEmployeeId(employees) }))}
                          className="text-[10px] text-blue-600 hover:text-blue-800 font-semibold"
                          title="Generate auto-incremented ID"
                        >
                          Auto: RAMA-
                        </button>
                      )}
                    </div>
                    <Input
                      id="employee_id"
                      value={formData.employee_id}
                      onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                      placeholder="e.g. RAMA-EMP-001"
                      className="mt-1.5 font-mono font-semibold text-xs"
                    />
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="terminated">Terminated</SelectItem>
                        <SelectItem value="on_leave">On Leave</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Profile Image Upload */}
                <div className="border-t pt-4">
                  <Label>Profile Image</Label>
                  <div className="mt-2 flex items-center gap-4">
                    {formData.profile_image_url ? (
                      <div className="relative">
                        <img 
                          src={formData.profile_image_url} 
                          alt="Profile" 
                          className="w-20 h-20 rounded-full object-cover border-2 border-slate-200"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute -top-2 -right-2 size-6 rounded-full bg-red-500 text-white hover:bg-red-600"
                          onClick={() => setFormData({ ...formData, profile_image_url: "" })}
                        >
                          <X className="size-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border-2 border-dashed border-slate-300">
                        <User className="size-8 text-slate-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <Input
                        id="profile-image"
                        type="file"
                        accept="image/*"
                        onChange={handleProfileImageUpload}
                        disabled={uploadingProfile}
                        className="mt-0"
                      />
                      {uploadingProfile && (
                        <p className="text-xs text-slate-500 mt-1">Uploading...</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first_name">First Name *</Label>
                    <Input
                      id="first_name"
                      value={formData.first_name}
                      onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name *</Label>
                    <Input
                      id="last_name"
                      value={formData.last_name}
                      onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                      required
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="job_title">Job Title *</Label>
                    <Input
                      id="job_title"
                      value={formData.job_title}
                      onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="hire_date">Hire Date *</Label>
                    <Input
                      id="hire_date"
                      type="date"
                      value={formData.hire_date}
                      onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="date_of_birth">Date of Birth</Label>
                    <Input
                      id="date_of_birth"
                      type="date"
                      value={formData.date_of_birth}
                      onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="salary">Salary</Label>
                    <Input
                      id="salary"
                      type="number"
                      value={formData.salary}
                      onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="mt-1.5"
                  />
                </div>

                <div className="border-t pt-4">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Emergency Contact</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="emergency_contact_name">Contact Name</Label>
                      <Input
                        id="emergency_contact_name"
                        value={formData.emergency_contact_name}
                        onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="emergency_contact_phone">Contact Phone</Label>
                      <Input
                        id="emergency_contact_phone"
                        value={formData.emergency_contact_phone}
                        onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                </div>

                {/* Banking & Payment Method Information */}
                <div className="border-t pt-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                      <Landmark className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">Payment & Banking Details</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Disbursement method, bank account, and account holder name</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <Label htmlFor="payment_method">Payment Method *</Label>
                      <Select
                        value={formData.payment_method}
                        onValueChange={(val) => {
                          let autoBank = formData.bank_name
                          if (val === "telebirr" && !formData.bank_name) autoBank = "Telebirr"
                          if (val === "cbe_birr" && !formData.bank_name) autoBank = "CBE Birr"
                          setFormData({ ...formData, payment_method: val, bank_name: autoBank })
                        }}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder="Select Payment Method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          <SelectItem value="telebirr">Telebirr (Mobile Wallet)</SelectItem>
                          <SelectItem value="cbe_birr">CBE Birr</SelectItem>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="cheque">Cheque</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="bank_name">Bank / Provider Name</Label>
                      <Input
                        id="bank_name"
                        list="ethiopian-banks-list"
                        placeholder="e.g. Commercial Bank of Ethiopia (CBE)"
                        value={formData.bank_name}
                        onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                        className="mt-1.5"
                      />
                      <datalist id="ethiopian-banks-list">
                        <option value="Commercial Bank of Ethiopia (CBE)" />
                        <option value="Awash Bank" />
                        <option value="Dashen Bank" />
                        <option value="Bank of Abyssinia (BOA)" />
                        <option value="Cooperative Bank of Oromia" />
                        <option value="Wegagen Bank" />
                        <option value="Hibret Bank" />
                        <option value="Nib International Bank" />
                        <option value="Zemen Bank" />
                        <option value="Oromia Bank" />
                        <option value="Berhan Bank" />
                        <option value="Bunna International Bank" />
                        <option value="Abay Bank" />
                        <option value="Global Bank Ethiopia" />
                        <option value="Sinqee Bank" />
                        <option value="Tsehay Bank" />
                        <option value="Telebirr" />
                        <option value="CBE Birr" />
                      </datalist>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="account_number">
                        {formData.payment_method === "telebirr" || formData.payment_method === "cbe_birr"
                          ? "Account / Phone Number"
                          : "Bank Account Number"}
                      </Label>
                      <Input
                        id="account_number"
                        placeholder={
                          formData.payment_method === "telebirr" || formData.payment_method === "cbe_birr"
                            ? "e.g. 0911223344"
                            : "e.g. 1000123456789"
                        }
                        value={formData.account_number}
                        onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
                        className="mt-1.5 font-mono text-xs font-semibold"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="account_holder_name">Account Holder Name</Label>
                        {(formData.first_name || formData.last_name) && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                account_holder_name: `${prev.first_name} ${prev.last_name}`.trim(),
                              }))
                            }
                            className="text-[10px] text-blue-600 hover:text-blue-800 font-semibold"
                            title="Auto-fill with employee full name"
                          >
                            Use Employee Name
                          </button>
                        )}
                      </div>
                      <Input
                        id="account_holder_name"
                        placeholder="e.g. Abebe Bikila"
                        value={formData.account_holder_name}
                        onChange={(e) => setFormData({ ...formData, account_holder_name: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="bank_branch">Branch Name (Optional)</Label>
                    <Input
                      id="bank_branch"
                      placeholder="e.g. Bole Medhanialem Branch, Mexico Branch"
                      value={formData.bank_branch}
                      onChange={(e) => setFormData({ ...formData, bank_branch: e.target.value })}
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Dashboard Access</p>
                  <div>
                    <Label htmlFor="user_id">Link to User Account (for Employee Dashboard)</Label>
                    <Select 
                      value={formData.user_id || "none"} 
                      onValueChange={(value) => setFormData({ ...formData, user_id: value === "none" ? "" : value })}
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder="Select a user account to link" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No user account linked</SelectItem>
                        {authUsers?.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.email} {user.email === formData.email && "(matches employee email)"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-500 mt-1">
                      Link this employee to a user account so they can access the employee dashboard. The user must have the same email as the employee.
                    </p>
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    {createMutation.isPending || updateMutation.isPending ? (
                      <><Loader2 className="mr-2 size-4 animate-spin" /> Saving...</>
                    ) : (
                      editingEmployee ? "Update Employee" : "Create Employee"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-900/50">
            <TableRow>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Employee</TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Employee ID</TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Job Title</TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Department</TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Payment & Bank</TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Hire Date</TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Status</TableHead>
              <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Dashboard</TableHead>
              <TableHead className="text-right font-semibold text-slate-700 dark:text-slate-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-slate-500">
                  No employees found
                </TableCell>
              </TableRow>
            ) : (
              filteredEmployees.map((employee) => (
                <TableRow key={employee.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10 bg-gradient-to-br from-blue-500 to-indigo-500">
                        {employee.profile_image_url ? (
                          <img src={employee.profile_image_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <AvatarFallback className="text-white font-semibold">
                            {employee.first_name?.[0]}{employee.last_name?.[0]}
                          </AvatarFallback>
                        )}
                      </Avatar>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {employee.first_name} {employee.last_name}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Mail className="size-3" /> {employee.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm text-slate-600 dark:text-slate-400">{employee.employee_id || "-"}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <Briefcase className="size-4 text-blue-500" /> {employee.job_title}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <Building className="size-4 text-indigo-500" /> {employee.department || "-"}
                    </div>
                  </TableCell>
                  <TableCell>
                    {employee.account_number || employee.bank_name ? (
                      <div className="text-xs space-y-0.5">
                        <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                          <Landmark className="size-3 text-emerald-600 shrink-0" />
                          <span className="truncate max-w-[130px]" title={employee.bank_name || employee.payment_method}>
                            {employee.bank_name || (employee.payment_method?.replace(/_/g, " ").toUpperCase())}
                          </span>
                        </div>
                        {employee.account_number && (
                          <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                            {employee.account_number}
                          </p>
                        )}
                        {employee.account_holder_name && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[130px]" title={employee.account_holder_name}>
                            {employee.account_holder_name}
                          </p>
                        )}
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-[10px] text-slate-500 font-normal border-dashed">
                        {employee.payment_method ? employee.payment_method.replace(/_/g, " ") : "Not Set"}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <Calendar className="size-4 text-emerald-500" /> {employee.hire_date ? new Date(employee.hire_date).toLocaleDateString() : "-"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={employee.status === "active" ? "default" : "secondary"}
                      className={
                        employee.status === "active"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-0"
                          : employee.status === "terminated"
                          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0"
                      }
                    >
                      {employee.status === "active" && <CheckCircle2 className="size-3 mr-1" />}
                      {employee.status === "terminated" && <AlertCircle className="size-3 mr-1" />}
                      {employee.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {employee.user_id ? (
                      <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-0">
                        <CheckCircle2 className="size-3 mr-1" /> Linked
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400 border-0">
                        Not Linked
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setViewingEmployee(employee)} title="View Employee Profile">
                        <Eye className="size-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleOpenDocuments(employee)} title="Employee Documents">
                        <FolderOpen className="size-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(employee)} title="Edit Employee">
                        <Edit className="size-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleDelete(employee.id)} title="Delete Employee">
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        </div>
      </div>

      {/* Documents Dialog */}
      <Dialog open={documentsDialogOpen} onOpenChange={(open) => {
        setDocumentsDialogOpen(open)
        if (!open) setSelectedEmployeeForDocs(null)
      }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Documents - {selectedEmployeeForDocs?.first_name} {selectedEmployeeForDocs?.last_name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Upload Form */}
            <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4">
              <h3 className="font-medium text-slate-900 dark:text-white mb-3">Upload New Document</h3>
              <form onSubmit={handleDocumentUpload} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="document_name">Document Name *</Label>
                    <Input
                      id="document_name"
                      value={newDocument.document_name}
                      onChange={(e) => setNewDocument({ ...newDocument, document_name: e.target.value })}
                      placeholder="e.g., Employment Contract"
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="document_type">Document Type</Label>
                    <Select value={newDocument.document_type} onValueChange={(value) => setNewDocument({ ...newDocument, document_type: value })}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cv">CV/Resume</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="id_card">ID Card</SelectItem>
                        <SelectItem value="certificate">Certificate</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="document-file">File *</Label>
                  <Input
                    id="document-file"
                    type="file"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newDocument.description}
                    onChange={(e) => setNewDocument({ ...newDocument, description: e.target.value })}
                    placeholder="Optional description of the document"
                    className="mt-1"
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    type="submit" 
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    disabled={uploading}
                  >
                    {uploading ? (
                      <><Loader2 className="mr-2 size-4 animate-spin" /> Uploading...</>
                    ) : (
                      <><Upload className="mr-2 size-4" /> Upload Document</>
                    )}
                  </Button>
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setNewDocument({ document_name: "", document_type: "other", description: "" })
                      const fileInput = document.getElementById('document-file')
                      if (fileInput) fileInput.value = ''
                    }}
                    disabled={uploading}
                  >
                    <Plus className="mr-2 size-4" /> Add Another
                  </Button>
                </div>
              </form>
            </div>

            {/* Documents List */}
            <div>
              <h3 className="font-medium text-slate-900 dark:text-white mb-3">
                Uploaded Documents ({employeeDocuments?.length || 0})
              </h3>
              
              {documentsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="size-6 animate-spin text-slate-400" />
                </div>
              ) : !employeeDocuments || employeeDocuments.length === 0 ? (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                  No documents uploaded yet
                </div>
              ) : (
                <div className="space-y-2">
                  {employeeDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                          <FileText className="size-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white truncate">{doc.document_name}</p>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {doc.document_type}
                            </Badge>
                            <span>{formatFileSize(doc.file_size)}</span>
                            <span>{new Date(doc.uploaded_at).toLocaleDateString()}</span>
                          </div>
                          {doc.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">{doc.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button size="sm" variant="outline" onClick={() => window.open(doc.file_url, '_blank')}>
                          <Eye className="size-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => window.open(doc.file_url, '_blank')}>
                          <Download className="size-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleDeleteDocument(doc.id)}>
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Employee Profile Dialog */}
      <Dialog open={!!viewingEmployee} onOpenChange={(open) => {
        if (!open) setViewingEmployee(null)
      }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full">
          {viewingEmployee && (
            <div className="space-y-5">
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <Avatar className="size-14 bg-gradient-to-br from-blue-500 to-indigo-500 border-2 border-white shadow-sm">
                    {viewingEmployee.profile_image_url ? (
                      <img src={viewingEmployee.profile_image_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <AvatarFallback className="text-white font-bold text-base">
                        {viewingEmployee.first_name?.[0]}{viewingEmployee.last_name?.[0]}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div>
                    <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
                      {viewingEmployee.first_name} {viewingEmployee.last_name}
                    </DialogTitle>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {viewingEmployee.employee_id || "No ID assigned"} • {viewingEmployee.job_title}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              {/* Payment & Banking Summary Card */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-sm">
                      <Landmark className="size-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-300 uppercase tracking-wider">
                        Banking & Payment Information
                      </h4>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                        Method: {viewingEmployee.payment_method?.replace(/_/g, " ").toUpperCase() || "BANK TRANSFER"}
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-600 text-white border-0 text-[10px]">
                    {viewingEmployee.status?.toUpperCase() || "ACTIVE"}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-emerald-500/15">
                  <div>
                    <span className="text-slate-500 text-[11px] block">Bank / Provider</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {viewingEmployee.bank_name || "Not specified"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Account Number</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {viewingEmployee.account_number || "Not specified"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Account Holder</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {viewingEmployee.account_holder_name || `${viewingEmployee.first_name} ${viewingEmployee.last_name}`}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">Branch</span>
                    <span className="text-slate-700 dark:text-slate-300">
                      {viewingEmployee.bank_branch || "Main / Default"}
                    </span>
                  </div>
                </div>
              </div>

              {/* General Employment Details */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-slate-500 block">Department</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{viewingEmployee.department || "N/A"}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Hire Date</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {viewingEmployee.hire_date ? new Date(viewingEmployee.hire_date).toLocaleDateString() : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Email</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{viewingEmployee.email}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Phone</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{viewingEmployee.phone || "N/A"}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Location</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {[viewingEmployee.address, viewingEmployee.city, viewingEmployee.country].filter(Boolean).join(", ") || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Emergency Contact</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {viewingEmployee.emergency_contact_name 
                      ? `${viewingEmployee.emergency_contact_name} (${viewingEmployee.emergency_contact_phone || "No phone"})`
                      : "N/A"}
                  </span>
                </div>
              </div>

              <DialogFooter className="gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setViewingEmployee(null)}>
                  Close
                </Button>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => {
                  const emp = viewingEmployee
                  setViewingEmployee(null)
                  handleEdit(emp)
                }}>
                  <Edit className="size-3.5 mr-1.5" /> Edit Profile
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
