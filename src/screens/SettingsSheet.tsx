import { useState } from 'react'
import { CloseIcon } from '../art/icons'
import { Dialog } from '../components/Dialog'
import { useToast } from '../components/Toast'
import { navigate, paths } from '../router'
import { useJournal } from '../storage/JournalProvider'
import { t } from '../strings.he'
import './SettingsSheet.css'
import { fieldDir } from '../components/fieldDir'

/** Settings (SPEC §3): rename, and delete all data behind an in-page confirm. */
export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { journal, setName, resetAll } = useJournal()
  const toast = useToast()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  async function deleteEverything() {
    setBusy(true)
    await resetAll()
    setBusy(false)
    setConfirming(false)
    onClose()
    navigate(paths.welcome(), { replace: true, dir: 'back' })
    toast.show(t.deleted)
  }

  return (
    <>
      <Dialog open={open && !confirming} onClose={onClose} labelledBy="settings-title" variant="sheet">
        <div className="settings__head">
          <h2 id="settings-title" className="settings__title">
            {t.settingsTitle}
          </h2>
          <button type="button" className="settings__close tap" aria-label={t.close} onClick={onClose}>
            <CloseIcon size={20} />
          </button>
        </div>
        <label className="label">
          {t.settingsNameLabel}
          <input
            className="fld"
            type="text"
            dir={fieldDir(journal?.name ?? '')}
            autoComplete="given-name"
            maxLength={40}
            value={journal?.name ?? ''}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <p className="settings__privacy">{t.settingsPrivacy}</p>
        <button type="button" className="btn btn--secondary settings__delete" onClick={() => setConfirming(true)}>
          {t.deleteAll}
        </button>
      </Dialog>

      <Dialog open={open && confirming} onClose={() => setConfirming(false)} labelledBy="confirm-title">
        <h2 id="confirm-title" className="settings__title">
          {t.deleteConfirmTitle}
        </h2>
        <p className="settings__confirm-body">{t.deleteConfirmBody}</p>
        <div className="settings__confirm-actions">
          <button type="button" className="btn btn--highlight" onClick={deleteEverything} disabled={busy} aria-busy={busy || undefined}>
            {t.deleteConfirmCta}
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => setConfirming(false)} autoFocus>
            {t.cancel}
          </button>
        </div>
      </Dialog>
    </>
  )
}
