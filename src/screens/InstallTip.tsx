import { useState } from 'react'
import { CloseIcon, PlusSquareIcon, ShareIcon } from '../art/icons'
import { detectPlatform, runInstallPrompt, useInstallPrompt } from '../pwa/install'
import { isStandalone } from '../router'
import { FLAG_INSTALL_TIP, getFlag, setFlag } from '../storage/flags'
import { t } from '../strings.he'
import './InstallTip.css'

/**
 * One-time, dismissible tip (SPEC §5): installing to the Home Screen makes the
 * browser far less likely to clear the journal. Phones only; hidden once
 * installed or dismissed.
 */
export function InstallTip() {
  const [dismissed, setDismissed] = useState(() => getFlag(FLAG_INSTALL_TIP))
  const { promptEvent, installed } = useInstallPrompt()
  const platform = detectPlatform()

  if (dismissed || installed || isStandalone() || platform === 'other') return null

  const dismiss = () => {
    setFlag(FLAG_INSTALL_TIP)
    setDismissed(true)
  }

  return (
    <aside className="install-tip" aria-labelledby="install-tip-title">
      <span className="rule" aria-hidden="true" />
      <button type="button" className="install-tip__close tap" aria-label={t.close} onClick={dismiss}>
        <CloseIcon size={18} />
      </button>
      <p id="install-tip-title" className="install-tip__title">
        {t.installTitle}
      </p>
      {platform === 'ios' ? (
        <p className="install-tip__body">
          {t.installBodyIos} <ShareIcon size={18} className="install-tip__glyph" label={t.installBodyIosShare} />{' '}
          <strong>{t.installBodyIosShare}</strong> {t.installBodyIosThen} <PlusSquareIcon size={18} className="install-tip__glyph" />{' '}
          <strong>{t.installBodyIosAdd}</strong>.
        </p>
      ) : promptEvent ? (
        <p className="install-tip__body">{t.installBodyAndroid}</p>
      ) : (
        <p className="install-tip__body">{t.installBodyGeneric}</p>
      )}
      <div className="install-tip__actions">
        {platform === 'android' && promptEvent && (
          <button
            type="button"
            className="btn btn--primary install-tip__install"
            onClick={async () => {
              if (await runInstallPrompt()) dismiss()
            }}
          >
            {t.installCta}
          </button>
        )}
        <button type="button" className="btn btn--secondary" onClick={dismiss}>
          {t.installDismiss}
        </button>
      </div>
    </aside>
  )
}
