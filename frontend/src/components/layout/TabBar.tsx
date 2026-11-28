import { BotIcon, CloudAlertIcon, CloudCheckIcon, CloudIcon, CopyIcon, CopyPlusIcon, FolderIcon, LaptopIcon, LayoutGridIcon, LockIcon, MonitorIcon, PencilIcon, PlusIcon, RadioTowerIcon, RefreshCwIcon, SettingsIcon, TerminalIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PromptDialog } from '@/components/common/PromptDialog'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from '@/components/ui/context-menu'
import { Tooltip } from '@/components/ui/tooltip'
import { VaultSwitcher } from '@/components/layout/VaultSwitcher'
import { api } from '@/lib/api'
import { appKey, cn, isMac, relativeTime } from '@/lib/utils'
import { useAgent } from '@/stores/agent'
import { useEditorState } from '@/stores/editor'
import { useLock } from '@/stores/lock'
import { isBroadcasting, paneKeys, topTabs, useSessions, type Tab } from '@/stores/sessions'
import { useSettings } from '@/stores/settings'
import { useUI } from '@/stores/ui'
import { defaultPort, hostById, isSSH } from '@/stores/vault'

/** Asks before closing connected tabs (or, with pane set, one pane of a split tab). */
export function useCloseTab() {
  const [pending, setPending] = useState<{ tabs: Tab[]; pane: boolean } | null>(null)
  const closeNow = (tabs: Tab[], pane: boolean) => {
    const s = useSessions.getState()
    for (const t of tabs) {
      if (pane) s.closePane(t.key)
      else s.close(t.key)
    }
  }
  const keysOf = (tabs: Tab[], pane: boolean) => (pane ? tabs.map((t) => t.key) : tabs.flatMap(paneKeys))
  const ask = (tabs: Tab[], pane: boolean) => {
    if (!tabs.length) return
    const confirm = useSettings.getState().settings?.confirmOnClose ?? true
    const unsavedMap = useEditorState.getState().unsaved
    const unsaved = tabs.some((t) => unsavedMap[t.key])
    const keys = keysOf(tabs, pane)
    const connected = useSessions.getState().tabs.some((x) => keys.includes(x.key) && x.state === 'connected')
    if (unsaved || (confirm && connected)) setPending({ tabs, pane })
    else closeNow(tabs, pane)
  }
  const request = (t: Tab, pane = false) => ask([t], pane)
  const requestMany = (tabs: Tab[]) => ask(tabs, false)

  const many = (pending?.tabs.length ?? 0) > 1
  const one = pending?.tabs[0]
  const panes = pending && !pending.pane && one ? paneKeys(one).length : 1
  const unsaved = useEditorState((s) => (pending ? pending.tabs.reduce((n, t) => n + (s.unsaved[t.key] ?? 0), 0) : 0))
  const connectedCount = useSessions((s) =>
    pending ? new Set(s.tabs.filter((x) => keysOf(pending.tabs, pending.pane).includes(x.key) && x.state === 'connected').map((x) => x.parent ?? x.key)).size : 0,
  )
  const dialog = (
    <ConfirmDialog
      open={!!pending}
      onOpenChange={(o) => !o && setPending(null)}
      title={many ? `Close ${pending?.tabs.length} tabs?` : `Close ${pending?.pane ? 'pane' : one?.title}?`}
      description={
        unsaved
          ? `${unsaved} open file${unsaved === 1 ? ' has' : 's have'} unsaved changes that will be lost.`
          : many
            ? `${connectedCount} of them ${connectedCount === 1 ? 'is' : 'are'} connected and will be disconnected.`
            : one?.kind === 'sftp'
              ? 'The SFTP session and any running transfers will be stopped.'
              : one?.kind === 'vnc'
                ? 'The remote desktop will be disconnected.'
                : one?.kind === 'rdp'
                  ? 'The SSH tunnel to the desktop, if any, will be closed. The RDP app’s window is left open.'
                  : panes > 1
                    ? `All ${panes} panes in this tab will be closed.`
                    : one?.kind === 'local'
                      ? 'The shell and anything running in it will be stopped.'
                      : 'The SSH session will be disconnected.'
      }
      confirmLabel={unsaved ? 'Close without saving' : many ? `Close ${pending?.tabs.length} tabs` : 'Close'}
      destructive={!!unsaved}
      onConfirm={() => {
        if (pending) closeNow(pending.tabs, pending.pane)
      }}
    />
  )
  return { request, requestMany, dialog }
}

