import { useState, type ChangeEvent } from 'react'
import { CameraIcon } from '../../art/icons'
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
          <label className={`photo-drop tap ${url ? 'photo-drop--filled' : ''}`} aria-busy={busy || undefined}>
            <input className="photo-drop__input" type="file" accept="image/*" onChange={onPick} aria-label={t.photoInputLabel} />
            {url ? (
              <>
                <img key={url} className="photo-drop__img" src={url} alt={t.photoAlt} />
                <span className="photo-drop__chip">{t.photoReplace}</span>
              </>
            ) : (
              <>
                <CameraIcon size={40} className="photo-drop__icon" />
                <span className="photo-drop__title">{t.photoPick}</span>
                <span className="photo-drop__sub">{t.photoDeviceOnly}</span>
              </>
            )}
            {busy && <span className="photo-drop__busy">{t.photoProcessing}</span>}
          </label>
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
