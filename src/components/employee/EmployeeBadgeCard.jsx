import React, { useState, useRef } from "react"
import { QRCodeSVG } from "qrcode.react"
import html2canvas from "html2canvas"
import { toast } from "sonner"
import defaultLogo from "@/assets/logo.png"
import { Button } from "@/components/ui/button"
import {
  User,
  Briefcase,
  Calendar,
  Phone,
  Mail,
  Globe,
  MapPin,
  Download,
  Printer,
  RotateCw,
  ShieldCheck,
  Loader2,
  Columns2,
} from "lucide-react"

const DEFAULT_COMPANY = {
  name: "RAMA Software & IT Solutions",
  tagline: "Your Technology Partner",
  website: "www.ramaitsolution.com",
  url: "https://ramaitsolution.com/",
  email: "info@ramasoftware.com",
  phone: "+251-914-554432",
  address: "Addis Ababa, Ethiopia",
}

export function EmployeeBadgeCard({
  employee,
  companySettings,
  customization,
  showControls = true,
  defaultView = "both", // "front" | "back" | "both"
  className = "",
}) {
  const [view, setView] = useState(defaultView)
  const [downloading, setDownloading] = useState(false)
  const frontRef = useRef(null)
  const backRef = useRef(null)
  const bothRef = useRef(null)

  if (!employee) return null

  const companyName = companySettings?.company_name || DEFAULT_COMPANY.name
  const companyTagline = companySettings?.tagline || DEFAULT_COMPANY.tagline
  const companyLogo = companySettings?.company_logo_url || defaultLogo
  const companyWebsite = companySettings?.company_website || DEFAULT_COMPANY.website
  const companyEmail = companySettings?.company_email || DEFAULT_COMPANY.email
  const companyPhone = companySettings?.company_phone || DEFAULT_COMPANY.phone
  const companyAddress = companySettings?.company_address || DEFAULT_COMPANY.address

  const fullName =
    `${employee.first_name || ""} ${employee.last_name || ""}`.trim() ||
    employee.full_name ||
    "Employee Name"
  const initials =
    `${employee.first_name?.[0] || ""}${employee.last_name?.[0] || ""}`.toUpperCase() ||
    fullName.slice(0, 2).toUpperCase() ||
    "EM"

  const cardStyle = {
    backgroundColor:
      customization?.background_color ||
      companySettings?.id_card_background_color ||
      "#ffffff",
    color:
      customization?.text_color ||
      companySettings?.id_card_text_color ||
      "#0f172a",
    accentColor:
      customization?.accent_color ||
      companySettings?.id_card_accent_color ||
      "#0D3B8E",
    headerColor: "#071B3B",
    fontFamily:
      customization?.font_family ||
      companySettings?.id_card_font_family ||
      "sans-serif",
    fontSize:
      customization?.font_size === "small"
        ? "0.875rem"
        : customization?.font_size === "large"
        ? "1.0625rem"
        : "0.95rem",
    qrCodeSize: Number(
      customization?.qr_code_size ||
        companySettings?.id_card_qr_code_size ||
        76
    ),
    borderRadius: Number(
      customization?.border_radius ||
        companySettings?.id_card_border_radius ||
        18
    ),
    cardWidth: Number(
      customization?.card_width || companySettings?.id_card_card_width || 340
    ),
    cardHeight: Number(
      customization?.card_height || companySettings?.id_card_card_height || 540
    ),
    headerHeight: Number(
      customization?.header_height ||
        companySettings?.id_card_header_height ||
        140
    ),
    showPhone: customization?.show_phone !== false,
    showDepartment: customization?.show_department !== false,
  }

  const qrValue =
    employee.employee_id
      ? `${DEFAULT_COMPANY.url}?employee=${encodeURIComponent(employee.employee_id)}`
      : DEFAULT_COMPANY.url

  async function handleDownload(target = "current") {
    const node =
      target === "front"
        ? frontRef.current
        : target === "back"
        ? backRef.current
        : view === "front"
        ? frontRef.current
        : view === "back"
        ? backRef.current
        : bothRef.current

    if (!node) return

    setDownloading(true)
    try {
      const canvas = await html2canvas(node, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
      })

      const suffix =
        target === "front" || view === "front"
          ? "front"
          : target === "back" || view === "back"
          ? "back"
          : "front-and-back"
      const safeId = (employee.employee_id || fullName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")

      const link = document.createElement("a")
      link.download = `rama-badge-${safeId}-${suffix}.png`
      link.href = canvas.toDataURL("image/png")
      link.click()
      toast.success("ID badge downloaded as PNG")
    } catch (err) {
      console.error("Badge download failed:", err)
      toast.error("Failed to download badge image")
    } finally {
      setDownloading(false)
    }
  }

  function handlePrint() {
    window.print()
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          .rama-badge-print-area,
          .rama-badge-print-area * {
            visibility: visible !important;
          }
          .rama-badge-print-area {
            position: fixed !important;
            inset: 0 !important;
            display: flex !important;
            flex-wrap: nowrap !important;
            justify-content: center !important;
            align-items: center !important;
            gap: 28px !important;
            padding: 20px !important;
            background: #ffffff !important;
            z-index: 99999 !important;
          }
          .rama-badge-card {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          @page {
            size: auto;
            margin: 10mm;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-xs print:hidden">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setView("front")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                view === "front"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => setView("back")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                view === "back"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <RotateCw className="size-3" /> Back
            </button>
            <button
              type="button"
              onClick={() => setView("both")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                view === "both"
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Columns2 className="size-3" /> Both Sides
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDownload("current")}
              disabled={downloading}
            >
              {downloading ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="mr-1.5 size-3.5" />
                  Download PNG
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handlePrint}
              className="bg-[#0D3B8E] hover:bg-[#071B3B] text-white"
            >
              <Printer className="mr-1.5 size-3.5" />
              Print Badge
            </Button>
          </div>
        </div>
      )}

      {/* Badge Stage */}
      <div className="flex justify-center overflow-x-auto py-4 px-2">
        <div
          ref={bothRef}
          className="rama-badge-print-area flex flex-col sm:flex-row items-center justify-center gap-8"
        >
          {(view === "front" || view === "both") && (
            <BadgeFront
              ref={frontRef}
              employee={employee}
              fullName={fullName}
              initials={initials}
              companyLogo={companyLogo}
              companyName={companyName}
              companyTagline={companyTagline}
              companyWebsite={companyWebsite}
              qrValue={qrValue}
              cardStyle={cardStyle}
            />
          )}

          {(view === "back" || view === "both") && (
            <BadgeBack
              ref={backRef}
              employee={employee}
              fullName={fullName}
              companyLogo={companyLogo}
              companyName={companyName}
              companyTagline={companyTagline}
              companyWebsite={companyWebsite}
              companyEmail={companyEmail}
              companyPhone={companyPhone}
              companyAddress={companyAddress}
              qrValue={qrValue}
              cardStyle={cardStyle}
            />
          )}
        </div>
      </div>
    </div>
  )
}