/** Right-click menu for a tab in the title bar. */
function TabMenu({ t, tabs, onClose, onCloseMany, onRename }: { t: Tab; tabs: Tab[]; onClose: (t: Tab) => void; onCloseMany: (ts: Tab[]) => void; onRename: (t: Tab) => void }) {
  const s = useSessions.getState()
  const idx = tabs.findIndex((x) => x.key === t.key)
  const others = tabs.filter((x) => x.key !== t.key)
  const right = tabs.slice(idx + 1)
  const left = tabs.slice(0, idx)
  const host = t.kind === 'local' ? undefined : hostById(t.hostId)
  const ssh = host && isSSH(host)
  const panes = useSessions.getState().tabs.filter((x) => paneKeys(t).includes(x.key))
  const down = panes.filter((x) => x.state === 'closed' || x.state === 'error')
  const disconnected = tabs.filter((x) => {
    const ks = paneKeys(x)
    return useSessions.getState().tabs.some((p) => ks.includes(p.key) && (p.state === 'closed' || p.state === 'error'))
  })
  const address = host ? `${host.username ? `${host.username}@` : ''}${host.hostname}${host.port && host.port !== defaultPort(host) ? `:${host.port}` : ''}` : ''
  return (
    <ContextMenuContent className="w-56">
      {down.length > 0 && (
        <ContextMenuItem onSelect={() => down.forEach((x) => s.reconnect(x.key))}>
          <RefreshCwIcon /> Reconnect
        </ContextMenuItem>
      )}
      <ContextMenuItem onSelect={() => (t.kind === 'local' ? s.openLocal() : s.open(t.hostId, t.kind))}>
        <CopyPlusIcon /> Duplicate tab
      </ContextMenuItem>
      {ssh && t.kind === 'terminal' && (
        <ContextMenuItem onSelect={() => s.open(t.hostId, 'sftp')}>
          <FolderIcon /> Open SFTP
        </ContextMenuItem>
      )}
      {ssh && t.kind === 'sftp' && (
        <ContextMenuItem onSelect={() => s.open(t.hostId, 'terminal')}>
          <TerminalIcon /> Open terminal
        </ContextMenuItem>
      )}
      <ContextMenuItem onSelect={() => onRename(t)}>
        <PencilIcon /> Rename tab…
      </ContextMenuItem>
      {address && (
        <ContextMenuItem onSelect={() => void navigator.clipboard.writeText(address)}>
          <CopyIcon /> Copy address
        </ContextMenuItem>
      )}
      {host && (
        <ContextMenuItem
          onSelect={() => {
            s.activate('vault')
            useUI.getState().setPage('hosts')
            useUI.getState().editHost(host.id)
          }}
        >
          <SettingsIcon /> Edit host…
        </ContextMenuItem>
      )}
      {disconnected.length > 1 && (
        <ContextMenuItem
          onSelect={() =>
            disconnected.forEach((x) =>
              useSessions
                .getState()
                .tabs.filter((p) => paneKeys(x).includes(p.key) && (p.state === 'closed' || p.state === 'error'))
                .forEach((p) => s.reconnect(p.key)),
            )
          }
        >
          <RefreshCwIcon /> Reconnect all disconnected ({disconnected.length})
        </ContextMenuItem>
      )}
      <ContextMenuSeparator />
      <ContextMenuItem onSelect={() => onClose(t)}>
        <XIcon /> Close <ContextMenuShortcut>{appKey}W</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem disabled={!others.length} onSelect={() => onCloseMany(others)}>
        Close other tabs
      </ContextMenuItem>
      <ContextMenuItem disabled={!right.length} onSelect={() => onCloseMany(right)}>
        Close tabs to the right
      </ContextMenuItem>
      <ContextMenuItem disabled={!left.length} onSelect={() => onCloseMany(left)}>
        Close tabs to the left
      </ContextMenuItem>
      {disconnected.length > 0 && (
        <ContextMenuItem onSelect={() => onCloseMany(disconnected)}>Close disconnected tabs ({disconnected.length})</ContextMenuItem>
      )}
      <ContextMenuItem variant="destructive" onSelect={() => onCloseMany(tabs)}>
        Close all tabs
      </ContextMenuItem>
    </ContextMenuContent>
  )
}

