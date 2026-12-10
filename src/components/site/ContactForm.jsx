import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { useSiteLang, SITE_COPY } from "@/lib/siteI18n"

export function ContactForm() {
  const { lang } = useSiteLang()
  const copy = SITE_COPY[lang].contact
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function sendTelegramNotification(data) {
    const token = import.meta.env.VITE_TELEGRAM_BOT_TOKEN
    let chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID

    if (!token || !chatId) {
      console.warn("Telegram bot token or chat ID is missing in environment variables.")
      return
    }

    // Clean up chatId if it contains labels like "Id:" or whitespace
    chatId = String(chatId).replace(/^[^\d-]+/, "").trim()

    function escapeHtml(text) {
      if (!text) return ""
      return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
    }

    const htmlText = `<b>📬 New Contact Form Submission</b>\n\n` +
      `<b>👤 Name:</b> ${escapeHtml(data.full_name)}\n` +
      `<b>📧 Email:</b> ${escapeHtml(data.email)}\n` +
      `<b>📞 Phone:</b> ${escapeHtml(data.phone || "Not provided")}\n\n` +
      `<b>📝 Message:</b>\n${escapeHtml(data.message)}`

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: htmlText,
          parse_mode: "HTML",
        }),
      })

      const result = await res.json()
      if (!res.ok) {
        console.error("Telegram API Error:", result)
      }
    } catch (err) {
      console.error("Failed to send Telegram notification:", err)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setIsSubmitting(true)

    const payload = {
      full_name: formData.full_name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || null,
      message: formData.message.trim(),
    }

    try {
      const { error } = await supabase.from("contact_messages").insert(payload)

      if (error) throw error

      // Send telegram notification (runs in parallel or after insert)
      await sendTelegramNotification(payload)

      toast.success(copy.success)
      setFormData({ full_name: "", email: "", phone: "", message: "" })
    } catch (error) {
      toast.error(copy.error)
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 max-w-2xl mx-auto space-y-4 pointer-events-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name" className="text-white">{copy.fullName}</Label>
          <Input
            id="name"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            required
            className="mt-2 bg-white/10 border-white/20 text-white placeholder:text-white/50"
            placeholder={copy.fullNamePlaceholder}
          />
        </div>
        <div>
          <Label htmlFor="email" className="text-white">{copy.email}</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className="mt-2 bg-white/10 border-white/20 text-white placeholder:text-white/50"
            placeholder={copy.emailPlaceholder}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="phone" className="text-white">{copy.phone}</Label>
        <Input
          id="phone"
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="mt-2 bg-white/10 border-white/20 text-white placeholder:text-white/50"
          placeholder={copy.phonePlaceholder}
        />
      </div>
      <div>
        <Label htmlFor="message" className="text-white">{copy.message}</Label>
        <Textarea
          id="message"
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          required
          rows={5}
          className="mt-2 bg-white/10 border-white/20 text-white placeholder:text-white/50"
          placeholder={copy.messagePlaceholder}
        />
      </div>
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-white text-[oklch(0.26_0.072_263)] hover:bg-white/90 rounded-full"
      >
        {isSubmitting ? copy.submitting : copy.submit}
      </Button>
    </form>
  )
}