const BadgeFront = React.forwardRef(function BadgeFront(
  {
    employee,
    fullName,
    initials,
    companyLogo,
    companyName,
    companyTagline,
    companyWebsite,
    qrValue,
    cardStyle,
  },
  ref
) {
  const isActive = !employee.status || employee.status === "active"

  return (
    <div
      ref={ref}
      className="rama-badge-card relative overflow-hidden shadow-2xl flex flex-col shrink-0 border border-slate-200/80"
      style={{
        backgroundColor: cardStyle.backgroundColor,
        color: cardStyle.color,
        fontFamily: cardStyle.fontFamily,
        width: `${cardStyle.cardWidth}px`,
        height: `${cardStyle.cardHeight}px`,
        borderRadius: `${cardStyle.borderRadius}px`,
        fontSize: cardStyle.fontSize,
      }}
    >
      {/* Top Corporate Header */}
      <div
        className="relative overflow-hidden flex flex-col items-center justify-start pt-3 px-4"
        style={{
          height: `${cardStyle.headerHeight}px`,
          background: `linear-gradient(145deg, ${cardStyle.headerColor} 0%, ${cardStyle.accentColor} 100%)`,
        }}
      >
        {/* Lanyard slot */}
        <div className="w-12 h-2.5 rounded-full bg-white/90 border border-black/10 shadow-inner mb-2.5" />

        {/* Decorative arcs */}
        <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 w-44 h-44 rounded-full bg-white/5" />

        {/* Logo + Company Name */}
        <div className="relative z-10 flex items-center gap-2.5 max-w-full">
          <div className="bg-white rounded-lg p-1 shadow-md shrink-0">
            <img
              src={companyLogo}
              alt={companyName}
              className="h-8 w-auto object-contain"
              crossOrigin="anonymous"
            />
          </div>
          <div className="text-left min-w-0">
            <p className="font-bold text-white text-sm leading-tight truncate">
              {companyName}
            </p>
            <p className="text-[10px] text-white/75 tracking-wide truncate">
              {companyTagline}
            </p>
          </div>
        </div>

        {/* Official ID Pill */}
        <div className="relative z-10 mt-2 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[9px] font-bold tracking-[0.16em] text-white uppercase">
          Official Employee ID
        </div>
      </div>

      {/* Curved accent divider */}
      <div
        className="h-1.5 w-full"
        style={{
          background: `linear-gradient(90deg, #f59e0b 0%, ${cardStyle.accentColor} 50%, #f59e0b 100%)`,
        }}
      />

      {/* Profile Photo & Name */}
      <div className="px-5 -mt-11 relative z-10 flex flex-col items-center">
        <div className="relative">
          <div
            className="w-24 h-24 rounded-full border-4 border-white shadow-xl overflow-hidden bg-white"
            style={{ boxShadow: `0 8px 24px -6px ${cardStyle.accentColor}66` }}
          >
            {employee.profile_image_url ? (
              <img
                src={employee.profile_image_url}
                alt={fullName}
                className="w-full h-full object-cover"
                crossOrigin="anonymous"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-white text-3xl font-bold"
                style={{
                  background: `linear-gradient(135deg, ${cardStyle.accentColor}, ${cardStyle.headerColor})`,
                }}
              >
                {initials}
              </div>
            )}
          </div>
          {/* Verified / active dot */}
          <span
            className={`absolute bottom-1 right-1 size-5 rounded-full border-2 border-white flex items-center justify-center ${
              isActive ? "bg-emerald-500" : "bg-amber-500"
            }`}
            title={isActive ? "Active Employee" : employee.status}
          >
            <ShieldCheck className="size-3 text-white" />
          </span>
        </div>

        <h3
          className="mt-2.5 text-lg font-extrabold text-center leading-tight tracking-tight"
          style={{ color: cardStyle.color }}
        >
          {fullName}
        </h3>
        <p
          className="text-xs font-bold mt-0.5 uppercase tracking-wider text-center"
          style={{ color: cardStyle.accentColor }}
        >
          {employee.job_title || "Team Member"}
        </p>

        {cardStyle.showDepartment && employee.department && (
          <div
            className="mt-1.5 px-3 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: cardStyle.accentColor + "15",
              color: cardStyle.accentColor,
            }}
          >
            {employee.department}
          </div>
        )}
      </div>

      {/* Details Grid + QR Code */}
      <div className="px-5 mt-4 flex items-center gap-3 flex-1">
        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex items-center gap-2">
            <div
              className="p-1.5 rounded-md shrink-0"
              style={{ backgroundColor: cardStyle.accentColor + "14" }}
            >
              <User className="size-3.5" style={{ color: cardStyle.accentColor }} />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] opacity-60 uppercase tracking-wider leading-none">
                ID Number
              </p>
              <p className="text-xs font-bold font-mono truncate mt-0.5">
                {employee.employee_id || "RAMA-EMP"}
              </p>
            </div>
          </div>

          {employee.hire_date && (
            <div className="flex items-center gap-2">
              <div
                className="p-1.5 rounded-md shrink-0"
                style={{ backgroundColor: cardStyle.accentColor + "14" }}
              >
                <Calendar className="size-3.5" style={{ color: cardStyle.accentColor }} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] opacity-60 uppercase tracking-wider leading-none">
                  Issued / Joined
                </p>
                <p className="text-xs font-semibold truncate mt-0.5">
                  {new Date(employee.hire_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}

          {cardStyle.showPhone && employee.phone && (
            <div className="flex items-center gap-2">
              <div
                className="p-1.5 rounded-md shrink-0"
                style={{ backgroundColor: cardStyle.accentColor + "14" }}
              >
                <Phone className="size-3.5" style={{ color: cardStyle.accentColor }} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] opacity-60 uppercase tracking-wider leading-none">
                  Phone
                </p>
                <p className="text-xs font-semibold truncate mt-0.5">
                  {employee.phone}
                </p>
              </div>
            </div>
          )}

          {employee.email && (
            <div className="flex items-center gap-2">
              <div
                className="p-1.5 rounded-md shrink-0"
                style={{ backgroundColor: cardStyle.accentColor + "14" }}
              >
                <Mail className="size-3.5" style={{ color: cardStyle.accentColor }} />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] opacity-60 uppercase tracking-wider leading-none">
                  Email
                </p>
                <p className="text-[11px] font-semibold truncate mt-0.5">
                  {employee.email}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center shrink-0">
          <div
            className="bg-white p-1.5 rounded-xl shadow-md border"
            style={{ borderColor: cardStyle.accentColor + "30" }}
          >
            <QRCodeSVG
              value={qrValue}
              size={cardStyle.qrCodeSize}
              level="M"
              includeMargin={false}
            />
          </div>
          <span className="text-[8px] font-semibold uppercase tracking-widest opacity-55 mt-1">
            Scan to verify
          </span>
        </div>
      </div>

      {/* Footer Strip */}
      <div
        className="px-4 py-2.5 flex items-center justify-between text-[10px] font-semibold text-white"
        style={{
          background: `linear-gradient(90deg, ${cardStyle.headerColor} 0%, ${cardStyle.accentColor} 100%)`,
        }}
      >
        <span className="flex items-center gap-1 opacity-90 truncate">
          <Globe className="size-3 shrink-0" />
          {companyWebsite}
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-bold ${
            isActive ? "bg-emerald-400/25 text-emerald-100" : "bg-amber-400/25 text-amber-100"
          }`}
        >
          {employee.status || "ACTIVE"}
        </span>
      </div>
    </div>
  )
})

const BadgeBack = React.forwardRef(function BadgeBack(
  {
    employee,
    fullName,
    companyLogo,
    companyName,
    companyTagline,
    companyWebsite,
    companyEmail,
    companyPhone,
    companyAddress,
    qrValue,
    cardStyle,
  },
  ref
) {
  return (
    <div
      ref={ref}
      className="rama-badge-card relative overflow-hidden shadow-2xl flex flex-col shrink-0 border border-slate-200/80"
      style={{
        backgroundColor: cardStyle.backgroundColor,
        color: cardStyle.color,
        fontFamily: cardStyle.fontFamily,
        width: `${cardStyle.cardWidth}px`,
        height: `${cardStyle.cardHeight}px`,
        borderRadius: `${cardStyle.borderRadius}px`,
        fontSize: cardStyle.fontSize,
      }}
    >
      {/* Top Strip */}
      <div
        className="pt-3 pb-4 px-5 flex flex-col items-center relative overflow-hidden"
        style={{
          background: `linear-gradient(145deg, ${cardStyle.headerColor} 0%, ${cardStyle.accentColor} 100%)`,
        }}
      >
        <div className="w-12 h-2.5 rounded-full bg-white/90 border border-black/10 shadow-inner mb-3" />
        <div className="bg-white rounded-xl px-3 py-1.5 shadow-md">
          <img
            src={companyLogo}
            alt={companyName}
            className="h-8 w-auto object-contain"
            crossOrigin="anonymous"
          />
        </div>
        <p className="mt-2 text-xs font-bold text-white tracking-wide text-center">
          {companyName}
        </p>
        <p className="text-[9px] text-white/75 tracking-widest uppercase">
          {companyTagline}
        </p>
      </div>

      {/* Gold/Accent Divider */}
      <div
        className="h-1.5 w-full"
        style={{
          background: `linear-gradient(90deg, #f59e0b 0%, ${cardStyle.accentColor} 50%, #f59e0b 100%)`,
        }}
      />

      {/* Body Content */}
      <div className="px-5 py-4 flex-1 flex flex-col justify-between text-center">
        <div>
          <p
            className="text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{ color: cardStyle.accentColor }}
          >
            Official Authorization
          </p>
          <p className="mt-2 text-[11px] leading-relaxed opacity-85">
            This card certifies that{" "}
            <strong className="font-bold opacity-100">{fullName}</strong> is an
            authorized employee and official representative of{" "}
            <strong className="font-bold opacity-100">{companyName}</strong>.
          </p>
          <p className="mt-2 text-[10px] leading-relaxed opacity-65">
            This badge remains the property of {companyName} and must be
            presented upon request during official visits, client meetings, or
            site operations.
          </p>
        </div>

        {/* Emergency Contact Box */}
        <div
          className="rounded-xl p-2.5 text-left border"
          style={{
            backgroundColor: cardStyle.accentColor + "08",
            borderColor: cardStyle.accentColor + "25",
          }}
        >
          <p
            className="text-[9px] font-bold uppercase tracking-wider mb-1"
            style={{ color: cardStyle.accentColor }}
          >
            If Found, Please Return To
          </p>
          <div className="space-y-1 text-[10px]">
            <p className="flex items-center gap-1.5 opacity-85">
              <MapPin className="size-3 shrink-0" style={{ color: cardStyle.accentColor }} />
              <span className="truncate">{companyAddress}</span>
            </p>
            <p className="flex items-center gap-1.5 opacity-85">
              <Phone className="size-3 shrink-0" style={{ color: cardStyle.accentColor }} />
              <span className="truncate">{companyPhone}</span>
            </p>
            <p className="flex items-center gap-1.5 opacity-85">
              <Mail className="size-3 shrink-0" style={{ color: cardStyle.accentColor }} />
              <span className="truncate">{companyEmail}</span>
            </p>
          </div>
          {employee.emergency_contact_name && (
            <div className="mt-2 pt-1.5 border-t border-slate-200/80 text-[10px]">
              <p className="text-[8px] uppercase tracking-wider opacity-60 font-semibold">
                Emergency Contact
              </p>
              <p className="font-semibold truncate">
                {employee.emergency_contact_name}
                {employee.emergency_contact_phone
                  ? ` • ${employee.emergency_contact_phone}`
                  : ""}
              </p>
            </div>
          )}
        </div>

        {/* Authorized Signature + Small QR */}
        <div className="flex items-end justify-between gap-3 pt-2">
          <div className="flex-1 text-left">
            <div className="border-b border-slate-400/70 pb-1 mb-1">
              <p className="text-[9px] italic opacity-50">Authorized Signatory</p>
            </div>
            <p className="text-[9px] font-bold uppercase tracking-wider opacity-75">
              Human Resources
            </p>
            <p className="text-[9px] opacity-55">
              ID: <span className="font-mono font-semibold">{employee.employee_id || "N/A"}</span>
            </p>
          </div>

          <div className="bg-white p-1 rounded-lg border border-slate-200 shrink-0">
            <QRCodeSVG value={qrValue} size={46} level="M" includeMargin={false} />
          </div>
        </div>
      </div>

      {/* Bottom Strip */}
      <div
        className="px-4 py-2 text-center text-[10px] font-semibold text-white"
        style={{
          background: `linear-gradient(90deg, ${cardStyle.headerColor} 0%, ${cardStyle.accentColor} 100%)`,
        }}
      >
        <span className="flex items-center justify-center gap-1.5 opacity-95">
          <Globe className="size-3" />
          {companyWebsite}
        </span>
      </div>
    </div>
  )
})

export default EmployeeBadgeCard
