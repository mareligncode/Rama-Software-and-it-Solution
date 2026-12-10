import { useEffect, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Loader2, Pause, Play, ExternalLink, Lock, Save, LogOut } from "lucide-react"

const DEFAULT_PAUSE_MESSAGE =
  "This application is currently paused for maintenance or updates. Please check back shortly."
const CONTROL_PASSCODE = "12345678900987654321"
const SESSION_KEY = "rama_control_passcode"

export default function ProjectControl() {
  const qc = useQueryClient()
  const [passcodeInput, setPasscodeInput] = useState("")
  const [unlockedPasscode, setUnlockedPasscode] = useState(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY)
      return saved === CONTROL_PASSCODE ? saved : ""
    } catch {
      return ""
    }
  })
  const [pauseMessage, setPauseMessage] = useState(() => {
    try {
      return localStorage.getItem("rama_project_pause_message") || DEFAULT_PAUSE_MESSAGE
    } catch {
      return DEFAULT_PAUSE_MESSAGE
    }
  })

  const isUnlocked = unlockedPasscode === CONTROL_PASSCODE

  const { data: siteStatus, isLoading: statusLoading } = useQuery({
    queryKey: ["site-status"],
    enabled: isUnlocked,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_status")
        .select("is_paused, pause_message")
        .eq("id", 1)
        .maybeSingle()
      if (error) {
        return {
          is_paused: false,
          pause_message: DEFAULT_PAUSE_MESSAGE,
          missingTable: true,
        }
      }
      return {
        is_paused: Boolean(data?.is_paused),
        pause_message: data?.pause_message || DEFAULT_PAUSE_MESSAGE,
        missingTable: false,
      }
    },
  })

  useEffect(() => {
    if (siteStatus?.pause_message) {
      setPauseMessage(siteStatus.pause_message)
    }
  }, [siteStatus?.pause_message])

  const updateStatusMutation = useMutation({
    mutationFn: async ({ nextPaused, nextMessage }) => {
      const finalMsg = (nextMessage || "").trim() || DEFAULT_PAUSE_MESSAGE
      const { data, error } = await supabase.rpc("set_site_status", {
        p_passcode: unlockedPasscode,
        p_is_paused: nextPaused,
        p_pause_message: finalMsg,
      })
      if (error) throw error

      try {
        localStorage.setItem("rama_project_paused", nextPaused ? "true" : "false")
        localStorage.setItem("rama_project_pause_message", finalMsg)
      } catch {
        // ignore
      }

      return data || { is_paused: nextPaused, pause_message: finalMsg }
    },
    onSuccess: (res, variables) => {
      qc.invalidateQueries({ queryKey: ["site-status"] })
      if (variables.onlyMessage) {
        toast.success("Pause message updated!")
      } else {
        toast.success(
          res?.is_paused
            ? "Project paused globally for all visitors"
            : "Project resumed globally for all visitors"
        )
      }
    },
    onError: (err) => {
      toast.error(err?.message || "Failed to update project status")
    },
  })

  function handleUnlock(e) {
    e.preventDefault()
    if (passcodeInput !== CONTROL_PASSCODE) {
      toast.error("Invalid passcode")
      return
    }
    try {
      sessionStorage.setItem(SESSION_KEY, passcodeInput)
    } catch {
      // ignore
    }
    setUnlockedPasscode(passcodeInput)
    setPasscodeInput("")
    toast.success("Access granted")
  }

  function handleLock() {
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // ignore
    }
    setUnlockedPasscode("")
    toast.success("Locked")
  }

  const isPaused = Boolean(siteStatus?.is_paused)

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[#071B3B] via-slate-900 to-slate-800 text-slate-100">
      <div className="w-full max-w-md bg-slate-900/85 border border-slate-700/60 rounded-3xl p-8 shadow-2xl backdrop-blur-xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-blue-400">/ma/yo/prote</p>
            <h1 className="text-xl font-extrabold tracking-tight text-white">Project Control</h1>
          </div>
          {isUnlocked && (
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                isPaused
                  ? "bg-rose-500/15 border-rose-500/35 text-rose-300"
                  : "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
              }`}
            >
              {isPaused ? "Paused" : "Live"}
            </span>
          )}
        </div>

        {!isUnlocked ? (
          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Lock className="size-3.5 text-blue-400" />
              <span>Enter passcode to access project controls.</span>
            </div>
            <div>
              <Label className="text-xs text-slate-300">Passcode</Label>
              <Input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                required
                autoFocus
                placeholder="Enter passcode..."
                className="mt-1 bg-slate-950/70 border-slate-700 text-white font-mono"
              />
            </div>
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              Unlock Controls
            </Button>
          </form>
        ) : statusLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="size-7 animate-spin text-blue-400" />
          </div>
        ) : (
          <div className="space-y-5">
            {siteStatus?.missingTable && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                Run <code>project-pause-migration.sql</code> in Supabase SQL Editor to enable global pause/resume.
              </div>
            )}

            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-800/70 border border-slate-700/70">
              <div className="flex items-center gap-3">
                <div
                  className={`size-10 rounded-xl flex items-center justify-center border ${
                    isPaused
                      ? "bg-rose-500/15 border-rose-500/30 text-rose-400"
                      : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                  }`}
                >
                  {isPaused ? <Pause className="size-5" /> : <Play className="size-5 fill-current" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    {isPaused ? "Project Paused" : "Project Running"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {isPaused ? "ON — Maintenance screen active globally" : "OFF — Website live for all visitors"}
                  </p>
                </div>
              </div>

              <Switch
                checked={isPaused}
                disabled={updateStatusMutation.isPending}
                onCheckedChange={(checked) =>
                  updateStatusMutation.mutate({
                    nextPaused: checked,
                    nextMessage: pauseMessage,
                    onlyMessage: false,
                  })
                }
                aria-label="Toggle project pause"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-slate-300">Paused Screen Message</Label>
              <Textarea
                value={pauseMessage}
                onChange={(e) => setPauseMessage(e.target.value)}
                rows={3}
                placeholder={DEFAULT_PAUSE_MESSAGE}
                className="bg-slate-950/70 border-slate-700 text-white text-xs leading-relaxed"
              />
              <Button
                type="button"
                variant="secondary"
                disabled={updateStatusMutation.isPending}
                onClick={() =>
                  updateStatusMutation.mutate({
                    nextPaused: isPaused,
                    nextMessage: pauseMessage,
                    onlyMessage: true,
                  })
                }
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs"
              >
                {updateStatusMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                ) : (
                  <Save className="size-3.5 mr-1.5" />
                )}
                Save Message
              </Button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href="#/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                <ExternalLink className="size-3.5" /> Open Project
              </a>
              <Button
                type="button"
                variant="outline"
                onClick={handleLock}
                className="bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 text-xs"
              >
                <LogOut className="size-3.5 mr-1.5" /> Lock
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