export function TabBar() {
  const { tabs: all, active, activate, broadcastAll } = useSessions()
  const tabs = topTabs(all)
  const setPaletteOpen = useUI((s) => s.setPaletteOpen)
  const { request, requestMany, dialog } = useCloseTab()
  const [renaming, setRenaming] = useState<Tab | null>(null)

  return (
    <div className="titlebar-drag flex h-[50px] shrink-0 items-center border-b bg-sidebar">
      {/* Same width as the vault sidebar, so the window controls and the vault switcher sit above it and the tabs line up with the content. */}
      <div className={cn('flex h-full w-[200px] shrink-0 items-center border-r pr-2', isMac ? 'pl-[76px]' : 'pl-2')}>
        <VaultSwitcher />
      </div>
      <button
        onClick={() => activate('vault')}
        className={cn(
          'no-drag ml-2 flex h-8 shrink-0 items-center gap-2 rounded-md px-3 text-[12.5px] font-medium transition-colors',
          active === 'vault' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
        )}
      >
        <LayoutGridIcon className="size-3.5" /> Vault
      </button>
      <div className="mx-1.5 h-5 w-px shrink-0 bg-border" />
      <div className="no-drag mr-2 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((t) => (
          <ContextMenu key={t.key}>
            <ContextMenuTrigger asChild>
              <div
                onMouseDown={(e) => {
                  if (e.button === 1) {
                    e.preventDefault()
                    request(t)
                  }
                }}
                onClick={() => activate(t.key)}
                className={cn(
                  'group flex h-8 max-w-52 min-w-32 shrink-0 cursor-default items-center gap-2 rounded-md border px-2.5 text-[12.5px] transition-colors',
                  active === t.key ? 'border-border bg-background text-foreground shadow-sm' : 'border-transparent text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                )}
                title={t.remote}
              >
                {t.kind === 'terminal' ? (
                  <TerminalIcon className="size-3.5 shrink-0" />
                ) : t.kind === 'local' ? (
                  <LaptopIcon className="size-3.5 shrink-0" />
                ) : t.kind === 'vnc' || t.kind === 'rdp' ? (
                  <MonitorIcon className="size-3.5 shrink-0" />
                ) : (
                  <FolderIcon className="size-3.5 shrink-0" />
                )}
                <span className="min-w-0 flex-1 truncate">{t.title}</span>
                {t.layout && <span className="shrink-0 text-[10.5px] text-muted-foreground tabular-nums">{paneKeys(t).length}</span>}
                {isBroadcasting(all, broadcastAll, t.key) && <RadioTowerIcon className="size-3 shrink-0 text-warning" aria-label="Broadcasting input" />}
                <span
                  className={cn('size-1.5 shrink-0 rounded-full', {
                    'bg-success': t.state === 'connected',
                    'animate-pulse bg-warning': t.state === 'connecting' || t.retries !== undefined,
                    'bg-info': t.state === 'auth',
                    'bg-danger': t.state === 'error' && t.retries === undefined,
                    'bg-muted-foreground/50': t.state === 'closed' && t.retries === undefined,
                  })}
                />
                {t.color && <span className="h-3 w-0.5 shrink-0 rounded-full" style={{ background: t.color }} />}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    request(t)
                  }}
                  className="-mr-1 rounded p-0.5 opacity-0 group-hover:opacity-100 hover:bg-accent"
                  aria-label={`Close ${t.title}`}
                >
                  <XIcon className="size-3" />
                </button>
              </div>
            </ContextMenuTrigger>
            <TabMenu t={t} tabs={tabs} onClose={request} onCloseMany={requestMany} onRename={setRenaming} />
          </ContextMenu>
        ))}
        <Tooltip content={`Quick connect (${appKey}T)`}>
          <button onClick={() => setPaletteOpen(true)} className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/50 hover:text-foreground" aria-label="Quick connect">
            <PlusIcon className="size-4" />
          </button>
        </Tooltip>
        <Tooltip content={`Local terminal (${appKey}${isMac ? '⌥' : 'Alt+'}T)`}>
          <button onClick={() => useSessions.getState().openLocal()} className="-ml-1 flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/50 hover:text-foreground" aria-label="Local terminal">
            <LaptopIcon className="size-3.5" />
          </button>
        </Tooltip>
      </div>
      <StatusButtons />
      {dialog}
      <PromptDialog
        open={!!renaming}
        onOpenChange={(o) => !o && setRenaming(null)}
        title="Rename tab"
        initial={renaming?.title}
        placeholder="Tab name"
        confirmLabel="Rename"
        onSubmit={(title) => {
          if (renaming && title.trim()) useSessions.getState().update(renaming.key, { title: title.trim() })
        }}
      />
    </div>
  )
}

