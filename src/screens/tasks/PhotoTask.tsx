import { useState, type ChangeEvent } from 'react'
import { CameraIcon, ImageIcon } from '../../art/icons'
import { useToast } from '../../components/Toast'
import type { PhotoTask as PhotoTaskConfig, Session } from '../../content/schema'
import { goBack, paths } from '../../router'
import { preparePhoto } from '../../storage/image'
import { usePhotoUrl, useJournal } from '../../storage/JournalProvider'
import { t } from '../../strings.he'
import { TaskHeader } from './TaskHeader'
import { fieldDir } from '../../components/fieldDir'

export function PhotoTask({ session, index, task }: { session: Session; index: number; task: PhotoTaskConfig }) {
  const { getTask, setTask, setPhoto } = useJournal()
  const toast = useToast()
  const data = getTask(session.n, task.id, 'photo') ?? { type: 'photo' as const, caption: '' }
  const url = usePhotoUrl(data.photoKey)
  const [busy, setBusy] = useState(false)

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget
    const file = input.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      await setPhoto(session.n, task.id, await preparePhoto(file))
    } catch {
      toast.show(t.photoError)
    } finally {
      setBusy(false)
      input.value = '' // allow re-picking the same file
    }
  }

  return (
    <main className="screen">
      <TaskHeader session={session} index={index} task={task} />
      <div className="screen-body">
        <div className="photo-frame" data-theme="negative">
          <div className={`photo-drop ${url ? 'photo-drop--filled' : ''}`} aria-busy={busy || undefined}>
            {url ? (
              <img key={url} className="photo-drop__img" src={url} alt={t.photoAlt} />
            ) : (
              <>
                <CameraIcon size={40} className="photo-drop__icon" />
                <span className="photo-drop__title">{t.photoEmpty}</span>
                <span className="photo-drop__sub">{t.photoDeviceOnly}</span>
              </>
            )}
            {busy && <span className="photo-drop__busy">{t.photoProcessing}</span>}
          </div>
          {/* Two inputs: "capture" opens the camera directly on phones, the other opens the gallery or files. */}
          <div className="photo-actions">
            <label className="btn btn--primary photo-actions__btn photo-actions__camera" aria-disabled={busy || undefined}>
              <input className="visually-hidden" type="file" accept="image/*" capture="environment" onChange={onPick} disabled={busy} />
              <CameraIcon size={20} />
              {t.photoTake}
            </label>
            <label className="btn btn--secondary photo-actions__btn" aria-disabled={busy || undefined}>
              <input className="visually-hidden" type="file" accept="image/*" onChange={onPick} disabled={busy} />
              <ImageIcon size={20} />
              {t.photoGallery}
            </label>
          </div>
          <p className="photo-frame__caption caption-en" dir="ltr">
            {task.captionEn}
          </p>
        </div>

        <label className="label">
          {task.reasonLabelHe}
          <textarea
            className="fld"
            rows={3}
            dir={fieldDir(data.caption)}
            placeholder={task.reasonPlaceholderHe}
            value={data.caption}
            onChange={(e) => setTask(session.n, task.id, { ...data, caption: e.target.value })}
          />
        </label>

        <button type="button" className="btn btn--primary" onClick={() => goBack(paths.session(session.n))}>
          {t.save}
        </button>
      </div>
    </main>
  )
}
