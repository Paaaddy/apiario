import { useEffect, useMemo, lazy, Suspense } from 'react'
import { LanguageProvider } from './context/LanguageContext'
import { ThemeProvider } from './context/ThemeContext'
import { useLanguage } from './hooks/useLanguage'
import { ColonyDataProvider } from './context/ColonyDataContext'
import { useColonyData } from './hooks/useColonyData'
import { usePwaInstallPrompt } from './hooks/usePwaInstallPrompt'
import { useAppBadge } from './hooks/useAppBadge'
import { pendingUrgentCount } from './utils/seasonGuidance'
import { useCurrentDate } from './hooks/useCurrentDate'
import { useHandsFreeSession } from './hooks/useHandsFreeSession'
import { useNavigationHandoff } from './hooks/useNavigationHandoff'
import { strings as s } from './i18n/strings'
import UpdateNotice from './components/UpdateNotice'
import VoiceNotice from './components/VoiceNotice'
import { requestPersistentStorage } from './utils/persistStorage'
import StorageNotice from './components/StorageNotice'
import UndoNotice from './components/UndoNotice'
import BackupRecoveryNotice from './components/BackupRecoveryNotice'
import ErrorBoundary from './components/ErrorBoundary'
import BottomNav from './components/BottomNav'
import BeeFab from './components/BeeFab'
import VoiceOverlay from './components/VoiceOverlay'
import VoicePermissionModal from './components/VoicePermissionModal'
import PwaInstallHint from './components/PwaInstallHint'
import DebugPanel from './components/DebugPanel'

const Onboarding    = lazy(() => import('./screens/Onboarding'))
const SeasonScreen  = lazy(() => import('./screens/SeasonScreen'))
const DiagnoseScreen = lazy(() => import('./screens/DiagnoseScreen'))
const InspectScreen = lazy(() => import('./screens/InspectScreen'))
const MyHiveScreen  = lazy(() => import('./screens/MyHiveScreen'))
const LearnScreen   = lazy(() => import('./screens/LearnScreen'))

const DEBUG = import.meta.env.DEV && new URLSearchParams(window.location.search).has('debug')
function AppContent() {
  const { locale, t } = useLanguage()
  const {
    profile, inspections, log, completedTaskIds,
    updateProfile, completeOnboarding, addColony, updateColony,
    addInspection, updateInspection, removeInspection,
    toggleTask, addCustomEntry, deleteEntry,
    storage, removal,
  } = useColonyData()
  const storageNotice = storage.error && <StorageNotice error={storage.error} onRetry={storage.retry} />

  // The navigation handoff seam owns which tab is showing, what the current
  // handoff is, whether its target still exists, and the notice that says so.
  const navigation = useNavigationHandoff({ colonies: profile.colonies, inspections })

  // Surface the number of outstanding urgent/important tasks on the
  // installed app icon — the beekeeper sees "3" on the home screen
  // without opening the app.
  const today = useCurrentDate()
  const todayTime = today.getTime()
  const pendingCount = useMemo(
    () => pendingUrgentCount({ profile, completedTaskIds, today: new Date(todayTime) }),
    [profile, completedTaskIds, todayTime]
  )
  useAppBadge(pendingCount)

  // Once the user has completed onboarding they have data worth
  // protecting (profile, colonies, log). Ask the browser to upgrade
  // this origin to persistent storage so Chrome / Firefox stop
  // considering the localStorage + IndexedDB eligible for eviction
  // under pressure. Silently no-ops on unsupported browsers.
  useEffect(() => {
    if (profile?.onboardingDone) {
      requestPersistentStorage().catch(() => {})
    }
  }, [profile?.onboardingDone])

  const handsFree = useHandsFreeSession(locale, navigation.navigate)
  const pwaInstall = usePwaInstallPrompt()

  if (!profile.onboardingDone) {
    return (
      <div className="flex flex-col h-full bg-cream">
        <BackupRecoveryNotice />
        <UpdateNotice />
        {storageNotice}
        <Suspense fallback={<div className="flex-1" />}>
          <Onboarding
            onComplete={completeOnboarding}
            pwaInstall={pwaInstall}
          />
        </Suspense>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-cream">
      <BackupRecoveryNotice />
      {storageNotice}
      <UpdateNotice />
      {removal.failedColonyId && (
        <div role="alert" className="shrink-0 border-b border-honey-dark bg-cream p-3 text-brown">
          <p className="text-sm font-semibold">{t(s.colony_delete_failed)}</p>
          <button type="button" onClick={removal.retry} className="mt-2 rounded-lg bg-honey px-3 py-2 font-semibold text-brown">{t(s.colony_delete_retry)}</button>
        </div>
      )}
      {removal.undoable && (
        <UndoNotice
          message={t(s.colony_deleted).replace('{name}', removal.undoable.name)}
          actionLabel={t(s.colony_delete_undo)}
          onAction={removal.undo}
        />
      )}
      <VoiceNotice feedback={handsFree.feedback} onRestart={handsFree.start} onDismiss={handsFree.dismissFeedback} />
      <main className="flex-1 overflow-y-auto">
        {navigation.notice}
        <Suspense fallback={<div className="flex-1" />}>
          {navigation.activeTab === 'season' && (
            <SeasonScreen
              today={today}
              profile={profile}
              log={log}
              completedTaskIds={completedTaskIds}
              onToggleTask={toggleTask}
              inspections={inspections}
              onNextAction={navigation.dispatch}
              nextAction={navigation.handoff}
              onTargetScope={navigation.reportTargetScope}
            />
          )}
          {navigation.activeTab === 'diagnose' && <DiagnoseScreen inspections={navigation.handoffInspections} nextAction={navigation.handoff} />}
          {navigation.activeTab === 'inspect' && (
            <InspectScreen
              initialColonyId={navigation.handoffColonyId}
              colonies={profile?.colonies ?? []}
              inspections={inspections}
              onAdd={addInspection}
              onUpdate={updateInspection}
              onDelete={removeInspection}
            />
          )}
          {navigation.activeTab === 'learn' && <LearnScreen />}
          {navigation.activeTab === 'myhive' && (
            <MyHiveScreen
              profile={profile}
              onUpdate={updateProfile}
              log={log}
              onAddEntry={addCustomEntry}
              onDeleteEntry={deleteEntry}
              onAddColony={addColony}
              onUpdateColony={updateColony}
              onRemoveColony={removal.remove}
              inspections={inspections}
              onAddInspection={addInspection}
              onUpdateInspection={updateInspection}
              onDeleteInspection={removeInspection}
            />
          )}
        </Suspense>
      </main>
      <BottomNav activeTab={navigation.activeTab} onTabChange={navigation.navigate} />
      <BeeFab onActivate={handsFree.start} isActive={handsFree.isActive || handsFree.isStarting} />
      <PwaInstallHint
        isInstalled={pwaInstall.isInstalled}
        installSupported={pwaInstall.installSupported}
        onInstall={pwaInstall.promptInstall}
        compact
        dismissible
        floating
      />
      {(handsFree.isActive || handsFree.isStarting) && <VoiceOverlay isStarting={handsFree.isStarting} onStop={handsFree.stop} lastCommand={handsFree.lastCommand} />}
      {handsFree.permissionBlocked && (
        <VoicePermissionModal
          onRetry={handsFree.retryPermission}
          onDismiss={handsFree.dismissPermission}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ErrorBoundary>
          <ColonyDataProvider>
            <AppContent />
          </ColonyDataProvider>
        </ErrorBoundary>
        {DEBUG && <DebugPanel />}
      </LanguageProvider>
    </ThemeProvider>
  )
}
