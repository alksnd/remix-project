/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useContext, useRef, useState, useEffect } from 'react'
import './remix-ui-home-tab.css'
import { ThemeContext, themes } from './themeContext'
import HomeTabTitle from './components/homeTabTitle'
import { appActionTypes, AppContext, useAuth } from '@remix-ui/app'
import { HomeTabEvent, MatomoEvent } from '@remix-api'
import { TrackingContext } from '@remix-ide/tracking'
import { FormattedMessage } from 'react-intl'

export interface RemixUiHomeTabProps {
  plugin: any
}

export const RemixUiHomeTab = (props: RemixUiHomeTabProps) => {
  const appContext = useContext(AppContext)
  const { trackMatomoEvent: baseTrackEvent } = useContext(TrackingContext)
  const { plugin } = props
  const uploadFileRef = useRef<HTMLInputElement>(null)

  const trackMatomoEvent = <T extends MatomoEvent = HomeTabEvent>(event: T) => {
    baseTrackEvent?.<T>(event)
  }

  const [state, setState] = useState<{ themeQuality: { filter: string; name: string } }>({
    themeQuality: themes.light
  })

  const { features } = useAuth()
  const hasAuditorPermission = features['ai:auditor']?.is_enabled === true
  const hasSkillsPermission = features['ai:skills']?.is_enabled === true

  useEffect(() => {
    plugin.call('theme', 'currentTheme').then((theme) => {
      setState((prev) => ({ ...prev, themeQuality: theme.quality === 'dark' ? themes.dark : themes.light }))
    })
    plugin.on('theme', 'themeChanged', (theme) => {
      setState((prev) => ({ ...prev, themeQuality: theme.quality === 'dark' ? themes.dark : themes.light }))
    })
  }, [])

  // ─── Start ───

  const openTemplateSelection = async () => {
    await plugin.call('templateexplorermodal', 'updateTemplateExplorerInFileMode', false)
    appContext.appStateDispatch({ type: appActionTypes.showGenericModal, payload: true })
    trackMatomoEvent({ category: 'hometab', action: 'filesSection', name: 'Create a new workspace', isClick: true })
  }

  const startCoding = async () => {
    plugin.verticalIcons.select('filePanel')
    const wName = 'Playground'
    const workspaces = await plugin.call('filePanel', 'getWorkspaces')
    let createFile = true
    if (!workspaces.find((workspace) => workspace.name === wName)) {
      await plugin.call('filePanel', 'createWorkspace', wName, 'playground')
      createFile = false
    }
    await plugin.call('filePanel', 'switchToWorkspace', { name: wName, isLocalHost: false })
    await plugin.call('filePanel', 'switchToWorkspace', { name: wName, isLocalHost: false })
    const content = `// SPDX-License-Identifier: MIT
pragma solidity >=0.6.12 <0.9.0;

contract HelloWorld {
  function print() public pure returns (string memory) {
    return "Hello World!";
  }
}`
    if (createFile) {
      const { newPath } = await plugin.call('fileManager', 'writeFileNoRewrite', '/contracts/HelloWorld.sol', content)
      await plugin.call('fileManager', 'open', newPath)
    } else {
      await plugin.call('fileManager', 'open', '/contracts/HelloWorld.sol')
    }
    trackMatomoEvent({ category: 'hometab', action: 'filesSection', name: 'startCoding', isClick: true })
  }

  // ─── Open ───

  const uploadFile = async (target) => {
    await plugin.call('menuicons', 'select', 'filePanel')
    await plugin.call('filePanel', 'uploadFile', target)
    trackMatomoEvent({ category: 'hometab', action: 'filesSection', name: 'uploadFile', isClick: true })
  }

  const cloneFromGitHub = async () => {
    await plugin.call('filePanel', 'clone')
    trackMatomoEvent({ category: 'hometab', action: 'filesSection', name: 'Git Clone', isClick: true })
  }

  const importFromGist = () => {
    plugin.call('gistHandler', 'load', '')
    plugin.verticalIcons.select('filePanel')
    trackMatomoEvent({ category: 'hometab', action: 'filesSection', name: 'importFromGist', isClick: true })
  }

  const connectToLocalhost = () => {
    plugin.appManager.activatePlugin('remixd')
    trackMatomoEvent({ category: 'hometab', action: 'filesSection', name: 'connectToLocalhost', isClick: true })
  }

  // ─── Learn ───

  const startLearnEth = async () => {
    if (await plugin.appManager.isActive('LearnEth')) {
      plugin.verticalIcons.select('LearnEth')
    } else {
      await plugin.appManager.activatePlugin(['LearnEth', 'solidity', 'solidityUnitTesting'])
      plugin.verticalIcons.select('LearnEth')
    }
    trackMatomoEvent({ category: 'hometab', action: 'header', name: 'Start Learning', isClick: true })
  }

  // ─── AI (gated) ───

  const openSkillsSelection = async () => {
    appContext.appStateDispatch({ type: appActionTypes.showSkillsModal, payload: true })
    trackMatomoEvent({ category: 'hometab', action: 'header', name: 'Explore Skills', isClick: true })
  }

  const openAuditsSelection = async () => {
    appContext.appStateDispatch({ type: appActionTypes.showChecklistModal, payload: true })
    trackMatomoEvent({ category: 'hometab', action: 'header', name: 'Explore Audits', isClick: true })
  }

  const startGasOptimization = async () => {
    await plugin.call('manager', 'activatePlugin', 'remixaiassistant')
    await plugin.call('menuicons', 'select', 'remixaiassistant')
    await plugin.call('remixaiassistant', 'newConversation')
    try {
      await plugin.call('notification', 'toast', 'Loading Gas optimization techniques skills')
      await plugin.call('skillsexplorermodal', 'loadSkill', 'coding-solidity-gas-optimization')
      plugin.call('notification', 'toast', 'Gas optimization techniques skills loaded')
    } catch (e: any) {
      plugin.call('notification', 'toast', `Error loading Gas optimization skills ${e.message}`)
    }
    setTimeout(() => {
      plugin.call('remixaiassistant', 'chatPipe', `Start gas optimization checks. I am going to give you the actual file name.`)
    })
  }

  return (
    <div className="ht-root d-flex flex-column w-100" data-id="remixUIHTAll">
      <ThemeContext.Provider value={state.themeQuality}>
        <div className="ht-layout">
          <div className="ht-panel">
            <HomeTabTitle />

            {/* Start */}
            <div className="ht-section">
              <div className="ht-section-header">
                <span className="ht-section-title"><FormattedMessage id="home.start" defaultMessage="Start" /></span>
              </div>
              <button className="ht-row ht-row-cta" data-id="landingPageImportFromTemplate" onClick={openTemplateSelection}>
                <span className="ht-row-icon ht-row-icon-cta"><i className="fa-solid fa-plus"></i></span>
                <span className="ht-row-text">
                  <strong><FormattedMessage id="home.createNewWorkspace" /></strong>
                  <small>Start from a template</small>
                </span>
              </button>
              <button className="ht-cta-secondary" data-id="homeTabStartCoding" onClick={startCoding}>
                <span className="ht-cta-secondary-icon"><i className="fa-solid fa-play"></i></span>
                <span className="ht-cta-secondary-text">
                  <strong><FormattedMessage id="home.startCoding" defaultMessage="Start coding" /></strong>
                  <span>Open a blank Playground workspace</span>
                </span>
              </button>
              <button className="ht-cta-secondary" onClick={startLearnEth}>
                <span className="ht-cta-secondary-icon"><i className="fa-solid fa-book"></i></span>
                <span className="ht-cta-secondary-text">
                  <strong><FormattedMessage id="home.startLearning" /></strong>
                  <small>Interactive Solidity tutorial</small>
                </span>
              </button>
            </div>

            {/* Open */}
            <div className="ht-section">
              <div className="ht-section-header">
                <span className="ht-section-title"><FormattedMessage id="home.open" defaultMessage="Open" /></span>
              </div>
              <input
                id="ht-upload-input"
                ref={uploadFileRef}
                type="file"
                style={{ display: 'none' }}
                multiple
                onChange={async (e) => {
                  e.stopPropagation()
                  await plugin.call('menuicons', 'select', 'filePanel')
                  uploadFile(e.target)
                }}
              />
              <div className="ht-action-grid">
                <label className="ht-action-btn" htmlFor="ht-upload-input">
                  <i className="fa-solid fa-upload"></i>
                  <FormattedMessage id="home.openFile" />
                </label>
                <button className="ht-action-btn" data-id="landingPageImportFromGitHubButton" onClick={cloneFromGitHub}>
                  <i className="fa-brands fa-github"></i>
                  <FormattedMessage id="home.clone" />
                </button>
                <button className="ht-action-btn" data-id="landingPageImportFromGistButton" onClick={importFromGist}>
                  <i className="fa-brands fa-github-alt"></i>
                  <FormattedMessage id="home.gist" />
                </button>
                <button className="ht-action-btn" onClick={connectToLocalhost}>
                  <i className="fa-solid fa-desktop"></i>
                  <FormattedMessage id="home.accessFileSystem" />
                </button>
              </div>
            </div>

            {/* AI — gated */}
            {(hasSkillsPermission || hasAuditorPermission) && (
              <div className="ht-section">
                <div className="ht-section-header">
                  <span className="ht-section-title">AI</span>
                </div>
                {hasSkillsPermission && (
                  <button className="ht-row" style={{ border: '1px solid var(--bs-border-color)'  }} data-id="landingPageLoadSkills" onClick={openSkillsSelection}>
                    <span className="ht-row-icon" style={{ color: 'var(--custom-ai-color)' }}><i className="fa-solid fa-cube"></i></span>
                    <span className="ht-row-text">
                      <strong><FormattedMessage id="home.loadSkills" /></strong>
                      <small>AI skill modules</small>
                    </span>
                  </button>
                )}
                {hasAuditorPermission && (
                  <>
                    <button className="ht-row" style={{ border: '1px solid var(--bs-border-color)'  }} data-id="landingPageLoadAudits" onClick={openAuditsSelection}>
                      <span className="ht-row-icon" style={{ color: 'var(--custom-ai-color)' }}><i className="fa-solid fa-shield-halved"></i></span>
                      <span className="ht-row-text">
                        <strong><FormattedMessage id="home.loadAudits" /></strong>
                        <small>Security audit checklists</small>
                      </span>
                    </button>
                    <button className="ht-row" style={{ border: '1px solid var(--bs-border-color)' }} data-id="landingPageGasOptimization" onClick={startGasOptimization}>
                      <span className="ht-row-icon" style={{ color: 'var(--custom-ai-color)' }}><i className="fa-solid fa-gauge-high"></i></span>
                      <span className="ht-row-text">
                        <strong><FormattedMessage id="home.startGasOptimizationBtn" /></strong>
                        <small>Optimize gas usage</small>
                      </span>
                    </button>
                  </>
                )}
              </div>
            )}

          </div>

        </div>
      </ThemeContext.Provider>
    </div>
  )
}

export default RemixUiHomeTab