/** Agent access, sync state and the lock button, at the right of the title bar. */
function StatusButtons() {
  const lock = useLock((s) => s.status)
  const sync = useLock((s) => s.sync)
  const agentOn = useSettings((s) => !!s.settings?.agentEnabled)
  const agentRunning = useAgent((s) => s.status?.running ?? 0)
  const btn = 'no-drag flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/50 hover:text-foreground'
  const openSettings = () => {
    useSessions.getState().activate('vault')
    useUI.getState().setPage('settings')
  }
  const openAgents = () => {
    useSessions.getState().activate('vault')
    useUI.getState().setPage('agents')
  }
  if (!lock?.protected && !sync?.connected && !agentOn) return null
  return (
    <div className="mr-2 flex items-center gap-0.5">
      {agentOn && (
        <Tooltip content={agentRunning ? `AI agent working (${agentRunning} running)` : 'AI agents can use your servers'}>
          <button onClick={openAgents} className={cn(btn, 'relative')} aria-label="AI agent access">
            <BotIcon className={cn('size-4', agentRunning > 0 && 'text-primary')} />
            {agentRunning > 0 && <span className="absolute top-1.5 right-1.5 size-1.5 animate-pulse rounded-full bg-primary" />}
          </button>
        </Tooltip>
      )}
      {sync?.connected && (
        <Tooltip
          content={
            sync.state === 'error'
              ? `Sync failed: ${sync.error}`
              : sync.state === 'syncing'
                ? 'Syncing…'
                : sync.state === 'locked'
                  ? 'Sync paused while locked'
                  : `Synced with ${sync.repo} ${relativeTime(sync.lastSyncAt)}`
          }
        >
          <button onClick={openSettings} className={btn} aria-label="Sync status">
            {sync.state === 'error' ? (
              <CloudAlertIcon className="size-4 text-danger" />
            ) : sync.state === 'syncing' ? (
              <RefreshCwIcon className="size-3.5 animate-spin" />
            ) : sync.state === 'locked' ? (
              <CloudIcon className="size-4" />
            ) : (
              <CloudCheckIcon className="size-4" />
            )}
          </button>
        </Tooltip>
      )}
      {lock?.protected && (
        <Tooltip content={`Lock Remvyn (${appKey}L)`}>
          <button onClick={() => void api.lock()} className={btn} aria-label="Lock Remvyn">
            <LockIcon className="size-3.5" />
          </button>
        </Tooltip>
      )}
    </div>
  )
}
