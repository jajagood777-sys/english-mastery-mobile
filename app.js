// v22.13.0 LECTOR Anti-Interference Interleaver + Latency-Aware Fatigue Cool-Down Pacing + Hypercorrection Relapse Guard // prev v22.12.0 Universal Stream A Contrastive Surgery Engine (All-Stage Word/Char Diffs, Live Transfer Slip Detection & Zero-Strikethrough Highlighting) // prev v22.10.2 Stream A Synform Contrast Hooks & Dec 28 Weekly Writing Defense Slips Sync // prev v22.10.1 Wave 3 Track 9 Bounded LRU Shard Cache & Single-Slot Audio Prefetch + Track 10 Release Artifact Smoke Gate // prev v22.10.0 Multi-Track Stage 1 Smart Drill (Vocab + Stream A Grammar/Collocation/Phonics/Speaking/Writing Surgery) // prev v22.6.9 Wave 3 Track 5 Thumb-Zone Ergonomics & 3s Undo + Track 7 Warm Night-Ink APCA Readability // prev v22.6.8 Wave 3 Track 1 Persistent Audio Cache Separation & Track 10 Release Privacy Scan // prev v22.6.7 Dec 22-23 Writing/Audio Slips Radar + Backup Pre-Import Dry-Run Diff Preview // prev v22.6.6 Aurora Obsidian & Porcelain Modern Premium UI Overhaul // prev v22.6.5 Writing Pre-Flight Slips Sync + Backup Integrity & Pre-Import Atomic Rollback // prev v22.6.4 Unified Release: Pre-Script Weak-Form Micro-Cloze Listening (Zero Full Typing) + Side-by-Side Surgery Standard Speech Mode & Seekable Cloud Audio (Zero Reading Hijack) // prev v22.5.3 Unified Release: Synced Subtitles Spotlight + FSRS-6 Ribbon/Sublabels + Deep 3-Tier Quota Compaction & Tap-Vocab Unlock Guard // prev v22.5.1 Wave 2: FSRS-6 Min-Load Fuzz/Backlog/Leech-Park, Comic 2x2 Zoom/Hint-Ladder & Active Retrieval // prev v22.4.7 Phase 1 Full Input/Reading/Timers/Battle-Report Integration // prev v22.4.1 Vocab Stage, FSRS-6 Wiring, Anti-Overwrite & Battle Report Parity // prev v22.4.0 Official 21-Parameter FSRS-6 Engine (In-Place Zero-Bloat) // prev v22.3.1 In-Place Speech 1-to-1 Surgery (Zero Extra Stages) // prev v22.2.0 Flagship Activity Rings + 7d/14d Interactive Momentum Strip + Goal-Gradient Nudge // prev v22.1.0 Pure-English UI Release // v22.1.0 P0 Contract Passthrough + iOS MediaSession Seek/Sync + One-Hand x3 Shadowing Capsule // prev v21.3.3 Flagship Open-Source + Apple HIG + SLA Overhaul (Liquid Glass Nav, Swipe Bottom Sheets, Activity Rings, Split Heatmap + FSRS Curve, Datamuse/Tatoeba E-E Dict, Syllable Letter Slots + Tactile Synth, Reading Status HUD, Echo-Shadowing, Output Richness & Upgrade Diff) // prev v20.8.57: Reading Night Full-Surface Theme + Obvious Font Size Steps + Full-Width AI Sentence Breakdown Picker + Compact Retelling Reference Scroll + Speech Chamber Declutter + Slim Inline Longman/Cambridge Popover Links + Instant English-English Reading Dictionary + Local Cache + Combined Longman & Cambridge Direct Links + COBUILD/Longman AI Lexicon Context + Reading Popover Double-Tap & Navigation Guard + Reading Scroll Progress Backup Persistence + Reading Studio 2.0 (Editorial Paper Themes, Instant Offline Word Popover, Inline Saved-Word Gloss, Live Progress & Resume, Focus Auto-Advance) + Global Minimalist Practice UI & Zero-Instruction Declutter (All 6 Practice Screens + Vocab/Spelling/Listening/Reading/Transfer/Recorder) + Vocab Word-Type Pill Badge + Maximal Clean Redesign of Complex Imitation Lab + Fix Word->Meaning Delayed Retry Blank-Word Bug (Preserve Target Word & Header + Self-Heal Queued Retries) + Show Checkmark for Finished Stages with Skipped Tasks + Ribbon Multi-Stage Report Drawer & iOS Double-Tap Unmark Fix + Per-Stage Checkpoint Battle Report + 7-Day Phonics NotebookLM Sync Card in Companion Lab + Instant PWA Update + Sequential Wakeup Dialogue Audio
import {shanghaiDateStamp,validRecordingBlob,isCurrentAiLookup,runtimeEntryMode} from './release-safety.mjs';
const todayKey = () => shanghaiDateStamp();
const nowIso = () => new Date().toISOString();
const vocabPreFsrsSnapshot = new Map();
let hvptLastStepAt = 0;
function pushVocabAudit(event) {
  if (!data || !event) return;
  data.vocabAuditLog = Array.isArray(data.vocabAuditLog) ? data.vocabAuditLog : [];
  data.vocabAuditLog.push({ at: nowIso(), ...event });
  if (data.vocabAuditLog.length > 500) data.vocabAuditLog = data.vocabAuditLog.slice(-500);
}
function buildFsrsDailyLoadMap(fsrsState) {
  const load = {};
  for (const c of Object.values(fsrsState || {})) {
    if (c && Number.isFinite(Number(c.dueMs))) {
      const k = shanghaiDateStamp(new Date(Number(c.dueMs)));
      load[k] = (load[k] || 0) + 1;
    }
  }
  return load;
}
function exampleContainsTargetOrInflection(example, target) {
  const ex = String(example || '').toLowerCase();
  const raw = String(target || '').toLowerCase().trim();
  if (!ex || !raw) return false;
  if (ex.includes(raw)) return true;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    const w = words[0];
    const stem = w.length >= 5 && /[ey]$/.test(w) ? w.slice(0, -1) : w;
    if (stem.length >= 4 && new RegExp(`\\b${esc(stem)}[a-z]{0,5}\\b`, 'i').test(ex)) return true;
  } else if (words.length > 1) {
    const head = words[0];
    const headStem = head.length >= 5 && /[ey]$/.test(head) ? head.slice(0, -1) : head;
    const tail = words.slice(1).map(esc).join('\\s+');
    if (new RegExp(`\\b${esc(headStem)}[a-z]{0,4}\\s+${tail}\\b`, 'i').test(ex)) return true;
  }
  return false;
}
import {READING_THEMES,READING_FONT_FAMILIES,READING_FONT_SIZES,normalizeReadingPrefs,computeReadingProgressStats,recordReadingScrollProgress,getResumeReadingPrompt,buildEditorialByline,compactInlineGloss,resolveInlineWordGloss,buildLearnerDictionaryLinks,readCachedEnglishDictionary,fetchEnglishDictionaryEntry} from './reading-studio.mjs';
let readingPopoverState=null;let readingPopoverLookupSeq=0;
let readingTapLookupTimer=null;
function clearReadingPopoverGuard(){if(readingTapLookupTimer){clearTimeout(readingTapLookupTimer);readingTapLookupTimer=null;}readingPopoverState=null;}
import {findConfusableTriplet,createTripletComparisonCard,createSpellingDiffPanel,attachLiveGrammarScanner,createThreeAnchorCueCard,createDeferredSelfCheckBar,scanChineseEnglishErrors} from './p0-learning-enhancers.mjs';
import {syncDailyPackDualChannelBridge,summarizeDualChannelTracks,findPaperExposureForItem,createPaperExposureBadge,toggleStreamAQueueItem,getStreamAQueue,clearStreamAQueue,resetStreamAQueueForNewPack,formatStreamAQueueMarkdown,appendStreamAToBattleReport,createStreamAQueueButton,createCarryoverBanner,createDualChannelBridgePanel} from './p0-dual-channel-bridge.mjs';
import {PRON_RESCUE_CHANNEL,resolveRetrievalPauseMs,startRetrievalPauseCountdown,clearRetrievalPauseCountdown,createHandoverChecklistPanel,createStorageQuotaPanel,formatBytesCompact} from './p0-radio-storage-handover.mjs';
import {syncScreenWakeLock,playFeedbackTone,applyFontScale,createErgonomicsSettingsPanel,createContrastFlashcardWidget} from './p1-mobile-ergonomics.mjs';
import {createBoundedShardCache,configureSingleSlotAudioElement,createControlledOneAheadPrefetcher} from './p1-perf-bounded-cache.mjs';
import {createSpellingHintLadderBar,createWordFamilyCard,createFluency432Widget,createAntiSycophancyCard} from './p1-spelling-fluency.mjs';
import {createReadingTargetPillStrip,createRadioSleepAndYouglishBar,mountComplexSkeletonHelper} from './p1-reading-radio-complex.mjs';
import {createQuietConsolidationBanner,createStreamAQueueDrawerCard,createWeeklyHealthKpiCard,pickBusyDayMvdQueue} from './p1-listening-progress-ergo.mjs';
import {attachWritingGoalAndRegisterBar,createVocabStreakPill,createDualChannelReadinessCard} from './p1-writing-reading-polish.mjs';
import {createReadingEstimateBadge,createSpellingMissesPill,createHandoverContentsPreview} from './p1-reading-transfer-ux.mjs';
import {createVocabEtaPill,createSpeechPaceBadge,createSessionHighlightStrip} from './p1-vocab-speech-finish.mjs';
import {createRadioSlowDrillToggle,createCompanionProgressBar,createLibraryPackStatusCard} from './p1-immersion-companion-polish.mjs';
import {isWordMuted,muteWordForDays,unmuteWord,listActiveMutedWords,createReviewScheduleStrip} from './p1-review-schedule-mute.mjs';
import {shouldWatchdogYieldToActivePlayback,computeSafeWatchdogMs,syncNativeLoopAndAudioSession,createMp3UploadBanner,createCleanMoreDrawer} from './p1-radio-lockscreen-cleanui.mjs';
import {createSilentHoldController,syncMusicAppMediaSession,createMusicAppNowPlayingHero,createMusicAppTransportBar,CONSOLIDATION_SILENCE_DEFAULT_MS,isConsolidationEligibleTrack,shouldTriggerSilenceConsolidation,formatConsolidationRemaining,createGentleChime528HzWavDataUri} from './p1-music-player-engine.mjs';
import {computeAtomicNextDueBjt,createAtomicCodeBadge,nextSleepPresetValue,formatSleepPresetLabel} from './p1-atomic-kvn-and-sleeptimer.mjs';
const radioSilentHold = createSilentHoldController({ hardPauseTimeoutMs: 300000 });

let radioConsolidationCount = 0;
let radioSilenceConsolidation = null;
function clearRadioSilenceConsolidation() {
  if (radioSilenceConsolidation?.tickTimer) { clearInterval(radioSilenceConsolidation.tickTimer); }
  if (radioSilenceConsolidation?.doneTimer) { clearTimeout(radioSilenceConsolidation.doneTimer); }
  radioSilenceConsolidation = null;
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.is-silence-consolidation').forEach(el => el.classList.remove('is-silence-consolidation'));
  }
}
function playGentle528HzChime() {
  try {
    if (typeof Audio !== 'undefined') {
      const a = new Audio(createGentleChime528HzWavDataUri());
      a.volume = 0.55;
      void a.play().catch(() => {});
    }
  } catch {}
}
let radioMusicViewMode = 'cover';
import {buildAllStoriesPlaylist,createAllStoriesPlayButton} from './p1-all-stories-player.mjs';
import {enhanceButtonA11y,wrapAsyncClickGuard} from './p1-button-design-system.mjs';
import {isDormantWakeupTask,isDialogueDiscoveryTask,createWakeupDialogueDiscoveryCard, buildAntiSpoilerMeaningQuizTask, buildAntiSpoilerDelayedRetestTask} from './p1-wakeup-dialogue-stage.mjs';
import {isStudyActivePage,computeSafeTickDeltaMs,addBjtDailyStudyMs,summarizeWeeklyStudyTime,createWeeklyStudyLeaderboardCard} from './p1-study-timer-engine.mjs';
let dialogueSeqToken=0;
let generalStudyLastTick=0;
import {shouldAutoPauseAtSegmentEnd,appendStatusAnnotatedSubtitle,computeSpellingCharDiff} from './p1-oss-immersion-upgrades.mjs';
import {BUILTIN_SURGERY_SPEECHES,resolveSpeechSurgery,mergeBuiltinSurgerySpeeches,buildInlineSurgeryRowContent,isFictionRetellingSpeech} from './p2-speech-surgery.mjs';
import {buildListeningMicroCloze,evaluateListeningMicroCloze,analyzeDiscourseAndChunks,analyzeReadingPassageMetrics,buildWeakFormPrepositionCloze} from './discourse.mjs';
import {tactileSynth,splitWordSyllables,createLiveSpellingSlotBoard,computeFsrsRetrievability,createFsrsRetrievabilityBar,collectDailyStudyActivityMap,computeHomeRingMetrics,createHomeRingsWidget,createProgressFlagshipAnalytics,buildFullLearnerDictionaryLinks,fetchEnrichedDictionaryExtras,buildWordStatusLookup,computePassageStatusStats,createReadingCoverageHud,analyzeOutputRichness,createUpgradeDiffCard,bindSwipeToDismissSheet,installFlagshipInteractions,createEchoShadowWidget} from './p2-flagship-v21.mjs';
let ydSpellingStreak=0; let ydReadingStatusCue=false;
import {createOfflineStatusStrip,createReadingVocabQuickBar,createReportsMilestoneStrip} from './p1-offline-focus-polish.mjs';
import {createPracticeProgressStrip,createComplexLabMasteryBadge,createHomeHealthFooter} from './p1-sentence-transfer-finish.mjs';
import {
  computeQuestionContentHash,
  snapshotQuestionVersion,
  createDisputeRecord,
  recordConfidenceTag,
  summarizeConfidenceDiagnostics,
  markStopHereCheckpoint,
  classifyErrorCause,
  redactTransferLeaks,
  selectFatigueAwareNextItem,
  detectRecentExposure
} from './learning-engines.mjs';
import {
  analyzeLongSentenceStructure,
  renderSpeechRecallView,
  createRealLifeMiniTask,
  recordNextDayOutcome
} from './skills-studio.mjs';
import {
  captureExactResumeState,
  restoreExactResumeState,
  buildTimeSlicedContinuation,
  auditPackOfflineReadiness,
  dryRunBackupRestore,
  computeStorageBreakdown,
  buildAiOutboundPreview,
  buildWeeklyEvidenceReview,
  collectQuestionQualityFlags,
  runPreExportHealthCheck
} from './continuity-os.mjs';
import {captureStableViewport,restoreStableViewport} from './scroll-stability.mjs';
import { createVocabStreamABWidget, attachStreamABWritingSurgery } from './p2-stream-ab-fusion.mjs';
import { classifyReadingWordTier, extractCustomMwePhrases, applyReadingChunkHighlights, clearReadingChunkHighlights, MAX_ACTIVE_GLOSS_PER_PARAGRAPH } from './p2-reading-chunk-lens.mjs';
import {VERSION,APP_VERSION,revealedReadingRecall,composeReadingRetellingSubmission,recordsFromCSV,sentencesFromText,recordsFromLearningPack,mergeItems,wordPrompt,sentenceCloze,sentenceClozeParts,autoSentenceClozeParts,buildSentenceChunks,dateKeyInTimeZone,addActiveInterval,summarizeSessionTime,readingQuestionProgress,transferTaskProgressState,compareAnswer,compareWordAnswer,scheduleReview,nextDue,isDue,buildQueue,migrateBackupPayload, PRE_IMPORT_ROLLBACK_KEY, buildBackupIntegrityEnvelope, verifyBackupIntegrityEnvelope, previewBackupImportDiff,buildBattleReport,battleReportMarkdown,makeCSV,normalized,homeSummary,persistState,mergeBackupState,readingSelectionContext,readingCardId,readingMarkId,mergeReadingMarks,collectSavedReadingWords,readingVocabularyHandoff,centralLearningHandoff,buildCentralLearningFeedback,mergeDailyPackItems,isFullBackup,safeSourceUrl,safeAudioUrl,isValidAudioLoop,clampSpeechSeek,normalizeSourceMeta,makeWeakness,mergeWeaknesses,mergeTransferAttempts,normalizeTransferAttempt,buildTransferAnalytics,transferEvidenceStatus,buildMasteryAnalytics,resolveTaskInputMode,compareReadingChoice,compareSpellingAnswer,buildSpellingSummary,findExistingSpellingAttempt,createSpellingFirstAttempt,spellingPassed,slimPackHistoryEntry,compactStateForStorage, recordDeferredSpeakingCheck, importDualChannelBridgePayload, replayFsrsShadowHistory } from './core.mjs';
import {recordingCapability,recordingMetadata,putRecording,listRecordings,getRecording,deleteRecording} from './recordings.mjs';
import {mirrorStateToIdb,readStateMirrorFromIdb,pickNewerStateSnapshot} from './state-mirror.mjs';
import {englishDefinitionFor,englishSpellingCue,maskSpellingTarget,englishWordHint} from './english-first.mjs';
import {VISUAL_ASSETS,VISUAL_ASSET_NOTICE,visualAsset} from './visuals.mjs';
import {unpackSpeechZip,importSpeechClips,importPackImages,getPackImageBlob,createClipPlayer,splitSpeechSegments,getSpeechClip,getSpeechClipRecord,hasLocalSpeechClip,deleteSpeechClip,putRawAudioBlob,getRawAudioBlob,getRawAudioRecord,updateRawAudioSegments,deleteRawAudioBlob,hasRawAudioBlob,speechTextHash,pruneOldPackSpeechClips} from './speech-clips.mjs';
import {createComicTheaterSessionState,toggleComicWordTapped,markComicWordHintPeeked,markComicWordTtsPlayed,buildComicAttemptPayload,renderComicTheaterMarkup,stepComicQuadrantZoom,setComicQuadrantZoom,advanceComicHintLevel,toggleComicPanelPill,toggleComicReEcho} from './p2-comic-theater.mjs';
import {insertDictationAtCursor,buildWordDiffHighlight,buildHomeResumeBanner,buildEndOfDayContinuationCue,buildWeeklyThreePairHighlights,shouldHideVocabTargetHeader} from './ux-100.mjs';
import {collectCrossModuleLexicon,matchCrossModuleWordsInText} from './cross-link.mjs';
import { createPhonics7DaySyncCard } from './p1-phonics-7day-sync.mjs';
import { listCompanionModules, resolveActiveCompanionModule, normalizeCompanionModule, summarizeCompanionEvidence, buildCompanionBattleReport, companionBattleReportMarkdown, companionRecordingExt, upsertCompanionErrorBank, recordCompanionErrorPass, collectCompanionErrorBank, PERSONAL_PRONUNCIATION_RESCUE_CARDS, listPronunciationRescueCards } from './adaptive-companion.mjs';
import {RADIO_SOURCE_LABELS,resolveRadioSourceLabel,episodeBookmarkKey,resolveVersionedBookmark,findSentenceStartForTime,searchEpisodeSegments,createRadioMoment,mergeRadioQueue,createEpisodeCoverageTracker,shouldTriggerCloudPreload,planRawAudioImport,reorderMyAudioTrack,renameMyAudioTrack,formatDurationZh,formatBytesHuman,formatRadioImportSummary,parseSubtitleText,findActiveSegmentIndex,shouldAutoPauseAfterQuestion,pairAudioAndSubtitleFiles,evaluateRadioPlaybackPolicy,resolveEpisodeByIdentity,naturalSortTracks,createUnclearMark,buildUnclearReplayQueue,computeScrubberUndoTarget,computeInterruptionResumeAction,computeCommuteReadiness} from './radio-offline.mjs';
import {splitStudioSegments,isExtendedListening} from './studio.mjs';
import {zipStore,handoverEntries,readZipStore,sha256Hex,describeHandoverRecordings,isSupportedSourcePackSchema} from './handover.mjs';
import {evaluateVocabularyChoice,summarizeVocabularyPractice,buildIntraSessionRehearsalQueue,VOCAB_TYPE_LABELS,KNOWLEDGE_TRACK_META,scheduleInSessionDelayedRetry,parseVocabPromptParts,resolveOptionMicroGloss,findLookAlikeWords,highlightLookAlikeDiff, hydrateDailyPackVocab} from './vocab.mjs';
import {FSRS_DEFAULTS,clampDesiredRetention,scheduleFsrsReview,mapBehaviorToFsrsRating,isLeechCard,evaluateThreeDayCriterion,selectDifficultyTierByStability,computeStabilityDistribution,applyRtPseudoMasteryGuard,burySameDayConfusables,interleaveReviewQueue,applySmartFuzzLoadBalance,FSRS_SKILL_PRESETS,pickBalancedDueDate,triageOverdueBacklog,buildLeechRescuePlan,parkLeechCard,isCardParked,formatFsrsIntervalHint,computeStabilityRibbonToken,previewKvnFsrsIntervals} from './fsrs-engine.mjs';
import {buildProgressiveHintLadder,applyHintLadderFsrsCeiling,selectRetrievalDifficultyByStability,createPostErrorRemediation,insertRemediationAtLag,shouldLogRemediationToFsrs} from './p2-active-retrieval.mjs';
import {isHypercorrectionError,computeLexicalCoverage,annotateConnectedSpeechAndWeakForms,buildKeywordPartialCaption,checkOneTargetSentence,MINI_432_SECONDS,STEADY_REFINE_SECONDS,DISCOVERY_DIAGNOSIS_TAGS,FOCUSED_SELF_CHECK_DIMENSIONS,CIRCUMLOCUTION_CUES,buildThreeAnchorSpeakingCue} from './sla-enhancers.mjs';
import {buildCdtlCard,buildInterferenceRadar} from './cdtl.mjs';
import {registerMediaSession,createAbLoopState,setAbLoopPoint,shouldLoopBack,dictationCapability,createDictationController} from './immersion.mjs';
import {buildCultivationHeatmap,buildFsrsForecast,lookupOfflineLexicon,buildCommuteSprintQueue,evaluateBackupFreshness} from './mastery-os.mjs';
import {RADIO_CHANNELS,RADIO_SPEED_PRESETS,RADIO_PLAYBACK_MODES,normalizeRadioPlaybackMode,nextRadioPlaybackMode,pickNextRadioIndex,computeShadowPauseMs,computeSegmentWatchdogMs,buildRadioPlaylist,buildRadioPodcastEpisodes,summarizeRadioExposure,buildPackSpeakingQaEpisodes,buildAutoSyncedSegments,rescaleSyncedSegments, computeRetrievalPauseMs } from './radio.mjs';
import {CULTIVATION_REALMS,computeCultivationRealm,getAdversityQuote,computeGritBadges} from './motivation.mjs';
import {AI_PROVIDERS,GEMINI_TTS_VOICES,GEMINI_TTS_DEFAULT_MODEL,GEMINI_TTS_FALLBACK_MODEL,SILICONFLOW_TTS_VOICES,SILICONFLOW_TTS_DEFAULT_VOICE,loadAiConfig,saveAiConfig,clearAiConfig,isAiTutorReady,isGeminiTtsReady,isSiliconFlowTtsReady,isCloudTtsReady,synthesizeGeminiSpeech,synthesizeCloudSpeech,makeTtsCacheKey,readPersistentTtsAudio,writePersistentTtsAudio,deletePersistentTtsAudio,hasPersistentTtsAudio,countPersistentTtsAudio,clearPersistentTtsAudio,saveAudioBookmark,loadAudioBookmark,clearAudioBookmark,recordTtsApiCall,getDailyTtsUsage,askAiCritiqueOutput,askAiExplainSentence,askAiContrastWords,askAiDictionary,askAiFreeTutor,askAiCheckGrammar,askAiSpeakingDemoCoach,testAiTutorConnection} from './ai-tutor.mjs';
import {COMPLEX_FRAME_TYPES,COMPLEX_STAGE_META,COMPLEX_IMITATION_TOPICS,extractLearnedVocabPool,buildLinkedComplexDrill,buildComplexStage3Starter,buildAiComplexSentencePrompt,parseAiComplexSentenceResponse,listDrillsByFrame,buildComplexSwapCritiquePrompt,evaluateComplexSwapOffline,extractSpeechComplexDrills} from './complex-imitation.mjs';
import {HARVEST_TRIAGE_TIERS,buildHarvestCard,summarizeHarvestProgress,filterMarksForTomorrowPack,splitSentenceWithHighlight,buildHarvestQuizOptions,buildHarvestUsageQuiz,buildHarvestAiGlossPrompt,parseHarvestAiGlossResponse,buildContextualCloze} from './reading-harvest.mjs';
import {extractWordAtOffset,findReadingMarkMatch,createDoubleTapWordDetector,resolveWordFromPointInParagraph,notifyReadingScrolled,computeCleanOffsetInParagraph} from './p1-reading-doubletap-mark.mjs';
if(typeof window!=='undefined'){window.addEventListener('scroll',()=>notifyReadingScrolled(Date.now()),{passive:true});}
import { STAGE_CHECKPOINT_LABELS, collectExportableStages, buildStageCheckpointReport, recordStageCheckpointExport, appendCheckpointHeaderToMarkdown, createStageCheckpointStrip } from './p1-stage-checkpoint-report.mjs';
import {SESSION_PACING_MODES,LISTENING_DECODE_STEPS,selectTodayMissionWords,detectActivatedMissionWords,buildOpeningWarmupQueue,buildClosingExitTicket,clampShadowRepCount} from './pipeline-mastery.mjs';
import { resolveContrastSurgeryForItem } from './p2-stream-a-contrast.mjs';
import { normalizeFlexibleModules, summarizeFlexibleSpotlightAttempts, buildJourneyAudioRecapQueue } from './p2-flexible-spotlight.mjs';
import { deriveSkillTag, recordBktSpotlightOutcome, formatBktPill, resolveArticulatoryProfile, buildArticulatoryCueSvg } from './p2-bkt-articulatory-spotlight.mjs';
import { attachSubtitleHoldMicroLoop, renderProsodyContourToCanvas } from './p2-shadowing-microloop-engine.mjs';
import { applyLockScreenMediaSessionMutex, applySafeMediaPositionState, renderCommuteClarityWavBlob } from './p2-pocket-radio-commute-engine.mjs';
import { compressJsonToGzipBlob, decodeBackupFileBytes, evaluateStorageQuotaPressure, evaluateSafeModeBoot, markSafeModeBootHealthy, executeSafeModeCacheReset, createMultiTabSyncGuard } from './p2-pwa-resilience-backup-engine.mjs';
import { interleaveQueueAntiInterference, findConfusableRescueSibling, evaluateSessionFatigue, applyFatigueWindDown, evaluateHypercorrectionTrap } from './p2-interference-fatigue-engine.mjs';
import { recordSrTrialOutcome, planIntraSessionRequeue, summarizeSrCalibration, formatSrCalibrationLabel } from './p2-sr-calibration-engine.mjs';
import { createUncappedDebtState, recordUncappedGradedItem, summarizeUncappedDebtEvidence, formatUncappedDebtLabel, saveMidStageCheckpoint, loadMidStageCheckpoint, computeBurstProgress } from './p2-uncapped-debt-engine.mjs';
import {deterministicShuffleChunks,gradeChunkBuilderAttempt,gradeMicroContextAttempt,tokenizeMicroContextPassage} from './p2-chunk-context-arena.mjs';

const STORE='central-english-mastery.v2';
const LEGACY_STORE='english-mastery-v1';
const DEMO=[
{id:'w:demo-address',kind:'word',target:'address',example:'We need to address the underlying problem.',cue:"handle (a problem)",group:'Words in context',source:'Demo'},
{id:'w:demo-account',kind:'word',target:'account for',example:'Several factors account for the difference.',cue:"explain the reason for",group:'Phrasal verbs',source:'Demo'},
{id:'w:demo-evidence',kind:'word',target:'evidence',example:'The evidence does not support that conclusion.',cue:"proof or supporting facts",group:'Academic English',source:'Demo'},
{id:'s:demo-practice',kind:'sentence',text:'Consistent practice matters more than occasional bursts of motivation.',group:'Everyday English',source:'Demo'},
{id:'s:demo-reading',kind:'sentence',text:'A good reader questions the evidence before accepting a claim.',group:'Academic English',source:'Demo'}
].map(x=>({...x,status:'UNTESTED',learningStage:'new',attempts:0,lastAt:null,dueAt:null,createdAt:new Date().toISOString()}));
const el=(tag,text='',cls='')=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==null)node.textContent=text;return node;};
const app=document.getElementById('app');let page='home';let draft=null;let filter='all';let searchTerm='';let libraryVisibleLimit=50;let showHint=false;let lastSessionSummary=null;let toastTimer;let lastPersistedRaw=null;
let readingVocabSearchTerm='';let readingVocabStatusFilter='all';let activeAudio=null;let speechObjectUrl=null;let activeLocalAudio=null;let naturalSpeechPlayer=null;
let spellingTouchMode=false;
function renderGritQuoteBanner(context = "home", seed = 0) {
  const q = getAdversityQuote(context, seed);
  const box = div(`grit-quote-banner is-${context}`);
  box.append(
    p(`「${q.zh}」`, "grit-quote-zh"),
    p(q.en, "grit-quote-en")
  );
  return box;
}
function renderRealmHeroBadge() {
  const realm = computeCultivationRealm({ items: data.items, sessions: data.sessions, attempts: data.attempts });
  const wrap = div("realm-hero-badge");
  const top = div("realm-hero-top");
  top.append(
    el("span", `Realm ${realm.realmIndex} · ${realm.realmEn}`, "realm-pill"),
    el("span", realm.nextRealmName ? `${realm.pointsToNext} XP to next realm` : "Peak Realm · Mastery", "realm-next-hint")
  );
  const track = div("realm-bar-track");
  const fill = div("realm-bar-fill");
  fill.style.width = `${Math.max(4, realm.progressPct)}%`;
  track.append(fill);
  const daySeed = new Date().getDate() + (data.sessions?.length || 0);
  const dailyQuote = getAdversityQuote("home", daySeed);
  wrap.append(
    top,
    track,
    p(`「${dailyQuote.zh}」`, "realm-motto-zh"),
    p(dailyQuote.en, "realm-motto-en")
  );
  return wrap;
}
function renderRealmAndGritPanel() {
  const realm = computeCultivationRealm({ items: data.items, sessions: data.sessions, attempts: data.attempts });
  const badges = computeGritBadges({ items: data.items, sessions: data.sessions, vocabularyAttempts: data.vocabularyAttempts || [], transferAttempts: data.transferAttempts || [] });
  const unlockedCount = badges.filter(b => b.unlocked).length;
  const box = section("panel realm-progress-card");
  box.append(
    el("div", "CULTIVATION REALM", "eyebrow"),
    h("h2", `Realm ${realm.realmIndex} · ${realm.realmName}`),
    p(`${realm.kCount} mastered · ${realm.totalMinutes} min total · ${unlockedCount}/${badges.length} badges unlocked`, "tiny")
  );
  const track = div("realm-bar-track is-light");
  const fill = div("realm-bar-fill");
  fill.style.width = `${Math.max(4, realm.progressPct)}%`;
  track.append(fill);
  box.append(track);
  const badgeGrid = div("grit-badge-strip");
  badges.forEach(b => {
    const pill = div(`grit-badge-pill${b.unlocked ? " is-unlocked" : ""}`);
    pill.title = b.desc;
    pill.append(
      el("span", b.icon, "grit-pill-icon"),
      el("span", b.title, "grit-pill-title")
    );
    badgeGrid.append(pill);
  });
  box.append(badgeGrid);
  return box;
}

function renderFormattedAiText(rawText) {
  const box = div("ai-tutor-text");
  const appendInline = (parent, text) => {
    const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g);
    parts.forEach(part => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        const strong = document.createElement("strong");
        strong.textContent = part.slice(2, -2);
        parent.append(strong);
      } else if (part) {
        parent.append(document.createTextNode(part));
      }
    });
  };
  String(rawText || "").replace(/\r/g, "").split("\n").forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || /^-{3,}$/.test(trimmed)) return;
    if (/^#{1,4}\s+/.test(trimmed)) {
      const heading = el("div", "", "ai-tutor-heading");
      appendInline(heading, trimmed.replace(/^#{1,4}\s+/, ""));
      box.append(heading);
    } else if (/^[-*•]\s+/.test(trimmed)) {
      const bullet = el("div", "", "ai-tutor-bullet");
      bullet.append(document.createTextNode("• "));
      appendInline(bullet, trimmed.replace(/^[-*•]\s+/, ""));
      box.append(bullet);
    } else {
      const para = el("div", "", "ai-tutor-para");
      appendInline(para, trimmed);
      box.append(para);
    }
  });
  return box;
}

function renderAiReplyWidget(buttonLabel, runner, onReply = null, initialReply = "") {
  const wrap = div("ai-tutor-widget");
  const out = div("ai-tutor-output");
  out.hidden = !initialReply;
  const closeOut = () => {
    out.hidden = true;
    out.replaceChildren();
  };
  const showReply = (reply) => {
    const headRow = div("ai-tutor-head-row");
    headRow.append(
      el("div", "🤖 AI Tutor · BYOK Coaching", "eyebrow"),
      btn("Hide ✕", closeOut, "btn ghost small-btn")
    );
    const footRow = lines(
      btn("🔊 Listen to Explanation", () => speakWithGeminiOrFallback(String(reply || "").replace(/[#*`_-]+/g, " ")), "btn ghost small-btn"),
      btn("Hide ✕", closeOut, "btn secondary small-btn")
    );
    out.hidden = false;
    out.replaceChildren(headRow, renderFormattedAiText(reply), footRow);
  };
  if (initialReply) showReply(initialReply);
  const trigger = btn(buttonLabel, async () => {
    if (!isAiTutorReady()) {
      out.hidden = false;
      out.replaceChildren(
        lines(
          p("No AI Tutor API key configured yet. Go to Me → AI Tutor to paste your key (stored locally only).", "tiny"),
          btn("Close ✕", closeOut, "btn ghost small-btn")
        ),
        btn("Configure Key in Settings →", () => setPage("settings"), "btn secondary small-btn")
      );
      return;
    }
    trigger.disabled = true;
    const orig = trigger.textContent;
    trigger.textContent = "🤖 AI Tutor is thinking…";
    out.hidden = false;
    out.replaceChildren(
      lines(
        p("Connecting to your AI Tutor, please wait 2–5 seconds…", "tiny"),
        btn("Cancel ✕", closeOut, "btn ghost small-btn")
      )
    );
    try {
      const reply = await runner();
      if (typeof onReply === 'function') { try { onReply(reply); } catch {} }
      showReply(reply);
    } catch (err) {
      out.replaceChildren(
        p(`AI Tutor temporarily unavailable: ${String(err?.message || err)}`, "error tiny"),
        btn("Close ✕", closeOut, "btn ghost small-btn")
      );
    } finally {
      trigger.disabled = false;
      trigger.textContent = orig;
    }
  }, "btn secondary small-btn");
  wrap.append(trigger, out);
  return wrap;
}

function aiTutorSettingsPanel() {
  const cfg = loadAiConfig();
  const box = section("settings-card ai-tutor-settings");
  box.append(
    el("div", "AI TUTOR · BYOK FREE API", "eyebrow"),
    h("h2", "Set Up Your Free AI Tutor Key"),
    p("Your key stays in this browser only—never uploaded. Offline study works without it.", "subtle")
  );
  const provSel = el("select", "", "select");
  Object.values(AI_PROVIDERS).forEach(pr => {
    const opt = el("option", pr.label);
    opt.value = pr.id;
    provSel.append(opt);
  });
  provSel.value = cfg.provider;
  const keyInput = textInput(cfg.apiKey, AI_PROVIDERS[cfg.provider]?.keyHint || "Paste API Key");
  keyInput.type = "password";
  keyInput.autocomplete = "off";
  const modelInput = textInput(cfg.model, "Model name, e.g. openrouter/free");
  const endpointInput = textInput(cfg.customEndpoint, "Only needed for custom endpoints (full /v1/chat/completions URL)");
  const endpointWrap = field("Custom Endpoint URL (custom OpenAI-compatible mode only)", endpointInput);
  endpointWrap.hidden = cfg.provider !== "openai_compatible";

  provSel.addEventListener("change", () => {
    const nextProv = AI_PROVIDERS[provSel.value];
    if (nextProv) {
      modelInput.value = nextProv.defaultModel;
      keyInput.placeholder = nextProv.keyHint;
    }
    endpointWrap.hidden = provSel.value !== "openai_compatible";
  });

  const statusLine = p(isAiTutorReady(cfg) ? "Status: ✓ API key saved locally. Call your AI Tutor anytime during practice, reading, or writing." : "Status: Not configured (offline-only mode).", "tiny");
  const saveBtn = btn("Save Settings Locally", () => {
    const next = { provider: provSel.value, apiKey: keyInput.value.trim(), model: modelInput.value.trim(), customEndpoint: endpointInput.value.trim() };
    if (saveAiConfig(next)) {
      statusLine.textContent = isAiTutorReady(next) ? "Status: ✓ Saved to local storage!" : "Status: API key is empty or too short; staying in offline mode.";
      notify("AI Tutor settings saved locally.");
    }
  }, "btn primary");
  const testBtn = btn("Test Connection", async () => {
    const next = { provider: provSel.value, apiKey: keyInput.value.trim(), model: modelInput.value.trim(), customEndpoint: endpointInput.value.trim() };
    saveAiConfig(next);
    statusLine.textContent = "Testing AI Tutor connection…";
    try {
      const reply = await testAiTutorConnection(next);
      statusLine.textContent = `✓ Connected! AI reply: ${reply.slice(0, 100)}`;
      notify("AI Tutor connected!");
    } catch (err) {
      statusLine.textContent = `✗ Connection failed: ${String(err?.message || err)}`;
    }
  }, "btn secondary");
  const clearBtn = btn("Clear Local Key", () => {
    clearAiConfig();
    keyInput.value = "";
    statusLine.textContent = "Status: Local key cleared. Returned to offline-only mode.";
    notify("Local AI key cleared.");
  }, "btn ghost");

  box.append(
    field("AI Provider (OpenRouter free router recommended, no card required)", provSel),
    field("Your API Key (stored locally)", keyInput),
    field("Model ID", modelInput),
    endpointWrap,
    lines(saveBtn, testBtn, clearBtn),
    statusLine
  );
  return box;
}

let radioOpen = false;
let radioChannel = "youtube_speeches";
let radioScope = "all";
let radioVoiceMode = "gemini";
let radioPlayMode = "podcast";
let radioPaused = false;
let radioEpisodes = [];
let radioEpisodeIndex = 0;
let radioAudioStatus = "";
let readingAudioStatus = "";
let radioRate = 0.9;
let radioStopAfterRound = false;
let radioShuffle = false;
let radioPlaybackMode = "auto_next";
let radioPlaying = false;
let radioIndex = 0;
let radioShadowPause = false;
let radioSleepMinutes = 0;
let radioSleepDeadline = 0;
let radioTimer = null;
let radioTracks = [];
let radioSessionLog = { clipsPlayed: 0, activeMs: 0, lastChannel: "" };
let radioPlayStartAt = 0;
let lastHandoverExportStatus = null;
let radioAudioEl = null;
let radioPrewarmedNext = null;
function clearPrewarmedNextTrack(){if(radioPrewarmedNext?.url){try{URL.revokeObjectURL(radioPrewarmedNext.url);}catch{}}radioPrewarmedNext=null;}
async function prewarmNextOriginalEpisode(curIdx){try{if(!radioEpisodes.length||radioEpisodes.length<2)return;const nextIdx=pickNextRadioIndex({currentIndex:curIdx,total:radioEpisodes.length,mode:radioPlaybackMode});const nextEp=radioEpisodes[nextIdx];if(!nextEp?.audioSha256)return;if(radioPrewarmedNext&&radioPrewarmedNext.sha===nextEp.audioSha256)return;const rec=await getRawAudioBlob(nextEp.audioSha256);if(!rec?.blob)return;clearPrewarmedNextTrack();radioPrewarmedNext={sha:nextEp.audioSha256,url:URL.createObjectURL(rec.blob),rec};}catch{}}
let radioAudioUnlocked = false;
let radioActiveEngine = "";
let radioAutoPreloadNext = false;
let radioOfflineOnly = false;
let radioSingleLoop = false;
let radioPreloadInFlight = false;
let radioSubView = "player"; // "player" | "downloaded" | "queue"
let radioPlayerTab = "lyrics"; // "lyrics" | "questions" | "playlist"
let radioPlaylistFilter = "";
let radioQuestionFilter = "";
let radioAllQuestionsBank = [];
let radioQaBankSignature = "";
let radioQaBankHydrating = false;
let radioPreloadedSubSha = "";
let radioLastUnclearToast = null; // { id, timeLabel, expiresAt }
let radioUnclearReplayQueue = []; // active sequential unclear replay queue
let radioUnclearReplayCursor = -1;
let radioScrubberUndo = null; // { fromSec, toSec }
let radioInterruptedAtSec = null;
let radioSleepAtEpisodeEnd = false;
let lastTaskReturnPage = null;
let readingQuestionReturnState = null; // { readingId, questionIndex, draft }
let readingFlashParagraphIndex = null;
let vocabFastAdvanceTimer = null;
let vocabBatchTargetCount = 0;
let vocabLookAlikeOpenId = null;
let vocabQuestionShownAt = 0;
let vocabGuardUntil = 0;
let vocabUndoState = null;
let vocabUndoTimer = null;
let readingPureBookMode = false;
let readingSentenceFocusMode = false;
let readingProsodyMode = false;
let readingFocusSentenceIdx = 0;
let speechTimerMode = 'steady';
let speechRoundIdx = 0;
let speechPlanActive = false;
let speech432Expanded = false;
let speech432Running = false;
let speech432RemainSec = 0;
let speech432Timer = null;
function playSpeechCueBeep(freq = 660, durationMs = 160) {
  try {
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    setTimeout(() => { try { ctx.close(); } catch {} }, durationMs + 80);
  } catch {}
}
function stopSpeech432Countdown() {
  if (speech432Timer) { clearInterval(speech432Timer); speech432Timer = null; }
  speech432Running = false;
}
let complexLabOpen = false;
let vocabTriageFilter = 'all'; // 'all' | 'core' | 'leech' (P0 two-speed triage)
let pendingStageGate = null; // { completedStage, nextStage } (P1 consolidation gate)
let stageGateRevealed = false;
let stageGateRestSec = 0;
let stageGateRestTimer = null;
let complexInterleaveMode = false; // (P2 grammar-contrast interleaving)
let complexTopicId = 'work_routine';
let complexDrillIdx = 0;
let complexStage = 'imitate';
let complexCustomDrill = null;
let complexAiBusy = false;
let complexFrameFilter = 'all';
let complexSwapDraft = '';
let complexStage2Peek = false;
let complexTodaySpeechMode = true;
let complexReviewVnOnly = false;
let complexSwapFeedback = '';
let complexSwapBusy = false;
let readingHarvestActiveMarkId = null;
let readingHarvestRevealed = false;
let readingHarvestForceShow = false;
let readingHarvestStep = 'encode';
let readingHarvestChoicePicked = null;
let readingHarvestAiBusyId = null;
const readingHarvestAiAttemptedIds = new Set();
const dtDetector = createDoubleTapWordDetector();
let _scrollSaveTimer = null;
let readingScrollGuardUntil = 0;
let activeAudioUrlKey = null;
let activeAudioAbState = null;
let warmupIdx = 0;
let warmupRevealed = false;
let warmupDoneIds = new Set();
let exitTicketIdx = 0;
let exitTicketRevealed = false;
let exitTicketDoneIds = new Set();
let missionManualChecked = {};
let listeningDecodeStepMap = {};
let listeningShadowRepsMap = {};
function isSilentCommuteOn(){return Boolean(data?.settings?.quietCommuteMode ?? data?.settings?.silentCommuteMode);}
function toggleSilentCommute(){data.settings=data.settings||{};const next=!isSilentCommuteOn();data.settings.quietCommuteMode=next;data.settings.silentCommuteMode=next;if(next){stopSpeech();stopActiveAudio();stopLocalAudio();}save();notify(next?"🚇 Silent Commute Mode on (autoplay muted, IPA anchors kept)":"🔊 Silent Commute Mode off");render();}
function showFloatingUndoPill(label,onUndo){if(vocabUndoTimer){clearTimeout(vocabUndoTimer);vocabUndoTimer=null;}document.getElementById('yd-floating-undo')?.remove();const bar=div('floating-undo-pill');bar.id='yd-floating-undo';bar.append(el('span',label,'tiny'),btn('Undo',()=>{if(vocabUndoTimer){clearTimeout(vocabUndoTimer);vocabUndoTimer=null;}bar.remove();onUndo();},'btn primary small-btn'));document.body.append(bar);vocabUndoTimer=setTimeout(()=>{vocabUndoTimer=null;bar.remove();},3500);}
try{if(typeof navigator!=='undefined'&&navigator.storage&&typeof navigator.storage.persist==='function'){void navigator.storage.persist().catch(()=>{});}}catch{}

function cleanRadioEpisodeLabel(title, fallbackIdx = 0) {
  const cleaned = String(title || `Episode ${fallbackIdx + 1}`)
    .replace(/^\d+[_\-\s]*/, "")
    .replace(/^IELTS[_\s]+Band\d+[_\s]*/i, "")
    .replace(/_/g, " ")
    .trim();
  return cleaned || String(title || `Episode ${fallbackIdx + 1}`);
}

async function hydrateSpeakingQaQuestionBank() {
  if (radioChannel !== "speaking_qa" || !radioEpisodes.length) return;
  const sig = radioEpisodes.map(ep => `${ep.id}:${ep.audioSha256 || ""}:${ep.trackCount || 0}`).join("|");
  if (sig === radioQaBankSignature && radioAllQuestionsBank.length > 0) return;
  if (radioQaBankHydrating) return;
  radioQaBankHydrating = true;
  try {
    const collected = [];
    for (let epIdx = 0; epIdx < radioEpisodes.length; epIdx++) {
      const ep = radioEpisodes[epIdx];
      if (ep?.fromLearningPack && Array.isArray(ep.qaSegments) && ep.qaSegments.length) {
        if (epIdx === radioEpisodeIndex && !radioActiveSegments.length) {
          radioActiveSegments = ep.qaSegments;
        }
        let qInPackEp = 0;
        ep.qaSegments.forEach((seg, segIdx) => {
          if (seg.role === "Q") {
            qInPackEp++;
            collected.push({
              epIdx,
              epId: ep.id,
              epTitle: cleanRadioEpisodeLabel(ep.title, epIdx),
              qInEp: qInPackEp,
              segIdx,
              startSec: Number(seg.startSec) || 0,
              text: String(seg.text || "")
            });
          }
        });
        continue;
      }
      if (!ep?.audioSha256) continue;
      const rec = await getRawAudioRecord(ep.audioSha256).catch(() => null);
      const segs = Array.isArray(rec?.segments) ? rec.segments : [];
      if (epIdx === radioEpisodeIndex && !radioActiveSegments.length && segs.length) {
        radioActiveSegments = segs;
        radioPreloadedSubSha = ep.audioSha256;
      }
      let qInEp = 0;
      segs.forEach((seg, segIdx) => {
        if (seg.role === "Q") {
          qInEp++;
          collected.push({
            epIdx,
            epId: ep.id,
            epTitle: cleanRadioEpisodeLabel(ep.title, epIdx),
            qInEp,
            segIdx,
            startSec: Number(seg.startSec) || 0,
            text: String(seg.text || "")
          });
        }
      });
    }
    radioAllQuestionsBank = collected;
    radioQaBankSignature = sig;
    if (radioOpen && radioSubView === "player" && radioChannel === "speaking_qa") {
      const activeEl = typeof document !== "undefined" ? document.activeElement : null;
      const isTyping = activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA");
      if (!isTyping) render();
    }
  } finally {
    radioQaBankHydrating = false;
  }
}
let radioActiveSegments = [];
function resolveEpisodeSyncedSegments(episode, rawSegments = null, durationSec = 0) {
  if (Array.isArray(rawSegments) && rawSegments.length > 0) return rawSegments;
  if (!episode) return [];
  const autoSegs = buildAutoSyncedSegments(episode, durationSec || Number(episode.durationSec) || 0);
  if (autoSegs.length > 0) return autoSegs;
  return Array.isArray(episode.qaSegments) ? episode.qaSegments : [];
}
let radioActiveEpisodeHash = "";
let radioActiveSourceLabel = "";
let radioLastRewindTapAt = 0;
let radioCoverageTracker = null;
let radioLastStepTimeSec = 0;
let radioLastStepWallMs = 0;
let radioAbA = null;
let radioAbB = null;
let radioAbLoop = false;
let radioBlindScript = false;
let radioSearchQuery = "";
let radioFilterDownloadedOnly = false;
let radioSubtitleOffsetSec = 0;
let radioPauseAfterQ = false;
let radioAutoPauseEachLine = false;
let radioPausedLineIndices = new Set();
let radioHideAnswers = false;
let radioSentenceLoopIdx = -1;
let radioRepeat3Remaining = 0;
let radioRepeat3Range = null;
let radioRepeat3PauseTimer = null;
let radioActiveSubIdx = -1;
let radioSubUserScrolledAt = 0;
let radioPrevTimeForPause = 0;
const radioPausedQIndices = new Set();
const radioRevealedAnswerIndices = new Set();
const radioPreloadedKeys = new Set();
const SILENT_WAV_DATA_URI = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
let _silentWavBlobUrl = null;
function getSilentWavBlobUrl() {
  if (_silentWavBlobUrl) return _silentWavBlobUrl;
  try {
    const b64 = SILENT_WAV_DATA_URI.split(",")[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    _silentWavBlobUrl = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
    return _silentWavBlobUrl;
  } catch {
    return SILENT_WAV_DATA_URI;
  }
}

function ensureRadioAudioElement() {
  if (typeof Audio === "undefined") return null;
  if (!radioAudioEl) {
    radioAudioEl = new Audio();
    radioAudioEl.preload = "auto";
    radioAudioEl.playsInline = true;
    try { if ('preservesPitch' in radioAudioEl) radioAudioEl.preservesPitch = true; else if ('webkitPreservesPitch' in radioAudioEl) radioAudioEl.webkitPreservesPitch = true; } catch {}
  }
  return radioAudioEl;
}

function unlockRadioAudio() {
  try {
    if (typeof navigator !== "undefined" && navigator.audioSession && "type" in navigator.audioSession) {
      navigator.audioSession.type = "playback";
    }
  } catch {}
  const elAudio = ensureRadioAudioElement();
  if (!elAudio || radioAudioUnlocked) return;
  try {
    elAudio.onended = null;
    elAudio.onerror = null;
    elAudio.muted = false;
    elAudio.src = getSilentWavBlobUrl();
    const p = elAudio.play();
    if (p && typeof p.then === "function") {
      p.then(() => { radioAudioUnlocked = true; }).catch(() => {});
    } else {
      radioAudioUnlocked = true;
    }
  } catch {}
}

function stopRadioAudioElement() {
  if (!radioAudioEl) return;
  try {
    radioAudioEl.onpause = null;
      radioAudioEl.onended = null;
    radioAudioEl.onerror = null;
    radioAudioEl.onplaying = null;
    radioAudioEl.ontimeupdate = null;
    radioAudioEl.onloadedmetadata = null;
    radioAudioEl.pause();
  } catch {}
}

function stopAllRadioPlayback() {
  clearRadioSilenceConsolidation();
  if (radioTimer) { clearTimeout(radioTimer); radioTimer = null; }
  clearRetrievalPauseCountdown();
  stopRadioAudioElement();
  if (activeLocalAudio && activeLocalAudio !== radioAudioEl) {
    try {
      activeLocalAudio.onended = null;
      activeLocalAudio.onerror = null;
      activeLocalAudio.onplaying = null;
      activeLocalAudio.pause();
    } catch {}
  }
  activeLocalAudio = null;
  stopSpeech();
  stopActiveAudio();
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch {}
  }
}

function fmtAudioClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function pausePocketRadio() {
  if (radioPlayMode === "podcast" && radioAudioEl && radioAudioEl.src && !radioAudioEl.ended) {
    const curEp = radioEpisodes[radioEpisodeIndex];
    if (curEp?.id && Number.isFinite(radioAudioEl.currentTime)) {
      saveAudioBookmark(curEp.id, radioAudioEl.currentTime, radioAudioEl.duration);
    }
    radioPaused = true;
    radioSilentHold.enterSilentHold(radioAudioEl, {
      trackUrl: radioAudioEl.src,
      resumeSec: Number(radioAudioEl.currentTime) || 0,
      rate: radioRate,
      singleLoop: Boolean(radioPlaybackMode === "single_loop" || radioSingleLoop),
      onHardPause: () => { if (radioPaused) render(); }
    });
    if (radioPlaying && radioPlayStartAt) {
      radioSessionLog.activeMs += Math.min(1800000, Math.max(0, Date.now() - radioPlayStartAt));
      radioPlayStartAt = 0;
    }
    render();
    return;
  }
  stopPocketRadio(true);
}

function resumePocketRadio() {
  if (radioPlayMode === "podcast" && radioPaused && radioAudioEl && radioSilentHold.isHolding()) {
    radioPaused = false;
    radioAudioUnlocked = true;
    const restored = radioSilentHold.exitSilentHoldAndResume(radioAudioEl);
    if (restored?.restored) {
      if (!radioPlayStartAt) radioPlayStartAt = Date.now();
      syncRadioMediaSessionPosition(true);
      radioAudioStatus = "🔒 Lock-screen keepalive restored · Playing";
      render();
      return;
    }
  }
  if (radioPlayMode === "podcast" && radioPaused && radioAudioEl && radioAudioEl.src && !radioAudioEl.ended) {
    radioPaused = false;
    radioAudioUnlocked = true;
    radioAudioEl.play().then(() => {
      if (!radioPlayStartAt && !radioAudioEl.paused) radioPlayStartAt = Date.now();
      radioAudioStatus = "💾 Local cache · Playing";
      render();
    }).catch(err => {
      if (err?.name === "AbortError") return;
      radioPaused = false;
      playRadioPodcastAt(radioEpisodeIndex, { retryFresh: true });
    });
    render();
    return;
  }
  if (radioPlayMode === "podcast") playRadioPodcastAt(radioEpisodeIndex);
  else playRadioTrackAt(radioIndex);
}

function seekPocketRadio(deltaSeconds) {
  if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration) || radioAudioEl.duration <= 0) {
    notify("Start audio playback first before seeking ±5s.");
    return;
  }
  seekAudioElement(radioAudioEl, deltaSeconds);
  if (radioPlayMode === "podcast") {
    const ep = radioEpisodes[radioEpisodeIndex];
    if (ep) saveAudioBookmark(ep.id, radioAudioEl.currentTime, radioAudioEl.duration);
  }
  notify(deltaSeconds < 0 ? `⏪ Back ${Math.abs(deltaSeconds)}s` : `⏩ Forward ${deltaSeconds}s`);
}

function seekAudioElement(audioEl, deltaSeconds) {
  if (!audioEl || !Number.isFinite(audioEl.duration) || audioEl.duration <= 0) return;
  const next = Math.max(0, Math.min(audioEl.duration - 0.2, (audioEl.currentTime || 0) + deltaSeconds));
  try { audioEl.currentTime = next; } catch {}
  syncAudioScrubbers();
}

function syncReadingSentenceToAudio(elA) {
  if (!readingSentenceFocusMode || page !== 'reading' || !elA || !Number.isFinite(elA.duration) || elA.duration <= 0) return;
  const spans = [...document.querySelectorAll('#reading-article .reading-sentence-span')];
  if (!spans.length) return;
  const ratio = Math.max(0, Math.min(0.9999, (elA.currentTime || 0) / elA.duration));
  const targetIdx = Math.min(spans.length - 1, Math.floor(ratio * spans.length));
  if (targetIdx === readingFocusSentenceIdx) return;
  readingFocusSentenceIdx = targetIdx;
  spans.forEach((sp, i) => {
    sp.classList.toggle('is-focused-sentence', i === targetIdx);
    sp.classList.toggle('is-dimmed-sentence', i !== targetIdx);
  });
  const counter = document.querySelector('.reading-focus-bar .focus-counter-pill');
  if (counter) counter.textContent = `🎯 ${targetIdx + 1}/${spans.length}`;
}
function syncAudioScrubbers() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.audio-scrubber-bar').forEach(bar => {
    const kind = bar.dataset.scrubberKind;
    const elA = kind === 'radio' ? radioAudioEl : geminiAudioEl;
    const curEl = bar.querySelector('.scrubber-cur');
    const durEl = bar.querySelector('.scrubber-dur');
    const range = bar.querySelector('.audio-scrubber-range');
    if (!elA || !Number.isFinite(elA.duration) || elA.duration <= 0) return;
    if (curEl) curEl.textContent = fmtAudioClock(elA.currentTime);
    if (durEl) durEl.textContent = fmtAudioClock(elA.duration);
    if (range && document.activeElement !== range) {
      range.max = String(Math.floor(elA.duration));
      range.value = String(Math.floor(elA.currentTime));
    }
  });
}

function buildAudioScrubberBar(kind, audioEl, statusText = '') {
  const bar = div('audio-scrubber-bar');
  bar.dataset.scrubberKind = kind;
  const cur = Number.isFinite(audioEl?.currentTime) ? audioEl.currentTime : 0;
  const dur = Number.isFinite(audioEl?.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
  const topRow = div('audio-scrubber-meta');
  const curSpan = el('span', fmtAudioClock(cur), 'tiny scrubber-cur');
  const statusSpan = el('span', statusText || (dur ? "🎧 Long audio ready" : "⏳ Loading audio"), 'tts-status-pill');
  const durSpan = el('span', dur ? fmtAudioClock(dur) : '--:--', 'tiny scrubber-dur');
  topRow.append(curSpan, statusSpan, durSpan);

  const controlsRow = div('audio-scrubber-row');
  const skipStep = kind === 'radio' ? 5 : 15;
  const backBtn = btn(`-${skipStep}s`, () => kind === 'radio' ? seekPocketRadio(-5) : seekAudioElement(audioEl, -15), 'btn ghost audio-skip-btn');
  const range = el('input', '', 'audio-scrubber-range');
  range.type = 'range';
  range.min = '0';
  range.max = String(dur ? Math.floor(dur) : 100);
  range.value = String(dur ? Math.floor(cur) : 0);
  range.setAttribute('aria-label', "Audio playback progress");
  let dragStartSec = null;
  range.addEventListener('pointerdown', () => {
    if (audioEl && Number.isFinite(audioEl.currentTime)) dragStartSec = audioEl.currentTime;
  });
  range.addEventListener('input', () => {
    if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      const prev = dragStartSec !== null ? dragStartSec : audioEl.currentTime;
      const next = Number(range.value) || 0;
      if (kind === 'radio') {
        const undoInfo = computeScrubberUndoTarget(prev, next, 8);
        if (undoInfo.canUndo) radioScrubberUndo = { fromSec: undoInfo.fromSec, toSec: undoInfo.toSec };
      }
      try { audioEl.currentTime = next; } catch {}
      curSpan.textContent = fmtAudioClock(audioEl.currentTime);
    }
  });
  range.addEventListener('change', () => {
    dragStartSec = null;
    if (kind === 'radio' && radioScrubberUndo) render();
  });
  const fwdBtn = btn(`+${skipStep}s`, () => kind === 'radio' ? seekPocketRadio(5) : seekAudioElement(audioEl, 15), 'btn ghost audio-skip-btn');
  backBtn.setAttribute("aria-label", kind === "radio" ? "Back 5s" : "Back 15s");
  fwdBtn.setAttribute("aria-label", kind === "radio" ? "Forward 5s" : "Forward 15s");
  controlsRow.append(backBtn, range, fwdBtn);
  bar.append(topRow, controlsRow);
  return bar;
}

function stopPocketRadio(keepOpen = true) {
  clearRadioRepeat3();
  try { radioSilentHold.releaseHold(); } catch {}
  radioUnclearReplayQueue = [];
  radioUnclearReplayCursor = -1;
  radioInterruptedAtSec = null;
  if (radioPlaying && radioPlayStartAt) {
    radioSessionLog.activeMs += Math.min(1800000, Math.max(0, Date.now() - radioPlayStartAt));
    radioPlayStartAt = 0;
  }
  radioPlaying = false;
  radioPaused = false;
  radioActiveEngine = "";
  stopAllRadioPlayback();
  if (!keepOpen) radioOpen = false;
  render();
}

function saveVersionedRadioBookmark(episodeId, contentHash, positionSec, durationSec) {
  if (!episodeId || !Number.isFinite(Number(positionSec))) return;
  data.radioBookmarksV2 = data.radioBookmarksV2 && typeof data.radioBookmarksV2 === "object" ? data.radioBookmarksV2 : {};
  const key = episodeBookmarkKey(episodeId, contentHash);
  data.radioBookmarksV2[key] = {
    episodeId,
    contentHash: contentHash || "",
    positionSec: Math.max(0, Number(positionSec)),
    durationSec: Number.isFinite(Number(durationSec)) ? Number(durationSec) : 0,
    updatedAt: new Date().toISOString()
  };
  saveAudioBookmark(key, positionSec, durationSec);
}

function loadVersionedRadioBookmark(episodeId, contentHash) {
  const fromState = resolveVersionedBookmark(data.radioBookmarksV2 || {}, episodeId, contentHash);
  if (fromState) return fromState.positionSec;
  const key = episodeBookmarkKey(episodeId, contentHash);
  return loadAudioBookmark(key);
}

function clearVersionedRadioBookmark(episodeId, contentHash) {
  const key = episodeBookmarkKey(episodeId, contentHash);
  if (data.radioBookmarksV2 && key in data.radioBookmarksV2) {
    delete data.radioBookmarksV2[key];
  }
  clearAudioBookmark(key);
}

function refreshRadioTracks(forceShuffle = false) {
  if (radioChannel === "all_stories") {
    const storyEps = buildAllStoriesPlaylist(data.readings || [], readingParagraphs);
    radioEpisodes = storyEps;
    radioTracks = storyEps.flatMap(ep => (ep.tracksIncluded || []).map((t, idx) => ({
      id: t.id || `${ep.id}:p${idx + 1}`,
      kind: "reading",
      badge: ep.badge,
      title: t.title || ep.title,
      text: t.text,
      subtext: ep.source || "Saved story"
    })));
    if (radioIndex >= radioTracks.length) radioIndex = 0;
    if (radioEpisodeIndex >= radioEpisodes.length) radioEpisodeIndex = 0;
    return;
  }
  if (radioChannel === "speaking_qa" || radioChannel === "my_audio") {
    const allMyTracks = naturalSortTracks(Array.isArray(data.myAudioTracks) ? data.myAudioTracks : []);
    const filtered = radioChannel === "speaking_qa"
      ? allMyTracks.filter(t => t && (t.channel === "speaking_qa" || t.hasSubtitles || Number(t.segmentCount) > 0))
      : allMyTracks;
    radioEpisodes = filtered.map((t, i) => ({
      id: t.id,
      audioSha256: t.audioSha256,
      title: t.title || t.filename || (radioChannel === "speaking_qa" ? `Speaking Q&A ${i + 1}` : `My Audio ${i + 1}`),
      badge: radioChannel === "speaking_qa"
        ? `🎤 Speaking Q&A · Subtitles${t.segmentCount ? ` (${t.segmentCount} lines)` : ""}`
        : `🎵 My Audio · Original${t.hasSubtitles ? " · Subtitles" : ""}`,
      text: "",
      isOriginalAudio: true,
      hasSubtitles: Boolean(t.hasSubtitles || Number(t.segmentCount) > 0),
      hasQaRoles: Boolean(t.hasQaRoles),
      segmentCount: Number(t.segmentCount) || 0,
      estimatedMinutes: Math.max(1, Math.round((Number(t.durationSec) || 60) / 60)),
      durationSec: Number(t.durationSec) || 0,
      bytes: Number(t.bytes) || 0,
      trackCount: Math.max(1, Number(t.segmentCount) || 1),
      tracksIncluded: [{ title: t.title || t.filename, text: t.hasSubtitles ? `Synced subtitles (${t.segmentCount || 0} lines · Original audio)` : "Original audio file (no transcript, stored locally)", subtext: formatBytesHuman(t.bytes || 0) }]
    }));
    if (radioChannel === "speaking_qa") {
      const allPackTransferTasks = [
        ...(Array.isArray(data.dailyPack?.transferTasks) ? data.dailyPack.transferTasks : []),
        ...(Array.isArray(data.dailyPack?.transfer_tasks) ? data.dailyPack.transfer_tasks : []),
        ...(Array.isArray(data.packHistory) ? data.packHistory.flatMap(p => [...(p?.transferTasks || []), ...(p?.transfer_tasks || [])]) : [])
      ];
      const packSpeakingEps = buildPackSpeakingQaEpisodes(
        allPackTransferTasks,
        { packTitle: data.dailyPack?.title || "Learning Pack" }
      );
      if (packSpeakingEps.length) {
        radioEpisodes = [...radioEpisodes, ...packSpeakingEps];
      }
    }
    radioTracks = radioEpisodes.map(ep => ({
      id: ep.id,
      badge: ep.badge,
      title: ep.title,
      text: ep.fromLearningPack ? (ep.text || "") : "",
      subtext: ep.fromLearningPack ? "Pack speaking prompt · Audio" : "Original audio · Stored locally",
      segments: ep.fromLearningPack && Array.isArray(ep.segments) ? ep.segments : []
    }));
    if (radioIndex >= radioTracks.length) radioIndex = 0;
    if (radioEpisodeIndex >= radioEpisodes.length) radioEpisodeIndex = 0;
    return;
  }
  if (radioChannel === "custom_offline" && Array.isArray(data.customRadioPacks) && data.customRadioPacks.length) {
    const customEps = data.customRadioPacks.flatMap(pack =>
      (Array.isArray(pack.episodes) ? pack.episodes : []).map((ep, i) => ({
        id: ep.id || `${pack.id || "custom"}:ep-${i + 1}`,
        title: ep.title || `${pack.title || "Offline Radio"} · Episode ${i + 1}`,
        badge: ep.badge || `📦 ${pack.title || "Custom Offline Pack"}`,
        text: String(ep.text || "").trim(),
        estimatedMinutes: Math.max(1, Math.round(Number(ep.estimatedMinutes) || (String(ep.text || "").split(/\s+/).filter(Boolean).length / 135))),
        trackCount: Number(ep.trackCount) || 1,
        tracksIncluded: Array.isArray(ep.tracksIncluded) && ep.tracksIncluded.length
          ? ep.tracksIncluded
          : [{ title: ep.title || `Episode ${i + 1}`, text: String(ep.text || "").trim(), subtext: pack.title || "" }]
      }))
    ).filter(ep => ep.text);
    radioEpisodes = customEps;
    radioTracks = customEps.flatMap(ep => ep.tracksIncluded.map((t, idx) => ({
      id: `${ep.id}:t${idx + 1}`,
      badge: ep.badge,
      title: t.title || ep.title,
      text: t.text || ep.text,
      subtext: t.subtext || "",
      segments: splitSpeechSegments(t.text || ep.text, 260)
    })));
    if (radioIndex >= radioTracks.length) radioIndex = 0;
    if (radioEpisodeIndex >= radioEpisodes.length) radioEpisodeIndex = 0;
    return;
  }
  radioTracks = buildRadioPlaylist({
    channel: radioChannel,
    scope: radioScope,
    activePackId: data.dailyPack?.packId || "",
    shuffle: forceShuffle || radioShuffle,
    items: data.items || [],
    vocabularyPractice: data.dailyPack?.vocabularyPractice || [],
    vocabularyAttempts: [...(data.vocabularyAttempts || []), ...(data.dailyJourney?.vocabularyAttempts || [])],
    speeches: data.speeches || [],
    readings: data.readings || [],
    transferTasks: [
      ...(data.dailyPack?.transferTasks || []),
      ...(data.dailyPack?.transfer_tasks || []),
      ...(Array.isArray(data.packHistory) ? data.packHistory.flatMap(p => [...(p?.transferTasks || []), ...(p?.transfer_tasks || [])]) : [])
    ],
    readingMarks: data.readingMarks || [],
    masteredVocabWords: data.masteredVocabWords || [],
    originalWordArchive: data.dailyPack?.originalWordArchive || []
  });
  radioEpisodes = buildRadioPodcastEpisodes(radioTracks, { channel: radioChannel, maxChars: 3600 });
  if (radioIndex >= radioTracks.length) radioIndex = 0;
  if (radioEpisodeIndex >= radioEpisodes.length) radioEpisodeIndex = 0;
}

async function probeAudioDurationSec(blob) {
  if (typeof Audio === "undefined" || typeof URL === "undefined") return 0;
  return new Promise(resolve => {
    const tmpUrl = URL.createObjectURL(blob);
    const a = new Audio();
    let done = false;
    const finish = (sec) => {
      if (done) return;
      done = true;
      a.onloadedmetadata = null;
      a.onerror = null;
      try { a.src = ''; } catch {}
      try { URL.revokeObjectURL(tmpUrl); } catch {}
      resolve(Number.isFinite(sec) && sec > 0 ? sec : 0);
    };
    const timer = setTimeout(() => finish(0), 2500);
    a.onloadedmetadata = () => { clearTimeout(timer); finish(a.duration); };
    a.onerror = () => { clearTimeout(timer); finish(0); };
    a.src = tmpUrl;
  });
}

async function attachSubtitleToTrack(track, subtitleFile) {
  if (!track || !subtitleFile) return false;
  try {
    const rawSub = await subtitleFile.text();
    const segs = parseSubtitleText(rawSub);
    if (!segs.length) {
      notify(`No valid timestamps parsed from subtitle file: ${subtitleFile.name}`);
      return false;
    }
    await updateRawAudioSegments(track.audioSha256, segs, subtitleFile.name);
    track.hasSubtitles = true;
    track.segmentCount = segs.length;
    track.hasQaRoles = segs.some(x => x.role === "Q" || x.role === "A");
    track.subtitleName = subtitleFile.name;
    track.channel = "speaking_qa";
    save();
    refreshRadioTracks();
    notify(`✓ Added synced subtitles to '${track.title}' (${segs.length} lines) and added to '🎤 Speaking Q&A · Subtitles'.`);
    render();
    return true;
  } catch (err) {
    notify(`Failed to read subtitles: ${err?.message || err}`);
    return false;
  }
}

function triggerSubtitlePickerForTrack(track) {
  const input = el("input", "");
  input.type = "file";
  input.accept = ".srt,.vtt,text/vtt,application/x-subrip,text/plain";
  input.addEventListener("change", async () => {
    try {
      const f = input.files?.[0];
      if (f) await attachSubtitleToTrack(track, f);
    } finally { input.value = ""; }
  });
  input.click();
}

async function importRawAudioFiles(fileList) {
  const { pairs, orphanSubtitles } = pairAudioAndSubtitleFiles(fileList);
  if (!pairs.length) {
    if (orphanSubtitles.length) {
      const curEp = radioEpisodes[radioEpisodeIndex];
      const curTrack = curEp?.audioSha256 ? (data.myAudioTracks || []).find(t => t.audioSha256 === curEp.audioSha256) : null;
      if (curTrack) {
        await attachSubtitleToTrack(curTrack, orphanSubtitles[0]);
        return;
      }
      notify("Subtitle file selected. Please select the matching MP3 audio too, or tap '📝 Subtitles' under '📦 Downloaded'.");
    }
    return;
  }
  let importedCount = 0, skippedCount = 0, subtitledCount = 0, totalDurationSec = 0, totalBytes = 0;
  data.myAudioTracks = Array.isArray(data.myAudioTracks) ? data.myAudioTracks : [];
  for (const { audioFile: file, subtitleFile } of pairs) {
    if (file.size > 50 * 1024 * 1024) {
      notify(`Skipped file over 50 MB: ${file.name}`);
      continue;
    }
    try {
      const buf = await file.arrayBuffer();
      if (buf.byteLength < 64) {
        notify(`Skipped empty or corrupted audio file: ${file.name}`);
        continue;
      }
      let segments = [];
      if (subtitleFile) {
        try { segments = parseSubtitleText(await subtitleFile.text()); } catch { segments = []; }
      }
      const hasSubtitles = segments.length > 0;
      const hasQaRoles = segments.some(x => x.role === "Q" || x.role === "A");
      const audioSha256 = await sha256Hex(new Uint8Array(buf));
      const durationSec = await probeAudioDurationSec(new Blob([buf], { type: file.type || "audio/mpeg" }));
      const plan = planRawAudioImport(data.myAudioTracks, {
        filename: file.name,
        title: file.name,
        audioSha256,
        bytes: buf.byteLength,
        durationSec,
        mimeType: file.type || "audio/mpeg",
        channel: hasSubtitles ? "speaking_qa" : "my_audio",
        hasSubtitles,
        segmentCount: segments.length,
        hasQaRoles,
        subtitleName: subtitleFile?.name || ""
      });
      if (plan.action === "skip_duplicate") {
        const bytesPresent = await hasRawAudioBlob(audioSha256);
        if (!bytesPresent) {
          await putRawAudioBlob(audioSha256, buf, file.type || "audio/mpeg", {
            segments,
            channel: hasSubtitles ? "speaking_qa" : (plan.existing?.channel || "my_audio"),
            subtitleName: subtitleFile?.name || plan.existing?.subtitleName || ""
          });
          importedCount++;
          totalDurationSec += durationSec;
          totalBytes += buf.byteLength;
        }
        if (hasSubtitles && plan.existing) {
          await updateRawAudioSegments(audioSha256, segments, subtitleFile?.name || "");
          plan.existing.hasSubtitles = true;
          plan.existing.segmentCount = segments.length;
          plan.existing.hasQaRoles = hasQaRoles;
          plan.existing.subtitleName = subtitleFile?.name || "";
          plan.existing.channel = "speaking_qa";
          subtitledCount++;
        } else if (bytesPresent) {
          skippedCount++;
        }
        continue;
      }
      await putRawAudioBlob(audioSha256, buf, file.type || "audio/mpeg", {
        segments,
        channel: hasSubtitles ? "speaking_qa" : "my_audio",
        subtitleName: subtitleFile?.name || ""
      });
      data.myAudioTracks.push(plan.track);
      importedCount++;
      if (hasSubtitles) subtitledCount++;
      totalDurationSec += durationSec;
      totalBytes += buf.byteLength;
    } catch (err) {
      notify(`Import failed (${file.name}): ${err?.message || err}`);
    }
  }
  if (importedCount > 0 || subtitledCount > 0) {
    radioChannel = subtitledCount > 0 ? "speaking_qa" : "my_audio";
    radioPlayMode = "podcast";
    save();
    refreshRadioTracks();
    radioEpisodeIndex = Math.max(0, radioEpisodes.length - Math.max(1, importedCount));
  }
  const summary = formatRadioImportSummary({ importedCount, skippedCount, totalDurationSec, totalBytes, unit: "tracks" });
  const subNote = subtitledCount > 0 ? ` (incl. ${subtitledCount} with synced subtitles, added to '🎤 Speaking Q&A · Subtitles')` : "";
  notify(`${summary}${subNote}. Saved locally—keep the original files in Files for backup.`);
  render();
}

async function importOfflineRadioZipFile(file) {
  if (!file) return;
  if (file.size > 100 * 1024 * 1024) {
    notify("Offline audio pack is too large. Please keep it under 100 MB.");
    return;
  }
  try {
    notify("⏳ Checking and importing offline radio ZIP…");
    const files = await unpackSpeechZip(file);
    const manifestFile = files.find(item => item.name === "speech-manifest.json" || item.name === "manifest.json");
    if (!manifestFile) {
      const zipMedia = files.filter(item => /\.(mp3|m4a|aac|wav|srt|vtt)$/i.test(item.name || ""));
      if (zipMedia.some(item => /\.(mp3|m4a|aac|wav)$/i.test(item.name || ""))) {
        await importRawAudioFiles(zipMedia);
        return;
      }
      throw Error("ZIP is missing speech-manifest.json or importable MP3 + SRT/VTT files.");
    }
    const audioSummary = await importSpeechClips(files);
    const radioPackFile = files.find(item => item.name === "radio-pack.json");
    let customPackTitle = "";
    if (radioPackFile) {
      const parsedPack = JSON.parse(await radioPackFile.text());
      if (parsedPack && Array.isArray(parsedPack.episodes) && parsedPack.episodes.length) {
        const packId = String(parsedPack.id || parsedPack.pack_id || `custom:${Date.now()}`).trim();
        customPackTitle = String(parsedPack.title || "Custom Offline Radio").trim();
        const normalizedPack = {
          id: packId,
          title: customPackTitle,
          importedAt: new Date().toISOString(),
          episodes: parsedPack.episodes
        };
        data.customRadioPacks = [
          ...(Array.isArray(data.customRadioPacks) ? data.customRadioPacks.filter(p => p.id !== packId) : []),
          normalizedPack
        ];
        radioChannel = "custom_offline";
        radioEpisodeIndex = 0;
        save();
      }
    }
    if (!radioPackFile) {
      radioChannel = "notebook_spoken";
      radioEpisodeIndex = 0;
    }
    radioPlayMode = "podcast";
    radioPlayerTab = "lyrics";
    radioActiveSegments = [];
    refreshRadioTracks();
    const human = formatRadioImportSummary({
      importedCount: audioSummary.imported,
      skippedCount: audioSummary.skipped || 0,
      totalDurationSec: audioSummary.totalDurationSec || 0,
      totalBytes: audioSummary.totalBytes || 0,
      unit: "episodes"
    });
    const destLabel = customPackTitle ? `'📦 ${customPackTitle}'` : "'📓 Notebook Speaking & Dialogues' (offline audio ready, separate from 'My Audio')";
    notify(`${human} · Switched to ${destLabel}.`);
    render();
  } catch (err) {
    notify(`Offline audio pack import failed (existing audio intact): ${err?.message || err}`);
  }
}

function triggerOfflineRadioZipPicker() {
  const input = el("input", "");
  input.type = "file";
  input.multiple = true;
  input.accept = ".zip,.mp3,.m4a,.aac,.wav,.srt,.vtt,audio/*,application/zip,text/vtt,application/x-subrip";
  input.addEventListener("change", async () => {
    try {
      const picked = Array.from(input.files || []);
      if (!picked.length) return;
      const zips = picked.filter(f => /\.zip$/i.test(f.name || ""));
      const mediaAndSubs = picked.filter(f => /\.(mp3|m4a|aac|wav|srt|vtt)$/i.test(f.name || ""));
      for (const z of zips) await importOfflineRadioZipFile(z);
      if (mediaAndSubs.length) await importRawAudioFiles(mediaAndSubs);
    } finally { input.value = ""; }
  });
  input.click();
}

async function maybePreloadNextPodcastEpisode(curEpIdx, cfg, audioEl) {
  const nextIdx = curEpIdx + 1;
  const hasNext = !(radioStopAfterRound && nextIdx >= radioEpisodes.length) && radioEpisodes.length > 1;
  const wrapped = hasNext ? ((nextIdx % radioEpisodes.length) + radioEpisodes.length) % radioEpisodes.length : -1;
  const nextEp = wrapped >= 0 ? radioEpisodes[wrapped] : null;
  const nextKey = nextEp?.text ? makeTtsCacheKey(nextEp.text, activeTtsVoiceForKey(cfg)) : "";
  const okToRun = shouldTriggerCloudPreload({
    cloudPreloadEnabled: radioAutoPreloadNext,
    offlineOnly: radioOfflineOnly,
    channel: radioChannel,
    isPlaying: Boolean(radioPlaying),
    isPaused: Boolean(radioPaused),
    singleLoop: Boolean(radioSingleLoop),
    sleepDeadlineMs: radioSleepDeadline,
    nowMs: Date.now(),
    durationSec: audioEl?.duration || 0,
    currentTimeSec: audioEl?.currentTime || 0,
    hasNextEpisode: Boolean(nextEp?.text),
    nextAlreadyLocal: Boolean(nextKey && geminiAudioCache.has(nextKey)),
    inFlight: radioPreloadInFlight,
    alreadyAttempted: Boolean(nextKey && radioPreloadedKeys.has(nextKey))
  });
  if (!okToRun || !isCloudTtsReady(cfg) || radioVoiceMode !== "gemini") return;
  radioPreloadedKeys.add(nextKey);
  radioPreloadInFlight = true;
  try {
    const hasOffline = await hasLocalSpeechClip(nextEp.text, "af_heart");
    if (hasOffline) return;
    const hasCloudCache = await hasPersistentTtsAudio(nextKey);
    if (hasCloudCache) return;
    await fetchGeminiAudioEntry(nextEp.text, cfg);
  } catch {
    radioPreloadedKeys.delete(nextKey);
  } finally {
    radioPreloadInFlight = false;
  }
}

function syncRadioSubtitlesDom(curTimeSec = 0, { forceCenter = false } = {}) {
  if (typeof document === "undefined" || !radioActiveSegments.length) return;
  const idx = findActiveSegmentIndex(radioActiveSegments, curTimeSec, { offsetSec: radioSubtitleOffsetSec });
  const listEl = document.querySelector(".radio-subtitle-list");
  if (!listEl) {
    radioActiveSubIdx = idx;
    return;
  }
  const changed = idx !== radioActiveSubIdx;
  radioActiveSubIdx = idx;
  if (changed || forceCenter) {
    listEl.querySelectorAll(".radio-sub-line.is-active").forEach(n => n.classList.remove("is-active"));
    if (idx >= 0) {
      const activeEl = listEl.querySelector(`.radio-sub-line[data-sub-idx="${idx}"]`);
      if (activeEl) {
        activeEl.classList.add("is-active");
        const userRecentlyScrolled = !forceCenter && (Date.now() - radioSubUserScrolledAt < 3500);
        if (!userRecentlyScrolled) {
          const listEl = activeEl.closest?.(".radio-subtitle-list");
          if (listEl && typeof listEl.scrollTo === "function" && typeof activeEl.offsetTop === "number") {
            const safeBottomPad = 48;
            const targetTop = Math.max(0, activeEl.offsetTop - Math.max(0, (listEl.clientHeight - safeBottomPad - (activeEl.offsetHeight || 0)) / 2));
            try { listEl.scrollTo({ top: targetTop, behavior: preferredScrollBehavior() }); } catch {}
          } else if (typeof activeEl.scrollIntoView === "function") {
            try { activeEl.scrollIntoView({ block: "center", behavior: preferredScrollBehavior() }); } catch {}
          }
        }
      }
    }
  }
  const recenterBtn = document.querySelector(".radio-sub-recenter-btn");
  if (recenterBtn) {
    const showRecenter = idx >= 0 && (Date.now() - radioSubUserScrolledAt < 12000) && radioSubUserScrolledAt > 0;
    recenterBtn.hidden = !showRecenter;
  }
}

function rewindSentenceOrFiveSeconds() {
  if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration) || radioAudioEl.duration <= 0) {
    notify("Start audio playback first before rewinding.");
    return;
  }
  const now = Date.now();
  const res = findSentenceStartForTime(radioActiveSegments, radioAudioEl.currentTime || 0, {
    lastTapAtMs: radioLastRewindTapAt,
    nowMs: now
  });
  radioLastRewindTapAt = now;
  try { radioAudioEl.currentTime = res.targetSec; } catch {}
  syncAudioScrubbers();
  syncRadioMediaSessionPosition(true);
  if (res.mode === "sentence") {
    notify(`↺ Back to line start (${fmtAudioClock(res.targetSec)})`);
  } else {
    notify(`↺ Rewound 5s (${fmtAudioClock(res.targetSec)})`);
  }
}

function clearRadioRepeat3() {
  if (radioRepeat3PauseTimer) {
    clearTimeout(radioRepeat3PauseTimer);
    radioRepeat3PauseTimer = null;
  }
  radioRepeat3Remaining = 0;
  radioRepeat3Range = null;
}

function syncRadioMediaSessionPosition(isPlayingOverride) {
  if (!radioAudioEl) return;
  try {
    const curEpMeta = radioEpisodes[radioEpisodeIndex] || radioTracks[radioIndex];
    const playingNow = typeof isPlayingOverride === "boolean" ? isPlayingOverride : (!radioAudioEl.paused && !radioPaused);
    syncMusicAppMediaSession({
      title: curEpMeta?.title || "YanDao Pocket Radio",
      artist: `YanDao Pocket Radio · ${radioActiveSourceLabel || "Offline Audio"}`,
      album: data.dailyPack?.title || "YanDao Pocket Radio",
      duration: Number(radioAudioEl.duration) || 0,
      position: Number(radioAudioEl.currentTime) || 0,
      playbackRate: Number(radioAudioEl.playbackRate) || radioRate || 1,
      isPlaying: playingNow
    });
    applySafeMediaPositionState({
      duration: Number(radioAudioEl.duration),
      position: Number(radioAudioEl.currentTime),
      playbackRate: Number(radioAudioEl.playbackRate) || radioRate || 1,
      stats: pocketRadioCommuteStats
    });
  } catch {}
}

function toggleRadioRepeat3() {
  if (radioRepeat3Remaining > 0) {
    clearRadioRepeat3();
    radioSentenceLoopIdx = -1;
    notify("×3 Shadowing loop off.");
    render();
    return;
  }
  if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration) || radioAudioEl.duration <= 0) {
    notify("Start audio playback first before enabling ×3 Shadowing.");
    return;
  }
  clearRadioRepeat3();
  const curT = Number(radioAudioEl.currentTime) || 0;
  const segIdx = radioActiveSegments.length
    ? radioActiveSegments.findIndex(s => curT >= Number(s.startSec) - 0.15 && curT <= Number(s.endSec) + 0.15)
    : -1;
  if (segIdx >= 0) {
    radioSentenceLoopIdx = segIdx;
    radioRepeat3Range = null;
    try { radioAudioEl.currentTime = Number(radioActiveSegments[segIdx].startSec); } catch {}
  } else {
    radioSentenceLoopIdx = -1;
    const startSec = Math.max(0, curT - 5);
    const endSec = Math.min(radioAudioEl.duration - 0.25, Math.max(startSec + 2.5, curT));
    radioRepeat3Range = { startSec, endSec };
    try { radioAudioEl.currentTime = startSec; } catch {}
  }
  radioRepeat3Remaining = 3;
  if (radioAudioEl.paused && !radioPaused) {
    try { radioAudioEl.play().catch(() => {}); } catch {}
  }
  syncAudioScrubbers();
  syncRadioMediaSessionPosition(true);
  notify("🔁 One-hand ×3 Shadowing on (1.5s pause after each rep)");
  render();
}


function practiceMomentForTwoMinutes(moment) {
  if (!moment) return;
  const wId = `weakness:moment:${moment.id}`;
  const existing = (data.weaknesses || []).find(w => w.id === wId);
  if (existing) {
    radioOpen = false;
    startWeaknessTransfer(existing);
    return;
  }
  const targetExpr = String(moment.sentenceText || moment.title || "Spoken line").trim();
  const weakness = makeWeakness({
    id: wId,
    sourceType: "radio_moment",
    sourceId: moment.episodeId || moment.id,
    sourceName: moment.title || "Pocket Radio Bookmark",
    targetExpression: targetExpr,
    skillType: "Speaking & Transfer",
    evidenceType: "radio_moment",
    retrievalStatus: "UNTESTED",
    taskType: "speaking",
    contexts: [{
      id: `${wId}:ctx1`,
      prompt: moment.sentenceText
        ? `Hide the script and recall the expression you just heard, then make a sentence from your own life/work (timestamp ${fmtAudioClock(moment.timeSec || 0)})`
        : `Retell the core expression from '${moment.title}' around ${fmtAudioClock(moment.timeSec || 0)} in your own English and make a new sentence.`,
      referenceAnswer: moment.sentenceText || "(No subtitles on original MP3; check the timestamp in audio)",
      hints: ["Try saying it from memory first, then compare collocations and connectors against the original."],
      source: { title: moment.title, timeSec: moment.timeSec }
    }]
  });
  data.weaknesses = mergeWeaknesses(data.weaknesses || [], [weakness]);
  save();
  radioOpen = false;
  startWeaknessTransfer(weakness);
}

function playEpisodeByIdentity(channel, episodeId, contentHash = "", startSec = 0) {
  if (channel) radioChannel = channel;
  radioSubView = "player";
  refreshRadioTracks();
  const res = resolveEpisodeByIdentity(radioEpisodes, { episodeId, contentHash });
  if (res.status === "content_changed") {
    notify("⚠️ This episode was updated; your old bookmark may no longer align. Re-select it from the list.");
    render();
    return false;
  }
  if (res.status === "not_found" || res.index < 0) {
    notify("⚠️ Original audio not found in this channel (removed or not imported). Playback prevented.");
    render();
    return false;
  }
  playRadioPodcastAt(res.index, { startAtSec: startSec });
  return true;
}

function saveCurrentRadioMoment() {
  const ep = radioEpisodes[radioEpisodeIndex];
  if (!ep) return;
  const curSec = radioAudioEl && Number.isFinite(radioAudioEl.currentTime) ? radioAudioEl.currentTime : 0;
  const activeSeg = findSentenceStartForTime(radioActiveSegments, curSec, { lastTapAtMs: 0, nowMs: Date.now() });
  const moment = createRadioMoment({
    channel: radioChannel,
    episodeId: ep.id,
    contentHash: radioActiveEpisodeHash,
    title: ep.title,
    timeSec: curSec,
    sentenceText: activeSeg.mode === "sentence" ? activeSeg.text : "",
    sourceLabel: radioActiveSourceLabel
  });
  data.radioMoments = [moment, ...(Array.isArray(data.radioMoments) ? data.radioMoments : [])].slice(0, 200);
  if (save()) {
    notify(`⭐ Moment bookmarked (${fmtAudioClock(curSec)}; next replay starts at ${fmtAudioClock(moment.resumeAtSec)} for context)`);
    render();
  }
}

function getShanghaiTodayKey() {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai" }).format(new Date());
  } catch {
    return shanghaiDateStamp();
  }
}

function markCurrentRadioUnclear() {
  const ep = radioEpisodes[radioEpisodeIndex];
  if (!ep) return;
  const curSec = radioAudioEl && Number.isFinite(radioAudioEl.currentTime) ? radioAudioEl.currentTime : 0;
  const segIdx = findActiveSegmentIndex(radioActiveSegments, curSec, { offsetSec: radioSubtitleOffsetSec });
  const activeSeg = segIdx >= 0 ? radioActiveSegments[segIdx] : null;
  const mark = createUnclearMark({
    channel: radioChannel,
    episodeId: ep.id,
    contentHash: radioActiveEpisodeHash,
    title: ep.title,
    timeSec: curSec,
    sentenceText: activeSeg?.text || "",
    segmentStartSec: activeSeg ? activeSeg.startSec : null,
    segmentEndSec: activeSeg ? activeSeg.endSec : null,
    dateKey: getShanghaiTodayKey()
  });
  data.radioUnclearMarks = [mark, ...(Array.isArray(data.radioUnclearMarks) ? data.radioUnclearMarks : [])].slice(0, 300);
  radioLastUnclearToast = { id: mark.id, timeLabel: fmtAudioClock(curSec), expiresAt: Date.now() + 8000 };
  // Non-blocking save: audio keeps playing without modal or naming!
  save();
  render();
}

function undoLastUnclearMark() {
  if (!radioLastUnclearToast?.id) return;
  const targetId = radioLastUnclearToast.id;
  data.radioUnclearMarks = (Array.isArray(data.radioUnclearMarks) ? data.radioUnclearMarks : []).filter(m => m.id !== targetId);
  radioLastUnclearToast = null;
  save();
  notify("Undid the 'Missed' mark.");
  render();
}

function startUnclearReplay({ episodeOnly = false } = {}) {
  const ep = radioEpisodes[radioEpisodeIndex];
  const queue = buildUnclearReplayQueue(data.radioUnclearMarks || [], {
    episodeId: episodeOnly && ep ? ep.id : null,
    dateKey: episodeOnly ? null : getShanghaiTodayKey()
  });
  if (!queue.length) {
    notify("No 'Missed' clips queued for replay.");
    return;
  }
  radioUnclearReplayQueue = queue;
  radioUnclearReplayCursor = 0;
  playUnclearReplayAt(0);
}

function playUnclearReplayAt(idx) {
  if (!radioUnclearReplayQueue.length || idx >= radioUnclearReplayQueue.length) {
    radioUnclearReplayQueue = [];
    radioUnclearReplayCursor = -1;
    notify("✓ Finished replaying all 'Missed' clips.");
    stopPocketRadio(true);
    return;
  }
  radioUnclearReplayCursor = idx;
  const item = radioUnclearReplayQueue[idx];
  if (item.channel) radioChannel = item.channel;
  refreshRadioTracks();
  const epIdx = radioEpisodes.findIndex(e => e.id === item.episodeId);
  const targetEpIdx = epIdx >= 0 ? epIdx : 0;
  const stored = (data.radioUnclearMarks || []).find(m => m.id === item.id);
  if (stored) {
    stored.replayedCount = (Number(stored.replayedCount) || 0) + 1;
    save();
  }
  playRadioPodcastAt(targetEpIdx, { startAtSec: item.resumeAtSec, fromUnclearReplay: true });
}

function prefetchNextRadioTrack(nextIdx) {
  // v16.2.0 quota guard: never burn unrequested background API calls in podcast mode or free-tier playback.
  if (radioPlayMode === "podcast") return;
  if (radioVoiceMode !== "gemini" || !radioTracks.length) return;
  const cfg = loadAiConfig();
  if (!isCloudTtsReady(cfg)) return;
  if (radioStopAfterRound && nextIdx >= radioTracks.length) return;
  const wrapped = ((nextIdx % radioTracks.length) + radioTracks.length) % radioTracks.length;
  const nextTrack = radioTracks[wrapped];
  const firstSeg = Array.isArray(nextTrack?.segments) && nextTrack.segments.length ? nextTrack.segments[0] : nextTrack?.text;
  if (firstSeg) {
    const pKey = makeTtsCacheKey(firstSeg, activeTtsVoiceForKey(cfg));
    hasPersistentTtsAudio(pKey).then(cached => {
      if (cached) fetchGeminiAudioUrl(firstSeg, cfg).catch(() => {});
    }).catch(() => {});
  }
}

async function playRadioPodcastAt(epIdx, { retryFresh = false, startAtSec = null, fromUnclearReplay = false, fromAutoAdvance = false } = {}) {
  stopAllRadioPlayback();
  if (!fromUnclearReplay) { radioUnclearReplayQueue = []; radioUnclearReplayCursor = -1; }
  if (!fromAutoAdvance) unlockRadioAudio();
  if (!radioEpisodes.length) refreshRadioTracks();
  if (!radioEpisodes.length) {
    notify(radioChannel === "speaking_qa"
      ? "'Speaking Q&A · Subtitles' is empty. Tap '➕ Import Audio' to add a Q&A ZIP or MP3 + SRT."
      : radioChannel === "my_audio"
        ? "'My Audio' is empty. Tap '➕ Import Audio' to pick MP3 files from your device."
        : "No playable items in this channel. Switch to 'YouTube Speeches' or 'Notebook Speaking & Dialogues'.");
    stopPocketRadio(true);
    return;
  }
  if (radioStopAfterRound && epIdx >= radioEpisodes.length) {
    notify("✓ Full episode finished and stopped automatically.");
    stopPocketRadio(true);
    return;
  }
  if (radioSleepDeadline && Date.now() >= radioSleepDeadline) {
    notify("🌙 Sleep timer ended. Pocket Radio stopped.");
    radioSleepDeadline = 0;
    radioSleepMinutes = 0;
    stopPocketRadio(true);
    return;
  }
  radioEpisodeIndex = ((epIdx % radioEpisodes.length) + radioEpisodes.length) % radioEpisodes.length;
  const episode = radioEpisodes[radioEpisodeIndex];
  const epSavedRate = Number(data?.settings?.radioEpisodeSpeeds?.[episode.id]);
  if (Number.isFinite(epSavedRate) && epSavedRate >= 0.5 && epSavedRate <= 2.0) radioRate = epSavedRate;
  radioInterruptedAtSec = null;
  const myPlayToken = Date.now() + Math.random();
  radioPlaying = myPlayToken;
  radioPaused = false;
  radioActiveSegments = [];
  radioActiveSubIdx = -1;
  radioSentenceLoopIdx = -1;
  radioSubUserScrolledAt = 0;
  radioPrevTimeForPause = 0;
  radioPausedQIndices.clear();
      radioPausedLineIndices.clear();
  radioRevealedAnswerIndices.clear();
  radioAbA = null;
  radioAbB = null;
  radioAbLoop = false;
  radioCoverageTracker = createEpisodeCoverageTracker();
  radioLastStepTimeSec = 0;
  radioLastStepWallMs = 0;
  if (radioPlayStartAt) {
    radioSessionLog.activeMs += Math.min(1800000, Math.max(0, Date.now() - radioPlayStartAt));
    radioPlayStartAt = 0;
  }

  const cfg = loadAiConfig();
  if (episode.isStoryEpisode && Array.isArray(episode.segments) && episode.segments.length) {
    const segs = episode.segments;
    radioAudioStatus = `📚 Story Playlist (${radioEpisodeIndex + 1}/${radioEpisodes.length}) · ${segs.length} sections`;
    radioActiveSourceLabel = "Local offline story voice";
    radioActiveSegments = [];
    registerMediaSession({
      title: episode.title,
      artist: `YanDao Stories · ${radioEpisodeIndex + 1}/${radioEpisodes.length}`,
      album: "All Stories Bedtime Player",
      onPlay: () => resumePocketRadio(),
      onPause: () => pausePocketRadio(),
      onPrev: () => playRadioPodcastAt(radioEpisodeIndex - 1),
      onNext: () => playRadioPodcastAt(radioEpisodeIndex + 1)
    });
    render();
    let playedAnySeg = false;
    let nextClipPromise = getSpeechClipRecord(segs[0], "af_heart").catch(() => null);
    for (let si = 0; si < segs.length; si++) {
      if (radioPlaying !== myPlayToken) return;
      if (radioSleepDeadline && Date.now() >= radioSleepDeadline) {
        notify("🌙 Sleep timer ended. Story playback stopped.");
        radioSleepDeadline = 0;
        radioSleepMinutes = 0;
        stopPocketRadio(true);
        return;
      }
      const clipRec = await nextClipPromise;
      if (si + 1 < segs.length) {
        nextClipPromise = getSpeechClipRecord(segs[si + 1], "af_heart").catch(() => null);
      }
      if (radioPlaying !== myPlayToken) return;
      let segUrl = "";
      let revokeSeg = false;
      if (clipRec?.blob) {
        segUrl = URL.createObjectURL(clipRec.blob);
        revokeSeg = true;
      } else {
        const cfgNow = loadAiConfig();
        const segKey = makeTtsCacheKey(segs[si], activeTtsVoiceForKey(cfgNow));
        const cached = await readPersistentTtsAudio(segKey).catch(() => null);
        if (cached?.blob) {
          segUrl = URL.createObjectURL(cached.blob);
          revokeSeg = true;
        }
      }
      if (!segUrl) continue;
      playedAnySeg = true;
      radioAudioStatus = `📚 ${episode.title} · Part ${si + 1}/${segs.length} (offline playback)`;
      render();
      const segWatchdog = Math.max(90000, computeSegmentWatchdogMs(segs[si], radioRate));
      const res = await playUrlOnRadioAudio(segUrl, radioRate, segWatchdog, myPlayToken, revokeSeg, () => {
        if (!radioPlayStartAt) radioPlayStartAt = Date.now();
        radioSessionLog.clipsPlayed += 1;
        radioSessionLog.lastChannel = "all_stories:podcast";
      });
      if (radioPlaying !== myPlayToken || res.reason === "aborted") return;
      if (res.reason === "autoplay_blocked") {
        radioPaused = true;
        radioAudioStatus = "🎧 Story audio ready · Tap '▶ Resume' to play";
        render();
        return;
      }
    }
    if (radioPlaying !== myPlayToken) return;
    if (!playedAnySeg) {
      notify(`No offline audio for '${episode.title}'; skipped to next story.`);
    }
    if (radioSleepAtEpisodeEnd) {
      radioSleepAtEpisodeEnd = false;
      notify("🌙 Story finished and stopped automatically.");
      stopPocketRadio(true);
      return;
    }
    if (radioEpisodeIndex + 1 < radioEpisodes.length) {
      playRadioPodcastAt(radioEpisodeIndex + 1, { fromAutoAdvance: true });
    } else if (radioPlaybackMode === "single_loop" || radioSingleLoop) {
      playRadioPodcastAt(radioEpisodeIndex, { fromAutoAdvance: true });
    } else if (!radioStopAfterRound && radioEpisodes.length > 1) {
      playRadioPodcastAt(0, { fromAutoAdvance: true });
    } else {
      notify("✓ All saved stories finished playing.");
      stopPocketRadio(true);
    }
    return;
  }
    const isOriginalAudio = Boolean(episode.isOriginalAudio || (!episode.fromLearningPack && (radioChannel === "my_audio" || radioChannel === "speaking_qa")));
  const contentHash = isOriginalAudio
    ? String(episode.audioSha256 || episode.id)
    : await speechTextHash(episode.text || "");
  if (radioPlaying !== myPlayToken) return;
  radioActiveEpisodeHash = contentHash;

  let offlineRec = null;
  let originalRec = null;
  let originalBlob = null;
  if (isOriginalAudio) {
    originalRec = await getRawAudioRecord(episode.audioSha256);
    originalBlob = originalRec?.blob || null;
    if (radioPlaying !== myPlayToken) return;
    if (!originalBlob) {
      radioAudioStatus = "⚠️ Original MP3 missing · Re-import from Files";
      notify(`Audio data for '${episode.title}' not found locally. Tap '➕ Import Audio' to re-import the MP3.`);
      radioPlaying = false;
      render();
      return;
    }
  } else if (!retryFresh && typeof getSpeechClipRecord === "function" && typeof indexedDB !== "undefined") {
    try {
      offlineRec = await getSpeechClipRecord(episode.text, "af_heart");
      if (!offlineRec) {
        for (const candidate of [episode.cleanText, episode.modelAnswer].filter(Boolean)) {
          offlineRec = await getSpeechClipRecord(candidate, "af_heart");
          if (offlineRec) break;
        }
      }
    } catch { offlineRec = null; }
  }
  if (radioPlaying !== myPlayToken) return;

  const cacheKey = isOriginalAudio ? `raw:${contentHash}` : makeTtsCacheKey(episode.text, activeTtsVoiceForKey(cfg));
  const hasCloudLocalCache = !isOriginalAudio && !retryFresh && (geminiAudioCache.has(cacheKey) || await hasPersistentTtsAudio(cacheKey));
  if (radioPlaying !== myPlayToken) return;

  // Strict Offline-Only Guard: ZERO cloud TTS requests when radioOfflineOnly is enabled!
  if (!isOriginalAudio && !offlineRec && !hasCloudLocalCache && radioOfflineOnly) {
    radioPlaying = false;
    radioAudioStatus = `✈️ Offline Only: Episode ${radioEpisodeIndex + 1} missing—skip or re-import pack`;
    notify(`✈️ Offline Only blocked cloud request: Episode ${radioEpisodeIndex + 1} '${episode.title}' not found locally. Tap '⟩' to skip or import ZIP.`);
    render();
    return;
  }

  if (!isOriginalAudio && !offlineRec && !hasCloudLocalCache && (radioVoiceMode !== "gemini" || !isCloudTtsReady(cfg))) {
    notify("Offline audio pack not imported and cloud voice is off. Switched to line-by-line offline TTS.");
    radioPlayMode = "single";
    playRadioTrackAt(0);
    return;
  }

  const alreadyCached = Boolean(originalBlob || offlineRec || hasCloudLocalCache);
  if (!alreadyCached && radioAudioEl) {
    try { radioAudioEl.removeAttribute("src"); radioAudioEl.load(); } catch {}
  }
  radioAudioStatus = originalBlob
    ? "🎵 Original audio · Local only (0 AI cost)"
    : offlineRec
      ? "📦 Offline audio pack · Local only (0 AI cost)"
      : (hasCloudLocalCache ? "💾 Cloud TTS · Local cache (0 cost)" : "⏳ First-time synthesis takes ~6–15s, then cached locally…");
  if (!alreadyCached && !retryFresh) notify("⏳ Synthesizing full episode (~6–15s), will be cached locally.");
  render();

  try {
    let entry;
    let revokeAfterPlay = false;
    if (originalBlob) {
      const reusedPrewarm = radioPrewarmedNext && episode.audioSha256 && radioPrewarmedNext.sha === episode.audioSha256 && radioPrewarmedNext.url;
      const objUrl = reusedPrewarm ? radioPrewarmedNext.url : URL.createObjectURL(originalBlob);
      if (reusedPrewarm) radioPrewarmedNext = null;
      entry = { url: objUrl, fromCache: true, fromOfflinePack: true, isOriginalAudio: true, modelUsed: "original-audio", cacheKey };
      revokeAfterPlay = true;
      radioActiveSourceLabel = RADIO_SOURCE_LABELS.original_audio;
      radioActiveSegments = resolveEpisodeSyncedSegments(episode, originalRec?.segments, originalRec?.durationSec || episode.durationSec || 0);
    } else if (offlineRec) {
      entry = { url: URL.createObjectURL(offlineRec.blob), fromCache: true, fromOfflinePack: true, modelUsed: offlineRec.engine || "onnxruntime-q8-cmudict-ipa", cacheKey };
      revokeAfterPlay = true;
      radioActiveSourceLabel = resolveRadioSourceLabel({ fromOfflinePack: true, engine: offlineRec.engine });
      radioActiveSegments = resolveEpisodeSyncedSegments(episode, offlineRec.segments, offlineRec.durationSec || episode.durationSec || 0);
    } else {
      entry = await fetchGeminiAudioEntry(episode.text, cfg, { bypassCache: retryFresh });
      radioActiveSourceLabel = RADIO_SOURCE_LABELS.cloud_tts;
      radioActiveSegments = resolveEpisodeSyncedSegments(episode, null, episode.durationSec || 0);
    }
    if (radioPlaying !== myPlayToken) {
      if (revokeAfterPlay) try { URL.revokeObjectURL(entry.url); } catch {}
      return;
    }
    const usage = getDailyTtsUsage();
    radioAudioStatus = entry.isOriginalAudio
      ? `🎵 ${radioActiveSourceLabel} · Saved locally`
      : entry.fromOfflinePack
        ? `📦 ${radioActiveSourceLabel} · Instant offline`
        : (entry.fromCache ? `💾 ${radioActiveSourceLabel} · Cached locally` : `✨ ${radioActiveSourceLabel} · ${usage.count} cloud calls today`);

    const audio = ensureRadioAudioElement();
    let lastBmSave = 0;
    let nextPreloadTriggered = false;
    const savedPos = startAtSec !== null && Number.isFinite(Number(startAtSec))
      ? Math.max(0, Number(startAtSec))
      : loadVersionedRadioBookmark(episode.id, contentHash);
    radioPrevTimeForPause = savedPos;
    audio.onpause = () => {
      if (radioPlaying === myPlayToken && !radioPaused && !audio.ended) {
        radioPaused = true;
        radioInterruptedAtSec = Number(audio.currentTime) || 0;
        if (radioPlayStartAt) {
          radioSessionLog.activeMs += Math.min(1800000, Math.max(0, Date.now() - radioPlayStartAt));
          radioPlayStartAt = 0;
        }
        render();
      }
    };
    audio.ontimeupdate = () => {
      if (radioUnclearReplayCursor >= 0 && radioUnclearReplayQueue[radioUnclearReplayCursor]) {
        const activeMark = radioUnclearReplayQueue[radioUnclearReplayCursor];
        if ((Number(audio.currentTime) || 0) >= Number(activeMark.endAtSec)) {
          playUnclearReplayAt(radioUnclearReplayCursor + 1);
          return;
        }
      }
      syncAudioScrubbers();
      const nowWall = Date.now();
      const curT = Number(audio.currentTime) || 0;
      if (!audio.paused && radioCoverageTracker) {
        if (radioLastStepWallMs > 0) {
          radioCoverageTracker.recordPlaybackStep(radioLastStepTimeSec, curT, nowWall - radioLastStepWallMs);
        }
        radioLastStepTimeSec = curT;
        radioLastStepWallMs = nowWall;
      }
      const activeRepeatRange = (radioSentenceLoopIdx >= 0 && radioActiveSegments[radioSentenceLoopIdx])
        ? { startSec: Number(radioActiveSegments[radioSentenceLoopIdx].startSec), endSec: Number(radioActiveSegments[radioSentenceLoopIdx].endSec) }
        : radioRepeat3Range;
      if (activeRepeatRange) {
        const safeEndSec = Math.min(activeRepeatRange.endSec - 0.12, (Number(audio.duration) || Infinity) - 0.35);
        if (curT >= safeEndSec || curT < activeRepeatRange.startSec - 0.25) {
          if (radioRepeat3Remaining > 0 && curT >= safeEndSec) {
            radioRepeat3Remaining -= 1;
            if (radioRepeat3Remaining <= 0) {
              clearRadioRepeat3();
              radioSentenceLoopIdx = -1;
              render();
              return;
            }
            if (!radioRepeat3PauseTimer) {
              try { audio.pause(); } catch {}
              const restartSec = activeRepeatRange.startSec;
              const expectedToken = myPlayToken;
              radioRepeat3PauseTimer = setTimeout(() => {
                radioRepeat3PauseTimer = null;
                if (radioPlaying !== expectedToken || radioPaused || radioRepeat3Remaining <= 0) return;
                try { audio.currentTime = restartSec; } catch {}
                radioPrevTimeForPause = restartSec;
                syncRadioSubtitlesDom(restartSec);
                try { audio.play().catch(() => {}); } catch {}
                syncRadioMediaSessionPosition(true);
                render();
              }, 1500);
              render();
            }
            return;
          }
          try { audio.currentTime = activeRepeatRange.startSec; } catch {}
          radioPrevTimeForPause = activeRepeatRange.startSec;
          syncRadioSubtitlesDom(activeRepeatRange.startSec);
          return;
        }
      }
      if (!audio.paused && radioPauseAfterQ && radioActiveSegments.length) {
        const qCheck = shouldAutoPauseAfterQuestion(radioActiveSegments, radioPrevTimeForPause, curT, {
          pauseAfterQ: radioPauseAfterQ,
          offsetSec: radioSubtitleOffsetSec,
          pausedIndices: radioPausedQIndices
        });
        if (qCheck.shouldPause) {
          radioPausedQIndices.add(qCheck.segmentIndex);
          pausePocketRadio();
          radioAudioStatus = "🎤 Examiner finished! Answer aloud first, then tap '▶ Resume' for the model.";
          notify("🎤 Examiner finished! Speak your answer first, then tap '▶ Resume' to hear the model.");
          render();
          return;
        }
      }
      if (!audio.paused && radioAutoPauseEachLine && radioActiveSegments.length) {
        const linePause = shouldAutoPauseAtSegmentEnd(radioActiveSegments, radioPrevTimeForPause, curT, {
          enabled: radioAutoPauseEachLine,
          offsetSec: radioSubtitleOffsetSec,
          pausedIndices: radioPausedLineIndices
        });
        if (linePause.shouldPause) {
          radioPausedLineIndices.add(linePause.segmentIndex);
          pausePocketRadio();
          radioAudioStatus = "⏸ Paused after line (shadow/retell, then tap '▶ Resume')";
          render();
          return;
        }
      }
      radioPrevTimeForPause = curT;
      syncRadioSubtitlesDom(curT);
      if (radioAbLoop && isValidAudioLoop(radioAbA, radioAbB, audio.duration) && curT >= radioAbB - 0.05) {
        try { audio.currentTime = radioAbA; } catch {}
        return;
      }
      if (nowWall - lastBmSave > 3000) {
        lastBmSave = nowWall;
        saveVersionedRadioBookmark(episode.id, contentHash, curT, audio.duration);
      }
      if (!nextPreloadTriggered && !isOriginalAudio) {
        const shouldRun = shouldTriggerCloudPreload({
          cloudPreloadEnabled: radioAutoPreloadNext,
          offlineOnly: radioOfflineOnly,
          channel: radioChannel,
          isPlaying: Boolean(radioPlaying === myPlayToken),
          isPaused: Boolean(radioPaused),
          singleLoop: Boolean(radioSingleLoop),
          sleepDeadlineMs: radioSleepDeadline,
          nowMs: nowWall,
          durationSec: audio.duration || 0,
          currentTimeSec: curT,
          hasNextEpisode: !(radioStopAfterRound && radioEpisodeIndex + 1 >= radioEpisodes.length) && radioEpisodes.length > 1,
          nextAlreadyLocal: false,
          inFlight: radioPreloadInFlight,
          alreadyAttempted: false
        });
        if (shouldRun) {
          nextPreloadTriggered = true;
          void maybePreloadNextPodcastEpisode(radioEpisodeIndex, cfg, audio);
        }
      }
    };
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0 && Array.isArray(radioActiveSegments) && radioActiveSegments.some(s => s && s.autoTimed)) {
        radioActiveSegments = rescaleSyncedSegments(radioActiveSegments, audio.duration);
        syncRadioSubtitlesDom(audio.currentTime || 0, { forceCenter: true });
        render();
      }
      if (savedPos > 1 && Number.isFinite(audio.duration) && savedPos < audio.duration - 3) {
        try { audio.currentTime = savedPos; } catch {}
        notify(`🎧 Resumed at ${fmtAudioClock(savedPos)}`);
      }
      syncAudioScrubbers();
    };
    registerMediaSession({
      title: episode.title,
      artist: `YanDao · ${radioActiveSourceLabel}`,
      album: data.dailyPack?.title || "English Cultivation",
      onPlay: () => resumePocketRadio(),
      onPause: () => pausePocketRadio(),
      onPrev: () => playRadioPodcastAt(radioEpisodeIndex - 1),
      onNext: () => {
        const nextIdx = radioPlaybackMode === "shuffle"
          ? pickNextRadioIndex({ currentIndex: radioEpisodeIndex, total: radioEpisodes.length, mode: "shuffle" })
          : radioEpisodeIndex + 1;
        playRadioPodcastAt(nextIdx);
      }
    });
    const bindRadioLockScreenMutex = () => applyLockScreenMediaSessionMutex({
      mode: radioLockScreenMode,
      onPlay: () => resumePocketRadio(),
      onPause: () => pausePocketRadio(),
      onPrev: () => playRadioPodcastAt(radioEpisodeIndex - 1),
      onNext: () => {
        const nextIdx = radioPlaybackMode === "shuffle"
          ? pickNextRadioIndex({ currentIndex: radioEpisodeIndex, total: radioEpisodes.length, mode: "shuffle" })
          : radioEpisodeIndex + 1;
        playRadioPodcastAt(nextIdx);
      },
      onSeekBack: () => rewindSentenceOrFiveSeconds(),
      onSeekForward: () => { seekAudioElement(audio, 15); syncRadioMediaSessionPosition(true); },
      onSeekTo: (details) => {
        if (!details || !Number.isFinite(Number(details.seekTime)) || !audio || !Number.isFinite(audio.duration)) return;
        const clamped = Math.max(0, Math.min(audio.duration, Number(details.seekTime)));
        try { audio.currentTime = clamped; } catch {}
        syncAudioScrubbers();
        syncRadioMediaSessionPosition(!audio.paused);
      }
    });
    bindRadioLockScreenMutex();
    try {
      if (typeof navigator !== "undefined" && navigator.mediaSession?.setActionHandler) {
        navigator.mediaSession.setActionHandler("seekto", (details) => {
          if (!details || !Number.isFinite(Number(details.seekTime)) || !audio || !Number.isFinite(audio.duration)) return;
          const clamped = Math.max(0, Math.min(audio.duration, Number(details.seekTime)));
          try { audio.currentTime = clamped; } catch {}
          syncAudioScrubbers();
          syncRadioMediaSessionPosition(!audio.paused);
        });
      }
    } catch {}
    audio.addEventListener("playing", bindRadioLockScreenMutex);
    render();
    const watchdogMs = isOriginalAudio
      ? Math.max(600000, Math.round(((episode.durationSec || 600) + 120) * 1000))
      : computeSegmentWatchdogMs(episode.text, radioRate);
    let episodeCounted = false;
    const markEpisodeStarted = () => {
      radioLastStepWallMs = Date.now();
      radioLastStepTimeSec = Number(audio.currentTime) || 0;
      if (!radioPlayStartAt) radioPlayStartAt = Date.now();
      if (!episodeCounted) {
        episodeCounted = true;
        radioSessionLog.clipsPlayed += Math.max(1, episode.trackCount || 1);
        radioSessionLog.lastChannel = `${radioChannel}:podcast`;
        if (isOriginalAudio) prewarmNextOriginalEpisode(radioEpisodeIndex);
      }
    };
    const advanceAfterEpisode = () => {
      if (radioPlayStartAt) {
        radioSessionLog.activeMs += Math.min(1800000, Math.max(0, Date.now() - radioPlayStartAt));
        radioPlayStartAt = 0;
      }
      if (radioPlaying !== myPlayToken) return;
      clearVersionedRadioBookmark(episode.id, contentHash);
      if (radioSleepAtEpisodeEnd) {
        radioSleepAtEpisodeEnd = false;
        notify("🌙 Episode finished and stopped (next time resumes a few seconds earlier).");
        stopPocketRadio(true);
        return;
      }
      if (radioSleepDeadline && Date.now() >= radioSleepDeadline) {
        notify("🌙 Sleep timer ended. Playback stopped.");
        radioSleepDeadline = 0;
        radioSleepMinutes = 0;
        stopPocketRadio(true);
        return;
      }
      const epUnclearMarks = buildUnclearReplayQueue(data.radioUnclearMarks || [], { episodeId: episode.id });
      if (epUnclearMarks.length > 0 && radioUnclearReplayCursor < 0 && !radioSingleLoop) {
        notify(`🎧 Marked ${epUnclearMarks.length} unclear spot(s) in this episode (kept playing; replay anytime).`);
      }
      if (radioPlaybackMode === "single_loop" || radioSingleLoop) {
        try {
          audio.currentTime = 0;
          audio.playbackRate = radioRate;
          audio.onended = advanceAfterEpisode;
          const replayPromise = audio.play();
          if (replayPromise && typeof replayPromise.catch === "function") {
            replayPromise.catch(() => {
              if (radioPlaying === myPlayToken) playRadioPodcastAt(radioEpisodeIndex, { startAtSec: 0, fromAutoAdvance: true });
            });
          }
          return;
        } catch {
          if (radioPlaying === myPlayToken) playRadioPodcastAt(radioEpisodeIndex, { startAtSec: 0, fromAutoAdvance: true });
          return;
        }
      }
      // If user has items in commute queue, play next queued item immediately (no iOS background timer drop)
      if (Array.isArray(data.radioQueue) && data.radioQueue.length) {
        const nextQ = data.radioQueue.shift();
        save();
        if (nextQ?.channel) radioChannel = nextQ.channel;
        refreshRadioTracks();
        const qIdx = radioEpisodes.findIndex(e => e.id === nextQ.episodeId);
        if (qIdx >= 0) {
          if (radioPlaying === myPlayToken) playRadioPodcastAt(qIdx, { startAtSec: nextQ.startSec || 0, fromAutoAdvance: true });
          return;
        }
      }
      if (radioStopAfterRound && radioPlaybackMode === "auto_next" && radioEpisodeIndex + 1 >= radioEpisodes.length) {
        notify("✓ All audio in this round finished.");
        stopPocketRadio(true);
      } else {
        const nextIdx = pickNextRadioIndex({ currentIndex: radioEpisodeIndex, total: radioEpisodes.length, mode: radioPlaybackMode });
        if (nextIdx >= 0 && radioPlaying === myPlayToken) {
          playRadioPodcastAt(nextIdx, { fromAutoAdvance: true });
        }
      }
    };
    const playRes = await playUrlOnRadioAudio(entry.url, radioRate, watchdogMs, myPlayToken, revokeAfterPlay, markEpisodeStarted);
    if (radioPlayStartAt) {
      radioSessionLog.activeMs += Math.min(1800000, Math.max(0, Date.now() - radioPlayStartAt));
      radioPlayStartAt = 0;
    }
    if (radioPlaying !== myPlayToken) return;
    if (playRes.ok) {
      advanceAfterEpisode();
    } else if (playRes.reason === "aborted") {
      return;
    } else if (playRes.reason === "decode_error" && entry.isOriginalAudio) {
      radioPlaying = false;
      radioAudioStatus = "⚠️ MP3 decode failed · Check source file";
      notify("Could not decode this MP3. Check the source file format in Files.");
      render();
    } else if (playRes.reason === "decode_error" && entry.fromOfflinePack && !radioOfflineOnly) {
      await deleteSpeechClip(episode.text, "af_heart");
      notify("Offline audio clip failed to decode; corrupted copy removed.");
      radioPlaying = false;
      render();
    } else if (playRes.reason === "decode_error" && entry.fromCache && !retryFresh && !radioOfflineOnly) {
      await evictGeminiAudioCache(entry.cacheKey || cacheKey);
      radioAudioStatus = "🔄 Corrupted cache detected, re-synthesizing…";
      notify("Corrupted audio cache cleared; re-synthesizing automatically.");
      render();
      return playRadioPodcastAt(radioEpisodeIndex, { retryFresh: true });
    } else if (playRes.reason === "decode_error") {
      radioAudioStatus = "⚠️ Audio cannot be decoded; skip or re-import";
      notify("This audio cannot be decoded. Tap '⟩' to skip or re-import the pack.");
      radioPlaying = false;
      render();
    } else {
      radioPaused = true;
      radioAudioStatus = "🎧 Cached audio ready · Tap '▶ Resume' to play";
      audio.onplaying = markEpisodeStarted;
      audio.onended = advanceAfterEpisode;
      notify("🎧 Episode ready—tap '▶ Resume' to play (iOS autoplay policy).");
      render();
    }
  } catch (err) {
    if (radioPlaying !== myPlayToken) return;
    radioAudioStatus = "";
    if (radioOfflineOnly || isOriginalAudio) {
      radioPlaying = false;
      notify(`Offline playback failed (no cloud call made): ${String(err?.message || err).slice(0, 60)}`);
      render();
      return;
    }
    notify(`Cloud episode synthesis unavailable; switched to local line-by-line TTS: ${String(err?.message || err).slice(0, 55)}`);
    radioPlayMode = "single";
    playRadioTrackAt(0);
  }
}

function playUrlOnRadioAudio(url, rate, watchdogMs, myPlayToken, revokeAfter = false, onActualPlay = null) {
  return new Promise(resolve => {
    const audio = ensureRadioAudioElement();
    if (!audio || radioPlaying !== myPlayToken) {
      if (revokeAfter) try { URL.revokeObjectURL(url); } catch {}
      resolve({ ok: false, reason: "aborted" });
      return;
    }
    let settled = false;
    let wd = null;
    const prevLoadedMeta = audio.onloadedmetadata;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (wd) { clearTimeout(wd); wd = null; }
      try {
        audio.onended = null;
        audio.onerror = null;
        audio.onplaying = null;
        audio.onloadedmetadata = prevLoadedMeta || null;
      } catch {}
      if (revokeAfter) try { URL.revokeObjectURL(url); } catch {}
      resolve(result);
    };
    const armWatchdog = (ms) => {
      if (wd) clearTimeout(wd);
      wd = setTimeout(() => {
        if (settled) return;
        if (radioPaused && radioPlaying === myPlayToken) {
          armWatchdog(Math.max(15000, Math.min(watchdogMs, 60000)));
          return;
        }
        if (radioPlaying === myPlayToken && shouldWatchdogYieldToActivePlayback(audio)) {
          armWatchdog(60000);
          return;
        }
        try { audio.pause(); } catch {}
        finish({ ok: true, reason: "ended" });
      }, ms);
    };
    armWatchdog(watchdogMs);
    let startedNotified = false;
    const markStarted = () => {
      syncNativeLoopAndAudioSession(audio, { singleLoop: Boolean(radioPlaybackMode === "single_loop" || radioSingleLoop), playbackState: "playing" });
      try {
        const curEpMeta = radioEpisodes[radioEpisodeIndex] || radioTracks[radioIndex];
        syncMusicAppMediaSession({
          title: curEpMeta?.title || "YanDao Pocket Radio",
          artist: `YanDao Pocket Radio · ${radioActiveSourceLabel || "Offline Audio"}`,
          album: data.dailyPack?.title || "YanDao Pocket Radio",
          duration: Number(audio.duration) || 0,
          position: Number(audio.currentTime) || 0,
          playbackRate: Number(audio.playbackRate) || 1,
          isPlaying: true
        });
      } catch {}
      if (startedNotified || settled || radioPlaying !== myPlayToken) return;
      startedNotified = true;
      if (typeof onActualPlay === "function") onActualPlay();
    };
    try { audio.onended = null; audio.onerror = null; audio.onplaying = null; } catch {}
    audio.muted = false;
    const useNativeLoop = Boolean(radioPlaybackMode === "single_loop" || radioSingleLoop);
    syncNativeLoopAndAudioSession(audio, { singleLoop: useNativeLoop, playbackState: "playing" });
    audio.src = url;
    audio.playbackRate = Math.max(0.7, Math.min(1.3, Number(rate) || 0.9));
    activeLocalAudio = audio;
    audio.onloadedmetadata = (...args) => {
      if (typeof prevLoadedMeta === "function") try { prevLoadedMeta(...args); } catch {}
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        armWatchdog(computeSafeWatchdogMs(watchdogMs, audio.duration));
      }
    };
    audio.onplaying = markStarted;
    audio.onended = () => {
      if (!useNativeLoop && radioPlaying === myPlayToken) {
        try { radioSilentHold.holdDuringTrackSwitch(audio); } catch {}
      }
      finish({ ok: true, reason: "ended" });
    };
    audio.onerror = () => finish({ ok: false, reason: "decode_error" });
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(() => {
        if (!audio.paused) markStarted();
      }).catch(err => {
        if (radioPlaying !== myPlayToken || err?.name === "AbortError") {
          finish({ ok: false, reason: "aborted" });
        } else if (err?.name === "NotAllowedError") {
          finish({ ok: false, reason: "autoplay_blocked" });
        } else {
          finish({ ok: false, reason: "decode_error" });
        }
      });
    }
  });
}

async function playRadioSegment(segText, rate, myPlayToken, onActualPlay = null) {
  if (radioPlaying !== myPlayToken || !segText) return { ok: false, reason: "aborted" };
  const watchdogMs = computeSegmentWatchdogMs(segText, rate);
  const cfg = loadAiConfig();
  const segCacheKey = makeTtsCacheKey(segText, activeTtsVoiceForKey(cfg));
  const hasSegCloudCache = geminiAudioCache.has(segCacheKey) || await hasPersistentTtsAudio(segCacheKey);
  const policy = evaluateRadioPlaybackPolicy({
    offlineOnly: radioOfflineOnly,
    isOriginalAudio: false,
    hasOfflineClip: false,
    hasCloudLocalCache: hasSegCloudCache,
    cloudTtsReady: radioVoiceMode === "gemini" && isCloudTtsReady(cfg)
  });

  if (radioVoiceMode === "gemini" && (policy.allowCloudRequest || hasSegCloudCache)) {
    try {
      radioActiveEngine = cfg.ttsEngine === "siliconflow" && isSiliconFlowTtsReady(cfg)
        ? `SiliconFlow CosyVoice2 (${cfg.siliconflowVoice || SILICONFLOW_TTS_DEFAULT_VOICE})`
        : `Gemini Voice (${cfg.ttsVoice || "Kore"})`;
      const entry = await fetchGeminiAudioEntry(segText, cfg);
      if (radioPlaying !== myPlayToken) return { ok: false, reason: "aborted" };
      const playRes = await playUrlOnRadioAudio(entry.url, rate, watchdogMs, myPlayToken, false, onActualPlay);
      if (playRes?.ok || playRes?.reason === "aborted") return playRes;
      if (playRes?.reason === "decode_error" && entry.fromCache) {
        await evictGeminiAudioCache(entry.cacheKey);
      }
    } catch (err) { console.warn("Radio Gemini TTS fallback:", err); }
  }
  if (radioPlaying !== myPlayToken) return { ok: false, reason: "aborted" };

  // 2. Offline Kokoro af_heart clip (also routed through the single unlocked <audio> element)
  try {
    if (typeof getSpeechClip === "function" && typeof indexedDB !== "undefined") {
      const blob = await getSpeechClip(segText, "af_heart");
      if (radioPlaying !== myPlayToken) return;
      if (blob && blob.size > 0) {
        radioActiveEngine = "Offline US Voice";
        const url = URL.createObjectURL(blob);
        const playRes = await playUrlOnRadioAudio(url, rate, watchdogMs, myPlayToken, true);
        if (playRes?.ok || playRes?.reason === "aborted") return;
      }
    }
  } catch {}
  if (radioPlaying !== myPlayToken) return;

  // 3. Watchdog-protected Web Speech fallback (prevents iOS Safari silent hang on track 3)
  if (typeof window !== "undefined" && window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
    radioActiveEngine = "System TTS fallback";
    await new Promise(resolve => {
      let settled = false;
      let wd = null;
      const done = () => {
        if (settled) return;
        settled = true;
        if (wd) { clearTimeout(wd); wd = null; }
        resolve();
      };
      wd = setTimeout(() => {
        try { window.speechSynthesis.cancel(); } catch {}
        done();
      }, watchdogMs);
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(segText);
        const voice = selectedSpeechVoice();
        if (voice) utter.voice = voice;
        utter.lang = voice?.lang || "en-US";
        utter.rate = rate;
        utter.onend = done;
        utter.onerror = done;
        window.speechSynthesis.speak(utter);
      } catch { done(); }
    });
  }
}

async function playRadioTrackAt(idx, { fromAutoAdvance = false } = {}) {
  stopAllRadioPlayback();
  if (!fromAutoAdvance) unlockRadioAudio();
  if (!radioTracks.length) refreshRadioTracks();
  if (!radioTracks.length) {
    notify("No playable items in this channel. Switch to 'YouTube Speeches' or 'Notebook Speaking & Dialogues'.");
    stopPocketRadio(true);
    return;
  }
  if (radioStopAfterRound && idx >= radioTracks.length) {
    notify("✓ Round finished and stopped automatically (no-repeat mode).");
    stopPocketRadio(true);
    return;
  }
  if (radioSleepDeadline && Date.now() >= radioSleepDeadline) {
    notify("🌙 Sleep timer ended. Pocket Radio stopped.");
    radioSleepDeadline = 0;
    radioSleepMinutes = 0;
    stopPocketRadio(true);
    return;
  }
  radioIndex = ((idx % radioTracks.length) + radioTracks.length) % radioTracks.length;
  const track = radioTracks[radioIndex];
  radioActiveSegments = [];
  radioActiveSubIdx = -1;
  radioSentenceLoopIdx = -1;
  const myPlayToken = Date.now() + Math.random();
  radioPlaying = myPlayToken;
  let trackCounted = false;
  const markTrackActualPlay = () => {
    if (!radioPlayStartAt) radioPlayStartAt = Date.now();
    if (!trackCounted) {
      trackCounted = true;
      radioSessionLog.clipsPlayed++;
      radioSessionLog.lastChannel = `${radioChannel}:${radioScope}`;
    }
  };

  registerMediaSession({
    title: `${track.badge} · ${track.title}`,
    artist: "YanDao Pocket Radio (Cloud voice priority)",
    album: data.dailyPack?.title || "English Cultivation",
    onPlay: () => playRadioTrackAt(radioIndex),
    onPause: () => stopPocketRadio(true),
    onPrev: () => playRadioTrackAt(radioIndex - 1),
    onNext: () => {
      const nextIdx = radioPlaybackMode === "shuffle"
        ? pickNextRadioIndex({ currentIndex: radioIndex, total: radioTracks.length, mode: "shuffle" })
        : radioIndex + 1;
      playRadioTrackAt(nextIdx);
    }
  });

  render();
  prefetchNextRadioTrack(radioIndex + 1);

  const segs = Array.isArray(track.segments) && track.segments.length ? track.segments : [track.text];
  for (let i = 0; i < segs.length; i++) {
    if (radioPlaying !== myPlayToken) return;
    await playRadioSegment(segs[i], radioRate, myPlayToken, markTrackActualPlay);
    if (radioPlaying !== myPlayToken) return;
    if (i < segs.length - 1) {
      await new Promise(r => { radioTimer = setTimeout(r, 450); });
    }
  }
  if (radioPlaying !== myPlayToken) return;
  if (radioStopAfterRound && radioPlaybackMode === "auto_next" && radioIndex + 1 >= radioTracks.length) {
    notify("✓ Listening round finished.");
    stopPocketRadio(true);
    return;
  }
  if (isConsolidationEligibleTrack(track)) { radioConsolidationCount += 1; }
  const nextTrackIdx = pickNextRadioIndex({ currentIndex: radioIndex, total: radioTracks.length, mode: radioPlaybackMode });
  if (nextTrackIdx < 0) return;
  if (shouldTriggerSilenceConsolidation(radioConsolidationCount)) {
    clearRetrievalPauseCountdown();
    clearRadioSilenceConsolidation();
    const totalMs = CONSOLIDATION_SILENCE_DEFAULT_MS;
    const endsAt = Date.now() + totalMs;
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.radio-player-card, .music-hero-card').forEach(el => el.classList.add('is-silence-consolidation'));
    }
    notify(`Quiet consolidation (${formatConsolidationRemaining(totalMs)}) · Tap Next to skip`);
    const tickTimer = setInterval(() => {
      if (radioPlaying !== myPlayToken) { clearRadioSilenceConsolidation(); return; }
      const rem = Math.max(0, endsAt - Date.now());
      if (radioSilenceConsolidation) radioSilenceConsolidation.remainingMs = rem;
    }, 1000);
    const doneTimer = setTimeout(() => {
      clearRadioSilenceConsolidation();
      if (radioPlaying === myPlayToken) {
        playGentle528HzChime();
        playRadioTrackAt(nextTrackIdx, { fromAutoAdvance: true });
      }
    }, totalMs);
    radioSilenceConsolidation = { active: true, totalMs, remainingMs: totalMs, tickTimer, doneTimer };
    return;
  }
  const pauseMs = resolveRetrievalPauseMs(track, { shadowEnabled: Boolean(radioShadowPause), fallbackMs: radioShadowPause ? computeShadowPauseMs(track.text, { enabled: true }) : 0 });
  if (pauseMs > 0) {
    startRetrievalPauseCountdown(pauseMs);
    radioTimer = setTimeout(() => {
      clearRetrievalPauseCountdown();
      if (radioPlaying === myPlayToken) playRadioTrackAt(nextTrackIdx, { fromAutoAdvance: true });
    }, pauseMs);
  } else if (radioPlaying === myPlayToken) {
    clearRetrievalPauseCountdown();
    playRadioTrackAt(nextTrackIdx, { fromAutoAdvance: true });
  }
}

function renderPocketRadioDrawer() {
  if (!radioOpen) return el("span", "");
  refreshRadioTracks();
  const isPodcast = radioPlayMode === "podcast";
  const episode = radioEpisodes[radioEpisodeIndex] || null;
  const track = radioTracks[radioIndex] || null;
  const speedPreset = RADIO_SPEED_PRESETS.find(p => Math.abs(p.rate - radioRate) < 0.01) || RADIO_SPEED_PRESETS[1];
  const overlay = div("lexicon-drawer-backdrop");
  const isPlaylistOpen = radioSubView === "player" && radioMusicViewMode === "playlist";
  const panel = section(`lexicon-drawer-panel pocket-radio-panel is-music-app${isPlaylistOpen ? " is-playlist-open" : ""}${data?.settings?.radioLeftHand ? " is-left-hand" : ""}`);
  panel.setAttribute("aria-label", "🎧 POCKET RADIO");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  const grabber = div("yd-apple-grabber");
  panel.append(grabber);
  const allChannelsPre = [
    { id: "my_audio", label: "My Audio" },
    { id: "youtube_speeches", label: "Speeches" },
    { id: "speaking_qa", label: "Speaking Q&A" },
    { id: "all_stories", label: `Stories (${(data.readings || []).length})` },
    ...RADIO_CHANNELS.filter(c => c.id !== "youtube_speeches" && c.id !== "speaking_qa"),
    PRON_RESCUE_CHANNEL,
    ...(Array.isArray(data.customRadioPacks) && data.customRadioPacks.length ? [{ id: "custom_offline", label: "Offline Radio" }] : [])
  ];
  const curChMeta = allChannelsPre.find(c => c.id === radioChannel) || { label: "Pocket Radio" };
  const curChClean = String(curChMeta.label || "Pocket Radio").replace(/^[🎧📚🎵🎙️📦🗣️💬⚡🔥✨🎯📝]+\s*/u, "").trim();
  const head = div("journey-flow-top yd-music-topbar yd-apple-topbar");
  const closeCircle = btn("⌄", () => stopPocketRadio(false), "yd-apple-top-icon");
  closeCircle.setAttribute("aria-label", "Close Pocket Radio");
  const chSwitcherPill = btn(`${curChClean} ⌄`, () => {
    radioSubView = "player";
    radioMusicViewMode = radioMusicViewMode === "playlist" ? "cover" : "playlist";
    if (radioMusicViewMode === "playlist") radioPlayerTab = "playlist";
    render();
  }, `yd-apple-channel-trigger${isPlaylistOpen ? " is-open" : ""}`);
  chSwitcherPill.setAttribute("aria-label", "Switch playlists and channels");
  const importCircle = btn("+", () => triggerOfflineRadioZipPicker(), "yd-apple-top-icon");
  importCircle.setAttribute("aria-label", "Import local audio");
  head.append(closeCircle, chSwitcherPill, importCircle);
  panel.append(head);

  // Collect secondary tools into the collapsible bottom sheet so main player fits 100% on ONE iPhone screen
  const radioToolsNodes = [];
  const commuteBar = div("radio-quick-bar");
  commuteBar.append(
    btn("▶ Player", () => { radioSubView = "player"; render(); }, radioSubView === "player" ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(`📦 Downloaded${(data.myAudioTracks?.length || 0) ? `(${data.myAudioTracks.length})` : ""}`, () => { radioSubView = "downloaded"; render(); }, radioSubView === "downloaded" ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(`📋 Queue${(data.radioQueue?.length || 0) ? `(${data.radioQueue.length})` : ""}`, () => { radioSubView = "queue"; render(); }, radioSubView === "queue" ? "btn primary small-btn" : "btn secondary small-btn"),
    btn("➕ Import Audio", () => triggerOfflineRadioZipPicker(), "btn secondary small-btn")
  );
  radioToolsNodes.push(commuteBar);
  try {
    const _slowBtn = createRadioSlowDrillToggle(radioRate, {
      onToggle: next => {
        radioRate = next;
        try { if (radioAudioEl) radioAudioEl.playbackRate = next; if (geminiAudioEl) geminiAudioEl.playbackRate = next; } catch {}
        notify(next < 0.95 ? "🐢 Switched to 0.85x slow listening" : "⚡ Restored 1.0x normal speed");
        render();
      }
    });
    if (_slowBtn) radioToolsNodes.push(_slowBtn);
  } catch {}
  try {
    const lastStudyMs = Math.max(Number(data?.dailyJourney?.vocabularyLastTick || 0), Number(data?.dailyJourney?.readingLastTick || 0), Number(data?.dailyJourney?.transferLastTick || 0));
    const qcBanner = createQuietConsolidationBanner(lastStudyMs, { dismissed: quietConsolidationDismissed, onDismiss: () => { quietConsolidationDismissed = true; } });
    if (qcBanner) radioToolsNodes.push(qcBanner);
  } catch {}

  // Sub-view: Downloaded & My Audio Management
  if (radioSubView === "downloaded") {
    const dlBox = section("radio-now-playing");
    dlBox.append(
      h("h3", "📦 Local Offline Audio & 'My Audio'"),
      p("Import standard MP3s (no manifest/ZIP/API key needed) or offline pack ZIPs. Personal audio stays on this device only.", "tiny")
    );
    const myList = Array.isArray(data.myAudioTracks) ? data.myAudioTracks : [];
    const totalMyBytes = myList.reduce((s, t) => s + (Number(t.bytes) || 0), 0);
    const totalMySec = myList.reduce((s, t) => s + (Number(t.durationSec) || 0), 0);
    dlBox.append(p(
      myList.length
        ? `My Audio: ${myList.length} track(s) (${formatDurationZh(totalMySec)}, ${formatBytesHuman(totalMyBytes)}) · Stored locally; keep originals in Files for recovery.`
        : "No personal MP3s imported yet. Tap '➕ Import Audio' above to select one or more MP3s.",
      "subtle"
    ));
    myList.forEach((t, idx) => {
      const row = div("radio-script-item");
      const dlActions = div("radio-dl-actions");
      dlActions.append(
          btn("▶ Play", () => {
            const isQa = Boolean(t.channel === "speaking_qa" || t.hasSubtitles || Number(t.segmentCount) > 0);
            radioChannel = isQa ? "speaking_qa" : "my_audio";
            radioPlayMode = "podcast";
            radioSubView = "player";
            refreshRadioTracks();
            const targetIdx = Math.max(0, radioEpisodes.findIndex(ep => ep.id === t.id || ep.audioSha256 === t.audioSha256));
            playRadioPodcastAt(targetIdx);
          }, "btn primary small-btn"),
          btn("Play Next", () => {
            data.radioQueue = mergeRadioQueue(data.radioQueue || [], { channel: "my_audio", episodeId: t.id, title: t.title, startSec: 0 }, { playNext: true });
            save();
            notify(`Queued next: ${t.title}`);
            render();
          }, "btn secondary small-btn"),
          btn(t.hasSubtitles ? "📝 Replace Subtitles" : "📝 Add Subtitles", () => triggerSubtitlePickerForTrack(t), "btn secondary small-btn"),
          btn("Rename", () => {
            const next = typeof prompt === "function" ? prompt("Enter a new audio title:", t.title) : null;
            if (next && next.trim()) {
              data.myAudioTracks = renameMyAudioTrack(data.myAudioTracks, t.id, next.trim());
              save();
              render();
            }
          }, "btn ghost small-btn"),
          btn("↑", () => {
            data.myAudioTracks = reorderMyAudioTrack(data.myAudioTracks, t.id, "up");
            save();
            render();
          }, "btn ghost small-btn", idx === 0),
          btn("↓", () => {
            data.myAudioTracks = reorderMyAudioTrack(data.myAudioTracks, t.id, "down");
            save();
            render();
          }, "btn ghost small-btn", idx === myList.length - 1),
          btn("Delete", async () => {
            if (!confirm(`Remove '${t.title}' from this device? (Original MP3 in Files won't be deleted)`)) return;
            await deleteRawAudioBlob(t.audioSha256);
            data.myAudioTracks = data.myAudioTracks.filter(x => x.id !== t.id);
            radioQaBankSignature = "";
            radioAllQuestionsBank = [];
            save();
            render();
          }, "btn ghost small-btn")
      );
      row.append(
        el("strong", `${idx + 1}. ${String(t.title || "").replace(/_/g, " ")}`, "tiny"),
        p(`${t.hasSubtitles ? "Synced Subtitles" : "Original Audio"} · ${formatDurationZh(t.durationSec || 0)} · ${formatBytesHuman(t.bytes || 0)}`, "tiny subtle"),
        dlActions
      );
      dlBox.append(row);
    });
    dlBox.append(lines(
      btn("📦 Import Audio ZIP / MP3", () => triggerOfflineRadioZipPicker(), "btn primary small-btn"),
      btn("Back to Player", () => { radioSubView = "player"; render(); }, "btn ghost small-btn")
    ));
    panel.append(dlBox);
    overlay.append(panel);
    overlay.addEventListener("click", e => { if (e.target === overlay) stopPocketRadio(false); });
    return overlay;
  }

  // Sub-view: Commute Queue & Saved Moments
  if (radioSubView === "queue") {
    const qBox = section("radio-now-playing");
    const qList = Array.isArray(data.radioQueue) ? data.radioQueue : [];
    const moments = Array.isArray(data.radioMoments) ? data.radioMoments : [];
    qBox.append(h("h3", `📋 Up Next (${qList.length})`));
    if (!qList.length) {
      qBox.append(p("Queue is empty. Pick tracks from any channel below to mix a custom playlist, or queue your bookmarks.", "tiny subtle"));
    } else {
      qBox.append(lines(
        btn("▶ Play Queue", () => {
          const first = data.radioQueue.shift();
          if (!first) return;
          save();
          playEpisodeByIdentity(first.channel || radioChannel, first.episodeId, first.contentHash || "", first.startSec || 0);
        }, "btn primary small-btn"),
        btn("Clear Queue", () => {
          data.radioQueue = [];
          save();
          render();
        }, "btn ghost small-btn")
      ));
      qList.forEach((item, idx) => {
        const row = div("radio-script-item");
        row.append(
          el("strong", `${idx + 1}. ${item.title}${item.startSec ? ` (${fmtAudioClock(item.startSec)})` : ""}`, "tiny"),
          lines(
            btn("▶ Play Now", () => {
              data.radioQueue.splice(idx, 1);
              save();
              playEpisodeByIdentity(item.channel || radioChannel, item.episodeId, item.contentHash || "", item.startSec || 0);
            }, "btn primary small-btn"),
            btn("Remove", () => {
              data.radioQueue.splice(idx, 1);
              save();
              render();
            }, "btn ghost small-btn")
          )
        );
        qBox.append(row);
      });
    }
    qBox.append(h("h3", `⭐ Bookmarked Moments (${moments.length})`));
    if (moments.length) {
      qBox.append(btn("🚆 Queue All Bookmarks", () => {
        for (const m of moments.slice(0, 20)) {
          data.radioQueue = mergeRadioQueue(data.radioQueue || [], {
            channel: m.channel,
            episodeId: m.episodeId,
            contentHash: m.contentHash,
            title: `⭐ ${m.title}`,
            startSec: m.resumeAtSec
          });
        }
        save();
        notify(`Added ${Math.min(20, moments.length)} bookmarks to today's commute queue.`);
        render();
      }, "btn secondary small-btn"));
      moments.slice(0, 20).forEach(m => {
        const row = div("radio-script-item");
        row.append(
          el("strong", `${m.title} · ${fmtAudioClock(m.timeSec)}`, "tiny"),
          m.sentenceText ? p(m.sentenceText, "tiny") : el("span", ""),
          lines(
            btn(`▶ Play context from ${fmtAudioClock(m.resumeAtSec)}`, () => {
              playEpisodeByIdentity(m.channel || radioChannel, m.episodeId, m.contentHash || "", m.resumeAtSec);
            }, "btn primary small-btn"),
            btn("🎯 Drill This Line (2m)", () => practiceMomentForTwoMinutes(m), "btn secondary small-btn"),
            btn("Delete", () => {
              data.radioMoments = data.radioMoments.filter(x => x.id !== m.id);
              save();
              render();
            }, "btn ghost small-btn")
          )
        );
        qBox.append(row);
      });
    } else {
      qBox.append(p("Tap '⭐ Bookmark' while listening to save the timestamp and line; replays start 3s earlier for context.", "tiny subtle"));
    }
    // Cross-channel episode picker so user can freely mix & pick from every channel
    const pickerSec = div("radio-queue-picker");
    pickerSec.append(
      h("h3", "🎛️ Mix Tracks Across Channels"),
      p("Tap '+ Queue' on any track below to build your listening queue:", "tiny subtle")
    );
    const pickerChannels = [
      ...RADIO_CHANNELS,
      { id: "my_audio", label: "🎵 My Audio" },
      ...(Array.isArray(data.customRadioPacks) && data.customRadioPacks.length ? [{ id: "custom_offline", label: "📦 Offline Radio" }] : [])
    ];
    if (!window.__ydQueuePickerCh) window.__ydQueuePickerCh = radioChannel || "speaking_qa";
    const pTabs = div("radio-quick-bar");
    pickerChannels.forEach(pch => {
      pTabs.append(btn(pch.label, () => {
        window.__ydQueuePickerCh = pch.id;
        render();
      }, window.__ydQueuePickerCh === pch.id ? "btn primary small-btn" : "btn secondary small-btn"));
    });
    pickerSec.append(pTabs);
    const activePickCh = window.__ydQueuePickerCh;
    const pickTracks = buildRadioPlaylist({
      channel: activePickCh,
      scope: radioScope,
      items: data.items,
      readings: data.readings,
      readingMarks: data.readingMarks,
      dailyPack: data.dailyPack,
      packHistory: data.packHistory,
      myAudioTracks: data.myAudioTracks,
      customRadioPacks: data.customRadioPacks
    });
    const pickEps = activePickCh === "speaking_qa"
      ? [
          ...pickTracks.map((t, i) => ({ id: t.id || `qa-${i}`, title: t.title || `Speaking Q&A ${i + 1}`, audioSha256: t.audioSha256 || "", trackCount: t.segmentCount || 1 })),
          ...buildPackSpeakingQaEpisodes(
            [...(data.dailyPack?.transferTasks || []), ...(Array.isArray(data.packHistory) ? data.packHistory.flatMap(p => p?.transferTasks || []) : [])],
            { packTitle: data.dailyPack?.title || "Pack Speaking" }
          )
        ]
      : (activePickCh === "my_audio" || activePickCh === "custom_offline"
          ? pickTracks.map((t, i) => ({ id: t.id || `track-${i}`, title: t.title || `Audio ${i + 1}`, audioSha256: t.audioSha256 || "", trackCount: 1 }))
          : buildRadioPodcastEpisodes(pickTracks, { channel: activePickCh }));
    if (!pickEps.length) {
      pickerSec.append(p("No tracks in this channel yet. Switch to another channel to browse.", "tiny subtle"));
    } else {
      pickEps.slice(0, 24).forEach((ep, epIdx) => {
        const alreadyIn = qList.some(q => q.episodeId === ep.id && q.channel === activePickCh);
        const cleanTitle = cleanRadioEpisodeLabel(ep.title, epIdx);
        const row = div("radio-script-item");
        row.append(
          el("strong", `${epIdx + 1}. ${cleanTitle}`, "tiny"),
          lines(
            btn(alreadyIn ? "✓ Queued" : "+ Queue", () => {
              data.radioQueue = mergeRadioQueue(data.radioQueue || [], {
                channel: activePickCh,
                episodeId: ep.id,
                contentHash: ep.audioSha256 || "",
                title: cleanTitle,
                startSec: 0
              });
              save();
              notify(`Added to queue: ${cleanTitle}`);
              render();
            }, alreadyIn ? "btn ghost small-btn" : "btn secondary small-btn")
          )
        );
        pickerSec.append(row);
      });
    }
    qBox.append(pickerSec);
    panel.append(qBox);
    overlay.append(panel);
    overlay.addEventListener("click", e => { if (e.target === overlay) stopPocketRadio(false); });
    return overlay;
  }

  // Apple Music Library category pills (kept cleanly inside the Queue/Library view instead of cluttering the top nav)
  const chRow = div("radio-channel-grid yd-apple-library-cats");
  const allChannels = allChannelsPre;
  allChannels.forEach(ch => {
    const cleanLabel = String(ch.label || "").replace(/^[🎧📚🎵🎙️📦🗣️💬⚡🔥✨🎯📝]+\s*/u, "").trim();
    const b = btn(cleanLabel || ch.label, () => {
      const wasPlaying = Boolean(radioPlaying);
      const stayInLibrary = radioMusicViewMode === "playlist";
      stopAllRadioPlayback();
      radioPaused = false;
      radioChannel = ch.id;
      radioIndex = 0;
      radioEpisodeIndex = 0;
      radioAudioStatus = "";
      radioActiveSegments = [];
      radioActiveSubIdx = -1;
      radioSentenceLoopIdx = -1;
      radioPausedQIndices.clear();
      radioRevealedAnswerIndices.clear();
      radioActiveSourceLabel = "";
      radioCoverageTracker = null;
      radioPlaylistFilter = "";
      radioPlayerTab = stayInLibrary ? "playlist" : "lyrics";
      radioMusicViewMode = stayInLibrary ? "playlist" : "cover";
      refreshRadioTracks();
      if (wasPlaying && !stayInLibrary) {
        if (radioPlayMode === "podcast") playRadioPodcastAt(0);
        else playRadioTrackAt(0);
      } else {
        render();
      }
    }, radioChannel === ch.id ? "btn primary small-btn" : "btn secondary small-btn");
    chRow.append(b);
  });
  if (radioChannel === "youtube_speeches" || radioChannel === "my_audio") {
    const mp3Banner = createMp3UploadBanner({
      onUploadMp3: () => triggerOfflineRadioZipPicker(),
      trackCount: (data.myAudioTracks || []).length,
      channelLabel: radioChannel === "youtube_speeches" ? "Speeches · MP3 supported" : "My Local Audio"
    });
    if (mp3Banner) radioToolsNodes.push(mp3Banner);
  }

  const nowCard = section("radio-now-playing");
  const p0PauseHost = div("p0-radio-pause-host"); p0PauseHost.id = "p0-radio-pause-host"; p0PauseHost.hidden = true; nowCard.append(p0PauseHost);
  const _curRadioTerm = (radioTracks[radioIndex]?.title || radioTracks[radioIndex]?.text || radioEpisodes[radioEpisodeIndex]?.title || "");
  const _p1RadioBar = createRadioSleepAndYouglishBar({ currentTerm: _curRadioTerm, onSleepExpire: () => { stopPocketRadio(true); notify("🌙 Sleep timer ended. Radio paused."); }, onUpdate: msg => { notify(msg); render(); } });
  if (_p1RadioBar) radioToolsNodes.push(_p1RadioBar);
  if (isPodcast && episode) {
    const badgeRow = div("radio-card-meta");
    badgeRow.append(
      el("span", `${episode.badge} · ${radioEpisodeIndex + 1} / ${radioEpisodes.length}`, "chip tiny"),
      el("span", radioActiveSourceLabel || (episode.isOriginalAudio ? RADIO_SOURCE_LABELS.original_audio : `~${episode.estimatedMinutes} min`), "tiny")
    );
    const previewText = (episode.tracksIncluded || []).slice(0, 2).map(t => t.title).join(" · ");
    const cachePill = el("span", "⏳ Checking local offline status…", "tts-status-pill");
    const cfgNow = loadAiConfig();
    if (episode.isOriginalAudio) {
      hasRawAudioBlob(episode.audioSha256).then(ok => {
        if (!cachePill.isConnected) return;
        cachePill.textContent = ok
          ? `🎵 Original audio · Local (${formatBytesHuman(episode.bytes || 0)} · 0 AI cost)`
          : "⚠️ Local audio missing · Tap '➕ Import Audio' to restore from Files";
      }).catch(() => {});
    } else {
      const epCacheKey = makeTtsCacheKey(episode.text, activeTtsVoiceForKey(cfgNow));
      Promise.all([
        (async () => (await getSpeechClipRecord(episode.text, "af_heart")) || (episode.cleanText ? await getSpeechClipRecord(episode.cleanText, "af_heart") : null))(),
        geminiAudioCache.has(epCacheKey) ? Promise.resolve(true) : hasPersistentTtsAudio(epCacheKey),
        Promise.all(radioEpisodes.map(ep => hasLocalSpeechClip(ep.text, "af_heart")))
      ]).then(([offlineRec, cloudHit, allOfflineHits]) => {
        if (!cachePill.isConnected) return;
        const readyCount = allOfflineHits.filter(Boolean).length;
        const readiness = `${readyCount}/${radioEpisodes.length} episodes ready offline`;
        if (offlineRec) {
          cachePill.textContent = `📦 Offline voice · Local (${formatDurationZh(offlineRec.durationSeconds || 0)} · ${formatBytesHuman(offlineRec.bytesLen || 0)} · ${readiness})`;
        } else if (cloudHit) {
          cachePill.textContent = `💾 Cloud TTS · Cached locally (0 cost · ${readiness})`;
        } else {
          cachePill.textContent = radioOfflineOnly
            ? `✈️ Offline Only: episode missing (${readiness}); import offline ZIP`
            : `☁️ Uses 1 quota on first play, or import offline ZIP (${readiness})`;
        }
      }).catch(() => {});
    }
    const covSnap = radioCoverageTracker ? radioCoverageTracker.snapshot(radioAudioEl?.duration || 0) : null;
    const prettyTitle = String(episode.title || "").replace(/_/g, " ").trim();
    const prettyPreview = String(previewText || "").replace(/_/g, " ").trim();
    const hasSyncedPreview = Array.isArray(radioActiveSegments) && radioActiveSegments.length > 0;
    const activeChObj = allChannels.find(c => c.id === radioChannel);
    const musicHero = createMusicAppNowPlayingHero({
      title: prettyTitle || episode.title,
      subtitle: radioActiveSourceLabel || (episode.isOriginalAudio ? "Local MP3 · Zero data" : `~${episode.estimatedMinutes || 1} min`),
      channelLabel: activeChObj ? activeChObj.label : (episode.badge || "🎧 Pocket Radio"),
      indexLabel: `${radioEpisodeIndex + 1} / ${radioEpisodes.length}`,
      isPlaying: Boolean(radioPlaying && !radioPaused),
      isSilentHold: Boolean(radioPaused && radioSilentHold.isHolding()),
      viewMode: radioMusicViewMode,
      hasLyrics: hasSyncedPreview,
      onToggleView: (nextView) => {
        radioMusicViewMode = nextView;
        if (nextView === "lyrics") radioPlayerTab = "lyrics";
        if (nextView === "playlist") radioPlayerTab = "playlist";
        render();
      }
    });
    if (musicHero) nowCard.append(musicHero);
    cachePill.className = "tts-status-pill yd-music-cache-pill";
    radioToolsNodes.push(
      cachePill,
      p(`In this episode: ${prettyPreview}${episode.trackCount > 2 ? ` + ${episode.trackCount} segments` : ""}`, "tiny subtle")
    );
    if (covSnap && covSnap.actualListeningSec > 0) {
      radioToolsNodes.push(p(`Active listening ${formatDurationZh(covSnap.actualListeningSec)} · Coverage ${covSnap.coveragePct}% (${formatDurationZh(covSnap.coveredSec)})`, "tiny"));
    }
    if (radioMusicViewMode !== "playlist") nowCard.append(buildAudioScrubberBar("radio", radioAudioEl, radioAudioStatus));
    if (radioScrubberUndo) {
      const undoBar = div("radio-scrubber-undo-bar");
      const fromLabel = fmtAudioClock(radioScrubberUndo.fromSec);
      undoBar.append(
        el("span", `Jumped to ${fmtAudioClock(radioScrubberUndo.toSec)}`),
        btn(`↩ Back to ${fromLabel}`, () => {
          const t = radioScrubberUndo.fromSec;
          radioScrubberUndo = null;
          if (radioAudioEl) {
            try { radioAudioEl.currentTime = t; } catch {}
            radioPrevTimeForPause = t;
            syncAudioScrubbers();
            syncRadioSubtitlesDom(t, { forceCenter: true });
          }
          render();
        }, "btn secondary small-btn")
      );
      nowCard.append(undoBar);
    }
    if (radioPaused && radioInterruptedAtSec !== null) {
      const resumePlan = computeInterruptionResumeAction(radioActiveSegments, radioInterruptedAtSec);
      const intBar = div("radio-interrupt-banner");
      intBar.append(
        el("span", `🎧 Paused at ${fmtAudioClock(radioInterruptedAtSec)}`),
        lines(
          btn(`↺ ${resumePlan.primaryLabel}`, () => {
            radioInterruptedAtSec = null;
            if (radioAudioEl) {
              try { radioAudioEl.currentTime = resumePlan.primarySec; } catch {}
              radioPrevTimeForPause = resumePlan.primarySec;
              syncAudioScrubbers();
              syncRadioSubtitlesDom(resumePlan.primarySec, { forceCenter: true });
            }
            resumePocketRadio();
          }, "btn primary small-btn"),
          btn(`▶ ${resumePlan.secondaryLabel}`, () => {
            radioInterruptedAtSec = null;
            resumePocketRadio();
          }, "btn secondary small-btn")
        )
      );
      nowCard.append(intBar);
    }
    if (radioLastUnclearToast && Date.now() < radioLastUnclearToast.expiresAt) {
      const uToast = div("radio-unclear-banner");
      uToast.append(
        el("span", `👂 Marked ${radioLastUnclearToast.timeLabel} (playback continues)`),
        btn("Undo", () => undoLastUnclearMark(), "btn ghost small-btn")
      );
      nowCard.append(uToast);
    }
    const curEpUnclear = buildUnclearReplayQueue(data.radioUnclearMarks || [], { episodeId: episode.id });
    const todayUnclear = buildUnclearReplayQueue(data.radioUnclearMarks || [], { dateKey: getShanghaiTodayKey() });
    if (curEpUnclear.length > 0 || todayUnclear.length > 0 || radioUnclearReplayCursor >= 0) {
      const uBar = div("radio-unclear-banner");
      if (radioUnclearReplayCursor >= 0 && radioUnclearReplayQueue[radioUnclearReplayCursor]) {
        const curM = radioUnclearReplayQueue[radioUnclearReplayCursor];
        uBar.append(
          el("span", `🔁 Replaying missed ${radioUnclearReplayCursor + 1}/${radioUnclearReplayQueue.length} · ${fmtAudioClock(curM.timeSec)}`),
          lines(
            btn("✓ Got It", () => {
              const target = (data.radioUnclearMarks || []).find(m => m.id === curM.id);
              if (target) target.resolved = true;
              save();
              playUnclearReplayAt(radioUnclearReplayCursor + 1);
            }, "btn primary small-btn"),
            btn("Exit Loop", () => {
              radioUnclearReplayQueue = [];
              radioUnclearReplayCursor = -1;
              render();
            }, "btn ghost small-btn")
          )
        );
      } else {
        const btns = [];
        if (curEpUnclear.length > 0) {
          btns.push(btn(`🔁 Replay ${curEpUnclear.length} missed in this episode`, () => startUnclearReplay({ episodeOnly: true }), "btn primary small-btn"));
        }
        if (todayUnclear.length > curEpUnclear.length) {
          btns.push(btn(`🎧 Replay all ${todayUnclear.length} missed today`, () => startUnclearReplay({ episodeOnly: false }), "btn secondary small-btn"));
        }
        uBar.append(el("span", `👂 ${curEpUnclear.length} missed spot(s) in this episode`), lines(...btns));
      }
      nowCard.append(uBar);
    }
    if (radioChannel === "speaking_qa" && radioEpisodes.length > 0) {
      hydrateSpeakingQaQuestionBank();
    }
    if ((!Array.isArray(radioActiveSegments) || radioActiveSegments.length === 0) && episode) {
      const autoPreview = resolveEpisodeSyncedSegments(episode, null, episode.durationSec || 0);
      if (autoPreview.length > 0) radioActiveSegments = autoPreview;
    }
    const hasSyncedSegments = Array.isArray(radioActiveSegments) && radioActiveSegments.length > 0;
    const currentEpQuestions = hasSyncedSegments
      ? radioActiveSegments
          .map((seg, segIdx) => ({ seg, segIdx }))
          .filter(x => x.seg.role === "Q")
          .map((x, qInEp) => ({
            epIdx: radioEpisodeIndex,
            epId: episode.id,
            epTitle: cleanRadioEpisodeLabel(episode.title, radioEpisodeIndex),
            qInEp: qInEp + 1,
            segIdx: x.segIdx,
            startSec: Number(x.seg.startSec) || 0,
            text: String(x.seg.text || "")
          }))
      : [];
    const allQuestions = radioChannel === "speaking_qa" && radioAllQuestionsBank.length > 0
      ? radioAllQuestionsBank
      : currentEpQuestions;
    const hasPlaylist = radioEpisodes.length > 0;
    let effectiveTab = radioPlayerTab;
    if (effectiveTab === "questions" && allQuestions.length === 0) effectiveTab = hasSyncedSegments ? "lyrics" : "playlist";
    if (effectiveTab === "lyrics" && !hasSyncedSegments && (allQuestions.length > 0 || hasPlaylist)) {
      effectiveTab = allQuestions.length > 0 ? "questions" : "playlist";
    }

    if (hasPlaylist || allQuestions.length > 0 || hasSyncedSegments) {
      const viewTabs = div("radio-view-tabs");
      viewTabs.setAttribute("role", "tablist");
      viewTabs.setAttribute("aria-label", "Switch Pocket Radio view");
      if (hasSyncedSegments) {
        const tLyrics = el("button", "📜 Synced Subtitles", `radio-view-tab${effectiveTab === "lyrics" ? " is-active" : ""}`);
        tLyrics.type = "button";
        tLyrics.addEventListener("click", () => { radioPlayerTab = "lyrics"; render(); });
        viewTabs.append(tLyrics);
      }
      if (allQuestions.length > 0) {
        const tQ = el("button", `💬 Questions (${allQuestions.length})`, `radio-view-tab${effectiveTab === "questions" ? " is-active" : ""}`);
        tQ.type = "button";
        tQ.addEventListener("click", () => { radioPlayerTab = "questions"; render(); });
        viewTabs.append(tQ);
      }
      if (hasPlaylist) {
        const tList = el("button", `🎵 Episodes (${radioEpisodes.length})`, `radio-view-tab${effectiveTab === "playlist" ? " is-active" : ""}`);
        tList.type = "button";
        tList.addEventListener("click", () => { radioPlayerTab = "playlist"; render(); });
        viewTabs.append(tList);
      }
      if (radioMusicViewMode !== "cover" && viewTabs.childElementCount > 1) nowCard.append(viewTabs);
    }

    // View A: Music-Player Style Vertical Playlist (in-place search: never dismisses iOS keyboard!)
    if (effectiveTab === "playlist" && hasPlaylist && radioMusicViewMode === "playlist") {
      const plBox = div("radio-playlist-box");
      const searchInp = el("input", "", "radio-playlist-search");
      searchInp.type = "search";
      searchInp.placeholder = "🔍 Search topics or episodes…";
      searchInp.enterKeyHint = "search";
      searchInp.value = radioPlaylistFilter;
      const plList = div("radio-playlist-list");
      plList.setAttribute("role", "list");
      plList.setAttribute("aria-label", "Episode playlist");

      const populatePlaylistRows = () => {
        plList.textContent = "";
        const kw = radioPlaylistFilter.trim().toLowerCase();
        const matchedEps = radioEpisodes
          .map((ep, epIdx) => ({ ep, epIdx }))
          .filter(({ ep }) => !kw || String(ep.title || "").replace(/_/g, " ").toLowerCase().includes(kw) || String(ep.badge || "").toLowerCase().includes(kw));

        if (matchedEps.length === 0) {
          plList.append(p("No matching topics found. Try another keyword.", "tiny subtle"));
          return;
        }
        matchedEps.forEach(({ ep, epIdx }) => {
          const isCur = epIdx === radioEpisodeIndex;
          const cleanName = cleanRadioEpisodeLabel(ep.title, epIdx);
          const metaParts = [];
          if (ep.trackCount) metaParts.push(`${ep.trackCount} segments`);
          if (ep.durationSec) metaParts.push(formatDurationZh(ep.durationSec));
          else if (ep.estimatedMinutes) metaParts.push(`~${ep.estimatedMinutes} min`);
          if (ep.isOriginalAudio) metaParts.push("Local Audio");

          const rowBtn = el("button", "", `radio-playlist-row${isCur ? " is-active" : ""}`);
          rowBtn.type = "button";
          const idxBadge = el("span", isCur && radioPlaying && !radioPaused ? "♫" : String(epIdx + 1).padStart(2, "0"), "radio-playlist-index");
          const info = div("radio-playlist-info");
          info.append(
            el("span", cleanName, "radio-playlist-title"),
            el("span", metaParts.join(" · ") || ep.badge || "", "radio-playlist-meta")
          );
          const right = el("span", isCur ? (radioPlaying && !radioPaused ? "Playing" : "Current") : "▶", "radio-playlist-right");
          rowBtn.append(idxBadge, info, right);
          rowBtn.addEventListener("click", () => {
            radioPlayerTab = "lyrics";
            radioMusicViewMode = hasSyncedSegments ? "lyrics" : "cover";
            playRadioPodcastAt(epIdx);
          });
          plList.append(rowBtn);
        });
      };

      searchInp.addEventListener("input", () => {
        radioPlaylistFilter = searchInp.value;
        populatePlaylistRows();
      });
      populatePlaylistRows();
      plBox.append(chRow, searchInp, plList);
      nowCard.append(plBox);
    }

    // View B: Cross-Episode Question Bank + Random Mock Examiner (in-place search!)
    if (effectiveTab === "questions" && allQuestions.length > 0 && radioMusicViewMode !== "cover") {
      const qBox = div("radio-question-box");
      const qBar = div("radio-q-toolbar");
      const qSearchInp = el("input", "", "radio-playlist-search");
      qSearchInp.type = "search";
      qSearchInp.placeholder = "🔍 Search questions (e.g. job / city / phone)…";
      qSearchInp.enterKeyHint = "search";
      qSearchInp.value = radioQuestionFilter;

      const jumpToQuestionItem = (qItem, { enablePause = false } = {}) => {
        if (enablePause && !radioPauseAfterQ) {
          radioPauseAfterQ = true;
        }
        radioPlayerTab = "lyrics";
        radioSubUserScrolledAt = 0;
        if (qItem.epIdx !== radioEpisodeIndex || !radioAudioEl || !radioPlaying) {
          playRadioPodcastAt(qItem.epIdx, { startAtSec: qItem.startSec });
        } else {
          radioPrevTimeForPause = Number(qItem.startSec || 0);
          radioPausedQIndices.delete(qItem.segIdx);
          if (radioSentenceLoopIdx >= 0) radioSentenceLoopIdx = qItem.segIdx;
          try { radioAudioEl.currentTime = Number(qItem.startSec || 0); } catch {}
          if (radioPaused) resumePocketRadio();
          syncAudioScrubbers();
          syncRadioSubtitlesDom(Number(qItem.startSec || 0), { forceCenter: true });
          render();
        }
      };

      const randBtn = btn("🎲 Random Mock Question", () => {
        const pool = allQuestions;
        if (!pool.length) return;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        notify(`🎲 Picked [${pick.epTitle}] Q${pick.qInEp}—auto-pauses after the examiner's question so you can answer.`);
        jumpToQuestionItem(pick, { enablePause: true });
      }, "btn primary small-btn");
      qBar.append(qSearchInp, randBtn);

      const qList = div("radio-question-list");
      qList.setAttribute("role", "list");
      qList.setAttribute("aria-label", "Examiner question list");

      const curNowSec = radioAudioEl?.currentTime || 0;
      const curSegIdx = hasSyncedSegments
        ? findActiveSegmentIndex(radioActiveSegments, curNowSec, { offsetSec: radioSubtitleOffsetSec })
        : -1;

      const populateQuestionRows = () => {
        qList.textContent = "";
        const kw = radioQuestionFilter.trim().toLowerCase();
        const filteredQ = allQuestions.filter(item =>
          !kw || item.text.toLowerCase().includes(kw) || item.epTitle.toLowerCase().includes(kw)
        );
        if (!filteredQ.length) {
          qList.append(p("No matching questions found. Try another English keyword.", "tiny subtle"));
          return;
        }
        let lastEpIdx = -1;
        filteredQ.forEach(item => {
          if (item.epIdx !== lastEpIdx) {
            lastEpIdx = item.epIdx;
            qList.append(el("div", `Ep ${item.epIdx + 1} · ${item.epTitle}`, "radio-q-section-label"));
          }
          const isCurQ = item.epIdx === radioEpisodeIndex && curSegIdx >= item.segIdx &&
            !filteredQ.some(other => other.epIdx === item.epIdx && other.segIdx > item.segIdx && other.segIdx <= curSegIdx);
          const qBtn = el("button", "", `radio-question-row${isCurQ ? " is-active" : ""}`);
          qBtn.type = "button";
          const badge = el("span", `Q${item.qInEp} · ${fmtAudioClock(item.startSec)}`, "radio-question-badge");
          const qInfo = div("radio-question-info");
          qInfo.append(el("span", item.text, "radio-question-text"));
          qBtn.append(badge, qInfo);
          qBtn.addEventListener("click", () => jumpToQuestionItem(item));
          qList.append(qBtn);
        });
      };

      qSearchInp.addEventListener("input", () => {
        radioQuestionFilter = qSearchInp.value;
        populateQuestionRows();
      });
      populateQuestionRows();
      qBox.append(qBar, qList);
      nowCard.append(qBox);
    }

    // View C: Synced Scrolling Subtitles / Lyrics
    if (effectiveTab === "lyrics" && hasSyncedSegments && radioMusicViewMode === "lyrics") {
      const hasQa = radioActiveSegments.some(seg => seg.role === "Q" || seg.role === "A");
      const subPanel = div("radio-subtitle-panel");
      const subTools = div("radio-sub-toolbar");
      subTools.append(
        btn(radioSentenceLoopIdx >= 0 ? "⏹ Stop Line Loop" : "🔁 Loop Line", () => {
          if (radioSentenceLoopIdx >= 0) {
            radioSentenceLoopIdx = -1;
            notify("Line loop off.");
          } else {
            const cur = radioAudioEl?.currentTime || 0;
            const idx = Math.max(0, findActiveSegmentIndex(radioActiveSegments, cur, { offsetSec: radioSubtitleOffsetSec }));
            radioSentenceLoopIdx = idx;
            notify(`🔁 Looping line ${idx + 1} for shadowing.`);
          }
          render();
        }, radioSentenceLoopIdx >= 0 ? "btn primary small-btn" : "btn secondary small-btn")
      );
      if (hasQa) {
        subTools.append(
          btn(radioPauseAfterQ ? "⏸ Pause After Q: On" : "⏸ Pause After Q: Off", () => {
            radioPauseAfterQ = !radioPauseAfterQ;
            radioPausedQIndices.clear();
            notify(radioPauseAfterQ ? "'Pause After Q' on: auto-pauses after the examiner's question so you can answer first." : "'Pause After Q' off: continuous playback.");
            render();
          }, radioPauseAfterQ ? "btn primary small-btn" : "btn secondary small-btn"),
          btn(radioHideAnswers ? "👁️ Show Answer" : "🙈 Hide Answer", () => {
            radioHideAnswers = !radioHideAnswers;
            radioRevealedAnswerIndices.clear();
            render();
          }, radioHideAnswers ? "btn primary small-btn" : "btn secondary small-btn")
        );
      }
      subTools.append(
        btn("Subs -0.2s", () => {
          radioSubtitleOffsetSec = Number(Math.max(-3, radioSubtitleOffsetSec - 0.2).toFixed(1));
          notify(`Subtitle offset adjusted to ${radioSubtitleOffsetSec >= 0 ? "+" : ""}${radioSubtitleOffsetSec}s`);
          syncRadioSubtitlesDom(radioAudioEl?.currentTime || 0, { forceCenter: true });
          render();
        }, "btn ghost small-btn"),
        btn("Subs +0.2s", () => {
          radioSubtitleOffsetSec = Number(Math.min(3, radioSubtitleOffsetSec + 0.2).toFixed(1));
          notify(`Subtitle offset adjusted to ${radioSubtitleOffsetSec >= 0 ? "+" : ""}${radioSubtitleOffsetSec}s`);
          syncRadioSubtitlesDom(radioAudioEl?.currentTime || 0, { forceCenter: true });
          render();
        }, "btn ghost small-btn")
      );
      if (Math.abs(radioSubtitleOffsetSec) >= 0.1) {
        subTools.append(el("span", `Offset ${radioSubtitleOffsetSec > 0 ? "+" : ""}${radioSubtitleOffsetSec}s`, "chip tiny"));
      }
      subPanel.append(subTools);

      const subList = div("radio-subtitle-list");
      subList.setAttribute("role", "region");
      subList.setAttribute("aria-label", "Synced scrolling subtitles");
      const markManualScroll = () => {
        radioSubUserScrolledAt = Date.now();
        const rc = subPanel.querySelector(".radio-sub-recenter-btn");
        if (rc && radioActiveSubIdx >= 0) rc.hidden = false;
      };
      subList.addEventListener("touchstart", markManualScroll, { passive: true });
      subList.addEventListener("wheel", markManualScroll, { passive: true });

      const curNow = radioAudioEl?.currentTime || 0;
      const curActiveIdx = findActiveSegmentIndex(radioActiveSegments, curNow, { offsetSec: radioSubtitleOffsetSec });
      radioActiveSubIdx = curActiveIdx;
      radioActiveSegments.forEach((seg, idx) => {
        const isMasked = Boolean(radioHideAnswers && seg.role === "A" && !radioRevealedAnswerIndices.has(idx));
        const lineBtn = el("button", "", `radio-sub-line${idx === curActiveIdx ? " is-active" : ""}${seg.role === "Q" ? " is-role-q" : seg.role === "A" ? " is-role-a" : ""}${isMasked ? " is-masked" : ""}${radioSentenceLoopIdx === idx ? " is-looping" : ""}`);
        lineBtn.type = "button";
        lineBtn.dataset.subIdx = String(idx);
        const metaRow = div("radio-sub-line-meta");
        if (seg.role === "Q") metaRow.append(el("span", seg.speaker || "Q · Question", "radio-sub-role-badge is-q"));
        else if (seg.role === "A") metaRow.append(el("span", seg.speaker || "A · Model", "radio-sub-role-badge is-a"));
        else if (seg.speaker) metaRow.append(el("span", seg.speaker, "radio-sub-role-badge"));
        metaRow.append(el("span", fmtAudioClock(seg.startSec || 0), "radio-sub-time"));
        const subTextEl = el("span", "", "radio-sub-text");
        if (isMasked) {
          subTextEl.textContent = "Tap to reveal model answer…";
        } else {
          const weakSet = new Set([
            ...(Array.isArray(data.streamAQueue) ? data.streamAQueue.map(x => String(x?.term || x?.word || "").toLowerCase()) : []),
            ...(Array.isArray(data.items) ? data.items.filter(x => x && (x.status === "V" || x.status === "N")).map(x => String(x.target || "").toLowerCase()) : [])
          ].filter(Boolean));
          const knownSetSub = new Set([
            ...(Array.isArray(data.masteredVocabWords) ? data.masteredVocabWords.map(w => String(w || "").toLowerCase()) : []),
            ...(Array.isArray(data.items) ? data.items.filter(x => x && x.status === "K").map(x => String(x.target || "").toLowerCase()) : [])
          ].filter(Boolean));
          appendStatusAnnotatedSubtitle(subTextEl, String(seg.text || ""), { weakWords: weakSet, knownWords: knownSetSub });
        }
        lineBtn.append(metaRow, subTextEl);
        lineBtn.addEventListener("click", () => {
          if (isMasked) {
            radioRevealedAnswerIndices.add(idx);
            render();
            return;
          }
          if (radioAudioEl && Number.isFinite(Number(seg.startSec))) {
            radioSubUserScrolledAt = 0;
            radioPrevTimeForPause = Number(seg.startSec);
            if (radioSentenceLoopIdx >= 0) radioSentenceLoopIdx = idx;
            try { radioAudioEl.currentTime = Number(seg.startSec); } catch {}
            if (radioPaused) resumePocketRadio();
            syncAudioScrubbers();
            syncRadioSubtitlesDom(Number(seg.startSec), { forceCenter: true });
          }
        });
        subList.append(lineBtn);
      });
      const recenterBtn = btn("🎯 Current Line", () => {
        radioSubUserScrolledAt = 0;
        syncRadioSubtitlesDom(radioAudioEl?.currentTime || 0, { forceCenter: true });
        recenterBtn.hidden = true;
      }, "btn primary small-btn radio-sub-recenter-btn");
      recenterBtn.hidden = true;
      subPanel.append(subList, recenterBtn);
      nowCard.append(subPanel);
    }
    if (radioChannel === "speaking_qa" || radioChannel === "my_audio") {
      const appendBar = div("radio-qa-append-bar");
      appendBar.append(
        el("span", "New ZIPs append to the end without overwriting existing tracks", "tiny subtle"),
        btn("➕ Import Q&A ZIP / MP3", () => triggerOfflineRadioZipPicker(), "btn secondary small-btn")
      );
      radioToolsNodes.push(appendBar);
    }
    if (!episode.isOriginalAudio) {
      const scriptDetails = el("details", "", "radio-episode-script");
      scriptDetails.append(el("summary", `📖 Expand transcript & search (${episode.trackCount} lines)`));
      const searchInp = textInput(radioSearchQuery, "Search a line in this episode and jump…");
      const hitsBox = div("radio-script-hits");
      const renderScriptHits = () => {
        hitsBox.textContent = "";
        if (radioSearchQuery.trim() && radioActiveSegments.length) {
          const hits = searchEpisodeSegments(radioActiveSegments, radioSearchQuery);
          hits.slice(0, 8).forEach(hit => {
            hitsBox.append(btn(`▶ ${fmtAudioClock(hit.startSec || 0)} · ${hit.text.slice(0, 56)}…`, () => {
              if (radioAudioEl && hit.startSec !== null) {
                try { radioAudioEl.currentTime = hit.startSec; } catch {}
                syncAudioScrubbers();
              }
            }, "btn ghost small-btn"));
          });
        }
      };
      searchInp.addEventListener("input", () => { radioSearchQuery = searchInp.value; renderScriptHits(); });
      renderScriptHits();
      scriptDetails.append(searchInp, hitsBox);
      const scriptBody = div(`radio-script-list${radioBlindScript ? " is-blind-blur" : ""}`);
      (episode.tracksIncluded || []).forEach((item, idx) => {
        const row = div("radio-script-item");
        row.append(
          el("strong", `${idx + 1}. ${item.title}`, "tiny"),
          p(item.text, "tiny"),
          item.subtext ? p(item.subtext, "tiny subtle") : el("span", "")
        );
        scriptBody.append(row);
      });
      scriptDetails.append(scriptBody);
      radioToolsNodes.push(scriptDetails);
    }
  } else if (track) {
    const curTrackKey = String(track.id || track.title || radioIndex);
    if ((!Array.isArray(radioActiveSegments) || radioActiveSegments.length === 0 || radioActiveEpisodeHash !== `track:${curTrackKey}`) && track.text) {
      const singleSegs = buildAutoSyncedSegments({ title: track.title, badge: track.badge, text: track.text, tracksIncluded: [track] }, radioAudioEl?.duration || 0);
      radioActiveSegments = singleSegs;
      radioActiveEpisodeHash = `track:${curTrackKey}`;
    }
    const badgeRow = div("radio-card-meta");
    badgeRow.append(
      el("span", `${track.badge} · ${radioIndex + 1} / ${radioTracks.length}`, "chip tiny"),
      el("span", `${radioSessionLog.clipsPlayed} clips played`, "tiny")
    );
    nowCard.append(
      badgeRow,
      h("h3", track.title),
      track.subtext ? p(track.subtext, "tiny") : el("span", "")
    );
    if (Array.isArray(radioActiveSegments) && radioActiveSegments.length > 0) {
      const singleSubList = div("radio-subtitle-list");
      const curNow = radioAudioEl?.currentTime || 0;
      const curActiveIdx = findActiveSegmentIndex(radioActiveSegments, curNow, { offsetSec: radioSubtitleOffsetSec });
      radioActiveSegments.forEach((seg, idx) => {
        const lineBtn = el("button", "", `radio-sub-line${idx === curActiveIdx ? " is-active" : ""}`);
        lineBtn.type = "button";
        lineBtn.dataset.subIdx = String(idx);
        const metaRow = div("radio-sub-line-meta");
        if (seg.speaker) metaRow.append(el("span", seg.speaker, "radio-sub-role-badge"));
        metaRow.append(el("span", fmtAudioClock(seg.startSec || 0), "radio-sub-time"));
        lineBtn.append(metaRow, el("span", String(seg.text || ""), "radio-sub-text"));
        lineBtn.addEventListener("click", () => {
          if (radioAudioEl && Number.isFinite(Number(seg.startSec))) {
            try { radioAudioEl.currentTime = Number(seg.startSec); } catch {}
            if (radioPaused) resumePocketRadio();
            syncAudioScrubbers();
            syncRadioSubtitlesDom(Number(seg.startSec), { forceCenter: true });
          }
        });
        singleSubList.append(lineBtn);
      });
      nowCard.append(singleSubList);
    } else {
      nowCard.append(p(track.text, "radio-track-text"));
    }
  } else {
    nowCard.append(p(
      radioChannel === "speaking_qa"
        ? "'Speaking Q&A · Subtitles' is empty. Tap '➕ Import Audio' above to pick an MP3 + matching .srt/.vtt file or a Q&A ZIP."
        : radioChannel === "my_audio"
          ? "'My Audio' has no files yet. Tap '➕ Import Audio' above to pick MP3 files for offline playback."
          : "No playable items in this channel. Switch to 'YouTube Speeches' or 'Notebook Speaking & Dialogues'.",
      "subtle"
    ));
  }
  panel.append(nowCard);

  // One-hand large transport controls
  const controls = div("radio-transport-row");
  const prevBtn = btn("⟨", () => {
    if (isPodcast) playRadioPodcastAt(radioEpisodeIndex - 1);
    else playRadioTrackAt(radioIndex - 1);
  }, "btn secondary radio-icon-btn");
  prevBtn.setAttribute("aria-label", isPodcast ? "Previous episode" : "Previous track");
  const isActivelyPlaying = Boolean(radioPlaying && !radioPaused);
  const playLabel = isActivelyPlaying ? "⏸ Pause" : (radioPaused ? "▶ Resume" : "▶ Play");
  const playBtn = btn(playLabel, () => {
    if (isActivelyPlaying) pausePocketRadio();
    else resumePocketRadio();
  }, "btn primary radio-play-btn");
  const hasRealSegments = Array.isArray(radioActiveSegments) && radioActiveSegments.length > 0;
  const rewindBtn = btn(hasRealSegments ? "↺ Line" : "↺ -5s", () => rewindSentenceOrFiveSeconds(), "btn secondary radio-seek-btn");
  rewindBtn.setAttribute("aria-label", hasRealSegments ? "Replay this line (double-tap for previous)" : "Back 5s");
  const momentBtn = btn("👂 Unclear", () => markCurrentRadioUnclear(), "btn secondary radio-seek-btn");
  momentBtn.setAttribute("aria-label", "Mark as missed and keep playing");
  const nextBtn = btn("⟩", () => {
    if (isPodcast) {
      const nextIdx = radioPlaybackMode === "shuffle"
        ? pickNextRadioIndex({ currentIndex: radioEpisodeIndex, total: radioEpisodes.length, mode: "shuffle" })
        : radioEpisodeIndex + 1;
      playRadioPodcastAt(nextIdx);
    } else {
      const nextIdx = radioPlaybackMode === "shuffle"
        ? pickNextRadioIndex({ currentIndex: radioIndex, total: radioTracks.length, mode: "shuffle" })
        : radioIndex + 1;
      playRadioTrackAt(nextIdx);
    }
  }, "btn secondary radio-icon-btn");
  nextBtn.setAttribute("aria-label", isPodcast ? "Next episode" : "Next track");
  const musicTransport = createMusicAppTransportBar({
    isPlaying: isActivelyPlaying,
    isPaused: Boolean(radioPaused),
    loopMode: radioPlaybackMode,
    trackCount: isPodcast ? radioEpisodes.length : radioTracks.length,
    onLoopToggle: () => {
      const nextMode = nextRadioPlaybackMode(radioPlaybackMode);
      applyRadioPlaybackMode(nextMode);
      const meta = RADIO_PLAYBACK_MODES.find(m => m.id === nextMode) || RADIO_PLAYBACK_MODES[0];
      notify(`Playback mode: '${meta.shortLabel}'`);
      render();
    },
    onPrev: () => {
      if (isPodcast) playRadioPodcastAt(radioEpisodeIndex - 1);
      else playRadioTrackAt(radioIndex - 1);
    },
    onPlayPause: () => {
      if (isActivelyPlaying) pausePocketRadio();
      else resumePocketRadio();
    },
    onNext: () => {
      if (isPodcast) {
        const nextIdx = radioPlaybackMode === "shuffle"
          ? pickNextRadioIndex({ currentIndex: radioEpisodeIndex, total: radioEpisodes.length, mode: "shuffle" })
          : radioEpisodeIndex + 1;
        playRadioPodcastAt(nextIdx);
      } else {
        const nextIdx = radioPlaybackMode === "shuffle"
          ? pickNextRadioIndex({ currentIndex: radioIndex, total: radioTracks.length, mode: "shuffle" })
          : radioIndex + 1;
        playRadioTrackAt(nextIdx);
      }
    },
    onOpenPlaylist: () => {
      if (isPodcast) {
        radioMusicViewMode = radioMusicViewMode === "playlist" ? "cover" : "playlist";
        if (radioMusicViewMode === "playlist") radioPlayerTab = "playlist";
      } else {
        radioSubView = radioSubView === "downloaded" ? "player" : "downloaded";
      }
      render();
    }
  });
  if (musicTransport) {
    panel.append(musicTransport);
    const dock = div("yd-music-bottom-dock");
    const dockSpeed = btn(`⚡ ${speedPreset.rate}×`, () => {
      const idx = RADIO_SPEED_PRESETS.findIndex(p => Math.abs(p.rate - radioRate) < 0.01);
      const next = RADIO_SPEED_PRESETS[(idx + 1) % RADIO_SPEED_PRESETS.length];
      radioRate = next.rate;
      if (episode?.id) {
        data.settings.radioEpisodeSpeeds = data.settings.radioEpisodeSpeeds || {};
        data.settings.radioEpisodeSpeeds[episode.id] = radioRate;
        save();
      }
      if (radioAudioEl) try { radioAudioEl.playbackRate = radioRate; } catch {}
      syncRadioMediaSessionPosition(true);
      notify(`Speed: ${next.rate}×`);
      render();
    }, "yd-music-dock-btn");
    const curSleepVal = radioSleepAtEpisodeEnd ? -1 : (radioSleepMinutes || 0);
    const dockSleep = btn(formatSleepPresetLabel(curSleepVal), () => {
      const nextVal = nextSleepPresetValue(curSleepVal);
      if (nextVal === -1) {
        radioSleepAtEpisodeEnd = true; radioSleepMinutes = 0; radioSleepDeadline = 0;
        notify("🌙 Set to stop after this episode (bedtime preference saved).");
      } else if (nextVal > 0) {
        radioSleepAtEpisodeEnd = false; radioSleepMinutes = nextVal; radioSleepDeadline = Date.now() + nextVal * 60000;
        notify(`🌙 Sleep timer: stops in ${nextVal} min (preference saved).`);
      } else {
        radioSleepMinutes = 0; radioSleepDeadline = 0; radioSleepAtEpisodeEnd = false;
        notify("Sleep timer off.");
      }
      if (data && data.settings) {
        data.settings.radioDefaultSleepMin = nextVal;
        save();
      }
      render();
    }, "yd-music-dock-btn");
    const dockRewind = btn(hasRealSegments ? "↺ Line" : "↺ -5s", () => rewindSentenceOrFiveSeconds(), "yd-music-dock-btn");
    const dockUnclear = btn("👂 Unclear", () => markCurrentRadioUnclear(), "yd-music-dock-btn");
    dock.append(dockSpeed, dockSleep, dockRewind, dockUnclear);
    panel.append(dock);
    const subRow = div("yd-music-sub-actions");
    const repeatActive = radioRepeat3Remaining > 0;
    const completedReps = repeatActive ? Math.max(1, 4 - radioRepeat3Remaining) : 0;
    const repeatPill = el("button", "", `yd-repeat3-capsule${repeatActive ? " is-active" : ""}`);
    repeatPill.type = "button";
    repeatPill.setAttribute("aria-pressed", repeatActive ? "true" : "false");
    const dotsWrap = el("span", "", "yd-repeat3-dots");
    for (let d = 1; d <= 3; d++) {
      const dotCls = d < completedReps ? " is-done" : (d === completedReps ? " is-current" : "");
      dotsWrap.append(el("span", "", `yd-repeat3-dot${dotCls}`));
    }
    const pillLabel = el("span", repeatActive ? `×3 Shadow ${completedReps}/3` : "×3 Shadowing", "yd-repeat3-label");
    repeatPill.append(dotsWrap, pillLabel);
    repeatPill.addEventListener("click", () => toggleRadioRepeat3());
    subRow.append(repeatPill);
    panel.append(subRow);
  } else {
    controls.append(prevBtn, rewindBtn, playBtn, momentBtn, nextBtn);
    panel.append(controls);
  }
  if (isPodcast && episode) {
    const nextEp = radioEpisodes[(radioEpisodeIndex + 1) % Math.max(1, radioEpisodes.length)];
    const nextText = radioSleepAtEpisodeEnd
      ? "🌙 Stop after this episode"
      : radioPlaybackMode === "single_loop"
        ? "🔂 Loop episode · Seamless repeat"
        : radioPlaybackMode === "shuffle"
          ? "🔀 Shuffle · Random next episode"
          : (radioStopAfterRound && radioEpisodeIndex + 1 >= radioEpisodes.length)
            ? "⏹ Stop after this round"
            : nextEp && radioEpisodes.length > 1
              ? `Up next: ${cleanRadioEpisodeLabel(nextEp.title, radioEpisodeIndex + 1)}`
              : "🔁 Auto-play · 1 episode in channel (repeats)";
    const nextBar = div("radio-next-up-bar");
    nextBar.append(
      el("span", nextText),
      btn("⭐ Save Moment", () => saveCurrentRadioMoment(), "btn ghost small-btn")
    );
    radioToolsNodes.push(nextBar);
  }

  const quickBar = div("radio-quick-bar");
  const activeModeMeta = RADIO_PLAYBACK_MODES.find(m => m.id === radioPlaybackMode) || RADIO_PLAYBACK_MODES[0];
  const modeToggleBtn = btn(activeModeMeta.label, () => {
    const nextMode = nextRadioPlaybackMode(radioPlaybackMode);
    applyRadioPlaybackMode(nextMode);
    const meta = RADIO_PLAYBACK_MODES.find(m => m.id === nextMode) || RADIO_PLAYBACK_MODES[0];
    notify(`Playback mode '${meta.shortLabel}': ${meta.desc}`);
    render();
  }, "btn primary small-btn radio-mode-toggle-btn");
  modeToggleBtn.setAttribute("aria-label", `Switch playback mode, current: ${activeModeMeta.shortLabel}`);
  quickBar.append(
    modeToggleBtn,
    btn(radioOfflineOnly ? "✈️ Offline Only: On" : "✈️ Offline Only: Off", () => {
      radioOfflineOnly = !radioOfflineOnly;
      data.settings.radioOfflineOnly = radioOfflineOnly;
      save();
      notify(radioOfflineOnly ? "'Offline Only' enabled and saved: all cloud voice calls are blocked." : "'Offline Only' disabled; cloud voice can be used when needed.");
      render();
    }, radioOfflineOnly ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(`⚡ ${speedPreset.rate}×`, () => {
      const idx = RADIO_SPEED_PRESETS.findIndex(p => Math.abs(p.rate - radioRate) < 0.01);
      const next = RADIO_SPEED_PRESETS[(idx + 1) % RADIO_SPEED_PRESETS.length];
      radioRate = next.rate;
      if (episode?.id) {
        data.settings.radioEpisodeSpeeds = data.settings.radioEpisodeSpeeds || {};
        data.settings.radioEpisodeSpeeds[episode.id] = radioRate;
        save();
      }
      if (radioAudioEl) try { radioAudioEl.playbackRate = radioRate; } catch {}
      notify(`Speed: ${next.rate}× (remembered for this episode)`);
      render();
    }, "btn secondary small-btn"),
    btn(radioSleepAtEpisodeEnd ? "🌙 Stop Ep" : (radioSleepMinutes ? `🌙 ${radioSleepMinutes}m` : "🌙 Timer"), () => {
      if (!radioSleepMinutes && !radioSleepAtEpisodeEnd) {
        radioSleepAtEpisodeEnd = true;
        radioSleepMinutes = 0;
        radioSleepDeadline = 0;
        notify("'Stop after episode' enabled.");
      } else if (radioSleepAtEpisodeEnd) {
        radioSleepAtEpisodeEnd = false;
        radioSleepMinutes = 15;
        radioSleepDeadline = Date.now() + 15 * 60000;
        notify("Sleep timer set to 15 minutes.");
      } else if (radioSleepMinutes === 15) {
        radioSleepMinutes = 30;
        radioSleepDeadline = Date.now() + 30 * 60000;
        notify("Sleep timer set to 30 minutes.");
      } else {
        radioSleepMinutes = 0;
        radioSleepDeadline = 0;
        radioSleepAtEpisodeEnd = false;
        notify("Sleep timer off.");
      }
      render();
    }, (radioSleepMinutes || radioSleepAtEpisodeEnd) ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(data?.settings?.radioLeftHand ? "✋ Left-Hand" : "✋ Right-Hand", () => {
      data.settings.radioLeftHand = !data.settings.radioLeftHand;
      save();
      render();
    }, "btn ghost small-btn")
  );
  radioToolsNodes.unshift(quickBar);

  // Intensive listening panel (A-B loop, single-episode loop, blind listen)
  const intensiveDetails = el("details", "", "radio-more-details"); intensiveDetails.setAttribute("name", "radio-drawer");
  intensiveDetails.append(el("summary", "🎯 Intensive Controls (A–B Loop / Episode Loop / Blind Mode)"));
  const abRow = div("radio-quick-bar");
  abRow.append(
    btn(radioAbA !== null ? `A ${fmtAudioClock(radioAbA)}` : "Set A", () => {
      if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration)) return notify("Start audio playback first.");
      radioAbA = radioAudioEl.currentTime || 0;
      radioAbLoop = false;
      render();
    }, "btn secondary small-btn"),
    btn(radioAbB !== null ? `B ${fmtAudioClock(radioAbB)}` : "Set B", () => {
      if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration)) return notify("Start audio playback first.");
      const cur = radioAudioEl.currentTime || 0;
      if (radioAbA === null || !isValidAudioLoop(radioAbA, cur, radioAudioEl.duration)) return notify("Set point A first, then a later point B.");
      radioAbB = cur;
      render();
    }, "btn secondary small-btn"),
    btn(radioAbLoop ? "⏹ Stop A–B" : "🔁 A–B Loop", () => {
      if (!radioAudioEl || !isValidAudioLoop(radioAbA, radioAbB, radioAudioEl.duration)) return notify("Set valid A and B points first.");
      radioAbLoop = !radioAbLoop;
      if (radioAbLoop) try { radioAudioEl.currentTime = radioAbA; } catch {}
      render();
    }, radioAbLoop ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(radioSingleLoop ? "🔂 Loop Ep: On" : "🔂 Loop Ep: Off", () => {
      applyRadioPlaybackMode(radioSingleLoop ? "auto_next" : "single_loop");
      notify(radioSingleLoop ? "Episode loop enabled." : "Switched to continuous playback.");
      render();
    }, radioSingleLoop ? "btn primary small-btn" : "btn ghost small-btn"),
    btn(radioAutoPauseEachLine ? "⏸ Line Pause: On" : "⏸ Line Pause: Off", () => {
      radioAutoPauseEachLine = !radioAutoPauseEachLine;
      radioPausedLineIndices.clear();
      notify(radioAutoPauseEachLine ? "'Auto-Pause After Line' on: pauses after each line for shadowing." : "'Auto-Pause After Line' off.");
      render();
    }, radioAutoPauseEachLine ? "btn primary small-btn" : "btn ghost small-btn"),
    btn(radioBlindScript ? "👁️ Show Script" : "🙈 Blind Mode", () => {
      radioBlindScript = !radioBlindScript;
      render();
    }, "btn ghost small-btn")
  );
  intensiveDetails.append(abRow);
  radioToolsNodes.push(intensiveDetails);

  // Advanced options collapsed by default
  const moreDetails = el("details", "", "radio-more-details"); moreDetails.setAttribute("name", "radio-drawer");
  const usageNow = getDailyTtsUsage();
  moreDetails.append(el("summary", `More options · ${usageNow.count} cloud calls today`));
  const moreOpts = div("radio-quick-bar");
  moreOpts.append(
    btn(isPodcast ? "🎙️ Full Episode" : "🎵 Line-by-Line", () => {
      stopPocketRadio(true);
      radioPlayMode = isPodcast ? "single" : "podcast";
      radioAudioStatus = "";
      render();
    }, "btn secondary small-btn"),
    btn(radioAutoPreloadNext ? "⚡ 40s Preload: On (uses quota)" : "⚡ 40s Preload: Off (saves quota)", () => {
      radioAutoPreloadNext = !radioAutoPreloadNext;
      notify(radioAutoPreloadNext ? "40s cloud preload enabled (may use voice quota)." : "40s cloud preload disabled (saves quota).");
      render();
    }, radioAutoPreloadNext ? "btn primary small-btn" : "btn secondary small-btn"),
    btn("📦 Import Offline ZIP / MP3", () => triggerOfflineRadioZipPicker(), "btn secondary small-btn"),
    btn(radioStopAfterRound ? "⏹ Stop at End" : "🔁 Loop Season", () => {
      radioStopAfterRound = !radioStopAfterRound;
      render();
    }, "btn ghost small-btn"),
    btn(radioShuffle ? "🔀 Shuffle: On" : "🔀 In Order", () => {
      applyRadioPlaybackMode(radioShuffle ? "auto_next" : "shuffle");
      notify(radioShuffle ? "Switched to shuffle playback." : "Switched to continuous playback.");
      render();
    }, radioShuffle ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(radioLockScreenMode === "seek" ? "🔒 Lock: Seek ±15s" : "🔒 Lock: Skip Track", () => {
      radioLockScreenMode = radioLockScreenMode === "seek" ? "track" : "seek";
      pocketRadioCommuteStats.lockScreenMode = radioLockScreenMode;
      pocketRadioCommuteStats.modeSwitches += 1;
      applyLockScreenMediaSessionMutex({ mode: radioLockScreenMode });
      notify(radioLockScreenMode === "seek" ? "Lock-screen buttons set to Seek ±15s." : "Lock-screen buttons set to Skip Track.");
      render();
    }, radioLockScreenMode === "seek" ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(radioCommuteEqEnabled ? "🎙️ Commute EQ: On" : "🎙️ Commute EQ: Off", () => {
      radioCommuteEqEnabled = !radioCommuteEqEnabled;
      pocketRadioCommuteStats.commuteEqEnabled = radioCommuteEqEnabled;
      notify(radioCommuteEqEnabled ? "Commute Voice Clarity EQ enabled (100Hz HP + 3kHz presence)." : "Commute Voice Clarity EQ disabled.");
      render();
    }, radioCommuteEqEnabled ? "btn primary small-btn yd-commute-eq-badge" : "btn ghost small-btn"),
    btn("🗑 Clear Cloud Cache", async () => {
      await clearPersistentTtsAudio();
      clearGeminiAudioCache();
      radioAudioStatus = "";
      notify("Cloud voice cache cleared (personal recordings and 'My Audio' preserved).");
      render();
    }, "btn ghost small-btn")
  );
  if (radioChannel === "sentences_listening") {
    moreOpts.append(btn(radioScope === "today" ? "Scope: Today's Pack" : "Scope: All Vocabulary", () => {
      radioScope = radioScope === "today" ? "all" : "today";
      radioIndex = 0;
      refreshRadioTracks();
      render();
    }, "btn ghost small-btn"));
  }
  moreDetails.append(moreOpts);
  radioToolsNodes.push(moreDetails);
  const toolsDrawer = createCleanMoreDrawer("⋯ More Tools · Intensive / Queue / Options", radioToolsNodes, { open: false });
  if (toolsDrawer) panel.append(toolsDrawer);

  overlay.append(panel);
  overlay.addEventListener("click", e => { if (e.target === overlay) stopPocketRadio(false); });
  return overlay;
}
if (typeof document !== "undefined") {
  const hasOpenModalDialog = () => Boolean(document.querySelector(".switch-backdrop"));
  document.addEventListener("keydown", e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Escape" && radioOpen) { if (hasOpenModalDialog()) return; e.preventDefault(); stopPocketRadio(false); } else if (hasOpenModalDialog()) { return; } else if (radioOpen && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable && (e.key === " " || e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); if (e.key === " ") { if (radioPlaying && !radioPaused) pausePocketRadio(); else resumePocketRadio(); } else if (e.key === "ArrowLeft") { rewindSentenceOrFiveSeconds(); } else if (e.key === "ArrowRight") { if (radioPlayMode === "podcast" && radioEpisodes.length) playRadioPodcastAt((radioEpisodeIndex + 1) % radioEpisodes.length); else if (radioTracks.length) playRadioTrackAt((radioIndex + 1) % radioTracks.length); } } else if (e.key === "Escape" && lexiconDrawerOpen) { e.preventDefault(); closeLexiconDrawer(); } else if (e.key === "Escape" && readingPopoverState) { e.preventDefault(); readingPopoverLookupSeq++; readingPopoverState = null; render(); } else if (e.key === "Backspace" && readingPopoverState?.lookupStack?.length && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { e.preventDefault(); const prevItem = readingPopoverState.lookupStack[readingPopoverState.lookupStack.length - 1]; const nextStack = readingPopoverState.lookupStack.slice(0, -1); openWordPopover({ word: prevItem.word, position: prevItem.position, existingMarkId: prevItem.markId }, prevItem.paragraphIndex, { pushStack: false, overrideStack: nextStack }); } else if ((e.key === "r" || e.key === "R") && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && (page === "vocabulary" || page === "vocab" || page === "spelling" || page === "practice" || page === "study" || page === "flexible" || page === "transfer" || page === "transferPractice" || page === "speech" || page === "storyPractice") && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const audioBtn = Array.from(document.querySelectorAll("#app button")).find(b => !b.disabled && /^(?:🔊|▶\s*Read Aloud)/.test((b.textContent || "").trim())); if (audioBtn) { e.preventDefault(); audioBtn.click(); } } else if (/^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && (page === "vocabulary" || page === "vocab") && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const opts = document.querySelectorAll("#app .vocab-option-btn:not(:disabled)"); const targetOpt = opts[Number(e.key) - 1]; if (targetOpt) { e.preventDefault(); targetOpt.click(); } } else if (e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && (page === "vocabulary" || page === "vocab") && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable && document.querySelectorAll("#app .vocab-option-btn:not(:disabled)").length === 0) { const nextPrimary = document.querySelector("#app .btn.primary:not(:disabled)"); if (nextPrimary) { e.preventDefault(); nextPrimary.click(); } } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && (page === "complexLab" || page === "reading") && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const navSel = page === "complexLab" ? (e.key === "ArrowLeft" ? '#app .complex-nav-arrow[aria-label="Previous sentence"]:not(:disabled)' : '#app .complex-nav-arrow[aria-label="Next sentence"]:not(:disabled)') : (e.key === "ArrowLeft" ? '#app .focus-nav-btn[aria-label="Previous focus sentence"]:not(:disabled)' : '#app .focus-nav-btn[aria-label="Next focus sentence"]:not(:disabled)'); const navBtn = document.querySelector(navSel); if (navBtn) { e.preventDefault(); navBtn.click(); } } else if (/^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "flexible" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const flexOpts = document.querySelectorAll("#app .yd-flex-opt:not(:disabled)"); const targetFlex = flexOpts[Number(e.key) - 1]; if (targetFlex) { e.preventDefault(); targetFlex.click(); } } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "flexible" && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const flexSel = e.key === "ArrowLeft" ? "#app .yd-flex-actions .btn.ghost:not(:disabled)" : "#app .yd-flex-actions .btn.primary:not(:disabled)"; const flexBtn = document.querySelector(flexSel); if (flexBtn) { e.preventDefault(); flexBtn.click(); } } else if ((e.key === "r" || e.key === "R") && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "complexLab" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const cxPlay = document.querySelector("#app .complex-play-main:not(:disabled)"); if (cxPlay) { e.preventDefault(); cxPlay.click(); } } else if ((e.key === "r" || e.key === "R") && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "reading" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const rdPlay = document.querySelector("#app .reading-play-toggle:not(:disabled)"); if (rdPlay) { e.preventDefault(); rdPlay.click(); } } else if (e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "spelling" && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable && !document.querySelector("#app .answer-input")) { const nextSp = document.querySelector("#app .btn.primary:not(:disabled)"); if (nextSp) { e.preventDefault(); nextSp.click(); } } else if (/^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "comicTheater" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const panelBtn = document.querySelector(`#app [data-comic-panel-pill="${e.key}"]:not(:disabled)`); if (panelBtn) { e.preventDefault(); panelBtn.click(); } } else if ((e.key === "h" || e.key === "H") && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "comicTheater" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const hintBtn = document.querySelector("#app [data-comic-hint-ladder]:not(:disabled)"); if (hintBtn) { e.preventDefault(); hintBtn.click(); } } else if (/^[kvnKVN]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && page === "complexLab" && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(document.activeElement?.tagName || "") && !document.activeElement?.isContentEditable) { const kvnCls = e.key.toLowerCase(); const cxBtn = document.querySelector(`#app .complex-kvn-btn.is-${kvnCls}:not(:disabled)`); if (cxBtn) { e.preventDefault(); cxBtn.click(); } } });
}

let readingBlurMode = false;
// v22.59.2 Native Gzip + SHA-256 Backup Envelope, Quota Gauge & Multi-Tab BFCache Revision Guard
const pwaResilienceStats = { gzipExports: 0, gzipImports: 0, legacyJsonImports: 0, multiTabResyncs: 0, quotaPct: null };
let localStateRevision = 0;
const multiTabSyncGuard = createMultiTabSyncGuard({
  getRev: () => localStateRevision,
  onRemoteUpdate: () => {
    pwaResilienceStats.multiTabResyncs += 1;
    try {
      const fresh = localStorage.getItem(STORE);
      if (fresh && fresh !== lastPersistedRaw) {
        const parsed = JSON.parse(fresh);
        if (parsed && Array.isArray(parsed.items)) { lastPersistedRaw = fresh; data = parsed; render(); }
      }
    } catch {}
  }
});
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
  multiTabSyncGuard.handlePageHide();
  try { stopActiveRecording({ renderAfter: false }); stopLocalAudio(); stopSpeech(); if (speechObjectUrl) { URL.revokeObjectURL(speechObjectUrl); speechObjectUrl = null; } clearGeminiAudioCache(); revokeComicTheaterImageUrls(); clearAllStageTimers(); if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; } } catch {}
  try {
    const st = data.activeSession || null;
    const stg = typeof journeyStage === 'function' ? journeyStage() : (st?.stage || '');
    if (stg) {
      const cpRes = saveMidStageCheckpoint({ packId: data.dailyPack?.pack_id || '', stage: stg, itemIndex: Number(st?.index || 0), completedCount: Number(data.uncappedDebtState?.gradedCount || 0), totalItems: Number(data.uncappedDebtState?.totalItems || 0), triageMode: data.uncappedDebtState?.triageMode || 'protect' });
      if (data.uncappedDebtState) {
        if (cpRes.saved) data.uncappedDebtState.checkpointSaves = (data.uncappedDebtState.checkpointSaves || 0) + 1;
        else if (cpRes.quotaExceeded) data.uncappedDebtState.quotaFallbacks = (data.uncappedDebtState.quotaFallbacks || 0) + 1;
      }
    }
  } catch {}
});
  window.addEventListener('pageshow', (ev) => multiTabSyncGuard.handlePageShow(ev));
  try {
    const smBoot = evaluateSafeModeBoot({ search: window.location?.search || '', storage: window.sessionStorage });
    if (smBoot.triggered) {
      console.warn('[YanDao Safe-Mode] Triggered via', smBoot.reason);
    }
    queueMicrotask(() => markSafeModeBootHealthy(window.sessionStorage));
  } catch {}
}
// v22.18.0 Pocket Radio Lock-Screen MediaSession Dual-Mode Mutex & Commute Clarity EQ
const pocketRadioCommuteStats = { lockScreenMode: 'track', commuteEqEnabled: false, modeSwitches: 0, commuteEqRenders: 0, positionClamps: 0 };
let radioLockScreenMode = 'track';
let radioCommuteEqEnabled = false;
const shadowingMicroLoopSessionStats = { microLoopCount: 0, slowLoops08x: 0, totalHoldMs: 0, voicedRatioPct: null, avgRmsDb: null };
let readingChunkLensMode = false;
let readingLensSessionStats = { mweCount: 0, contrastCount: 0, causeCount: 0, elaborateCount: 0, cleanCount: 0, peekCount: 0, activeCount: 0, cappedCount: 0, usedHighlightApi: false };
let retellingRefVisible = {};
let swWaitingWorker = null;
let zenFocusMode = false;
let quietConsolidationDismissed = false;
let companionActiveBlockId='';
let companionTimerId=null;
let companionTimerLeft=60;
let companionTimerTotal=60;
let companionTimerRunning=false;
let companionImportOpen=false;
let companionDictationDrafts={};
let companionSpeakUtterance=null;
function toggleZenFocusMode() { zenFocusMode = !zenFocusMode; if (typeof document !== "undefined") document.documentElement.classList.toggle("zen-focus-mode", zenFocusMode); if (typeof notify === "function") notify(zenFocusMode ? "🧘 Focus Mode on: header, footer, and extra cards hidden (tap '🧘 Exit' to restore)" : "Exited Focus Mode; full navigation restored."); render(); }
let lexiconDrawerOpen = false;
let lexiconQuery = '';
let aiDictLoading = false;
let aiDictReplyText = '';
let aiDictAutoRunQuery = '';
let aiDictRequestSerial = 0;
function invalidateAiDictRequest() { aiDictRequestSerial++; }
let lastCapturedSelectionText = '';
function captureCurrentSelectionText() {
  try {
    const raw = (typeof window !== 'undefined' && window.getSelection ? String(window.getSelection().toString() || '') : '').replace(/\s+/g, ' ').trim();
    if (raw && raw.length <= 120) {
      lastCapturedSelectionText = raw;
      return raw;
    }
  } catch {}
  return lastCapturedSelectionText || '';
}
function getCurrentContextLookupWords() {
  const words = [];
  const seen = new Set();
  const push = (w) => {
    const clean = String(w || '').trim().replace(/^[^A-Za-z]+|[^A-Za-z\-'\s]+$/g, '').trim();
    if (!clean || clean.length < 2 || clean.length > 32 || !/^[A-Za-z][A-Za-z\s'-]*$/.test(clean)) return;
    const k = clean.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    words.push(clean);
  };
  if (page === 'vocabulary' && data?.dailyJourney && data?.dailyPack?.vocabularyPractice?.length) {
    const tasks = data.dailyPack.vocabularyPractice;
    const idx = Math.min(tasks.length - 1, Math.max(0, Number(data.dailyJourney.vocabularyIndex) || 0));
    const t = tasks[idx];
    if (t) {
      if (t.target) push(t.target);
      for (const opt of (t.options || [])) {
        if (opt?.text && String(opt.text).split(/\s+/).length <= 3) push(opt.text);
      }
    }
  }
  if (selectedText) push(selectedText);
  return words.slice(0, 6);
}
let lexiconDrawerDictTimer = null;
let lexiconRecentQueries = [];
function recordLexiconRecentQuery(q) {
  const clean = String(q || "").trim();
  if (!clean || clean.length > 40) return;
  lexiconRecentQueries = [clean, ...lexiconRecentQueries.filter(x => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
}
function closeLexiconDrawer() {
  if (lexiconDrawerDictTimer) { clearTimeout(lexiconDrawerDictTimer); lexiconDrawerDictTimer = null; }
  invalidateAiDictRequest();
  lexiconDrawerOpen = false;
  render();
}
function openAiLexiconDrawer(explicitText = "") {
  const picked = String(explicitText || captureCurrentSelectionText() || selectedText || "").trim();
  lastCapturedSelectionText = "";
  if (picked) {
    if (picked !== lexiconQuery) aiDictReplyText = "";
    lexiconQuery = picked;
    aiDictAutoRunQuery = picked;
  }
  lexiconDrawerOpen = true;
  render();
}

function makeAiLookupTriggerButton(className = "btn ghost small-btn") {
  const b = btn("🔍 AI Lookup", () => openAiLexiconDrawer(), className);
  const snap = () => captureCurrentSelectionText();
  b.addEventListener("pointerdown", snap);
  b.addEventListener("touchstart", snap, { passive: true });
  return b;
}

function renderOfflineLexiconDrawer() {
  if (!lexiconDrawerOpen) return el("span", "");
  const overlay = div("lexicon-drawer-backdrop");
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeLexiconDrawer();
  });
  const panel = section("lexicon-drawer-panel yd-swipe-sheet");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", "English Dictionary and AI Coach");
  bindSwipeToDismissSheet(panel, () => closeLexiconDrawer());
  const head = div("journey-flow-top");
  head.append(
    el("span", "🔍 English Dictionary & AI Coach", "eyebrow"),
    btn("Close ✕", () => closeLexiconDrawer(), "btn secondary small-btn")
  );
  const input = textInput(lexiconQuery, "Long-press a word on the page to tap 'AI Lookup', or type an English word/phrase…");
  input.setAttribute("aria-label", "English-to-English dictionary input");
  input.enterKeyHint = "search";
  const aiOut = div("ai-tutor-output");
  aiOut.hidden = !aiDictReplyText && !aiDictLoading;
  const renderAiOut = () => {
    aiOut.hidden = !aiDictReplyText && !aiDictLoading;
    if (aiDictLoading) {
      aiOut.replaceChildren(p("🤖 Connecting to your Google AI Tutor for an English-to-English breakdown…", "tiny"));
    } else if (aiDictReplyText) {
      const headRow = div("ai-tutor-head-row");
      headRow.append(
        el("div", "🤖 AI ENGLISH-TO-ENGLISH DEFINITION & COLLOCATIONS", "eyebrow"),
        btn("Hide ✕", () => { aiDictReplyText = ""; renderAiOut(); }, "btn ghost small-btn")
      );
      aiOut.replaceChildren(
        headRow,
        renderFormattedAiText(aiDictReplyText),
        btn("🔊 Listen to Definition", () => speakWithGeminiOrFallback(String(aiDictReplyText || "").replace(/[#*`_-]+/g, " ").slice(0, 650)), "btn ghost small-btn")
      );
    }
  };
  renderAiOut();

  const runAiLookup = async () => {
    const q = input.value.trim();
    lexiconQuery = q;
    if (!q) { notify("Enter an English word or question first."); return; }
    recordLexiconRecentQuery(q);
    if (!isAiTutorReady()) {
      aiDictReplyText = "No Google AI API key configured yet. Tap below to go to Settings → AI Tutor and paste your key.";
      renderAiOut();
      aiOut.append(btn("Paste Google AI Key in Settings →", () => { lexiconDrawerOpen = false; setPage("settings"); }, "btn primary small-btn"));
      return;
    }
    const requestId = ++aiDictRequestSerial;
    aiDictLoading = true;
    renderAiOut();
    try {
      const mode = window.__yandaoAiDrawerMode || 'auto';
      let reply = "";
      if (mode === 'grammar') {
        reply = await askAiCheckGrammar({ prompt: 'Quick Grammar / Your Turn Check', userAnswer: q });
      } else if (mode === 'writing') {
        reply = await askAiCritiqueOutput({ prompt: 'Quick Micro-Writing / Sentence Imitation', userAnswer: q });
      } else if (mode === 'speaking') {
        reply = await askAiSpeakingDemoCoach({ prompt: 'IELTS Speaking Practice', userTranscript: q });
      } else {
        const isSentenceQ = q.split(/\s+/).length >= 5;
        reply = isSentenceQ
          ? await askAiFreeTutor({ question: q, pageContext: data.dailyPack?.title || "" })
          : await askAiDictionary({ query: q, context: selectedParagraphText || "" });
      }
      if (!isCurrentAiLookup(requestId, aiDictRequestSerial, q, lexiconQuery, lexiconDrawerOpen)) return;
      aiDictReplyText = reply;
    } catch (err) {
      if (!isCurrentAiLookup(requestId, aiDictRequestSerial, q, lexiconQuery, lexiconDrawerOpen)) return;
      aiDictReplyText = `AI lookup failed: ${String(err?.message || err)}`;
    } finally {
      if (requestId === aiDictRequestSerial) {
        aiDictLoading = false;
        renderAiOut();
      }
    }
  };

  const modeBar = lines(
    ...[['auto',"🔍 Lookup / Q&A"],['grammar',"📐 Grammar Check"],['writing',"✍️ Micro-Writing"],['speaking',"🎤 Speaking Review"]].map(([m, label]) => {
      const active = (window.__yandaoAiDrawerMode || 'auto') === m;
      return btn(label, () => { invalidateAiDictRequest(); window.__yandaoAiDrawerMode = m; render(); }, active ? "btn secondary small-btn" : "btn ghost small-btn");
    })
  );
  const actionRow = lines(
    modeBar,
    btn("🤖 AI English Lookup / Check", runAiLookup, "btn primary small-btn"),
    btn("🔊 Pronounce Word", () => { if (input.value.trim()) speakWithGeminiOrFallback(input.value.trim()); }, "btn ghost small-btn"),
    btn("Clear", () => { invalidateAiDictRequest(); lexiconQuery = ""; input.value = ""; aiDictReplyText = ""; renderAiOut(); input.dispatchEvent(new Event("input", { bubbles: true })); input.focus(); }, "btn ghost small-btn")
  );
  input.addEventListener("keydown", e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter") { e.preventDefault(); runAiLookup(); } else if (e.key === "Escape") { e.preventDefault(); invalidateAiDictRequest(); lexiconDrawerOpen = false; render(); } });
  if (aiDictAutoRunQuery && aiDictAutoRunQuery === lexiconQuery && !aiDictLoading) {
    aiDictAutoRunQuery = "";
    setTimeout(() => runAiLookup(), 0);
  }

  const instantDictBox = div("lexicon-instant-dict-box");
  instantDictBox.hidden = true;
  let drawerDictSeq = 0;
  const renderInstantDictEntry = (word, entry, loading = false) => {
    const cleanW = String(word || "").trim();
    if (!cleanW || !/^[a-zA-Z][a-zA-Z' -]{1,36}$/.test(cleanW) || cleanW.split(/\s+/).length > 2) {
      instantDictBox.hidden = true;
      instantDictBox.replaceChildren();
      return;
    }
    const links = { ...buildLearnerDictionaryLinks(entry?.headword || cleanW), ...buildFullLearnerDictionaryLinks(entry?.headword || cleanW) };
    const topRow = div("lexicon-instant-head");
    const leftMeta = div("lexicon-instant-title-group");
    leftMeta.append(h("strong", entry?.headword || cleanW));
    if (entry?.phonetic) leftMeta.append(el("span", entry.phonetic, "reading-popover-ipa"));
    if (entry?.partOfSpeech) leftMeta.append(el("span", entry.partOfSpeech, "reading-popover-pos"));
    const rightLinks = div("reading-popover-dict-links");
    if (links.longman) {
      const aL = document.createElement("a");
      aL.href = links.longman; aL.target = "_blank"; aL.rel = "noopener noreferrer";
      aL.className = "reading-dict-mini-link"; aL.textContent = "Longman ↗";
      rightLinks.append(aL);
    }
    if (links.cambridge) {
      const aC = document.createElement("a");
      aC.href = links.cambridge; aC.target = "_blank"; aC.rel = "noopener noreferrer";
      aC.className = "reading-dict-mini-link"; aC.textContent = "Cambridge ↗";
      rightLinks.append(aC);
    }
    for (const [k, lbl] of [["oxford","Oxford ↗"],["collocation","Collocations ↗"],["youglish","YouGlish ↗"]]) {
      if (!links[k]) continue;
      const aX = document.createElement("a");
      aX.href = links[k]; aX.target = "_blank"; aX.rel = "noopener noreferrer";
      aX.className = "reading-dict-mini-link"; aX.textContent = lbl;
      rightLinks.append(aX);
    }
    topRow.append(leftMeta, rightLinks);
    instantDictBox.replaceChildren(topRow);
    if (entry?.definition) {
      instantDictBox.append(p(entry.definition, "lexicon-instant-def"));
      if (entry.example) instantDictBox.append(p(`"${entry.example}"`, "lexicon-instant-ex"));
    } else if (loading) {
      instantDictBox.append(p("Looking up English definition…", "tiny"));
    }
    const extrasSlot = div("yd-dict-extras-slot");
    instantDictBox.append(extrasSlot);
    instantDictBox.hidden = false;
    if (!loading) {
      void fetchEnrichedDictionaryExtras(entry?.headword || cleanW).then(ex => {
        if (!ex || !extrasSlot.isConnected) return;
        extrasSlot.replaceChildren();
        const metaChips = div("yd-dict-meta-chips");
        if (ex.freqTier) metaChips.append(el("span", ex.freqTier, "yd-dict-badge"));
        if (ex.syllables) metaChips.append(el("span", `${ex.syllables} syllables`, "yd-dict-badge"));
        if (metaChips.childNodes.length) extrasSlot.append(metaChips);
        if (ex.collocations?.length) extrasSlot.append(p(`🔗 Collocations: ${ex.collocations.join(" · ")}`, "tiny yd-dict-colloc"));
        if (ex.synonyms?.length) extrasSlot.append(p(`≈ Synonyms: ${ex.synonyms.join(", ")}`, "tiny yd-dict-syn"));
        if (ex.sentences?.length) extrasSlot.append(p(`💬 "${ex.sentences[0]}"`, "tiny yd-dict-tatoeba"));
      });
    }
  };
  const triggerInstantDict = (rawQ) => {
    if (lexiconDrawerDictTimer) { clearTimeout(lexiconDrawerDictTimer); lexiconDrawerDictTimer = null; }
    const cleanW = String(rawQ || "").trim();
    if (!cleanW || !/^[a-zA-Z][a-zA-Z' -]{1,36}$/.test(cleanW) || cleanW.split(/\s+/).length > 2) {
      instantDictBox.hidden = true;
      instantDictBox.replaceChildren();
      return;
    }
    recordLexiconRecentQuery(cleanW);
    const cached = readCachedEnglishDictionary(cleanW);
    if (cached && cached.definition) {
      renderInstantDictEntry(cleanW, cached, false);
      return;
    }
    renderInstantDictEntry(cleanW, null, true);
    const seq = ++drawerDictSeq;
    lexiconDrawerDictTimer = setTimeout(() => {
      void fetchEnglishDictionaryEntry(cleanW).then(entry => {
        if (seq !== drawerDictSeq || !lexiconDrawerOpen || !instantDictBox.isConnected) return;
        if (entry && entry.definition) renderInstantDictEntry(cleanW, entry, false);
        else renderInstantDictEntry(cleanW, null, false);
      });
    }, 240);
  };
  const listBox = div("lexicon-results-list");
  const updateList = q => {
    triggerInstantDict(q);
    lexiconQuery = q;
    listBox.replaceChildren();
    const hits = lookupOfflineLexicon(q, {
      items: data.items || [],
      vocabularyPractice: data.dailyPack?.vocabularyPractice || [],
      originalWordArchive: data.dailyPack?.originalWordArchive || []
    });
    if (!hits.length) {
      if (q.trim().length >= 2) listBox.append(p("Not in local pack. Tap '🤖 AI English Lookup' above for a full English definition and examples.", "tiny"));
      return;
    }
    hits.forEach(entry => {
      const card = div("lexicon-hit-card");
      const titleRow = div("journey-flow-top");
      titleRow.append(h("strong", entry.headword), btn("🔊 Play", () => speakEnglish(entry.headword), "btn ghost small-btn"));
      card.append(titleRow);
      if (entry.senseEn) card.append(p(entry.senseEn, "tiny"));
      if (entry.example) card.append(p(`Example: ${entry.example}`, "hint"));
      const foot = div("journey-flow-top");
      foot.append(el("span", `${entry.source} · ${entry.status}`, "chip tiny"));
      const matchedItem = (data.items || []).find(i => i.kind === "word" && normalized(i.target) === normalized(entry.headword));
      if (matchedItem && matchedItem.status !== "N") {
        foot.append(btn("Mark for Review", () => {
          matchedItem.status = "V";
          matchedItem.dueAt = new Date().toISOString();
          data.manualReviewMarks = [...(data.manualReviewMarks || []).filter(m => m.word !== matchedItem.target), { word: matchedItem.target, itemId: matchedItem.id, markedAt: new Date().toISOString(), packId: data.dailyPack?.packId || null, source: "ai_lexicon_lookup" }];
          if (save()) { notify(`Added '${matchedItem.target}' to review queue and synced to Battle Report.`); updateList(lexiconQuery); }
        }, "btn ghost small-btn"));
      }
      card.append(foot);
      listBox.append(card);
    });
  };
  input.addEventListener("input", () => updateList(input.value));
  const quickWords = getCurrentContextLookupWords();
  const quickStrip = div("lexicon-quick-chips");
  if (quickWords.length) {
    quickStrip.append(el("span", "Current item words (tap to look up):", "tiny"));
    for (const qw of quickWords) {
      const chip = el("button", qw, "badge complex-word-chip");
      chip.type = "button";
      chip.addEventListener("click", () => {
        input.value = qw;
        lexiconQuery = qw;
        aiDictReplyText = "";
        updateList(qw);
        void runAiLookup();
      });
      quickStrip.append(chip);
    }
  }
  const inputRow = div("lexicon-input-row");
  inputRow.append(input, btn("Clear", () => { input.value = ""; lexiconQuery = ""; aiDictReplyText = ""; renderAiOut(); updateList(""); input.focus(); }, "btn ghost small-btn"));
  const recentStrip = div("yd-lexicon-recent-strip");
  if (lexiconRecentQueries.length) {
    const recLabel = el("span", "Recent:", "tiny subtle yd-lexicon-recent-label");
    recentStrip.append(recLabel);
    for (const rq of lexiconRecentQueries) {
      const rChip = el("button", rq, "yd-lexicon-recent-chip");
      rChip.type = "button";
      rChip.addEventListener("click", () => {
        input.value = rq;
        lexiconQuery = rq;
        aiDictReplyText = "";
        updateList(rq);
        void runAiLookup();
      });
      recentStrip.append(rChip);
    }
    const clearRec = el("button", "Clear", "yd-lexicon-recent-clear");
    clearRec.type = "button";
    clearRec.addEventListener("click", () => { lexiconRecentQueries = []; render(); });
    recentStrip.append(clearRec);
  }
  panel.append(head, quickWords.length ? quickStrip : el("span", ""), lexiconRecentQueries.length ? recentStrip : el("span", ""), inputRow, actionRow, instantDictBox, aiOut, listBox);
  updateList(lexiconQuery);
  overlay.append(panel);
  return overlay;
}

function renderDictationAssistButton(targetInput, onUpdated = null) {
  const cap = dictationCapability();
  if (!cap.supported) return el("span", "");
  let ctrl = null;
  let active = false;
  const b = btn("🎙️ Voice to English Draft", () => {
    if (active && ctrl) {
      ctrl.stop();
      active = false;
      b.textContent = "🎙️ Voice to English Draft";
      return;
    }
    const baseBefore = String(targetInput.value || "");
    const selStart = Number.isInteger(targetInput.selectionStart) ? targetInput.selectionStart : baseBefore.length;
    const selEnd = Number.isInteger(targetInput.selectionEnd) ? targetInput.selectionEnd : selStart;
    ctrl = createDictationController({
      lang: "en-US",
      onTranscript: spokenDelta => {
        const merged = insertDictationAtCursor(baseBefore, spokenDelta, selStart, selEnd);
        targetInput.value = merged.value;
        try { targetInput.setSelectionRange(merged.caret, merged.caret); } catch {}
        if (typeof onUpdated === "function") onUpdated(merged.value);
      },
      onEnd: () => {
        active = false;
        b.textContent = "🎙️ Voice to English Draft";
      },
      onError: () => {
        active = false;
        b.textContent = "🎙️ Voice to English Draft";
        notify("Browser speech-to-text is unavailable right now. Keep using typing or audio recording.");
      }
    });
    if (ctrl.start("")) {
      active = true;
      b.textContent = "⏹ Stop Dictation";
      notify("Transcribing English draft (input aid only, not a pronunciation score).");
    }
  }, "btn ghost small-btn");
  return b;
}

function renderCultivationHeatmapSvg() {
  const hm = buildCultivationHeatmap(data.sessions || [], { days: 90, now: new Date() });
  const box = section("panel soft v12-heatmap-panel");
  box.append(
    el("div", "90-DAY CULTIVATION PULSE", "eyebrow"),
    h("h2", `90-day active: ${hm.activeDays} days · ${hm.totalMinutes} real min${hm.currentStreak ? ` · ${hm.currentStreak}-day streak` : ""}`),
    p("Every square reflects real foreground active time on this device—no fabricated streaks.", "tiny")
  );
  const cols = 15, cellSize = 14, gap = 4;
  const rows = Math.ceil(hm.cells.length / cols);
  const width = cols * (cellSize + gap) + 8;
  const height = rows * (cellSize + gap) + 8;
  const fills = ["#e7e5e4", "#bbf7d0", "#4ade80", "#16a34a", "#14532d"];
  const rects = hm.cells.map((cell, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 4 + col * (cellSize + gap);
    const y = 4 + row * (cellSize + gap);
    const fill = fills[cell.level] || fills[0];
    return `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="3" fill="${fill}"><title>${cell.date}: ${cell.minutes} min</title></rect>`;
  }).join("");
  const wrap = div("svg-viz-wrap");
  wrap.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="90-day study heatmap">${rects}</svg>`;
  box.append(wrap);
  return box;
}

function renderFsrsForecastPanel() {
  const fc = buildFsrsForecast(data.attempts || [], data.items || [], { horizonDays: 7, now: new Date() });
  const box = section("panel soft v12-forecast-panel");
  box.append(
    el("div", "FSRS 7-DAY RETENTION RADAR", "eyebrow"),
    h("h2", `Tracking ${fc.trackedCards} independent recall cards · Avg stability ${fc.avgStabilityDays} days`),
    p("Counts independent recalls only (tap choices and hinted answers excluded). Taller bars mean more cards due.", "tiny")
  );
  const maxVal = Math.max(1, ...fc.dailyBuckets.map(b => b.dueCount));
  const w = 420, hSvg = 140, barW = 36, padL = 24, padB = 28;
  const bars = fc.dailyBuckets.map((b, i) => {
    const x = padL + i * 54;
    const barH = Math.max(4, Math.round((b.dueCount / maxVal) * 84));
    const y = hSvg - padB - barH;
    const fill = i === 0 && b.dueCount > 0 ? "#d97706" : "#1e3a5f";
    return `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="5" fill="${fill}"/><text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" font-size="11" fill="currentColor">${b.dueCount}</text><text x="${x + barW / 2}" y="${hSvg - 8}" text-anchor="middle" font-size="10" fill="currentColor">${b.label}</text>`;
  }).join("");
  const wrap = div("svg-viz-wrap");
  wrap.innerHTML = `<svg viewBox="0 0 ${w} ${hSvg}" width="100%" role="img" aria-label="7-day FSRS review forecast">${bars}</svg>`;
  box.append(wrap);
  if (fc.topRiskCards.length) {
    const riskList = div("risk-card-chips");
    fc.topRiskCards.slice(0, 8).forEach(rc => {
      riskList.append(el("span", `${rc.target} (stability ${rc.stabilityDays}d)`, "chip tiny"));
    });
    box.append(p("High-risk cards to review:", "tiny"), riskList, btn("Rescue High-Risk Words", () => startSession("words", { scope: "difficult" }), "btn secondary small-btn"));
  }
  return box;
}

async function pruneHistoricalSpeechCache() {
  if (typeof indexedDB === "undefined") { notify("IndexedDB cleanup is not supported in this environment."); return; }
  try {
    const activePackId = data.dailyPack?.packId || "";
    const res = await pruneOldPackSpeechClips(activePackId);
    notify(res.deleted
      ? `Cleaned ${res.deleted} old pack cache file(s) (preserved ${res.preserved} personal MP3s, radio tracks, current pack audio, and other files).`
      : `No old pack cache files to clean (preserved ${res.preserved} local audio files).`);
  } catch {
    notify("Old audio cleanup unavailable; your study data is unaffected.");
  }
}

if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistration?.().then(reg => {
    if (!reg) return;
    if (reg.waiting) { swWaitingWorker = reg.waiting; render(); }
    reg.addEventListener("updatefound", () => {
      const installing = reg.installing;
      if (!installing) return;
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed" && navigator.serviceWorker.controller) {
          swWaitingWorker = installing;
          render();
        }
      });
    });
  }).catch(() => {});
}

let lastAutoPlayedKey = "";
let vocabMistakeDrawerOpen = false;
function isVocabMastered(word = '') {
  const k = String(word || '').trim().toLowerCase();
  return Boolean(k && Array.isArray(data?.masteredVocabWords) && data.masteredVocabWords.includes(k));
}
function toggleVocabMastered(word = '') {
  const k = String(word || '').trim().toLowerCase();
  if (!k) return false;
  if (!Array.isArray(data.masteredVocabWords)) data.masteredVocabWords = [];
  const idx = data.masteredVocabWords.indexOf(k);
  if (idx >= 0) { data.masteredVocabWords.splice(idx, 1); return false; }
  data.masteredVocabWords.push(k);
  return true;
}
function isVocabAutoPronounceOn() { return data?.settings?.vocabAutoPronounce !== false && !data?.settings?.quietCommuteMode; }
function triggerVocabAutoPronounce(key, text, audioUrl = "", segments = null) {
  if (!isVocabAutoPronounceOn() || !key || !text || lastAutoPlayedKey === key) return;
  lastAutoPlayedKey = key;
  setTimeout(() => {
    if (audioUrl) playReferenceAudio(audioUrl, text);
    else speakNaturalOrDevice(text, Array.isArray(segments) && segments.length ? segments : null, { silentMissing: true });
  }, 70);
}
function triggerAutoPlayIfEnabled(key, text, audioUrl = "") {
  if (!data?.settings?.autoPlayAudio || isSilentCommuteOn() || (page === 'practice' && data.activeSession && !data.activeSession.running) || !key || lastAutoPlayedKey === key) return;
  lastAutoPlayedKey = key;
  const cleanTitle = String(text || key).replace(/\s+/g, ' ').trim().slice(0, 48) || String(key);
  registerMediaSession({ title: `${data.dailyPack?.title || "YanDao"} · ${cleanTitle}`, artist: 'YanDao Offline Voice', onPlay: () => audioUrl ? playReferenceAudio(audioUrl, text) : speakEnglish(text), onPause: () => { stopSpeech(); stopActiveAudio(); } });
  setTimeout(() => {
    if (audioUrl) playReferenceAudio(audioUrl, text);
    else if (text) speakNaturalOrDevice(text, null, { silentMissing: true });
  }, 60);
}
let vocabToolsDrawerOpen = false;
let stageReportDrawerOpen = false;
function renderJourneyFlowRibbon(activeStage = "") {
  ensureVocabularyInActiveJourney();
  const j = data?.dailyJourney;
  if (!j || j.finishedAt || !Array.isArray(j.steps) || !j.steps.length) return el("span", "");
  const bar = section("journey-flow-ribbon compact-cockpit-ribbon");
  const topRow = div("journey-flow-top");
  const titleSpan = el("span", "ONE-FLOW JOURNEY", "eyebrow journey-eyebrow-compact");
  const autoPlayBtn = btn(
    data.settings?.autoPlayAudio ? "🎧 Audio: On" : "🔇 Audio: Off",
    () => {
      data.settings.autoPlayAudio = !data.settings.autoPlayAudio;
      lastAutoPlayedKey = "";
      if (save()) render();
    },
    data.settings?.autoPlayAudio ? "btn secondary small-btn cockpit-util-btn" : "btn ghost small-btn cockpit-util-btn"
  );
  autoPlayBtn.title = data.settings?.autoPlayAudio ? "Auto-play audio on next card: On" : "Auto-play audio on next card: Off";
  const saveBadge = el("span", "🔒 Auto-Saved", "chip tiny journey-save-chip");
  topRow.append(titleSpan, div("journey-flow-controls"));
  const lexBtn = makeAiLookupTriggerButton('btn ghost small-btn cockpit-util-btn');
  const zenBtn = btn(zenFocusMode ? '🧘 Exit Zen' : '🧘 Zen', toggleZenFocusMode, 'btn ghost small-btn cockpit-util-btn');
  const liveTimerChip = el("span", `⏱ ${fmtTime(journeyElapsedMs())}`, "chip tiny journey-live-timer-chip");
  liveTimerChip.id = "yd-live-study-timer";
  liveTimerChip.title = "Active study timer (auto-pauses when you leave)";
  const exportableStages = collectExportableStages(data, j);
  const stageExportBtn = btn(
    stageReportDrawerOpen ? '📤 Hide Report' : (exportableStages.length ? `📤 Stage Reports (${exportableStages.length})` : '📤 Stage Report'),
    () => {
      if (!exportableStages.length) {
        exportStageCheckpointHandover(activeStage || journeyStage());
        return;
      }
      stageReportDrawerOpen = !stageReportDrawerOpen;
      render();
    },
    stageReportDrawerOpen ? 'btn secondary small-btn cockpit-util-btn' : 'btn ghost small-btn cockpit-util-btn'
  );
  stageExportBtn.title = "Expand finished or active stages to export a single-stage Battle Report without interrupting today's flow";
  topRow.lastChild.append(liveTimerChip, stageExportBtn, autoPlayBtn, lexBtn, zenBtn, saveBadge);
  const pills = div("journey-flow-pills");
  pills.setAttribute("role", "tablist");
  j.steps.forEach((step, idx) => {
    const isDone = (j.completed || []).some(c => c.stage === step && (c.status === "completed" || c.status === "partial"));
    const isCurrent = step === activeStage || idx === j.index;
    const pill = btn(
      `${isDone ? "✓ " : `${idx + 1}. `}${JOURNEY_LABELS[step] || step}`,
      () => {
        if (isDone) {
          stageReportDrawerOpen = true;
          notify(`'${JOURNEY_LABELS[step] || step}' complete! Export its stage ZIP or copy the report below.`);
          render();
          return;
        }
        if (j.index !== idx || step !== activeStage) {
          if (data.activeSession && data.activeSession.journeyId === j.id) {
            pauseSession();
            data.activeSession = null;
          }
          j.index = idx;
          if (save()) beginJourneyStage();
        }
      },
      `journey-flow-pill${isCurrent ? " is-active" : isDone ? " is-done" : ""}`
    );
    pill.setAttribute("role", "tab");
    pill.setAttribute("aria-selected", isCurrent ? "true" : "false");
    pills.append(pill);
  });
  topRow.lastChild.insertBefore(btn('🎧 Recap', () => launchJourneyAudioRecap(), 'btn ghost small-btn cockpit-util-btn'), autoPlayBtn);
  bar.append(topRow, pills);
  if (stageReportDrawerOpen) {
    const drawer = div("ribbon-stage-report-drawer");
    const strip = createStageCheckpointStrip({
      stages: exportableStages,
      onExportZip: (stageKey) => exportStageCheckpointHandover(stageKey),
      onCopyMarkdown: (stageKey) => copyStageCheckpointMarkdown(stageKey),
    });
    if (strip) {
      drawer.append(strip);
    } else {
      drawer.append(
        p("No finished stages yet—you can still export a snapshot of the current stage:", "tiny"),
        btn(`📤 Export '${JOURNEY_LABELS[activeStage || journeyStage()] || "Current Stage"}' Report`, () => exportStageCheckpointHandover(activeStage || journeyStage()), "btn secondary small-btn")
      );
    }
    bar.append(drawer);
  }
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      const act = pills.querySelector(".journey-flow-pill.is-active");
      if (act && pills) {
        const targetLeft = Math.max(0, act.offsetLeft - Math.max(0, (pills.clientWidth - act.clientWidth) / 2));
        if (typeof pills.scrollTo === "function") pills.scrollTo({ left: targetLeft, behavior: "auto" });
        else pills.scrollLeft = targetLeft;
      }
    });
  }
  return bar;
}
function renderDiscourseDiagnosticCard(userText, { referenceText = "", targetPhrases = [] } = {}) {
  const cleaned = String(userText || "").trim();
  if (!cleaned) return el("span", "");
  const packTargets = [
    ...(data.dailyPack?.vocabularyPractice || []).map(t => t.target).filter(Boolean),
    ...todayPackItems().filter(i => i.kind === "word").map(i => i.target).filter(Boolean)
  ];
  const diag = analyzeDiscourseAndChunks(cleaned, { referenceText, targetPhrases, packTargets });
  const card = section("discourse-xray-card");
  card.append(
    el("div", "ZERO-HALLUCINATION EXPRESSION X-RAY", "eyebrow"),
    h("h4", `Stats: ${diag.wordCount} words · ${diag.sentenceCount} sentences · avg ${diag.avgSentenceWords} words/sent · lexical diversity ${Math.round(diag.lexicalDiversity * 100)}%`),
    diag.runOnDetected ? p(diag.runOnSplitHint, "hint") : el("span", ""),
    p(diag.integrityNotice, "tiny")
  );
  const grid = div("cdtl-compare-grid");
  const hitCol = div("cdtl-col cdtl-correct");
  hitCol.append(
    el("div", "Matched Target Chunks & Connectors", "eyebrow"),
    p(diag.targetHits.length ? `Target chunks hit: ${diag.targetHits.join(" · ")}` : "Prompt target chunks: none detected yet", "tiny"),
    p(diag.packHits.length ? `Today's pack words reused: ${diag.packHits.join(" · ")}` : "Today's vocab reuse: try weaving in today's new words", "tiny"),
    p(diag.cohesionUsed.length ? `Connectors (${diag.cohesionCategoryCount} types): ${diag.cohesionUsed.join(" · ")}` : "Discourse connectors: no explicit contrast/cause/example linkers detected", "tiny")
  );
  grid.append(hitCol);
  const upCol = div("cdtl-col cdtl-distractor");
  upCol.append(
    el("div", "Reference Upgrade Anchors to Absorb", "eyebrow"),
    p(diag.targetMissed.length ? `Unused target expressions: ${diag.targetMissed.join(" · ")}` : "All target expressions covered!", "tiny"),
    p(diag.upgradeSuggestions.length ? `Reference upgrade chunks: ${diag.upgradeSuggestions.map(s => s.expression).join(" · ")}` : "Core reference chunks well covered", "tiny")
  );
  grid.append(upCol);
  card.append(grid);
  return card;
}
let migrationNotice='';let selectedReadingId=null;let selectedSpeechId=null;let selectedText='';let selectedParagraphText='';let selectedParagraphIndex=0;let availableVoices=[];let speechVoicesBound=false;let speechQueue=[];let speechQueueIndex=0;let speechPaused=false;
let data=load();
applyTheme();
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  try {
    const _sysThemeMq = window.matchMedia('(prefers-color-scheme: dark)');
    const _onSysThemeChange = () => { if ((data?.settings?.theme || 'system') === 'system') applyTheme(); };
    if (typeof _sysThemeMq.addEventListener === 'function') _sysThemeMq.addEventListener('change', _onSysThemeChange);
    else if (typeof _sysThemeMq.addListener === 'function') _sysThemeMq.addListener(_onSysThemeChange);
  } catch {}
}
radioOfflineOnly = Boolean(data?.settings?.radioOfflineOnly);
function applyRadioPlaybackMode(mode, { persist = true } = {}) {
  radioPlaybackMode = normalizeRadioPlaybackMode(mode);
  radioSingleLoop = radioPlaybackMode === "single_loop";
  radioShuffle = radioPlaybackMode === "shuffle";
  if (persist && data?.settings) {
    data.settings.radioPlaybackMode = radioPlaybackMode;
    save();
  }
}
applyRadioPlaybackMode(data?.settings?.radioPlaybackMode || "auto_next", { persist: false });
// Curate real, neutral US female voices; never expose Apple's novelty character/effect voices.
// This is a display filter, not a claim that the system voices are neural or premium.
function refreshSpeechVoices(){if(!('speechSynthesis'in window))return [];const voices=window.speechSynthesis.getVoices().filter(voice=>voice&&/^en[-_]\w+/i.test(voice.lang||''));availableVoices=voices.sort((a,b)=>{const aUS=/^en[-_]US(?:[-_]|$)/i.test(a.lang||''),bUS=/^en[-_]US(?:[-_]|$)/i.test(b.lang||'');return Number(bUS)-Number(aUS);});return availableVoices;}
function refreshSpeechVoiceUi(){refreshSpeechVoices();}
function initSpeechVoices(){if(!('speechSynthesis'in window))return;refreshSpeechVoices();if(!speechVoicesBound){speechVoicesBound=true;window.speechSynthesis.addEventListener?.('voiceschanged',refreshSpeechVoiceUi);}}
window.addEventListener('pageshow',()=>{initSpeechVoices();refreshSpeechVoiceUi();});
function selectedSpeechVoice(){initSpeechVoices();const saved=data.settings?.speechVoiceURI;if(saved){const exact=availableVoices.find(voice=>speechVoiceKey(voice)===saved);if(exact)return exact;}return availableVoices.find(voice=>/^en[-_]US(?:[-_]|$)/i.test(voice.lang||'')&&voice.localService)||availableVoices.find(voice=>voice.localService)||availableVoices[0]||null;}
function speechVoiceKey(voice){return String(voice.voiceURI||`${voice.name}|${voice.lang}`);}
function speechVoiceLabel(voice){return `${voice.name} (${voice.lang})`;}
function speechChunks(text){const sentences=String(text||'').replace(/\s+/g,' ').trim().match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g)||[];const chunks=[];let current='';for(const sentence of sentences){const next=current?`${current} ${sentence.trim()}`:sentence.trim();if(current&&next.length>280){chunks.push(current);current=sentence.trim();}else current=next;}if(current)chunks.push(current);return chunks.length?chunks:[String(text||'').trim()];}
function playSpeechChunk(){if(!('speechSynthesis'in window)||speechPaused)return;if(speechQueueIndex>=speechQueue.length){speechQueue=[];speechQueueIndex=0;speechPaused=false;syncReadingPlayButtons();return;}const value=speechQueue[speechQueueIndex];const utter=new SpeechSynthesisUtterance(value);const voice=selectedSpeechVoice();utter.lang=voice?.lang||'en-US';if(voice)utter.voice=voice;utter.rate=Math.max(.5,Math.min(1.5,Number(data.settings.speechRate)||.9));utter.onstart=()=>syncReadingPlayButtons();utter.onend=()=>{speechQueueIndex++;playSpeechChunk();};utter.onerror=()=>{speechQueue=[];speechQueueIndex=0;speechPaused=false;syncReadingPlayButtons();notify("Speech playback failed; you can keep studying with text.");};window.speechSynthesis.speak(utter);syncReadingPlayButtons();}
function speakDevice(text){const value=String(text||'').replace(/\*\*([^*\n]{1,80})\*\*/g,'$1').trim();if(!value)return false;if(!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined'){notify("No natural audio for this text, and device TTS is unavailable in this browser.");return false;}stopSpeech();initSpeechVoices();speechQueue=speechChunks(value);speechQueueIndex=0;speechPaused=false;playSpeechChunk();return true;}
async function speakNaturalOrDevice(text,segments=null,{silentMissing=false}={}){const values=Array.isArray(segments)&&segments.length?segments.filter(Boolean):[String(text||'').trim()];if(!values.some(Boolean))return false;stopSpeech();try{naturalSpeechPlayer??=createClipPlayer({getPlaybackRate:()=>Math.max(0.5,Math.min(1.5,Number(data.settings?.speechRate)||1)),onStatus:message=>notify(message),onStateChange:()=>syncReadingPlayButtons()});const result=await naturalSpeechPlayer.speakSegments(values,'af_heart');if(result==='playing'||result==='ready'||result==='paused')return true;if(result==='cancelled')return false;if(result==='missing'&&!silentMissing)notify("No natural voice ready for this passage; switched to device TTS.");}catch(error){if(!silentMissing)notify(`Natural voice failed; switched to device TTS: ${error.message}`);}return speakDevice(values.join(' '));}
let geminiAudioEl=null;let readingGeminiAudioEl=null;let readingAudioUnlocked=false;let geminiPlaybackToken=0;let activeReadingBookmarkId='';const geminiAudioCache=new Map();function putGeminiAudioCache(k,url){if(geminiAudioCache.has(k)){const prev=geminiAudioCache.get(k);if(prev&&prev!==url)try{URL.revokeObjectURL(prev);}catch{}geminiAudioCache.delete(k);}while(geminiAudioCache.size>=60){const oldestKey=geminiAudioCache.keys().next().value;const oldestUrl=geminiAudioCache.get(oldestKey);if(oldestUrl)try{URL.revokeObjectURL(oldestUrl);}catch{}geminiAudioCache.delete(oldestKey);}geminiAudioCache.set(k,url);}function clearGeminiAudioCache(){for(const u of geminiAudioCache.values()){if(u)try{URL.revokeObjectURL(u);}catch{}}geminiAudioCache.clear();}
function ensureReadingGeminiAudio(){if(!readingGeminiAudioEl){readingGeminiAudioEl=new Audio();readingGeminiAudioEl.preload='auto';readingGeminiAudioEl.playsInline=true;try{if('preservesPitch' in readingGeminiAudioEl)readingGeminiAudioEl.preservesPitch=true;else if('webkitPreservesPitch' in readingGeminiAudioEl)readingGeminiAudioEl.webkitPreservesPitch=true;}catch{}readingGeminiAudioEl.setAttribute('playsinline','');readingGeminiAudioEl.setAttribute('webkit-playsinline','');}return readingGeminiAudioEl;}
function unlockReadingGeminiAudio(){try{if(typeof navigator!=='undefined'&&navigator.audioSession&&'type'in navigator.audioSession)navigator.audioSession.type='playback';}catch{}const a=ensureReadingGeminiAudio();if(!readingAudioUnlocked){try{a.src=getSilentWavBlobUrl();const p=a.play();if(p&&typeof p.then==='function')p.then(()=>{readingAudioUnlocked=true;}).catch(()=>{});}catch{}}}
function geminiSpeechChunks(text){const clean=String(text||'').replace(/\s+/g,' ').trim();if(!clean)return [];if(clean.length<=1400)return [clean];const sentences=clean.match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g)||[clean];const chunks=[];let current='';for(const sentence of sentences){const s=sentence.trim();if(!s)continue;const next=current?`${current} ${s}`:s;if(current&&next.length>1400){chunks.push(current);current=s;}else current=next;}if(current)chunks.push(current);return chunks;}
function isSpeechCurrentlyPlaying(){return Boolean((geminiAudioEl&&!geminiAudioEl.paused&&!geminiAudioEl.ended)||naturalSpeechPlayer?.isPlaying?.()||(speechQueue.length>0&&!speechPaused&&typeof window!=="undefined"&&"speechSynthesis"in window&&window.speechSynthesis.speaking));}
function isSpeechCurrentlyPaused(){return Boolean((geminiAudioEl&&geminiAudioEl.paused&&!geminiAudioEl.ended)||naturalSpeechPlayer?.isPaused?.()||(speechQueue.length>0&&speechPaused));}
function syncReadingPlayButtons(){if(typeof document==="undefined")return;const playing=isSpeechCurrentlyPlaying();document.querySelectorAll(".reading-play-toggle").forEach(b=>{b.textContent=playing?"⏸":"▶";b.setAttribute("aria-pressed",playing?"true":"false");b.title=playing?"Pause audio":"Read English passage aloud";});}
function stopGeminiAudio(){geminiPlaybackToken++;readingAudioStatus='';activeReadingBookmarkId='';if(geminiAudioEl){try{geminiAudioEl.onplay=null;geminiAudioEl.onpause=null;geminiAudioEl.onended=null;geminiAudioEl.onerror=null;geminiAudioEl.ontimeupdate=null;geminiAudioEl.onloadedmetadata=null;geminiAudioEl.pause();geminiAudioEl.currentTime=0;}catch{}geminiAudioEl=null;}syncReadingPlayButtons();syncAudioScrubbers();}
function activeTtsVoiceForKey(cfg){return cfg?.ttsEngine==='siliconflow'&&isSiliconFlowTtsReady(cfg)?`sf:${cfg.siliconflowVoice||SILICONFLOW_TTS_DEFAULT_VOICE}`:(cfg?.ttsVoice||'Kore');}
async function evictGeminiAudioCache(cacheKey){if(!cacheKey)return;const oldUrl=geminiAudioCache.get(cacheKey);if(oldUrl)try{URL.revokeObjectURL(oldUrl);}catch{}geminiAudioCache.delete(cacheKey);try{await deletePersistentTtsAudio(cacheKey);}catch{}}
async function fetchGeminiAudioEntry(chunkText,cfg,{bypassCache=false}={}){const voiceTag=activeTtsVoiceForKey(cfg);const cacheKey=makeTtsCacheKey(chunkText,voiceTag);if(bypassCache){await evictGeminiAudioCache(cacheKey);}else{if(geminiAudioCache.has(cacheKey))return {url:geminiAudioCache.get(cacheKey),fromCache:true,modelUsed:'memory',cacheKey};const persisted=await readPersistentTtsAudio(cacheKey);if(persisted?.blob&&Number(persisted.blob.size||0)>=64){const url=URL.createObjectURL(persisted.blob);putGeminiAudioCache(cacheKey,url);return {url,fromCache:true,modelUsed:persisted.modelUsed||'indexeddb',cacheKey};}}const result=await synthesizeCloudSpeech(chunkText,cfg);recordTtsApiCall(result.modelUsed);const blob=new Blob([result.bytes],{type:result.mimeType||'audio/wav'});writePersistentTtsAudio(cacheKey,{blob,bytes:result.bytes,mimeType:result.mimeType||'audio/wav',modelUsed:result.modelUsed||''}).catch(()=>{});const url=URL.createObjectURL(blob);putGeminiAudioCache(cacheKey,url);return {url,fromCache:false,modelUsed:result.modelUsed||'',cacheKey};}
async function fetchGeminiAudioUrl(chunkText,cfg){const entry=await fetchGeminiAudioEntry(chunkText,cfg);return entry.url;}
async function speakWithGeminiOrFallback(text,{segments=null,silentFallback=false,forceCloud=false,mediaTitle='',useBookmark=null}={}){const isReadingCaller=useBookmark!==null?Boolean(useBookmark):(page==='reading'&&!mediaTitle);const clean=String(text||'').replace(/\s+/g,' ').trim();if(!clean)return false;if(!forceCloud){const segList=Array.isArray(segments)&&segments.length?segments.map(s=>String(s||'').trim()).filter(Boolean):[clean];if(segList.length&&typeof hasLocalSpeechClip==='function'){const hasOffline=await hasLocalSpeechClip(segList[0],'af_heart').catch(()=>false);if(hasOffline){readingAudioStatus="🎧 Pack Offline Voice · 0 Cost";notify("🎧 Instant built-in offline voice (0 cost, clean audio)");return speakNaturalOrDevice(clean,segList,{silentMissing:true});}}}const cfg=loadAiConfig();if(!isCloudTtsReady(cfg)){if(!silentFallback)notify("No cloud voice API key configured; using local TTS.");return speakNaturalOrDevice(clean,segments);}stopSpeech();unlockReadingGeminiAudio();const token=++geminiPlaybackToken;const chunks=geminiSpeechChunks(clean);if(!chunks.length)return false;try{const firstKey=makeTtsCacheKey(chunks[0],activeTtsVoiceForKey(cfg));const firstCached=geminiAudioCache.has(firstKey)||await hasPersistentTtsAudio(firstKey);readingAudioStatus=firstCached?"💾 Local Cache · 0 Cost":"⏳ First synthesis takes ~5–12s, then cached permanently…";notify(firstCached?"🔊 Playing cached Gemini voice…":"⏳ Synthesizing full passage (~5–12s), then cached permanently on this device.");if(page==='reading')render();let nextPromise=fetchGeminiAudioEntry(chunks[0],cfg);const audio=ensureReadingGeminiAudio();for(let i=0;i<chunks.length;i++){if(token!==geminiPlaybackToken)return false;const entry=await nextPromise;if(token!==geminiPlaybackToken||!entry?.url)return false;const usage=getDailyTtsUsage();readingAudioStatus=entry.fromCache?"💾 Local Cache · 0 Cost":`✨ Cached permanently · ${usage.count} calls today`;if(i+1<chunks.length)nextPromise=fetchGeminiAudioEntry(chunks[i+1],cfg).catch(()=>null);await new Promise((resolve,reject)=>{const rate=Math.max(0.75,Math.min(1.25,Number(data.settings.speechRate)||1));const startOn=(elA,allowFresh)=>{elA.onplay=null;elA.onpause=null;elA.onended=null;elA.onerror=null;let lastReadBm=0;const readBmId=isReadingCaller?('reading:'+(selectedReadingId||firstKey)):'';if(isReadingCaller&&i===0)activeReadingBookmarkId=readBmId;const readSavedPos=(isReadingCaller&&i===0)?loadAudioBookmark(readBmId):0;elA.ontimeupdate=()=>{if(isReadingCaller){syncAudioScrubbers();syncReadingSentenceToAudio(elA);if(i===0&&Date.now()-lastReadBm>3000){lastReadBm=Date.now();saveAudioBookmark(readBmId,elA.currentTime,elA.duration);}}};elA.onloadedmetadata=()=>{if(isReadingCaller&&readSavedPos>3&&Number.isFinite(elA.duration)&&readSavedPos<elA.duration-5){try{elA.currentTime=readSavedPos;}catch{}notify(`🎧 Resumed from ${fmtAudioClock(readSavedPos)}`);}if(isReadingCaller)syncAudioScrubbers();};elA.src=entry.url;elA.playbackRate=rate;geminiAudioEl=elA;registerMediaSession({title:mediaTitle||(isReadingCaller?"Reading Passage Audio":"YanDao Speech Audio"),artist:"YanDao Cloud Voice",album:isReadingCaller?(data.dailyPack?.title||'Reading Chamber'):'Speech Chamber',onPlay:()=>resumeSpeech(),onPause:()=>pauseSpeech()});try{if(typeof navigator!=='undefined'&&navigator.mediaSession?.setActionHandler){navigator.mediaSession.setActionHandler('seekbackward',()=>seekAudioElement(elA,-15));navigator.mediaSession.setActionHandler('seekforward',()=>seekAudioElement(elA,15));navigator.mediaSession.setActionHandler('previoustrack',()=>{try{elA.currentTime=0;}catch{}});navigator.mediaSession.setActionHandler('nexttrack',()=>{try{if(Number.isFinite(elA.duration)&&elA.duration>0)elA.currentTime=Math.max(0,elA.duration-0.05);}catch{}});}}catch{}elA.onplay=()=>{syncReadingPlayButtons();syncAudioScrubbers();if(page==='reading'&&!document.querySelector('.audio-scrubber-bar[data-scrubber-kind="reading"]'))render();};elA.onpause=()=>{syncReadingPlayButtons();syncAudioScrubbers();};elA.onended=()=>{if(isReadingCaller&&i===0&&readBmId)clearAudioBookmark(readBmId);if(geminiAudioEl===elA){geminiAudioEl=null;if(isReadingCaller)activeReadingBookmarkId='';}if(isReadingCaller)syncReadingPlayButtons();resolve();};elA.onerror=()=>{if(allowFresh){startOn(new Audio(),false);}else reject(Error("Audio decode or playback failed"));};elA.play().catch(err=>{if(allowFresh){startOn(new Audio(),false);}else reject(err);});};startOn(audio,true);});}return true;}catch(error){if(token!==geminiPlaybackToken)return false;readingAudioStatus='';stopGeminiAudio();if(!silentFallback)notify(`Gemini voice unavailable; switched to local TTS: ${String(error?.message||error).slice(0,55)}`);return speakNaturalOrDevice(clean,segments,{silentMissing:true});}}
function speakEnglish(text,voiceOverride=null,segments=null){return void speakNaturalOrDevice(text,segments);}
let activeDialogueUtterance=null;
function primeIosSpeechSynthesis(){
  if(typeof window==='undefined'||!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined')return;
  try{
    initSpeechVoices();
    if(typeof window.speechSynthesis.resume==='function')window.speechSynthesis.resume();
    const warm=new SpeechSynthesisUtterance(' ');
    warm.lang='en-US';
    warm.volume=0;
    warm.rate=1;
    activeDialogueUtterance=warm;
    window.speechSynthesis.speak(warm);
  }catch{}
}
function speakDeviceLineAsync(text){
  const value=String(text||'').replace(/\*\*([^*\n]{1,80})\*\*/g,'$1').trim();
  if(!value||typeof window==='undefined'||!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined')return Promise.resolve(false);
  return new Promise(resolve=>{
    let settled=false;
    const finish=ok=>{if(settled)return;settled=true;clearTimeout(guard);if(activeDialogueUtterance===u)activeDialogueUtterance=null;resolve(ok);};
    const estMs=Math.max(4500,Math.min(18000,value.length*110+2500));
    const guard=setTimeout(()=>finish(true),estMs);
    let u=null;
    try{
      initSpeechVoices();
      u=new SpeechSynthesisUtterance(value);
      const voice=typeof selectedSpeechVoice==='function'?selectedSpeechVoice():null;
      u.lang=voice?.lang||'en-US';
      if(voice)u.voice=voice;
      u.rate=Math.max(0.75,Math.min(1.25,Number(data.settings?.speechRate)||0.95));
      u.onend=()=>finish(true);
      u.onerror=()=>finish(false);
      activeDialogueUtterance=u;
      if(typeof window.speechSynthesis.resume==='function')window.speechSynthesis.resume();
      window.speechSynthesis.speak(u);
    }catch{finish(false);}
  });
}
async function speakDialogueSequence(lines=[],onLineStart=null,isCancelledFn=null){
  const list=Array.from(lines||[]).map(x=>String(x||'').trim()).filter(Boolean);
  if(!list.length)return false;
  stopSpeech();
  primeIosSpeechSynthesis();
  const myToken=++dialogueSeqToken;
  const cancelled=()=>myToken!==dialogueSeqToken||(typeof isCancelledFn==='function'&&isCancelledFn());
  for(let i=0;i<list.length;i++){
    if(cancelled())return false;
    if(typeof onLineStart==='function')onLineStart(i);
    notify(`🔊 Playing dialogue line ${i+1} / ${list.length}`);
    let playedLocal=false;
    try{
      const hasClip=typeof hasLocalSpeechClip==='function'?await hasLocalSpeechClip(list[i],'af_heart').catch(()=>false):false;
      if(cancelled())return false;
      if(hasClip){
        naturalSpeechPlayer??=createClipPlayer({getPlaybackRate:()=>Math.max(0.5,Math.min(1.5,Number(data.settings?.speechRate)||1)),onStatus:()=>{},onStateChange:()=>syncReadingPlayButtons()});
        const res=await naturalSpeechPlayer.speakSegments([list[i]],'af_heart');
        if(res==='cancelled'||cancelled())return false;
        if(res==='playing'||res==='paused')playedLocal=true;
      }
    }catch{}
    if(!playedLocal){
      if(cancelled())return false;
      await speakDeviceLineAsync(list[i]);
    }
    if(cancelled())return false;
    if(i<list.length-1)await new Promise(r=>setTimeout(r,260));
  }
  return true;
}
function pauseSpeech(){if(geminiAudioEl&&!geminiAudioEl.paused){if(activeReadingBookmarkId&&Number.isFinite(geminiAudioEl.currentTime))saveAudioBookmark(activeReadingBookmarkId,geminiAudioEl.currentTime,geminiAudioEl.duration);try{geminiAudioEl.pause();}catch{}}naturalSpeechPlayer?.pause();if('speechSynthesis'in window){speechPaused=true;window.speechSynthesis.pause();}syncReadingPlayButtons();}
function resumeSpeech(){if(geminiAudioEl&&geminiAudioEl.paused){geminiAudioEl.play().then(()=>syncReadingPlayButtons()).catch(()=>{});return;}naturalSpeechPlayer?.resume();if('speechSynthesis'in window){speechPaused=false;window.speechSynthesis.resume();if(!window.speechSynthesis.speaking&&speechQueueIndex<speechQueue.length)playSpeechChunk();}syncReadingPlayButtons();}
function emptyData(){return {version:VERSION,items:[],attempts:[],sessions:[],reports:[],readings:[],speeches:[],speechAttempts:[],speechProgress:{},speechTransferAttempts:[],speechTransferHints:{},readingMarks:[],readingChecks:[],readingRetellingAttempts:[],readingScrollProgress:{},weaknesses:[],transferAttempts:[],listeningDiagnosticAttempts:[],vocabularyAttempts:[],dailyPack:null,dailyJourney:null,paperStoryPractice:null,dualChannelBridge:null,streamAQueue:[],mutedWordsUntil:{},packHistory:[],activeSession:null,settings:{duration:40,speechRate:0.9,theme:'system',chineseHints:false,onboardingSeen:false,retryAfterError:true,newLimit:10,reviewLimit:20}};}
function load(){
  try{
    const raw=localStorage.getItem(STORE);
    if(raw){
      const obj=JSON.parse(raw);const safe=migrateBackupPayload(obj);
      if(obj.activeSession && typeof obj.activeSession==='object' && Array.isArray(obj.activeSession.queue)) safe.activeSession={...obj.activeSession,running:false,lastTick:null};
      safe.settings={retryAfterError:true,newLimit:10,reviewLimit:20,...safe.settings};safe.readings=safe.readings||[];safe.speeches=safe.speeches||[];safe.speechAttempts=safe.speechAttempts||[];safe.speechProgress=safe.speechProgress||{};safe.speechTransferAttempts=safe.speechTransferAttempts||[];safe.speechTransferHints=safe.speechTransferHints||{};safe.readingMarks=mergeReadingMarks(safe.readingMarks||[]);safe.readingChecks=safe.readingChecks||[];safe.weaknesses=mergeWeaknesses(safe.weaknesses||[],[]);safe.transferAttempts=mergeTransferAttempts(safe.transferAttempts||[],[]);safe.packHistory=(safe.packHistory||[]).slice(-10).map(slimPackHistoryEntry).filter(Boolean);if(safe.dailyPack){safe.dailyPack=hydrateDailyPackVocab(safe.dailyPack);if(safe.dailyPack.sourcePack)safe.dailyPack={...safe.dailyPack,sourcePack:null};}safe.dailyJourney=safe.dailyJourney||null;safe.paperStoryPractice=safe.paperStoryPractice||null;safe.dualChannelBridge=safe.dualChannelBridge||null;safe.streamAQueue=Array.isArray(safe.streamAQueue)?safe.streamAQueue:[];safe.mutedWordsUntil=(safe.mutedWordsUntil&&typeof safe.mutedWordsUntil==='object')?safe.mutedWordsUntil:{};lastPersistedRaw=JSON.stringify(safe);
      return safe;
    }
  }catch(err){console.warn('Saved V2 data unavailable:',err);}
  try{
    const legacyRaw=localStorage.getItem(LEGACY_STORE);
    if(legacyRaw){
      const migrated=migrateBackupPayload(JSON.parse(legacyRaw));
      migrated.settings={retryAfterError:true,newLimit:10,reviewLimit:20,...migrated.settings};migrated.readings=migrated.readings||[];migrated.readingMarks=mergeReadingMarks(migrated.readingMarks||[]);migrated.weaknesses=mergeWeaknesses(migrated.weaknesses||[],[]);migrated.transferAttempts=mergeTransferAttempts(migrated.transferAttempts||[],[]);migrated.packHistory=migrated.packHistory||[];migrated.dailyJourney=migrated.dailyJourney||null;migrated.paperStoryPractice=migrated.paperStoryPractice||null;migrated.dualChannelBridge=migrated.dualChannelBridge||null;migrated.streamAQueue=Array.isArray(migrated.streamAQueue)?migrated.streamAQueue:[];migrated.mutedWordsUntil=(migrated.mutedWordsUntil&&typeof migrated.mutedWordsUntil==='object')?migrated.mutedWordsUntil:{};
      migrationNotice=`Migrated ${migrated.items.length} cards and ${migrated.attempts.length} legacy records.`;
      lastPersistedRaw=JSON.stringify(migrated);localStorage.setItem(STORE,lastPersistedRaw);
      return migrated;
    }
  }catch(err){console.warn('Legacy data migration unavailable:',err);}
  return emptyData();
}
let draftSaveTimer=null;
function flushDraftSave(){if(draftSaveTimer){clearTimeout(draftSaveTimer);draftSaveTimer=null;save();}}
function scheduleDraftSave(delayMs=450){clearTimeout(draftSaveTimer);draftSaveTimer=setTimeout(()=>{draftSaveTimer=null;save();},delayMs);}
function showStaleConflictDraftDialog(draftSnapshot){if(!draftSnapshot||typeof document==='undefined')return;document.getElementById('conflict-draft-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='conflict-draft-dialog';const closeModal=bindModalDismiss(backdrop);const card=section('switch-dialog');const area=textarea(draftSnapshot,'');area.readOnly=true;area.rows=6;card.append(el('div',"MULTI-TAB CONFLICT GUARD · DRAFT RECOVERY",'eyebrow'),h('h2',"Newer study records exist in another tab"),p("To protect newer progress from being overwritten, this save was blocked. Your unsaved draft is preserved below—copy it with one tap:",'subtle'),field("Unsaved draft on this page",area),lines(btn('Copy Draft',async()=>{try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(draftSnapshot);notify("Draft copied.");}catch{area.focus();area.select();notify("Auto-copy blocked on iOS: draft is selected—tap Copy.");}},'btn primary'),btn('Close',closeModal,'btn ghost')));backdrop.append(card);document.body.append(backdrop);}
function save(){if(draftSaveTimer){clearTimeout(draftSaveTimer);draftSaveTimer=null;}const pendingDraft=String(data?.activeSession?.draft||data?.dailyJourney?.transferDraft||data?.v19?.exactResume?.draftText||'').trim();let result=persistState(localStorage,STORE,{...data,version:VERSION},lastPersistedRaw);let autoCompacted=false;if(!result.ok&&result.conflict!=='stale_tab_revision'&&/quota|exceeded|storage|domexception/i.test(String(result.error||''))){try{localStorage.removeItem('yandao_dict_enrich_v21');}catch{}try{if(localStorage.getItem(STORE))localStorage.removeItem(LEGACY_STORE);}catch{}let compacted=compactStateForStorage({...data,version:VERSION},{aggressive:false});result=persistState(localStorage,STORE,compacted,lastPersistedRaw);if(!result.ok){compacted=compactStateForStorage({...data,version:VERSION},{aggressive:true});result=persistState(localStorage,STORE,compacted,lastPersistedRaw);}if(!result.ok){compacted=compactStateForStorage({...data,version:VERSION},{aggressive:true,emergency:true});result=persistState(localStorage,STORE,compacted,lastPersistedRaw);}if(result.ok){autoCompacted=true;for(const k of ['packHistory','reports','dailyPack','vocabAuditLog','vocabularyAttempts','attempts','sessions','readings','speeches','speechAttempts','speechTransferAttempts','transferAttempts','listeningDiagnosticAttempts','readingChecks','readingRetellingAttempts']){if(compacted[k]!==undefined)data[k]=compacted[k];}}}if(result.ok){lastPersistedRaw=result.serialized;try{const parsed=JSON.parse(result.serialized);if(parsed&&Number.isFinite(Number(parsed.stateRevision)))data.stateRevision=Number(parsed.stateRevision);}catch{}void mirrorStateToIdb(STORE,result.serialized,data).catch(()=>{});if(autoCompacted)notify("🧹 Auto-compacted old history to keep local storage healthy.");return true;}if(result.conflict!=='stale_tab_revision'&&result.serialized){void mirrorStateToIdb(STORE,result.serialized,data).catch(()=>{});}if(result.conflict==='stale_tab_revision'&&pendingDraft){showStaleConflictDraftDialog(pendingDraft);}if(lastPersistedRaw){try{data=migrateBackupPayload(JSON.parse(lastPersistedRaw));}catch{}}notify(`Save failed: ${result.error||"Local storage unavailable"}. Attempted IndexedDB backup—please export a backup now.`);return false;}
function preferredScrollBehavior(){try{return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';}catch{return 'auto';}}
function announceSr(message,priority='polite'){try{const id=priority==='assertive'?'sr-assertive':'sr-polite';const elSr=document.getElementById(id);if(elSr){elSr.textContent='';requestAnimationFrame(()=>{elSr.textContent=String(message||'');});}}catch{}}
function notify(message,opts={}){const n=document.getElementById('notice');if(n){n.textContent=message;n.hidden=false;n.title='Tap to dismiss';n.setAttribute('role','status');n.onclick=()=>{clearTimeout(toastTimer);n.hidden=true;};}announceSr(message,opts?.assertive?'assertive':'polite');clearTimeout(toastTimer);const dur=Math.min(6200,Math.max(3800,3200+String(message||'').length*25));toastTimer=setTimeout(()=>{if(n)n.hidden=true;},dur);}
function applyTheme(){const choice=data?.settings?.theme||'system';const night=choice==='night'||(choice==='system'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=night?'night':'day';const metaTheme=document.querySelector('meta[name="theme-color"]');if(metaTheme)metaTheme.setAttribute('content',night?'#0b0d0e':'#f6f4ef');const metaBar=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(metaBar)metaBar.setAttribute('content',night?'black-translucent':'default');const toggleBtn=document.getElementById('theme-toggle');if(toggleBtn){toggleBtn.setAttribute('aria-pressed',String(night));toggleBtn.title=night?'Switch to Light Mode':'Switch to Night Mode';}}
function setTheme(theme){const previous=data.settings.theme;data.settings.theme=theme;if(!save()){data.settings.theme=previous;return;}applyTheme();render();}
function node(tag,cls='',text=''){return el(tag,text,cls)}
function p(text,cls=''){return el('p',text,cls)}
function h(tag,text,cls=''){return el(tag,text,cls)}
function btn(label,fn,cls='btn',disabled=false){const fullCls=String(label||'').trim().length>=14&&!String(cls||'').includes('is-long-label')?`${cls} is-long-label`:cls;const b=el('button',label,fullCls);b.type='button';b.disabled=disabled;enhanceButtonA11y(b,label);b.addEventListener('click',wrapAsyncClickGuard(fn));return b;}
function div(cls=''){return node('div',cls)}
function section(cls='panel'){const x=div(cls);return x;}
function lines(...nodes){const x=div('actions');x.append(...nodes);return x;}
function field(label,control){const wrap=div('field');const lab=el('label',label);if(!control.id)control.id=`input-${Math.random().toString(36).slice(2)}`;lab.htmlFor=control.id;wrap.append(lab,control);return wrap;}
function optionalImage(asset,alt='',className=''){const image=el('img');image.src=asset.file;image.alt=alt||asset.title;image.className=className;image.loading=asset.id==='09'?'eager':'lazy';image.decoding='async';image.addEventListener('error',()=>{image.remove();});return image;}
function visualPlaceholder(asset){const box=div('visual-placeholder');box.append(el('span',"Ink Scroll",'visual-placeholder-title'),p(`${asset.title} · ${asset.caption}`,'tiny'));return box;}
function visualFrame(asset,{button=false}={}){const frame=button?el('button','','visual-frame visual-frame-button'):div('visual-frame');if(button)frame.type='button';frame.dataset.visualId=asset.id;const image=optionalImage(asset,asset.title);const markLoaded=()=>frame.classList.add('has-image');image.addEventListener('load',markLoaded);frame.append(image,visualPlaceholder(asset));if(image.complete&&image.naturalWidth>0)markLoaded();return frame;}
function showVisualDialog(asset){document.getElementById('visual-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='visual-dialog';const closeModal=bindModalDismiss(backdrop);const card=section('switch-dialog visual-dialog');card.append(el('div',"VISUAL SCROLL",'eyebrow'),h('h2',asset.title),p(asset.caption,'subtle'));const frame=visualFrame(asset);frame.classList.add('visual-dialog-frame');card.append(frame,lines(btn('Close',closeModal,'btn primary')));backdrop.append(card);document.body.append(backdrop);}
function stats(){const active=activeItems(),words=active.filter(x=>x.kind==='word'),sentences=active.filter(x=>x.kind==='sentence');const todayMinutes=homeSummary(data,new Date()).todayMinutes;return {words:words.length,sentences:sentences.length,due:active.filter(x=>isDue(x)).length,weak:active.filter(x=>x.status==='N'||x.status==='V').length,newItems:active.filter(x=>x.status==='UNTESTED').length,reviewed:active.filter(x=>x.attempts>0).length,todayMinutes};}
function statistic(label,value){const box=div('stat');box.append(h('strong',String(value)),el('span',label));return box;}
function navActive(){const navPage=['readingVocabulary','library','settings','companion'].includes(page)?'more':['reports','summary'].includes(page)?'progress':['speech','vocabulary','spelling','practice','transfer','complexLab','flexible','comicTheater','storyPractice'].includes(page)?'home':page;document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===navPage);b.setAttribute('aria-current',b.dataset.page===navPage?'page':'false');});}
function ensureActiveStudyTimerForPage(targetPage){
  if(typeof document!=='undefined'&&document.hidden)return;
  if(!isStudyActivePage(targetPage))return;
  const now=Date.now();
  const j=data.dailyJourney&&!data.dailyJourney.finishedAt?data.dailyJourney:null;
  if(targetPage==='vocabulary'&&j){if(!j.vocabularyRunning){j.vocabularyRunning=true;j.vocabularyLastTick=now;}}
  else if(targetPage==='reading'&&j){if(!j.readingRunning&&!j.readingUserPaused){j.readingRunning=true;j.readingLastTick=now;}}
  else if(targetPage==='speech'&&j){if(!j.speechRunning){j.speechRunning=true;j.speechLastTick=now;}}
  else if(targetPage==='transfer'&&j){if(!j.transferRunning){j.transferRunning=true;j.transferLastTick=now;}}
  else if(targetPage==='practice'&&data.activeSession){if(!data.activeSession.running&&!data.activeSession.userPaused){data.activeSession.running=true;data.activeSession.lastTick=now;}}
  else if(targetPage==='storyPractice'&&data.paperStoryPractice&&!data.paperStoryPractice.finishedAt){if(!data.paperStoryPractice.running){data.paperStoryPractice.running=true;data.paperStoryPractice.lastTick=now;}}
  else if(['spelling','complexLab','companion','flexible','comicTheater'].includes(targetPage)){if(!generalStudyLastTick)generalStudyLastTick=now;}
}
function accrueGeneralStudyPage(){
  if(typeof document!=='undefined'&&document.hidden)return;
  if(!['spelling','complexLab','companion','flexible','comicTheater'].includes(page)){generalStudyLastTick=0;return;}
  const now=Date.now();
  if(!generalStudyLastTick){generalStudyLastTick=now;return;}
  const delta=computeSafeTickDeltaMs(generalStudyLastTick,now,5000);
  generalStudyLastTick=now;
  if(!delta)return;
  const j=data.dailyJourney&&!data.dailyJourney.finishedAt?data.dailyJourney:null;
  if(j&&page==='spelling'){
    j.spellingMs=Math.max(0,Number(j.spellingMs)||0)+delta;
    j.spellingActiveByDay=addBjtDailyStudyMs(j.spellingActiveByDay,delta,new Date(now));
    return;
  }
  if(j&&page==='complexLab'){
    j.complexLabMs=Math.max(0,Number(j.complexLabMs)||0)+delta;
    j.complexLabActiveByDay=addBjtDailyStudyMs(j.complexLabActiveByDay,delta,new Date(now));
    return;
  }
  if(j&&page==='flexible'){
    j.flexibleMs=Math.max(0,Number(j.flexibleMs)||0)+delta;
    j.flexibleActiveByDay=addBjtDailyStudyMs(j.flexibleActiveByDay,delta,new Date(now));
    return;
  }
  if(j&&page==='comicTheater'){
    j.comicTheaterMs=Math.max(0,Number(j.comicTheaterMs)||0)+delta;
    j.comicTheaterActiveByDay=addBjtDailyStudyMs(j.comicTheaterActiveByDay,delta,new Date(now));
    return;
  }
  data.studyTimeByDay=addBjtDailyStudyMs(data.studyTimeByDay,delta,new Date(now));
}
function clearAllStageTimers(){if(speech432Timer){clearInterval(speech432Timer);speech432Timer=null;}speech432Running=false;if(speechPlanTimer){clearInterval(speechPlanTimer);speechPlanTimer=null;}speechPlanActive=false;if(stageGateRestTimer){clearInterval(stageGateRestTimer);stageGateRestTimer=null;}clearComicPlanTimer();if(companionTimerId){clearInterval(companionTimerId);companionTimerId=null;companionTimerRunning=false;}if(companionMicroTimerId){clearInterval(companionMicroTimerId);companionMicroTimerId=null;companionMicroTimerRunning=false;}}
function setPage(which){if(radioTimer){clearTimeout(radioTimer);radioTimer=null;}clearRetrievalPauseCountdown();clearRadioSilenceConsolidation();if(lexiconDrawerOpen){if(lexiconDrawerDictTimer){clearTimeout(lexiconDrawerDictTimer);lexiconDrawerDictTimer=null;}invalidateAiDictRequest();lexiconDrawerOpen=false;}clearAllStageTimers();stopActiveRecording({renderAfter:false});if(companionTimerId){clearInterval(companionTimerId);companionTimerId=null;companionTimerRunning=false;}if(companionMicroTimerId){clearInterval(companionMicroTimerId);companionMicroTimerId=null;companionMicroTimerRunning=false;}if(stageGateRestTimer){clearInterval(stageGateRestTimer);stageGateRestTimer=null;}if(radioPlaying){if(radioPlayStartAt){radioSessionLog.activeMs+=Math.min(1800000,Math.max(0,Date.now()-radioPlayStartAt));radioPlayStartAt=0;}radioPlaying=false;}radioPaused=false;radioAudioStatus='';readingAudioStatus='';activeReadingBookmarkId='';clearReadingPopoverGuard();if(readingPopoverState){readingPopoverLookupSeq++;readingPopoverState=null;}if(_scrollSaveTimer){clearTimeout(_scrollSaveTimer);_scrollSaveTimer=null;}if(page==='reading'&&which!=='reading'&&window.__ydReadScroll){window.removeEventListener('scroll',window.__ydReadScroll);window.__ydReadScroll=null;}if(page==='vocabulary'&&which!=='vocabulary'){clearVocabFastAdvance();pauseJourneyVocabulary();}if(page==='reading'&&which!=='reading')pauseJourneyReading();if(page==='speech'&&which!=='speech'){stopSpeech432Countdown();if(speechPlanTimer){clearInterval(speechPlanTimer);speechPlanTimer=null;}speechPlanActive=false;pauseJourneySpeech();}if(page==='transfer'&&which!=='transfer'&&data.dailyJourney?.transferRunning){accrueTransfer({allowHiddenFlush:true});data.dailyJourney.transferRunning=false;data.dailyJourney.transferLastTick=null;save();}if(page==='storyPractice'&&which!=='storyPractice'&&data.paperStoryPractice?.running){accruePaperStory({allowHiddenFlush:true});data.paperStoryPractice.running=false;data.paperStoryPractice.lastTick=null;save();}if(page==='comicTheater'&&which!=='comicTheater'){clearComicPlanTimer();if(comicTheaterSession)comicTheaterSession.planningRunning=false;}if(['spelling','complexLab','companion','flexible','comicTheater'].includes(page)&&which!==page){accrueGeneralStudyPage();}if(data.activeSession&&which!=='practice'&&page==='practice') pauseSession();stopSpeech();stopActiveAudio();stopLocalAudio();page=which;if(['spelling','complexLab','companion','flexible','comicTheater'].includes(which))generalStudyLastTick=Date.now();else generalStudyLastTick=0;ensureActiveStudyTimerForPage(which);render();if(which==='reading'){readingScrollGuardUntil=Date.now()+800;}window.scrollTo({top:0,behavior:'instant'});}
function renderError(error){
  console.error('English Cultivation render failed:',error);
  const box=section('panel error-state');
  box.append(el('div',"RECOVERABLE ERROR",'eyebrow'),h('h1',"Unable to display the current item"),p("Your study history is safe. Return to Overview or restore the current pack's transfer tasks.",'subtle'));
  box.append(lines(btn('Back to Overview',()=>{page='home';render();},'btn primary'),btn('Resume Session',recoverCurrentJourney,'btn secondary')));
  app.append(box);
}
let previouslyRenderedPage=null;
let lastInteractionTarget=null;
// Capture the action before its button is removed by a same-page re-render.
document.addEventListener('click',event=>{if(app.contains(event.target))lastInteractionTarget=event.target;},true);
let pwaUpdateReady = false;
let pwaUpdateReloading = false;
function applyPendingPwaUpdate() {
  try { save(); } catch {}
  if (swWaitingWorker && typeof swWaitingWorker.postMessage === 'function') {
    pwaUpdateReloading = true;
    try { swWaitingWorker.postMessage({ type: 'SKIP_WAITING' }); } catch {}
    setTimeout(() => { try { location.reload(); } catch {} }, 600);
    return;
  }
  try { location.reload(); } catch {}
}
function renderPwaUpdateBanner() {
  if (!pwaUpdateReady && !swWaitingWorker) return el('span', '');
  const bar = div('pwa-update-banner');
  bar.append(
    el('span', '✨ New version ready — tap to update (progress & audio stay safe)', 'tiny'),
    btn('Update Now', applyPendingPwaUpdate, 'btn primary small-btn')
  );
  return bar;
}
try{if(typeof navigator!=='undefined'&&navigator.storage?.persist){navigator.storage.persist().catch(()=>{});}}catch{}
function render(){if(typeof document!=='undefined'&&document.body&&page!=='reading'){document.body.classList.remove('pure-book-mode','sentence-focus-mode','reading-night-surface');}if(zenFocusMode&&!['vocabulary','spelling','reading','practice','speech','complexLab','transfer'].includes(page)){zenFocusMode=false;if(typeof document!=='undefined')document.documentElement.classList.remove('zen-focus-mode');}
  if(page==='training')page='home';
  const samePage=previouslyRenderedPage===page;
  const target=app.contains(lastInteractionTarget)?lastInteractionTarget:document.activeElement;
  const viewport=samePage?captureStableViewport(app,target,window):null;
  const previousMinHeight=app.style.minHeight;
  const prevRadioPanel=app.querySelector('.pocket-radio-panel');
  const prevRadioScroll=prevRadioPanel?prevRadioPanel.scrollTop:0;
  const prevRadioMoreOpen=Boolean(prevRadioPanel?.querySelector('.radio-more-details')?.open);
  // Avoid shrinking the document to zero while replaceChildren removes the old view.
  if(viewport)app.style.minHeight=String(Math.ceil(app.getBoundingClientRect().height))+'px';
  app.replaceChildren();
  const pwaBanner = renderPwaUpdateBanner(); if (pwaBanner && pwaBanner.tagName !== 'SPAN') app.append(pwaBanner);
  try { const _offBar = createOfflineStatusStrip(); if (_offBar) app.append(_offBar); } catch {}
  navActive();
  try{
    if(page==='home')return renderHome();
    if(page==='training')return renderTrainingHub();
    if(page==='more')return renderMore();
    if(page==='settings')return renderSettings();
    if(page==='practice')return renderPractice();
    if(page==='library')return renderLibrary();
    if(page==='reading')return renderReading();
    if(page==='speech')return renderSpeechChamber();
if(page==='complexLab')return renderComplexImitationPage();
    if(page==='comicTheater')return renderComicTheaterStage();
    if(page==='flexible')return renderFlexibleSpotlightStage();
    if(page==='companion')return renderCompanionLab();
    if(page==='readingVocabulary')return renderReadingVocabulary();
    if(page==='storyPractice')return renderPaperStoryPractice();
    if(page==='vocabulary')return renderVocabularyStage();
    if(page==='spelling')return renderSpellingForge();
    if(page==='transfer')return renderTransferChallenge();
    if(page==='transferHub')return renderTransferHub();
    if(page==='transferPractice')return renderTransferPractice();
    if(page==='progress')return renderProgress();
    if(page==='reports')return renderReports();
    if(page==='stageSummary')return renderStageSummary();
    if(page==='summary')return renderSummary();
  }catch(error){renderError(error);}
  finally{
    if(lexiconDrawerOpen){const d=renderOfflineLexiconDrawer();if(d&&d.tagName!=='SPAN')app.append(d);}
    if(radioOpen){const r=renderPocketRadioDrawer();if(r&&r.tagName!=='SPAN'){app.append(r);const np=r.querySelector('.pocket-radio-panel');if(np){const md=np.querySelector('.radio-more-details');if(md&&prevRadioMoreOpen)md.open=true;if(prevRadioScroll)np.scrollTop=prevRadioScroll;}}}
    if(app&&app.children.length===0){page='home';try{renderHome();}catch(e){renderError(e);}}
    enhanceP0Batch1Overlays();
    previouslyRenderedPage=page;
    if(viewport)restoreStableViewport(app,viewport,window);
    app.style.minHeight=previousMinHeight;
    lastInteractionTarget=null;
  }
}
function modeLabel(mode){return mode==='words'?'Words & Chunks':mode==='sentences'?'Sentences':mode==='reading'?'Reading':mode==='journey'?'Daily Session':'Mixed Practice';}
function showGuide(){document.getElementById('guide-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='guide-dialog';const closeModal=bindModalDismiss(backdrop);const card=section('switch-dialog guide-dialog');card.append(el('div',"QUICK GUIDE",'eyebrow'),h('h2',"How Your First Session Works"),p("1. Choose 'Words' for vocabulary and chunks; 'Sentences' for cloze and recall; 'Mixed' combines both.",'subtle'),p("2. For word and sentence cloze, type only the missing word or phrase; type the full sentence for full-sentence recall.",'subtle'),p("3. After checking the answer, rate K (Know), V (Vague), or N (Not yet) to schedule your next review.",'subtle'),p("4. When done, open 'Battle Report' to copy, share, or download your real study evidence.",'subtle'),lines(btn('Got it',closeModal,'btn primary')));backdrop.append(card);document.body.append(backdrop);}

function scopeLabel(scope){return scope==='journey'?"Today's Plan":scope==='today'?"Today's Study":scope==='due'?"Due Reviews":"All Materials";}
function todayPackItems(){const ids=new Set(data.dailyPack?.itemIds||[]);return ids.size?data.items.filter(item=>ids.has(item.id)):data.items.filter(item=>item.packId&&item.packId===data.dailyPack?.packId);}
function paperStorySections(){return (data.dailyPack?.storyPractice?.stories||[]).flatMap(story=>story.sections.map(section=>({...section,storyTitle:story.title,storySource:story.source,storyId:story.id})));}
function paperStoryTasks(section){if(!section)return[];const groups=[['vocabulary','vocabulary'],['cloze','cloze'],['grammar','grammar'],['comprehension','comprehension'],['spokenPhrases','spoken_phrase'],['goldenSentences','golden_sentence'],['retelling','retelling'],['speakingQuestions','speaking'],['writing','writing']];const tasks=[];for(const [key,type] of groups){const rawValues=Array.isArray(section[key])?section[key]:section[key]?[section[key]]:[];const values=type==='spoken_phrase'?rawValues.filter(task=>task.practiceEligible!==false):rawValues;for(const task of values)tasks.push({...task,type});}return tasks;}
function storyTaskLabel(type){return ({vocabulary:'Vocabulary recall',cloze:'Cloze',grammar:'Grammar',comprehension:'Comprehension',spoken_phrase:'Spoken phrase',golden_sentence:'Golden sentence',retelling:'Story retelling',speaking:'IELTS Speaking Part 3',writing:'Writing'}[type]||'Story practice');}
function currentPaperStorySection(){const session=data.paperStoryPractice;if(!session)return null;return paperStorySections().find(section=>section.id===session.sectionId&&section.storyId===session.storyId)||null;}
function startPaperStoryPractice(storyId,sectionId){
  if(data.activeSession){notify("Finish or pause your current session first; paper story practice will not overwrite active work.");return;}
  const section=paperStorySections().find(row=>row.storyId===storyId&&row.id===sectionId);if(!section){notify("Story section not found; existing records unchanged.");return;}
  const prior=data.paperStoryPractice;if(prior&&!prior.finishedAt&&prior.storyId===storyId&&prior.sectionId===sectionId){prior.running=true;prior.lastTick=Date.now();if(save()){page='storyPractice';render();}return;}
  if(prior&&!prior.finishedAt){notify("You already have an unfinished paper story session. Finish or resume it first to avoid overwriting original answers.");page='storyPractice';render();return;}
  const tasks=paperStoryTasks(section);if(!tasks.length){notify("No practice tasks in this section yet.");return;}
  data.paperStoryPractice={id:`paper-story:${data.dailyPack.packId}:${storyId}:${sectionId}:${Date.now()}`,packId:data.dailyPack.packId,storyId,sectionId,startedAt:new Date().toISOString(),activeMs:0,activeByDay:{},lastTick:Date.now(),running:true,index:0,tasks,attempts:[],paperReadAcknowledged:false,finishedAt:null,recordingIds:{},hintEvents:[]};
  if(save()){page='storyPractice';render();}
}
function accruePaperStory({allowHiddenFlush=false}={}){const session=data.paperStoryPractice;if(!session||session.finishedAt||!session.running||page!=='storyPractice')return;const now=Date.now();if(allowHiddenFlush||!document.hidden){const from=session.lastTick||now;session.activeMs=Math.max(0,Number(session.activeMs)||0)+computeSafeTickDeltaMs(from,now,5000);session.activeByDay=addActiveInterval(session.activeByDay,from,now,5000);}session.lastTick=now;}
function storyCurrentTask(){const session=data.paperStoryPractice;return session?.tasks?.[Number(session.index)||0]||null;}
function storyAnswerCheck(task,answer){if(task.type==='vocabulary')return compareWordAnswer(answer,{target:task.target,acceptedAnswers:task.acceptedAnswers,definitionEn:task.definitionEn},{confidence:task.definitionEn?'high':'medium'});if(task.acceptedAnswers?.length||task.target)return compareAnswer(answer,task.referenceAnswer||task.target,{accepted:task.acceptedAnswers||[]});return {status:'unassessed',message:'This response is open-ended and has not been automatically scored.'};}
function recordStoryHint(type){const session=data.paperStoryPractice;if(!session)return;const task=storyCurrentTask();session.hintEvents=[...(session.hintEvents||[]),{taskId:task?.id||null,type,at:new Date().toISOString()}];}
function submitPaperStoryTask(task,answer=''){const session=data.paperStoryPractice;if(!session||session.finishedAt||session.referenceVisible)return;accruePaperStory();const value=String(answer||'').trim();const check=storyAnswerCheck(task,value);const recordingIds=session.recordingIds?.[task.id]||[];const at=new Date().toISOString();session.attempts.push({id:`paper-story-attempt:${session.id}:${task.id}`,sessionId:session.id,packId:session.packId,storyId:session.storyId,sectionId:session.sectionId,taskId:task.id,taskType:task.type,firstAnswer:value,firstSubmittedAt:at,initialCheck:check,hintUsed:Boolean((session.hintEvents||[]).some(row=>row.taskId===task.id)),hintEvents:(session.hintEvents||[]).filter(row=>row.taskId===task.id),referenceViewed:false,referenceViewedAfterSubmit:true,recordingIds,recordingOnly:['retelling','speaking','spoken_phrase'].includes(task.type),rating:null,evidenceType:(session.hintEvents||[]).some(row=>row.taskId===task.id)?'prompted':'independent',sourceReference:task.sourceReference||null,storyBeats:task.storyBeats||[],at});session.referenceVisible=true;session.currentTaskId=task.id;if(save())render();}
function ratePaperStory(rating){const session=data.paperStoryPractice,task=storyCurrentTask();if(!session||!task||!session.referenceVisible)return;accruePaperStory();const row=session.attempts.find(item=>item.taskId===task.id&&item.id===session.attempts.at(-1)?.id)||session.attempts.at(-1);if(!row||row.rating)return;row.rating=rating;row.selfRatedAt=new Date().toISOString();row.evidenceType=row.hintUsed?'prompted':row.evidenceType||'independent';session.index++;session.referenceVisible=false;session.currentTaskId=null;session.hintEvents=(session.hintEvents||[]).filter(item=>item.taskId!==task.id);session.lastTick=Date.now();if(session.index>=session.tasks.length)finishPaperStoryPractice();else if(save())render();}
function finishPaperStoryPractice(){const session=data.paperStoryPractice;if(!session||session.finishedAt)return;accruePaperStory();const section=currentPaperStorySection();const endedAt=new Date().toISOString();const attempts=session.attempts||[];const report={schema_version:1,report_id:`report:${session.id}`,session_id:session.id,created_at:endedAt,started_at:session.startedAt,ended_at:endedAt,active_seconds:Math.round(Number(session.activeMs||0)/1000),mode:'paper_story',pack_id:session.packId,story_id:session.storyId,section_id:session.sectionId,story_title:section?.storyTitle||null,section_title:section?.title||null,paper_read_acknowledged:Boolean(session.paperReadAcknowledged),paper_reading_time_measured:false,source_app:'English Cultivation',app_version:APP_VERSION,sync_status:'NOT_SUBMITTED',mode_breakdown:{words:attempts.filter(x=>x.taskType==='vocabulary').length,sentences:attempts.filter(x=>['cloze','grammar','golden_sentence'].includes(x.taskType)).length,listening:0},total_rated_attempts:attempts.filter(x=>['K','V','N'].includes(x.rating)).length,unrated_attempts:attempts.filter(x=>!['K','V','N'].includes(x.rating)).length,ratings_summary:{K:attempts.filter(x=>x.rating==='K').length,V:attempts.filter(x=>x.rating==='V').length,N:attempts.filter(x=>x.rating==='N').length},attempts,story_practice:{paper_first:true,reading_not_repeated:true,spoken_phrase_limit:10,deferred_spoken_phrases:Math.max(0,(section?.spokenPhrases||[]).filter(x=>!x.practiceEligible).length),recording_ids:[...new Set(attempts.flatMap(x=>x.recordingIds||[]))],unassessed_open_responses:attempts.filter(x=>x.initialCheck?.status==='unassessed').map(x=>x.taskId)},data_quality:{paper_reading_self_reported:Boolean(session.paperReadAcknowledged),paper_reading_seconds_not_measured:true,no_automatic_ielts_or_pronunciation_score:true,original_answers_immutable:true}};report.active_time_by_day=session.activeByDay||{};data.sessions.push({id:session.id,startedAt:session.startedAt,endedAt,activeMs:Math.round(Number(session.activeMs||0)),activeByDay:session.activeByDay||{},mode:'paper_story',scope:'today',packId:session.packId||null,count:attempts.length,words:attempts.filter(x=>x.taskType==='vocabulary').length,sentences:attempts.filter(x=>['cloze','grammar','golden_sentence'].includes(x.taskType)).length,K:attempts.filter(x=>x.rating==='K').length,V:attempts.filter(x=>x.rating==='V').length,N:attempts.filter(x=>x.rating==='N').length});data.reports=[...(data.reports||[]).filter(item=>item.report_id!==report.report_id),report];const weak=attempts.filter(row=>['V','N'].includes(row.rating)).map(row=>{const task=session.tasks.find(item=>item.id===row.taskId)||{};return makeWeakness({id:`weakness:paper-story:${session.storyId}:${session.sectionId}:${row.taskId}`,sourceType:'paper_story',sourceId:session.storyId,sourceItemId:row.taskId,sourceName:section?.storyTitle||'Paper story',targetExpression:task.target||task.prompt||row.taskId,skillType:row.taskType,evidenceType:'real_error',retrievalStatus:row.rating==='N'?'LEARNING':'PROMPTED',contexts:[{id:row.taskId,prompt:row.firstAnswer||'Revisit this story expression in a new context.',referenceAnswer:task.referenceAnswer||task.target||'',hints:row.hintEvents||[],source:section}]});});data.weaknesses=mergeWeaknesses(data.weaknesses||[],weak);session.finishedAt=endedAt;session.running=false;session.lastTick=null;if(!save())return;lastSessionSummary=report;setPage('summary');}
function storyReference(task){return task.referenceAnswer||task.target||task.example||'Reference response is not supplied.';}
function storyPromptPanel(box,task,session){
  if(task.type==='vocabulary'){const definition=task.definitionEn||'English definition was not supplied; use the context and self-rate honestly.';box.append(p(`Meaning: ${maskSpellingTarget(definition,task.target)||definition}`,'story-meaning'));if(task.partOfSpeech)box.append(p(`Part of speech: ${task.partOfSpeech}`,'tiny'));if(task.example)box.append(p(`Context: ${maskSpellingTarget(task.example,task.target)||task.example}`,'story-context'));}
  else box.append(h('h3',task.prompt||'Use the story context to respond in English.'));
  if(task.type==='audio_segment'&&task.prompt)box.append(speechButton(task.prompt));
  if(task.type==='retelling'||task.type==='speaking'||task.type==='spoken_phrase'){
    const weakness=makeWeakness({id:`paper-story:${session.id}:${task.id}`,sourceType:'paper_story',sourceId:session.storyId,sourceItemId:task.id,targetExpression:task.target||'',skillType:task.type,taskType:task.type,contexts:[{id:task.id,prompt:task.prompt||task.referenceAnswer||'',referenceAnswer:task.referenceAnswer||''}]});
    box.append(renderRecordingControls({weaknessId:weakness.id,taskId:task.id,attemptId:session.id,role:'original',onSaved:row=>{session.recordingIds={...(session.recordingIds||{}),[task.id]:[...new Set([...(session.recordingIds?.[task.id]||[]),row.id]) ]};save();}}));
  }
  if(task.type==='writing')box.append(p('Practice data only; this is not an authentic IELTS past paper.','hint'));
}
function renderPaperStoryEntry(){
  const sections=paperStorySections();if(!sections.length)return null;const box=section('paper-story-entry');box.append(el('div',"PAPER-FIRST STORY PRACTICE",'eyebrow'),h('h2',"Read on Paper, Practice Here"),p("The story text isn't repeated here; paper reading is self-reported and not counted in browser reading time.",'subtle'));
  const select=el('select','','select');sections.forEach(section=>{const option=el('option',`${section.storyTitle} · ${section.title}`);option.value=`${section.storyId}|${section.id}`;select.append(option);});const current=sections[0];select.value=`${current.storyId}|${current.id}`;const details=p('','tiny');const deferred=p('','tiny');const acknowledge=el('input');acknowledge.type='checkbox';const label=el('label');label.append(acknowledge,el('span',"I've read this section on paper (self-reported, untimed)"));const start=btn('Practice this Section',()=>{const [storyId,sectionId]=select.value.split('|');const found=sections.find(row=>row.storyId===storyId&&row.id===sectionId);if(found){startPaperStoryPractice(storyId,sectionId);if(data.paperStoryPractice&&!data.paperStoryPractice.finishedAt){data.paperStoryPractice.paperReadAcknowledged=acknowledge.checked;save();render();}}} ,'btn primary');const update=()=>{const selected=sections.find(row=>`${row.storyId}|${row.id}`===select.value)||sections[0];details.textContent=`Available: Vocab ${selected.availability.vocabulary} · Cloze ${selected.availability.cloze} · Grammar ${selected.availability.grammar} · Comprehension ${selected.availability.comprehension} · Spoken phrases ${selected.availability.spokenPhrases}/10 · Deferred ${selected.availability.deferredPhrases}`;const deferredRows=(selected.spokenPhrases||[]).filter(row=>!row.practiceEligible);deferred.textContent=deferredRows.length?`ARCHIVED / NOT STUDIED：${deferredRows.map(row=>row.prompt||row.referenceAnswer||row.id).join(' · ')}`:"No deferred spoken phrases.";};select.addEventListener('change',update);update();box.append(field('Story / Section',select),details,deferred,label,lines(start));return box;
}
function renderPaperStoryPractice(){
  const session=data.paperStoryPractice;if(!session){setPage('home');return;}
  const readingSection=currentPaperStorySection(),task=storyCurrentTask();
  if(!readingSection||!task){if(session.finishedAt){app.append(el('div',"PAPER STORY PRACTICE · COMPLETED",'eyebrow'),h('h1',"Story Practice Complete"),p("Your Battle Report preserves all original answers, recordings, and K/V/N ratings.",'subtle'),btn('Back Home',()=>setPage('home'),'btn primary'));return;}notify("Could not restore story section state; existing data is intact.");setPage('home');return;}
  const box=section('paper-story-practice');
  box.append(el('div',"PAPER-FIRST STORY PRACTICE",'eyebrow'),h('h1',`${readingSection.storyTitle} · ${readingSection.title}`),p("After reading on paper, jump straight into practice. Story text isn't repeated and paper time isn't timed.",'subtle'));
  const paper=el('input');paper.type='checkbox';paper.checked=Boolean(session.paperReadAcknowledged);paper.addEventListener('change',()=>{session.paperReadAcknowledged=paper.checked;save();});const paperLabel=el('label');paperLabel.append(paper,el('span',"I've read this section on paper (self-reported)"));box.append(paperLabel,p(`Item ${session.index+1} / ${session.tasks.length} · ${storyTaskLabel(task.type)}`,'tiny'));
  if(readingSection.storyText){
    const storyReader=el('details','','secondary-modes-drawer story-inline-reader');
    storyReader.append(el('summary',"📖 Expand story text here (tap bold target words to look up · Gemini voice supported)"));
    const bodyWrap=div('reading-article');
    readingParagraphs(readingSection.storyText).forEach(para=>bodyWrap.append(renderMarkedParagraph(para,[])));
    storyReader.append(bodyWrap,speechControls(readingSection.storyText,splitSpeechSegments(readingSection.storyText),{useGemini:true}));
    box.append(storyReader);
  }
  const prompt=section('panel');storyPromptPanel(prompt,task,session);
  if(session.referenceVisible){
    const row=session.attempts.at(-1);
    prompt.append(p(`Your first response: ${row?.firstAnswer||'(audio response saved locally)'}`,'small-block'),p(`Reference: ${storyReference(task)}`,'story-reference'));
    if(task.storyBeats?.length)prompt.append(p(`Story beats: ${task.storyBeats.join(' · ')}`,'hint'));
    if(task.type==='writing')prompt.append(p(`Original word count: ${(row?.firstAnswer||'').trim().split(/\s+/).filter(Boolean).length}`,'tiny'));
    if(row?.firstAnswer){
      const isGram=task.type==='grammar';
      const isSpk=['speaking','retelling','spoken_phrase'].includes(task.type);
      prompt.append(renderAiReplyWidget(
        isGram?"🤖 AI Grammar Review (Rule + Parallel Examples)":isSpk?"🤖 AI Speaking / Retelling Coach":"🤖 AI Line-by-Line Polish & Upgrade",
        ()=>isGram?askAiCheckGrammar({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:storyReference(task)}):isSpk?askAiSpeakingDemoCoach({prompt:task.prompt,userTranscript:row.firstAnswer}):askAiCritiqueOutput({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:storyReference(task)}),
        reply=>{row.aiCritique=reply;save();},
        row.aiCritique||''
      ));
    }
    prompt.append(h('h3','Rate Your Recall'),lines(...[['K',"Know",'k'],['V',"Vague",'v'],['N',"Not yet",'n']].map(([rating,label,cls])=>btn(`${rating} · ${label}`,()=>ratePaperStory(rating),`btn ${cls}`))));
  }
  else{
    const hint=btn('Show Extra Hint',()=>{recordStoryHint('hint');if(save())render();},'btn ghost');prompt.append(hint);
    if(session.hintEvents?.some(row=>row.taskId===task.id))prompt.append(p(task.hints?.[0]||task.definitionEn||'Try a different person, place or purpose.','hint'));
    if(['retelling','speaking','spoken_phrase'].includes(task.type))prompt.append(btn('Submit & View Story Beats',()=>submitPaperStoryTask(task,''),'btn primary'));
    else if(task.type==='writing'){const input=textarea('','Write your independent response in English…');input.classList.add('answer-input');const count=p('Word count: 0','tiny');input.addEventListener('input',()=>count.textContent=`Word count: ${input.value.trim().split(/\s+/).filter(Boolean).length}`);prompt.append(field('Original independent draft',input),count,btn('Submit Draft & View Model',()=>submitPaperStoryTask(task,input.value),'btn primary'));}
    else {const input=task.type==='comprehension'&&task.acceptedAnswers?.length?textInput('','Type your answer in English…'):textarea('','Type your independent English answer…');input.classList.add('answer-input');prompt.append(field(task.type==='vocabulary'?'Your target expression':'Your independent answer',input),btn('Submit & View Model',()=>submitPaperStoryTask(task,input.value),'btn primary'));}
  }
  box.append(prompt,lines(btn('Pause & Home',()=>{accruePaperStory();session.running=false;if(save())setPage('home');},'btn ghost'),btn('Leave Section (Keep Evidence)',()=>{accruePaperStory();session.running=false;if(save())setPage('home');},'btn danger')));app.append(box);
}
function renderMicroLessonsCard(){
  const lessons=data.dailyPack?.microLessons||[];if(!lessons.length)return null;
  data.microLessonProgress=data.microLessonProgress||{};
  const box=section('daily-pack-panel micro-lessons-card');
  const doneCount=lessons.filter(l=>data.microLessonProgress[l.id]?.completedAt).length;
  box.append(el('div',"MICRO LESSONS",'eyebrow'),h('h2',`Pronunciation & Roots Micro-Lessons (${doneCount}/${lessons.length} done)`),p("Key takeaways from YouTube & NotebookLM built right in—tap to hear model audio and take a quick check.",'subtle'));
  for(const lesson of lessons){
    const prog=data.microLessonProgress[lesson.id]||{quizAnswers:{},completedAt:null};
    const det=el('details','','secondary-modes-drawer');
    det.append(el('summary',`${prog.completedAt?'✓ ':''}${lesson.title} · ${lesson.category}`));
    const body=div('small-block');
    body.append(p(lesson.ruleSummary,'subtle'));
    if(lesson.examples?.length){
      const exList=div('micro-example-list');
      for(const ex of lesson.examples){
        const row=div('micro-example-row');
        row.append(btn(`🔊 ${ex.word}`,()=>speakWithGeminiOrFallback(ex.word),'btn ghost small-btn'),el('span',[ex.contrast,ex.note].filter(Boolean).join(' · '),'tiny'));
        exList.append(row);
      }
      body.append(exList);
    }
    if(lesson.miniQuiz?.length){
      for(const q of lesson.miniQuiz){
        const qBox=div('micro-quiz-box');
        const ans=prog.quizAnswers?.[q.id]||null;
        qBox.append(p(`Quick check: ${q.prompt}`,'tiny'));
        if(q.options?.length){
          const opts=lines(...q.options.map(opt=>{
            const isChosen=ans&&ans.chosen===opt;
            const cls=isChosen?(ans.correct?'btn primary small-btn':'btn danger small-btn'):'btn ghost small-btn';
            return btn(isChosen?(ans.correct?`✓ ${opt}`:`✗ ${opt}`):opt,()=>{
              const ok=normalized(opt)===normalized(q.answer);
              const nextProg={quizAnswers:{...(data.microLessonProgress[lesson.id]?.quizAnswers||{}),[q.id]:{chosen:opt,correct:ok,at:new Date().toISOString()}},completedAt:data.microLessonProgress[lesson.id]?.completedAt||null};
              if(lesson.miniQuiz.every(mq=>nextProg.quizAnswers[mq.id]?.correct))nextProg.completedAt=nextProg.completedAt||new Date().toISOString();
              data.microLessonProgress[lesson.id]=nextProg;
              save();
              notify(ok?`✓ Correct! ${q.explanation||''}`:`Try again! ${q.explanation||''}`);
              render();
            },cls);
          }));
          qBox.append(opts);
          if(ans)qBox.append(p(ans.correct?`✓ Correct: ${q.explanation||"Solid!"}`:`Hint: ${q.explanation||"Check the rule above and try once more."}`,ans.correct?'success tiny':'hint tiny'));
        }
        body.append(qBox);
      }
    } else if (!prog.completedAt) {
      body.append(btn('✓ Mark Lesson Complete',()=>{data.microLessonProgress[lesson.id]={quizAnswers:{},completedAt:new Date().toISOString()};save();render();},'btn secondary small-btn'));
    }
    det.append(body);
    box.append(det);
  }
  return box;
}

function getV19State(){
  if(!data.v19)data.v19={disputes:[],confidenceLogs:[],lifeTasks:[],exactResume:null,stopCheckpoint:null,prefs:{largeText:false,oneHandMode:false,aiOutboundPreview:true},speechRecallMode:'full_text'};
  return data.v19;
}
function applyV19AccessibilityPrefs(){
  if(typeof document==='undefined')return;
  const prefs=getV19State().prefs||{};
  document.documentElement.classList.toggle('v19-large-text',Boolean(prefs.largeText));
  document.documentElement.classList.toggle('v19-one-hand',Boolean(prefs.oneHandMode));
}
function saveV19ExactResume(partial={}){
  const v=getV19State();
  v.exactResume=captureExactResumeState({packId:data.dailyPack?.packId||'',page:page||'',...partial});
  save();
}
function renderV19ContinuityBar(){
  applyV19AccessibilityPrefs();
  const v=getV19State();
  const box=section('v19-continuity-card');
  box.setAttribute('aria-label','Quick resume and time slices');
  box.append(el('div','Quick Resume & Time Slices','study-section-label'));
  const restored=restoreExactResumeState(v.exactResume,data.dailyPack?.packId||'');
  if(restored&&!restored.packMismatch&&restored.page&&restored.page!=='home'){
    const cond=restored.preservePromptedFlag?" (hint/answer viewed)":" (independent attempt)";
    box.append(p(`Last stopped at: ${restored.page} ${restored.draftText?" · unsaved draft":''} ${cond}`,'subtle'));
    box.append(btn('Resume Exact Spot',()=>setPage(restored.page),'btn primary'));
  }
  if(data.dailyPack){
    const sliceRow=lines();
    [5,15,30].forEach(mins=>{
      sliceRow.append(btn(`${mins} min`,()=>{
        const slice=buildTimeSlicedContinuation({packId:data.dailyPack.packId,remainingItems:todayPackItems(),availableMinutes:mins});
        if(!slice.selectedIds.length){notify("No remaining items to practice in this pack.");return;}
        notify(`Sliced a ${mins}-min natural wrap-up from current pack (${slice.selectedCount} items, same pack)`);
        startSession('mixed',{scope:'today',packId:data.dailyPack.packId,queue:slice.selectedIds,dueGoal:mins});
      },'btn ghost'));
    });
    box.append(el('div','Continue current pack by available time','tiny'),sliceRow);
  }
  const lifeDetails=el('details','','v19-disclosure');
  lifeDetails.append(el('summary','+ Quick Real-Life Mini Task','tiny'));
  const lifeInput=textInput('','e.g. Report a leak to the landlord / Explain being late');
  lifeDetails.append(lifeInput,btn('Add Mini Task',()=>{
    const title=String(lifeInput.value||'').trim();
    if(!title)return;
    v.lifeTasks.unshift(createRealLifeMiniTask({scenarioTitle:title}));
    lifeInput.value='';
    save();
    render();
  },'btn secondary'));
  if(v.lifeTasks.length){
    const latest=v.lifeTasks[0];
    lifeDetails.append(p(`Latest task: ${latest.scenarioTitle} (self-reported only; no auto K/V/N)`,'tiny'));
  }
  box.append(lifeDetails);
  return box;
}
function renderV19ToolsInMore(){
  const v=getV19State();
  const box=section('v19-more-tools');
  box.append(el('div',"Offline, Storage & Backup Safety",'study-section-label'),h('h2',"Offline Readiness & Data Health"));
  // #20 Offline readiness
  const offline=auditPackOfflineReadiness({pack:data.dailyPack,cachedAudioKeys:[]});
  box.append(p(`Offline check: Pack text ${offline.hasPackTextOffline?"Ready":"Not imported"} · ${offline.textItemCount} text items · ${offline.readingCount} readings · ${offline.missingAudioCount} missing reference audio`,'subtle'));
  // #23 Storage breakdown
  const rawBytes=new Blob([JSON.stringify(data||{})]).size;
  const storage=computeStorageBreakdown({podcastCacheBytes:0,referenceAudioBytes:0,userRecordingsBytes:0,draftsAndReportsBytes:rawBytes});
  box.append(p(`Storage breakdown: ~${Math.max(1,Math.round(storage.irreplaceable.subtotalBytes/1024))} KB irreplaceable reports/drafts; re-downloadable cache and personal recordings managed separately.`,'tiny'));
  // #21 & #19 Accessibility & One-hand & #24 AI preview toggles
  const toggles=lines(
    btn(v.prefs.largeText?"✓ Large Text Accessibility On":"Enable Large Text Accessibility",()=>{v.prefs.largeText=!v.prefs.largeText;applyV19AccessibilityPrefs();save();render();},'btn ghost'),
    btn(v.prefs.oneHandMode?"✓ One-Hand Commute Touch On":"Enable One-Hand Commute Touch",()=>{v.prefs.oneHandMode=!v.prefs.oneHandMode;applyV19AccessibilityPrefs();save();render();},'btn ghost'),
    btn(v.prefs.aiOutboundPreview?"✓ AI Outbound Preview On":"Enable AI Outbound Preview",()=>{v.prefs.aiOutboundPreview=!v.prefs.aiOutboundPreview;save();render();},'btn ghost')
  );
  box.append(toggles);
  // #22 Isolated backup dry-run
  const dryBtn=btn('Dry-Run Backup Restore',()=>{
    const preview=dryRunBackupRestore(data,data);
    notify(`Dry-run complete (live data untouched): ${preview.recoverable.totalBackupReports} recoverable reports, ${preview.conflicts.length} conflict(s)`);
  },'btn secondary');
  box.append(dryBtn);
  return box;
}
function renderV19WeeklyEvidenceCard(){
  const v=getV19State();
  const allTransfer=[...(data.transferAttempts||[]),...(data.dailyJourney?.transferAttempts||[])];
  const review=buildWeeklyEvidenceReview([...(data.attempts||[]),...allTransfer],[],{now:new Date()});
  const conf=summarizeConfidenceDiagnostics(v.confidenceLogs||[]);
  const health=runPreExportHealthCheck({recordingStatus:typeof lastHandoverExportStatus!=='undefined'?lastHandoverExportStatus:null,exactResume:v.exactResume,disputes:v.disputes||[],versionedAttemptsCount:(data.attempts||[]).length});
  const box=section('v19-weekly-card');
  box.append(el('div',"Weekly Evidence & Export Check",'study-section-label'),h('h3',review.actionQuestion));
  if(review.failedAfterContextChange?.length){
    review.failedAfterContextChange.slice(0,3).forEach((item,idx)=>{
      box.append(p(`${idx+1}. ${item.target} (${item.source}) · 1st: ${item.originalAnswer||'—'} → Transfer: ${item.newContextAnswer||'—'}`,'tiny'));
    });
  }else{
    box.append(p("Weekly transfer practice: no retests or misses logged yet.",'tiny'));
  }
  box.append(p(`Confidence check: ${conf.guessedCorrectCount} lucky guesses · ${conf.highConfidenceErrorCount} high-confidence misses · ${health.pendingDisputes} pending disputes`,'subtle'));
  if(health.warnings.length)box.append(p(`Pre-export note: ${health.warnings.join('; ')}`,'hint'));
  return box;
}


function renderSessionPacingBar() {
  const mode = data?.settings?.sessionPacingMode === 'sprint_10' ? 'sprint_10' : 'deep_25';
  const quiet = Boolean(data?.settings?.quietCommuteMode);
  const bar = div('pacing-mode-bar');
  const head = div('journey-flow-top');
  head.append(el('span', '⚡ ADAPTIVE PACING', 'eyebrow'), el('span', quiet ? '🤫 Quiet Mode On' : '🔊 Audio On', 'tiny'));
  const btnRow = lines(
    ...SESSION_PACING_MODES.map(m => btn(m.label, () => {
      data.settings.sessionPacingMode = m.id;
      if (m.id === 'sprint_10') {
        const curIdx = Number(data?.dailyJourney?.vocabularyIndex || 0);
        vocabBatchTargetCount = curIdx + 15;
        data.settings.vocabFastFlow = true;
        notify("⚡ Switched to '10-Min Quick Plan': vocab trims to 15-item bursts to keep your streak alive!");
      } else {
        vocabBatchTargetCount = 0;
        notify("🔥 Switched to '25-Min Full Plan': complete 7-step deep practice.");
      }
      if (save()) render();
    }, mode === m.id ? 'btn primary small-btn' : 'btn ghost small-btn')),
    btn(quiet ? '🤫 Quiet: On' : '🤫 Quiet: Off', () => {
      data.settings.quietCommuteMode = !quiet;
      if (data.settings.quietCommuteMode) stopSpeech();
      notify(data.settings.quietCommuteMode ? "🤫 Silent Commute Mode on: autoplay paused; switch speaking to text or defer for later." : "🔊 Normal audio mode restored.");
      if (save()) render();
    }, quiet ? 'btn secondary small-btn' : 'btn ghost small-btn')
  );
  const activeMeta = SESSION_PACING_MODES.find(m => m.id === mode) || SESSION_PACING_MODES[1];
  bar.append(head, btnRow, p(activeMeta.desc, 'tiny subtle'));
  return bar;
}

function renderOpeningWarmupCard() {
  const queue = buildOpeningWarmupQueue(data, 4);
  if (!queue.length) return null;
  const remaining = queue.filter(q => !warmupDoneIds.has(q.id));
  const box = section('opening-warmup-card');
  const head = div('journey-flow-top');
  head.append(
    el('span', '🌅 60s WARM-UP · SLEEP RECONSOLIDATION', 'eyebrow'),
    el('span', `${queue.length - remaining.length} / ${queue.length} recalled`, 'tiny')
  );
  box.append(head);
  if (!remaining.length) {
    box.append(
      p('✅ Warm-up complete — memory channels primed! Jump into today\'s pack.', 'tiny'),
      btn('Warm Up Again', () => { warmupDoneIds = new Set(); warmupIdx = 0; warmupRevealed = false; render(); }, 'btn ghost small-btn')
    );
    return box;
  }
  const item = remaining[warmupIdx % remaining.length];
  box.append(
    h('h3', item.word),
    p(`${item.reason} · Recall the meaning & usage for 3s, then reveal.`, 'tiny subtle')
  );
  if (!warmupRevealed) {
    box.append(lines(
      btn('👁️ Reveal Sentence & Audio', () => {
        warmupRevealed = true;
        if (!data?.settings?.quietCommuteMode) {
          void speakNaturalOrDevice(item.sentence || item.word, [item.word, item.sentence].filter(Boolean), { silentMissing: true });
        }
        render();
      }, 'btn primary small-btn'),
      btn('🔍 AI Lookup', () => openAiLexiconDrawer(item.word), 'btn ghost small-btn')
    ));
  } else {
    if (item.cue) box.append(p(`Meaning: ${item.cue}`, 'subtle'));
    if (item.sentence) box.append(p(`Sentence: ${item.sentence}`, 'hint'));
    box.append(lines(
      btn('✓ Got It', () => { warmupDoneIds.add(item.id); warmupRevealed = false; render(); }, 'btn primary small-btn'),
      btn('✗ Fuzzy — Review Later', () => { warmupDoneIds.add(item.id); warmupRevealed = false; notify(`Noted '${item.word}'—try using it in today's output!`); render(); }, 'btn secondary small-btn'),
      btn('🔊 Replay', () => { void speakNaturalOrDevice(item.sentence || item.word, [item.word, item.sentence].filter(Boolean), { silentMissing: true }); }, 'btn ghost small-btn')
    ));
  }
  return box;
}

function renderMissionWordsBar(inputEl, scopeKey = 'transfer') {
  const missionWords = selectTodayMissionWords(data, 4);
  if (!missionWords.length) return null;
  missionManualChecked[scopeKey] = missionManualChecked[scopeKey] || [];
  const bar = div('mission-words-bar');
  const titleRow = div('journey-flow-top');
  const statusEl = el('span', '', 'tiny');
  titleRow.append(el('span', "🎯 Today's Target Words · Auto-lights when used in output (tap to check off spoken use)", 'eyebrow'), statusEl);
  const chipsRow = div('mission-chips-row');

  const refresh = () => {
    const val = inputEl ? String(inputEl.value || '') : '';
    const res = detectActivatedMissionWords(val, missionWords, missionManualChecked[scopeKey]);
    statusEl.textContent = `Activated ${res.activatedCount} / ${res.total}`;
    chipsRow.replaceChildren();
    for (const mw of [...res.activated, ...res.remaining]) {
      const chip = el('button', `${mw.activated ? '✓ ' : ''}${mw.word}`, `badge mission-word-chip${mw.activated ? ' is-activated' : ''}`);
      chip.type = 'button';
      chip.title = `${mw.source}${mw.cue ? ` · ${mw.cue}` : ''} (tap to check off)`;
      chip.addEventListener('click', () => {
        const list = missionManualChecked[scopeKey] || [];
        const k = mw.word.toLowerCase();
        if (list.includes(k)) {
          missionManualChecked[scopeKey] = list.filter(x => x !== k);
        } else {
          missionManualChecked[scopeKey] = [...list, k];
        }
        refresh();
      });
      chipsRow.append(chip);
    }
  };
  if (inputEl) inputEl.addEventListener('input', refresh);
  refresh();
  bar.append(titleRow, chipsRow);
  return bar;
}

function renderClosingExitTicketCard() {
  const items = buildClosingExitTicket(data, 4);
  if (!items.length) return null;
  const remaining = items.filter(it => !exitTicketDoneIds.has(it.id));
  const box = section('closing-exit-ticket-card');
  const head = div('journey-flow-top');
  head.append(
    el('span', "🌙 60-SEC PRE-SLEEP EXIT TICKET", 'eyebrow'),
    el('span', `${items.length - remaining.length} / ${items.length} done`, 'tiny')
  );
  box.append(head);
  if (!remaining.length) {
    box.append(
      p("✅ Exit ticket locked in! Pre-sleep memory boundaries are sealed—ready to export your Battle Report.", 'tiny'),
      btn('Retry Mix', () => { exitTicketDoneIds = new Set(); exitTicketIdx = 0; exitTicketRevealed = false; render(); }, 'btn ghost small-btn')
    );
    return box;
  }
  const cur = remaining[exitTicketIdx % remaining.length];
  box.append(
    el('span', cur.badge, 'badge'),
    p(cur.prompt, 'harvest-cloze-sentence')
  );
  if (!exitTicketRevealed) {
    box.append(lines(
      btn('👁️ Reveal & Pronounce', () => {
        exitTicketRevealed = true;
        if (!data?.settings?.quietCommuteMode && cur.audioText) {
          void speakNaturalOrDevice(cur.audioText, [cur.audioText], { silentMissing: true });
        }
        render();
      }, 'btn primary small-btn'),
      btn('Skip Item', () => { exitTicketDoneIds.add(cur.id); exitTicketRevealed = false; render(); }, 'btn ghost small-btn')
    ));
  } else {
    box.append(
      p(`Reference key: ${cur.answer}`, 'subtle'),
      cur.detail ? p(cur.detail, 'hint') : el('span', ''),
      lines(
        btn('✓ Done, Next →', () => { exitTicketDoneIds.add(cur.id); exitTicketRevealed = false; render(); }, 'btn primary small-btn'),
        cur.audioText ? btn('🔊 Replay', () => { void speakNaturalOrDevice(cur.audioText, [cur.audioText], { silentMissing: true }); }, 'btn ghost small-btn') : el('span', '')
      )
    );
  }
  return box;
}

function renderHome(){
  const s=homeSummary(data,new Date());
  const hero=section('hero home-hero');
  const heroAsset=visualAsset('09');const heroVisual=div('home-hero-visual');heroVisual.append(visualFrame(heroAsset));heroVisual.append(el('span','QUIET CULTIVATION','visual-caption'));
  const heroCopy=div('home-hero-copy');
  heroCopy.append(el('div','DAILY CULTIVATION','eyebrow'),h('h1',"Turn today's friction into real fluency."),renderRealmHeroBadge());
  const summary=div('today-summary');
  summary.append(statistic('Due Review',s.due),statistic('New Items',s.newItems),statistic('Active Study',`${s.todayMinutes} min`));
  const homeUx=buildHomeResumeBanner(data);
  const heroActions=lines(btn(homeUx.primaryLabel,()=>{if(data.dailyPack)startDailyJourney();else if(s.due)startSession('mixed',{scope:'due'});else if(s.newItems)startSession('mixed',{scope:'new'});else startSession('mixed');},'btn primary home-primary'),data.packItems?btn('Manage Packs',()=>setPage('library'),'btn ghost'):btn("Import Today's Pack",()=>setPage('library'),'btn ghost'));
  heroActions.classList.add('home-hero-actions');
  if(s.unallocatedActiveMs>0)summary.append(p("Some historical multi-day time lacks daily splits and won't be counted toward today.",'tiny'));
  const weekStrip=div('home-week-strip');
  const todayBase=new Date();
  let activeDays7=0;
  for(let d=6;d>=0;d--){
    const dt=new Date(todayBase.getTime()-d*86400000);
    const dk=dateKeyInTimeZone(dt);
    const mins=Math.round(summarizeSessionTime(data.sessions||[],dk,dk).knownMs/60000);
    if(mins>0)activeDays7++;
    const cell=div('week-dot-cell');
    const dot=el('span','',mins>0?'week-dot is-active':'week-dot');
    dot.title=`${dk}: ${mins} min`;
    cell.append(dot,el('span',d===0?'Today':dk.slice(8),'tiny'));
    weekStrip.append(cell);
  }
  const weekWrap=div('home-week-wrap');
  const _actMap=collectDailyStudyActivityMap(data,dateKeyInTimeZone);
  const _allDays=new Set();
  for(const [dk,rec] of _actMap.entries()){if(rec.ms>0||rec.events>0)_allDays.add(dk);}
  const _historyDays14=[];
  let _activeDays7Real=0;
  for(let d=13;d>=0;d--){
    const dt=new Date(todayBase.getTime()-d*86400000);
    const dk=dateKeyInTimeZone(dt);
    const rec=_actMap.get(dk)||{ms:0,events:0};
    const mins=Math.max(Math.round(summarizeSessionTime(data.sessions||[],dk,dk).knownMs/60000),Math.round(rec.ms/60000),rec.events>0?1:0);
    if(d<=6&&mins>0)_activeDays7Real++;
    _historyDays14.push({dateKey:dk,shortDate:dk.slice(5),mins,events:rec.events||0,label:d===0?'Today':dk.slice(8),today:d===0});
  }
  const _weekDaysV21=_historyDays14.slice(-7);
  const _totalDays=Math.max(_activeDays7Real,_allDays.size);
  let _streak=0;
  for(let k=0;k<3650;k++){const dk=dateKeyInTimeZone(new Date(todayBase.getTime()-k*86400000));if(_allDays.has(dk))_streak++;else if(k>0)break;}
  weekWrap.append(el('span',`${_totalDays} total days · ${_streak}-day streak · Last 7d ${_activeDays7Real}/7`,'tiny'),weekStrip);
  const _onRingAction=ringKey=>{
    if(ringKey==='review'){if(data.dailyPack)startDailyJourney();else startSession('words',{scope:'due'});}
    else if(ringKey==='input'){if(data.readings?.length)setPage('reading');else if(data.dailyPack)startDailyJourney();else setPage('reading');}
    else if(ringKey==='output'){setPage('transferHub');}
  };
  const _ringsWidget=createHomeRingsWidget(computeHomeRingMetrics(data,s,dateKeyInTimeZone),_weekDaysV21,{streak:_streak,totalDays:_totalDays,historyDays14:_historyDays14,onRingAction:_onRingAction});
  hero.append(heroVisual,heroCopy,_ringsWidget||weekWrap,summary,heroActions);
  if(homeUx.draftPreview)hero.append(p(homeUx.draftPreview,'tiny subtle'));
  if(homeUx.lastLeaveReceipt)hero.append(p(`🧾 ${homeUx.lastLeaveReceipt}`,'tiny'));
  try{
    const _savedCp=loadMidStageCheckpoint();
    const _curPackId=data.dailyPack?.packId||data.dailyPack?.pack_id||'';
    if(_savedCp&&_savedCp.packId&&_savedCp.packId===_curPackId&&_savedCp.totalItems>0&&!data.dailyJourney?.finishedAt){
      const _stgName=JOURNEY_LABELS[_savedCp.stage]||_savedCp.stage;
      hero.append(p(`📌 Saved checkpoint: ${_stgName} · Item ${Math.min(_savedCp.totalItems,(_savedCp.itemIndex||0)+1)}/${_savedCp.totalItems} — tap Resume to continue`,'tiny subtle yd-home-checkpoint-receipt'));
    }
  }catch{}
  const envBar=div('home-env-bar');
  envBar.append(el('span',homeUx.envSummary,'tiny'),btn('🚇 Start Silent Parts',()=>{if(data.readings?.length)setPage('reading');else if(data.dailyPack)startDailyJourney();else{radioOpen=true;refreshRadioTracks();render();}},'btn secondary small-btn'));
  hero.append(envBar);
  if(homeUx.deferredCount>0){
    const defCard=div('home-deferred-card');
    defCard.append(el('span',`🌙 Speaking Queue: ${homeUx.deferredSummary}`,'tiny'),btn('Speak Now',()=>{const nextDef=(data.deferredSpeaking||[]).find(x=>x&&x.status==='deferred_speaking');if(nextDef?.page==='reading'&&nextDef.readingId){selectedReadingId=nextDef.readingId;setPage('reading');}else if(data.dailyPack){startDailyJourney();}else{setPage('transferHub');}},'btn primary small-btn'));
    hero.append(defCard);
  }
  syncDailyPackDualChannelBridge(data,importDualChannelBridgePayload);
  app.append(hero);
  const p0Carryover=createCarryoverBanner(data,{todayKey:dateKeyInTimeZone(new Date()),onResume:info=>{if(info.primaryStage&&data.dailyJourney&&Array.isArray(data.dailyJourney.steps)){const idx=data.dailyJourney.steps.indexOf(info.primaryStage);if(idx>=0){data.dailyJourney.index=idx;if(save())beginJourneyStage();return;}}if(data.activeSession){page='practice';render();}else if(data.paperStoryPractice&&!data.paperStoryPractice.finishedAt){setPage('storyPractice');}else{setPage('transferHub');}},onDismiss:tk=>{data.settings={...(data.settings||{}),carryoverDismissedDate:tk};if(save())render();}});
  if(p0Carryover)app.append(p0Carryover);
  app.append(renderSessionPacingBar());const warmupCard=renderOpeningWarmupCard();if(warmupCard)app.append(warmupCard);if(data.dailyPack){app.append(journeyPanel());const overview=renderDailyOverview();if(overview)app.append(overview);}
  if(data.activeSession){const resume=section('resume-card');resume.append(el('div','RESUME SESSION','eyebrow'),h('h2',`${modeLabel(data.activeSession.mode)} · ${scopeLabel(data.activeSession.scope)}`),p('Your unfinished session is saved — the timer resumes when you continue.','subtle'),lines(btn('Resume Session',()=>{page='practice';render();},'btn primary'),btn('Finish & Save',()=>finishSession(),'btn ghost')));app.append(resume);}
  const modeDrawer=el('details','','secondary-modes-drawer');
  const modeSummary=el('summary','Free Practice & More Modes');
  modeDrawer.append(modeSummary);
  const head=div('section-head');head.append(h('h2','Choose Study Mode'),el('span','English-first practice','tiny'));modeDrawer.append(head);
  const modes=div('feature-grid');
  for(const [name,english,description,mode,icon] of [['Words & Phrases','Active Recall','Vocabulary, chunks, and active recall.','words','Aa'],['Sentences','Context Drills','Sentence cloze and full-sentence recall.','sentences','“ ”'],['Reading','Deep Reading','Read English passages and harvest expressions.','reading','📖'],['Listening','Dictation','Listen first, then write what you hear.','sentences','◖'],['Speech Chamber','Shadowing','Full-passage listening, shadowing, and blind recall.','speech','🎙'],['Complex Imitation','Speaking Frames','8 high-scoring speaking frames, 3-step recall & AI upgrades.','complexLab','🧩']]){
    const b=el('button','','mode-card feature-card');b.type='button';b.append(el('div',icon,'mode-icon'),h('strong',name),el('span',english,'mode-english'),el('span',description));b.addEventListener('click',()=>mode==='speech'?setPage('speech'):mode==='complexLab'?setPage('complexLab'):mode==='reading'?setPage('reading'):startSession(mode==='sentences'?'sentences':'words',name==='Listening'?{scope:'listening',sentenceStyle:'listening'}:{sentenceStyle:'cloze'}));modes.append(b);
  }
  const commute=el('button','','mode-card feature-card');commute.type='button';commute.append(el('div','⚡','mode-icon'),h('strong','5-Min Commute Sprint'),el('span','Quick Drill','mode-english'),el('span','Drill your 5 most urgent words + 2 sentences on the go.'));commute.addEventListener('click',()=>{const q=buildCommuteSprintQueue(data.items||[]);if(!q.length){notify("No cards available for a quick sprint right now.");return;}startSession('mixed',{scope:'commute',queue:q,dueGoal:5});});modes.append(commute);
  const mvdBtn=el('button','','mode-card feature-card');mvdBtn.type='button';mvdBtn.append(el('div','🌿','mode-icon'),h('strong','Busy-Day 5-Word MVD'),el('span','Streak Saver','mode-english'),el('span','Protect your streak with 5 high-priority words.'));mvdBtn.addEventListener('click',()=>{const q=pickBusyDayMvdQueue(data.items||[],5,new Date());if(!q.length){notify("No cards available to practice right now.");return;}startSession('mixed',{scope:'commute',queue:q.map(x=>typeof x==='string'?x:x.id),dueGoal:5});});modes.append(mvdBtn);
  const difficult=el('button','','mode-card feature-card');difficult.type='button';difficult.append(el('div','!','mode-icon'),h('strong','Weak Items'),el('span','Targeted Repair','mode-english'),el('span','Focus on cards marked fuzzy or missed.'));difficult.addEventListener('click',()=>startSession('words',{scope:'difficult'}));modes.append(difficult);modeDrawer.append(modes);app.append(modeDrawer);
  const homeSecondaryNodes=[];
  const backupCheck=evaluateBackupFreshness(data.settings||{},(data.items||[]).length,(data.attempts||[]).length,new Date());if(backupCheck.needsReminder){const bk=section('backup-freshness-strip');bk.append(el('span',`🛡️ ${backupCheck.message}`,'tiny'),btn('Export Backup',exportBackup,'btn secondary small-btn'));homeSecondaryNodes.push(bk);}
  const p0BridgePanel=createDualChannelBridgePanel(data,{onImportJson:payload=>{if(payload?.__parseError){notify(`Dual-channel JSON parse failed: ${payload.__parseError}`);return;}try{const res=importDualChannelBridgePayload(data,payload);if(save()){notify(`Dual-channel synced: ${res.added} added, ${res.updated} updated (${res.total} total; paper & web independent).`);render();}}catch(err){notify(`Dual-channel JSON validation failed: ${err.message}`);}},onCopyStreamA:async()=>{const md=formatStreamAQueueMarkdown(data);try{await navigator.clipboard.writeText(md);notify("Tonight's Stream A list copied.");}catch{showHandoffCopyFallback(md);}},onExportStreamA:()=>{const payload={exported_at:new Date().toISOString(),stream_a_queue:getStreamAQueue(data)};download(`yandao-stream-a-queue-${shanghaiDateStamp()}.json`,JSON.stringify(payload,null,2),'application/json');notify("Stream A queue JSON exported.");},onClearStreamA:()=>{clearStreamAQueue(data);if(save()){notify("Cleared tonight's Stream A queue.");render();}}});
  if(p0BridgePanel){const p1Contrast=createContrastFlashcardWidget(data,{onSpeak:txt=>speakEnglish(txt)});if(p1Contrast)p0BridgePanel.append(p1Contrast);homeSecondaryNodes.push(p0BridgePanel);}
  const homeMoreDrawer=createCleanMoreDrawer('⋯ More Tools & Paper Bridge',homeSecondaryNodes,{open:false});if(homeMoreDrawer)app.append(homeMoreDrawer);
  try {
    const streamADrawer = createStreamAQueueDrawerCard(data, {
      onRemove: id => { data.streamAQueue = (data.streamAQueue || []).filter(x => x && x.id !== id); if (save()) { notify("Removed from tonight's Stream A queue."); render(); } },
      onCopy: async () => { const md = formatStreamAQueueMarkdown(data); try { await copyTextReliable(md); notify("Tonight's Stream A list copied."); } catch { showHandoffCopyFallback(md); } },
      onExport: () => { const payload = { exported_at: new Date().toISOString(), stream_a_queue: getStreamAQueue(data) }; download(`yandao-stream-a-queue-${shanghaiDateStamp()}.json`, JSON.stringify(payload, null, 2), 'application/json'); notify("Stream A queue JSON exported."); },
      onClear: () => { const n = clearStreamAQueue(data); if (save()) { notify(`Cleared tonight's Stream A queue (${n} items).`); render(); } }
    });
    if (streamADrawer) { const schedStrip = createReviewScheduleStrip(new Date()); if (schedStrip) streamADrawer.append(schedStrip); app.append(streamADrawer); }
  } catch {}
  const progress=section('progress-strip');progress.append(h('h3','Recent Progress'),p(s.due?`${s.due} cards due — review these first.`:s.newItems?`${s.newItems} new cards ready to learn.`:'All caught up for today.','subtle'),lines(btn('View Progress',()=>setPage('progress'),'btn ghost'),btn('Open Reports',()=>setPage('reports'),'btn ghost')));app.append(progress);
  if(data.dailyPack){const pack=todayPackItems();const panel=section('daily-pack-panel compact-pack');panel.append(el('div',"TODAY'S PACK",'eyebrow'),h('h2',data.dailyPack.title||"Today's Study Pack"),p(`${pack.filter(x=>x.kind==='word').length} words · ${pack.filter(x=>x.kind==='sentence'&&x.module!=='listening').length} sentences · ${data.dailyPack.source||'YanDao Library'}`,'subtle'),lines(btn('Practice Pack Cards',()=>startSession('mixed',{scope:'today'}),'btn secondary'),btn('Manage Packs',()=>setPage('library'),'btn ghost')));app.append(panel);}
  if(data.dailyPack?.storyPractice){const storyEntry=renderPaperStoryEntry();if(storyEntry)app.append(storyEntry);}
  const microCard=renderMicroLessonsCard();if(microCard)app.append(microCard);
  if(!data.items.length&&!data.readings?.length){const empty=section('empty home-empty');empty.append(h('h2','No Study Material Yet'),p('Load demo material or import a YanDao study pack from your Files app.','subtle'),lines(btn('Load Demo Pack',()=>{const added=mergeItems(data.items,DEMO);data.items=added.items;if(save()){notify(`Added ${added.added} demo cards.`);render();}},'btn primary'),btn('Open Library',()=>setPage('library'),'btn secondary')));app.append(empty);}
  if(!data.settings.onboardingSeen){const guide=section('guide-card');guide.append(el('div','FIRST TIME','eyebrow'),h('h2','Start in 3 Simple Steps'),p('1. Study new items. 2. Type your English answer. 3. Rate honest recall with K (Known), V (Vague), or N (Not yet).','subtle'),lines(btn('Got It',()=>{data.settings.onboardingSeen=true;if(save())render();},'btn primary'),btn('Open Help',showGuide,'btn')));app.append(guide);}
app.append(renderV19ContinuityBar());
try{const _hf=createHomeHealthFooter({appVersion:APP_VERSION,itemCount:(data.items||[]).length,streamACount:getStreamAQueue(data).length});if(_hf)app.append(_hf);}catch{}
}
function renderTrainingHub(){
  const s=homeSummary(data,new Date());
  const trainingVisual=div('training-visual-strip');trainingVisual.append(visualFrame(visualAsset('02')));app.append(trainingVisual,el('div',"TRAINING",'eyebrow'),h('h1',"Today's Training"),p("Clear due reviews first, then learn new cards—or focus on a specific pack.",'lead'));
  if(data.dailyPack){const overview=renderDailyOverview();if(overview)app.append(overview);app.append(journeyPanel());}
  const queue=section('training-queue');queue.append(h('h2',"Today's Queue"),p(`Due ${s.due} · New ${s.newItems} · Weak ${s.weak} · Active ${s.todayMinutes} min`,'subtle'),lines(btn('Start Daily Practice',()=>{if(s.due)startSession('mixed',{scope:'due'});else if(s.newItems)startSession('mixed',{scope:'new'});else startSession('mixed');},'btn primary'),btn('Due Review Only',()=>startSession('mixed',{scope:'due'}),'btn secondary',!s.due)));app.append(queue);
  const grid=div('feature-grid training-grid');for(const [title,desc,mode,scope,cls] of [["Learn New","First-time cards enter the learning phase.",'mixed','new','primary'],["Review Due","Practice only previously learned items that are due.",'mixed','due','secondary'],["Free Word Practice","Words, chunks, and collocations.",'words',undefined,''],["Free Sentence Practice","Sentence cloze or full-sentence recall.",'sentences',undefined,''],["Hard Words Drill","Focus directly on weak items.",'words','difficult','']]){const b=el('button','','mode-card feature-card '+cls);b.append(el('div',title==="Free Word Practice"?'Aa':title==="Free Sentence Practice"?'“ ”':title==="Hard Words Drill"?'!':'✦','mode-icon'),h('strong',title),el('span',desc));b.addEventListener('click',()=>startSession(mode,scope?{scope}:{}));grid.append(b);}const retrieval=el('button','','mode-card feature-card secondary');retrieval.append(el('div','↻','mode-icon'),h('strong','Quick Retrieval'),el('span',"One real weakness at a time: answer independently first, then use hints if needed."));retrieval.addEventListener('click',()=>setPage('transferHub'));grid.append(retrieval);app.append(grid);
  if(data.dailyPack){const pack=todayPackItems();const panel=section('daily-pack-panel');panel.append(el('div',"Today's Pack",'eyebrow'),h('h2',data.dailyPack.title||"Today's Pack"),p(`${pack.length} items · ${data.dailyPack.source||"YanDao English Library"}`,'subtle'),lines(btn("Today's Words Only",()=>startSession('words',{scope:'today'}),'btn'),btn("Today's Sentences Only",()=>startSession('sentences',{scope:'today'}),'btn'),btn('Mixed Daily Practice',()=>startSession('mixed',{scope:'today'}),'btn primary')));app.append(panel);}
}
function sourceHref(meta){const safe=safeSourceUrl(meta?.sourceUrl);if(meta?.youtubeVideoId){const base=safe||`https://www.youtube.com/watch?v=${encodeURIComponent(meta.youtubeVideoId)}`;try{const url=new URL(base);if(meta.youtubeStartSeconds!==null&&meta.youtubeStartSeconds!==undefined)url.searchParams.set('t',String(Math.max(0,Math.floor(Number(meta.youtubeStartSeconds)||0))));return url.toString();}catch{return null;}}return safe;}
function sourcePanel(raw,label="View original source"){
  const meta=normalizeSourceMeta(raw||{});if(!meta.sourceName&&!meta.sourceId&&!meta.sourceUrl&&!meta.sourceLocator&&!meta.learningGoal)return null;
  const box=div('source-trace');box.append(el('span',"SOURCE TRACE",'eyebrow'));
  const name=meta.sourceName||meta.sourceType||"Local material";const details=[name,meta.sourceId,meta.sourceLocator,meta.sourceDate].filter(Boolean).join(' · ');box.append(p(details,'tiny'));
  if(meta.learningGoal)box.append(p(`Learning goal: ${meta.learningGoal}`,'tiny'));
  const rawUrl=raw?.sourceUrl||raw?.source_url||'';const href=(!rawUrl||safeSourceUrl(rawUrl))?sourceHref(meta):null;if(href){const link=el('a',label,'source-link');link.href=href;link.target='_blank';link.rel='noopener noreferrer';box.append(link);}else if(rawUrl)box.append(p("URL failed safety validation; showing source label only.",'tiny'));
  return box;
}
function inferredWeaknesses(){
  const rows=[...(data.weaknesses||[])];
  for(const item of data.items){const history=data.attempts.filter(attempt=>attempt.itemId===item.id);const hasError=item.status==='N'||item.status==='V'||history.some(attempt=>attempt.status==='N');if(!hasError)continue;const target=item.target||item.text||'';rows.push(makeWeakness({id:`weakness:item:${item.id}`,sourceType:item.sourceType||'practice',sourceId:item.sourceId||item.packId||item.id,sourceItemId:item.id,sourceName:item.source||"Web Practice",sourceUrl:item.sourceUrl,sourceLocator:item.sourceLocator,targetExpression:target,skillType:item.skillType||'Unclassified',evidenceType:'real_error',retrievalStatus:item.status==='N'?'LEARNING':'PROMPTED',contexts:[{id:`item:${item.id}:transfer`,prompt:`Create a new English sentence using “${target}” in a different situation.`,referenceAnswer:item.example||item.text,hints:['Change the person, place or purpose.'],source:item}]}));}
  for(const task of transferTasks()){const source=normalizeSourceMeta(task);rows.push(makeWeakness({id:`weakness:transfer:${task.id}`,...source,targetExpression:task.targetExpression||task.target_expression||'',skillType:task.skillType||task.skill_type||'Transfer / Application',evidenceType:'pack_transfer',retrievalStatus:'UNTESTED',taskType:task.taskType||task.task_type||'general_transfer',contexts:task.contexts?.length?task.contexts:[{id:`${task.id}:context-1`,prompt:task.prompt,referenceAnswer:task.referenceAnswer,hints:task.hints,source:task}]}));}
  for(const diag of (data.listeningDiagnosticAttempts||[])){if(!['unclear','partial'].includes(diag?.comprehensionSelfReport)&&diag?.status!=='vague_weak_form_queued')continue;const item=(data.items||[]).find(x=>x.id===diag.itemId);const target=item?.target||item?.text||diag.weakFormCloze||diag.itemId||'Listening item';rows.push(makeWeakness({id:`weakness:listening:${diag.itemId||diag.id}`,sourceType:'listening',sourceId:diag.packId||item?.packId||diag.id,sourceItemId:diag.itemId||diag.id,sourceName:item?.source||'Listening Practice',sourceUrl:item?.sourceUrl,sourceLocator:item?.sourceLocator,targetExpression:target,skillType:'Listening Comprehension',evidenceType:'real_error',retrievalStatus:diag.comprehensionSelfReport==='unclear'?'LEARNING':'PROMPTED',contexts:[{id:`listening:${diag.itemId||diag.id}:transfer`,prompt:`Listen again and paraphrase the key idea from: “${String(item?.text||diag.weakFormCloze||target).slice(0,120)}”`,referenceAnswer:item?.text||'',hints:Array.isArray(diag.maskedFunctionWords)&&diag.maskedFunctionWords.length?[`Watch reduced function words: ${diag.maskedFunctionWords.join(', ')}`]:['Listen for stressed content words first.'],source:item||diag}]}));}
  return mergeWeaknesses([],rows);
}
function transferGroups(){const rows=inferredWeaknesses(),attempts=data.transferAttempts||[],now=Date.now();return {errors:rows.filter(row=>row.evidenceType==='real_error'||row.retrievalStatus==='LEARNING'),pending:rows.filter(row=>row.retrievalStatus==='UNTESTED'&&!row.nextReviewAt),due:rows.filter(row=>row.nextReviewAt&&new Date(row.nextReviewAt).getTime()<=now||row.retrievalStatus==='REVIEW_DUE'),all:rows,attempts};}
function renderTransferHub(){
  const groups=transferGroups();
  app.append(el('div',"TRANSFER & MASTERY",'eyebrow'),h('h1','Transfer Output Studio'),p("Separate real errors, unverified items, and due transfers. Produce independently first, then reveal hints and retest in a new context.",'lead'));
  const intro=section('transfer-room-card');
  intro.append(h('h2','Transfer & Mastery'),p("Reading alone never counts as mastery, and viewing a model answer never counts as independent recall. Recordings stay in local IndexedDB; text evidence remains in your study log.",'subtle'),lines(btn('Back to Practice',()=>setPage('training'),'btn ghost')));
  app.append(intro);
  for(const [key,title,desc] of [['errors',"Real Errors","From actual N/V ratings, misses, or confirmed weaknesses."],['pending',"Unverified","Source or study material exists, but independent transfer isn't verified yet."],['due',"Due Transfer","Previously tested and due for a fresh context retest."]]){
    const box=section('transfer-group');
    box.append(h('h2',title),p(`${desc} · ${groups[key].length} items`,'subtle'));
    if(!groups[key].length) box.append(p("No items to display yet.",'empty'));
    else {
      const list=el('ul','','list');
      groups[key].slice(0,30).forEach(row=>{
        const li=el('li');const info=div();
        info.append(el('div',row.targetExpression||"Open Expression",'item-title'),el('div',`${row.skillType} · ${row.sourceName||row.sourceType||"Unknown source"} · ${row.retrievalStatus}`,'item-sub'));
        const side=div('head-actions');side.append(btn('Start Transfer',()=>startWeaknessTransfer(row),'btn primary'));li.append(info,side);list.append(li);
      });
      box.append(list);
    }
    app.append(box);
  }
}
function startWeaknessTransfer(weakness){const contextIndex=0;data.activeTransfer={id:`transfer-session:${Date.now()}`,weaknessId:weakness.id,contextIndex,state:'input',draft:'',hintLevel:0,hintEvents:[],startedAt:new Date().toISOString(),attemptId:null};if(save()){page='transferPractice';render();}}
function activeWeaknessTransfer(){const state=data.activeTransfer;if(!state)return null;const weakness=inferredWeaknesses().find(row=>row.id===state.weaknessId);const context=weakness?.contexts?.[Number(state.contextIndex)||0];return weakness&&context?{state,weakness,context}:null;}
function transferHintText(context,weakness,level){const hints=context.hints||[];if(level<=0)return '';if(level<=hints.length)return hints[level-1];if(level===hints.length+1&&weakness.targetExpression)return `Target expression: ${weakness.targetExpression}`;return "Change the person, time, or purpose and express it in your own English.";}
let recordingController=null;
let activeLocalAudioUrl=null;
let activeLocalSeqToken=0;
let activeLocalAudioStop=null;
function stopLocalAudio(){activeLocalSeqToken++;const stopCb=activeLocalAudioStop;activeLocalAudioStop=null;if(activeLocalAudioUrl){try{URL.revokeObjectURL(activeLocalAudioUrl);}catch{}activeLocalAudioUrl=null;}if(activeLocalAudio){try{activeLocalAudio.pause();activeLocalAudio.onended=null;activeLocalAudio.onerror=null;activeLocalAudio.src='';}catch{}activeLocalAudio=null;}if(stopCb){try{stopCb();}catch{}}}
function playReferenceAudio(url,text=''){const safe=safeAudioUrl(url);if(!safe){speakEnglish(text);return;}stopSpeech();stopActiveAudio();stopLocalAudio();const audio=new Audio(safe);audio.playbackRate=Math.max(0.5,Math.min(1.5,Number(data.settings?.speechRate)||1));activeLocalAudio=audio;audio.onended=()=>{if(activeLocalAudio===audio)stopLocalAudio();};audio.onerror=()=>{if(activeLocalAudio===audio)stopLocalAudio();notify("Reference audio failed to load; continue with device TTS.");};audio.play().catch(()=>{if(activeLocalAudio===audio)stopLocalAudio();notify("Tap Play to start reference audio.");});}
function recordingPanelKey(meta){return JSON.stringify([meta.weaknessId||'',meta.taskId||'',meta.attemptId||'',meta.role||'']);}
function activeRecordingPanel(meta){const key=recordingPanelKey(meta);return Array.from(app.querySelectorAll('.recording-panel')).find(panel=>panel.dataset.recordingKey===key)||null;}
function refreshRecordingPanel(meta){const panel=activeRecordingPanel(meta);if(panel)panel.replaceWith(renderRecordingControls(meta));}
function renderRecordingControls(meta){const panel=section('recording-panel');panel.dataset.recordingKey=recordingPanelKey(meta);panel.append(h('h3',meta.followAlong?"Shadowing Recording":"Speaking Recording",'question-label'));const capability=recordingCapability();if(!capability.supported){panel.append(p(`${capability.reason} Enable in Settings → Safari → Microphone, or keep using text input.`,'hint'));return panel;}if(meta.followAlong)panel.append(lines(btn(meta.audioUrl?"Play Reference Audio":"Play Device TTS",()=>meta.audioUrl?playReferenceAudio(meta.audioUrl,meta.text):speakEnglish(meta.text),'btn secondary'),btn("Stop Playback",()=>{stopSpeech();stopActiveAudio();stopLocalAudio();},'btn ghost')));const row=lines();const active=recordingController?.meta?.weaknessId===meta.weaknessId&&recordingController?.meta?.attemptId===meta.attemptId&&recordingController?.meta?.role===meta.role;if(active){const status=el('span',"Recording · 00:00",'tiny');const timer=setInterval(()=>{if(!status.isConnected||!recordingController||recordingController.meta.attemptId!==meta.attemptId){clearInterval(timer);return;}status.textContent=`Recording · ${fmtTime(Date.now()-recordingController.startedAt)}`;},250);row.append(btn('Stop Recording',stopActiveRecording,'btn danger'),status);}else row.append(btn(meta.role==='retry'?'Re-record':meta.followAlong?'Record Shadowing':'Start Recording',()=>startActiveRecording(meta),'btn secondary'));panel.append(row);const list=div('recording-list');panel.append(list);listRecordings({weaknessId:meta.weaknessId,taskId:meta.taskId}).then(rows=>{const origRow=rows.find(item=>item.role==='original');const retryRow=rows.find(item=>item.role==='retry');if(origRow&&retryRow){const cmpBar=div('recording-row');cmpBar.append(btn("▶ Play 1st Attempt",()=>playLocalRecording(origRow.id),'btn secondary small-btn'),btn("▶ Play Retry",()=>playLocalRecording(retryRow.id),'btn secondary small-btn'),btn('🔁 Play Both (0.5s Gap)',()=>playSequentialLocalRecordings([origRow.id,retryRow.id],500),'btn primary small-btn'));list.append(cmpBar);}rows.filter(item=>item.role===meta.role).forEach(item=>{const line=div('recording-row');const short=item.durationMs>0&&item.durationMs<5000?" · may be incomplete":'';line.append(el('span',`${item.role==='retry'?"My Retry":"My 1st Attempt"} · ${fmtTime(item.durationMs||0)}${short}`,'tiny'),btn(item.role==='retry'?"Play My Retry":"Play My 1st Attempt",()=>playLocalRecording(item.id),'btn ghost'),btn("Export",()=>exportLocalRecording(item.id),'btn ghost'));list.append(line);});}).catch(()=>{list.append(p("Audio recordings unavailable right now; text practice is unaffected.",'tiny'));});return panel;}
async function playSequentialLocalRecordings(ids=[],gapMs=500){stopSpeech();stopActiveAudio();stopLocalAudio();const seqToken=activeLocalSeqToken;for(let idx=0;idx<ids.length;idx++){if(seqToken!==activeLocalSeqToken)return;const row=await getRecording(ids[idx]).catch(()=>null);if(seqToken!==activeLocalSeqToken)return;if(!row?.blob)continue;await new Promise(resolve=>{let settled=false;const url=URL.createObjectURL(row.blob);const audio=new Audio(url);const finish=()=>{if(settled)return;settled=true;if(activeLocalAudioStop===finish)activeLocalAudioStop=null;if(activeLocalAudioUrl===url){try{URL.revokeObjectURL(url);}catch{}activeLocalAudioUrl=null;}if(activeLocalAudio===audio){try{audio.onended=null;audio.onerror=null;audio.src='';}catch{}activeLocalAudio=null;}resolve();};activeLocalAudio=audio;activeLocalAudioUrl=url;activeLocalAudioStop=finish;audio.onended=finish;audio.onerror=finish;audio.play().catch(finish);});if(seqToken!==activeLocalSeqToken)return;if(idx<ids.length-1)await new Promise(r=>setTimeout(r,gapMs));}}
async function startActiveRecording(meta){const capability=recordingCapability();if(!capability.supported)return notify("Audio recording isn't supported in this browser; text practice remains available.");stopSpeech();stopActiveAudio();stopLocalAudio();if (typeof clearRadioRepeat3 === 'function') clearRadioRepeat3();if(typeof stopAllRadioPlayback==='function')stopAllRadioPlayback();try{if(typeof navigator!=='undefined'&&navigator.audioSession){navigator.audioSession.type='play-and-record';}}catch{}try{const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});if(!activeRecordingPanel(meta)){stream.getTracks().forEach(track=>track.stop());return;}let recorder;let chosenMime=capability.mimeType||'';try{recorder=chosenMime?new MediaRecorder(stream,{mimeType:chosenMime}):new MediaRecorder(stream);}catch{chosenMime='';recorder=new MediaRecorder(stream);}const effectiveMime=recorder.mimeType||chosenMime||'audio/mp4';const chunks=[];const controller={recorder,stream,chunks,meta:{...meta,mimeType:effectiveMime},startedAt:Date.now(),renderAfterStop:true,interrupted:false,onVis:null};recordingController=controller;const tracks=stream.getAudioTracks?stream.getAudioTracks():stream.getTracks();tracks.forEach(t=>{t.onended=()=>{controller.interrupted=true;stopActiveRecording({renderAfter:false});};});controller.onVis=()=>{if(document.hidden){controller.interrupted=true;stopActiveRecording({renderAfter:false});}};document.addEventListener('visibilitychange',controller.onVis);recorder.ondataavailable=event=>{if(event.data?.size)chunks.push(event.data);};recorder.onstop=async()=>{if(controller.onVis)document.removeEventListener('visibilitychange',controller.onVis);try{const blob=new Blob(chunks,{type:recorder.mimeType||effectiveMime});if(!validRecordingBlob(blob,controller.interrupted)){notify(typeof window==="undefined"?"Recording was empty or incomplete. \u8bf7\u91cd\u65b0\u5f55\u5236":"Recording was empty or incomplete. Please try again.");return;}const saved=await putRecording({...meta,mimeType:recorder.mimeType||effectiveMime,durationMs:Date.now()-controller.startedAt},blob);meta.onSaved?.(saved);notify(typeof window==="undefined"?"Recording saved locally. \u5f55\u97f3\u5df2\u4fdd\u5b58\u5728\u672c\u673a":"Recording saved locally.");}catch(error){notify(`Recording save failed: ${error.message}; your text answer is still safe.`);}finally{stream.getTracks().forEach(track=>track.stop());try{if(typeof navigator!=='undefined'&&navigator.audioSession){navigator.audioSession.type='playback';}}catch{}if(recordingController===controller)recordingController=null;if(controller.renderAfterStop)refreshRecordingPanel(meta);}};recorder.start();refreshRecordingPanel(meta);}catch(error){try{if(typeof navigator!=='undefined'&&navigator.audioSession){navigator.audioSession.type='playback';}}catch{}notify(error?.name==='NotAllowedError'?"Microphone permission denied (enable in Settings → Safari → Microphone). Text practice remains available.":`Could not start recording (${error?.name||"Try again or pause other audio first"}); text practice remains available.`);}}
function stopActiveRecording({renderAfter=true}={}){const controller=recordingController;if(!controller?.recorder||controller.recorder.state!=='recording')return false;controller.renderAfterStop=renderAfter;if(!renderAfter)controller.interrupted=true;controller.recorder.stop();return true;}
async function playLocalRecording(id){try{const row=await getRecording(id);if(!row?.blob)return notify("Local recording not found.");stopSpeech();stopActiveAudio();stopLocalAudio();const url=URL.createObjectURL(row.blob);const audio=new Audio(url);activeLocalAudio=audio;activeLocalAudioUrl=url;const done=()=>{if(activeLocalAudio===audio)stopLocalAudio();};audio.onended=done;audio.onerror=done;await audio.play();}catch(error){stopLocalAudio();notify(`Unable to play recording: ${error.message}`);}}
async function exportLocalRecording(id){try{const row=await getRecording(id);if(!row?.blob)return notify("Local recording not found.");const fname=`english-cultivation-${row.role}-${row.createdAt.replaceAll(':','-')}.${row.mimeType.includes('mp4')?'m4a':'webm'}`;await triggerIosSafeFileExport(fname,row.blob,row.mimeType||'audio/mp4');}catch(error){notify(`Unable to export recording: ${error.message}`);}}
function renderTransferPractice(){
  const active=activeWeaknessTransfer();if(!active){setPage('transferHub');return;}
  const {state,weakness,context}=active;const taskType=weakness.taskType||'general_transfer';const box=section('transfer-practice');
  const title=taskType==='writing'?'Writing Practice':taskType==='grammar'?'Grammar Transformation':taskType==='speaking'||taskType==='reading_to_speaking'?'IELTS Speaking Practice':"Produce Independently, Then Transfer";
  box.append(el('div',`TRANSFER · ${taskType.toUpperCase()}`,'eyebrow'),h('h1',title),p(`Status: ${weakness.retrievalStatus} · ${weakness.skillType}`,'tiny'));
  const source=sourcePanel(weakness);if(source)box.append(source);
  const prompt=section('panel');prompt.append(h('h2',context.prompt));
  if(state.state==='input'){
    const hintText=transferHintText(context,weakness,state.hintLevel);if(hintText)prompt.append(p(hintText,'hint'));
    const input=textarea(state.draft,taskType==='writing'?"Writing draft (optional 80–100 words)…":taskType==='grammar'?"Rewrite the sentence independently first…":"Answer independently in English first…");input.classList.add('answer-input');focusForMobile(input);input.addEventListener('input',()=>{state.draft=input.value;scheduleDraftSave();});
    if(taskType==='writing'){const counter=el('div',`Word count: ${state.draft.trim()?state.draft.trim().split(/\s+/).length:0} · Suggested 80–100 words`,'tiny');input.addEventListener('input',()=>{counter.textContent=`Word count: ${input.value.trim()?input.value.trim().split(/\s+/).length:0} · Suggested 80–100 words`;});prompt.append(counter);}
    prompt.append(field(taskType==='writing'?"Writing Draft":taskType==='grammar'?"Independent Rewrite":"Your Independent Answer",input));
    const speaking=taskType==='speaking'||taskType==='reading_to_speaking';if(speaking)prompt.append(renderRecordingControls({weaknessId:weakness.id,taskId:context.id,attemptId:state.attemptId||state.id,role:'original'}));
    const actions=[btn(state.hintLevel?'Show Next Hint':'Need a Hint',()=>{state.hintLevel=Math.min(state.hintLevel+1,(context.hints||[]).length+2);state.hintEvents=[...(state.hintEvents||[]),{level:state.hintLevel,at:new Date().toISOString()}];save();render();},'btn ghost')];if(speaking)actions.push(btn("Save Recording & Submit Attempt",()=>submitWeaknessRecordingOnly(active),'btn secondary'));actions.push(btn(taskType==='writing'?'Submit Draft':'Submit Answer',()=>submitWeaknessTransfer(active,input.value),'btn primary'));prompt.append(lines(...actions));
  }else{
    const row=(data.transferAttempts||[]).find(item=>item.id===state.attemptId)||data.transferAttempts?.at(-1);
    prompt.append(p(`1st attempt: ${row?.firstAnswer||"(Audio attempt, not transcribed)"}`,'small-block'),p(`Reference: ${context.referenceAnswer||"Not provided"}`,'small-block'));
    if(row?.recordingOnly)prompt.append(p("Recording saved; language quality not yet assessed.",'hint'));
    if(row?.rating)prompt.append(p(`Evidence: ${row.evidenceType||transferEvidenceStatus(row)} · Next retest: ${weakness.nextReviewAt?new Date(weakness.nextReviewAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}):"Not scheduled"}`,'success'));else{prompt.append(h('h3','Rate Your Recall'));const ratings=lines(...[['K',"Independent",'k'],['V',"Still vague",'v'],['N',"Needs relearning",'n']].map(([rating,label,cls])=>{const b=el('button','','self-btn '+cls);b.append(h('strong',rating),el('small',label));b.addEventListener('click',()=>rateWeaknessTransfer(active,rating));return b;}));prompt.append(ratings);}
    if(row?.rating&&weakness.contexts.length>Number(state.contextIndex)+1)prompt.append(btn('Next Context Retest',()=>{state.contextIndex++;state.state='input';state.draft='';state.hintLevel=0;state.hintEvents=[];state.attemptId=null;save();render();},'btn primary'));else if(row?.rating)prompt.append(btn('Back to Weak List',()=>{data.activeTransfer=null;save();setPage('transferHub');},'btn primary'));
  }
  box.append(prompt,lines(btn('Pause & Weak List',()=>{save();setPage('transferHub');},'btn ghost')));app.append(box);
}
function submitWeaknessRecordingOnly(active){const {state,weakness,context}=active;const row=normalizeTransferAttempt({id:`transfer-attempt:${Date.now()}`,weaknessId:weakness.id,contextId:context.id,firstAnswer:'',hintUsed:state.hintLevel>0,hintEvents:state.hintEvents,referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:new Date().toISOString(),retryAnswer:'',rating:null,evidenceType:'voice_recording',at:new Date().toISOString(),recordingOnly:true,sourceSnapshot:normalizeSourceMeta(weakness)});data.transferAttempts=mergeTransferAttempts(data.transferAttempts||[],[row]);state.attemptId=row.id;state.state='revealed';if(save())render();}
function submitWeaknessTransfer(active,answer){const {state,weakness,context}=active;const row=normalizeTransferAttempt({id:`transfer-attempt:${Date.now()}`,weaknessId:weakness.id,contextId:context.id,firstAnswer:String(answer||''),hintUsed:state.hintLevel>0,hintEvents:state.hintEvents,referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:new Date().toISOString(),evidenceType:state.hintLevel>0?'prompted':'independent_recall',at:new Date().toISOString(),sourceSnapshot:normalizeSourceMeta(weakness)});data.transferAttempts=mergeTransferAttempts(data.transferAttempts||[],[row]);state.attemptId=row.id;state.state='revealed';if(save())render();}
function rateWeaknessTransfer(active,rating){const {state,weakness}=active;const row=(data.transferAttempts||[]).find(item=>item.id===state.attemptId);if(!row)return;row.rating=rating;row.delayed=Boolean(weakness.lastTransferAt&&Date.now()-new Date(weakness.lastTransferAt).getTime()>86400000);row.evidenceType=transferEvidenceStatus(row);const schedule=scheduleReview(rating,{intervalDays:weakness.intervalDays||0,learningStage:'review'},new Date());weakness.nextReviewAt=schedule.dueAt;weakness.lastTransferAt=new Date().toISOString();weakness.retrievalStatus=row.evidenceType;weakness.intervalDays=schedule.intervalDays;if(save())render();}

/** Explicit clipboard action only; nothing here transmits private learning material. */
async function copyTextReliable(value){
  const str=String(value??'');
  if(navigator?.clipboard?.writeText){
    try{await navigator.clipboard.writeText(str);return true;}catch{}
  }
  if(typeof document==='undefined')throw Error('Clipboard unsupported');
  const ta=document.createElement('textarea');
  ta.value=str;
  ta.setAttribute('readonly','');
  ta.style.cssText='position:fixed;left:-9999px;top:0;font-size:16px;opacity:0;';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try{ta.setSelectionRange(0,str.length);}catch{}
  let ok=false;
  try{ok=Boolean(document.execCommand('copy'));}finally{ta.remove();}
  if(!ok)throw Error('Clipboard copy failed');
  return true;
}
function latestCentralHandoff(){
  const report=data.reports?.at(-1)||null;
  const words=collectSavedReadingWords(data.items,data.readingMarks,data.readings);
  if(!report&&!words.length)return '';
  return centralLearningHandoff({report,readingWords:words,generatedAt:new Date().toISOString()});
}
function showHandoffCopyFallback(value){
  document.getElementById('handoff-copy-dialog')?.remove();
  const overlay=div('switch-backdrop');overlay.id='handoff-copy-dialog';const closeModal=bindModalDismiss(overlay);
  const card=section('switch-dialog');
  const input=textarea(value,"Manually Copy Study Handoff Text");input.readOnly=true;input.rows=9;
  card.append(h('h2',"Manually Copy English Handoff Text"),p("Safari blocked auto-copy. Long-press the text, tap Copy, and paste it into your assistant.",'subtle'),field("Includes latest Battle Report & saved reading words",input),lines(btn('Select All',()=>{input.focus();input.select();},'btn secondary'),btn('Close',closeModal,'btn ghost')));
  overlay.append(card);document.body.append(overlay);input.focus();input.select();
}
async function copyCentralLearningHandoff(){
  const value=latestCentralHandoff();
  if(!value){notify("No Battle Report or saved reading words yet. Complete a session first.");return;}
  try{
    await copyTextReliable(value);
    notify("Copied: latest Battle Report + saved reading words.");
  }catch{showHandoffCopyFallback(value);}
}
function exportCentralLearningHandoff(){
  const value=latestCentralHandoff();
  if(!value){notify("No study handoff materials ready to export yet.");return;}
  download('central-english-handoff-'+shanghaiDateStamp()+'.md',value,'text/markdown;charset=utf-8');
  notify("Download started. Check your Files app to confirm it saved.");
}
function latestCentralFeedback(){return buildCentralLearningFeedback({report:data.reports?.at(-1)||null,generatedAt:new Date().toISOString()});}
function centralFeedbackJSON(){const fb=latestCentralFeedback();const enriched=(fb&&typeof fb==='object')?{...fb,stream_a_queue:getStreamAQueue(data),dual_channel_bridge_summary:summarizeDualChannelTracks(data)}:fb;return JSON.stringify(enriched,null,2);}
async function copyCentralFeedback(){const value=centralFeedbackJSON();try{await copyTextReliable(value);notify("Copied feedback JSON for next-session planning (stays local, never auto-uploaded).");}catch{showHandoffCopyFallback(value);}}
function exportCentralFeedback(){const value=centralFeedbackJSON();const stamp=shanghaiDateStamp();download(`central-english-feedback-${stamp}.json`,value,'application/json');notify("Exported structured feedback JSON. Check your Files app to confirm.");}
function isIosStandalonePwa(){try{return Boolean((typeof navigator!=='undefined'&&navigator.standalone===true)||(typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches&&/iPad|iPhone|iPod/.test(navigator.userAgent||'')));}catch{return false;}}
async function triggerIosSafeFileExport(name,blob,mime='application/octet-stream'){if(isIosStandalonePwa()&&typeof navigator!=='undefined'&&typeof navigator.share==='function'&&typeof File==='function'){try{const file=new File([blob],name,{type:mime||blob.type||'application/octet-stream'});if(!navigator.canShare||navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return true;}}catch(err){if(err?.name==='AbortError')return true;}}const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);return false;}
function downloadBytes(name,bytes,mime='application/octet-stream'){triggerIosSafeFileExport(name,new Blob([bytes],{type:mime}),mime);}
function sourcePackForHandover(report){
  const stored=data.dailyPack?.sourcePack;
  if(!stored?.raw)return {unavailableReason:data.dailyPack?.sourcePackUnavailableReason||"Original pack wasn't stored during import; older journeys can't safely rebuild raw JSON."};
  try{
    const bytes=new TextEncoder().encode(stored.raw),parsed=JSON.parse(stored.raw);
    if(!isSupportedSourcePackSchema(parsed?.schema_version)||!parsed?.pack_id)throw Error("Original learning pack is missing schema_version 2.0 or pack_id.");
    if(report?.pack_id&&report.pack_id!==parsed.pack_id)throw Error("Battle Report pack_id does not match the original learning pack.");
    if(data.dailyPack?.packId&&data.dailyPack.packId!==parsed.pack_id)throw Error("Current learning pack ID does not match the original pack.");
    return {...stored,bytes,packId:parsed.pack_id,schemaVersion:parsed.schema_version,provenance:stored.provenance||{type:'imported_daily_pack',source:'local file'}};
  }catch(error){return {unavailableReason:`Original learning pack cannot be safely exported: ${error.message}`};}
}
function reportRecordingIds(report){const ids=new Set();for(const row of (report?.attempts||[])){for(const id of (row.recording_ids||[]))ids.add(id);}for(const row of (report?.transfer_attempts||[])){for(const id of (row.recordingIds||row.recording_ids||[]))ids.add(id);}for(const row of (report?.reading_analysis?.retelling_attempts||[])){for(const id of (row.recordingIds||row.recording_ids||[]))ids.add(id);}for(const row of (report?.comic_theater_evidence?.attempts||[])){for(const id of (row.recordingIds||row.recording_ids||[]))ids.add(id);}for(const p of Object.values(data.companionState?.progress||{})){for(const arr of Object.values(p?.recordingIds||{})){for(const id of (Array.isArray(arr)?arr:[]))ids.add(id);}}return [...ids];}

async function exportCentralHandover(includeRecordings=false){const report=reportFor();if(!report)return notify("Complete at least one session before exporting a handoff ZIP.");if(includeRecordings&&!confirm("Recordings will be written into a local ZIP file (never uploaded). Continue?"))return;const ids=includeRecordings?reportRecordingIds(report):[];const recordings=[];try{for(const id of ids){const row=await getRecording(id);if(!row?.blob)continue;const bytes=new Uint8Array(await row.blob.arrayBuffer());recordings.push({...row,bytes,sha256:await sha256Hex(bytes)});}const sourcePack=sourcePackForHandover(report);if(sourcePack.bytes)sourcePack.sha256=await sha256Hex(sourcePack.bytes);const feedback=JSON.parse(centralFeedbackJSON());const liveStreamA=getStreamAQueue(data);const reportWithStreamA=(report&&typeof report==='object')?{...report,stream_a_queue:liveStreamA}:report;const packageData=handoverEntries({report:reportWithStreamA,feedback,pack:data.dailyPack,sourcePack,recordings});const zip=zipStore(packageData.entries);const reread=readZipStore(zip.bytes);const manifestEntry=reread.find(entry=>entry.name==='manifest.json');if(!manifestEntry)throw Error("Export verification failed: missing manifest.json.");const checked=JSON.parse(new TextDecoder().decode(manifestEntry.bytes));if(Number(checked.actual_packaged_count??0)!==recordings.filter(row=>row.bytes.length>0).length)throw Error("Export verification failed: recording count mismatch.");if(checked.source_pack_included){const packEntry=reread.find(entry=>entry.name==='learning-pack.json');if(!packEntry)throw Error("Export verification failed: missing learning-pack.json.");if(checked.source_pack_sha256!==await sha256Hex(packEntry.bytes))throw Error("Export verification failed: original pack SHA-256 mismatch.");}const recStatus=describeHandoverRecordings({report,manifest:checked,includeRecordings});lastHandoverExportStatus={...recStatus,fileCount:packageData.entries.length,reportId:report.report_id||null,at:new Date().toISOString()};markReportExported(report);downloadBytes(`english-cultivation-central-handover-${report.session_id||Date.now()}.zip`,zip.bytes,'application/zip');if(recStatus.complete){notify(`Handoff ZIP created (${packageData.entries.length} files): ${recStatus.summaryText}. Nothing is uploaded automatically.`);}else{notify(`Saved available materials (${packageData.entries.length} files), recordings incomplete: ${recStatus.summaryText}.`);}render();}catch(error){notify(`Handoff export or verification failed: ${error.message}; original recordings and records are unchanged.`);}}


function renderMore(){
  app.append(el('div',"ME · MORE",'eyebrow'),h('h1',"Materials & Settings"),p("Manage packs, Battle Reports, and preferences.",'lead'));
  const vaultStrip=div('yd-vault-status-strip');
  const lastBackupRaw=data.settings?.lastBackupExportAttemptAt;
  const lastBackupMs=lastBackupRaw?Date.parse(lastBackupRaw):NaN;
  const backupAgeDays=Number.isFinite(lastBackupMs)?Math.max(0,Math.floor((Date.now()-lastBackupMs)/86400000)):null;
  const backupLabel=backupAgeDays===null?'Never':backupAgeDays===0?'Today':`${backupAgeDays}d ago`;
  const backupWarn=backupAgeDays===null||backupAgeDays>=7;
  const isOnline=typeof navigator==='undefined'||navigator.onLine!==false;
  const vaultItems=[
    {label:'Cards',value:String((data.items||[]).length),warn:false},
    {label:'Reports',value:String((data.reports||[]).length),warn:false},
    {label:'Backup',value:backupLabel,warn:backupWarn},
    {label:'Status',value:isOnline?'Online':'Offline',warn:!isOnline}
  ];
  for(const vi of vaultItems){
    const pill=div(`yd-vault-stat${vi.warn?' is-warn':''}`);
    pill.append(el('span',vi.label,'yd-vault-stat-label'),el('strong',vi.value,'yd-vault-stat-val'));
    vaultStrip.append(pill);
  }
  app.append(vaultStrip);
  const grid=div('feature-grid more-grid');
  for(const [title,desc,pageName,icon] of [["Library","Import learning packs, CSV, TXT, and Markdown.",'library','▤'],["Saved Reading Words","View and copy words and sentences saved while reading.",'readingVocabulary','Aa'],["Battle Reports","View, copy, and download real session records.",'reports','▥'],["Progress","View real study minutes, trends, and K/V/N.",'progress','↗']]){const b=el('button','','mode-card feature-card');b.type='button';b.append(el('div',icon,'mode-icon'),h('strong',title),el('span',desc));b.addEventListener('click',()=>setPage(pageName));grid.append(b);}
  const radioTile=el('button','','mode-card feature-card');radioTile.type='button';radioTile.append(el('div','🎧','mode-icon'),h('strong','🎧 Pocket Radio'),el('span','Audio Recap & passive ear-soak player (also built into Daily Journey finish).'));radioTile.addEventListener('click',()=>launchJourneyAudioRecap());grid.append(radioTile);
  const compMod=resolveActiveCompanionModule(data);
  const compTile=el('button','','mode-card feature-card');compTile.type='button';compTile.append(el('div','📄','mode-icon'),h('strong',compMod?.homeLabel||'📄 Paper Companion'),el('span','Standalone Phonics / HVPT & paper companion lab (also packable into Focus Spotlight).'));compTile.addEventListener('click',()=>setPage('companion'));grid.append(compTile);
  app.append(grid);
  const handoff=section('settings-card');
  const handoffActions=div('handoff-actions-grid');
  handoffActions.append(btn("Copy Latest Study Evidence",copyCentralLearningHandoff,'btn primary'),btn('Download Markdown',exportCentralLearningHandoff,'btn secondary'),btn('Copy Feedback',copyCentralFeedback,'btn secondary'),btn('Export JSON',exportCentralFeedback,'btn ghost'));
  handoff.append(h('h2',"Handoff Summary"),p("Compile latest Battle Report and saved words (local copy only, never uploaded).",'subtle'),handoffActions);
  app.append(handoff);
  const settings=section('settings-card');settings.append(h('h2',"Data Safety & Study Settings"),p("Theme, voice, hints, backups, and local recording checks.",'subtle'),lines(btn("Open Settings & Data Safety",()=>setPage('settings'),'btn primary'),btn('Help',showGuide,'btn secondary')));app.append(settings);
}


async function exportStageCheckpointHandover(stageKey){
  const j=data.dailyJourney;
  if(!j||j.finishedAt){return exportCentralHandover(false);}
  const stage=stageKey||journeyStage()||j.completed?.at(-1)?.stage||j.steps?.[0];
  if(!stage)return notify("Start a learning stage first before exporting a stage report.");
  const readingIds=new Set(journeyReadings().map(r=>r.id));
  const report=buildStageCheckpointReport({
    stage,data,journey:j,buildBattleReportFn:buildBattleReport,
    journeyReadings:journeyReadings(),
    journeyVocabularyTasks:journeyVocabularyTasks(),
    journeyTransferAttempts:journeyTransferAttemptsForReport(j),
    journeyReadingMarks:journeyReadingMarksForReport(j,readingIds),
    inferredWeaknesses:inferredWeaknesses(),
    radioSessionLog,
    companionEvidence:summarizeCompanionEvidence(data),
    streamAQueue:getStreamAQueue(data),
    activeSession:data.activeSession,
    appVersion:APP_VERSION
  });
  if(!report)return notify("No exportable study data in the current stage yet.");
  const includeRecs=['transfer','speech','comicTheater','listening','reading'].includes(stage)&&reportRecordingIds(report).length>0;
  const ids=includeRecs?reportRecordingIds(report):[];
  const recordings=[];
  try{
    for(const id of ids){const row=await getRecording(id);if(!row?.blob)continue;const bytes=new Uint8Array(await row.blob.arrayBuffer());recordings.push({...row,bytes,sha256:await sha256Hex(bytes)});}
    const sourcePack=sourcePackForHandover(report);
    if(sourcePack.bytes)sourcePack.sha256=await sha256Hex(sourcePack.bytes);
    const liveStreamA=getStreamAQueue(data);
    const reportWithStreamA={...report,stream_a_queue:liveStreamA};
    data.reports=[...(data.reports||[]).filter(r=>r.report_id!==report.report_id),reportWithStreamA];
    const feedback=JSON.parse(centralFeedbackJSON());
    feedback.report_scope='stage_checkpoint';
    feedback.checkpoint_stage=stage;
    feedback.journey_id=j.id;
    const packageData=handoverEntries({report:reportWithStreamA,feedback,pack:data.dailyPack,sourcePack,recordings});
    const zip=zipStore(packageData.entries);
    const reread=readZipStore(zip.bytes);
    const manifestEntry=reread.find(entry=>entry.name==='manifest.json');
    if(!manifestEntry)throw Error("Stage handoff verification failed: missing manifest.json.");
    recordStageCheckpointExport(j,stage,reportWithStreamA);
    markReportExported(reportWithStreamA);
    save();
    const label=STAGE_CHECKPOINT_LABELS[stage]||stage;
    const slug=String(stage).replace(/[^a-z0-9_-]/gi,'');
    downloadBytes(`english-cultivation-stage-${slug}-handover-${Date.now()}.zip`,zip.bytes,'application/zip');
    notify(`✅ Exported '${label}' stage report ZIP (batch #${report.checkpoint_seq}, ${packageData.entries.length} files). Your final full report remains intact!`);
    render();
  }catch(error){
    notify(`Stage report export failed: ${error.message}`);
  }
}
async function copyStageCheckpointMarkdown(stageKey){
  const j=data.dailyJourney;
  if(!j||j.finishedAt){return copyReport();}
  const stage=stageKey||journeyStage()||j.completed?.at(-1)?.stage||j.steps?.[0];
  if(!stage)return notify("Start a learning stage first before copying a stage report.");
  const readingIds=new Set(journeyReadings().map(r=>r.id));
  const report=buildStageCheckpointReport({
    stage,data,journey:j,buildBattleReportFn:buildBattleReport,
    journeyReadings:journeyReadings(),
    journeyVocabularyTasks:journeyVocabularyTasks(),
    journeyTransferAttempts:journeyTransferAttemptsForReport(j),
    journeyReadingMarks:journeyReadingMarksForReport(j,readingIds),
    inferredWeaknesses:inferredWeaknesses(),
    radioSessionLog,
    companionEvidence:summarizeCompanionEvidence(data),
    streamAQueue:getStreamAQueue(data),
    activeSession:data.activeSession,
    appVersion:APP_VERSION
  });
  if(!report)return notify("No copyable study data in the current stage yet.");
  const text=appendCheckpointHeaderToMarkdown(appendStreamAToBattleReport(battleReportMarkdown(report),data),report);
  data.reports=[...(data.reports||[]).filter(r=>r.report_id!==report.report_id),report];
  recordStageCheckpointExport(j,stage,report);
  save();
  const label=STAGE_CHECKPOINT_LABELS[stage]||stage;
  try{
    if(!navigator.clipboard?.writeText)throw Error('Clipboard unsupported');
    await navigator.clipboard.writeText(text);
    notify(`✅ Copied '${label}' stage text report (batch #${report.checkpoint_seq})!`);
    render();
  }catch{
    let ok=false;
    try{const area=textarea(text,'');area.style.position='fixed';area.style.left='-9999px';document.body.append(area);area.select();ok=Boolean(document.execCommand('copy'));area.remove();}catch{ok=false;}
    if(ok){notify(`✅ Copied '${label}' stage text report!`);render();}
    else{showHandoffCopyFallback(text);}
  }
}
const JOURNEY_LABELS={vocabulary:'Smart Vocab',words:'Words',spelling:'Spelling Forge',sentences:'Listen & Sentences',reading:'Reading',listening:'Listening',speech:'Speech',complexLab:'Complex Sentences',comicTheater:'Comic Theater',transfer:'Transfer Output',flexible:'Focus Spotlight'};
function journeyComicTheaters(){return Array.isArray(data.dailyPack?.comicTheater)?data.dailyPack.comicTheater:[];}
function moduleForItem(item){return item.module==='listening'?'listening':item.kind==='word'?'words':'sentences';}
function journeyVocabularyTasks(){
  const rawTasks=Array.isArray(data.dailyPack?.vocabularyPractice)?data.dailyPack.vocabularyPractice:[];
  if(rawTasks.length<=2)return rawTasks;
  const j=data.dailyJourney;
  const samePack=Boolean(j&&!j.finishedAt&&j.packId===data.dailyPack?.packId);
  if(samePack&&Array.isArray(j.vocabularyOrder)&&j.vocabularyOrder.length){
    const byId=new Map(rawTasks.map(t=>[t.id,t]));
    const ordered=[];
    const seen=new Set();
    for(const id of j.vocabularyOrder){
      const t=byId.get(id);
      if(t&&!seen.has(id)){ordered.push(t);seen.add(id);}
    }
    const buriedSet=new Set(Array.isArray(j.vocabularyBuriedIds)?j.vocabularyBuriedIds:[]);
    for(const t of rawTasks){
      if(!seen.has(t.id)&&!buriedSet.has(t.id)){ordered.push(t);seen.add(t.id);}
    }
    if(ordered.length)return ordered;
  }
  if(samePack&&Array.isArray(j.vocabularyAttempts)&&j.vocabularyAttempts.length>0){
    return rawTasks;
  }
  const stabilityByWord={};
  for(const [k,c] of Object.entries(data.fsrsState||{})){
    stabilityByWord[String(k).toLowerCase().trim()]=Number(c?.s||0);
  }
  const {kept,buried}=burySameDayConfusables(rawTasks,stabilityByWord);
  const interleaved=interleaveReviewQueue(kept.length?kept:rawTasks);
  if(samePack){
    j.vocabularyOrder=interleaved.map(t=>t.id);
    j.vocabularyBuriedIds=(buried||[]).map(t=>t.id);
  }
  return interleaved;
}
function journeyStages(){
  const ids=new Set(data.dailyPack?.itemIds||[]);
  const relevant=activeItems().filter(item=>ids.has(item.id));
  const readingIds=new Set(data.dailyPack?.readingIds||[]);
  const hasChunkContext=(data.dailyPack?.chunkContextTasks||[]).length>0;
  const hasReading=hasChunkContext||(data.readings||[]).some(reading=>readingIds.has(reading.id));
  const hasVocab=journeyVocabularyTasks().length>0;
  const hasSentences=relevant.some(item=>moduleForItem(item)==='sentences');
  const hasListening=relevant.some(item=>moduleForItem(item)==='listening');
  const stages=[...(hasVocab?['vocabulary']:[]),'words','reading',...(data.dailyPack?.spellingTasks?.length?['spelling']:[]),...(hasSentences?['sentences']:hasListening?['listening']:[])].filter(stage=>stage==='vocabulary'?hasVocab:stage==='reading'?hasReading:stage==='spelling'?true:stage==='sentences'?(hasSentences||hasListening):relevant.some(item=>moduleForItem(item)===stage));
  if(journeySpeeches().length){stages.push('speech');stages.push('complexLab');}
  if(journeyComicTheaters().length)stages.push('comicTheater');
  if(journeyFlexibleModules().length)stages.push('flexible');
  if((data.dailyPack?.transferTasks||[]).length)stages.push('transfer');
  return stages;
}
function journeyFlexibleModules(){return Array.isArray(data.dailyPack?.flexibleModules)?data.dailyPack.flexibleModules:[];}
function launchJourneyAudioRecap(){radioChannel='today_full';radioOpen=true;refreshRadioTracks();render();}
function journeyReadings(){const ids=new Set(data.dailyPack?.readingIds||[]);return (data.readings||[]).filter(item=>ids.has(item.id));}
function journeySpeeches(){const ids=new Set(data.dailyPack?.speechIds||[]);return (data.speeches||[]).filter(item=>ids.has(item.id));}
function journeyStage(){const journey=data.dailyJourney;return journey&&!journey.finishedAt?journey.steps[journey.index]||null:null;}
function journeyElapsedMs(){
  const j=data.dailyJourney;if(!j)return 0;
  const ids=new Set(j.sessionIds||[]);
  const completed=(data.sessions||[]).filter(s=>ids.has(s.id)).reduce((sum,s)=>sum+Number(s.activeMs||0),0);
  return completed+Number(j.vocabularyMs||0)+Number(j.readingMs||0)+Number(j.speechMs||0)+Number(j.transferMs||0)+Number(j.spellingMs||0)+Number(j.complexLabMs||0)+Number(j.comicTheaterMs||0)+Number(j.flexibleMs||0)+(data.activeSession?.journeyId===j.id?Number(data.activeSession.activeMs||0):0);
}
function ensureVocabularyInActiveJourney(){
  const j=data.dailyJourney,pack=data.dailyPack;
  if(!j||j.finishedAt||!pack||j.packId!==pack.packId)return;
  if(journeyVocabularyTasks().length>0&&!j.steps.includes('vocabulary')&&!(j.completed||[]).some(c=>c.stage==='vocabulary')){
    const insertAt=Math.min(j.index||0,j.steps.length);
    j.steps.splice(insertAt,0,'vocabulary');
    j.vocabularyIndex=Number(j.vocabularyIndex)||0;
    j.vocabularyAttempts=Array.isArray(j.vocabularyAttempts)?j.vocabularyAttempts:[];
    j.vocabularyMs=Number(j.vocabularyMs)||0;
  }
  const shouldIncludeComplexLab=journeySpeeches().length>0;
  if(shouldIncludeComplexLab&&!j.steps.includes('complexLab')&&!(j.completed||[]).some(c=>c.stage==='complexLab')){
    const speechIdx=j.steps.indexOf('speech');
    const transferIdx=j.steps.indexOf('transfer');
    const insertPos=speechIdx>=0?speechIdx+1:(transferIdx>=0?transferIdx:j.steps.length);
    j.steps.splice(insertPos,0,'complexLab');
    if(j.index>=insertPos)j.index++;
  }
  if(journeyComicTheaters().length>0&&!j.steps.includes('comicTheater')&&!(j.completed||[]).some(c=>c.stage==='comicTheater')){
    const transferIdx=j.steps.indexOf('transfer');
    const insertPos=transferIdx>=0?transferIdx:j.steps.length;
    j.steps.splice(insertPos,0,'comicTheater');
    if(j.index>=insertPos)j.index++;
  }
  if(journeyFlexibleModules().length>0&&!j.steps.includes('flexible')&&!(j.completed||[]).some(c=>c.stage==='flexible')){
    const transferIdx=j.steps.indexOf('transfer');
    const insertPos=transferIdx>=0?transferIdx:j.steps.length;
    j.steps.splice(insertPos,0,'flexible');
    j.flexibleIndex=Number(j.flexibleIndex)||0;
    j.flexibleAttempts=Array.isArray(j.flexibleAttempts)?j.flexibleAttempts:[];
    if(j.index>=insertPos)j.index++;
  }
}
function startDailyJourney(){
  const pack=data.dailyPack;if(!pack)return setPage('library');
  if(data.activeSession&&(data.activeSession.journeyId!==data.dailyJourney?.id||data.dailyJourney?.packId!==pack.packId)){notify("Finish or end the current session before starting a new Today's Plan.");setPage('practice');return;}
  const old=data.dailyJourney;
  if(old?.packId===pack.packId&&!old.finishedAt){ensureVocabularyInActiveJourney();save();return beginJourneyStage();}
  if(old&&!old.finishedAt&&old.packId!==pack.packId&&!confirm("The previous plan isn't finished yet. Switch to a new pack? Existing records will be kept."))return;
  if(old?.packId===pack.packId&&old.finishedAt&&!confirm("This pack is already completed. Restart Today's Plan?"))return;
  const steps=journeyStages();
  if(!steps.length){if(pack.storyPractice){notify("Paper story practice imported; choose a Story / Section to begin.");return setPage('home');}notify("This pack has no usable modules. Check the imported file.");return setPage('library');}
  const id=`journey:${pack.packId}:${Date.now()}`;
  data.dailyJourney={id,packId:pack.packId,startedAt:new Date().toISOString(),steps,index:0,completed:[],sessionIds:[],vocabularyMs:0,vocabularyRunning:false,vocabularyLastTick:null,vocabularyIndex:0,vocabularyAttempts:[],readingMs:0,speechMs:0,speechRunning:false,speechLastTick:null,speechDoneIds:[],speechAttempts:[],readingRunning:false,readingLastTick:null,readingDoneIds:[],readingPartialIds:[],readingRecallQueue:[],readingRecallIndex:0,readingRecallAttempts:[],readingRecallStep:null,readingRecallDraft:'',chunkContextIndex:0,chunkContextAttempts:[],spellingIndex:0,spellingAttempts:[],comicTheaterIndex:0,comicTheaterAttempts:[],comicTheaterRecordingIds:{},comicTheaterMs:0,comicTheaterActiveByDay:{},flexibleIndex:0,flexibleAttempts:[],flexibleMs:0,flexibleActiveByDay:{},transferIndex:0,transferAttempts:[],transferRecordingIds:{},transferSkippedTaskIds:[],transferMs:0,transferRunning:false,transferLastTick:null,targetMinutes:Number(pack.recommendedMinutes||data.settings.duration)||40,finishedAt:null};
  if(!save())return;
  beginJourneyStage();
}
function accrueJourneyVocabulary({allowHiddenFlush=false}={}){
  const j=data.dailyJourney;if(!j||journeyStage()!=='vocabulary'||!j.vocabularyRunning)return;
  const now=Date.now();if((allowHiddenFlush||!document.hidden)&&page==='vocabulary'){const from=j.vocabularyLastTick||now;j.vocabularyMs=(Number(j.vocabularyMs)||0)+computeSafeTickDeltaMs(from,now,5000);j.vocabularyActiveByDay=addActiveInterval(j.vocabularyActiveByDay,from,now,5000);}
  j.vocabularyLastTick=now;
}
function pauseJourneyVocabulary(){
  const j=data.dailyJourney;if(!j||!j.vocabularyRunning)return;
  accrueJourneyVocabulary({allowHiddenFlush:true});j.vocabularyRunning=false;j.vocabularyLastTick=null;save();
}
function findNextUnansweredVocabIndex(tasks, journey, globalAttempts = []) {
  if (!Array.isArray(tasks) || !tasks.length) return 0;
  const packId = journey?.packId || '';
  const attempted = new Set([
    ...(Array.isArray(journey?.vocabularyAttempts) ? journey.vocabularyAttempts : []),
    ...(Array.isArray(globalAttempts) ? globalAttempts.filter(r => r && (!packId || r.packId === packId)) : [])
  ].map(r => r?.taskId).filter(Boolean));
  const cur = Math.max(0, Number.isInteger(journey?.vocabularyIndex) ? journey.vocabularyIndex : 0);
  if (cur >= tasks.length) return tasks.length;
  // Advance past any already-answered tasks from cur onward
  for (let i = cur; i < tasks.length; i++) {
    if (!attempted.has(tasks[i]?.id)) return i;
  }
  // If everything from cur..end is answered, check if any earlier task was missed
  for (let i = 0; i < cur; i++) {
    if (!attempted.has(tasks[i]?.id)) return i;
  }
  return tasks.length;
}
function shouldShowStageConsolidationGate(j, nextStage) {
  if (!j || !Array.isArray(j.steps) || j.steps.length < 3) return false;
  if (typeof window !== 'undefined' && window.__yandaoSkipStageGate) return false;
  if (!Array.isArray(j.completed) || !j.completed.length) return false;
  const last = j.completed[j.completed.length - 1];
  if (!last || last.status === 'skipped') return false;
  if (!['sentences', 'listening', 'speech', 'complexLab'].includes(last.stage)) return false;
  const gateKey = `${j.id}:${last.stage}->${nextStage}`;
  if (j.dismissedStageGates && j.dismissedStageGates.includes(gateKey)) return false;
  return true;
}
function beginJourneyStage(){
  const j=data.dailyJourney;if(!j||j.finishedAt)return;
  const stage=journeyStage();if(!stage)return finishDailyJourney();
  if(shouldShowStageConsolidationGate(j, stage)){
    const last=j.completed[j.completed.length-1];
    pendingStageGate={completedStage:last.stage,nextStage:stage};
    stageGateRevealed=false;
    stageGateRestSec=0;
    if(stageGateRestTimer){clearInterval(stageGateRestTimer);stageGateRestTimer=null;}
    if(save())setPage('stageSummary');
    return;
  }
  if(stage==='vocabulary'){
    const tasks=journeyVocabularyTasks();
    if(!tasks.length){j.completed.push({stage:'vocabulary',status:'skipped',count:0});j.index++;if(save())beginJourneyStage();return;}
    j.vocabularyIndex=findNextUnansweredVocabIndex(tasks,j,data.vocabularyAttempts);
    j.vocabularyRunning=true;j.vocabularyLastTick=Date.now();
    if(save())setPage('vocabulary');
    return;
  }
  if(stage==='spelling'){if(save())setPage('spelling');return;}
  if(stage==='speech'){
    const pending=journeySpeeches().filter(row=>!(j.speechDoneIds||[]).includes(row.id));
    if(!pending.length){j.completed.push({stage,status:'completed',count:j.speechDoneIds.length});j.index++;if(save())beginJourneyStage();return;}
    selectedSpeechId=pending[0].id;if(save())setPage('speech');return;
  }
  if(stage==='complexLab'){if(save())setPage('complexLab');return;}
  if(stage==='comicTheater'){if(save())setPage('comicTheater');return;}
  if(stage==='flexible'){if(save())setPage('flexible');return;}
  if(stage==='transfer'){j.transferRunning=true;j.transferLastTick=Date.now();if(save())setPage('transfer');return;}
  if(stage==='reading'){
    const pending=journeyReadings().filter(article=>!j.readingDoneIds.includes(article.id));
    const ccTasks=Array.isArray(data.dailyPack?.chunkContextTasks)?data.dailyPack.chunkContextTasks:[];
    const hasPendingCc=ccTasks.length>0&&Number(j.chunkContextIndex||0)<ccTasks.length;
    if(!pending.length&&!hasPendingCc){j.completed.push({stage,status:'completed',count:j.readingDoneIds.length+(j.chunkContextAttempts?.length||0)});j.index++;if(save())beginJourneyStage();return;}
    if(pending.length)selectedReadingId=pending[0].id;
    ccShowPaperReference=!hasPendingCc;
    j.readingRunning=true;j.readingLastTick=Date.now();
    if(save())setPage('reading');
    return;
  }
  if(data.activeSession){
    if(data.activeSession.journeyId===j.id){page='practice';render();return;}
    notify("End your other active session before resuming Today's Plan.");setPage('practice');return;
  }
  const mode=stage==='words'?'words':'sentences',opts={scope:'journey',journeyId:j.id,journeyStage:stage,packId:j.packId,sentenceStyle:stage==='listening'?'listening':'cloze',duration:j.targetMinutes};
  const items=itemsForScope(opts);
  if(!items.length){j.completed.push({stage,status:'skipped',count:0});j.index++;if(save())beginJourneyStage();return;}
  data.activeSession=newSession(mode,opts);
  if(!save())return;
  setPage('practice');
}
function accrueJourneyReading({allowHiddenFlush=false}={}){
  const j=data.dailyJourney;if(!j||j.finishedAt||!j.readingRunning||page!=='reading')return;
  const now=Date.now();if(allowHiddenFlush||!document.hidden){const from=j.readingLastTick||now;const delta=computeSafeTickDeltaMs(from,now,5000);j.readingMs=(Number(j.readingMs)||0)+delta;if(selectedReadingId){j.readingMsById=j.readingMsById||{};j.readingMsById[selectedReadingId]=(Number(j.readingMsById[selectedReadingId])||0)+delta;}j.readingActiveByDay=addActiveInterval(j.readingActiveByDay,from,now,5000);}
  j.readingLastTick=now;
}
function pauseJourneyReading(opts={}){
  const j=data.dailyJourney;if(!j||!j.readingRunning)return;
  accrueJourneyReading({allowHiddenFlush:true});j.readingRunning=false;j.readingLastTick=null;if(opts&&opts.userInitiated)j.readingUserPaused=true;save();
}
function resumeJourneyReading(){
  const j=data.dailyJourney;if(!j||journeyStage()!=='reading')return;
  j.readingRunning=true;j.readingUserPaused=false;j.readingLastTick=Date.now();if(save())render();
}
function readingRecallQueueFor(article){
  const attempted=new Set((data.dailyJourney?.readingRecallAttempts||[]).map(row=>row.markId));const seen=new Set();const rows=[];
  for(const mark of (data.readingMarks||[]).filter(row=>row.readingId===article.id)){
    if(['promote','passive','drop'].includes(mark.harvestTier))continue;
    const markId=String(mark.id||'');const word=String(mark.wordText||mark.normalizedWord||'').trim();if(!markId||!word||attempted.has(markId)||seen.has(markId))continue;seen.add(markId);
    const source=String(mark.originalSentence||'').trim();const _escW=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const prompt=source?(typeof buildContextualCloze==='function'?buildContextualCloze(source,word):source.replace(new RegExp(`\\b${_escW}\\b`,'gi'),'_____')):`Recall the marked word (${word.length} letters) from “${article.title||'this article'}”.`;
    rows.push({markId,readingId:article.id,word,prompt,originalSentence:source,sourceTitle:article.title||mark.sourceTitle||'',packId:mark.packId||article.packId||null});
  }
  return rows.slice(0,5);
}
function finishReadingArticle(j,article){
  if(!j.readingDoneIds.includes(article.id))j.readingDoneIds.push(article.id);const questions=readingQuestionsFor(article),check=readingCheckState(article);if(questions.length&&check?.status!=='completed'){j.readingPartialIds=[...(j.readingPartialIds||[]).filter(id=>id!==article.id),article.id];}
  j.readingRecallQueue=[];j.readingRecallIndex=0;j.readingRecallStep=null;j.readingRecallDraft='';
  if(!save())return;
  if(readingQuestionsFor(article).length&&!readingCheckState(article))notify(`Article done; ${readingQuestionsFor(article).length} comprehension question(s) remaining in Reading.`);
  const pending=journeyReadings().filter(x=>!j.readingDoneIds.includes(x.id));
  if(pending.length){selectedReadingId=pending[0].id;resumeJourneyReading();return;}
  const partial=(j.readingPartialIds||[]).length>0;j.completed=(j.completed||[]).filter(row=>row.stage!=='reading');j.completed.push({stage:'reading',status:partial?'partial':'completed',count:j.readingDoneIds.length,partial_count:(j.readingPartialIds||[]).length});j.index++;
  if(save())beginJourneyStage();
}
function renderReadingRecall(j,article){
  const row=j.readingRecallQueue?.[Number(j.readingRecallIndex)||0];if(!row)return null;const box=section('reading-recall-panel');box.append(el('div',"READING RECALL",'question-label'),h('h2',`Recall: ${row.sourceTitle||article.title}`),p(`Item ${(Number(j.readingRecallIndex)||0)+1} / ${j.readingRecallQueue.length} · Source: ${row.prompt}`,'question'));
  if(j.readingRecallStep!=='revealed'){const input=textInput(j.readingRecallDraft,"Recall the English word or phrase");input.classList.add('answer-input');focusForMobile(input);input.addEventListener('input',()=>{j.readingRecallDraft=input.value;scheduleDraftSave();});input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();j.readingRecallDraft=input.value.trim();j.readingRecallStep='revealed';if(save())render();}});box.append(field("Your recall",input),btn('Submit Recall',()=>{j.readingRecallDraft=input.value.trim();j.readingRecallStep='revealed';if(save())render();},'btn primary'));}
  else{
    const revealed=revealedReadingRecall(row);
    box.append(
      p(`Your answer: ${j.readingRecallDraft||"(empty)"}`,'small-block'),
      p(`Full sentence: ${revealed.sentence}`,'question'),
      p(`Reference answer: ${revealed.word}`,'small-block'),
      p("Reference answer shown; rate your actual recall honestly. Marking a word doesn't auto-rate it as N.",'hint'),
      h('h3','Rate Your Recall'),
      lines(...[['K',"Know",'k'],['V',"Vague",'v'],['N',"Not yet",'n']].map(([rating,label,cls])=>btn(`${rating} · ${label}`,()=>{j.readingRecallAttempts=[...(j.readingRecallAttempts||[]),{id:`reading-recall:${row.markId}:${Date.now()}`,markId:row.markId,readingId:row.readingId,word:row.word,originalSentence:row.originalSentence,sourceTitle:row.sourceTitle,packId:row.packId,userAnswer:j.readingRecallDraft,rating,at:new Date().toISOString(),independent:true}];j.readingRecallIndex++;j.readingRecallDraft='';j.readingRecallStep=null;if(j.readingRecallIndex>=j.readingRecallQueue.length)finishReadingArticle(j,article);else if(save())render();},`btn ${cls}`)))
    );
  }
  return box;
}
function completeJourneyReading(){
  const j=data.dailyJourney;if(!j||journeyStage()!=='reading')return;
  const article=journeyReadings().find(x=>!j.readingDoneIds.includes(x.id));if(!article)return;
  if(!confirm("Confirm you've carefully read this article? This logs reading completion only—not comprehension mastery."))return;
  if(j.readingRecallQueue?.length)return;
  pauseJourneyReading();const queue=readingRecallQueueFor(article);if(queue.length){j.readingRecallQueue=queue;j.readingRecallIndex=0;j.readingRecallStep='input';j.readingRecallDraft='';if(save())render();return;}
  finishReadingArticle(j,article);
}
function finishDailyJourney(){
  const j=data.dailyJourney;if(!j||j.finishedAt)return;
  const sessions=(data.sessions||[]).filter(session=>j.sessionIds.includes(session.id));
  const ids=[...new Set(j.sessionIds)];
  const attempts=data.attempts.filter(attempt=>ids.includes(attempt.sessionId));
  const activeMs=sessions.reduce((sum,item)=>sum+Number(item.activeMs||0),0)+Number(j.vocabularyMs||0)+Number(j.readingMs||0)+Number(j.speechMs||0)+Number(j.spellingMs||0)+Number(j.complexLabMs||0)+Number(j.comicTheaterMs||0)+Number(j.flexibleMs||0)+Number(j.transferMs||0);
  const endedAt=new Date().toISOString();
  const session={id:j.id,startedAt:j.startedAt,endedAt,activeMs,mode:'journey',scope:'today',packId:j.packId};
  const readingIds=new Set(journeyReadings().map(reading=>reading.id));
  const journeyTransferAttempts=journeyTransferAttemptsForReport(j);
  const packListeningDiagnostics=(data.listeningDiagnosticAttempts||[]).filter(d=>!j.packId||!d.packId||d.packId===j.packId);
  const report=buildBattleReport({session,attempts,items:data.items,allowedSessionIds:ids,readingMarks:journeyReadingMarksForReport(j,readingIds),readings:journeyReadings(),readingChecks:(data.readingChecks||[]).filter(check=>readingIds.has(check.readingId)),readingRetellingAttempts:(data.readingRetellingAttempts||[]).filter(row=>readingIds.has(row.readingId)),weaknesses:inferredWeaknesses(),transferAttempts:journeyTransferAttempts,comicTheaterAttempts:j.comicTheaterAttempts||[],flexibleSpotlightAttempts:j.flexibleAttempts||[],flexibleModules:journeyFlexibleModules(),readingRecallAttempts:j.readingRecallAttempts||[],readingCompletedIds:j.readingDoneIds||[],readingMs:Number(j.readingMs||0),readingMsById:j.readingMsById||{},readingPartialIds:j.readingPartialIds||[],spellingAttempts:j.spellingAttempts||[],chunkContextAttempts:j.chunkContextAttempts||[],listeningDiagnostics:packListeningDiagnostics,vocabularyTasks:journeyVocabularyTasks(),vocabularyAttempts:j.vocabularyAttempts||[],originalWordArchive:data.dailyPack?.originalWordArchive||[],radioLog:radioSessionLog,manualReviewMarks:data.manualReviewMarks||[],complexLabProgress:data.complexLabProgress||null,companionEvidence:summarizeCompanionEvidence(data),masteredVocabWords:data.masteredVocabWords||[],streamAQueue:getStreamAQueue(data),mutedWordsUntil:data.mutedWordsUntil||{},fsrsState:data.fsrsState||{},vocabAuditLog:data.vocabAuditLog||[],dualChannelBridge:data.dualChannelBridge||null,deferredSpeakingChecks:j?.deferredSpeakingChecks||[],readingLensStats:readingLensSessionStats,bktMastery:data.bktMastery||null,shadowingMicroLoopStats:shadowingMicroLoopSessionStats,pocketRadioCommuteStats:pocketRadioCommuteStats,pwaResilienceStats:pwaResilienceStats,srCalibrationState:data.srCalibrationState||null,uncappedDebtState:data.uncappedDebtState||null,timezone:'Asia/Shanghai',appVersion:APP_VERSION});
  report.module_coverage=j.completed.map(x=>({...x,label:JOURNEY_LABELS[x.stage]||x.stage}));
  report.reading_completed=j.readingDoneIds.filter(id=>!(j.readingPartialIds||[]).includes(id)).length;
  report.reading_partial=j.readingPartialIds||[];
  report.reading_seconds=Math.round(Number(j.readingMs||0)/1000);
  report.speech_practice={source:'speech_chamber',audio_active_seconds:Math.round((j.speechMs||0)/1000),attempts:(j.speechAttempts||[]).map(row=>({...row,assessment:'USER_SELF_REPORT_NOT_PRONUNCIATION_SCORE'})),transfer_attempts:(data.speechTransferAttempts||[]).filter(row=>row.packId===j.packId)};
  report.active_time_by_day={};for(const row of [...sessions,{activeByDay:j.vocabularyActiveByDay},{activeByDay:j.readingActiveByDay},{activeByDay:j.speechActiveByDay},{activeByDay:j.spellingActiveByDay},{activeByDay:j.complexLabActiveByDay},{activeByDay:j.comicTheaterActiveByDay},{activeByDay:j.flexibleActiveByDay},{activeByDay:j.transferActiveByDay}])for(const [day,ms] of Object.entries(row.activeByDay||{}))report.active_time_by_day[day]=(report.active_time_by_day[day]||0)+Number(ms||0);report.unallocated_active_ms=Math.max(0,activeMs-Object.values(report.active_time_by_day).reduce((a,b)=>a+b,0));
  report.target_minutes=j.targetMinutes;
  report.modules_completed=j.completed.filter(x=>x.status==='completed').length;
  report.modules_planned=j.steps.length;
  report.report_scope='full_journey';report.is_partial_journey=false;report.journey_id=j.id;report.prior_stage_checkpoints=Object.keys(j.stageCheckpoints||{});
  report.data_quality={...report.data_quality,reading_completion_self_reported:true,goal_not_a_completion_rule:true};
  report.transfer_attempts=journeyTransferAttempts;report.transfer_summary={attempted:report.transfer_evidence?.counts.total||0,independent:report.transfer_evidence?.counts.independent||0,prompted:report.transfer_evidence?.counts.prompted||0,self_corrected:journeyTransferAttempts.filter(x=>x.retryAnswer).length,unassessed:journeyTransferAttempts.filter(x=>!x.rating).length};
  if(j.vocabularyMs>0){data.sessions.push({id:`${j.id}:vocabulary`,startedAt:j.startedAt,endedAt,activeMs:j.vocabularyMs,activeByDay:j.vocabularyActiveByDay,mode:'vocabulary',scope:'today',packId:j.packId,count:(j.vocabularyAttempts||[]).length,words:(j.vocabularyAttempts||[]).length,sentences:0,K:0,V:0,N:0});}
  if(j.speechMs>0){data.sessions.push({id:`${j.id}:speech`,startedAt:j.startedAt,endedAt,activeMs:j.speechMs,activeByDay:j.speechActiveByDay,mode:'speech',scope:'today',packId:j.packId,count:0,words:0,sentences:0,K:0,V:0,N:0});}
  if(j.readingMs>0){data.sessions.push({id:`${j.id}:reading`,startedAt:j.startedAt,endedAt,activeMs:j.readingMs,activeByDay:j.readingActiveByDay,mode:'reading',scope:'today',packId:j.packId,count:0,words:0,sentences:0,K:0,V:0,N:0});}
  if(j.spellingMs>0){data.sessions.push({id:`${j.id}:spelling`,startedAt:j.startedAt,endedAt,activeMs:j.spellingMs,activeByDay:j.spellingActiveByDay,mode:'spelling',scope:'today',packId:j.packId,count:(j.spellingAttempts||[]).length,words:(j.spellingAttempts||[]).length,sentences:0,K:0,V:0,N:0});}
  if(j.complexLabMs>0){data.sessions.push({id:`${j.id}:complexLab`,startedAt:j.startedAt,endedAt,activeMs:j.complexLabMs,activeByDay:j.complexLabActiveByDay,mode:'complexLab',scope:'today',packId:j.packId,count:0,words:0,sentences:0,K:0,V:0,N:0});}
  if(j.comicTheaterMs>0){data.sessions.push({id:`${j.id}:comicTheater`,startedAt:j.startedAt,endedAt,activeMs:j.comicTheaterMs,activeByDay:j.comicTheaterActiveByDay,mode:'comicTheater',scope:'today',packId:j.packId,count:(j.comicTheaterAttempts||[]).length,words:0,sentences:0,K:0,V:0,N:0});}
  if(j.transferMs>0){data.sessions.push({id:`${j.id}:transfer`,startedAt:j.startedAt,endedAt,activeMs:j.transferMs,activeByDay:j.transferActiveByDay,mode:'transfer',scope:'today',packId:j.packId,count:0,words:0,sentences:0,K:0,V:0,N:0});}
  data.reports.push(report);
  j.finishedAt=endedAt;j.vocabularyRunning=false;j.vocabularyLastTick=null;j.speechRunning=false;j.speechLastTick=null;j.readingRunning=false;j.readingLastTick=null;j.transferRunning=false;j.transferLastTick=null;
  if(!save())return;
  lastSessionSummary=report;setPage('summary');
}
function rebuildJourneyReport(){
  const j=data.dailyJourney;if(!j||!j.finishedAt){notify("No completed plan available to rebuild.");return null;}
  const ids=[...new Set(j.sessionIds||[])];
  const totalStageMs=Number(j.vocabularyMs||0)+Number(j.readingMs||0)+Number(j.speechMs||0)+Number(j.spellingMs||0)+Number(j.complexLabMs||0)+Number(j.comicTheaterMs||0)+Number(j.transferMs||0);
  const hasEvidence=ids.length>0||totalStageMs>0||(j.vocabularyAttempts||[]).length>0||(j.readingDoneIds||[]).length>0||(j.speechAttempts||[]).length>0||(j.spellingAttempts||[]).length>0||(j.comicTheaterAttempts||[]).length>0||(j.transferAttempts||[]).length>0||(j.completed||[]).length>0;
  if(!hasEvidence){notify("No local journey records found; lossless rebuild isn't possible.");return null;}
  const sessions=(data.sessions||[]).filter(session=>ids.includes(session.id));
  const readingIds=new Set(journeyReadings().map(reading=>reading.id));
  const journeyTransferAttempts=journeyTransferAttemptsForReport(j);
  const activeMs=sessions.reduce((sum,item)=>sum+Number(item.activeMs||0),0)+totalStageMs;
  const session={id:j.id,startedAt:j.startedAt,endedAt:j.finishedAt,activeMs,mode:'journey',scope:'today',packId:j.packId};
  const packListeningDiagnostics=(data.listeningDiagnosticAttempts||[]).filter(d=>!j.packId||!d.packId||d.packId===j.packId);
  const report=buildBattleReport({session,attempts:data.attempts,items:data.items,allowedSessionIds:ids,readingMarks:journeyReadingMarksForReport(j,readingIds),readings:journeyReadings(),readingChecks:(data.readingChecks||[]).filter(check=>readingIds.has(check.readingId)),readingRetellingAttempts:(data.readingRetellingAttempts||[]).filter(row=>readingIds.has(row.readingId)),weaknesses:inferredWeaknesses(),transferAttempts:journeyTransferAttempts,comicTheaterAttempts:j.comicTheaterAttempts||[],readingRecallAttempts:j.readingRecallAttempts||[],readingCompletedIds:j.readingDoneIds||[],readingMs:Number(j.readingMs||0),readingMsById:j.readingMsById||{},readingPartialIds:j.readingPartialIds||[],spellingAttempts:j.spellingAttempts||[],chunkContextAttempts:j.chunkContextAttempts||[],listeningDiagnostics:packListeningDiagnostics,vocabularyTasks:journeyVocabularyTasks(),vocabularyAttempts:j.vocabularyAttempts||[],originalWordArchive:data.dailyPack?.originalWordArchive||[],radioLog:radioSessionLog,manualReviewMarks:data.manualReviewMarks||[],complexLabProgress:data.complexLabProgress||null,companionEvidence:summarizeCompanionEvidence(data),masteredVocabWords:data.masteredVocabWords||[],streamAQueue:getStreamAQueue(data),mutedWordsUntil:data.mutedWordsUntil||{},fsrsState:data.fsrsState||{},vocabAuditLog:data.vocabAuditLog||[],dualChannelBridge:data.dualChannelBridge||null,deferredSpeakingChecks:j?.deferredSpeakingChecks||[],readingLensStats:readingLensSessionStats,bktMastery:data.bktMastery||null,shadowingMicroLoopStats:shadowingMicroLoopSessionStats,pocketRadioCommuteStats:pocketRadioCommuteStats,pwaResilienceStats:pwaResilienceStats,srCalibrationState:data.srCalibrationState||null,uncappedDebtState:data.uncappedDebtState||null,timezone:'Asia/Shanghai',appVersion:APP_VERSION});
  report.report_id=`report:${j.id}:recovered`;report.recovered_from_report_id=`report:${j.id}`;report.recovery={source:'local raw attempts and stage sessions',verified:true};
  report.report_scope='full_journey';report.is_partial_journey=false;report.journey_id=j.id;report.prior_stage_checkpoints=Object.keys(j.stageCheckpoints||{});
  report.module_coverage=(j.completed||[]).map(x=>({...x,label:JOURNEY_LABELS[x.stage]||x.stage}));report.reading_completed=(j.readingDoneIds||[]).filter(id=>!(j.readingPartialIds||[]).includes(id)).length;report.reading_partial=j.readingPartialIds||[];report.reading_seconds=Math.round(Number(j.readingMs||0)/1000);report.active_time_by_day={};for(const row of [...sessions,{activeByDay:j.vocabularyActiveByDay},{activeByDay:j.readingActiveByDay},{activeByDay:j.speechActiveByDay},{activeByDay:j.spellingActiveByDay},{activeByDay:j.complexLabActiveByDay},{activeByDay:j.comicTheaterActiveByDay},{activeByDay:j.flexibleActiveByDay},{activeByDay:j.transferActiveByDay}])for(const [day,ms] of Object.entries(row.activeByDay||{}))report.active_time_by_day[day]=(report.active_time_by_day[day]||0)+Number(ms||0);report.unallocated_active_ms=Math.max(0,Number(session.activeMs||0)-Object.values(report.active_time_by_day).reduce((a,b)=>a+b,0));report.speech_practice={source:'speech_chamber',audio_active_seconds:Math.round(Number(j.speechMs||0)/1000),attempts:(j.speechAttempts||[]).map(x=>({...x,assessment:'USER_SELF_REPORT_NOT_PRONUNCIATION_SCORE'})),transfer_attempts:(data.speechTransferAttempts||[]).filter(row=>row.packId===j.packId)};report.target_minutes=j.targetMinutes;report.modules_completed=(j.completed||[]).filter(x=>x.status==='completed').length;report.modules_planned=j.steps?.length||0;report.data_quality={...report.data_quality,recovered_without_overwriting_original:true,reading_completion_self_reported:true,goal_not_a_completion_rule:true};
  report.transfer_attempts=journeyTransferAttempts;report.transfer_summary={attempted:report.transfer_evidence?.counts.total||0,independent:report.transfer_evidence?.counts.independent||0,prompted:report.transfer_evidence?.counts.prompted||0,self_corrected:journeyTransferAttempts.filter(x=>x.retryAnswer).length,unassessed:journeyTransferAttempts.filter(x=>!x.rating).length};
  data.reports=[...(data.reports||[]).filter(item=>item.report_id!==report.report_id),report];if(!save())return null;lastSessionSummary=report;notify(`Rebuilt Battle Report from local records: ${report.total_rated_attempts} rated attempts.`);return report;
}
function transferTaskLabel(type){return ({speaking:'Speaking',writing:'Writing',grammar:'Grammar',reading_to_speaking:'Reading Retell',exit_ticket:'Exit Ticket',general_transfer:'Transfer Output'})[type]||'Transfer Output';}
function dailyTaskProgress(task){return transferTaskProgressState({...task,packId:data.dailyPack?.packId},[...(data.transferAttempts||[]),...(data.dailyJourney?.transferAttempts||[])]);}
function renderDailyOverview(){if(!data.dailyPack)return null;const pack=data.dailyPack,items=todayPackItems(),readings=journeyReadings(),questionProgress=readingQuestionProgress(readings,data.readingChecks||[]),questions=questionProgress.total,tasks=Array.isArray(pack.transferTasks)?pack.transferTasks:[];const vocabTasks=journeyVocabularyTasks();const vocabAttempts=[...(data.vocabularyAttempts||[]),...(data.dailyJourney?.vocabularyAttempts||[])].filter(r=>!r.packId||r.packId===pack.packId);const vocabSummary=summarizeVocabularyPractice(vocabTasks,vocabAttempts);const modules=[...(vocabTasks.length?[{key:'vocabulary',label:`Smart Vocab (${vocabTasks.length})`,count:vocabTasks.length,done:vocabSummary.answered,skipped:vocabSummary.skipped,unassessed:0,action:()=>startDailyJourney()}]:[]),{key:'words',label:'Vocabulary',count:items.filter(item=>item.kind==='word').length,done:items.filter(item=>item.kind==='word'&&data.attempts.some(attempt=>attempt.itemId===item.id)).length,action:()=>startSession('words',{scope:'today'})},{key:'sentences',label:'Grammar & Sentences',count:items.filter(item=>item.kind==='sentence'&&item.module!=='listening').length,done:items.filter(item=>item.kind==='sentence'&&item.module!=='listening'&&data.attempts.some(attempt=>attempt.itemId===item.id)).length,action:()=>startSession('sentences',{scope:'today'})},{key:'reading',label:'Reading',count:readings.length,done:data.dailyJourney?.readingDoneIds?.length||0,action:()=>setPage('reading')},{key:'comprehension',label:'Reading Check',count:questions,done:questionProgress.answered,skipped:questionProgress.skipped,unassessed:questionProgress.unassessed,action:()=>setPage('reading')},{key:'listening',label:'Listening & Dictation',count:items.filter(item=>item.module==='listening').length,done:items.filter(item=>item.module==='listening'&&data.attempts.some(attempt=>attempt.itemId===item.id)).length,action:()=>startSession('sentences',{scope:'today-listening',sentenceStyle:'listening'})}];for(const type of ['speaking','writing','grammar','exit_ticket','general_transfer']){const selected=type==='speaking'?tasks.filter(task=>task.taskType==='speaking'||task.taskType==='reading_to_speaking'):tasks.filter(task=>task.taskType===type);if(selected.length)modules.push({key:type,label:transferTaskLabel(type),count:selected.length,done:selected.filter(task=>['COMPLETED','UNASSESSED'].includes(dailyTaskProgress(task))).length,skipped:selected.filter(task=>dailyTaskProgress(task)==='SKIPPED').length,unassessed:selected.filter(task=>dailyTaskProgress(task)==='UNASSESSED').length,action:()=>startDailyTransferTask(selected[0])});}if(journeySpeeches().length)modules.push({key:'speech',label:'Speech Shadowing',count:journeySpeeches().length,done:data.dailyJourney?.speechDoneIds?.length||0,action:()=>setPage('speech')});modules.push({key:'complexLab',label:'🧩 Complex Imitation Lab',count:3,done:Math.min(3,(data.complexLabProgress?.todayDate===todayKey()?Number(data.complexLabProgress?.todayCount||0):0)),action:()=>setPage('complexLab')});if(journeyComicTheaters().length)modules.push({key:'comicTheater',label:"🎬 Comic Theater",count:journeyComicTheaters().length,done:(data.dailyJourney?.comicTheaterAttempts||[]).length,action:()=>setPage('comicTheater')});if(journeyFlexibleModules().length)modules.push({key:'flexible',label:"⚡ Focus Spotlight",count:journeyFlexibleModules().length,done:(data.dailyJourney?.flexibleAttempts||[]).length,action:()=>setPage('flexible')});const activeModules=modules.filter(m=>m.count>0);const totalDone=activeModules.reduce((a,m)=>a+Math.min(m.done,m.count),0);const totalAll=activeModules.reduce((a,m)=>a+m.count,0);const box=section('daily-overview');const head=div('daily-overview-head');head.append(el('div','DAILY OVERVIEW','eyebrow'),h('h2',pack.title||"Today's Study Pack"));const list=div('daily-module-list');activeModules.forEach(module=>{const row=el('button','','daily-module-row');const pct=Math.min(100,Math.round((module.done/Math.max(1,module.count))*100));const isDone=module.done>=module.count;const left=div('daily-module-left');const bar=div('daily-module-bar');const barFill=div('daily-module-bar-fill');barFill.style.width=`${pct}%`;bar.append(barFill);left.append(el('span',module.label,'daily-module-name'),bar);const right=div('daily-module-right');right.append(el('span',`${module.done}/${module.count}`,`daily-module-ratio${isDone?' is-done':''}`),el('span',isDone?'✓':'›','daily-module-chevron'));row.append(left,right);row.addEventListener('click',module.action);list.append(row);});const reviewCount=items.filter(item=>item.practiceRole==='review').length+tasks.filter(task=>task.practiceRole==='review').length;const newCount=items.filter(item=>item.practiceRole!=='review').length+tasks.filter(task=>task.practiceRole!=='review').length;box.append(head,list,p(`Total ${totalDone}/${totalAll} · New ${newCount} · Review ${reviewCount}`,'tiny'));
  if(data.dailyJourney&&!data.dailyJourney.finishedAt){
    const exportable=collectExportableStages(data,data.dailyJourney);
    const cpStrip=createStageCheckpointStrip({
      stages:exportable,
      onExportZip:st=>exportStageCheckpointHandover(st),
      onCopyMarkdown:st=>copyStageCheckpointMarkdown(st)
    });
    if(cpStrip)box.append(cpStrip);
  }
  return box;}
function startDailyTransferTask(task){const source=normalizeSourceMeta(task);const weakness=makeWeakness({id:`weakness:transfer:${task.id}`,...source,targetExpression:task.targetExpression||'',skillType:task.skillType||'Transfer / Application',taskType:task.taskType||'general_transfer',evidenceType:'pack_transfer',retrievalStatus:'UNTESTED',taskType:task.taskType||task.task_type||'general_transfer',contexts:task.contexts});startWeaknessTransfer(weakness);}

function journeyPanel(){
  const j=data.dailyJourney;if(!data.dailyPack)return null;
  const pack=data.dailyPack;
  const box=section('daily-journey-card');
  box.append(el('div','DAILY JOURNEY · ONE FLOW','eyebrow'),h('h2',pack.title||"Today's Study Pack"));
  const stages=j?.packId===pack.packId?j.steps:journeyStages();
  const completed=j?.packId===pack.packId?(j.completed||[]):[];
  box.append(p(`Flow: ${stages.map(x=>JOURNEY_LABELS[x]).join(' → ')||'No modules available'} · Est. ${pack.recommendedMinutes||data.settings.duration||40} min`,'subtle'));
  const summary=div('journey-stages');
  for(const stage of [...new Set([...(j?.packId===pack.packId?j.steps:stages), ...(journeyVocabularyTasks().length?['vocabulary']:[]), 'words','sentences','reading','listening',...(journeySpeeches().length?['speech']:[])])]){
    const included=stages.includes(stage),done=completed.find(x=>x.stage===stage);
    summary.append(el('span',`${done?(done.status==='completed'?'✓ ':'◐ '):included?'○ ':'— '}${JOURNEY_LABELS[stage]}`,'chip'));
  }
  box.append(summary);
  if(j?.packId===pack.packId){
    box.append(p(`Elapsed: ${fmtTime(journeyElapsedMs())} · ${j.finishedAt?'Completed':`${completed.length}/${j.steps.length} modules done`}`,'tiny'));
  }
  box.append(lines(btn(j?.packId===pack.packId&&!j.finishedAt?"Resume Today's Session":j?.finishedAt?"Replay This Pack":"Start Today's Session",startDailyJourney,'btn primary')));
  return box;
}

function activeItems(){return data.items.filter(item=>!item.archived&&!item.paused);}
function itemsForScope(options={}){const available=activeItems();if(options.scope==='journey'){const ids=new Set(data.dailyPack?.itemIds||[]);return available.filter(item=>ids.has(item.id)&&((options.journeyStage==='words'&&item.kind==='word')||(options.journeyStage==='sentences'&&(item.kind==='sentence'||item.module==='listening'))||(options.journeyStage==='listening'&&item.module==='listening')));}if(options.scope==='listening')return available.filter(item=>item.module==='listening');if(options.scope==='today-listening'){const ids=new Set(todayPackItems().map(item=>item.id));return available.filter(item=>ids.has(item.id)&&item.module==='listening');}if(options.scope==='today'){const ids=new Set(todayPackItems().map(item=>item.id));return available.filter(item=>ids.has(item.id));}if(options.scope==='due'){return available.filter(item=>isDue(item));}if(options.scope==='new'){return available.filter(item=>item.learningStage==='new'||item.status==='UNTESTED');}if(options.scope==='difficult'){return available.filter(item=>item.status==='N'||item.status==='V'||Number(item.errorCount||0)>=2);}return available;}
function limitedQueue(candidates,mode,scope){const ids=buildQueue(candidates,mode);let picked=ids;if(scope==='journey')return picked;if(scope==='new')picked=ids.slice(0,Math.max(1,Number(data.settings.newLimit)||10));else if(scope==='due'||scope==='difficult')picked=ids.slice(0,Math.max(1,Number(data.settings.reviewLimit)||20));else{const newIds=ids.filter(id=>{const item=data.items.find(x=>x.id===id);return item?.learningStage==='new'||item?.status==='UNTESTED';}).slice(0,Math.max(1,Number(data.settings.newLimit)||10));const reviewIds=ids.filter(id=>!newIds.includes(id)).slice(0,Math.max(1,Number(data.settings.reviewLimit)||20));picked=[...reviewIds,...newIds];}if(picked.length>1&&typeof selectFatigueAwareNextItem==='function'){try{const recentTypes=(data.attempts||[]).slice(-4).map(a=>a?.kind||a?.promptType).filter(Boolean);const pool=picked.map(id=>data.items.find(x=>x.id===id)).filter(Boolean);const pick=selectFatigueAwareNextItem(pool,recentTypes,3);if(pick?.fatigueSwitched&&pick.item?.id){picked=[pick.item.id,...picked.filter(id=>id!==pick.item.id)];}}catch{}}if(picked.length>2&&typeof interleaveQueueAntiInterference==='function'){try{const _imap=new Map((data.items||[]).map(x=>[x.id,x]));const _recentTerms=(data.attempts||[]).slice(-5).map(a=>_imap.get(a?.itemId)?.target||'').filter(Boolean);const _il=interleaveQueueAntiInterference(picked,{itemMap:_imap,recentTerms:_recentTerms,coLapsePairs:data.coLapsePairs||{}});if(Array.isArray(_il?.orderedIds)&&_il.orderedIds.length===picked.length){picked=_il.orderedIds;globalThis.__ydLastInterleaveMeta={interleaveSwaps:_il.reorderedCount,separatedPairs:_il.separatedPairs};}}catch{}}return picked;}
function newSession(mode,options={}){const candidates=itemsForScope(options),queue=(Array.isArray(options.queue)&&options.queue.length)?options.queue.slice():limitedQueue(candidates,mode,options.scope||'all');const firstItem=data.items.find(x=>x.id===queue[0]);const recentExposure=firstItem&&typeof detectRecentExposure==='function'?detectRecentExposure(firstItem.target||firstItem.text||'',(data.attempts||[]).slice(-8)):null;return {id:`session-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,mode,scope:options.scope||'all',packId:options.packId||data.dailyPack?.packId||null,journeyId:options.journeyId||null,journeyStage:options.journeyStage||null,startedAt:new Date().toISOString(),activeMs:0,activeByDay:{},updatedAt:new Date().toISOString(),running:true,lastTick:Date.now(),queue,index:0,baseQueueLength:queue.length,correctionIds:[],correctionOf:{},completed:[],step:null,draft:'',referenceAnswer:null,hint:false,hintLevel:0,promptUsed:false,promptEvents:[],viewedChinese:false,skipped:false,retryCompleted:false,retryDraft:'',answerCheck:null,retryCheck:null,viewedAnswer:false,learningStageBefore:null,recordingIds:[],retryRecordingIds:[],replayCount:0,recentExposure,sentenceStyle:options.sentenceStyle||'cloze',dueGoal:Number(options.dueGoal||options.duration||data.settings.duration)||40,cardStartedAt:Date.now(),latenciesMs:[],recentOutcomes:[],fatigueWindDown:false,windDownDeferred:0,fatigueTriggers:0,fatigueMeta:null,hypercorrectionTraps:[],rescuePairsShown:0,rescueSeenIds:[],interleaveMeta:globalThis.__ydLastInterleaveMeta||null};}
function showModeSwitchDialog(mode,options={}){document.getElementById('mode-switch-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='mode-switch-dialog';const closeModal=bindModalDismiss(backdrop);const card=section('switch-dialog');card.append(el('div',"Switch Practice",'eyebrow'),h('h2',`You have an unfinished ${modeLabel(data.activeSession.mode)} session.`),p(`Selected: ${modeLabel(mode)}. How would you like to handle your current session?`,'subtle'));const actions=lines(btn(`Resume ${modeLabel(data.activeSession.mode)}`,()=>{closeModal();page='practice';render();},'btn'),btn("Finish & save, then enter new mode",()=>{closeModal();finishSession({mode,options});},'btn primary'),btn('Cancel',closeModal,'btn ghost'));card.append(actions);backdrop.append(card);document.body.append(backdrop);}
function startSession(mode,options={}){if(data.activeSession){const samePack=(options.scope!=='today'||data.activeSession.packId===data.dailyPack?.packId);if(data.activeSession.mode===mode&&(data.activeSession.scope||'all')===(options.scope||'all')&&samePack){page='practice';render();return;}showModeSwitchDialog(mode,options);return;}const q=(Array.isArray(options.queue)&&options.queue.length)?options.queue.slice():limitedQueue(itemsForScope(options),mode,options.scope||'all');if(!q.length){notify(options.scope==='today'?"No items of this type in today's learning pack.":options.scope==='due'?"No due review items right now.":options.scope==='new'?"No new items to learn right now.":options.scope==='difficult'?"No hard cards right now.":"Import study materials or load demo cards first.");setPage('library');return;}lastSessionSummary=null;data.activeSession=newSession(mode,options);if(!save())return;setPage('practice');}
function currentItem(){const session=data.activeSession;if(!session)return null;let id=session.queue[session.index];return data.items.find(x=>x.id===id)||null;}
function accrue({allowHiddenFlush=false}={}){const s=data.activeSession;if(!s||!s.running||page!=='practice')return;const now=Date.now();if(allowHiddenFlush||!document.hidden){const from=s.lastTick||now;s.activeMs+=computeSafeTickDeltaMs(from,now,5000);s.activeByDay=addActiveInterval(s.activeByDay,from,now,5000);}s.lastTick=now;}
function pauseSession(opts={}){accrue({allowHiddenFlush:true});const s=data.activeSession;if(s){s.running=false;s.lastTick=null;if(opts&&opts.userInitiated)s.userPaused=true;save();}}
function resumeSession(){const s=data.activeSession;if(s){s.running=true;s.userPaused=false;s.lastTick=Date.now();if(save())render();}}
function fmtTime(ms){const min=Math.floor(ms/60000),sec=Math.floor(ms%60000/1000);return `${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;}
function practiceTop(s){const head=div('practice-top practice-top-compact');const info=div('practice-top-meta');const _curIt=currentItem();const isListenStage=s.journeyStage==='listening'||s.scope==='listening'||s.scope==='today-listening'||(s.journeyStage==='sentences'&&_curIt?.module==='listening');const stageName=s.journeyStage==='sentences'?(_curIt?.module==='listening'?"Listen & Sentences · Listening":"Listen & Sentences"):(isListenStage?"Listening":modeLabel(s.mode));info.append(el('strong',stageName,'practice-stage-title'),el('span',`${s.completed.length}/${s.queue.length}`,'tiny practice-count-pill'));const timer=h('div',fmtTime(s.journeyStage?journeyElapsedMs():s.activeMs),'timer');timer.id='timer';head.append(info,timer);return head;}
function renderPractice(){const s=data.activeSession;if(!s){setPage('home');return;}const item=currentItem();if(s.journeyStage==='listening'&&!s.sentenceStyle)s.sentenceStyle='listening';if(s.journeyStage==='sentences'&&item){if(item.module==='listening'){if(s.sentenceStyle!=='listening'){s._prevSentenceStyle=s.sentenceStyle||'cloze';s.sentenceStyle='listening';}}else if(s._prevSentenceStyle&&s.sentenceStyle==='listening'){s.sentenceStyle=s._prevSentenceStyle;delete s._prevSentenceStyle;}}const outer=section();if(s.journeyStage)outer.append(renderJourneyFlowRibbon(s.journeyStage));if(item&&!s.step)triggerAutoPlayIfEnabled(`practice:${item.id}`,item.target||item.text,item.audioUrl);outer.append(practiceTop(s));const progress=div('bar-track');const fill=div('bar-fill');fill.id='timer-bar';fill.style.width=`${Math.min(100,(s.journeyStage?journeyElapsedMs():s.activeMs)/(s.dueGoal*60000)*100)}%`;progress.append(fill);outer.append(progress);try{const _pp=createPracticeProgressStrip(s);if(_pp)outer.append(_pp);}catch{}
if(s.journeyStage==='sentences'&&(s.queue||[]).length>10){
  const _prBurst=computeBurstProgress(Number(s.index)||0,s.queue.length,10);
  const _prStrip=div('yd-vocab-burst-strip yd-practice-burst-strip');
  _prStrip.append(el('span',`🔥 ${_prBurst.label} · ${_prBurst.doneInBurst}/${_prBurst.burstSize} (${_prBurst.remainingTotal} left)`,'tiny subtle'));
  _prStrip.append(btn('⏸ Pause & Save',()=>{
    pauseSession({userInitiated:true});
    try{
      const cp=saveMidStageCheckpoint({packId:s.packId||data.dailyPack?.packId||'',stage:'sentences',itemIndex:Number(s.index)||0,completedCount:(s.completed||[]).length,totalItems:s.queue.length});
      if(cp.saved&&data.uncappedDebtState)data.uncappedDebtState.checkpointSaves=(data.uncappedDebtState.checkpointSaves||0)+1;
    }catch{}
    notify(`Progress saved at item ${Math.min(s.queue.length,(Number(s.index)||0)+1)}/${s.queue.length}. Resume anytime.`);
    setPage('home');
  },'btn ghost small-btn'));
  outer.append(_prStrip);
}try{const _rem=Math.max(0,(s.queue||[]).length-Number(s.index||0));if(s.fatigueMeta?.isFatigued&&!s.fatigueWindDown&&_rem>5){const _cd=div('yd-cooldown-ribbon');_cd.setAttribute('role','status');const _cdText=div('yd-cooldown-text');_cdText.textContent='Focus pacing shifted · Cool-Down ready to protect retention';const _cdBtn=btn('Wind Down (5 left)',()=>{const _imap=new Map((data.items||[]).map(x=>[x.id,x]));const _wd=applyFatigueWindDown(s.queue,s.index,_imap,data.fsrsState||{},5);s.queue=_wd.nextQueue;s.fatigueWindDown=true;s.windDownDeferred=(s.windDownDeferred||0)+(_wd.deferredCount||0);if(save()){notify(`Cool-Down active: trimmed to 5 manageable items (${_wd.deferredCount} deferred).`);render();}},'btn secondary small-btn yd-cooldown-btn');_cd.append(_cdText,_cdBtn);outer.append(_cd);}}catch{}try{if(item&&item.kind==='word'&&typeof findConfusableRescueSibling==='function'){const _rescue=findConfusableRescueSibling(item,data.items||[],data.fsrsState||{});if(_rescue){if(!Array.isArray(s.rescueSeenIds))s.rescueSeenIds=[];if(!s.rescueSeenIds.includes(item.id)){s.rescueSeenIds.push(item.id);s.rescuePairsShown=(s.rescuePairsShown||0)+1;}const _rp=div('yd-rescue-pair-pill');const _badge=el('span','Rescue Pair','yd-rescue-badge');const _txt=el('span',`${_rescue.target} vs ${_rescue.sibling} · ${_rescue.cue}`,'yd-rescue-text');_rp.append(_badge,_txt);outer.append(_rp);}}}catch{}
if(s.journeyStage==='sentences'&&s.index===0){
  const phBridge=div('p2-phonics-bridge-banner');
  phBridge.append(
    el('span',"🔤 P2 Oral Warmup",'tiny'),
    btn('Open Phonics / HVPT Lab →',()=>{companionLabMode='review';companionReviewTab='hvpt';setPage('companion');},'btn ghost small-btn')
  );
  outer.append(phBridge);
}
const isListeningMode=s.journeyStage==='listening'||s.sentenceStyle==='listening'||s.scope==='listening'||s.scope==='today-listening';
if(isListeningMode&&s.index===0){
  try{const _lastAt=data.attempts?.at(-1)?.at?Date.parse(data.attempts.at(-1).at):Date.now();const _qc=createQuietConsolidationBanner(_lastAt);if(_qc)outer.append(_qc);}catch{}
}
const lastJourneyStage=Boolean(s.journeyStage&&data.dailyJourney?.index===data.dailyJourney.steps.length-1);outer.append(lines(btn(s.running?'Pause':'Resume',()=>{if(s.running){pauseSession({userInitiated:true});render();}else resumeSession();},'btn'),btn(s.journeyStage?'Finish Stage Early':'End Session',()=>{if(s.journeyStage&&s.index<s.queue.length&&!confirm("This module still has unfinished items. Ending early logs it as partial and moves to the next module. Continue?"))return;finishSession();},'btn danger'),btn('Back Home',()=>setPage('home'),'btn ghost')));
if(!s.running){outer.append(h('h3','Session Paused'),p("Timer paused. Tap 'Resume' when you're ready.",'subtle'));app.append(outer);return;}
if(!item){outer.append(h('h3','Section Complete'),p(s.journeyStage?(lastJourneyStage?"All modules complete! Ready to view your full Battle Report.":"Module complete! Ready for the next stage."):"Finish to view your Battle Report, or import more materials.",'subtle'),lines(btn(s.journeyStage?(lastJourneyStage?'Finish & View Report':'Save & Next Stage'):'Finish & View Report',finishSession,'btn primary')));app.append(outer);return;}
if(!isListeningMode&&s.journeyStage!=='listening'&&(item.learningStage==='new'||(!item.learningStage&&item.status==='UNTESTED'))){buildLearnCard(outer,item,s);app.append(outer);return;}
const content=div();content.append(el('span',item.kind==='word'?"Words & Chunks":(s.journeyStage==='listening'||s.scope==='listening'||s.scope==='today-listening')?"LISTENING":"Sentences",'question-label'));const trace=sourcePanel(item);if(trace)content.append(trace);
const pracPaperBadge=createPaperExposureBadge(findPaperExposureForItem(data,item));if(pracPaperBadge)content.append(pracPaperBadge);
const pracStreamBtn=createStreamAQueueButton(data,{id:item.id,term:item.target||item.text||'',kind:item.kind||'word',note:item.meaningZh||'',source:'practice_stage'},{onChange:r=>{save();notify(r.queued?`Added to tonight's Stream A (${r.count} items total).`:`Removed from Stream A (${r.count} remaining).`);}});if(pracStreamBtn)content.append(lines(pracStreamBtn));
try{const _rKey=String(item.target||'').toLowerCase().trim();const _rBar=createFsrsRetrievabilityBar(item,(data.fsrsState||{})[_rKey]||(data.fsrsState||{})[item.id]);if(_rBar)content.append(_rBar);}catch{}
if(item.kind==='word')buildWordQuestion(content,item,s);else buildSentenceQuestion(content,item,s);
outer.append(content);app.append(outer);}
function isNewLearningItem(s,item){return (s.scope==='new'||s.scope==='today')&&item.learningStage==='new';}
function highlightTarget(example,target){const safe=String(target||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(!safe)return p(example);const re=new RegExp(`(^|[^\\p{L}\\p{N}])(${safe})(?=$|[^\\p{L}\\p{N}])`,'iu');const out=String(example||'').split(re);const box=div('learning-example');if(out.length===1){box.textContent=example;return box;}for(let i=0;i<out.length;i++){if(i%4===2){const mark=el('mark',out[i]);box.append(mark);}else box.append(document.createTextNode(out[i]));}return box;}
function buildLearnCard(container,item,s){const card=section('learn-card');card.append(el('div',item.practiceRole==='review'?`Re-test · ${item.previousDate||"Prior evidence pending verification"}`:"LEARN NEW",'question-label'));if(item.practiceRole==='review')card.append(p(`Prior issue: ${item.reviewInstruction||item.weaknessType||"Prior evidence pending verification"} · Source: ${item.source||"Not recorded"}`,'hint'));const trace=sourcePanel(item);if(trace)card.append(trace);if(item.kind==='word'){card.append(h('h2',item.target),highlightTarget(item.example,item.target));if(item.meaningZh){card.append(btn(s.meaningShown?'Hide Meaning':'Show Meaning',()=>{s.meaningShown=!s.meaningShown;if(s.meaningShown){s.promptUsed=true;s.viewedChinese=true;s.promptEvents=[...(s.promptEvents||[]),{type:'meaning_zh',at:new Date().toISOString()}];}if(save())render();},'btn ghost'));if(s.meaningShown)card.append(p(`Meaning: ${item.meaningZh}`,'hint'));else card.append(p("Meaning hidden. Reveal only when needed.",'tiny'));}const englishMeaning=englishDefinitionFor(item,data.dailyPack?.packId);if(englishMeaning)card.append(p(`English definition: ${englishMeaning}`,'subtle'));else card.append(p('English definition not supplied in this learning pack.','tiny'));if(item.partOfSpeech)card.append(p(`POS: ${item.partOfSpeech}`,'tiny'));if(item.collocations?.length)card.append(p(`Collocations: ${item.collocations.join(' / ')}`,'hint'));card.append(lines(speechButton(item.target),speechButton(item.example)));}else{card.append(h('h2',"Read the full English sentence first"),p(item.text,'question'));if(item.source)card.append(p(`Source: ${item.source}`,'tiny'));card.append(speechButton(item.text));}card.append(p("First reading doesn't count as recall. Tap when ready to test yourself.",'subtle'),lines(btn("Start Recall",()=>{item.learningStage='learning';s.learningStageBefore='new';s.step='input';s.hintLevel=0;s.promptUsed=false;if(save())render();},'btn primary')));container.append(card);}
function firstLetterPrompt(prompt,target){const first=String(target||'').trim()[0]||'';return prompt.replace(/_{3,}/,`${first}${'_'.repeat(Math.max(3,String(target||'').trim().length-1))}`);}
function speechButton(text,segments=null){return btn("▶ Read Aloud",()=>speakEnglish(text,null,segments),'btn secondary');}
function speechControls(text,segments=null,{useGemini=false,iconOnly=false,focusText=null}={}){
  const runPlay=()=>{const sel=window.getSelection?.()?.toString().trim();const cleanTts=s=>String(s||'').replace(/\*\*([^*\n]{1,80})\*\*/g,'$1');if(useGemini)speakWithGeminiOrFallback(cleanTts(sel||focusText||text),{segments:sel?null:segments});else speakEnglish(focusText||text,null,segments);};
  if(iconOnly){
    const bar=div('reading-audio-icons');
    const bToggle=btn(isSpeechCurrentlyPlaying()?'⏸':'▶',()=>{
      const sel=window.getSelection?.()?.toString().trim();
      if(sel){runPlay();return;}
      if(isSpeechCurrentlyPlaying()){pauseSpeech();return;}
      if(isSpeechCurrentlyPaused()){resumeSpeech();return;}
      runPlay();
    },'btn primary reading-icon-btn reading-play-toggle');
    bToggle.setAttribute('aria-label',"Read English passage with Gemini voice");
    bToggle.title="Play / Pause audio";
    const bStop=btn('⏹',stopSpeech,'btn secondary reading-icon-btn');
    bStop.setAttribute('aria-label',"Stop reading");
    bStop.title="Stop and return to start";
    bar.append(bToggle,bStop);
    if(useGemini){
      const bRegen=btn('🔄',async()=>{
        stopSpeech();
        const cfg=loadAiConfig();
        const cleanTts=String(focusText||text||'').replace(/\*\*([^*\n]{1,80})\*\*/g,'$1').replace(/\s+/g,' ').trim();
        for(const ch of geminiSpeechChunks(cleanTts)){
          await evictGeminiAudioCache(makeTtsCacheKey(ch,activeTtsVoiceForKey(cfg)));
        }
        notify("Cleared old cloud voice cache; regenerating clean audio…");
        speakWithGeminiOrFallback(cleanTts,{segments});
      },'btn ghost reading-icon-btn');
      bRegen.setAttribute('aria-label',"Clear old cache and regenerate voice");
      bRegen.title="If audio sounds noisy, tap to clear cache and regenerate";
      bar.append(bRegen);
    }
    return bar;
  }
  const playBtn=useGemini?btn("▶ Read with Gemini Voice",runPlay,'btn secondary'):speechButton(text,segments);
  return lines(playBtn,btn('Pause',pauseSpeech,'btn ghost'),btn('Resume',resumeSpeech,'btn ghost'),btn('Stop Audio',stopSpeech,'btn ghost'));
}
function renderListeningStudio(item,{compact=false,onSourceViewed=null}={}){
  const panel=section('listening-speaking-studio');const segments=splitStudioSegments(item.text);
  const decKey = item.id || 'studio';
  const curStep = listeningDecodeStepMap[decKey] || 'blind';
  const text=el('div','', 'studio-source-text');text.hidden=(curStep !== 'shadow');text.textContent=item.text;
  const scriptToggleBtn=btn(text.hidden?'Show Script':'Hide Script',()=>{text.hidden=!text.hidden;if(!text.hidden)onSourceViewed?.();scriptToggleBtn.textContent=text.hidden?'Show Script':'Hide Script';},'btn ghost');
  const actions=lines(scriptToggleBtn);
  const curRate=Math.max(0.75,Math.min(1.25,Number(data.settings?.speechRate)||1));
  const speedRow=div('yd-listening-speed-row');
  speedRow.append(el('span','Speed','tiny subtle yd-speed-label'));
  [0.75,0.85,1.0,1.15].forEach(r=>{
    const active=Math.abs(curRate-r)<0.03;
    const spBtn=btn(`${r===1?'1.0':r}×`,()=>{
      data.settings={...(data.settings||{}),speechRate:r};
      try{if(activeAudio){activeAudio.playbackRate=r;if('preservesPitch' in activeAudio)activeAudio.preservesPitch=true;}}catch{}
      try{if(readingGeminiAudioEl){readingGeminiAudioEl.playbackRate=r;if('preservesPitch' in readingGeminiAudioEl)readingGeminiAudioEl.preservesPitch=true;}}catch{}
      if(save()){notify(`Audio speed set to ${r===1?'1.0':r}×`);render();}
    },active?'btn primary small-btn yd-speed-pill is-active':'btn ghost small-btn yd-speed-pill');
    spBtn.setAttribute('aria-pressed',String(active));
    speedRow.append(spBtn);
  });
    const segmentBox=div('studio-segments');segments.forEach((segment,index)=>segmentBox.append(btn(`Clip ${index+1} · Read Aloud`,()=>{if(data.activeSession){data.activeSession.replayCount=Number(data.activeSession.replayCount||0)+1;}const diagId=item.listeningDiagnostic?.id||`listening-ext:${item.id}`;const row=(data.listeningDiagnosticAttempts||[]).find(x=>(x.diagnosticId===diagId||x.id===`listening-diagnostic:${item.id}`)&&x.itemId===item.id);if(row){row.replayCount=Number(row.replayCount||0)+1;row.updatedAt=new Date().toISOString();}else{data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]),{id:`listening-diagnostic:${item.id}`,diagnosticId:diagId,itemId:item.id,packId:item.packId||data.dailyPack?.packId||null,replayCount:1,status:'replaying',updatedAt:new Date().toISOString()}];}save();speakEnglish(segment);},'btn secondary')));
  const repInfo = clampShadowRepCount(listeningShadowRepsMap[decKey] || 0);
  const decodeBox = div('listening-decode-strip');
  const stepBtns = lines(
    ...LISTENING_DECODE_STEPS.map(st => {
      const stBtn = btn(st.label, () => {
        listeningDecodeStepMap[decKey] = st.id;
        if (st.id === 'shadow' || st.id === 'weakform') { if (st.id === 'shadow') text.hidden = false; onSourceViewed?.(); }
        else if (st.id === 'blind') { text.hidden = true; }
        render();
      }, curStep === st.id ? 'btn primary small-btn' : 'btn ghost small-btn');
      stBtn.setAttribute('aria-pressed', String(curStep === st.id));
      return stBtn;
    })
  );
  const stepMeta = LISTENING_DECODE_STEPS.find(s => s.id === curStep) || LISTENING_DECODE_STEPS[0];
  decodeBox.append(stepBtns);
  if (curStep === 'shadow') {
    const prosodyCanvas = document.createElement('canvas');
    prosodyCanvas.className = 'yd-prosody-canvas';
    prosodyCanvas.width = 280;
    prosodyCanvas.height = 34;
    prosodyCanvas.setAttribute('aria-label', 'Shadowing stress and weak-form energy contour');
    const isNight = document.documentElement?.getAttribute('data-theme') === 'night';
    renderProsodyContourToCanvas(prosodyCanvas, null, { isNight });
    decodeBox.append(prosodyCanvas);
  }
  if (curStep === 'weakform') {
    const wfView = div('reading-prosody-line listening-weakform-box');
    appendProsodyPlainSegment(wfView, item.text || '');
    decodeBox.append(wfView);
    if (typeof buildKeywordPartialCaption === 'function' && item.text) {
      const partialCap = buildKeywordPartialCaption(item.text, item.target ? [item.target] : []);
      if (partialCap) decodeBox.append(p(`Keyword cue: ${partialCap}`, 'tiny subtle'));
    }
  } else if (curStep === 'shadow') {
    text.hidden = false;
    decodeBox.append(lines(
      btn(`🎙️ ${repInfo.label} (tap +1 rep)`, () => {
        listeningShadowRepsMap[decKey] = Math.min(6, (listeningShadowRepsMap[decKey] || 0) + 1);
        render();
      }, repInfo.inSweetSpot ? 'btn secondary small-btn' : 'btn ghost small-btn')
    ));
  }
  panel.append(el('div',"Listening & Speaking",'question-label'),decodeBox,speedRow,segmentBox,actions,text);
  const diagnostic=item.listeningDiagnostic;
  if(diagnostic&&!compact){
    const attempt=(data.listeningDiagnosticAttempts||[]).find(row=>row.diagnosticId===diagnostic.id&&row.itemId===item.id)||{};
    const diag=section('listening-diagnostic');diag.append(h('h3','Listening Blind Spots'));
    const answer=textarea(attempt.firstAnswer||'','What did you understand?');answer.classList.add('answer-input');
    const options=div('setup-options');const diffOpts=(Array.isArray(diagnostic.difficultyOptions)&&diagnostic.difficultyOptions.length)?diagnostic.difficultyOptions:(Array.isArray(DISCOVERY_DIAGNOSIS_TAGS)?DISCOVERY_DIAGNOSIS_TAGS.map(t=>typeof t==='string'?t:(t?.label||t?.id||'')):[]).filter(Boolean);for(const value of diffOpts){const label=el('label');const check=el('input');check.type='checkbox';check.value=value;check.checked=(attempt.difficulty||[]).includes(value);label.append(check,el('span',value));options.append(label);}
    const submit=btn('Save First Pass',()=>{const row={...attempt,id:attempt.id||`listening-diagnostic:${item.id}`,diagnosticId:diagnostic.id,itemId:item.id,packId:item.packId,firstAnswer:answer.value,firstSubmittedAt:new Date().toISOString(),difficulty:[...options.querySelectorAll('input:checked')].map(x=>x.value),referenceViewed:false,replayCount:Number(attempt.replayCount||0),retestAnswer:attempt.retestAnswer||'',status:'submitted'};data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(x=>x.id!==row.id),row];if(save())render();},'btn primary');
    diag.append(field("Your first comprehension",answer),options,submit);
    if(attempt.firstSubmittedAt){diag.append(btn('Show Script',()=>{const row={...attempt,referenceViewed:true,referenceViewedAt:new Date().toISOString()};data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(x=>x.id!==row.id),row];if(save())render();},'btn ghost'));if(attempt.referenceViewed){const retest=textarea(attempt.retestAnswer||'','After replay, what did you understand?');const saveRetest=btn('Save Second Pass',()=>{const row={...attempt,retestAnswer:retest.value,retestSubmittedAt:new Date().toISOString(),status:'retested'};data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(x=>x.id!==row.id),row];if(save())render();},'btn secondary');diag.append(p(item.text,'studio-source-text'),p(`Replays: ${attempt.replayCount||0}`,'tiny'),field("Retry comprehension independently",retest),saveRetest);}}
    panel.append(diag);
  }
  return panel;
}
function stopSpeech({keepActiveAudio=false}={}){dialogueSeqToken++;stopGeminiAudio();speechQueue=[];speechQueueIndex=0;speechPaused=false;naturalSpeechPlayer?.stop();if(!keepActiveAudio&&typeof stopActiveAudio==='function')stopActiveAudio();if(typeof stopLocalAudio==='function')stopLocalAudio();if('speechSynthesis'in window)window.speechSynthesis.cancel();syncReadingPlayButtons();}
function textarea(initial='',placeholder='Type your answer in English…'){const x=el('textarea','','textarea');x.value=initial;x.placeholder=placeholder;x.autocapitalize='sentences';x.autocorrect='off';x.setAttribute('autocorrect','off');x.spellcheck=false;x.enterKeyHint='done';x.rows=3;return x;}
function textInput(initial='',placeholder=''){const x=el('input','','input');x.type='text';x.value=initial;x.placeholder=placeholder;x.autocapitalize='none';x.autocomplete='off';x.autocorrect='off';x.setAttribute('autocorrect','off');x.spellcheck=false;x.enterKeyHint='done';return x;}
function revealAnswer(s, answer, reference, skipped=false, accepted=[], compareOptions={}){if(s.step==='revealed')return false;s.viewedAnswer=Boolean(s.viewedAnswer)||Boolean(skipped)||!String(answer||'').trim();s.referenceAnswer=reference;s.draft=String(answer||'').trim();s.skipped=skipped;s.answerCheck=compareOptions.wordItem?compareWordAnswer(s.draft,compareOptions.wordItem,{definitionEn:compareOptions.definitionEn,confidence:compareOptions.confidence}):compareAnswer(s.draft,reference,{accepted});s.retryDraft='';s.retryCheck=null;s.retryCompleted=false;s.step='revealed';if(!save())return false;render();return true;}
function retryNeeded(s){return Boolean(data.settings.retryAfterError!==false&&!s.skipped&&s.answerCheck&&['incorrect','minor_spelling'].includes(s.answerCheck.status)&&!s.retryCompleted);}
function answerFeedback(check){if(!check)return null;const labels={correct:"Check: Correct",case_or_punctuation:"Check: Match (minor capitalization/punctuation difference)",minor_spelling:"Check: Possible minor spelling typo",incorrect:"Check: Different from reference—may still be valid, compare carefully",unassessed:"Check: Cannot auto-grade from prompt data alone; self-rate honestly (not auto-marked N)",blank:"Check: No answer entered"};return p(`Check: ${check.message||labels[check.status]||"Compare with the reference answer."}`,`answer-feedback ${check.status}`);}
function retryBox(container,item,s,reference,accepted=[]){if(!retryNeeded(s))return;const box=section('retry-box');box.append(h('h3','Try Again'),p("First attempt saved. Type the correct expression once more before moving on.",'subtle'));const input=textarea(s.retryDraft,"Type the correct English expression again…");input.classList.add('answer-input');focusForMobile(input);input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();s.retryDraft=input.value.trim();s.retryCheck=compareAnswer(s.retryDraft,reference,{accepted});if(['correct','case_or_punctuation'].includes(s.retryCheck.status)){s.retryCompleted=true;if(save())render();}}});input.addEventListener('input',()=>{s.retryDraft=input.value;});box.append(field("Retry answer",input),btn('Submit Retry',()=>{s.retryDraft=input.value.trim();s.retryCheck=compareAnswer(s.retryDraft,reference,{accepted});if(['correct','case_or_punctuation'].includes(s.retryCheck.status)){s.retryCompleted=true;if(save())render();}else if(save()){render();notify("Compare your retry with the reference expression.");}},'btn primary'));container.append(box);}
function wordHintPanel(item,level){
  const box=div('hint-stack');
  const definition=englishDefinitionFor(item,data.dailyPack?.packId);
  if(level===1){
    const original=normalized(item.example||'');
    const candidates=(item.additionalContexts||[]).map(value=>maskSpellingTarget(value,item.target)).filter(value=>value&&normalized(value)!==original);
    const context=candidates[0]||'';
    if(context)box.append(p(`Extra context: ${context}`,'hint'));
    else if(!(item.collocations||[]).some(value=>normalized(value)!==original))box.append(p('No additional context was supplied for this pack. Use the meaning and original context, then compare honestly.','hint'));
    const collocations=(item.collocations||[]).map(value=>maskSpellingTarget(value,item.target)).filter(Boolean);
    if(collocations.length)box.append(p(`Useful collocation: ${collocations.join(' / ')}`,'hint'));
    if(!context&&!collocations.length)box.append(p(englishWordHint(item,data.dailyPack?.packId),'hint'));
  }else if(level===2){
    box.append(p(`Form hint: first letter “${String(item.target||'').trim()[0]||''}” · ${String(item.target||'').trim().split(/\s+/).filter(Boolean).length} word(s)`,'hint'));
    if(item.partOfSpeech)box.append(p(`Part of speech: ${item.partOfSpeech}`,'hint'));
  }
  return box;
}
function focusForMobile(input){input.addEventListener('focus',()=>{setTimeout(()=>{if(!input.isConnected||document.activeElement!==input)return;const viewport=window.visualViewport;const top=viewport?.offsetTop||0;const bottom=top+(viewport?.height||window.innerHeight);const rect=input.getBoundingClientRect();if(rect.top<top+12||rect.bottom>bottom-12)input.scrollIntoView({block:'nearest',behavior:'instant'});},120);});}
function recordWordPromptEvent(s,type){s.promptUsed=true;s.promptEvents=[...(s.promptEvents||[]),{type,at:new Date().toISOString()}];}
function buildWordQuestion(container,item,s){
  const definition=englishDefinitionFor(item,data.dailyPack?.packId);
  const prompt=wordPrompt(item,{definitionEn:definition});
  const question=div('question');question.classList.add('cloze-question');
  const clue=section('word-recall-clue');
  clue.append(el('div',"TARGET",'question-label'));
  if(definition)clue.append(p(`Meaning: ${maskSpellingTarget(definition,item.target)||definition}`,'word-meaning'));
  else if(prompt.meaningZh)clue.append(p(`Meaning source: imported pack · ${prompt.meaningZh}`,'word-meaning fallback-clue'));
  else clue.append(p('Meaning unavailable: use the context only, then compare your answer honestly.','word-meaning fallback-clue'));
  if(prompt.partOfSpeech)clue.append(p(`Part of speech: ${prompt.partOfSpeech}`,'word-part-of-speech'));
  const context=maskSpellingTarget(item.example,item.target);
  if(context)clue.append(p(`Context: ${context}`,'word-context'));
  if(prompt.answerConfidence!=='high')clue.append(p('This pack does not define an exhaustive answer set. A different reasonable expression will remain unassessed unless the pack accepts it.','tiny'));
  container.append(h('div',s.correctionOf?.[item.id]?"DELAYED RETRIEVAL":s.promptUsed?"GUIDED PRACTICE":"INDEPENDENT RETRIEVAL",'question-label'),clue);
  if(s.hintLevel)container.append(wordHintPanel(item,s.hintLevel));
  const hintLabel=s.hintLevel===0?"Need help? Show extra context":s.hintLevel===1?"Show first-letter hint":"Show Reference Answer";
  container.append(btn(hintLabel,()=>{
    if(s.hintLevel===0){s.hintLevel=1;recordWordPromptEvent(s,'semantic_hint');if(save())render();return;}
    if(s.hintLevel===1){s.hintLevel=2;recordWordPromptEvent(s,'form_hint');if(save())render();return;}
    recordWordPromptEvent(s,'reference_answer');revealAnswer(s,'',item.target,true,item.acceptedAnswers||[],{wordItem:item,definitionEn:definition,confidence:prompt.answerConfidence});
  },'btn ghost'));
  if(s.step!=='revealed'){
    const input=textInput(s.draft,'Type the target word or expression in English…');input.classList.add('answer-input','compact-answer-input');focusForMobile(input);
    input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();revealAnswer(s,input.value,item.target,false,item.acceptedAnswers||[],{wordItem:item,definitionEn:definition,confidence:prompt.answerConfidence});}});
    input.addEventListener('input',()=>{s.draft=input.value;});
    container.append(p('First try to retrieve the target expression independently.','input-help'),field('Your answer',input));
    question.addEventListener('click',()=>input.focus(),{once:false});
    container.append(lines(btn('Check Answer',()=>revealAnswer(s,input.value,item.target,false,item.acceptedAnswers||[],{wordItem:item,definitionEn:definition,confidence:prompt.answerConfidence}),'btn primary'),btn('Skip & Reveal',()=>revealAnswer(s,'',item.target,true,item.acceptedAnswers||[],{wordItem:item,definitionEn:definition,confidence:prompt.answerConfidence}),'btn')));
  }else {
    const card=section('answer-card');card.append(el('div',"Reference Answer",'eyebrow'),h('strong',item.target),p(item.example));
    if(item.acceptedAnswers?.length)card.append(p(`Accepted answers: ${item.acceptedAnswers.join(' / ')}`,'hint'));
    if(s.draft.trim())card.append(p(`Your answer: ${s.draft}`,'small-block'));else card.append(p("Skipped or viewed reference answer directly.",'tiny'));
    if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));
    container.append(card);retryBox(container,item,s,item.target,item.acceptedAnswers||[]);rateControls(container,item,s);
  }
}
function sentenceStyleOptions(s){if(s.step==='revealed')return el('span','');if(s.journeyStage==='listening'||s.scope==='listening'||s.scope==='today-listening')return el('span','');const opts=div('setup-options');const choices=s.journeyStage==='sentences'?[['chunks',"Chunk Assembly","Tap chunks—no typing"],['cloze',"Sentence Cloze","Fill missing word only"],['recall',"Full-Sentence Recall","Write the full sentence"]]:[['cloze',"Sentence Cloze","Fill missing word only"],['chunks',"Chunk Assembly","Tap chunks—no typing"],['recall',"Full-Sentence Recall","Write the full sentence"],['listening',"Listening Recall","Listen then write"]];for(const [value,label,sub] of choices){const radio=el('input');radio.type='radio';radio.name='sentence-style';radio.value=value;radio.checked=s.sentenceStyle===value;radio.addEventListener('change',()=>{s.sentenceStyle=value;s.step=null;s.draft='';s.chunkPickIds=[];s.chunkItemId=null;s.skipped=false;if(save())render();});const wrap=el('label');wrap.append(radio,el('span',`${label} · ${sub}`));opts.append(wrap);}return opts;}
function audioTime(seconds){return Number.isFinite(seconds)?`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`:'--:--';}
function stopActiveAudio(){if(activeAudio){activeAudio.onended=null;activeAudio.onerror=null;activeAudio.pause();activeAudio.removeAttribute('src');activeAudio.load();activeAudio=null;}activeAudioUrlKey=null;activeAudioAbState=null;if(speechObjectUrl){URL.revokeObjectURL(speechObjectUrl);speechObjectUrl=null;}}
function audioControls(url){
  const safeUrl=safeAudioUrl(url);if(!safeUrl)return url?p("Audio URL failed HTTPS safety check; using local TTS instead.",'tiny'):el('span','');
  const reusing=Boolean(activeAudio&&activeAudioUrlKey===safeUrl);
  if(!reusing){stopActiveAudio();}
  const box=section('audio-study-controls');
  const audio=reusing?activeAudio:el('audio');
  if(!reusing){activeAudio=audio;activeAudioUrlKey=safeUrl;activeAudioAbState={a:null,b:null,loop:false};audio.src=safeUrl;audio.preload='metadata';audio.controls=true;audio.setAttribute('aria-label',"Authentic Listening Audio");}
  const ab=activeAudioAbState||(activeAudioAbState={a:null,b:null,loop:false});
  const status=p(reusing?"Real audio · Ready (A/B loop & speed available)":"Real audio · Loading metadata",'tiny');let loopJumping=false;const range=el('input','','input');range.type='range';range.min='0';range.max='1';range.step='0.01';range.value='0';range.disabled=true;range.setAttribute('aria-label',"Audio position");
  const durationReady=()=>Number.isFinite(audio.duration)&&audio.duration>0;
  const update=()=>{if(durationReady()){range.max=String(audio.duration);range.disabled=false;}range.value=String(Math.min(audio.duration||0,audio.currentTime||0));status.textContent=`Real audio · ${audioTime(audio.currentTime)} / ${audioTime(audio.duration)}${ab.a!==null?` · A ${audioTime(ab.a)}`:''}${ab.b!==null?` · B ${audioTime(ab.b)}`:''}${ab.loop?" · Looping":''}`;};
  const invalid=()=>{status.textContent="Set valid A/B points first (0 ≤ A < B ≤ duration, at least 0.1s apart).";};
  audio.ontimeupdate=()=>{update();if(ab.loop&&!loopJumping&&isValidAudioLoop(ab.a,ab.b,audio.duration)){if(audio.currentTime>=ab.b-0.02){loopJumping=true;audio.currentTime=ab.a;audio.play().catch(()=>{ab.loop=false;toggle.textContent="Start A–B Loop";status.textContent="Audio playback paused by browser; tap Play to retry.";}).finally(()=>{loopJumping=false;});}}};
  const initRate=Math.max(0.5,Math.min(1.5,Number(data.settings?.speechRate)||0.9));
  audio.playbackRate=initRate;
  audio.onloadedmetadata=()=>{audio.playbackRate=Math.max(0.5,Math.min(1.5,Number(data.settings?.speechRate)||0.9));status.textContent="Real audio · Ready (A/B loop & speed available)";update();};
  audio.onplay=()=>{stopSpeech({keepActiveAudio:true});if(typeof stopLocalAudio==='function')stopLocalAudio();update();};
  audio.onpause=()=>{if(!ab.loop)status.textContent=`Real audio · Paused · ${audioTime(audio.currentTime)} / ${audioTime(audio.duration)}`;};
  audio.onerror=()=>{ab.loop=false;toggle.textContent="Start A–B Loop";status.textContent="Real audio failed to load (URL, network, or format issue); continue with device TTS.";};
  range.addEventListener('input',()=>{if(durationReady())audio.currentTime=Math.max(0,Math.min(audio.duration,Number(range.value)||0));});
  const rate=el('select','','select');const presets=[0.75,0.9,1,1.25];for(const value of presets){const option=el('option',`${value}×`);option.value=String(value);rate.append(option);}const closest=presets.reduce((best,v)=>Math.abs(v-initRate)<Math.abs(best-initRate)?v:best,0.9);rate.value=String(closest);rate.addEventListener('change',()=>{const nextRate=Number(rate.value);audio.playbackRate=nextRate;data.settings=data.settings||{};data.settings.speechRate=nextRate;save();});
  const setA=btn('Set A',()=>{if(!durationReady()){status.textContent="Audio still loading—cannot set A yet.";return;}ab.a=Math.max(0,Math.min(audio.duration,audio.currentTime));if(ab.b!==null&&!isValidAudioLoop(ab.a,ab.b,audio.duration))ab.b=null;ab.loop=false;toggle.textContent="Start A–B Loop";update();},'btn ghost');
  const setB=btn('Set B',()=>{if(!durationReady()){status.textContent="Audio still loading—cannot set B yet.";return;}const candidate=Math.max(0,Math.min(audio.duration,audio.currentTime));if(ab.a===null||!isValidAudioLoop(ab.a,candidate,audio.duration)){ab.b=null;ab.loop=false;toggle.textContent="Start A–B Loop";invalid();return;}ab.b=candidate;update();},'btn ghost');
  const toggle=btn(ab.loop?"Stop A–B Loop":"Start A–B Loop",()=>{if(ab.loop){ab.loop=false;toggle.textContent="Start A–B Loop";update();return;}if(!durationReady()){status.textContent="Audio still loading—cannot start A–B loop yet.";return;}if(!isValidAudioLoop(ab.a,ab.b,audio.duration)){invalid();return;}ab.loop=true;toggle.textContent="Stop A–B Loop";audio.currentTime=ab.a;audio.play().catch(()=>{ab.loop=false;toggle.textContent="Start A–B Loop";status.textContent="Audio playback paused by browser; tap Play to retry.";});update();},'btn secondary');
  const clear=btn("Clear A/B",()=>{ab.a=null;ab.b=null;ab.loop=false;toggle.textContent="Start A–B Loop";update();},'btn ghost');
  if(reusing&&durationReady())update();
  box.append(el('div',"AUDIO LISTENING",'question-label'),audio,range,status,lines(setA,setB,toggle,clear,rate));return box;
}
function followAlongRecordingControls(item,s,role='original'){const idsKey=role==='retry'?'retryRecordingIds':'recordingIds';return renderRecordingControls({followAlong:true,audioUrl:item.audioUrl,text:item.text,weaknessId:`follow-along:${item.id}`,taskId:item.id,attemptId:s.id,role,onSaved:row=>{s[idsKey]=[...(s[idsKey]||[]),row.id].filter((id,index,array)=>array.indexOf(id)===index);save();}});}
/**
 * A multi-paragraph listening item needs a quick comprehension check, not
 * word-for-word transcription plus a second mandatory shadowing recording.
 * Keep it UNRATED: never schedule a long passage as a K/V/N sentence card.
 */
function finishExtendedListening(item,s,{skipped=false,level='',summary=''}={}){
  if(!data.activeSession||data.activeSession.id!==s.id)return;
  if(!skipped&&!['understood','partial','unclear'].includes(level))return notify("Select your actual comprehension level; the one-sentence summary is optional.");
  accrue();
  const at=new Date().toISOString();
  const answer=String(summary||'').trim();
  const diagnostic=item.listeningDiagnostic;
  const diagKey=diagnostic?.id||`listening-ext:${item.id}`;
  {
    const current=(data.listeningDiagnosticAttempts||[]).find(row=>(row.diagnosticId===diagKey||row.id===`listening-diagnostic:${item.id}`)&&row.itemId===item.id)||{};
    const updated={...current,id:current.id||`listening-diagnostic:${item.id}`,
      diagnosticId:diagKey,itemId:item.id,packId:item.packId||data.dailyPack?.packId||null,
      firstAnswer:current.firstSubmittedAt?current.firstAnswer:answer,
      firstSubmittedAt:current.firstSubmittedAt||(skipped?null:at),
      comprehensionSelfReport:skipped?null:level,
      referenceViewed:Boolean(current.referenceViewed||s.viewedAnswer),
      replayCount:Math.max(Number(current.replayCount||0),Number(s.replayCount||0)),
      status:skipped?'skipped':'brief_comprehension_self_report',
      updatedAt:at};
    data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(row=>row.id!==updated.id),updated];
  }
  const recordingIds=[...(s.recordingIds||[]),...(s.retryRecordingIds||[])].filter((id,i,a)=>a.indexOf(id)===i);
  const row={id:`a-${Date.now()}-${Math.random().toString(36).slice(2,5)}`,
    sessionId:s.id,itemId:item.id,kind:item.kind,status:null,
    answer:answer||'',referenceAnswer:item.text,
    promptType:'listening',listeningVariant:'brief_comprehension',
    comprehensionSelfReport:skipped?null:level,
    initial_check:{status:'unassessed',message:"Self-reported comprehension; no verbatim grading or automatic speaking score."},
    skipped:Boolean(skipped),prompt_used:Boolean(s.promptUsed),
    viewed_answer:Boolean(s.viewedAnswer),reference_viewed:Boolean(s.viewedAnswer),
    replay_count:Number(s.replayCount||0),
    evidence_type:skipped?'skipped':'user_self_reported_comprehension',
    recording_ids:recordingIds,recording_status:recordingIds.length?'saved_locally':'not_recorded',
    learning_stage_before:item.learningStage||'review',
    learning_stage_after:item.learningStage||'review',at};
  data.attempts.push(row);
if(item.kind==='sentence'&&!skipped&&['partial','unclear'].includes(level)&&item.text){
  const wf=buildWeakFormPrepositionCloze(item.text);
  if(wf.hasCloze){
    const diagId=`weak-form:${item.id}`;
    const cur=(data.listeningDiagnosticAttempts||[]).find(r=>r.id===diagId)||{};
    const wfRow={...cur,id:diagId,diagnosticId:diagId,itemId:item.id,packId:item.packId||data.dailyPack?.packId||null,firstAnswer:s.draft||'',weakFormCloze:wf.clozeText,maskedFunctionWords:wf.maskedWords,replayCount:Math.max(Number(cur.replayCount||0),Number(s.replayCount||0)),status:'vague_weak_form_queued',updatedAt:at};
    data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(r=>r.id!==diagId),wfRow];
  }
}
  if(item?.id)listeningDecodeStepMap[item.id]='blind';
  s.completed.push(row.id);s.index++;s.step=null;s.draft='';s.chunkPickIds=[];s.chunkItemId=null;s.referenceAnswer=null;
  s.hint=false;s.hintLevel=0;s.skipped=false;s.retryCompleted=false;s.retryDraft='';
  s.answerCheck=null;s.retryCheck=null;s.recordingIds=[];s.retryRecordingIds=[];s.replayCount=0;
  s.promptUsed=false;s.promptEvents=[];s.viewedChinese=false;s.meaningShown=false;
  s.viewedAnswer=false;s.lastTick=Date.now();s.updatedAt=at;
  if(save())render();
}
function renderExtendedListeningQuestion(container,item,s){
  // This call reuses existing three-section playback; deliberately no second
  // full-text dictation, duplicated native TTS or compulsory recording widget.
  if(safeAudioUrl(item.audioUrl))container.append(audioControls(item.audioUrl));
  container.append(renderListeningStudio(item,{
    compact:true,
    onSourceViewed:()=>{s.viewedAnswer=true;save();}
  }));
  const group=section('brief-listening-check');
  group.append(el('div',"SEGMENTED LISTENING · QUICK CHECK",'question-label'),
    h('h2',"After listening, simply rate how much you understood."),
    p("No need to transcribe all three segments or shadow everything. Open Speech Chamber separately for speaking practice.",'subtle'));
  const prior=(data.listeningDiagnosticAttempts||[]).find(row=>row.diagnosticId===item.listeningDiagnostic?.id&&row.itemId===item.id);
  const summary=textarea(s.draft||prior?.firstAnswer||'',"Optional: summarize the main idea in one sentence…");
  summary.rows=2;summary.classList.add('answer-input');
  summary.addEventListener('input',()=>{s.draft=summary.value;});
  const select=el('select','','select');
  for(const [value,label] of [['',"Select comprehension level"],['understood',"Got the main idea"],['partial',"Understood part of it"],['unclear',"Didn't catch it yet"]]){
    const option=el('option',label);option.value=value;select.append(option);
  }
  const submit=btn("Log Comprehension & Next",()=>finishExtendedListening(item,s,{level:select.value,summary:summary.value}),'btn primary');
  submit.disabled=true;
  select.addEventListener('change',()=>{submit.disabled=!select.value;});
  group.append(field("Comprehension (self-rated)",select),field("One-sentence summary (optional)",summary),
    lines(submit,btn("Skip to Next",()=>finishExtendedListening(item,s,{skipped:true,summary:summary.value}),'btn ghost')),
    p("Does not count toward K/V/N, FSRS due dates, or automatic pronunciation scores.",'tiny'));
  container.append(group);
}
function buildSentenceQuestion(container,item,s){if(s.sentenceStyle==='listening'&&isExtendedListening(item.text)){renderExtendedListeningQuestion(container,item,s);return;}if(s.sentenceStyle==='listening'){
  const reveal=s.step==='revealed';
  const recall=s.step==='recall';
  const studioOpts={onSourceViewed:()=>{s.viewedAnswer=true;s.promptUsed=true;save();}};
  const cloze=typeof buildListeningMicroCloze==='function'?buildListeningMicroCloze(item.text):{hasCloze:false,tokens:[],slots:[],bank:[]};
  if(s.clozeItemId!==item.id){s.clozeItemId=item.id;s.clozePicks=Array(cloze.slots.length).fill('');s.clozeResult=null;}
  if(!Array.isArray(s.clozePicks)||s.clozePicks.length!==cloze.slots.length){s.clozePicks=Array(cloze.slots.length).fill('');}
  if(!reveal&&!recall){
    container.append(audioControls(item.audioUrl));
    if(cloze.hasCloze){
      const clozeCard=section('listening-micro-cloze-card');
      clozeCard.append(el('div',"Step 1 · Blind Weak-Form Check (Zero Typing)",'eyebrow'),p("Listen first, then tap the missing weak forms before viewing the script.",'tiny subtle'));
      const sentBox=div('yd-cloze-sentence');
      cloze.tokens.forEach((tok)=>{
        if(tok.type==='text'){
          sentBox.append(document.createTextNode(tok.text+' '));
        }else{
          if(tok.prefix)sentBox.append(document.createTextNode(tok.prefix));
          const val=String(s.clozePicks[tok.slotIndex]||'');
          const slotBtn=el('button',val||`___ ${tok.slotIndex+1}`,`yd-cloze-blank${val?' is-filled':''}`);
          slotBtn.type='button';
          slotBtn.setAttribute('aria-label',val?`Clear blank ${tok.slotIndex+1} (${val})`:`Blank ${tok.slotIndex+1}`);
          slotBtn.addEventListener('click',()=>{
            if(s.clozePicks[tok.slotIndex]){s.clozePicks[tok.slotIndex]='';if(save())render();}
          });
          sentBox.append(slotBtn);
          if(tok.suffix)sentBox.append(document.createTextNode(tok.suffix));
          sentBox.append(document.createTextNode(' '));
        }
      });
      const bankBox=div('yd-cloze-bank');
      const usedCounts={};
      s.clozePicks.forEach(w=>{if(w)usedCounts[w]=(usedCounts[w]||0)+1;});
      const seenBankCounts={};
      cloze.bank.forEach((word)=>{
        seenBankCounts[word]=(seenBankCounts[word]||0)+1;
        const isUsed=(usedCounts[word]||0)>=seenBankCounts[word];
        const chip=el('button',word,`yd-cloze-chip${isUsed?' is-used':''}`);
        chip.type='button';
        chip.disabled=isUsed;
        chip.addEventListener('click',()=>{
          const nextIdx=s.clozePicks.findIndex(v=>!v);
          if(nextIdx<0)return;
          s.clozePicks[nextIdx]=word;
          if(save())render();
        });
        bankBox.append(chip);
      });
      const clearRow=s.clozePicks.some(Boolean)?lines(btn("↺ Clear Blanks",()=>{s.clozePicks=Array(cloze.slots.length).fill('');if(save())render();},'btn ghost small-btn')):null;
      clozeCard.append(sentBox,bankBox);
      if(clearRow)clozeCard.append(clearRow);
      container.append(clozeCard);
    }
    const checkMicroCloze=()=>{
      const evalRes=evaluateListeningMicroCloze(cloze,s.clozePicks);
      s.clozeResult=evalRes;
      s.draft=evalRes.filledText;
      s.step='revealed';
      s.viewedAnswer=Boolean(s.viewedAnswer);
      s.answerCheck=evalRes.allCorrect
        ?{status:'exact',label:`Weak-form check: ${evalRes.correct}/${evalRes.total} exact`,ratio:1}
        :{status:evalRes.correct>0?'close':'wrong',label:`Weak-form check: ${evalRes.correct}/${evalRes.total} caught`,ratio:evalRes.total?evalRes.correct/evalRes.total:0};
      if(save())render();
    };
    container.append(
      renderListeningStudio(item,studioOpts),
      followAlongRecordingControls(item,s,'original'),
      sentenceStyleOptions(s),
      lines(
        speechButton(item.text),
        (() => { const b = btn("Check Weak Forms",checkMicroCloze,'btn primary'); b.setAttribute("data-cloze-check","1"); return b; })(),
        btn("Start Dictation",()=>{s.step='recall';if(save())render();},'btn ghost'),
        btn("Skip & Reveal",()=>{s.clozeResult=null;revealAnswer(s,'',item.text,true,item.acceptedAnswers||[]);},'btn ghost')
      )
    );
  }else if(recall){
    container.append(audioControls(item.audioUrl),renderListeningStudio(item,studioOpts),followAlongRecordingControls(item,s,'original'),h('h2',"Optional Dictation Check"));
    const input=textarea(s.draft,"Optional dictation note…");
    input.rows=4;
    input.classList.add('answer-input');
    focusForMobile(input);
    input.addEventListener('input',()=>s.draft=input.value);
    container.append(
      field("Dictation answer",input),
      lines(
        speechButton(item.text),
        btn("Show Original & Compare",()=>{s.clozeResult=null;revealAnswer(s,input.value,item.text,false,item.acceptedAnswers||[]);},'btn primary'),
        btn("Back to Weak-Form Cloze",()=>{s.step='read';if(save())render();},'btn ghost'),
        btn("Skip & Reveal",()=>{s.clozeResult=null;revealAnswer(s,'',item.text,true,item.acceptedAnswers||[]);},'btn ghost')
      )
    );
  }else{
    const card=section('answer-card');
    card.append(el('div',"Step 2 · Original Sentence & Weak Forms",'eyebrow'));
    if(cloze.hasCloze&&s.clozeResult?.results?.length){
      const diffLine=div('yd-cloze-sentence is-revealed');
      cloze.tokens.forEach((tok)=>{
        if(tok.type==='text'){
          diffLine.append(document.createTextNode(tok.text+' '));
        }else{
          if(tok.prefix)diffLine.append(document.createTextNode(tok.prefix));
          const r=s.clozeResult.results[tok.slotIndex];
          const badge=el('span',r?.ok?`✓ ${tok.displayAnswer}`:`${tok.displayAnswer}${r?.picked?` (you: ${r.picked})`:''}`,`yd-cloze-blank ${r?.ok?'is-correct':'is-wrong'}`);
          diffLine.append(badge);
          if(tok.suffix)diffLine.append(document.createTextNode(tok.suffix));
          diffLine.append(document.createTextNode(' '));
        }
      });
      card.append(diffLine);
    }else{
      card.append(p(item.text,'question'));
    }
    card.append(speechButton(item.text));
    if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));
    try{
      const _s5Contrast=resolveContrastSurgeryForItem(item,{stage:'stage5',userAnswer:s.clozeResult?.filledText||s.draft||'',isWrong:Boolean(s.clozeResult?!s.clozeResult.allCorrect:(s.answerCheck&&s.answerCheck.status!=='exact')),state:data});
      const _s5Card=renderContrastSurgeryCard(_s5Contrast);
      if(_s5Card)card.append(_s5Card);
    }catch{}
    container.append(card,renderListeningStudio(item,studioOpts),followAlongRecordingControls(item,s,'retry'));
    rateControls(container,item,s);
  }
  return;
}if(s.sentenceStyle==='chunks'){
  const chunkPack=buildSentenceChunks(item.text);
  if(chunkPack){
    if(!Array.isArray(s.chunkPickIds)||s.chunkItemId!==item.id){s.chunkPickIds=[];s.chunkItemId=item.id;}
    container.append(el('div',"CHUNK ASSEMBLY",'question-label'),sentenceStyleOptions(s));
    container.append(lines(speechButton(item.text)));
    if(s.step!=='revealed'){
      const validIds=new Set(chunkPack.shuffled.map(c=>c.id));
      s.chunkPickIds=s.chunkPickIds.filter(cid=>validIds.has(cid));
      const pickedObjs=s.chunkPickIds.map(cid=>chunkPack.shuffled.find(c=>c.id===cid)).filter(Boolean);
      const assembledText=pickedObjs.map(c=>c.text).join(' ');
      s.draft=assembledText;
      const tray=section('vocab-prompt-card');
      tray.append(el('div',`Assembled (${pickedObjs.length} / ${chunkPack.shuffled.length} chunks · tap a chunk to remove)`,'eyebrow'));
      const pickedRow=div('row wrap');
      if(!pickedObjs.length){
        pickedRow.append(p("Tap chunks below in order to build the sentence…",'subtle'));
      }else{
        pickedObjs.forEach((c,pos)=>{
          pickedRow.append(btn(c.text,()=>{s.chunkPickIds.splice(pos,1);s.draft=s.chunkPickIds.map(id=>chunkPack.shuffled.find(x=>x.id===id)?.text||'').filter(Boolean).join(' ');save();render();},'btn primary small-btn'));
        });
      }
      tray.append(pickedRow);
      container.append(tray);
      const poolRow=div('row wrap');
      chunkPack.shuffled.forEach(c=>{
        const used=s.chunkPickIds.includes(c.id);
        const cb=btn(c.text,()=>{if(used)return;s.chunkPickIds.push(c.id);s.draft=s.chunkPickIds.map(id=>chunkPack.shuffled.find(x=>x.id===id)?.text||'').filter(Boolean).join(' ');save();render();},used?'btn ghost small-btn':'btn secondary small-btn');
        if(used)cb.disabled=true;
        poolRow.append(cb);
      });
      container.append(poolRow,lines(
        btn("Check Assembly",()=>{const ans=pickedObjs.map(c=>c.text).join(' ').trim()||String(s.draft||'').trim();if(!ans){notify("Tap chunks below to build the sentence, or tap 'Skip & Reveal'.");return;}revealAnswer(s,ans,item.text,false,item.acceptedAnswers||[]);},'btn primary'),
        btn("Clear & Retry",()=>{s.chunkPickIds=[];s.draft='';save();render();},'btn ghost'),
        btn('Skip & Reveal',()=>{s.chunkPickIds=[];revealAnswer(s,'',item.text,true,item.acceptedAnswers||[]);},'btn')
      ));
    }else{
      const card=section('answer-card');
      card.append(el('div',"Model Sentence",'eyebrow'),p(item.text,'question'));
      if(s.draft.trim())card.append(p(`Your assembly: ${s.draft}`,'small-block'));else card.append(p("Item skipped.",'tiny'));
      if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));
      container.append(card);retryBox(container,item,s,item.text,item.acceptedAnswers||[]);rateControls(container,item,s);
    }
    return;
  }
  s.sentenceStyle='cloze';
}
const parts=autoSentenceClozeParts(item.text,item.clozeTarget||item.clozeAnswer||item.target||'');if(s.sentenceStyle==='cloze'&&!parts)s.sentenceStyle='recall';const read=s.step===null||s.step==='read';const reveal=s.step==='revealed';const question=div('question');
if(s.sentenceStyle==='cloze'&&parts){container.append(h('h2',"Listen to the sentence and fill in only the missing word."),sentenceStyleOptions(s));question.textContent=s.hintLevel===2?firstLetterPrompt(parts.question,parts.answer):parts.question;question.classList.add('cloze-question');container.append(question,lines(speechButton(item.text)));if(s.step!=='revealed'&&!s.hintLevel)container.append(btn("Show First-Letter Hint",()=>{s.hintLevel=2;s.promptUsed=true;s.promptEvents=[...(s.promptEvents||[]),{type:'first_letter_hint',at:new Date().toISOString()}];if(save())render();},'btn ghost'));else if(s.hintLevel&&s.hintLevel<3)container.append(btn(s.hintLevel===2?'Hide Hint':'Show Hint',()=>{s.hintLevel=s.hintLevel===2?3:2;s.promptUsed=true;if(save())render();},'btn ghost'));if(s.step!=='revealed'){const input=textInput(s.draft,"Type the missing English word…");input.classList.add('answer-input','compact-answer-input');focusForMobile(input);input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();revealAnswer(s,input.value,parts.answer,false,item.acceptedAnswers||[]);}});input.addEventListener('input',()=>s.draft=input.value);container.append(field("Missing English word",input));question.addEventListener('click',()=>input.focus());container.append(lines(btn('Check Answer',()=>revealAnswer(s,input.value,parts.answer,false,item.acceptedAnswers||[]),'btn primary'),btn('Skip & Reveal',()=>revealAnswer(s,'',parts.answer,true,item.acceptedAnswers||[]),'btn')));}else{const card=section('answer-card');card.append(el('div',"Original Sentence",'eyebrow'),p(item.text,'question'),el('div',"Reference Missing Word",'eyebrow'),h('strong',parts.answer));if(s.draft.trim())card.append(p(`Your answer: ${s.draft}`,'small-block'));else card.append(p("Item skipped.",'tiny'));if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));container.append(card);retryBox(container,item,s,parts.answer,item.acceptedAnswers||[]);rateControls(container,item,s);}return;}
if(read){container.append(h('h2','Full Sentence Recall'),sentenceStyleOptions(s));question.textContent=item.text;container.append(question,lines(speechButton(item.text),btn("Hide Sentence & Recall",()=>{s.step='recall';if(save())render();},'btn primary')));}else if(!reveal){container.append(h('h2',"Write the original sentence from memory"));const input=textarea(s.draft,"Type the full English sentence…");input.rows=4;focusForMobile(input);input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'&&e.metaKey){e.preventDefault();revealAnswer(s,input.value,item.text,false,item.acceptedAnswers||[]);}});input.addEventListener('input',()=>s.draft=input.value);container.append(field("Your full-sentence recall",input));container.append(lines(btn("Show Original & Compare",()=>revealAnswer(s,input.value,item.text,false,item.acceptedAnswers||[]),'btn primary'),btn("Skip & Show Original",()=>revealAnswer(s,'',item.text,true,item.acceptedAnswers||[]),'btn')));}else{const card=section('answer-card');card.append(el('div',"Original Sentence",'eyebrow'),p(item.text,'question'));if(s.draft.trim())card.append(el('div',"Your recall",'eyebrow'),p(s.draft,'small-block'));else card.append(p("Item skipped.",'tiny'));if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));try{const _ce=s.draft?scanChineseEnglishErrors(s.draft):[];if(_ce.length)card.append(p(`Grammar note: ${_ce[0].title} — ${_ce[0].suggestion}`,'tiny hint'));}catch{}card.append(speechButton(item.text));container.append(card);retryBox(container,item,s,item.text,item.acceptedAnswers||[]);rateControls(container,item,s);}}
function rateControls(container,item,s){container.append(h('h3','Rate Your Recall'));
if(item?.kind==='sentence'&&item?.text){
  const wf=buildWeakFormPrepositionCloze(item.text);
  if(wf.hasCloze){
    const wfBox=section('weak-form-micro-drill');
    wfBox.append(el('div',"WEAK-FORM CLOZE",'eyebrow'),p(`If vague (V), listen closely to the reduced function words: ${wf.clozeText}`,'tiny'),lines(btn("🔊 Replay weak-form audio (listen for " + wf.maskedWords.join('/') + '）',()=>{speakEnglish(item.text);const diagId=`weak-form:${item.id}`;const cur=(data.listeningDiagnosticAttempts||[]).find(r=>r.id===diagId)||{id:diagId,diagnosticId:diagId,itemId:item.id,packId:item.packId||data.dailyPack?.packId||null,weakFormCloze:wf.clozeText,maskedFunctionWords:wf.maskedWords,status:'weak_form_replayed'};cur.replayCount=Number(cur.replayCount||0)+1;cur.updatedAt=new Date().toISOString();data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(r=>r.id!==diagId),cur];save();},'btn ghost small-btn')));
    container.append(wfBox);
  }
}
let _fsrsPreviews=null;if(item?.kind==='word'&&item?.target){try{const _tk=String(item.target).toLowerCase().trim();const _card=data.fsrsState?.[_tk]||null;const _ribbon=computeStabilityRibbonToken(_card);if(container?.classList){container.classList.add('has-fsrs-stability-ribbon');container.dataset.stabilityTier=_ribbon.tier;container.style?.setProperty('--fsrs-ribbon-color',_ribbon.color);container.style?.setProperty('--fsrs-ribbon-pct',`${_ribbon.pct}%`);}_fsrsPreviews=previewKvnFsrsIntervals(_card,{...FSRS_SKILL_PRESETS.vocab,desiredRetention:data.settings?.desiredRetention??FSRS_SKILL_PRESETS.vocab.desiredRetention,nowMs:Date.now(),cardKey:_tk});}catch{}}const choices=div('actions');for(const [rating,label,cls] of [['K',"Know",'k'],['V',"Vague",'v'],['N',"Not yet",'n']]){const b=el('button','','self-btn '+cls);b.append(h('strong',rating),el('small',label));if(_fsrsPreviews?.[rating]?.label){b.append(el('span',_fsrsPreviews[rating].label,'fsrs-interval-sub'));}b.disabled=(retryNeeded(s))||(rating==='K'&&(!s.draft.trim()||['incorrect','minor_spelling'].includes(s.answerCheck?.status)||Boolean(s.retryCompleted)));b.addEventListener('click',()=>grade(item,rating));choices.append(b);}container.append(choices);}
function grade(item,status){const s=data.activeSession;if(!s||s.step!=='revealed')return;if(retryNeeded(s)){notify("Complete the error retry first, or disable 'Immediate retry after miss' in Settings.");return;}const date=new Date().toISOString();const definition=item.kind==='word'?englishDefinitionFor(item,data.dailyPack?.packId):'';const promptMeta=item.kind==='word'?wordPrompt(item,{definitionEn:definition}):null;const reference=s.referenceAnswer||(item.kind==='word'?item.target:item.text);const initialCheck=s.answerCheck||(item.kind==='word'?compareWordAnswer(s.draft,item,{definitionEn:definition,confidence:promptMeta?.answerConfidence}):compareAnswer(s.draft,reference,{accepted:item.acceptedAnswers||[]}));if(status==='K'&&(s.skipped||['incorrect','minor_spelling'].includes(initialCheck?.status))){status='N';}const stageBefore=item.learningStage||'review';const schedule=scheduleReview(status,item,new Date(date));const eligibleCorrection=Boolean(s.journeyStage&&['words','sentences','listening'].includes(s.journeyStage)&&!s.correctionOf?.[item.id]&&!s.promptUsed&&!s.viewedAnswer&&!s.skipped&&['incorrect','minor_spelling'].includes(initialCheck.status));const promptType=item.kind==='word'?'cloze':(s.sentenceStyle==='cloze'?'missing_words':(s.sentenceStyle==='chunks'?'chunk_assembly':(s.sentenceStyle==='listening'?'listening':'recall')));const recordingIds=[...(s.recordingIds||[]),...(s.retryRecordingIds||[])].filter((id,index,array)=>array.indexOf(id)===index);const row={id:`a-${Date.now()}-${Math.random().toString(36).slice(2,5)}`,sessionId:s.id,itemId:item.id,kind:item.kind,status,answer:s.draft,correction_attempt:Boolean(s.correctionOf?.[item.id]),correction_of:s.correctionOf?.[item.id]||null,skipped:Boolean(s.skipped),promptType,referenceAnswer:reference,initial_check:initialCheck,answer_confidence:promptMeta?.answerConfidence||null,clue_source:promptMeta?.clueSource||null,retry_answer:s.retryDraft||'',retry_check:s.retryCheck||null,retried_after_error:Boolean(s.retryCompleted),recording_ids:recordingIds,recording_status:recordingIds.length?'saved_locally':'not_recorded',replay_count:Number(s.replayCount||0),prompt_used:Boolean(s.promptUsed),prompt_events:s.promptEvents||[],viewed_chinese:Boolean(s.viewedChinese),viewed_answer:Boolean(s.viewedAnswer),reference_viewed:Boolean(s.viewedAnswer),evidence_type:s.viewedAnswer?'viewed_answer':s.promptUsed?'prompted':'independent_retrieval',learning_stage_before:stageBefore,at:date};if(status!=='K'){try{row.error_cause=classifyErrorCause({expected:reference,actual:s.draft,explicitCause:s.skipped?'skipped':''});}catch{}}try{row.question_version=snapshotQuestionVersion({packId:s.packId||data.dailyPack?.packId||'',question:item});}catch{}try{const _v19=getV19State();_v19.confidenceLogs=Array.isArray(_v19.confidenceLogs)?_v19.confidenceLogs:[];_v19.confidenceLogs.push(recordConfidenceTag({attemptId:row.id,itemId:item.id,confidence:status==='K'?'high':status==='V'?'medium':'low',correct:status==='K'}));if(_v19.confidenceLogs.length>300)_v19.confidenceLogs=_v19.confidenceLogs.slice(-300);}catch{}if(item.kind==='sentence'&&reference&&typeof checkOneTargetSentence==='function'){try{const _known=[...new Set([...(Array.isArray(data.masteredVocabWords)?data.masteredVocabWords:Object.keys(data.masteredVocabWords||{})),...(data.items||[]).filter(x=>x.kind==='word'&&x.status==='K').map(x=>x.target)])];row.one_target_check=checkOneTargetSentence(reference,_known);}catch{}}data.attempts.push(row);if(eligibleCorrection){const max=Math.min(5,Math.max(1,Math.floor((s.baseQueueLength||s.queue.length)*.25)));if((s.correctionIds||[]).length<max){s.correctionIds=[...(s.correctionIds||[]),item.id];s.correctionOf={...(s.correctionOf||{}),[item.id]:row.id};s.queue.push(item.id);}}item.lastAt=date;if(!row.correction_attempt){item.attempts=(item.attempts||0)+1;if(s.promptUsed)item.promptCount=(item.promptCount||0)+1;if(s.viewedAnswer)item.viewedAnswerCount=(item.viewedAnswerCount||0)+1;item.status=status;item.dueAt=schedule.dueAt;item.intervalDays=schedule.intervalDays;item.successStreak=status==='K'?(item.successStreak||0)+1:0;item.errorCount=status==='N'?(item.errorCount||0)+1:(item.errorCount||0);item.learningStage=stageBefore==='new'||stageBefore==='learning'?(item.successStreak>=2?'long_term':'learning'):(item.successStreak>=2?'long_term':'review');if(item.kind==='word'&&item.target&&!s.skipped){const _tk=String(item.target).toLowerCase().trim();const _kvnRating=status==='K'?3:status==='V'?2:1;data.fsrsState=data.fsrsState||{};const _nowMs=Date.now();const _prevCard=data.fsrsState[_tk]||null;const _cardLat=Math.max(250,Math.min(60000,_nowMs-Number(s.cardStartedAt||s.lastTick||_nowMs)));const _nextFsrs=scheduleFsrsReview(_prevCard,_kvnRating,{...FSRS_SKILL_PRESETS.vocab,desiredRetention:s.fatigueWindDown?0.85:(data.settings?.desiredRetention??FSRS_SKILL_PRESETS.vocab.desiredRetention),nowMs:_nowMs,cardKey:_tk});try{if(status==='N'&&typeof evaluateHypercorrectionTrap==='function'){const _trap=evaluateHypercorrectionTrap({latencyMs:_cardLat,priorStability:Number(_prevCard?.stability||item.intervalDays||0),priorStreak:Number(item.successStreak||0),outcome:'N'});if(_trap?.isTrap){_nextFsrs.stability=Math.min(Number(_nextFsrs.stability||_trap.dampedStability),_trap.dampedStability);row.hypercorrection_trap=_trap;s.hypercorrectionTraps=[...(s.hypercorrectionTraps||[]),{word:_tk,latencyMs:_cardLat,reason:_trap.reason}].slice(-20);}}}catch{}data.fsrsState[_tk]=_nextFsrs;}}row.learning_stage_after=item.learningStage;if(item?.id)listeningDecodeStepMap[item.id]='blind';s.completed.push(row.id);s.index++;s.step=null;s.draft='';s.chunkPickIds=[];s.chunkItemId=null;s.referenceAnswer=null;s.hint=false;s.hintLevel=0;s.skipped=false;s.retryCompleted=false;s.retryDraft='';s.answerCheck=null;s.retryCheck=null;s.recordingIds=[];s.retryRecordingIds=[];s.replayCount=0;s.promptUsed=false;s.promptEvents=[];s.viewedChinese=false;s.meaningShown=false;s.viewedAnswer=false;try{const _lat=Math.max(250,Math.min(60000,Date.now()-Number(s.cardStartedAt||s.lastTick||Date.now())));s.latenciesMs=[...(s.latenciesMs||[]),_lat].slice(-24);s.recentOutcomes=[...(s.recentOutcomes||[]),status].slice(-12);if(status==='N'&&s.lastMissedTerm&&item?.target){const _a=String(s.lastMissedTerm).toLowerCase().trim(),_b=String(item.target).toLowerCase().trim();if(_a&&_b&&_a!==_b){const _pk=_a<=_b?`${_a}||${_b}`:`${_b}||${_a}`;data.coLapsePairs=data.coLapsePairs||{};data.coLapsePairs[_pk]=(data.coLapsePairs[_pk]||0)+1;}}if(status==='N'&&item?.target)s.lastMissedTerm=item.target;const _fm=evaluateSessionFatigue({latenciesMs:s.latenciesMs,outcomes:s.recentOutcomes,remainingCount:Math.max(0,(s.queue||[]).length-s.index)});if(_fm.isFatigued&&!s.fatigueMeta?.isFatigued)s.fatigueTriggers=(s.fatigueTriggers||0)+1;s.fatigueMeta=_fm;try{const _srKey=String(item?.target||item?.id||'').toLowerCase().trim();const _srRes=recordSrTrialOutcome(data.srCalibrationState||null,{itemKey:_srKey,status,latencyMs:_lat,skipped:Boolean(s.skipped),isRequeue:Boolean(row.correction_attempt||s.srRequeueCounts?.[item.id]>0),nowMs:Date.now()});data.srCalibrationState=_srRes.state;row.sr_implicit_confidence=_srRes.cHat;row.sr_context_tier=_srRes.itemRecord?_srRes.itemRecord.ct:0;if(!eligibleCorrection&&s.journeyStage&&['words','sentences'].includes(s.journeyStage)&&(status==='V'||status==='N')&&!s.skipped){const _rq=planIntraSessionRequeue({queue:s.queue,currentIndex:s.index,itemId:item.id,status,requeueCounts:s.srRequeueCounts||{}});if(_rq.inserted){s.queue=_rq.queue;s.srRequeueCounts=_rq.requeueCounts;}}}catch{}s.cardStartedAt=Date.now();}catch{}s.lastTick=Date.now();s.updatedAt=date;if(!save())return;render();if(s.index>=s.queue.length)notify("Card completed. Finish the session to save your Battle Report.");}
function finishSession(next=null){accrue();stopSpeech();const s=data.activeSession;if(!s)return;const endedAt=new Date().toISOString();const attempts=data.attempts.filter(x=>x.sessionId===s.id);const sessionRecord={id:s.id,startedAt:s.startedAt,endedAt,activeMs:Math.round(s.activeMs),activeByDay:s.activeByDay||{},mode:s.mode,scope:s.scope||'all',packId:s.packId||null,count:attempts.length,words:attempts.filter(x=>x.kind==='word').length,sentences:attempts.filter(x=>x.kind==='sentence').length,K:attempts.filter(x=>x.status==='K').length,V:attempts.filter(x=>x.status==='V').length,N:attempts.filter(x=>x.status==='N').length};const _spId=s.packId||data.dailyPack?.packId||null;const report=buildBattleReport({session:sessionRecord,attempts,items:data.items,listeningDiagnostics:(data.listeningDiagnosticAttempts||[]).filter(d=>!_spId||!d.packId||d.packId===_spId),weaknesses:inferredWeaknesses(),streamAQueue:getStreamAQueue(data),fsrsState:data.fsrsState||{},mutedWordsUntil:data.mutedWordsUntil||{},radioLog:radioSessionLog,adaptivePacingEvents:{interleaveSwaps:s.interleaveMeta?.interleaveSwaps||0,separatedPairs:s.interleaveMeta?.separatedPairs||[],fatigueTriggers:s.fatigueTriggers||0,windDownActivated:Boolean(s.fatigueWindDown),windDownDeferred:s.windDownDeferred||0,hypercorrectionTraps:s.hypercorrectionTraps||[],rescuePairsShown:s.rescuePairsShown||0},timezone:'Asia/Shanghai',appVersion:APP_VERSION});if(s.journeyStage)report.journey_stage=s.journeyStage;data.sessions.push(sessionRecord);if(!s.journeyStage){data.reports=(data.reports||[]).filter(x=>x.report_id!==report.report_id);data.reports.push(report);}data.activeSession=null;
const j=data.dailyJourney;
if(s.journeyStage&&j&&!j.finishedAt&&j.id===s.journeyId&&j.steps[j.index]===s.journeyStage){
  j.sessionIds.push(s.id);
  j.completed.push({stage:s.journeyStage,status:s.index>=s.queue.length?'completed':'partial',count:attempts.length,planned:s.queue.length});
  j.index++;
  if(!save())return;
  beginJourneyStage();return;
}
if(!save())return;lastSessionSummary=report;if(next){startSession(next.mode,next.options);return;}setPage('summary');}
function reportFor(report){return report||lastSessionSummary||data.reports?.at(-1)||null;}
function reportJSON(report){return JSON.stringify(reportFor(report),null,2);}
function exportReportJSON(report){const x=reportFor(report);if(!x)return notify("Complete a session first before exporting a Battle Report.");download(`english-cultivation-report-${x.session_id}.json`,reportJSON(x),'application/json');markReportExported(x);}
function exportReportMarkdown(report){const x=reportFor(report);if(!x)return notify("Complete a session first before exporting a Battle Report.");download(`english-cultivation-report-${x.session_id}.md`,appendStreamAToBattleReport(battleReportMarkdown(x),data),'text/markdown;charset=utf-8');markReportExported(x);}
function markReportExported(report){const x=data.reports?.find(r=>r.report_id===report.report_id);if(x&&x.sync_status==='NOT_SUBMITTED'){x.sync_status='EXPORTED';save();}}
async function copyReport(report){const x=reportFor(report);if(!x)return notify("Complete a session first before copying a Battle Report.");const text=appendStreamAToBattleReport(battleReportMarkdown(x),data);try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unsupported');await navigator.clipboard.writeText(text);markReportExported(x);notify("Battle Report copied—ready to paste into your assistant.");}catch{let ok=false;try{const area=textarea(text,'');area.style.position='fixed';area.style.left='-9999px';document.body.append(area);area.select();ok=Boolean(document.execCommand('copy'));area.remove();}catch{ok=false;}if(ok){markReportExported(x);notify("Battle Report copied.");}else{markReportExported(x);showHandoffCopyFallback(text);}}}
async function shareReport(report){const x=reportFor(report);if(!x)return notify("Complete a session first before sharing a Battle Report.");const text=appendStreamAToBattleReport(battleReportMarkdown(x),data);if(!navigator.share){notify("System share unavailable; use Copy Report or Download Markdown.");return;}try{await navigator.share({title:'English Cultivation Battle Report',text});markReportExported(x);notify("Share sheet opened.");}catch(err){if(err?.name!=='AbortError')notify("Could not open share sheet; use Copy Report instead.");}}
function gatherStageAnchors(completedStage) {
  const j = data?.dailyJourney;
  const out = [];
  if (completedStage === 'sentences' || completedStage === 'listening') {
    const sessIds = new Set(j?.sessionIds || []);
    const atts = (data.attempts || []).filter(a => {
      if (!sessIds.has(a.sessionId)) return false;
      const it = (data.items || []).find(x => x.id === a.itemId);
      const isListen = a.promptType === 'listening' || it?.module === 'listening';
      return completedStage === 'listening' ? isListen : (!isListen && a.kind === 'sentence');
    });
    for (const a of atts.slice(-3)) {
      const it = (data.items || []).find(x => x.id === a.itemId);
      if (it) out.push({ title: it.target || it.text, note: it.meaningZh || it.englishMeaning || "Keep natural sentence rhythm and stressed collocations" });
    }
  } else if (completedStage === 'speech') {
    for (const sp of (j?.speechAttempts || []).slice(-2)) {
      out.push({ title: sp.title || "Speech Excerpt", note: "Focus on those 2–3 high-impact connectors and spoken pauses" });
    }
  } else if (completedStage === 'complexLab') {
    for (const ent of (data.complexLabProgress?.entries || []).slice(-3)) {
      out.push({ title: ent.frame || "Complex Sentence Frame", note: ent.sentence || "Plug your own vocabulary into this clause frame" });
    }
  }
  return out;
}
function dismissStageGateAndContinue() {
  const j = data?.dailyJourney;
  if (j && pendingStageGate) {
    j.dismissedStageGates = [...new Set([...(j.dismissedStageGates || []), `${j.id}:${pendingStageGate.completedStage}->${pendingStageGate.nextStage}`])];
  }
  if (stageGateRestTimer) { clearInterval(stageGateRestTimer); stageGateRestTimer = null; }
  pendingStageGate = null;
  stageGateRevealed = false;
  stageGateRestSec = 0;
  if (save()) beginJourneyStage();
}
function renderStageSummary() {
  const j = data?.dailyJourney;
  if (!j || !pendingStageGate) { setPage('home'); return; }
  const { completedStage, nextStage } = pendingStageGate;
  const doneLabel = JOURNEY_LABELS[completedStage] || completedStage;
  const nextLabel = JOURNEY_LABELS[nextStage] || nextStage;
  const prompts = {
    sentences: "Look away and recall 2 core collocations or frames from this stage, then make one spoken IELTS example.",
    listening: "Close your eyes and whisper 1–2 linked or reduced chunks you almost missed in dictation.",
    speech: "Without looking, summarize the excerpt's main point in 15 seconds using 2 strong connectors.",
    complexLab: "Without cues, speak one fresh sentence using a clause frame you just practiced (concession/conditional/relative).",
  };
  const anchors = gatherStageAnchors(completedStage);
  const card = section('stage-consolidation-card');
  card.append(
    renderJourneyFlowRibbon(completedStage),
    el('div', `Stage Consolidation · ${doneLabel} → ${nextLabel}`, 'eyebrow'),
    h('h1', `'${doneLabel}' Complete · 30–60s Consolidation Buffer`),
    p(prompts[completedStage] || "Take 30 seconds to actively recall your main takeaways before moving on.", 'lead')
  );
  const acts = lines(
    btn(stageGateRevealed ? "🙈 Hide Practiced Anchors" : "👁️ Review Practiced Anchors", () => {
      stageGateRevealed = !stageGateRevealed;
      render();
    }, 'btn secondary'),
    btn(stageGateRestSec > 0 ? `🌿 Quiet Consolidation (${stageGateRestSec}s)` : "🌿 Start 15s Eyes-Closed Consolidation", () => {
      if (stageGateRestTimer) return;
      stageGateRestSec = 15;
      stageGateRestTimer = setInterval(() => {
        if (page !== 'stageSummary') { clearInterval(stageGateRestTimer); stageGateRestTimer = null; stageGateRestSec = 0; return; }
        stageGateRestSec = Math.max(0, stageGateRestSec - 1);
        if (stageGateRestSec === 0) {
          clearInterval(stageGateRestTimer);
          stageGateRestTimer = null;
          notify("✨ 15s consolidation complete—mind cleared, ready for the next stage!");
        }
        if (page === 'stageSummary') render();
      }, 1000);
      render();
    }, 'btn ghost'),
    btn(`📤 Export '${doneLabel}' Report`, () => exportStageCheckpointHandover(completedStage), 'btn secondary'),
    btn(`▶ Next Stage (${nextLabel})`, dismissStageGateAndContinue, 'btn primary')
  );
  card.append(acts);
  if (stageGateRevealed) {
    const revBox = section('panel soft');
    revBox.append(el('div', "Practiced Anchors from This Stage", 'eyebrow'));
    if (anchors.length) {
      anchors.forEach(a => revBox.append(p(`• **${a.title}**: ${a.note}`, 'tiny')));
    } else {
      revBox.append(p("• Stage complete! Close your eyes and recall 2 standout expressions before moving on.", 'tiny'));
    }
    card.append(revBox);
  }
  app.append(card);
}
function renderSummary(){const x=reportFor();if(!x){setPage('home');return;}app.append(el('div',"BATTLE REPORT",'eyebrow'),h('h1','Session Complete'),renderGritQuoteBanner('complete',(data.reports?.length||0)),p("Generated from verified local session records.",'lead'));
const cue=buildEndOfDayContinuationCue(data);
const cueCard=div('continuation-cue-card');
cueCard.append(el('span',`🌱 Pick up tomorrow: ${cue.headline}`,'tiny'),btn(`▶ ${cue.actionLabel}`,()=>{if(cue.actionType==='radio_mark'&&cue.payload){radioOpen=true;if(cue.payload.channel)radioChannel=cue.payload.channel;refreshRadioTracks();const idx=Math.max(0,radioEpisodes.findIndex(e=>e.id===cue.payload.episodeId));playRadioPodcastAt(idx,{startAtSec:cue.payload.resumeAtSec});}else if(cue.actionType==='radio_moment'&&cue.payload){radioOpen=true;if(cue.payload.channel)radioChannel=cue.payload.channel;refreshRadioTracks();const idx=Math.max(0,radioEpisodes.findIndex(e=>e.id===cue.payload.episodeId));playRadioPodcastAt(idx,{startAtSec:cue.payload.resumeAtSec});}else{setPage('home');}},'btn primary small-btn'));
try{const _hl=createSessionHighlightStrip(x,getStreamAQueue(data).length);if(_hl)app.append(_hl);}catch{}
app.append(cueCard);const exitTicketCard=renderClosingExitTicketCard();if(exitTicketCard)app.append(exitTicketCard);
const weekPairs=buildWeeklyThreePairHighlights(data);
if(weekPairs.length){const wpBox=section('panel soft');wpBox.append(el('div',"WEEKLY EVIDENCE PAIRS",'eyebrow'));weekPairs.forEach(pair=>wpBox.append(p(`• ${pair.label}：${pair.detail}`,'tiny')));app.append(wpBox);}const row=div('grid-3 report-summary');const vocabDone=x.vocabulary_practice_evidence?.summary?.answered||0;row.append(statistic("Active Practice",fmtTime(x.active_seconds*1000)),statistic(vocabDone?"Tap Vocab Recall":"Words Done",vocabDone||(x.mode_breakdown?.words||0)),statistic("Listening & Output Words",x.discourse_summary?.totalOutputWords?`${x.discourse_summary.totalOutputWords} words`:((x.mode_breakdown?.sentences||0)+(x.mode_breakdown?.listening||0))));app.append(row);
if(x.module_coverage){const overview=section('daily-journey-card');overview.append(h('h2',"Today's Full-Flow Completion"),p(`Active ${fmtTime(x.active_seconds*1000)} · Target ${x.target_minutes||"Not set"} min · Reading ${Math.round((x.reading_seconds||0)/60)} min`,'subtle'));for(const m of x.module_coverage)overview.append(p(`${m.status==='completed'?'✓':'◐'} ${m.label||m.stage}：${m.status==='completed'?"Completed":m.status==='partial'?"Partial":"Incomplete"}${m.count!==undefined?` · ${m.count} items`:''}`,'tiny'));app.append(overview);}
const box=section();box.append(h('h2','K / V / N Self-Rating'));const r=div('grid-3');r.append(statistic("K · Know",x.ratings_summary?.K||0),statistic("V · Vague",x.ratings_summary?.V||0),statistic("N · Not yet",x.ratings_summary?.N||0));box.append(r,p(`Rated: ${x.total_rated_attempts||0} · Unrated: ${x.unrated_attempts||0} · Words: ${x.mode_breakdown?.words||0} · Sentences: ${x.mode_breakdown?.sentences||0} · Listening: ${x.mode_breakdown?.listening||0}`,'tiny'),p(`New: ${x.learning_breakdown?.new_items||0} · Learning: ${x.learning_breakdown?.learning_stage_items||0} · Review: ${x.learning_breakdown?.review_items||0}`,'tiny'),p(`1st-try independent: ${x.prompt_stats?.first_attempt_independent||0} · Hinted: ${x.prompt_stats?.prompted||0} · Meaning viewed: ${x.prompt_stats?.viewed_chinese||0} · Answer viewed: ${x.prompt_stats?.viewed_answer||0} · Retried: ${x.prompt_stats?.retried_after_error||0}`,'tiny'),p(`Export status: ${x.sync_status==='NOT_SUBMITTED'?"Saved locally":"Exported"} (not auto-synced to external services)`,'tiny'));
if(Array.isArray(x.attempts)){const details=document.createElement('details');details.className='report-details';details.append(el('summary',"Expand Item-by-Item Log"));const list=el('ul','','list');x.attempts.forEach(a=>{const li=el('li');li.append(el('div',`${a.target||a.item_id} · ${a.module||a.content_type} · ${a.rating||"Unrated"}`,'item-title'),el('div',`Your answer: ${a.user_answer||"(empty)"} · Ref: ${a.reference_answer||'—'}${a.prompt_used?" · Hinted":''}${a.retried_after_error?" · Retried":''}`,'item-sub'));list.append(li);});details.append(list);box.append(details);}
if(x.vocabulary_practice_evidence?.interferenceRadar?.pairs?.length){const radarBox=section('interference-radar-report');const radar=x.vocabulary_practice_evidence.interferenceRadar;radarBox.append(el('div',"INTERFERENCE RADAR · CONFUSABLE PAIRS",'eyebrow'),h('h3',`Detected ${radar.totalConfusedPairs} confusable pair(s) (${x.vocabulary_practice_evidence.summary?.rehearsedCorrect||0} corrected via in-round retry)`));radar.pairs.slice(0,8).forEach(pair=>{radarBox.append(p(`• ${pair.target} ↔ ${pair.distractor}｜${pair.contrastAnchor||pair.targetSense}`,'tiny'));});box.append(radarBox);}
if(x.discourse_summary?.analyzedResponses){
  const dx=x.discourse_summary;
  const dxBox=section('discourse-xray-card');
  dxBox.append(
    el('div',"EXPRESSION X-RAY SUMMARY",'eyebrow'),
    h('h3',`Analyzed ${dx.analyzedResponses} English responses · ${dx.totalOutputWords} total words · avg ${dx.avgSentenceWords} words/sent · lexical diversity ${Math.round((dx.avgLexicalDiversity||0)*100)}%`),
    p(`Target chunks hit: ${dx.targetHits?.length?dx.targetHits.join(' · '):"None yet"} | Missing: ${dx.targetMissed?.length?dx.targetMissed.join(' · '):"None"}`,'tiny'),
    p(`Pack words reused: ${dx.packWordsReused?.length?dx.packWordsReused.join(' · '):"None yet"} | Connectors: ${dx.cohesionMarkersUsed?.length?dx.cohesionMarkersUsed.join(' · '):"None yet"}`,'tiny'),
    p(dx.integrityNotice,'tiny')
  );
  box.append(dxBox);
}
if(x.fsrs_shadow){
  const fsBox=section('panel soft fsrs-shadow-panel');
  fsBox.append(
    el('div',"FSRS MEMORY HALF-LIFE · SHADOW SCHEDULER",'eyebrow'),
    p(`Qualified recalls: ${x.fsrs_shadow.qualifiedIndependentEvents||0} · Tracked: ${x.fsrs_shadow.trackedCards||0} cards · Avg stability: ${x.fsrs_shadow.avgStabilityDays||0}d · High-risk/Due: ${x.fsrs_shadow.highRiskCount||0} (excluded ${x.fsrs_shadow.excludedNonIndependentOrUnrated||0} non-independent)`,'tiny')
  );
  box.append(fsBox);
}
if(x.reading_analysis?.marks?.length){const marks=section('reading-marks-report');marks.append(h('h3','Marked Words'));x.reading_analysis.marks.forEach(mark=>marks.append(p(`${mark.wordText||mark.normalizedWord} · ${mark.savedStatus==='SAVED'?"Saved":"Not saved"} · ${mark.originalSentence||''}`,'tiny')));box.append(marks);}
const handoff=section('report-handoff');
handoff.append(h('h3',"Handoff Summary"),
  p("Download one ZIP containing your Battle Report, learning pack, structured feedback, and local recordings. Nothing is uploaded automatically.",'subtle'));
const audioRecapInfo=buildJourneyAudioRecapQueue(data);
const primary=lines(
  btn("Download Full Handoff ZIP",()=>exportCentralHandover(true),'btn primary'),
  btn('Back Home',()=>setPage('home'),'btn ghost'));
primary.classList.add('report-primary-actions');
const recapRow=lines(
  btn(`🎧 Audio Recap (${audioRecapInfo.totalCount||'Radio'})`,()=>launchJourneyAudioRecap(),'btn secondary'));
recapRow.classList.add('report-recap-actions');
const p0Checklist=createHandoverChecklistPanel({report:x,data,expectedRecordingIds:reportRecordingIds(x),listRecordingsFn:()=>listRecordings()});
if(p0Checklist)handoff.append(p0Checklist);
try{const _hoPrev=createHandoverContentsPreview({report:x,streamACount:getStreamAQueue(data).length,recordingCount:reportRecordingIds(x).length,hasPack:Boolean(data.dailyPack)});if(_hoPrev)handoff.append(_hoPrev);}catch{}
handoff.append(primary,recapRow);
try{const _srSum=x.sr_calibration_evidence||summarizeSrCalibration(data.srCalibrationState||null);if(_srSum&&(_srSum.samples>0||_srSum.trackedItems>0)){const _srPill=div('yd-sr-cal-pill tiny subtle');_srPill.dataset.calState=_srSum.calState;_srPill.setAttribute('role','status');_srPill.textContent=`${formatSrCalibrationLabel(_srSum)} · Stabilizing ${_srSum.stabilizing} · Transfer-ready ${_srSum.transferReady}`;handoff.append(_srPill);}}catch{}
try{const _uncSum=x.uncapped_debt_evidence||summarizeUncappedDebtEvidence(data.uncappedDebtState||null);if(_uncSum&&(_uncSum.graded_count>0||_uncSum.total_items>0)){const _uncPill=div('yd-uncapped-pill tiny subtle');_uncPill.setAttribute('role','status');_uncPill.textContent=formatUncappedDebtLabel(_uncSum);handoff.append(_uncPill);}}catch{}
if(lastHandoverExportStatus&&(!lastHandoverExportStatus.reportId||lastHandoverExportStatus.reportId===x.report_id)){
  handoff.append(p(`Last export (${lastHandoverExportStatus.fileCount} files): ${lastHandoverExportStatus.summaryText}${lastHandoverExportStatus.complete?'':" · Materials saved"}`,lastHandoverExportStatus.complete?'success tiny':'error tiny'));
}
const more=document.createElement('details');
more.className='report-details report-export-options';
more.append(el('summary',"Other Export Options (Fallback)"),
  lines(
    btn("Handoff ZIP (No Audio)",()=>exportCentralHandover(false),'btn secondary'),
    btn("Copy Text Report",()=>copyReport(x),'btn ghost'),
    btn("Next-Session Feedback JSON",copyCentralFeedback,'btn ghost'),
    btn('Export JSON',exportCentralFeedback,'btn ghost'),
    btn("Share Text Report",()=>shareReport(x),'btn ghost'),
    btn('Download Markdown',()=>exportReportMarkdown(x),'btn ghost'),
    btn("Download JSON",()=>exportReportJSON(x),'btn ghost')));
handoff.append(more);
box.append(handoff);
app.append(box);app.append(renderV19WeeklyEvidenceCard());
}
let reportsModeFilter='all',reportsVisibleLimit=20;
function renderReports(){app.append(el('div',"BATTLE REPORT · ARCHIVE",'eyebrow'),h('h1','Study Reports'),p("Local Battle Report archive.",'lead'));try{const _rm=createReportsMilestoneStrip(data.reports||[]);if(_rm)app.append(_rm);}catch{}if(!data.reports?.length){const box=section();box.append(h('h2','No Reports Yet'),p("Complete a session to generate a structured Battle Report here.",'subtle'));app.append(box);return;}const _latestRep=data.reports.at(-1);const _latestDay=_latestRep?.created_at?new Date(_latestRep.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}):'';app.append(p(`${data.reports.length} archived report${data.reports.length===1?'':'s'}${_latestDay?` · Latest: ${_latestDay} (${modeLabel(_latestRep.mode)})`:""}`,'tiny subtle yd-reports-summary'));const filterRow=div('yd-reports-filter-row');const modeOpts=[['all','All'],['daily_journey','Daily Journey'],['words','Words'],['sentences','Sentences'],['flexible','Flexible']];const listWrap=div();const paintReports=()=>{listWrap.replaceChildren();const allRev=data.reports.slice().reverse();const filtered=reportsModeFilter==='all'?allRev:allRev.filter(r=>String(r?.mode||'')===reportsModeFilter);const list=el('ul','','list');if(!filtered.length){list.append(el('li',"No reports match this mode filter.",'item-sub'));}else{filtered.slice(0,reportsVisibleLimit).forEach(report=>{const li=el('li');const info=div();info.append(el('div',new Date(report.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}),'item-title'),el('div',`${modeLabel(report.mode)} · ${report.total_rated_attempts||0} rated · ${report.unrated_attempts||0} unrated · ${report.sync_status==='NOT_SUBMITTED'?"Saved locally":"Exported"}`,'item-sub'));const side=div('head-actions');side.append(btn("Open",()=>{lastSessionSummary=report;setPage('summary');},'btn ghost'),btn('JSON',()=>exportReportJSON(report),'btn ghost'));li.append(info,side);list.append(li);});}listWrap.append(list);if(filtered.length>reportsVisibleLimit){const rem=filtered.length-reportsVisibleLimit;const step=Math.min(20,rem);const pager=div('yd-lib-pager');pager.append(p(`Showing ${Math.min(reportsVisibleLimit,filtered.length)} of ${filtered.length} reports.`,'tiny'),btn(`Show ${step} More (${rem} left)`,()=>{reportsVisibleLimit+=20;paintReports();},'btn secondary yd-lib-load-more'));listWrap.append(pager);}};modeOpts.forEach(([val,lbl])=>{const b=btn(lbl,()=>{reportsModeFilter=val;reportsVisibleLimit=20;filterRow.querySelectorAll('button').forEach(x=>{const isAct=x.dataset.mode===val;x.classList.toggle('is-active',isAct);x.setAttribute('aria-pressed',isAct?'true':'false');});paintReports();},`chip yd-report-filter-chip${reportsModeFilter===val?' is-active':''}`);b.dataset.mode=val;b.setAttribute('aria-pressed',reportsModeFilter===val?'true':'false');filterRow.append(b);});paintReports();const box=section();box.append(filterRow,listWrap,lines(btn("Export Latest Markdown",()=>exportReportMarkdown(data.reports.at(-1)),'btn primary'),btn("Export Latest JSON",()=>exportReportJSON(data.reports.at(-1)),'btn'),btn("Export Full Handoff ZIP",()=>exportCentralHandover(false),'btn secondary'),btn("Handoff ZIP (With Audio)",()=>exportCentralHandover(true),'btn ghost'),btn("Next-Session Feedback JSON",copyCentralFeedback,'btn secondary'),btn('Export JSON',exportCentralFeedback,'btn ghost')));if(data.dailyJourney?.finishedAt)box.append(btn("Re-export Repaired Battle Report (Keeps Original)",rebuildJourneyReport,'btn secondary'));app.append(box);}
let importRaw='',importFilename='';
function preserveSourcePack(raw,parsed,filename){
  if(!isSupportedSourcePackSchema(parsed?.schema_version)||!String(parsed?.pack_id||'').trim())return {unavailableReason:"Raw JSON is not a schema_version 2.0 learning pack with pack_id."};
  const bytes=new TextEncoder().encode(raw);
  if(bytes.length>5_000_000)return {unavailableReason:"Raw learning pack exceeds 5 MB; omitted from local journey state to save storage."};
  return {raw,packId:String(parsed.pack_id).trim(),schemaVersion:String(parsed.schema_version||'2.0'),provenance:{type:'imported_daily_pack',fileName:filename||'learning-pack.json',importedAt:new Date().toISOString()}};
}
function inputStudyZip(){const x=el('input','','input');x.type='file';x.accept='.zip,application/zip';x.addEventListener('change',async()=>{const file=x.files?.[0];if(!file)return;if(file.size>100*1024*1024){notify("Audio learning pack is too large. Keep it under 100 MB.");x.value='';return;}try{const files=await unpackSpeechZip(file),packFile=files.find(item=>item.name==='learning-pack.json')||files.find(item=>/\.json$/i.test(item.name)&&!/^speech-manifest|^manifest|^package-info$/i.test(item.name.replace(/\.json$/i,'')));if(!packFile){const audioOnlyManifest=files.find(item=>item.name==='speech-manifest.json'||item.name==='manifest.json');if(audioOnlyManifest){await importOfflineRadioZipFile(file);return;}throw Error("No learning pack JSON found in ZIP.");}const packRaw=await packFile.text();let pack;try{pack=JSON.parse(packRaw);}catch{throw Error("Could not parse learning pack JSON.");}const infoFile=files.find(item=>item.name==='package-info.json');const manifestFile=files.find(item=>item.name==='speech-manifest.json'||item.name==='manifest.json');if(infoFile){const info=JSON.parse(await infoFile.text());if(info.schema_version&&!isSupportedSourcePackSchema(info.schema_version))throw Error("Unsupported ZIP learning pack schema_version.");if(info.pack_id&&String(info.pack_id)!==String(pack.pack_id||''))throw Error("ZIP package-info pack_id does not match the learning pack.");if(info.manifest_sha256&&manifestFile){const manifestHash=await sha256Hex(new Uint8Array(await manifestFile.arrayBuffer()));if(manifestHash!==info.manifest_sha256)throw Error("ZIP speech-manifest SHA-256 verification failed.");}}let audioSummary=null;const hasManifest=Boolean(manifestFile);if(hasManifest)audioSummary=await importSpeechClips(files);if(Array.isArray(pack.comic_theater||pack.comicTheater)&&(pack.comic_theater||pack.comicTheater).length&&typeof importPackImages==='function'){try{await importPackImages(files,pack.pack_id||'',pack.comic_theater||pack.comicTheater);}catch{}}await chooseImport(packRaw,packFile.name);if(draft&&draft.pack&&!draft.error){const confirmBtn=document.querySelector('#import-preview button.btn.primary');if(confirmBtn)confirmBtn.click();}if(audioSummary){notify(`ZIP pack imported and Today's Plan started; ${(audioSummary.imported||0)+(audioSummary.skipped||0)}/${audioSummary.total} natural voice clips ready${audioSummary.skipped?` (${audioSummary.skipped} cached)`:''}${audioSummary.missing?`, ${audioSummary.missing} missing`:''}.`);}else notify("ZIP learning pack imported and Today's Plan started; no natural voice manifest included, using device TTS.");}catch(error){notify(`Failed to read ZIP pack: ${error.message}`);}finally{x.value='';}});return x;}
function inputFile(accept,fn){const x=el('input','','input');x.type='file';x.accept=accept;x.addEventListener('change',async()=>{const file=x.files?.[0];if(!file)return;if(file.size>3_000_000){notify("File is too large. Choose a file under 3 MB.");x.value='';return;}try{await fn(await file.text(),file.name);}catch(e){notify(`Failed to read file: ${e.message}`);}finally{x.value='';}});return x;}
function bindModalDismiss(backdrop){const prevFocus=document.activeElement;backdrop.setAttribute('role','dialog');backdrop.setAttribute('aria-modal','true');const close=()=>{document.removeEventListener('keydown',onEsc);backdrop.remove();try{prevFocus?.focus?.();}catch{}};const onEsc=e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}};backdrop.addEventListener('click',e=>{if(e.target===backdrop)close();});document.addEventListener('keydown',onEsc);queueMicrotask(()=>{const first=backdrop.querySelector('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])');if(first&&document.contains(first))try{first.focus({preventScroll:true});}catch{}});return close;}
function showCardDialog(item){document.getElementById('card-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='card-dialog';const closeModal=bindModalDismiss(backdrop);const card=section('switch-dialog card-dialog');const history=data.attempts.filter(attempt=>attempt.itemId===item.id).slice(-8).reverse();card.append(el('div',"CARD DETAIL",'eyebrow'),h('h2',item.kind==='word'?item.target:item.text),p(`${item.status==='UNTESTED'?"Untested":item.status} · ${item.paused?"Review paused":"Active review"} · ${item.attempts||0} attempts`,'subtle'));if(item.example)card.append(p(item.example,'small-block'));if(item.context)card.append(p(`Source context: ${item.context}`,'hint'));if(item.meaningZh)card.append(p(`Meaning: ${item.meaningZh}`,'hint'));const list=el('ul','','list');if(history.length)history.forEach(row=>{const li=el('li');li.append(el('span',`${row.status||'?'} · ${row.answer||"Skipped"} · ${row.initial_check?.status||"Unchecked"}`,'item-sub'),el('span',new Date(row.at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}),'chip'));list.append(li);});else list.append(el('li',"No practice records yet.",'item-sub'));card.append(h('h3','Recent Practice'),list,lines(btn("Edit Card",()=>{closeModal();showEditDialog(item);},'btn primary'),btn('Close',closeModal,'btn ghost')));backdrop.append(card);document.body.append(backdrop);}
function showEditDialog(item){document.getElementById('edit-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='edit-dialog';const closeModal=bindModalDismiss(backdrop);const card=section('switch-dialog card-dialog');const target=textInput(item.kind==='word'?item.target:item.text,"Target English expression");const example=textarea(item.kind==='word'?item.example:item.context||item.text,'English example or original sentence');const meaning=textInput(item.meaningZh||'',"Optional meaning note");const tags=textInput((item.tags||[]).join(', '),"Tags, comma-separated");card.append(el('div',"Edit Study Card",'eyebrow'),p("Editing card text preserves your K/V/N history, attempts, and review schedule.",'subtle'),field(item.kind==='word'?"Target Word or Chunk":"Original Sentence",target),field("English Example or Context",example),field("Meaning Note (Optional)",meaning),field("Tags (Optional)",tags),lines(btn("Save Changes",()=>{const nextTarget=target.value.trim(),nextExample=example.value.trim();if(!nextTarget||!nextExample){notify("Target English and example cannot be empty.");return;}if(item.kind==='word'){item.target=nextTarget;item.example=nextExample;}else{item.text=nextTarget;item.context=nextExample;}item.meaningZh=meaning.value.trim();item.tags=tags.value.split(/[、,;|]/).map(x=>x.trim()).filter(Boolean);if(!save())return;closeModal();notify("Card updated; history preserved.");render();},'btn primary'),btn('Cancel',closeModal,'btn ghost')));backdrop.append(card);document.body.append(backdrop);}
function chooseImport(raw,filename){importRaw=raw;importFilename=filename;draft=null;try{if(filename.toLowerCase().endsWith('.json')){const parsed=JSON.parse(raw);if(isFullBackup(parsed))throw Error("This is a full backup file. Import it via Settings → Restore JSON Backup; this entry only accepts daily learning packs.");if(parsed.schema_version==='yandao_unified_dual_channel_v1.0'&&Array.isArray(parsed.active_web_bridge_items)){const res=importDualChannelBridgePayload(data,parsed);if(save())notify(`Dual-channel bridge imported: ${res.total} total (${res.added} added / ${res.updated} updated). Paper reviews never hide web items.`);render();return;}if(!Array.isArray(parsed.items)&&Array.isArray(parsed.weaknesses)){draft={items:[],readings:[],weaknesses:parsed.weaknesses,transferTasks:Array.isArray(parsed.transfer_tasks)?parsed.transfer_tasks:[],errors:[],sourceType:'weakness'};}else{draft=recordsFromLearningPack(parsed,{source:"YanDao English Library"});draft.sourcePack=preserveSourcePack(raw,parsed,filename);if(draft.sourcePack.unavailableReason)draft.sourcePackUnavailableReason=draft.sourcePack.unavailableReason;}}else draft=filename.toLowerCase().endsWith('.csv')?recordsFromCSV(raw,{includeExamples:true,source:filename}):sentencesFromText(raw,{source:filename});if(!draft.items.length&&!(draft.readings||[]).length&&!(draft.weaknesses||[]).length&&!draft.storyPractice&&!(draft.speeches||[]).length&&!(draft.vocabularyPractice||[]).length&&!(draft.comicTheater||[]).length)throw Error("No recognizable English materials found in this pack.");if(!filename.toLowerCase().endsWith('.csv')&&!filename.toLowerCase().endsWith('.json'))draft.reading={id:`reading:${Date.now()}`,title:filename,source:filename,text:raw,createdAt:new Date().toISOString()};notify(`Preview ready: ${draft.items.length} cards${draft.storyPractice?", including paper story practice":''}${draft.weaknesses?.length?`, ${draft.weaknesses.length} weaknesses`:''}.`);}catch(e){draft={error:e.message};notify(`Import preview failed: ${e.message}`);}render();}
function renderLibrary(){app.append(el('div',"LIBRARY",'eyebrow'),h('h1','Library'),p("Import daily learning pack ZIP / JSON, CSV, and text files.",'lead'));
try{const _libCard=createLibraryPackStatusCard(data);if(_libCard)app.append(_libCard);}catch{}
const panel=section();panel.append(h('h2','Import Study Pack'),p("Importing a daily pack automatically sets up all modules.",'subtle'));
panel.append(lines(btn("Open Reading Studio",()=>setPage('reading'),'btn secondary')));panel.append(field("Import Daily Pack ZIP (JSON + speech-manifest.json + MP3)",inputStudyZip()),field("Choose File from Device",inputFile('.json,.csv,.txt,.md,application/json,text/csv,text/plain',chooseImport)));
const text=textarea('',`Paste English sentences or a short story here…`);text.rows=5;panel.append(field("Or Paste English Material",text),lines(btn("Preview Pasted Text",()=>chooseImport(text.value,'Pasted English text'),'btn secondary')));
const opt=div('setup-options');const toggle=el('input');toggle.type='checkbox';toggle.id='examples';toggle.checked=true;const lab=el('label');lab.htmlFor=toggle.id;lab.append(toggle,el('span',"Also generate sentence cards from word examples"));opt.append(lab);panel.append(opt);
toggle.addEventListener('change',()=>{if(importFilename.toLowerCase().endsWith('.csv')&&importRaw){try{draft=recordsFromCSV(importRaw,{includeExamples:toggle.checked,source:importFilename});updatePreview();}catch(e){notify(e.message);}}});
function updatePreview(){const preview=document.getElementById('import-preview');if(preview)preview.replaceChildren(createPreview());}
function createPreview(){const wrap=div();if(!draft)return wrap;if(draft.error){wrap.append(p(draft.error,'error'));return wrap;}const vocabChoiceCount=(draft.vocabularyPractice||draft.pack?.vocabularyPractice||[]).length,words=draft.items.filter(x=>x.kind==='word').length+vocabChoiceCount,sentences=draft.items.filter(x=>x.kind==='sentence'&&x.module!=='listening').length,listening=draft.items.filter(x=>x.module==='listening').length,readings=(draft.readings||[]).length,weaknesses=(draft.weaknesses||[]).length;
  wrap.append(h('h3',draft.pack?`${draft.pack.title} · Pack Preview`:weaknesses?`Weakness Preview · ${weaknesses} items`:`Import Preview · ${words} words / ${sentences} sentences`));if(draft.pack)wrap.append(p(`Detected: Words ${words} · Sentences ${sentences} · Readings ${readings} · Listening ${listening} · Transfer ${draft.pack.transferTasks?.length||0} · Speeches ${draft.pack.speechIds?.length||0} · Paper Story Sections ${draft.pack.storyPractice?.stories?.reduce((sum,story)=>sum+story.sections.length,0)||0} · Est. ${draft.pack.recommendedMinutes||data.settings.duration||40} min`,'subtle'));if(draft.pack)wrap.append(p(`Source: ${draft.pack.source} · Date: ${draft.pack.createdAt||"Not provided"} · ${draft.items.length} items total.`,'subtle'));if(weaknesses)wrap.append(p(`Weaknesses keep their source and untested status—never auto-marked N.`,'subtle'));if(draft.errors?.length)wrap.append(p(`${draft.errors.length} quality note(s): ${draft.errors.slice(0,3).join('; ')}`,'error'));
const list=el('ul','','preview-list list');(draft.readings||[]).slice(0,4).forEach(x=>{const li=el('li');li.append(el('span',x.title,'item-title'),el('span',"Reading",'chip'));list.append(li);});draft.items.slice(0,8).forEach(x=>{const li=el('li');li.append(el('span',x.kind==='word'?x.target:x.text,'item-title'),el('span',x.kind,'chip'));list.append(li);});wrap.append(list);
wrap.append(lines(btn(draft.pack?"Confirm Import & Start Today's Plan":"Confirm Import",()=>{
  const isPack=Boolean(draft.pack),packMeta=draft.pack;
  if(isPack&&data.dailyJourney&&!data.dailyJourney.finishedAt&&data.dailyJourney.packId!==packMeta.packId){
    if(!confirm("Your previous plan still has unfinished modules. Switch to this new pack? Existing answers and reports are preserved."))return;
  }
  const merged=isPack?mergeDailyPackItems(data.items,draft.items):mergeItems(data.items,draft.items);data.items=merged.items;data.weaknesses=mergeWeaknesses(data.weaknesses||[],draft.weaknesses||[]);
  const readingIds=[];
  const speechIds=[];
  data.speeches=data.speeches||[];
  for(const speech of (draft.speeches||[])){
    let found=data.speeches.find(x=>x.id===speech.id||x.scriptEn===speech.scriptEn);
    if(!found){data.speeches.push(speech);found=speech;}
    speechIds.push(found.id);
  }
  for(const article of (draft.readings||[])){
    let existing=data.readings.find(r=>r.id===article.id||r.text===article.text);
    if(!existing){data.readings.push(article);existing=article;}
    readingIds.push(existing.id);
  }
  if(draft.reading&&!data.readings.some(r=>r.text===draft.reading.text))data.readings.push(draft.reading);
  let _streamAReset={cleared:false,clearedCount:0};if(isPack){const _prevPackId=data.dailyPack?.packId||'';_streamAReset=resetStreamAQueueForNewPack(data,packMeta.packId,_prevPackId);data.dailyPack={...packMeta,itemIds:merged.itemIds,readingIds,speechIds:[...new Set(speechIds)],transferTasks:packMeta.transferTasks||[],spellingTasks:packMeta.spellingTasks||[],chunkContextTasks:packMeta.chunkContextTasks||draft.chunkContextTasks||[],vocabularyPractice:packMeta.vocabularyPractice||draft.vocabularyPractice||[],originalWordArchive:packMeta.originalWordArchive||draft.originalWordArchive||[],originalSpellingArchive:packMeta.originalSpellingArchive||draft.originalSpellingArchive||[],storyPractice:packMeta.storyPractice||null,microLessons:packMeta.microLessons||[],dialogueScenarios:packMeta.dialogueScenarios||[],listeningDiagnostics:packMeta.listeningDiagnostics||[],sourcePack:draft.sourcePack||null,sourcePackUnavailableReason:draft.sourcePackUnavailableReason||null};data.packHistory=[...(data.packHistory||[]).filter(x=>x&&x.packId!==packMeta.packId).map(slimPackHistoryEntry),slimPackHistoryEntry(data.dailyPack)].filter(Boolean).slice(-10);ensureVocabularyInActiveJourney();}
  if(!save())return;
  notify(`Imported: ${words} words, ${sentences} sentences, ${readings} readings, ${listening} listening, ${(draft.speeches||[]).length} speeches, ${weaknesses} weaknesses.${_streamAReset.clearedCount?`Auto-cleared ${_streamAReset.clearedCount} leftover Stream A item(s) from the previous pack.`:''}`);
  draft=null;importRaw='';if(isPack)startDailyJourney();else render();
},'btn primary'),btn("Cancel Preview",()=>{draft=null;importRaw='';render();},'btn')));return wrap;}
const preview=div();preview.id='import-preview';preview.append(createPreview());panel.append(preview);app.append(panel);
const my=section();const header=div('row wrap');header.append(h('h2',`My Library · ${data.items.length} cards`));const controls=div('head-actions');const search=el('input','','input');search.type='search';search.enterKeyHint='search';search.placeholder="Search library";search.value=searchTerm;search.style.maxWidth='220px';search.setAttribute('aria-label',"Search Library");search.addEventListener('input',()=>{searchTerm=search.value;libraryVisibleLimit=50;showList();});const select=el('select','','select');select.setAttribute('aria-label',"Filter study cards");select.style.width='auto';const filterOptions=[['all',"All"],['word',"Words"],['sentence',"Sentences"],['content:Stories',"Stories"],['content:Reading Materials',"Readings"],['content:IELTS','IELTS'],['content:Teaching Materials',"Lessons"],['content:Other Sources',"Other"],['due',"Due"],['untested',"Untested"],['status:K',"K · Know"],['status:V',"V · Vague"],['status:N',"N · Not yet"],['paused',"Paused"],['archived',"Archived"]];for(const [value,label] of filterOptions){const opt=el('option',label);opt.value=value;select.append(opt);}const tagSet=[...new Set(data.items.flatMap(x=>x.tags||[]))].filter(Boolean).slice(0,20);for(const tag of tagSet){const opt=el('option',`Tag: ${tag}`);opt.value=`tag:${tag}`;select.append(opt);}const sourceSet=[...new Set(data.items.map(x=>x.source).filter(Boolean))].slice(0,20);for(const source of sourceSet){const opt=el('option',`Source: ${source}`);opt.value=`source:${source}`;select.append(opt);}select.value=filter;select.addEventListener('change',()=>{filter=select.value;libraryVisibleLimit=50;showList();});const clearLibBtn=btn('Clear',()=>{searchTerm='';filter='all';libraryVisibleLimit=50;search.value='';select.value='all';showList();search.focus();},'btn ghost small-btn');controls.append(search,select,clearLibBtn);header.append(controls);my.append(header);
const listContainer=div();const showList=()=>{const _hasLibF=Boolean(String(searchTerm||'').trim()||filter!=='all');clearLibBtn.disabled=!_hasLibF;clearLibBtn.hidden=!_hasLibF;listContainer.replaceChildren();const q=normalized(searchTerm);const matches=data.items.filter(x=>(filter==='all'||x.kind===filter||(filter.startsWith('content:')&&x.contentType===filter.slice(8))||(filter.startsWith('status:')&&x.status===filter.slice(7))||(filter.startsWith('tag:')&&(x.tags||[]).includes(filter.slice(4)))||(filter.startsWith('source:')&&x.source===filter.slice(7))||(filter==='due'&&isDue(x))||(filter==='untested'&&x.status==='UNTESTED')||(filter==='paused'&&x.paused)||(filter==='archived'&&x.archived))&&(!q||normalized([x.target,x.example,x.text,x.source,x.group].join(' ')).includes(q)));const count=p(`${matches.length} matching cards`,'tiny');listContainer.append(count);if(!matches.length){listContainer.append(div('empty'));listContainer.lastChild.textContent="No matching materials.";return;}const shown=matches.slice(0,libraryVisibleLimit);const list=el('ul','','list');for(const x of shown){const li=el('li');const info=div();info.append(el('div',x.kind==='word'?x.target:x.text,'item-title'),el('div',`${x.contentType||x.group||x.kind} · ${x.source||"Unknown source"}${x.tags?.length?` · ${x.tags.join(', ')}`:''}`,'item-sub'));const side=div('head-actions');side.append(el('span',x.archived?"Archived":x.paused?"Paused":x.status==='UNTESTED'?"Untested":x.status,'chip'));side.append(btn('Details',()=>showCardDialog(x),'btn ghost'),btn("Edit",()=>showEditDialog(x),'btn ghost'),btn(x.archived?"Restore":"Archive",()=>{x.archived=!x.archived;if(save())render();},'btn ghost'),btn(x.paused?"Resume Review":"Pause Review",()=>{x.paused=!x.paused;if(save())render();},'btn ghost'),btn("Relearn",()=>{x.learningStage='new';x.status='UNTESTED';x.dueAt=null;x.successStreak=0;if(save())render();},'btn ghost'));li.append(info,side);list.append(li);}listContainer.append(list);if(matches.length>libraryVisibleLimit){const remaining=matches.length-libraryVisibleLimit;const step=Math.min(50,remaining);const pager=div('yd-lib-pager');pager.append(p(`Showing ${shown.length} of ${matches.length} items.`,'tiny'),btn(`Show ${step} More (${remaining} left)`,()=>{libraryVisibleLimit+=50;showList();},'btn secondary yd-lib-load-more'));listContainer.append(pager);}};
my.append(listContainer);showList();app.append(my);}
function download(name,text,mime='text/plain;charset=utf-8'){triggerIosSafeFileExport(name,new Blob([text],{type:mime}),mime);}
function exportBackup(){
  const time=new Date().toISOString();
  data.settings.lastBackupExportAttemptAt=time;
  if(!save())return;
  const backupIntegrity=buildBackupIntegrityEnvelope(data,time);
  const snapshot=JSON.stringify({...data,activeSession:null,version:VERSION,backupIntegrity},null,2);
  download('english-mastery-backup-'+shanghaiDateStamp()+'.json',snapshot,'application/json');
  notify("JSON backup download started (integrity verified). Confirm in Files; recordings aren't included and must be exported separately.");
}
async function exportGzipBackup(){
  const time=new Date().toISOString();
  data.settings.lastBackupExportAttemptAt=time;
  if(!save())return;
  const backupIntegrity=buildBackupIntegrityEnvelope(data,time);
  const snapshot=JSON.stringify({...data,activeSession:null,version:VERSION,backupIntegrity},null,2);
  try{
    const gz=await compressJsonToGzipBlob(snapshot);
    pwaResilienceStats.gzipExports+=1;
    const ext=gz.gzipped?'.json.gz':'.json';
    const mime=gz.gzipped?'application/gzip':'application/json';
    triggerIosSafeFileExport('english-mastery-backup-'+shanghaiDateStamp()+ext,gz.blob,mime);
    notify(gz.gzipped?`Gzip backup ready (${gz.ratioPct}% smaller · SHA-256 ${gz.sha256.slice(0,10)}…).`:`JSON backup ready (SHA-256 ${gz.sha256.slice(0,10)}…).`);
  }catch(e){
    exportBackup();
  }
}
function inputBackupFile(accept,onDecoded){
  const x=el('input','','input');x.type='file';x.accept=accept;
  x.addEventListener('change',async()=>{
    const file=x.files?.[0];if(!file)return;
    if(file.size>6_000_000){notify("File is too large. Choose a backup under 6 MB.");x.value='';return;}
    try{
      const ab=await file.arrayBuffer();
      const dec=await decodeBackupFileBytes(new Uint8Array(ab));
      if(dec.format==='gzip')pwaResilienceStats.gzipImports+=1;else pwaResilienceStats.legacyJsonImports+=1;
      await onDecoded(dec.text,file.name);
    }catch(e){notify(`Failed to read backup file: ${e.message}`);}finally{x.value='';}
  });
  return x;
}
function exportHistory(){if(!data.attempts.length){notify("No practice history to export yet.");return;}download(`english-mastery-history-${shanghaiDateStamp()}.csv`,makeCSV(data.attempts,['at','kind','itemId','status','answer','sessionId']),'text/csv;charset=utf-8');}
function importBackup(raw){let parsed,restored;try{parsed=JSON.parse(raw);const integrity=verifyBackupIntegrityEnvelope(parsed);if(!integrity.ok){notify(`Backup not imported: ${integrity.reason}`);return;}restored=migrateBackupPayload(parsed);}catch(e){notify(`Backup not imported: ${e.message}`);return;}const diffPreview=previewBackupImportDiff(data,restored);if(!confirm(`Dry-run preview (${integrity.status}): ${diffPreview.summaryText}. Merge it? Existing cards and progress are kept.`))return;try{localStorage.setItem(PRE_IMPORT_ROLLBACK_KEY,JSON.stringify({savedAt:new Date().toISOString(),appVersion:APP_VERSION,state:data}));}catch{}const merged=mergeItems(data.items,restored.items);data=mergeBackupState(data,restored);if(!save())return;notify(`Backup merged: ${merged.added} new cards added, ${merged.skipped} duplicates skipped; pre-import rollback saved.`);render();}
function readingParagraphs(text){return String(text||'').split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean);}
function selectionOffsetInParagraph(paragraph,selection){try{if(!selection?.rangeCount)return 0;const range=selection.getRangeAt(0);const clean=computeCleanOffsetInParagraph(paragraph,range.startContainer,range.startOffset);if(clean>=0)return clean;const before=range.cloneRange();before.selectNodeContents(paragraph);before.setEnd(range.startContainer,range.startOffset);return Math.max(0,before.toString().length);}catch{return 0;}}
function currentReadingSelection(reading,paragraphs){const selection=window.getSelection?.();const text=(selectedText||selection?.toString()||'').trim();if(!text)return null;const paragraphIndex=selectedParagraphIndex;const paragraphText=selectedParagraphText||paragraphs[paragraphIndex]||'';const paragraph=document.querySelector(`.reading-paragraph[data-paragraph-index="${paragraphIndex}"]`);const position=selection&&paragraph?selectionOffsetInParagraph(paragraph,selection):Math.max(0,paragraphText.indexOf(text));const contextInfo=readingSelectionContext(paragraphText,text,{paragraphIndex,startHint:position});if(!contextInfo)return null;return {text,paragraphIndex,position,contextInfo};}
function appendStoryRichText(box,segment){const re=/\*\*([^*\n]{1,60})\*\*/g;let last=0,match;while((match=re.exec(segment))!==null){if(match.index>last)box.append(document.createTextNode(segment.slice(last,match.index)));const strong=el('strong',match[1],'story-target-word');strong.title="Tap to look up in AI dictionary and listen";strong.addEventListener('click',e=>{e.stopPropagation();openAiLexiconDrawer(match[1]);});box.append(strong);last=match.index+match[0].length;}if(last<segment.length)box.append(document.createTextNode(segment.slice(last)));}
function resolveMarkStartInText(text,word,hintPos,cursor=0){
  const w=String(word||'').trim();if(!w)return -1;const lowText=String(text||'').toLowerCase(),lowW=w.toLowerCase();
  if(Number.isFinite(hintPos)&&hintPos>=cursor&&lowText.slice(hintPos,hintPos+w.length)===lowW)return hintPos;
  let best=-1,bestDist=1e9,idx=lowText.indexOf(lowW,cursor);
  while(idx!==-1){
    const before=idx>0?lowText[idx-1]:' ',after=idx+w.length<lowText.length?lowText[idx+w.length]:' ';
    if(!/[a-z0-9]/i.test(before)&&!/[a-z0-9]/i.test(after)){const dist=Number.isFinite(hintPos)?Math.abs(idx-hintPos):0;if(dist<bestDist){best=idx;bestDist=dist;}}
    idx=lowText.indexOf(lowW,idx+1);
  }
  return best;
}
function appendMarkedReadingSegment(box,text,marks,renderFn){let cursor=0;const ordered=(marks||[]).filter(mark=>String(mark?.wordText||'').trim()).sort((a,b)=>(Number(a.position)||0)-(Number(b.position)||0));for(const mark of ordered){const word=String(mark.wordText||'').trim(),start=resolveMarkStartInText(text,word,Number(mark.position),cursor);if(start<cursor)continue;renderFn(box,text.slice(cursor,start));const token=el('mark',text.slice(start,start+word.length),'reading-mark');if(mark.id)token.dataset.markId=mark.id;token.title="Word marked; double-tap again to unmark";box.append(token);cursor=start+word.length;}renderFn(box,text.slice(cursor));return box;}
function renderMarkedParagraph(text,marks){const box=p('', 'reading-paragraph');return appendMarkedReadingSegment(box,text,marks,appendStoryRichText);}
function splitReadingSentences(para){
  const raw=String(para||'').trim();
  if(!raw)return [];
  const parts=raw.split(/(?<=[.!?]["”’')\]]?)\s+(?=[A-Z0-9"“‘(\[*])/).map(s=>s.trim()).filter(Boolean);
  return parts.length?parts:[raw];
}
let speechPlanCountdownSec = 15;
let speechPlanTimer = null;
function extractSpeechAnchorKeywords(scriptEn, maxAnchors = 3) {
  const stop = new Set(['about','after','again','always','around','because','before','being','between','could','during','every','first','found','never','other','people','should','since','still','their','there','these','thing','things','think','those','through','under','until','where','which','while','would','years']);
  const sents = splitReadingSentences(scriptEn || '');
  const picks = [];
  const seen = new Set();
  for (const s of sents) {
    const words = (s.match(/[A-Za-z][A-Za-z'-]{4,}/g) || [])
      .map(w => w.toLowerCase())
      .filter(w => !stop.has(w) && !seen.has(w));
    words.sort((a, b) => b.length - a.length);
    const chosen = words.slice(0, 2);
    chosen.forEach(w => seen.add(w));
    if (chosen.length) picks.push(chosen.join(' · '));
    if (picks.length >= maxAnchors) break;
  }
  return picks.length ? picks : ['anchor 1 · main claim', 'anchor 2 · cause / shift', 'anchor 3 · takeaway'];
}
function appendProsodyPlainSegment(box,plain){
  const tokens=annotateConnectedSpeechAndWeakForms(plain);
  if(!tokens.length){if(plain)box.append(document.createTextNode(plain));return;}
  tokens.forEach((info,idx)=>{
    if(idx>0){box.append(document.createTextNode(' '));}
    if(info.weak){
      const wrap=el('span','','weak-form-word');
      wrap.append(document.createTextNode(info.token));
      if(info.weakIpa){
        const ipa=el('sub',` ${info.weakIpa}`,'weak-form-ipa');
        ipa.setAttribute('aria-hidden','true');
        wrap.append(ipa);
      }
      box.append(wrap);
    }else{
      box.append(document.createTextNode(info.token));
    }
    if(info.linkNext&&idx<tokens.length-1){
      const arc=el('span','‿','link-arc');
      arc.setAttribute('aria-hidden','true');
      arc.title="Linking";
      box.append(arc);
    }
    if(info.thoughtBreak){
      const slash=el('span',' / ','thought-slash');
      slash.setAttribute('aria-hidden','true');
      slash.title="Thought-group pause";
      box.append(slash);
    }
  });
}
function appendProsodyRichText(box,segment){
  const re=/\*\*([^*\n]{1,60})\*\*/g;
  let last=0,match;
  while((match=re.exec(segment))!==null){
    if(match.index>last){
      const before=segment.slice(last,match.index);
      const leadingSpace=/^\s/.test(before);
      const trailingSpace=/\s$/.test(before);
      if(leadingSpace)box.append(document.createTextNode(' '));
      appendProsodyPlainSegment(box,before.trim());
      if(trailingSpace)box.append(document.createTextNode(' '));
    }
    const strong=el('strong',match[1],'story-target-word');
    strong.title="Tap to look up in AI dictionary and listen";
    strong.addEventListener('click',e=>{e.stopPropagation();openAiLexiconDrawer(match[1]);});
    box.append(strong);
    last=match.index+match[0].length;
  }
  if(last<segment.length){
    const tail=segment.slice(last);
    if(/^\s/.test(tail))box.append(document.createTextNode(' '));
    appendProsodyPlainSegment(box,tail.trim());
  }
}
function renderEnhancedReadingParagraph(text,marks,sentenceTracker){
  if(!readingSentenceFocusMode&&!readingProsodyMode){
    return renderMarkedParagraph(text,marks);
  }
  const box=p('','reading-paragraph');
  const renderSeg=(target,seg)=>{
    if(readingProsodyMode)appendProsodyRichText(target,seg);
    else appendStoryRichText(target,seg);
  };
  if(readingSentenceFocusMode){
    const sentences=splitReadingSentences(text);
    let sentOffset=0;
    sentences.forEach((sent,sIdx)=>{
      const rawIdx=text.indexOf(sent,sentOffset);
      const sentStart=rawIdx>=0?rawIdx:sentOffset;
      sentOffset=sentStart+sent.length;
      const globalIdx=sentenceTracker.list.length;
      const cleanSent=sent.replace(/\*\*([^*\n]{1,80})\*\*/g,'$1');
      sentenceTracker.list.push(cleanSent);
      if(Array.isArray(sentenceTracker.rawList))sentenceTracker.rawList.push(sent);
      const span=el('span','','reading-sentence-span');
      span.dataset.sentenceIndex=String(globalIdx);
      const isFocused=globalIdx===sentenceTracker.activeIdx;
      span.classList.add(isFocused?'is-focused-sentence':'is-dimmed-sentence');
      span.title="Tap to focus this sentence";
      span.addEventListener('click',e=>{
        if(e.target?.closest?.('.story-target-word'))return;
        if(readingFocusSentenceIdx!==globalIdx)stopSpeech();
        readingFocusSentenceIdx=globalIdx;
        render();
      });
      const sentSegFn=(readingProsodyMode&&!isFocused)?appendStoryRichText:renderSeg;
      const sentMarks=(marks||[]).filter(m=>{
        const os=String(m?.originalSentence||'').trim();
        if(os&&(cleanSent.includes(os)||os.includes(cleanSent)))return true;
        return resolveMarkStartInText(sent,m?.wordText,Number(m?.position)-sentStart,0)>=0;
      }).map(m=>({...m,position:Math.max(0,(Number(m.position)||0)-sentStart)}));
      appendMarkedReadingSegment(span,sent,sentMarks,sentSegFn);
      box.append(span);
      if(sIdx<sentences.length-1)box.append(document.createTextNode(' '));
    });
    return box;
  }
  return appendMarkedReadingSegment(box,text,marks,renderSeg);
}
function toggleReadingMark(reading,paragraphs){const selected=currentReadingSelection(reading,paragraphs);if(!selected){notify("Double-tap or long-press an English word first before marking.");return;}const isSentence=/[.!?]$/.test(selected.text)||selected.text.split(/\s+/).length>7;if(isSentence||selected.contextInfo.crossSentence){notify("Mark words or phrases within a single sentence; for full sentences use 'Save Selection as Card'.");return;}const mark={id:readingMarkId({readingId:reading.id,normalizedWord:normalized(selected.text),paragraphIndex:selected.paragraphIndex,position:selected.position}),readingId:reading.id,sourceTitle:reading.title,source:reading.source||"Local Import",paragraphIndex:selected.paragraphIndex,wordText:selected.text,normalizedWord:normalized(selected.text),originalSentence:selected.contextInfo.context,position:selected.position,markedAt:new Date().toISOString(),savedStatus:'UNSAVED',savedItemId:null,packId:reading.packId||data.dailyPack?.packId||null};const existing=findReadingMarkMatch(data.readingMarks||[],{readingId:reading.id,paragraphIndex:selected.paragraphIndex,normalizedWord:normalized(selected.text),position:selected.position});data.readingMarks=existing?(data.readingMarks||[]).filter(item=>item.id!==existing.id):mergeReadingMarks(data.readingMarks||[],[mark]);if(save())render();}
function toggleReadingWordAt(reading,paragraphs,{word,paragraphIndex,position,existingMarkId}={}){
  const cleanWord=String(word||'').trim();
  if(!cleanWord)return false;
  const pIdx=Math.max(0,Number(paragraphIndex)||0);
  const paraText=String(paragraphs?.[pIdx]||'');
  const normWord=normalized(cleanWord);
  if(!normWord)return false;
  const existing=findReadingMarkMatch(data.readingMarks||[],{readingId:reading.id,paragraphIndex:pIdx,normalizedWord:normWord,position,existingMarkId});
  if(existing){
    data.readingMarks=(data.readingMarks||[]).filter(item=>item.id!==existing.id);
    try{window.getSelection?.()?.removeAllRanges?.();}catch{}
    if(save()){
      try{if(typeof refreshRadioTracks==='function')refreshRadioTracks();}catch{}
      notify(`Unmarked word: '${existing.wordText||cleanWord}'`);
      render();
    }
    return true;
  }
  const cleanPara=paraText.replace(/\*\*([^*\n]{1,60})\*\*/g,'$1');
  const pos=Number.isFinite(Number(position))?Math.max(0,Number(position)):Math.max(0,cleanPara.toLowerCase().indexOf(cleanWord.toLowerCase()));
  const contextInfo=readingSelectionContext(cleanPara,cleanWord,{paragraphIndex:pIdx,startHint:pos});
  const sentence=contextInfo?.context||cleanPara.slice(Math.max(0,pos-80),pos+120).trim()||cleanPara;
  const mark={
    id:readingMarkId({readingId:reading.id,normalizedWord:normWord,paragraphIndex:pIdx,position:pos}),
    readingId:reading.id,
    sourceTitle:reading.title,
    source:reading.source||"Local Import",
    paragraphIndex:pIdx,
    wordText:cleanWord,
    normalizedWord:normWord,
    originalSentence:sentence,
    position:pos,
    markedAt:new Date().toISOString(),
    savedStatus:'UNSAVED',
    savedItemId:null,
    packId:reading.packId||data.dailyPack?.packId||null
  };
  data.readingMarks=mergeReadingMarks(data.readingMarks||[],[mark]);
  try{window.getSelection?.()?.removeAllRanges?.();}catch{}
  if(save()){
    try{if(typeof refreshRadioTracks==='function')refreshRadioTracks();}catch{}
    notify(`🔖 Marked word: '${cleanWord}' (synced to Harvest, Radio, Cross-Module & Report)`);
    render();
  }
  return true;
}
function saveMarkedReadingWords(reading){const pending=filterMarksForTomorrowPack((data.readingMarks||[]).filter(mark=>mark.readingId===reading.id&&mark.savedStatus!=='SAVED'));if(!pending.length){notify("No unmarked new words to save in this article.");return;}const incoming=pending.map(mark=>({id:readingCardId({readingId:reading.id,kind:'word',target:mark.wordText,context:mark.originalSentence,source:reading.title}),kind:'word',contentType:'Words',target:mark.wordText,originalText:mark.wordText,example:mark.originalSentence,context:mark.originalSentence,readingId:reading.id,paragraphIndex:mark.paragraphIndex,source:reading.title,sourceTitle:reading.title,group:'Reading',tags:['Reading Materials'],learningStage:'new',createdAt:new Date().toISOString()}));const merged=mergeItems(data.items,incoming);data.items=merged.items;const byWord=new Map(incoming.map(item=>[item.id,item.id]));data.readingMarks=(data.readingMarks||[]).map(mark=>{const itemId=readingCardId({readingId:reading.id,kind:'word',target:mark.wordText,context:mark.originalSentence,source:reading.title});return mark.readingId===reading.id&&mark.savedStatus!=='SAVED'&&byWord.has(itemId)?{...mark,savedStatus:'SAVED',savedItemId:itemId}:mark;});if(!save())return;notify(`Saved ${merged.added} new word(s), ${merged.skipped} already existed; existing K/V/N unchanged.`);render();}
function saveSelectedReadingText(reading,paragraphs){const selected=currentReadingSelection(reading,paragraphs);const text=(selected?.text||window.getSelection?.()?.toString()||'').trim();if(!text){notify("Long-press or drag to select an English word or sentence first.");return;}const contextInfo=selected?.contextInfo||readingSelectionContext(selectedParagraphText||paragraphs[selectedParagraphIndex]||'',text,{paragraphIndex:selectedParagraphIndex});if(!contextInfo){notify("Could not locate the source sentence; select English text within a single paragraph.");return;}const isSentence=/[.!?]$/.test(text)||text.split(/\s+/).length>7;if(!isSentence&&contextInfo.crossSentence){notify("Words or chunks cannot span multiple sentences; select within one sentence.");return;}const kind=isSentence?'sentence':'word';const item=isSentence?{id:readingCardId({readingId:reading.id,kind,target:text,context:contextInfo.context,source:reading.title}),kind,contentType:'Reading Materials',text,originalText:text,context:contextInfo.context,readingId:reading.id,paragraphIndex:contextInfo.paragraphIndex,source:reading.title,group:'Reading',tags:['Reading Materials'],learningStage:'new',createdAt:new Date().toISOString()}:{id:readingCardId({readingId:reading.id,kind,target:text,context:contextInfo.context,source:reading.title}),kind,contentType:'Words',target:text,originalText:text,example:contextInfo.context,context:contextInfo.context,readingId:reading.id,paragraphIndex:contextInfo.paragraphIndex,source:reading.title,group:'Reading',tags:['Reading Materials'],learningStage:'new',createdAt:new Date().toISOString()};const merged=mergeItems(data.items,[item]);data.items=merged.items;if(!save())return;notify(merged.added?"Saved as a new review card.":"Already exists; linked to the existing card.");}
function touchSpellingInput(initial='',onSubmit,onChange=null){const wrap=section('spelling-touch-panel');let value=String(initial||'');const display=el('div',value||"(not entered yet)",'spelling-touch-value');display.setAttribute('aria-live','polite');const update=()=>{display.textContent=value||"(not entered yet)";if(typeof onChange==='function')onChange(value);};const grid=div('spelling-letter-grid');for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){const b=btn(letter,()=>{value+=letter.toLowerCase();update();},'btn spelling-letter');b.setAttribute('aria-label',`Add letter ${letter}`);grid.append(b);}wrap.append(field("Tap-to-spell (no keyboard needed)",display),grid,lines(btn("Delete last letter",()=>{value=value.slice(0,-1);update();},'btn ghost'),btn('Clear',()=>{value='';update();},'btn ghost'),btn("Submit Tap Spelling",()=>onSubmit(value,'touch_assisted'),'btn primary')));return wrap;}
function clearVocabFastAdvance(){if(vocabFastAdvanceTimer){clearTimeout(vocabFastAdvanceTimer);vocabFastAdvanceTimer=null;}}
function renderVocabularyStage(){
  const j=data.dailyJourney,tasks=journeyVocabularyTasks();
  if(!j||journeyStage()!=='vocabulary'){clearVocabFastAdvance();setPage('home');return;}
  j.vocabularyIndex=Math.max(0,Number.isInteger(j.vocabularyIndex)?j.vocabularyIndex:0);
  j.vocabularyAttempts=Array.isArray(j.vocabularyAttempts)?j.vocabularyAttempts:[];
  j.vocabularyDelayedQueue=Array.isArray(j.vocabularyDelayedQueue)?j.vocabularyDelayedQueue:[];
  j.wakeupDiscoveredIds=Array.isArray(j.wakeupDiscoveredIds)?j.wakeupDiscoveredIds:[];
  if(!Array.isArray(j.wakeupAntiSpoilerIds))j.wakeupAntiSpoilerIds=[];
  const allAttempts=[...(data.vocabularyAttempts||[]),...j.vocabularyAttempts];
  const findAttempt=taskId=>j.vocabularyAttempts.find(r=>r.taskId===taskId)||allAttempts.find(r=>r.taskId===taskId&&r.packId===j.packId)||null;
  const remainingDelayedIdx=j.vocabularyDelayedQueue.findIndex(item=>item&&!item.done);
  const dueDelayedIdx=j.vocabularyIndex>=tasks.length
    ? remainingDelayedIdx
    : (vocabTriageFilter==='all'?j.vocabularyDelayedQueue.findIndex(item=>item&&!item.done&&j.vocabularyIndex>=Number(item.showAtIndex||0)):-1);

  if(j.vocabularyIndex>=tasks.length&&dueDelayedIdx<0){
    const rehearsalQueue = !j.vocabularyRehearsalDone ? buildIntraSessionRehearsalQueue(tasks, j.vocabularyAttempts, { maxItems: 5 }) : [];
    if (rehearsalQueue.length > 0) {
      const item = rehearsalQueue[0];
      const isDefMode = Boolean(item.optionsAreDefinitions);
      vocabGuardUntil = Date.now() + 300;
      if (isDefMode && item.target) {
        triggerVocabAutoPronounce(`rehearsal:${item.taskId}`, item.target);
      }
      const box = section("vocab-touch-stage vocab-rehearsal-stage");
      box.append(
        renderJourneyFlowRibbon("vocabulary"),
        h("h1", `Mistake Retry · ${rehearsalQueue.length} left`)
      );
      const cueCard = section("vocab-prompt-card");
      if (isDefMode) {
        const wHead = div("vocab-word-header");
        wHead.append(
          h("h2", item.target || "Target Word", "vocab-target-word"),
          btn("🔊 Pronounce", () => speakEnglish(item.target), "btn secondary small-btn")
        );
        cueCard.append(
          wHead,
          p(`Choose the best English meaning for '${item.target}':`, "vocab-prompt-text"),
          item.archivedExample ? p(`Context: ${item.archivedExample}`, "hint") : el("span", "")
        );
      } else {
        cueCard.append(
          p(`Core meaning: ${item.targetSense || "Recall from sentence context"}`, "vocab-prompt-text"),
          item.maskedExample ? p(`Cloze: ${item.maskedExample}`, "hint") : el("span", "")
        );
      }
      box.append(cueCard);
      const grid = div("vocab-options-grid");
      for (const opt of (item.options || [])) {
        const b = el("button", "", "vocab-option-btn");
        b.type = "button";
        b.append(el("span", opt.id, "vocab-option-key"), el("span", opt.text, "vocab-option-text"));
        b.addEventListener("click", () => {
          if (Date.now() < vocabGuardUntil) return;
          vocabGuardUntil = Date.now() + 300;
          const isRight = (item.correctOptionIds || []).includes(opt.id);
          const rehAt = nowIso();
          const syncReh = (arr) => {
            const att = (arr || []).find(r => r.taskId === item.taskId && (!r.packId || r.packId === j.packId));
            if (att) {
              att.rehearsalCompleted = true;
              att.rehearsalPassed = isRight;
              att.rehearsalSelectedOptionId = opt.id;
              att.rehearsalAt = rehAt;
            }
          };
          syncReh(j.vocabularyAttempts);
          syncReh(data.vocabularyAttempts);
          if (!isDefMode && item.target && isVocabAutoPronounceOn()) {
            speakNaturalOrDevice(item.target, null, { silentMissing: true });
          }
          notify(isRight ? `✓ Retry fixed: ${item.target}` : `Retry logged. Correct word: ${item.target} (${item.targetSense || ""})`);
          if (save()) render();
        });
        grid.append(b);
      }
      box.append(
        grid,
        lines(
          btn("Skip Review, Next Stage →", () => {
            j.vocabularyRehearsalDone = true;
            if (save()) render();
          }, "btn secondary")
        )
      );
      app.append(box);
      return;
    }
    pauseJourneyVocabulary();
    const summary=summarizeVocabularyPractice(tasks,j.vocabularyAttempts);
    j.completed=(j.completed||[]).filter(x=>x.stage!=='vocabulary');
    j.completed.push({stage:'vocabulary',status:summary.skipped&&!summary.answered?'skipped':summary.remaining>0?'partial':'completed',count:summary.answered,planned:tasks.length,correctFirst:summary.correctFirst,rehearsedCorrect:summary.rehearsedCorrect||0,skipped:summary.skipped});
    j.index++;
    if(save())beginJourneyStage();
    return;
  }

  const activeDelayedItem=dueDelayedIdx>=0?j.vocabularyDelayedQueue[dueDelayedIdx]:null;
  const rawTask=activeDelayedItem?activeDelayedItem.task:tasks[j.vocabularyIndex];
  const task=activeDelayedItem?.fromWakeupDiscovery
    ? buildAntiSpoilerDelayedRetestTask(rawTask)
    : (j.wakeupAntiSpoilerIds.includes(rawTask?.id) ? buildAntiSpoilerMeaningQuizTask(rawTask, tasks) : rawTask);
  const prior=findAttempt(task.id);
  const box=section('vocab-touch-stage');
  box.append(renderJourneyFlowRibbon('vocabulary'));
  if (!activeDelayedItem && !prior && isDialogueDiscoveryTask(task) && !j.wakeupDiscoveredIds.includes(task.id)) {
    const discCard = createWakeupDialogueDiscoveryCard(task, {
      onSpeakLine: (txt) => speakEnglish(txt),
      onSpeakSequence: (texts, onLineStart, isCancelledFn) => speakDialogueSequence(texts, onLineStart, isCancelledFn),
      onStopSpeech: () => stopSpeech(),
      onCompleteDiscovery: ({ guessed }) => {
        if (!j.wakeupDiscoveredIds.includes(task.id)) j.wakeupDiscoveredIds.push(task.id);
        const alreadyQueued = j.vocabularyDelayedQueue.some(q => q && q.task && q.task.id === task.id && !q.done);
        if (!alreadyQueued) {
          j.vocabularyDelayedQueue.push({
            task: rawTask,
            showAtIndex: Math.min(tasks.length, j.vocabularyIndex + 6),
            done: false,
            fromWakeupDiscovery: true
          });
        }
        j.vocabularyIndex = Math.min(tasks.length, j.vocabularyIndex + 1);
        if (save()) {
          notify(guessed ? `✅ Woke up '${task.target}'—re-testing with a different prompt in 6 items!` : `🔁 Noted context cue for '${task.target}'—re-testing in 6 items.`);
          render();
        }
      },
      onSkipToQuiz: () => {
        if (!j.wakeupDiscoveredIds.includes(task.id)) j.wakeupDiscoveredIds.push(task.id);
        if (!j.wakeupAntiSpoilerIds.includes(task.id)) j.wakeupAntiSpoilerIds.push(task.id);
        if (save()) render();
      }
    });
    if (discCard) {
      box.append(discCard);
      app.append(box);
      return;
    }
  }
  const vocabPaperBadge=createPaperExposureBadge(findPaperExposureForItem(data,task));
  if(vocabPaperBadge)box.append(vocabPaperBadge);
  const hideTargetNow=!prior&&shouldHideVocabTargetHeader(task);
  const _isNonVocabTrack=Boolean(task.knowledgeTrack&&task.knowledgeTrack!=='vocab');
  if(!prior&&!hideTargetNow&&task.target&&(!_isNonVocabTrack||task.audioUrl||task.target.split(/\s+/).length<=4)){
    triggerVocabAutoPronounce(`vocab:${task.id}`,task.target,task.audioUrl);
  }
  const progressPct=Math.round(((j.vocabularyIndex)/Math.max(1,tasks.length))*100);
  const topBar=div('vocab-stage-header is-compact-mobile');
  const topRow=div('row vocab-compact-head-row');
  const _hasMultiTrack=tasks.some(t=>t&&t.knowledgeTrack&&t.knowledgeTrack!=='vocab');
  const _stage1Title=_hasMultiTrack?'Smart Drill':'Tap Vocab';
  topRow.append(h('h1',activeDelayedItem&&j.vocabularyIndex>=tasks.length?`Delayed Retry · ${tasks.length} / ${tasks.length}`:`${_stage1Title} ${Math.min(j.vocabularyIndex+1,tasks.length)} / ${tasks.length}`));
  try { const _stPill = createVocabStreakPill(j.vocabularyAttempts || []); if (_stPill) topRow.append(_stPill); } catch {}
  try { const _etaPill = createVocabEtaPill(j.vocabularyIndex || 0, tasks.length); if (_etaPill) topRow.append(_etaPill); } catch {}
  topBar.append(topRow);
  const vocabMetaRow=div('row wrap vocab-drawer-meta-row');
  vocabMetaRow.append(
    el('span',`${task.typeLabel||VOCAB_TYPE_LABELS[task.type]||"Tap Vocab"}`,'chip'),
    task.batchGroup?el('span',`🏷️ ${task.batchGroup}`,'chip'):el('span',''),
    task.isReviewMistake?el('span',"🔁 Past Misses",'chip'):el('span',''),
    isVocabMastered(task.target)?el('span',"✨ Whitelist Known (Story Echo)",'chip'):el('span',''),
    (()=>{const _vc=el('span',`Elapsed ${fmtTime(journeyElapsedMs())}`,'chip');_vc.id='yd-vocab-journey-timer';_vc.dataset.liveJourneyTimer="Elapsed ";return _vc;})()
  );
  const barTrack=div('bar-track');const barFill=div('bar-fill');barFill.style.width=`${progressPct}%`;barTrack.append(barFill);
  let _burstStrip=null;
  if(tasks.length>20&&typeof computeBurstProgress==='function'){
    try{
      const _bp=computeBurstProgress(j.vocabularyIndex||0,tasks.length,10);
      _burstStrip=div('yd-vocab-burst-strip');
      _burstStrip.append(
        el('span',_bp.label,'yd-vocab-burst-label'),
        btn('Pause & Save',()=>{
          try{saveMidStageCheckpoint({packId:j.packId,stage:'vocabulary',itemIndex:j.vocabularyIndex||0,completedCount:(j.vocabularyAttempts||[]).length,totalItems:tasks.length,triageMode:data.uncappedDebtState?.triageMode||'protect',savedAt:new Date().toISOString()});}catch{}
          pauseJourneyVocabulary();
          if(save()){notify('Progress saved — resume anytime from Home.');setPage('home');}
        },'btn ghost small-btn yd-vocab-burst-pause')
      );
    }catch{}
  }
  const fastOn=Boolean(data.settings?.vocabFastFlow);
  const autoPronOn=isVocabAutoPronounceOn();
  const mistakeMap=new Map();
  for(const att of (data.vocabularyAttempts||[])){
    if(!att||!att.target)continue;
    if(att.correct===false||att.skipped){
      const k=String(att.target).trim().toLowerCase();
      if(!mistakeMap.has(k))mistakeMap.set(k,{target:att.target,at:att.at||'',wrongText:att.selectedText||''});
    }
  }
  const allMistakes=[...mistakeMap.values()];
  const isCoreTriageTask = (t) => Boolean(t && (t.isReviewMistake || t.batchGroup === 'core' || /错题|新错|唤醒|急迫/i.test(String(t.batchGroup || '')) || /^T[01]/i.test(String(t.priorityTier || ''))));
  const isLeechTriageTask = (t) => Boolean(t && (/^T0/i.test(String(t.priorityTier || '')) || (t.lapses || 0) >= 2 || t.isReviewMistake || /错题|回炉|急迫/i.test(String(t.batchGroup || ''))));
  const isWakeupTriageTask = (t) => Boolean(t && /唤醒|wakeup/i.test(String(t.batchGroup || '')));
  const isStreamATriageTask = (t) => Boolean(t && t.knowledgeTrack && t.knowledgeTrack !== 'vocab');
  const matchesVocabTriage = (t, mode) => {
    if (!t || mode === 'all') return true;
    if (mode === 'core') return isCoreTriageTask(t);
    if (mode === 'leech') return isLeechTriageTask(t);
    if (mode === 'wakeup') return isWakeupTriageTask(t);
    if (mode === 'stream_a') return isStreamATriageTask(t);
    return true;
  };
  const findNextTriageIndex = (startFrom) => {
    if (vocabTriageFilter === 'all') return startFrom;
    for (let i = startFrom; i < tasks.length; i++) {
      if (!findAttempt(tasks[i]?.id) && matchesVocabTriage(tasks[i], vocabTriageFilter)) return i;
    }
    for (let i = 0; i < startFrom; i++) {
      if (!findAttempt(tasks[i]?.id) && matchesVocabTriage(tasks[i], vocabTriageFilter)) return i;
    }
    // All matching items in this triage tier are answered! Fall back to 'all'
    vocabTriageFilter = 'all';
    notify("✅ Current filter tier cleared! Automatically switched back to 'All Pending' for remaining items.");
    return findNextUnansweredVocabIndex(tasks, j, data.vocabularyAttempts);
  };
  const ret85 = clampDesiredRetention(data.settings?.desiredRetention ?? (data.settings?.backlogRetentionMode === '90' ? 0.90 : 0.85)) <= 0.85;
  const coreTasksCount = tasks.filter(isCoreTriageTask).length;
  const leechTasksCount = tasks.filter(isLeechTriageTask).length;
  const wakeupTasksCount = tasks.filter(isWakeupTriageTask).length;
  const streamATasksCount = tasks.filter(isStreamATriageTask).length;
  const triageBar = div('vocab-triage-bar');
  triageBar.append(
    el('span', "✓ 1 correct answer clears card · Dual-speed", 'badge'),
    lines(
      btn(`All Pending (${tasks.length})`, () => {
        vocabTriageFilter = 'all';
        const idxAll = findNextUnansweredVocabIndex(tasks, j, data.vocabularyAttempts);
        if (idxAll >= 0 && idxAll < tasks.length) j.vocabularyIndex = idxAll;
        render();
      }, vocabTriageFilter === 'all' ? 'btn primary small-btn' : 'btn ghost small-btn'),
      coreTasksCount ? btn(`🌅 Core Rescue (${coreTasksCount})`, () => {
        vocabTriageFilter = 'core';
        const idxCore = findNextTriageIndex(0);
        if (idxCore !== -1) j.vocabularyIndex = idxCore;
        render();
      }, vocabTriageFilter === 'core' ? 'btn primary small-btn' : 'btn ghost small-btn') : el('span', ''),
      leechTasksCount ? btn(`🚑 Leech Rescue (${leechTasksCount})`, () => {
        vocabTriageFilter = 'leech';
        const idxLeech = findNextTriageIndex(0);
        if (idxLeech !== -1) j.vocabularyIndex = idxLeech;
        render();
      }, vocabTriageFilter === 'leech' ? 'btn primary small-btn' : 'btn ghost small-btn') : el('span', ''),
      wakeupTasksCount ? btn(`🔔 18-Word Wakeup (${wakeupTasksCount})`, () => {
        vocabTriageFilter = 'wakeup';
        const idxWake = findNextTriageIndex(0);
        if (idxWake !== -1) j.vocabularyIndex = idxWake;
        render();
      }, vocabTriageFilter === 'wakeup' ? 'btn primary small-btn' : 'btn ghost small-btn') : el('span', ''),
      streamATasksCount ? btn(`🧩 Stream A (${streamATasksCount})`, () => {
        vocabTriageFilter = 'stream_a';
        const idxSa = findNextTriageIndex(0);
        if (idxSa !== -1) j.vocabularyIndex = idxSa;
        render();
      }, vocabTriageFilter === 'stream_a' ? 'btn primary small-btn' : 'btn ghost small-btn') : el('span', ''),
      btn(ret85 ? "⚙️ 85% Retention (Faster Backlog)" : "⚙️ 90% Retention (Standard)", () => {
        data.settings = data.settings || {};
        data.settings.desiredRetention = ret85 ? 0.90 : 0.85;
        data.settings.backlogRetentionMode = ret85 ? '90' : '85';
        save();
        notify(data.settings.desiredRetention <= 0.85 ? "Switched to 85% retention mode (synced with FSRS scheduler)." : "Switched back to 90% standard retention (synced with FSRS scheduler).");
        render();
      }, ret85 ? 'btn secondary small-btn' : 'btn ghost small-btn')
    )
  );
  const commuteBar=div('vocab-commute-bar');
  const batchLeft=vocabBatchTargetCount?Math.max(0,vocabBatchTargetCount-j.vocabularyIndex):Math.max(0,tasks.length-j.vocabularyIndex);
  commuteBar.append(
    el('span',vocabBatchTargetCount?`🎯 ${batchLeft} left in burst (${tasks.length} total)`:`${Math.max(0,tasks.length-j.vocabularyIndex)} / ${tasks.length} left`,'tiny'),
    lines(
      btn(autoPronOn?"🔊 Auto-Read Word: On":"🔇 Auto-Read Word: Off",()=>{
        data.settings.vocabAutoPronounce=!autoPronOn;
        lastAutoPlayedKey='';
        save();
        notify(data.settings.vocabAutoPronounce?"Auto-read on: speaks target words automatically (and after cloze answers).":"Auto-read off (quiet drill mode).");
        render();
      },autoPronOn?'btn secondary small-btn':'btn ghost small-btn'),
      btn(fastOn?"⚡ Speed Flow: On":"⚡ Speed Flow: Off",()=>{
        data.settings.vocabFastFlow=!fastOn;
        if(!data.settings.vocabFastFlow)clearVocabFastAdvance();
        save();
        notify(data.settings.vocabFastFlow?"Speed Flow on: auto-advances in 1.1s on correct answers; pauses on misses.":"Speed Flow off: tap Next manually.");
        render();
      },fastOn?'btn primary small-btn':'btn secondary small-btn'),
      allMistakes.length?btn(`🔁 Mistakes (${allMistakes.length})`,()=>{
        vocabMistakeDrawerOpen=!vocabMistakeDrawerOpen;
        render();
      },vocabMistakeDrawerOpen?'btn primary small-btn':'btn ghost small-btn'):el('span',''),
      tasks.length>20?btn(vocabBatchTargetCount?"Disable Chunks":"15-Item Bursts",()=>{
        vocabBatchTargetCount=vocabBatchTargetCount?0:Math.min(tasks.length,j.vocabularyIndex+15);
        render();
      },'btn ghost small-btn'):el('span','')
    )
  );
  const toolsDrawer = document.createElement('details');
  toolsDrawer.className = 'study-tools-drawer';
  toolsDrawer.open = Boolean(vocabToolsDrawerOpen);
  toolsDrawer.addEventListener('toggle', () => { vocabToolsDrawerOpen = toolsDrawer.open; });
  const toolsSummary = document.createElement('summary');
  toolsSummary.className = 'study-tools-summary';
  const filterName = vocabTriageFilter === 'core' ? "Core Rescue" : vocabTriageFilter === 'leech' ? "Leech Rescue" : vocabTriageFilter === 'wakeup' ? "18-Word Wakeup" : vocabTriageFilter === 'stream_a' ? "Stream A Knowledge" : "All Pending";
  const remCount = Math.max(0, tasks.length - j.vocabularyIndex);
  toolsSummary.textContent = `⚙️ Filter & Quick Settings · ${filterName} · ${remCount} left${allMistakes.length ? ` · ${allMistakes.length} misses` : ''}`;
  const toolsBody = div('study-tools-body');
  toolsBody.append(vocabMetaRow);
  toolsBody.append(triageBar, commuteBar);
  toolsDrawer.append(toolsSummary, toolsBody);
  if(_burstStrip)topBar.append(_burstStrip);
  box.append(topBar, barTrack, toolsDrawer);
  if(vocabMistakeDrawerOpen&&allMistakes.length){
    const mBox=section('vocab-mistake-drawer');
    mBox.append(el('div',`🔁 Past Misses (${allMistakes.length} words · tap to hear pronunciation)`,'eyebrow'));
    const mList=div('row wrap');
    allMistakes.slice(0,30).forEach(m=>{
      mList.append(btn(`🔊 ${m.target}`,()=>speakEnglish(m.target),'btn secondary small-btn'));
    });
    mBox.append(mList,p("New packs automatically prioritize past misses under '🔁 Past Misses'.",'tiny'));
    box.append(mBox);
  }

  const _leechFsrsCard=task.target?data.fsrsState?.[String(task.target).toLowerCase().trim()]:null;
  const _isLeechAmber=Boolean((Number(task.lapses||0)>=2)||(Number(_leechFsrsCard?.lapses||0)>=2)||(_leechFsrsCard&&isLeechCard(_leechFsrsCard)));
  const promptCard=section(`vocab-prompt-card${_isLeechAmber?' is-leech-amber':''}`);
  const vocabKindRow=div('vocab-kind-pill-row');
  if(_isNonVocabTrack){
    const _tm=KNOWLEDGE_TRACK_META[task.knowledgeTrack]||KNOWLEDGE_TRACK_META.vocab;
    vocabKindRow.append(el('span',_tm.label,`vocab-kind-pill ${_tm.pillClass}`));
    if(task.atomic_code)vocabKindRow.append(el('span',task.atomic_code,'vocab-kind-pill is-atomic-code'));
  }
  if(_isLeechAmber)vocabKindRow.append(el('span',"⚠️ Leech",'vocab-kind-pill is-leech-amber-pill'));
  const _isWakeup=Boolean(isDormantWakeupTask(task)||isDialogueDiscoveryTask(task)||task.fromWakeupDiscovery||task.antiSpoilerTransformed||task.antiSpoilerDelayed);
  if(_isWakeup)vocabKindRow.append(el('span',"⚡ Wakeup",'vocab-kind-pill is-wakeup'));
  if(task.isDelayedRetry)vocabKindRow.append(el('span',"🔄 Delayed Retry",'vocab-kind-pill is-retry'));
  else if(task.isReviewMistake)vocabKindRow.append(el('span',"🔁 Past Miss",'vocab-kind-pill is-mistake'));
  if(task.batchGroup)vocabKindRow.append(el('span',`🏷️ ${task.batchGroup}`,'vocab-kind-pill is-batch'));
  const _typeShort=String(task.typeLabel||VOCAB_TYPE_LABELS[task.type]||'').split('·')[0].trim();
  if(_typeShort)vocabKindRow.append(el('span',_typeShort,'vocab-kind-pill is-type'));
  if(vocabKindRow.childNodes.length)promptCard.append(vocabKindRow);
  const streamABtn=createStreamAQueueButton(data,{id:task.id,term:task.target||task.word||'',kind:_isNonVocabTrack?task.knowledgeTrack:'word',note:task.atomic_code||task.fixCue||task.meaningZh||'',source:'vocabulary_stage'},{onChange:r=>{save();notify(r.queued?(hideTargetNow?`Added this item to tonight's Stream A queue (${r.count} total).`:`Added '${task.target||''}' to tonight's Stream A (${r.count} total).`):`Removed from tonight's Stream A (${r.count} left).`);}});
  if(task.target&&!hideTargetNow){
    const wordHead=div('vocab-word-header is-compact-word-head');
    const wordActions=div('row vocab-word-actions');
    wordActions.append(btn('🔊 Play',()=>speakEnglish(task.target),'btn secondary small-btn'));
    if(streamABtn)wordActions.append(streamABtn);
    wordHead.append(h('h2',task.target,'vocab-target-word'),wordActions);
    promptCard.append(wordHead);
  }else if(streamABtn){
    topRow.append(streamABtn);
  }
  if(!hideTargetNow&&task.target&&/choose\s+the\s+meaning\b/i.test(String(task.prompt||''))&&/"_{2,}"/.test(String(task.prompt||''))){
    task.prompt=String(task.prompt).replace(/"_{2,}"/g,`"${task.target}"`);
  }
  const promptParts=parseVocabPromptParts(task.prompt);
  const hasStructuredBlock=promptParts.blocks.some(b=>b.kind!=='plain');
  const isBoilerplatePrompt=(txt)=>/^(choose|select|pick|match|identify|complete|fill\s+in)\b/i.test(String(txt||'').trim())||/no\s+word-pick\s+spoiler/i.test(String(txt||''));
  const promptBody=div('vocab-prompt-body');
  promptParts.blocks.forEach(blk=>{
    const safeBlkText=(hideTargetNow&&task.target)?redactTransferLeaks(blk.text,task.target,false).text:blk.text;
    if(blk.kind==='plain'){
      if((!hideTargetNow&&task.target&&isBoilerplatePrompt(safeBlkText))||(hasStructuredBlock&&isBoilerplatePrompt(safeBlkText)))return;
      promptBody.append(p(safeBlkText,'vocab-prompt-text'));
      return;
    }
    const itemBox=div(`vocab-prompt-block is-${blk.kind}`);
    if(blk.label)itemBox.append(el('div',blk.label,'vocab-prompt-chip'));
    const txtEl=p('','vocab-prompt-text'+(blk.kind==='sentence'?' is-sentence-text':' is-meaning-text'));
    if(blk.kind==='sentence'&&/_{2,}/.test(safeBlkText)){
      safeBlkText.split(/(_{2,})/).forEach(seg=>{
        if(/^_{2,}$/.test(seg))txtEl.append(el('span',seg,'vocab-blank'));
        else if(seg)txtEl.append(document.createTextNode(seg));
      });
    }else{
      txtEl.textContent=safeBlkText;
    }
    itemBox.append(txtEl);
    promptBody.append(itemBox);
  });
  if(promptBody.childNodes.length)promptCard.append(promptBody);
  const exampleLeaksTarget=Boolean(task.target&&task.archivedExample&&exampleContainsTargetOrInflection(task.archivedExample,task.target));
  if(task.archivedExample&&!hideTargetNow&&!exampleLeaksTarget){
    promptCard.append(lines(btn("🔊 Read Example Sentence",()=>speakEnglish(task.archivedExample),'btn ghost small-btn')));
  }
  box.append(promptCard);

  if(!prior){vocabQuestionShownAt=Date.now();vocabGuardUntil=Date.now()+300;}
  const v20Bar=div('v20-commute-bar');
  const curRet=clampDesiredRetention(data.settings?.desiredRetention??FSRS_DEFAULTS.desiredRetention);
  v20Bar.append(
    btn(isSilentCommuteOn()?"🚇 Silent":"🔊 Audio",toggleSilentCommute,'btn ghost small-btn'),
    btn(curRet<=0.85?"⚡ Eco 85%":"🎯 Std 90%",()=>{data.settings=data.settings||{};data.settings.desiredRetention=curRet<=0.85?0.90:0.85;save();notify(`FSRS target retention set to ${Math.round(data.settings.desiredRetention*100)}%`);render();},'btn ghost small-btn'),
    btn(data.settings?.vocabFastFlow?"⚡ Minimal Flow On":"Minimal Flow",()=>{data.settings=data.settings||{};data.settings.vocabFastFlow=!data.settings.vocabFastFlow;save();notify(data.settings.vocabFastFlow?"⚡ Minimal fast-flow enabled":"Minimal auto-advance disabled");render();},'btn ghost small-btn')
  );
  toolsBody.append(v20Bar);
  const optionsGrid=div('vocab-options-grid');
  let vocabChoiceLocked=false;
  const recordChoice=(optionId,skipped=false)=>{
    if(prior||vocabChoiceLocked)return;
    vocabChoiceLocked=true;
    const check=skipped?{status:'skipped',correct:false,selectedOptionId:'',selectedText:'',correctOptionIds:task.correctOptionIds,correctText:task.options.filter(o=>task.correctOptionIds.includes(o.id)).map(o=>`${o.id}. ${o.text}`).join(' / '),recognitionOnly:true,countsAsMasteryK:false}:evaluateVocabularyChoice(task,optionId);
    const rtMs=vocabQuestionShownAt?Math.max(50,Date.now()-vocabQuestionShownAt):3000;
    const attempt={
      id:`vocab-attempt:${j.id}:${task.id}`,
      taskId:task.id,
      sourceItemId:task.sourceItemId,
      packId:j.packId,
      journeyId:j.id,
      type:task.type,
      knowledgeTrack:task.knowledgeTrack||'vocab',
      target:task.target||'',
      selectedOptionId:skipped?'':optionId,
      selectedText:check.selectedText,
      correct:Boolean(check.correct),
      skipped:Boolean(skipped),
      usedHint:Boolean(skipped),
      isDelayedRetry:Boolean(task.isDelayedRetry),
      originalTaskId:task.originalTaskId||null,
      atomic_code:task.atomic_code||null,
      receptive_only_productive_gap:Boolean(task.receptive_only_productive_gap),
      triageFilter:vocabTriageFilter,
      errorCause:check.correct?null:classifyErrorCause({expected:task.target||'',actual:check.selectedText||'',collocationExpected:String(task.type||'').includes('collocation')}),
      firstCheck:check,
      evidenceType:skipped?'skipped':'recognition_only',
      countsAsMasteryK:false,
      productionAnswer:'',
      rtMs,
      hypercorrection:isHypercorrectionError({rtMs,correct:Boolean(check.correct)}),
      at:nowIso()
    };
    let snapTk='';
    let prevFsrs=null;
    if(task.target){
      const tk=String(task.target).toLowerCase().trim();
      snapTk=tk;
      data.fsrsState=data.fsrsState||{};
      prevFsrs=data.fsrsState[tk]?JSON.parse(JSON.stringify(data.fsrsState[tk])):null;
      vocabPreFsrsSnapshot.set(task.id,prevFsrs);
      const nowMs=Date.now();
      const baseRating=mapBehaviorToFsrsRating({correct:attempt.correct,usedHint:Boolean(skipped),rtMs});
      const rtGuard=applyRtPseudoMasteryGuard({correct:Boolean(attempt.correct&&!skipped),rtMs});
      const rating=(attempt.correct&&!skipped)?Math.min(baseRating,rtGuard.rating):baseRating;
      if(attempt.correct&&!skipped&&rating<baseRating){
        attempt.rtDowngraded=true;
      }
      const desiredRetention=data.settings?.desiredRetention??FSRS_SKILL_PRESETS.vocab.desiredRetention;
      if(task.isDelayedRetry){
        data.fsrsState[tk]=scheduleFsrsReview(data.fsrsState[tk],rating,{...FSRS_SKILL_PRESETS.vocab,desiredRetention,nowMs,cardKey:tk,isRelearningRetry:true});
        const stampOrig=(arr)=>{
          if(!task.originalTaskId)return;
          const orig=(arr||[]).find(r=>r.taskId===task.originalTaskId&&(!r.packId||r.packId===j.packId));
          if(orig)orig.delayedRetryPassed=Boolean(attempt.correct);
        };
        stampOrig(j.vocabularyAttempts);
        stampOrig(data.vocabularyAttempts);
      }else if(!skipped){
        const dailyLoad=buildFsrsDailyLoadMap(data.fsrsState);
        const nextCard=scheduleFsrsReview(data.fsrsState[tk],rating,{...FSRS_SKILL_PRESETS.vocab,desiredRetention,nowMs,cardKey:tk});
        if(Number(nextCard?.intervalDays||0)>=3){
          const balancedDays=applySmartFuzzLoadBalance(nextCard.intervalDays,dailyLoad,{nowMs});
          nextCard.intervalDays=balancedDays;
          nextCard.dueMs=nowMs+balancedDays*86400000;
        }
        data.fsrsState[tk]=nextCard;
      }
    }
    j.vocabularyAttempts.push(attempt);
    data.vocabularyAttempts=[...(data.vocabularyAttempts||[]).filter(r=>r.id!==attempt.id),attempt];
    if(!attempt.correct){
      const snapAttemptId=attempt.id;
      const undoLabel=task.isDelayedRetry?"Mis-tapped? Tap Undo to retry":"Mis-tapped? Re-queued in +10 items";
      showFloatingUndoPill(undoLabel,()=>{
        j.vocabularyAttempts=j.vocabularyAttempts.filter(r=>r.id!==snapAttemptId);
        data.vocabularyAttempts=(data.vocabularyAttempts||[]).filter(r=>r.id!==snapAttemptId);
        j.vocabularyDelayedQueue=(j.vocabularyDelayedQueue||[]).filter(x=>x?.task?.originalTaskId!==task.id);
        if(snapTk){
          data.fsrsState=data.fsrsState||{};
          if(prevFsrs===null)delete data.fsrsState[snapTk];
          else data.fsrsState[snapTk]=JSON.parse(JSON.stringify(prevFsrs));
          pushVocabAudit({type:'undo_vocab_choice',word:snapTk,taskId:task.id});
        }
        save();render();
      });
    }
    if(!attempt.correct&&!task.isDelayedRetry&&!j.vocabularyDelayedQueue.some(x=>x?.task?.originalTaskId===task.id)){
      const retryWrapped=scheduleInSessionDelayedRetry([task],0,task,{delayGap:1}).find(x=>x&&x.isDelayedRetry);
      if(retryWrapped)j.vocabularyDelayedQueue.push({showAtIndex:Math.min(tasks.length,j.vocabularyIndex+10),done:false,task:retryWrapped});
    }
    if(!save()){
      vocabChoiceLocked=false;
      return;
    }
    if(!skipped&&isVocabAutoPronounceOn()){
      const cdtlForSpeak=buildCdtlCard(task,optionId,data.dailyPack?.originalWordArchive||[]);
      const exampleToSpeak=String(cdtlForSpeak?.correct?.exampleEn||task.archivedExample||'').trim();
      if(hideTargetNow&&task.target&&exampleToSpeak){
        triggerVocabAutoPronounce(`vocab-reveal-ex:${task.id}`,exampleToSpeak,'',[task.target,exampleToSpeak]);
      }else if(exampleToSpeak){
        triggerVocabAutoPronounce(`vocab-ex:${task.id}`,exampleToSpeak,'',[exampleToSpeak]);
      }else if(hideTargetNow&&task.target){
        triggerVocabAutoPronounce(`vocab-reveal:${task.id}`,task.target,task.audioUrl);
      }
    }
    render();
    if(attempt.correct&&data.settings?.vocabFastFlow){
      clearVocabFastAdvance();
      vocabFastAdvanceTimer=setTimeout(()=>{
        vocabFastAdvanceTimer=null;
        if(page==='vocabulary'&&data.dailyJourney===j)advanceNext();
      },1100);
    }
  };

  for(const opt of (task.options||[])){
    const isSelected=prior&&prior.selectedOptionId===opt.id;
    const isCorrectOpt=task.correctOptionIds.includes(opt.id);
    let cls='vocab-option-btn';
    if(prior){
      if(isCorrectOpt)cls+=' is-correct';
      else if(isSelected&&!prior.correct)cls+=' is-wrong';
    }
    const b=el('button','',cls);
    b.type='button';
    b.disabled=Boolean(prior);
    const optMain=div('vocab-option-main');
    optMain.append(el('span',opt.text,'vocab-option-text'));
    if(prior){
      const microGloss=resolveOptionMicroGloss(opt,task,data.dailyPack?.originalWordArchive||[]);
      if(microGloss)optMain.append(el('span',`≈ ${microGloss}`,'vocab-option-gloss'));
    }
    b.append(el('span',opt.id,'vocab-option-key'),optMain);
    if(prior&&isCorrectOpt)b.append(el('span',"✓ Correct",'vocab-option-badge'));
    else if(prior&&isSelected&&!prior.correct)b.append(el('span',"✗ Your 1st Pick",'vocab-option-badge'));
    b.addEventListener('click',()=>{if(Date.now()<vocabGuardUntil)return;recordChoice(opt.id,false);});
    optionsGrid.append(b);
  }
  box.append(optionsGrid);

  const advanceNext=()=>{
    vocabLookAlikeOpenId=null;
    clearVocabFastAdvance();
    if(activeDelayedItem){
      activeDelayedItem.done=true;
      if(save())render();
      return;
    }
    if(vocabBatchTargetCount&&j.vocabularyIndex+1>=vocabBatchTargetCount&&j.vocabularyIndex+1<tasks.length){
      j.vocabularyIndex=findNextTriageIndex(j.vocabularyIndex+1);
      if(save()){
        notify(`✅ 15-item burst complete (${j.vocabularyIndex}/${tasks.length} total). Progress saved.`);
        vocabBatchTargetCount=Math.min(tasks.length,j.vocabularyIndex+15);
        render();
      }
      return;
    }
    j.vocabularyIndex=findNextTriageIndex(j.vocabularyIndex+1);
    if(save())render();
  };

  if(!prior){
    const footerActions=div('vocab-thumb-bar');
    footerActions.append(
      btn("Unsure, skip this item",()=>recordChoice('',true),'btn secondary'),
      btn("Finish Vocab Early & Next Stage",()=>{if(confirm("There are unfinished vocab items. Save progress and move to the next module?")){j.vocabularyIndex=tasks.length;if(save())render();}},'btn ghost'),
      btn("Pause & Go Home",()=>setPage('home'),'btn ghost')
    );
    box.append(footerActions);
  }else{
    const cdtl=buildCdtlCard(task,prior.selectedOptionId,data.dailyPack?.originalWordArchive||[]);
    const feedbackBox=section(`vocab-feedback-card ${prior.skipped?'is-skipped':prior.correct?'is-correct':'is-wrong'}${_isLeechAmber?' is-leech-amber':''}`);
    const nextLabel=j.vocabularyIndex+1>=tasks.length?"Finish Vocab & Next Stage →":"Next Item →";
    const speakFeedback=async()=>{
      const ex=String(cdtl?.correct?.exampleEn||task.archivedExample||'').trim();
      const targetWord=String(task.target||cdtl?.correct?.expression||'').trim();
      const segs=[targetWord,ex].filter(Boolean);
      if(segs.length){
        await speakNaturalOrDevice(segs[0],segs);
        return;
      }
      speakNaturalOrDevice(task.explanationEn||targetWord);
    };
    const topFbBar=div('vocab-feedback-top-bar');
    const titleWord=String(task.target||'').trim();
    topFbBar.append(
      h('h3',prior.skipped?"Skipped (not counted as mastered)":prior.correct?`✓ Correct${titleWord?` · ${titleWord}`:''}`:`✗ Correct answer: ${titleWord||prior.firstCheck?.correctText||task.correctOptionIds.join('/')}`),
      btn(nextLabel,advanceNext,'btn primary small-btn')
    );
    feedbackBox.append(topFbBar);
    const lookalikes=findLookAlikeWords(task,data.dailyPack?.originalWordArchive||[]);
    if(prior.hypercorrection){
      feedbackBox.append(div('hypercorrection-banner').appendChild(el('span',"⚡ Hypercorrection alert · Take 2s to compare the meaning and confusable below",'tiny')).parentNode);
    }
    if(prior.rtDowngraded){
      feedbackBox.append(el('span',"⏱ Hesitant recall — downgraded",'chip tiny'));
    }
    if(task.target&&data.fsrsState?.[String(task.target).toLowerCase().trim()]){
      const fKey=String(task.target).toLowerCase().trim();
      const fCard=data.fsrsState[fKey];
      const crit=evaluateThreeDayCriterion(fCard);
      const tier=selectDifficultyTierByStability(fCard.s);
      const leechNow=isLeechCard(fCard);
      const metaLine=`FSRS stability ${fCard.s}d · 3-day mastery ${crit.dots} · ${tier.label}${leechNow?" · ⚠️ Leech rescue triggered":''}`;
      feedbackBox.append(p(metaLine,'tiny subtle'));
      if(leechNow){
        const leechBox=div('hypercorrection-banner');
        leechBox.append(
          el('div',`🚑 Leech Rescue (${fCard.lapses} lapses) · Tackle '${task.target}' a fresh way`,'tiny'),
          lines(
            btn("🔄 Reset Difficulty & Fresh Context",()=>{fCard.d=5.0;fCard.lapses=0;fCard.consecutiveMisses=0;fCard.leech=false;pushVocabAudit({type:'leech_reset_or_mute',word:fKey,action:'reset_difficulty'});save();notify(`Reset FSRS difficulty for '${task.target}'—next round will use a fresh context`);render();},'btn ghost small-btn'),
            lookalikes.length?btn("🔍 Compare Confusables",()=>{clearVocabFastAdvance();vocabLookAlikeOpenId=task.id;render();},'btn ghost small-btn'):el('span',''),
            btn("🧊 Park 14d (Keep History)",()=>{const prevParked=fCard.parkedUntil||null;const prevDay=fCard.parkedUntilDay||null;const parked=parkLeechCard(fCard,{cooldownDays:14});Object.assign(fCard,parked);pushVocabAudit({type:'leech_park_14d',word:fKey,parkedUntilDay:parked.parkedUntilDay});save();showFloatingUndoPill(`Parked '${task.target}' for 14d (FSRS history kept)`,()=>{if(prevParked)fCard.parkedUntil=prevParked;else delete fCard.parkedUntil;if(prevDay)fCard.parkedUntilDay=prevDay;else delete fCard.parkedUntilDay;pushVocabAudit({type:'leech_park_undo',word:fKey});save();render();});render();},'btn ghost small-btn')
          )
        );
        feedbackBox.append(leechBox);
      }
    }

    const cleanSense=String(cdtl?.correct?.senseEn||task.targetSense||'').trim();
    const cleanExample=String(cdtl?.correct?.exampleEn||task.archivedExample||'').trim();
    try{const _sab=createVocabStreamABWidget(task,{isWrong:Boolean(!prior.correct||prior.skipped),cleanExample,onPauseAutoAdvance:()=>clearVocabFastAdvance()});if(_sab)feedbackBox.append(_sab);}catch{}
    try{
      const _s1Contrast=resolveContrastSurgeryForItem(task,{stage:'stage1',isWrong:Boolean(!prior.correct||prior.skipped),state:data});
      const _s1Card=renderContrastSurgeryCard(_s1Contrast);
      if(_s1Card)feedbackBox.append(_s1Card);
    }catch{}
    if(prior.correct){
      // Compact, zero-repetition card when user got it right
      if(cleanSense)feedbackBox.append(p(`Meaning: ${cleanSense}`,'subtle'));
      if(cleanExample){
        const exBtn=el('button',`🔊 Example: ${cleanExample}`,'hint vocab-example-play-btn');
        exBtn.type='button';
        exBtn.title="Tap to replay example";
        exBtn.addEventListener('click',()=>speakNaturalOrDevice(cleanExample,[cleanExample],{silentMissing:true}));
        feedbackBox.append(exBtn);
      }
      if(!cleanSense&&!cleanExample&&task.explanationEn)feedbackBox.append(p(task.explanationEn,'small-block'));
    }else{
      if(!prior.skipped)feedbackBox.append(renderGritQuoteBanner('error',j.vocabularyIndex));
      if(prior.selectedText)feedbackBox.append(p(`Your 1st pick: ${prior.selectedOptionId}. ${prior.selectedText}`,'tiny subtle'));
      if(cdtl){
        const compareGrid=div('cdtl-compare-grid');
        const rightCol=div('cdtl-col cdtl-correct');
        rightCol.append(
          el('div',"Target Word & Natural Context",'eyebrow'),
          h('h4',titleWord||cdtl.correct.expression||'Target'),
          cleanSense?p(cleanSense,'tiny'):el('span',''),
          cleanExample?p(`Example: ${cleanExample}`,'hint'):el('span','')
        );
        compareGrid.append(rightCol);
        if(cdtl.chosenDistractor){
          const wrongCol=div('cdtl-col cdtl-distractor');
          wrongCol.append(
            el('div',"Confusable Distractor Comparison",'eyebrow'),
            h('h4',cdtl.chosenDistractor.expression),
            p(cdtl.chosenDistractor.senseEn,'tiny'),
            cdtl.chosenDistractor.exampleEn?p(`Compare context: ${cdtl.chosenDistractor.exampleEn}`,'hint'):el('span','')
          );
          compareGrid.append(wrongCol);
        }
        feedbackBox.append(compareGrid);
        if(cdtl.contrastAnchor)feedbackBox.append(p(cdtl.contrastAnchor,'cdtl-anchor-pill'));
        if(cdtl.chosenDistractor)feedbackBox.append(renderAiReplyWidget("🤖 Ask AI How to Distinguish These Two",()=>askAiContrastWords({target:titleWord||cdtl.correct.expression,distractor:cdtl.chosenDistractor.expression,context:task.prompt})));
      }else if(task.explanationEn){
        feedbackBox.append(p(task.explanationEn,'small-block'));
      }
      try{
        const tri=findConfusableTriplet(task.target||'',task);
        if(tri){
          const triCard=createTripletComparisonCard(tri);
          if(triCard)feedbackBox.append(triCard);
        }
      }catch{}
      if(task.productionPrompt){
        const prodInput=textInput(prior.productionAnswer||'',task.productionPrompt);
        const saveProd=btn("Save Micro-Sentence & Next",()=>{
          prior.productionAnswer=prodInput.value.trim();
          prior.productionAt=new Date().toISOString();
          advanceNext();
        },'btn secondary');
        feedbackBox.append(field("Optional micro-sentence check (typing not required)",prodInput),lines(saveProd));
      }
    }
    const lookAlikeOpen=vocabLookAlikeOpenId===task.id;
    const triggerBlindTapHaptic=()=>{try{if(typeof navigator!=='undefined'&&typeof navigator.vibrate==='function')navigator.vibrate(12);}catch{}};
    const handleBlindTapRating=(rating)=>{
      triggerBlindTapHaptic();
      clearVocabFastAdvance();
      if(task.target){
        const tk=String(task.target).toLowerCase().trim();
        data.fsrsState=data.fsrsState||{};
        const baseFsrs=vocabPreFsrsSnapshot.has(task.id)?vocabPreFsrsSnapshot.get(task.id):data.fsrsState[tk];
        const desiredRetention=data.settings?.desiredRetention??FSRS_SKILL_PRESETS.vocab.desiredRetention;
        data.fsrsState[tk]=scheduleFsrsReview(baseFsrs,rating,{...FSRS_SKILL_PRESETS.vocab,desiredRetention,nowMs:Date.now(),cardKey:tk});
        const stampBlind=(arr)=>{
          const att=(arr||[]).find(r=>r.taskId===task.id&&(!r.packId||r.packId===j.packId));
          if(att){
            att.blindTapRating=rating;
            att.selfRatedAgain=rating===1;
          }
        };
        stampBlind(j.vocabularyAttempts);
        stampBlind(data.vocabularyAttempts);
        pushVocabAudit({type:'blind_tap_override',word:tk,taskId:task.id,rating,origCorrect:Boolean(prior?.correct)});
      }
      if(rating===1&&!task.isDelayedRetry&&!j.vocabularyDelayedQueue.some(x=>x?.task?.originalTaskId===task.id)){
        const retryWrapped=scheduleInSessionDelayedRetry([task],0,task,{delayGap:1}).find(x=>x&&x.isDelayedRetry);
        if(retryWrapped)j.vocabularyDelayedQueue.push({showAtIndex:Math.min(tasks.length,j.vocabularyIndex+10),done:false,task:retryWrapped});
      }
      advanceNext();
    };
    const blindTapBar=div('vocab-blind-tap-bar');
    const againTapBtn=btn('Again',()=>handleBlindTapRating(1),'vocab-blind-tap-btn is-again');
    againTapBtn.setAttribute('data-blind-tap','again');
    const goodTapBtn=btn('Good',()=>handleBlindTapRating(3),'vocab-blind-tap-btn is-good');
    goodTapBtn.setAttribute('data-blind-tap','good');
    blindTapBar.append(againTapBtn,goodTapBtn);
    feedbackBox.append(blindTapBar);
    const stickyBar=div('vocab-sticky-next-bar');
    stickyBar.append(
      btn(nextLabel,advanceNext,'btn primary vocab-next-btn'),
      vocabFastAdvanceTimer?btn("⏸ Pause to Read",()=>{clearVocabFastAdvance();render();},'btn ghost small-btn'):el('span',''),
      task.target?btn("🔊 Pronounce",()=>speakEnglish(task.target),'btn ghost small-btn'):el('span',''),
      task.target?btn("🔍 Lookup",()=>{clearVocabFastAdvance();openAiLexiconDrawer(task.target);},'btn ghost small-btn'):el('span',''),
      lookalikes.length?btn(`${lookAlikeOpen?"Hide Confusables":"🔍 Confusables"} (${lookalikes.length})`,()=>{clearVocabFastAdvance();vocabLookAlikeOpenId=lookAlikeOpen?null:task.id;render();},`btn ghost small-btn${!prior.correct&&!lookAlikeOpen?' is-lookalike-alert':''}`):el('span',''),
      task.target?btn(isVocabMastered(task.target)?"Unmute Word":"✓ Mute Word",()=>{const on=toggleVocabMastered(task.target);save();if(on)showFloatingUndoPill(`Whitelisted '${task.target}' (skipped in vocab drills · still appears in stories/radio/speaking)`,()=>{toggleVocabMastered(task.target);save();render();});else notify(`Removed whitelist mark for '${task.target}'.`);render();},'btn ghost small-btn'):el('span',''),
      btn('🔊 Play',speakFeedback,'btn secondary small-btn')
    );
    feedbackBox.append(stickyBar);
    if(lookalikes.length&&lookAlikeOpen){
      const laPanel=div('vocab-lookalike-panel');
      laPanel.append(el('div',`Confusables · Compare '${task.target}' (highlighted letters show differences)`,'eyebrow'));
      for(const item of lookalikes){
        const row=div('vocab-lookalike-row');
        const wordSpan=el('span','','vocab-lookalike-word');
        for(const seg of highlightLookAlikeDiff(task.target,item.word)){
          wordSpan.append(el('span',seg.text,seg.diff?'vocab-diff-hi':''));
        }
        const meta=div('vocab-lookalike-meta');
        meta.append(wordSpan);
        if(item.gloss)meta.append(el('span',`≈ ${item.gloss}`,'vocab-lookalike-gloss'));
        const speakBtn=btn('🔊',()=>speakEnglish(item.word),'btn ghost small-btn vocab-lookalike-speak');
        speakBtn.setAttribute('aria-label',`Pronounce ${item.word}`);
        row.append(meta,speakBtn);
        laPanel.append(row);
      }
      feedbackBox.append(laPanel);
    }
    box.append(feedbackBox);
  }
  app.append(box);
}
function renderSpellingForge(){
  const j=data.dailyJourney,tasks=Array.isArray(data.dailyPack?.spellingTasks)?data.dailyPack.spellingTasks:[];
  if(!j||journeyStage()!=='spelling'){setPage('home');return;}
  j.spellingIndex=Number.isInteger(j.spellingIndex)?j.spellingIndex:0;
  j.spellingAttempts=Array.isArray(j.spellingAttempts)?j.spellingAttempts:[];
  if(j.spellingIndex>=tasks.length){
    const testedIds=new Set(j.spellingAttempts.filter(r=>!r.skipped&&String(r.firstAnswer||'').trim()).map(r=>r.taskId));
    const skippedIds=new Set(j.spellingAttempts.filter(r=>r.skipped).map(r=>r.taskId));
    const tested=tasks.filter(task=>testedIds.has(task.id)).length;
    const skipped=tasks.filter(task=>!testedIds.has(task.id)&&skippedIds.has(task.id)).length;
    j.completed=(j.completed||[]).filter(x=>x.stage!=='spelling');
    j.completed.push({stage:'spelling',status:skipped?'partial':'completed',count:tested,planned:tasks.length,skipped});
    j.index++;
    if(save())beginJourneyStage();
    return;
  }
  const task=tasks[j.spellingIndex];
  // Legacy V9.0.1 stored firstAnswer and firstCheck, but forgot firstSubmittedAt.
  // Rehydrate that first submission instead of resetting the screen to blank.
  const prior=findExistingSpellingAttempt(j.spellingAttempts,task.id);
  app.append(renderJourneyFlowRibbon('spelling'));
  const box=section('transfer-challenge');
  const _spTrack=String(task.knowledgeTrack||task.knowledge_track||'vocab').toLowerCase();
  const _spIsStreamA=_spTrack!=='vocab';
  box.append(h('h1',`Spelling · Item ${j.spellingIndex+1} / ${tasks.length}`));
  if(tasks.length>15){
    const spBurst=computeBurstProgress(j.spellingIndex||0,tasks.length,10);
    const spStrip=div('yd-vocab-burst-strip yd-spelling-burst-strip');
    spStrip.append(el('span',`🔥 ${spBurst.label} · ${spBurst.doneInBurst}/${spBurst.burstSize} (${spBurst.remainingTotal} left)`,'tiny subtle'));
    spStrip.append(btn('⏸ Pause & Save',()=>{
      try{
        const cp=saveMidStageCheckpoint({packId:j.packId||data.dailyPack?.packId||'',stage:'spelling',itemIndex:j.spellingIndex||0,completedCount:(j.spellingAttempts||[]).length,totalItems:tasks.length});
        if(cp.saved&&data.uncappedDebtState)data.uncappedDebtState.checkpointSaves=(data.uncappedDebtState.checkpointSaves||0)+1;
      }catch{}
      if(save()){notify(`Progress saved at item ${j.spellingIndex+1}/${tasks.length}. Resume anytime.`);setPage('home');}
    },'btn ghost small-btn'));
    box.append(spStrip);
  }
  if(_spIsStreamA){
    const _spPillRow=div('vocab-kind-row');
    _spPillRow.append(el('span',`PRECISION FORGE · ${_spTrack.toUpperCase()}`,`vocab-kind-pill is-track-${_spTrack}`));
    if(task.atomic_code)_spPillRow.append(el('span',task.atomic_code,'vocab-kind-pill is-atomic-code'));
    box.append(_spPillRow);
  }
  const clue=englishSpellingCue(task);
  if(clue.meaningClue && clue.sentenceCloze){
    const clueBox=div('spelling-clue-box');
    clueBox.append(el('p',clue.meaningClue,'spelling-clue-text'));
    const sentCard=div('spelling-sentence-card');
    
    const sentP=el('p','','spelling-sentence-text');
    clue.sentenceCloze.split(/(_{3,})/).forEach(seg=>{
      if(/^_{3,}$/.test(seg)) sentP.append(el('span','_____','spelling-blank-slot'));
      else if(seg) sentP.append(document.createTextNode(seg));
    });
    sentCard.append(sentP);
    box.append(clueBox,sentCard);
  }else if(clue.sentenceCloze){
    const sentCard=div('spelling-sentence-card');
    
    const sentP=el('p','','spelling-sentence-text');
    clue.sentenceCloze.split(/(_{3,})/).forEach(seg=>{
      if(/^_{3,}$/.test(seg)) sentP.append(el('span','_____','spelling-blank-slot'));
      else if(seg) sentP.append(document.createTextNode(seg));
    });
    sentCard.append(sentP);
    box.append(sentCard);
  }else{
    const clueBox=div('spelling-clue-box');
    clueBox.append(h('h2',clue.prompt));
    box.append(clueBox);
  }
  if(clue.phraseClue){
    const pClue=div('spelling-phrase-clue');
    pClue.textContent=`🧩 ${clue.phraseClue}`;
    box.append(pClue);
  }
  const spellPaperBadge=createPaperExposureBadge(findPaperExposureForItem(data,task));
  if(spellPaperBadge)box.append(spellPaperBadge);
  try{const _spMiss=createSpellingMissesPill(j.spellingAttempts||[]);if(_spMiss)box.append(_spMiss);}catch{}
  const spellStreamBtn=createStreamAQueueButton(data,{id:task.id,term:task.target||task.word||'',kind:'spelling',note:clue.meaningClue||'',source:'spelling_forge'},{onChange:r=>{save();notify(r.queued?`Added '${task.target||''}' to tonight's Stream A (${r.count} total).`:`Removed from Stream A (${r.count} left).`);}});
  if(clue.audioText)box.append(lines(btn(clue.audioLabel,()=>speakEnglish(clue.audioText),'btn secondary'),spellStreamBtn||el('span','')));
  else if(spellStreamBtn)box.append(lines(spellStreamBtn));
  const advance=message=>{
    j.spellingIndex++;
    if(save()){render();if(message)notify(message);}
  };
  const audioOnlyOn=Boolean(data.settings?.spellingAudioOnly);
  if(clue.audioText){
    const blindToggle=btn(audioOnlyOn?"🎧 Blind Dictation: On (tap card to peek)":"🎧 Enable Blind Dictation (hide cue)",()=>{data.settings={...(data.settings||{}),spellingAudioOnly:!audioOnlyOn};if(save())render();},audioOnlyOn?'btn primary small-btn':'btn ghost small-btn');
    box.append(lines(blindToggle));
    if(audioOnlyOn&&!prior){box.querySelectorAll('.spelling-clue-box,.spelling-sentence-card').forEach(node=>{node.classList.add('p1-blind-hidden');node.addEventListener('click',()=>{node.classList.toggle('is-peeking');});});}
  }
  if(!prior){
    let currentSpellingHintUsed=false;
    const _hintLadder=createSpellingHintLadderBar(task.target,{onSpeak:w=>speakEnglish(w),onHintUsed:()=>{currentSpellingHintUsed=true;}});
    if(_hintLadder)box.append(_hintLadder);
    const input=textInput('',"Type English spelling independently");
    input.autocomplete='off';input.autocorrect='off';input.autocapitalize='none';input.spellcheck=false;
    input.classList.add('answer-input');focusForMobile(input);
    const _slotBoard=createLiveSpellingSlotBoard(task.target,{initialTyped:''});
    if(_slotBoard){
      box.append(_slotBoard);
      let _prevLen=0;
      input.addEventListener('input',()=>{
        const val=input.value||'';
        _slotBoard.updateSlots(val,{streak:ydSpellingStreak});
        if(val.length>_prevLen){
          const idx=val.length-1;
          const ok=String(task.target||'')[idx]?.toLowerCase()===val[idx]?.toLowerCase();
          const sfxOn=data?.settings?.soundFeedback!==false;
          if(ok)tactileSynth.tick(sfxOn);else tactileSynth.error(sfxOn);
        }
        _prevLen=val.length;
      });
    }
    const submit=(answer,inputMode='free_text')=>{
      const attempt=createSpellingFirstAttempt(task,answer,{packId:j.packId,sessionId:j.id,inputMode});
      if(!attempt){notify("Enter your spelling first.");return;}
      attempt.usedHint=Boolean(currentSpellingHintUsed);
      const passed=spellingPassed(attempt.firstCheck);
      if(!passed){
        attempt.errorCause=classifyErrorCause({expected:task.target||'',actual:String(answer||'').trim()});
      }
      if(task.target){
        const tk=String(task.target).toLowerCase().trim();
        data.fsrsState=data.fsrsState||{};
        const spRating=passed?(currentSpellingHintUsed?2:3):1;
        data.fsrsState[tk]=scheduleFsrsReview(data.fsrsState[tk],spRating,{...FSRS_SKILL_PRESETS.vocab,desiredRetention:data.settings?.desiredRetention??FSRS_SKILL_PRESETS.vocab.desiredRetention,nowMs:Date.now(),cardKey:tk});
      }
      j.spellingAttempts.push(attempt);
      // Save answer and progress index atomically, preserving the real first response.
      if(passed){ydSpellingStreak++;j.spellingIndex++;}else{ydSpellingStreak=0;}
      if(save()){
        render();
        const sfxOn=data?.settings?.soundFeedback!==false;
        if(passed)tactileSynth.wordClear(ydSpellingStreak,sfxOn);else tactileSynth.error(sfxOn);
        playFeedbackTone(passed?'correct':'wrong',{enabled:sfxOn});notify(passed?(ydSpellingStreak>=2?`🔥 ${ydSpellingStreak}x streak! First spelling saved—next item.`:"First spelling saved—moving to next item."):"First attempt saved—review the correction and retry.");
      }
    };
    input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();submit(input.value);}});
    box.append(btn(spellingTouchMode?"Switch to Keyboard":"Switch to Letter Tiles",
      ()=>{spellingTouchMode=!spellingTouchMode;render();},'btn ghost'));
    if(spellingTouchMode)box.append(touchSpellingInput('',submit,val=>{if(_slotBoard)_slotBoard.updateSlots(val,{streak:ydSpellingStreak});}));
    else box.append(field("Your first spelling",input),btn("Submit Spelling",()=>submit(input.value),'btn primary'));
    box.append(btn("Skip Item (Keep Untested)",()=>{
      j.spellingAttempts.push({id:`spelling:skip:${task.id}:${Date.now()}`,taskId:task.id,
        packId:j.packId,sessionId:j.id,target:task.target,promptMode:task.promptMode,
        firstAnswer:'',firstCheck:{status:'unassessed'},inputMode:'free_text',
        skipped:true,completedAt:new Date().toISOString()});
      advance("Item skipped (not marked right or wrong).");
    },'btn ghost'));
  }else{
    box.append(p(`1st result: ${spellingPassed(prior.firstCheck)?"Logged":"Needs Correction"} · ${prior.firstCheck?.errorType||''}`,'hint'),
      p(`Your 1st spelling: ${prior.firstAnswer}`,'small-block'),
      p(`Reference answer: ${task.target}`,'small-block'));
    if(!spellingPassed(prior.firstCheck)){const _diffPanel=createSpellingDiffPanel(prior.firstAnswer,task.target);if(_diffPanel)box.append(_diffPanel);}
    let _s2CardShown=false;
    try{
      const _s2Contrast=resolveContrastSurgeryForItem(task,{stage:'stage2',userAnswer:prior.firstAnswer||'',isWrong:Boolean(prior.firstCheck&&prior.firstCheck.status!=='exact'),state:data});
      const _s2Card=renderContrastSurgeryCard(_s2Contrast);
      if(_s2Card){box.append(_s2Card);_s2CardShown=true;}
    }catch{}
    const _famCard=createWordFamilyCard(task.target);if(_famCard)box.append(_famCard);
    if(!spellingPassed(prior.firstCheck)&&!prior.retrySubmittedAt){
      const input=textInput(prior.retryAnswer||'',"Spell it again without looking");
      input.autocomplete='off';input.autocorrect='off';input.autocapitalize='none';input.spellcheck=false;input.enterKeyHint='done';
      input.classList.add('answer-input');focusForMobile(input);
      const submitRetry=(answer,inputMode='free_text')=>{
        const value=String(answer||'').trim();if(!value){notify("Enter your retry spelling first.");return;}
        prior.retryAnswer=value;
        prior.retryCheck=compareSpellingAnswer(value,task.target);
        prior.retrySubmittedAt=new Date().toISOString();
        prior.inputModeRetry=inputMode;
        prior.completedAt=prior.retrySubmittedAt;
        advance(spellingPassed(prior.retryCheck)?"Retry spelling saved—moving to next item.":"Retry logged; scheduled for follow-up review.");
      };
      input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();submitRetry(input.value);}});
      box.append(btn(spellingTouchMode?"Switch to Keyboard":"Switch to Letter Tiles",
        ()=>{spellingTouchMode=!spellingTouchMode;render();},'btn ghost'));
      if(spellingTouchMode)box.append(touchSpellingInput(prior.retryAnswer||'',submitRetry));
      else box.append(field("Corrected spelling",input),btn("Save Corrected Spelling",()=>submitRetry(input.value),'btn primary'));
      box.append(btn("Skip Retry & Next (Keep 1st Miss)",
        ()=>{prior.reviewDeferred=true;advance("First miss preserved (not marked skipped).");},'btn ghost'));
    }else{
      if(prior.retrySubmittedAt)box.append(p(`Retry answer: ${prior.retryAnswer||"Not entered"} · ${prior.retryCheck?.status||"Unassessed"}`,'hint'));
      if(!_s2CardShown&&_spIsStreamA&&(task.fixCue||task.sideBySideSurgery?.fixCue)){
        const _spSurgBox=div('spelling-clue-box is-surgery-feedback');
        _spSurgBox.append(el('p',`Fix cue: ${task.fixCue||task.sideBySideSurgery?.fixCue}`,'hint'));
        box.append(_spSurgBox);
      }
      box.append(btn("Next Item (1st Attempt Saved)",
        ()=>advance("Previous first attempt preserved."),'btn primary'));
    }
  }
  app.append(box);
}
function transferTasks(){return Array.isArray(data.dailyPack?.transferTasks)?data.dailyPack.transferTasks:[];}
function transferIndexValue(j,tasks=transferTasks()){
  const raw=Number(j?.transferIndex);
  if(!Number.isInteger(raw)||raw<0)return 0;
  return Math.min(raw,tasks.length);
}
function transferTask(){const j=data.dailyJourney,tasks=transferTasks(),index=Number(j?.transferIndex);if(!Number.isInteger(index)||index<0||index>=tasks.length)return null;return tasks[index]||null;}
function journeyTransferAttemptsForReport(j){
  const tasks=transferTasks();
  const rows=mergeTransferAttempts(j?.transferAttempts||[],(data.transferAttempts||[]).filter(attempt=>inferredWeaknesses().some(weakness=>weakness.id===attempt.weaknessId&&(!weakness.sourceId||weakness.sourceId===j?.packId))));
  return rows.map(row=>{const task=tasks.find(item=>item.id===row.taskId);return normalizeTransferAttempt({...row,packId:row.packId||j?.packId,journeyId:row.journeyId||j?.id,taskType:row.taskType||task?.taskType,prompt:row.prompt||task?.prompt,referenceAnswer:row.referenceAnswer||task?.referenceAnswer,targetExpression:row.targetExpression||task?.targetExpression,examSource:row.examSource||task?.examSource,examType:row.examType||task?.examType,testNumber:row.testNumber||task?.testNumber,skill:row.skill||task?.skill,questionId:row.questionId||task?.questionId,questionNumbers:row.questionNumbers||task?.questionNumbers,questionType:row.questionType||task?.questionType,answerConstraints:row.answerConstraints||task?.answerConstraints,sourcePage:row.sourcePage||task?.sourcePage,isAuthenticIelts:row.isAuthenticIelts||task?.isAuthenticIelts});});
}
function journeyReadingMarksForReport(j,readingIds){
  const packId=j?.packId||data.dailyPack?.packId||null;
  return (data.readingMarks||[]).filter(mark=>{
    if(!mark)return false;
    if(readingIds&&readingIds.has(mark.readingId))return true;
    if(packId&&mark.packId&&mark.packId===packId)return true;
    return false;
  });
}
function finishTransferStage(j,tasks,{status}={}){
  const skipped=new Set(Array.isArray(j.transferSkippedTaskIds)?j.transferSkippedTaskIds:[]);
  const attempts=Array.isArray(j.transferAttempts)?j.transferAttempts:[];
  const resolved=status||(!tasks.length?'skipped':skipped.size?'partial':'completed');
  j.completed=(j.completed||[]).filter(row=>row.stage!=='transfer');
  j.completed.push({stage:'transfer',status:resolved,count:attempts.length,planned:tasks.length,skipped:skipped.size});
  j.transferIndex=tasks.length;j.transferRunning=false;j.transferLastTick=null;j.index=Math.min(Number(j.index||0)+1,j.steps.length);
}
function advanceTransferTask({action='next',rating=null}={}){
  const j=data.dailyJourney,tasks=transferTasks();
  if(!j||journeyStage()!=='transfer'){notify("No transfer module available to advance.");return false;}
  if(!tasks.length){finishTransferStage(j,tasks,{status:'skipped'});if(!save())return false;beginJourneyStage();return true;}
  const index=transferIndexValue(j,tasks);j.transferIndex=index;
  if(index>=tasks.length){finishTransferStage(j,tasks);if(!save())return false;beginJourneyStage();return true;}
  if(recordingController?.recorder?.state==='recording'){
    if(typeof confirm==='function'&&!confirm("Recording not saved yet. Skipping will stop and save it first. Continue?"))return false;
    stopActiveRecording({renderAfter:false});
  }
  if(action==='skip'){
    j.transferSkippedTaskIds=[...(j.transferSkippedTaskIds||[]),tasks[index].id].filter((id,pos,all)=>all.indexOf(id)===pos);
    j.transferAttempts=mergeTransferAttempts(j.transferAttempts||[],[normalizeTransferAttempt({id:`transfer-skip:${j.id}:${tasks[index].id}`,packId:j.packId,journeyId:j.id,taskId:tasks[index].id,taskType:tasks[index].taskType,prompt:tasks[index].prompt,skipped:true,status:'skipped',at:new Date().toISOString(),evidenceType:'skipped'})]);
  }else if(action==='rate'){
    const row=j.transferAttempts?.at(-1);if(row&&rating)row.rating=rating;
  }
  j.transferIndex=index+1;j.transferState=null;j.transferDraft='';j.transferPromptUsed=false;j.transferLastTick=null;
  if(j.transferIndex>=tasks.length){finishTransferStage(j,tasks);if(!save())return false;beginJourneyStage();return true;}
  j.transferRunning=true;j.transferLastTick=Date.now();if(!save())return false;render();return true;
}
function recoverCurrentJourney(){
  const j=data.dailyJourney;
  if(!j){page='home';render();return;}
  const transferStepIdx=Array.isArray(j.steps)?j.steps.indexOf('transfer'):-1;
  if(j.steps?.[j.index]==='transfer'||(page==='transfer'&&transferStepIdx>=0)){
    if(transferStepIdx>=0&&j.steps?.[j.index]!=='transfer')j.index=transferStepIdx;
    const tasks=transferTasks();
    if(!tasks.length){page='home';render();return;}
    j.transferIndex=Math.min(Math.max(0,transferIndexValue(j,tasks)),Math.max(0,tasks.length-1));
    j.transferDraft=String(j.transferDraft||'');j.transferState=null;j.transferPromptUsed=false;j.transferRunning=true;j.transferLastTick=Date.now();
    save();
    page='transfer';render();return;
  }
  page='home';render();
}
function accrueTransfer({allowHiddenFlush=false}={}){const j=data.dailyJourney;if(!j||journeyStage()!=='transfer'||!j.transferRunning||page!=='transfer')return;const now=Date.now(),from=j.transferLastTick||now;if(allowHiddenFlush||!document.hidden){j.transferMs=Math.max(0,Number(j.transferMs)||0)+computeSafeTickDeltaMs(from,now,5000);j.transferActiveByDay=addActiveInterval(j.transferActiveByDay,from,now,5000);}j.transferLastTick=now;}
function syncTransferRecordingStatus(taskId){
  if(!taskId)return;
  const ids=data.dailyJourney?.transferRecordingIds?.[taskId]||[];
  const pill=document.querySelector(`[data-transfer-recording-status="${(typeof CSS!=='undefined'&&CSS.escape?CSS.escape(taskId):String(taskId).replace(/"/g,'\\"'))}"]`);
  if(pill){
    pill.className='recording-attach-pill '+(ids.length?'is-attached':'is-empty');
    pill.textContent=ids.length?`✅ Attached ${ids.length} speaking recording(s) · Submitting saves both notes and audio`:"🎙️ No speaking recording saved yet (record above or submit text notes)";
  }
  const submitBtn=document.querySelector(`[data-transfer-submit-btn="${(typeof CSS!=='undefined'&&CSS.escape?CSS.escape(taskId):String(taskId).replace(/"/g,'\\"'))}"]`);
  if(submitBtn)submitBtn.textContent=ids.length?"Submit Attempt (With Audio)":"Submit Attempt";
}
function submitTransfer(answer){const j=data.dailyJourney,task=transferTask();if(!j||!task||j.transferState==='revealed')return;if(recordingController?.recorder?.state==='recording'){stopActiveRecording();notify("Stopped and saved your recording—confirm it saved, then tap 'Submit Attempt' again.");return;}accrueTransfer();const submittedAt=new Date().toISOString();j.transferDraft=String(answer||'');j.transferState='revealed';const recIds=j.transferRecordingIds?.[task.id]||[];const auto=task.acceptedAnswers?.length?compareAnswer(j.transferDraft,task.referenceAnswer,{accepted:task.acceptedAnswers}):{status:'unassessed',message:"Open responses aren't auto-graded; compare yours with the reference."};const row=normalizeTransferAttempt({id:`transfer-attempt-${Date.now()}`,packId:j.packId,journeyId:j.id,taskId:task.id,taskType:task.taskType,prompt:task.prompt,targetExpression:task.targetExpression,examSource:task.examSource,examType:task.examType,testNumber:task.testNumber,skill:task.skill,questionId:task.questionId,questionNumbers:task.questionNumbers,questionType:task.questionType,answerConstraints:task.answerConstraints,sourcePage:task.sourcePage,isAuthenticIelts:task.isAuthenticIelts,practiceRole:task.practiceRole,reviewId:task.reviewId,reviewOf:task.reviewOf,previousReportId:task.previousReportId,previousAttemptId:task.previousAttemptId,previousDate:task.previousDate,previousStatus:task.previousStatus,weaknessType:task.weaknessType,reviewRound:task.reviewRound,reviewInstruction:task.reviewInstruction,referenceAnswer:task.referenceAnswer,firstAnswer:j.transferDraft,firstSubmittedAt:submittedAt,hintUsed:Boolean(j.transferPromptUsed),referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:submittedAt,autoCheck:auto,recordingIds:recIds,at:submittedAt,rating:null,retryAnswer:'',evidenceType:j.transferPromptUsed?'prompted':'independent_recall'});j.transferAttempts=mergeTransferAttempts(j.transferAttempts||[],[row]);if(Array.isArray(data.deferredSpeaking)){data.deferredSpeaking.forEach(d=>{if(d&&d.taskId===task.id&&d.status==='deferred_speaking'){d.status='completed';d.completedAt=submittedAt;}});}if(save()){if(recIds.length&&j.transferDraft.trim())notify(`Attempt submitted: text notes + ${recIds.length} speaking recording(s) saved.`);else if(recIds.length)notify(`Attempt submitted: ${recIds.length} speaking recording(s) saved.`);else notify("Text attempt submitted (no audio attached).");render();}}
function showTransferAnswer(){const j=data.dailyJourney;if(!j||j.transferState!=='revealed')return;const row=j.transferAttempts.at(-1);if(!row)return;row.referenceViewed=true;row.referenceViewedAt=new Date().toISOString();row.referenceAnswer=row.referenceAnswer||transferTask()?.referenceAnswer||null;save();render();}
function selfCorrectTransfer(answer){const j=data.dailyJourney;if(!j||j.transferState!=='revealed')return;const row=j.transferAttempts.at(-1);if(!row)return;const value=String(answer||'');row.retryAnswer=value;row.retrySubmittedAt=value.trim()?new Date().toISOString():null;if(save())render();}
function rateTransfer(rating){const j=data.dailyJourney;if(!j||j.transferState!=='revealed')return;advanceTransferTask({action:'rate',rating});}
function readingQuestionsFor(reading){return Array.isArray(reading?.questions)?reading.questions:[];}
function readingCheckState(reading){return (data.readingChecks||[]).find(check=>check.readingId===reading.id)||null;}
function readingCheckNextIndex(state,questions){const attempted=new Set((state?.answers||[]).map(answer=>answer.questionId));const nextUnattempted=questions.findIndex(question=>!attempted.has(question.id));if(nextUnattempted>=0)return nextUnattempted;if(state?.status==='partial'){const skipped=(state?.answers||[]).find(answer=>answer.skipped);if(skipped){const index=questions.findIndex(question=>question.id===skipped.questionId);if(index>=0)return index;}}return -1;}
function startReadingCheck(reading){const prior=readingCheckState(reading);const questions=readingQuestionsFor(reading);const state=prior&&prior.status==='partial'?{...prior,status:'in_progress',index:Math.max(0,readingCheckNextIndex(prior,questions))}:{id:`reading-check:${reading.id}`,readingId:reading.id,status:'in_progress',index:0,answers:[],events:[],startedAt:new Date().toISOString()};data.readingChecks=[...(data.readingChecks||[]).filter(check=>check.readingId!==reading.id),state];if(save())render();}
function submitReadingCheck(reading,answer,{skipped=false}={}){const questions=readingQuestionsFor(reading),state=readingCheckState(reading);if(!state||state.status!=='in_progress')return;const question=questions[state.index];if(!question)return;const raw=String(answer||'').trim();if(!raw&&!skipped){notify("Enter an answer or explicitly tap Skip.");return;}const _radioTypes=['choice','true_false_not_given','yes_no_not_given','matching_headings','matching_information','matching_features'];const _effOpts=(Array.isArray(question.options)&&question.options.length)?question.options:(question.type==='true_false_not_given'?['True','False','Not Given']:question.type==='yes_no_not_given'?['Yes','No','Not Given']:[]);const auto=skipped?{status:'unassessed',message:"Item skipped."}:(_radioTypes.includes(question.type)&&_effOpts.length&&question.answer?compareReadingChoice(raw,question.answer,_effOpts):(question.type!=='open'&&question.answer?compareAnswer(raw,question.answer,{accepted:question.acceptedAnswers||[]}):{status:'unassessed'}));const event={questionId:question.id,answer:raw,skipped,autoCheck:auto,at:new Date().toISOString(),questionType:question.questionType||question.type,answerConstraints:question.answerConstraints||null};state.events=[...(state.events||[]),event];const existing=state.answers.findIndex(item=>item.questionId===question.id);if(existing>=0)state.answers[existing]={...state.answers[existing],...event,original_skip:state.answers[existing].skipped||false};else state.answers.push(event);const unanswered=questions.filter(item=>!state.answers.some(answer=>answer.questionId===item.id&&!answer.skipped));const allAnswered=questions.every(item=>state.answers.some(answer=>answer.questionId===item.id));const next=readingCheckNextIndex(state,questions);if(next<0||(allAnswered&&skipped)){state.status=state.answers.some(item=>item.skipped)?'partial':'completed';state.completedAt=new Date().toISOString();state.index=questions.length;}else{state.status='in_progress';state.index=next;}if(state.status==='completed'&&data.dailyJourney?.readingPartialIds?.includes(reading.id)){const j=data.dailyJourney;j.readingPartialIds=j.readingPartialIds.filter(id=>id!==reading.id);const stage=(j.completed||[]).find(x=>x.stage==='reading');if(stage){stage.partial_count=j.readingPartialIds.length;if(!j.readingPartialIds.length)stage.status='completed';}}if(save())render();}
function renderReadingCheck(reading){const questions=readingQuestionsFor(reading);if(!questions.length)return null;const box=section('reading-check-panel');const state=readingCheckState(reading);box.append(h('h2','Reading Check'));if(!state){box.append(btn('Start Quiz',()=>startReadingCheck(reading),'btn secondary'));return box;}if(state.status==='completed'){const correct=state.answers.filter(answer=>answer.autoCheck?.status==='correct').length;box.append(p(`Quick check complete: ${state.answers.length} items, ${correct} auto-graded correct; open responses kept for self-comparison.`,'success'));return box;}if(state.status==='partial')box.append(p("Quick check partially done; you can continue remaining items.",'hint'));const question=questions[state.index];if(!question){if(state.status==='partial')box.append(btn('Resume Quiz',()=>startReadingCheck(reading),'btn primary'));return box;}box.append(p(`Item ${state.index+1} / ${questions.length} · ${question.questionType||question.type}`,'tiny'),h('h3',question.prompt));const radioType=['choice','true_false_not_given','yes_no_not_given','matching_headings','matching_information','matching_features'].includes(question.type);if(radioType){const options=(Array.isArray(question.options)&&question.options.length)?question.options:(question.type==='true_false_not_given'?['True','False','Not Given']:question.type==='yes_no_not_given'?['Yes','No','Not Given']:[]);if(options.length){const choices=div('setup-options');const savedDraft=(readingQuestionReturnState&&readingQuestionReturnState.readingId===reading.id&&readingQuestionReturnState.questionIndex===state.index)?String(readingQuestionReturnState.draft||''):'';options.forEach(option=>{const label=el('label');const radio=el('input');radio.type='radio';radio.name=`reading-${reading.id}`;radio.value=option;if(savedDraft&&savedDraft===option)radio.checked=true;label.append(radio,el('span',option));choices.append(label);});box.append(choices,btn('Submit',()=>{const selected=box.querySelector('input[type=radio]:checked');submitReadingCheck(reading,selected?.value||'');},'btn primary'));}else{const input=textInput('',"Enter matching answer");box.append(field("Your answer",input),btn('Submit',()=>submitReadingCheck(reading,input.value),'btn primary'));}}else{const savedDraft=(readingQuestionReturnState&&readingQuestionReturnState.readingId===reading.id&&readingQuestionReturnState.questionIndex===state.index)?String(readingQuestionReturnState.draft||''):'';const input=textarea(savedDraft,"Type your answer in English…");input.classList.add('answer-input');box.append(field("Your response",input),btn(question.type==='open'?'Submit Answer':'Submit',()=>submitReadingCheck(reading,input.value),'btn primary'));}box.append(lines(btn("📖 Check Passage Evidence",()=>{const curDraft=box.querySelector('textarea,input[type=text]')?.value||box.querySelector('input[type=radio]:checked')?.value||'';readingQuestionReturnState={readingId:reading.id,questionIndex:state.index,draft:curDraft};readingFlashParagraphIndex=0;const art=document.getElementById('reading-article');if(art)art.scrollIntoView({behavior:preferredScrollBehavior(),block:'start'});render();},'btn secondary small-btn'),btn('Skip',()=>submitReadingCheck(reading,'',{skipped:true}),'btn ghost')));return box;}
function renderTransferRecovery(message){
  const box=section('panel error-state');
  box.append(el('div',"TRANSFER RECOVERY",'eyebrow'),h('h1',"Unable to display the current item"),p(message,'subtle'),p("Existing study records and recordings will not be deleted.",'hint'));
  box.append(lines(btn('Back to Overview',()=>{page='home';render();},'btn primary'),btn('Resume Session',recoverCurrentJourney,'btn secondary')));app.append(box);
}
function renderTransferChallenge(){
  const j=data.dailyJourney,tasks=transferTasks(),task=transferTask();if(!j||journeyStage()!=='transfer'){setPage('home');return;}
  if(!task){if(transferIndexValue(j,tasks)>=tasks.length){advanceTransferTask({action:'boundary'});return;}return renderTransferRecovery("Current transfer item not found; no completion recorded.");}
  j.transferDraft=String(j.transferDraft||'');const taskType=task.taskType||'general_transfer';const inputMode=resolveTaskInputMode(task);j.transferLastTick=j.transferLastTick||Date.now();const box=section('transfer-challenge');
  box.append(renderJourneyFlowRibbon('transfer'),h('h1',taskType==='exit_ticket'?"Exit Ticket · End-of-Session Check":taskType==='writing'?'Writing Practice':taskType==='grammar'?'Grammar Transformation':taskType==='speaking'||taskType==='reading_to_speaking'?'IELTS Speaking Practice':"Transfer to a New Context"),p(`Item ${Number(j.transferIndex)+1} / ${transferTasks().length} · Active ${fmtTime(journeyElapsedMs())}`,'tiny'));
  if(tasks.length>8){
    const trBurst=computeBurstProgress(Number(j.transferIndex)||0,tasks.length,5);
    const trStrip=div('yd-vocab-burst-strip yd-transfer-burst-strip');
    trStrip.append(el('span',`🔥 ${trBurst.label} · ${trBurst.doneInBurst}/${trBurst.burstSize} (${trBurst.remainingTotal} left)`,'tiny subtle'));
    trStrip.append(btn('⏸ Pause & Save',()=>{
      try{
        const cp=saveMidStageCheckpoint({packId:j.packId||data.dailyPack?.packId||'',stage:'transfer',itemIndex:Number(j.transferIndex)||0,completedCount:(j.transferAttempts||[]).length,totalItems:tasks.length});
        if(cp.saved&&data.uncappedDebtState)data.uncappedDebtState.checkpointSaves=(data.uncappedDebtState.checkpointSaves||0)+1;
      }catch{}
      if(save()){notify(`Progress saved at item ${Number(j.transferIndex)+1}/${tasks.length}. Resume anytime.`);setPage('home');}
    },'btn ghost small-btn'));
    box.append(trStrip);
  }
  const trace=sourcePanel(task);if(trace)box.append(trace);const prompt=section('panel');if(task.dialogueScenarioId)prompt.append(p(`Scenario dialogue · Round ${task.dialogueRound||j.transferIndex+1}`,'question-label'));prompt.append(h('h2',task.prompt));if(task.audioUrl)prompt.append(audioControls(task.audioUrl));if(task.practiceRole==='review'){const evidence=task.previousDate||task.previousReportId||task.previousAttemptId?`Prior date: ${task.previousDate||"Not recorded"} · Original: ${task.reviewOf||task.previousAttemptId||"Not recorded"} · Status: ${task.previousStatus||"Prior evidence pending verification"}`:"Prior evidence pending verification";prompt.append(p(`Re-test | ${evidence}`,'hint'),p(`Goal: ${task.reviewInstruction||"Retrieve independently in a fresh scenario with real evidence."}`,'subtle'));}
  if(j.transferState!=='revealed'){
    const input=textarea(j.transferDraft||'',taskType==='writing'?"Writing draft (optional 80–100 words)…":taskType==='grammar'?"Complete the grammar rewrite independently…":"Answer in English (text optional; record audio for speaking)…");input.classList.add('answer-input');focusForMobile(input);input.addEventListener('input',()=>{j.transferDraft=input.value;scheduleDraftSave();});
    if(inputMode==='speaking'||inputMode==='both'){try{const _cueCard=createThreeAnchorCueCard(getTransferThreeAnchorCue(task));if(_cueCard)prompt.append(_cueCard);}catch{}}
    try{attachLiveGrammarScanner(input,prompt);}catch{}
    const sfText=formatTransferStarterFrame(task);if(sfText){const sfRow=el('div','','inline-actions');sfRow.append(el('span',`Starter frame: ${sfText}`,'tiny'),btn("💡 Insert Starter Frame",()=>{input.value=sfText;j.transferDraft=sfText;input.dispatchEvent(new Event('input',{bubbles:true}));scheduleDraftSave();input.focus();},'btn ghost small-btn'));prompt.append(sfRow);}
    if(taskType==='writing'){const _wcOf=v=>v.trim()?v.trim().split(/\s+/).length:0;const _initWc=_wcOf(j.transferDraft||'');const count=el('div',`Word count: ${_initWc} · Target 80–100 words`,'tiny yd-word-count-pill'+(_initWc>=80&&_initWc<=120?' is-in-range':''));input.addEventListener('input',()=>{const n=_wcOf(input.value);count.textContent=`Word count: ${n} · Target 80–100 words`;count.classList.toggle('is-in-range',n>=80&&n<=120);});prompt.append(count);try{attachWritingGoalAndRegisterBar(input,prompt);}catch{}try{attachStreamABWritingSurgery(input,prompt,{onApply:(nextVal)=>{j.transferDraft=nextVal;scheduleDraftSave();}});}catch{}}
    const weakness=inferredWeaknesses().find(row=>row.id===`weakness:transfer:${task.id}`)||makeWeakness({id:`weakness:transfer:${task.id}`,...normalizeSourceMeta(task),taskType,targetExpression:task.targetExpression||'',contexts:task.contexts});if(inputMode==='speaking'||inputMode==='both')prompt.append(renderRecordingControls({weaknessId:weakness.id,taskId:task.id,attemptId:`journey:${j.id}:${task.id}`,role:'original',onSaved:row=>{j.transferRecordingIds={...(j.transferRecordingIds||{}),[task.id]:[...new Set([...(j.transferRecordingIds?.[task.id]||[]),row.id]) ]};save();}}));
    const actions=[btn(j.transferPromptUsed?'Show Hint Again':'Show Hint',()=>{j.transferPromptUsed=true;save();render();},'btn ghost')];if(inputMode==='speaking'||inputMode==='both'){actions.push(btn("Save Recording & Submit Attempt",()=>submitTransferRecordingOnly(), 'btn secondary'),btn("🌙 Speak Later",()=>{data.deferredSpeaking=[...(Array.isArray(data.deferredSpeaking)?data.deferredSpeaking:[]).filter(x=>x.taskId!==task.id),{id:`defer:${task.id}`,packId:j.packId,taskId:task.id,page:'transfer',title:task.prompt?.slice(0,36)||"Speaking Retell",estimatedMin:1,status:'deferred_speaking',createdAt:new Date().toISOString()}];save();notify("Saved as 'Speak Later' (not counted as a miss or completion). Resume from Home tonight.");advanceTransferTask({action:'skip'});},'btn ghost'));}if(taskType==='writing')actions.push(
      btn("Save Draft",()=>{j.transferDraft=input.value;if(save())notify("Writing draft saved.");},'btn secondary'),
      btn("🧩 I-R-E 3-Part Frame",()=>{if(!input.value.trim()){input.value='[Idea] ...\n[Reasoning] Because ...\n[Evidence] For instance, ...';j.transferDraft=input.value;input.dispatchEvent(new Event('input',{bubbles:true}));save();notify("Inserted Idea → Reasoning → Evidence 3-slot frame");}else{notify("Clear your current draft first to insert the 3-slot frame.");}},'btn ghost small-btn'),
      btn("🔊 Read My Draft Aloud",()=>{if(input.value.trim())speakEnglish(input.value.trim());else notify("Write 1–2 sentences first to listen back");},'btn ghost small-btn')
    );actions.unshift(renderDictationAssistButton(input,val=>{j.transferDraft=val;save();}));actions.push(btn("Submit Attempt",()=>submitTransfer(input.value),'btn primary'),btn('Skip',()=>advanceTransferTask({action:'skip'}),'btn'));const mwBar=renderMissionWordsBar(input,`transfer:${task.id}`);if(mwBar)prompt.append(mwBar);prompt.append(field(taskType==='writing'?"Writing Draft":taskType==='grammar'?"Grammar Rewrite":"Text support response",input),lines(...actions));if(j.transferPromptUsed&&task.hints?.length)prompt.append(p(`Hint: ${task.hints[0]}`,'hint'));
  }else{const row=[...(j.transferAttempts||[])].reverse().find(r=>r&&r.taskId===task.id)||j.transferAttempts.at(-1);
    const refExpr=row?.referenceAnswer||task.referenceAnswer||'';
    if(row?.firstAnswer&&refExpr){
      const diff=buildWordDiffHighlight(row.firstAnswer,refExpr,{accepted:task.acceptedAnswers||[]});
      const dCard=div('diff-card');
      dCard.append(el('span',`${diff.statusLabel}${diff.primaryDiffSummary?` · ${diff.primaryDiffSummary}`:''}`,'tiny'));
      const origLine=div('diff-line');origLine.append(el('strong',"Your sentence:"));
      diff.originalTokens.forEach(tk=>{origLine.append(tk.changed?el('span',tk.word,'diff-tok-del'):document.createTextNode(tk.word),document.createTextNode(' '));});
      const refLine=div('diff-line');refLine.append(el('strong',"Natural version:"));
      diff.referenceTokens.forEach(tk=>{refLine.append(tk.changed?el('span',tk.word,'diff-tok-add'):document.createTextNode(tk.word),document.createTextNode(' '));});
      const retryInp=textarea(row.retryAnswer||'',"Write a second revision (keeps your 1st attempt intact)…");
      retryInp.classList.add('answer-input');
      const retryBtn=btn("✍️ Save Revision",()=>{selfCorrectTransfer(retryInp.value);notify("Revision saved (1st attempt kept intact).");},'btn secondary small-btn');
      dCard.append(origLine,refLine,retryInp,retryBtn);
      prompt.append(dCard);
    }
    try{
      const _s7TrContrast=resolveContrastSurgeryForItem(task,{stage:'stage7',userAnswer:row?.retryAnswer||row?.firstAnswer||'',state:data});
      const _s7TrCard=renderContrastSurgeryCard(_s7TrContrast);
      if(_s7TrCard)prompt.append(_s7TrCard);
    }catch{}
    const submittedRecIds=Array.isArray(row?.recordingIds)&&row.recordingIds.length?row.recordingIds:(j.transferRecordingIds?.[task.id]||[]);
    if(submittedRecIds.length){
      const recReceipt=div('submitted-recording-receipt is-attached');
      recReceipt.append(p(`✅ Submitted with speaking audio (${submittedRecIds.length} clip(s), saved locally)`,'submitted-recording-title'));
      const playRow=lines(...submittedRecIds.flatMap((rid,idx)=>[
        btn(submittedRecIds.length>1?`▶ Play Recording ${idx+1}`:"▶ Play Submitted Recording",()=>playLocalRecording(rid),'btn secondary small-btn'),
        btn('Export Audio',()=>exportLocalRecording(rid),'btn ghost small-btn')
      ]));
      recReceipt.append(playRow);
      prompt.append(recReceipt);
      const _defBar=createDeferredSelfCheckBar({taskId:task.id,existing:data.deferredSpeakingChecks?.[task.id]||null,onSave:(tid,chk)=>{saveDeferredSpeakingSelfCheck(tid,chk);notify("Post-recording 2-point self-check saved automatically.");}});if(_defBar)prompt.append(_defBar);
      const _fluency=createFluency432Widget();if(_fluency)prompt.append(_fluency);
      const _pressure=createAntiSycophancyCard({onSpeak:txt=>speakEnglish(txt)});if(_pressure)prompt.append(_pressure);
    }else if(inputMode==='speaking'||inputMode==='both'){
      const recReceipt=div('submitted-recording-receipt is-text-only');
      recReceipt.append(p("📝 Submitted text notes only (no speaking recording attached)",'tiny'));
      prompt.append(recReceipt);
    }
    prompt.append(p(`Your 1st attempt: ${row?.firstAnswer||"(Audio attempt, not transcribed)"}`,'small-block'),p(`Reference: ${refExpr||"Not provided"}`,'small-block'),renderDiscourseDiagnosticCard(row?.firstAnswer,{referenceText:row?.referenceAnswer||task.referenceAnswer,targetPhrases:task.targetPhrases||[]}),row?.firstAnswer?renderAiReplyWidget(taskType==='grammar'?"🤖 AI Grammar Review (Rule + Examples)":(taskType==='speaking'||taskType==='reading_to_speaking')?"🤖 AI Speaking / Teaching Coach":"🤖 AI Line-by-Line Polish & Upgrade",()=>taskType==='grammar'?askAiCheckGrammar({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:row?.referenceAnswer||task.referenceAnswer}):(taskType==='speaking'||taskType==='reading_to_speaking')?askAiSpeakingDemoCoach({prompt:task.prompt,userTranscript:row.firstAnswer}):askAiCritiqueOutput({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:row?.referenceAnswer||task.referenceAnswer}),reply=>{row.aiCritique=reply;save();},row?.aiCritique||''):el('span',''));
    if(row?.recordingOnly)prompt.append(p("Recording saved; language quality not yet assessed.",'hint'));
    prompt.append(h('h3','Rate Your Recall'),lines(...[['K',"Self-Rated Mastery",'k'],['V',"Vague",'v'],['N',"Not yet",'n']].map(([r,l,c])=>{const b=el('button','','self-btn '+c);b.append(h('strong',r),el('small',l));b.addEventListener('click',()=>rateTransfer(r));return b;})));
  }
  box.append(prompt,lines(btn("Pause",()=>{accrueTransfer();j.transferRunning=false;j.transferLastTick=null;if(save())render();},'btn ghost'),btn("End Today's Plan",()=>{accrueTransfer();j.transferRunning=false;j.index=j.steps.length;if(save())finishDailyJourney();},'btn danger')));app.append(box);
}
function submitTransferRecordingOnly(){const j=data.dailyJourney,task=transferTask();if(!j||!task||j.transferState==='revealed')return;if(recordingController?.recorder?.state==='recording'){stopActiveRecording();notify("Stopped and saved your recording—confirm it saved, then tap Submit again.");return;}accrueTransfer();const submittedAt=new Date().toISOString();j.transferState='revealed';const ids=j.transferRecordingIds?.[task.id]||[];const row=normalizeTransferAttempt({id:`transfer-attempt-${Date.now()}`,packId:j.packId,journeyId:j.id,taskId:task.id,taskType:task.taskType,prompt:task.prompt,referenceAnswer:task.referenceAnswer,firstAnswer:'',firstSubmittedAt:submittedAt,hintUsed:Boolean(j.transferPromptUsed),referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:submittedAt,autoCheck:{status:'unassessed',message:ids.length?"Recording saved; language quality not yet assessed.":"No saved recording found."},recordingOnly:true,recordingIds:ids,at:submittedAt,rating:null,retryAnswer:'',evidenceType:'voice_recording',status:'submitted_incomplete'});j.transferAttempts=mergeTransferAttempts(j.transferAttempts||[],[row]);if(Array.isArray(data.deferredSpeaking)){data.deferredSpeaking.forEach(d=>{if(d&&d.taskId===task.id&&d.status==='deferred_speaking'){d.status='completed';d.completedAt=submittedAt;}});}if(save())render();}

/** A separate view over the existing reading-derived learning cards, not a second database. */
function renderReadingVocabulary(){
  const allWords=collectSavedReadingWords(data.items,data.readingMarks,data.readings);
  app.append(el('div',"VOCABULARY",'eyebrow'),h('h1',"Saved Reading Words"),p("Words and source sentences saved while reading.",'lead'));
  app.append(lines(btn("Back to Reading",()=>setPage('reading'),'btn secondary'),btn("Open Library",()=>setPage('library'),'btn ghost')));
  try {
    const queuedSet = new Set((data.streamAQueue || []).map(q => String(q?.term || '').trim().toLowerCase()).filter(Boolean));
    const _rvBar = createReadingVocabQuickBar(allWords, {
      queuedSet,
      onSendToStreamA: rows => {
        let added = 0;
        for (const w of rows) {
          const term = String(w.word || w.target || '').trim();
          if (!term) continue;
          const existingQ = Array.isArray(data.streamAQueue) ? data.streamAQueue : [];
          const already = existingQ.some(q => q && (q.id === `rv:${term.toLowerCase()}` || String(q.term || '').trim().toLowerCase() === term.toLowerCase()));
          if (!already) {
            const res = toggleStreamAQueueItem(data, { id: `rv:${term.toLowerCase()}`, term, kind: 'word', note: String(w.originalSentence || '').slice(0, 60), source: 'reading_vocab' });
            if (res?.queued) added++;
          }
        }
        if (save()) { notify(added ? `Added ${added} saved reading word(s) to tonight's Stream A queue.` : "All selected words are already in tonight's Stream A queue."); render(); }
      }
    });
    if (_rvBar) app.append(_rvBar);
  } catch {}
  const panel=section('panel');
  const counter=p('','subtle');
  const controls=div('row wrap');
  const query=textInput(readingVocabSearchTerm,"Search words or article sources");
  query.type='search';
  query.enterKeyHint='search';
  query.setAttribute('aria-label',"Search saved reading words");
  const filter=el('select','','select');
  filter.setAttribute('aria-label',"Filter saved reading words by K/V/N");
  for(const [value,label] of [['all',"All Statuses"],['UNTESTED',"Untested"],['N',"N · Not yet"],['V',"V · Vague"],['K',"K · Know"]]){
    const option=el('option',label);option.value=value;filter.append(option);
  }
  filter.value=readingVocabStatusFilter;
  const clearFilters=btn("Clear Filters",()=>{readingVocabSearchTerm='';readingVocabStatusFilter='all';query.value='';filter.value='all';updateList();query.focus();},'btn ghost small-btn');
  controls.append(field("Search",query),field("Status",filter),clearFilters);
  const list=el('ul','','list');
  const exportText=textarea('',"Copyable Reading Word List");
  exportText.id='reading-vocabulary-handoff';
  exportText.readOnly=true;exportText.rows=7;
  exportText.setAttribute('aria-label',"Manually copyable reading word handoff text");
  const copyVisible=btn("Copy Filtered List",()=>copyWords(currentRows()),'btn primary');
  const copyAll=btn("Copy All Words",()=>copyWords(allWords),'btn secondary');
  const exportVisible=btn("Download Filtered TXT",()=>{const rows=currentRows();if(!rows.length){notify("No saved reading words match this filter.");return;}download('reading-vocabulary-'+shanghaiDateStamp()+'.txt',readingVocabularyHandoff(rows,{exportedAt:new Date().toISOString()}),'text/plain;charset=utf-8');notify("Downloaded "+rows.length+" saved reading word(s) (.txt).");},'btn');
  function currentRows(){
    const needle=normalized(readingVocabSearchTerm);
    return allWords.filter(row=>(readingVocabStatusFilter==='all'||row.status===readingVocabStatusFilter)&&(!needle||normalized([row.target,row.sourceTitle,row.originalSentence].join(' ')).includes(needle)));
  }
  async function copyWords(rows){
    if(!rows.length){notify("No saved reading words match this filter.");return;}
    const value=readingVocabularyHandoff(rows,{exportedAt:new Date().toISOString()});
    try{
      if(!navigator.clipboard?.writeText)throw Error('Clipboard not available');
      await navigator.clipboard.writeText(value);
      notify("Copied "+rows.length+" saved reading words.");
    }catch{
      exportText.value=value;
      exportText.focus();exportText.select();
      exportText.scrollIntoView({block:'center',behavior:preferredScrollBehavior()});
      notify("Auto-copy blocked on iOS: text is selected—long-press and tap Copy.");
    }
  }
  function updateList(){
    const rows=currentRows();
    counter.textContent="Saved reading words: "+allWords.length+" · Showing "+rows.length+" (saved cards only; historical ratings unchanged).";
    list.replaceChildren();
    if(!rows.length)list.append(el('li',allWords.length?"No matching words. Try adjusting search or filters.":"No saved reading words yet. Go to Reading, mark words, and tap 'Save Marked Words'.",'item-sub'));
    for(const row of rows.slice(0,100)){
      const item=data.items.find(record=>record.id===row.id);
      const li=el('li');
      const details=div();
      details.append(el('div',row.target,'item-title'),el('div',(row.status==='UNTESTED'?"Untested":row.status)+' · '+(row.sourceTitle||"Reading source not recorded"),'item-sub'));
      if(row.originalSentence)details.append(p(row.originalSentence,'tiny'));
      if(item)li.append(details,btn('Details',()=>showCardDialog(item),'btn ghost'));else li.append(details);
      list.append(li);
    }
    if(rows.length>100)list.append(el('li',"Showing first 100 items here; search to locate others. Copy and download still include all "+rows.length+" filtered items.",'item-sub'));
    exportText.value=readingVocabularyHandoff(rows,{exportedAt:new Date().toISOString()});
    copyVisible.disabled=!rows.length;copyAll.disabled=!allWords.length;exportVisible.disabled=!rows.length;
    const hasFilter=Boolean(readingVocabSearchTerm.trim()||readingVocabStatusFilter!=='all');
    clearFilters.disabled=!hasFilter;clearFilters.hidden=!hasFilter;
  }
  query.addEventListener('input',()=>{readingVocabSearchTerm=query.value;updateList();});
  filter.addEventListener('change',()=>{readingVocabStatusFilter=filter.value;updateList();});
  panel.append(h('h2','Word List'),counter,controls,list);
  const handoff=section('panel soft');
  handoff.append(h('h2',"Copy Word List"),p("Includes words, source sentences, and status (local copy only).",'subtle'),lines(copyVisible,copyAll,exportVisible),field("Manually copyable text",exportText));
  app.append(panel,handoff);
  updateList();
}

/** Speech practice uses the existing private Kokoro blob cache, never an invented stream. */
function currentSpeech(){const j=journeyStage()==='speech'?data.dailyJourney:null;const rawPool=j?journeySpeeches():(data.speeches||[]);const pool=typeof mergeBuiltinSurgerySpeeches==='function'?mergeBuiltinSurgerySpeeches(rawPool):rawPool;return pool.find(s=>s.id===selectedSpeechId)||pool.find(s=>!j||!(j.speechDoneIds||[]).includes(s.id))||pool[0]||null;}
function speechProgressKey(speech){const j=journeyStage()==='speech'?data.dailyJourney:null;return `${j?.id||'standalone'}:${speech.id}`;}
function accrueJourneySpeech({allowHiddenFlush=false}={}){
 const j=data.dailyJourney;if(!j||journeyStage()!=='speech'||!j.speechRunning)return;
 const now=Date.now();
 if((allowHiddenFlush||!document.hidden)&&page==='speech'){const from=j.speechLastTick||now;j.speechMs=Math.max(0,Number(j.speechMs||0))+computeSafeTickDeltaMs(from,now,5000);j.speechActiveByDay=addActiveInterval(j.speechActiveByDay,from,now,5000);}
 j.speechLastTick=now;
}
function pauseJourneySpeech(){
 const j=data.dailyJourney;
 if(j&&j.speechRunning){accrueJourneySpeech({allowHiddenFlush:true});j.speechRunning=false;j.speechLastTick=null;save();}
 if(page==='speech'&&activeAudio&&!activeAudio.paused)activeAudio.pause();
}
function completeSpeech(speech,skipped=false){
 pauseJourneySpeech();stopActiveAudio();
 const key=speechProgressKey(speech),flags=data.speechProgress?.[key]||{};
 const status=skipped?'skipped':flags.shadowed||flags.delivered?'completed':'partial';
 const record={id:`speech-attempt:${Date.now()}:${speech.id}`,speechId:speech.id,sourceId:speech.sourceId,
  packId:speech.packId,title:speech.title,at:new Date().toISOString(),status,
  shadowed:Boolean(flags.shadowed),delivered:Boolean(flags.delivered),source:'USER_SELF_REPORT',pronunciationScore:null};
 const j=journeyStage()==='speech'?data.dailyJourney:null;
 if(j){
  j.speechAttempts=[...(j.speechAttempts||[]),record];
  j.speechDoneIds=[...new Set([...(j.speechDoneIds||[]),speech.id])];
  const next=journeySpeeches().find(x=>!j.speechDoneIds.includes(x.id));
  if(next){selectedSpeechId=next.id;if(save())render();return;}
  const outcomes=j.speechAttempts.filter(x=>j.speechDoneIds.includes(x.speechId));
  const allDone=outcomes.length&&outcomes.every(x=>x.status==='completed');
  const allSkipped=outcomes.length&&outcomes.every(x=>x.status==='skipped');
  j.completed.push({stage:'speech',status:allDone?'completed':allSkipped?'skipped':'partial',count:j.speechDoneIds.length});
  j.index++;if(save())beginJourneyStage();return;
 }
 data.speechAttempts=[...(data.speechAttempts||[]),record];
 if(save()){notify(skipped?"Marked as skipped (not counted toward speaking progress).":"Self-reported speech practice saved (no automatic pronunciation score).");render();}
}

function speakComplexModel(text, rateOverride = 1.0, { mediaTitle = '' } = {}) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return Promise.resolve(false);
  stopSpeech();
  stopActiveAudio();
  stopLocalAudio();
  const rate = Math.max(0.7, Math.min(1.25, Number(rateOverride) || 1.0));
  const cfg = loadAiConfig();
  if (isCloudTtsReady(cfg) && !radioOfflineOnly) {
    const prevRate = data.settings.speechRate;
    data.settings.speechRate = rate;
    return speakWithGeminiOrFallback(clean, { silentFallback: true, useBookmark: false, mediaTitle: mediaTitle || 'Speech Model Audio' })
      .finally(() => { data.settings.speechRate = prevRate; });
  }
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    notify("Device TTS unavailable in this browser; continue with thought groups and recording.");
    return Promise.resolve(false);
  }
  return new Promise((resolve) => {
    try {
      initSpeechVoices();
      const utter = new SpeechSynthesisUtterance(clean);
      const voice = selectedSpeechVoice();
      utter.lang = voice?.lang || 'en-US';
      if (voice) utter.voice = voice;
      utter.rate = rate;
      utter.onend = () => resolve(true);
      utter.onerror = () => resolve(false);
      window.speechSynthesis.speak(utter);
    } catch {
      resolve(false);
    }
  });
}

function renderComplexHighlightedText(text, triggers = [], stage = 'imitate') {
  const wrap = div('complex-sentence-text');
  const raw = String(text || '');
  if (stage === 'skeleton') {
    const parts = raw.split(/(\[___[^\]]*\]|\/)/g);
    for (const part of parts) {
      if (!part) continue;
      if (part === '/') {
        wrap.append(el('span', ' / ', 'complex-thought-slash'));
      } else if (/^\[___/.test(part)) {
        wrap.append(el('span', part, 'complex-slot-blank'));
      } else {
        wrap.append(document.createTextNode(part));
      }
    }
    return wrap;
  }
  const slashParts = raw.split(/(\/)/g);
  const triggerPattern = triggers.length
    ? new RegExp(`(${triggers.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
    : null;
  for (const seg of slashParts) {
    if (!seg) continue;
    if (seg === '/') {
      wrap.append(el('span', ' / ', 'complex-thought-slash'));
      continue;
    }
    if (!triggerPattern) {
      wrap.append(document.createTextNode(seg));
      continue;
    }
    const tokens = seg.split(triggerPattern);
    for (const tok of tokens) {
      if (!tok) continue;
      if (triggers.some(t => t.toLowerCase() === tok.toLowerCase())) {
        wrap.append(el('span', tok, 'complex-frame-trigger'));
      } else {
        wrap.append(document.createTextNode(tok));
      }
    }
  }
  return wrap;
}

function getComplexLabTodayCount() {
  const p = data.complexLabProgress;
  if (!p || p.todayDate !== todayKey()) return 0;
  return Number(p.todayCount || 0);
}

function recordComplexSwapEntry({ drillId = '', frameId = '', topicId = '', sentence = '', aiFeedback = '' } = {}) {
  const clean = String(sentence || '').trim();
  if (!clean) return;
  const today = todayKey();
  const prev = data.complexLabProgress || { doneIds: [], entries: [], todayDate: today, todayCount: 0 };
  const entries = Array.isArray(prev.entries) ? [...prev.entries] : [];
  entries.push({
    id: `cswap:${drillId}:${Date.now()}`,
    drillId,
    frameId,
    topicId,
    sentence: clean,
    aiFeedback: String(aiFeedback || '').trim().slice(0, 400),
    at: new Date().toISOString()
  });
  data.complexLabProgress = {
    doneIds: Array.isArray(prev.doneIds) ? prev.doneIds : [],
    entries: entries.slice(-60),
    todayDate: prev.todayDate || today,
    todayCount: Number(prev.todayCount || 0)
  };
  save();
}

function markComplexDrillMastered(drillId) {
  const today = todayKey();
  const prev = data.complexLabProgress || { doneIds: [], entries: [], todayDate: today, todayCount: 0 };
  const doneIds = Array.isArray(prev.doneIds) ? [...prev.doneIds] : [];
  const already = doneIds.includes(drillId);
  if (!already) doneIds.push(drillId);
  const todayCount = (prev.todayDate === today ? Number(prev.todayCount || 0) : 0) + (already ? 0 : 1);
  data.complexLabProgress = {
    doneIds: doneIds.slice(-120),
    entries: Array.isArray(prev.entries) ? prev.entries : [],
    todayDate: today,
    todayCount
  };
  save();
  notify(already ? "Already mastered! Tap 'Next Line' to keep going." : `✓ Logged as mastered today (${todayCount} total today, synced to Battle Report)!`);
}

function completeComplexLabJourneyStage(skipped = false) {
  const j = data?.dailyJourney;
  if (!j || j.finishedAt || journeyStage() !== 'complexLab') {
    setPage('home');
    return;
  }
  j.completed.push({ stage: 'complexLab', status: skipped ? 'skipped' : 'completed', count: getComplexLabTodayCount() });
  j.index++;
  if (save()) beginJourneyStage();
}
function rateComplexDrill(drill, rating) {
  const r = ['K', 'V', 'N'].includes(String(rating || '').toUpperCase()) ? String(rating).toUpperCase() : 'K';
  const drillId = String(drill?.id || '').trim();
  if (!drillId) return;
  const today = todayKey();
  const prev = data.complexLabProgress || { doneIds: [], entries: [], ratings: {}, todayDate: today, todayCount: 0 };
  const ratings = prev.ratings && typeof prev.ratings === 'object' ? { ...prev.ratings } : {};
  const prevRating = ratings[drillId]?.rating || '';
  ratings[drillId] = {
    rating: r,
    at: new Date().toISOString(),
    frameId: String(drill?.frameId || ''),
    sentence: String(drill?.sentence || '').slice(0, 220),
    packId: String(data.dailyPack?.packId || '')
  };
  let doneIds = Array.isArray(prev.doneIds) ? [...prev.doneIds] : [];
  let todayCount = prev.todayDate === today ? Number(prev.todayCount || 0) : 0;
  if (r === 'K') {
    if (!doneIds.includes(drillId)) {
      doneIds.push(drillId);
      todayCount += 1;
    } else if (prevRating !== 'K' && prev.todayDate === today) {
      todayCount += 1;
    }
  } else {
    doneIds = doneIds.filter(id => id !== drillId);
  }
  data.complexLabProgress = {
    doneIds: doneIds.slice(-160),
    entries: Array.isArray(prev.entries) ? prev.entries : [],
    ratings,
    todayDate: today,
    todayCount
  };
  save();
}

function renderComplexImitationPage() {
  stopActiveAudio();
  const inJourneyStage = journeyStage() === 'complexLab';
  const topBar = div('v20-commute-bar complex-minimal-topbar');
  topBar.append(
    btn('← Back Home', () => setPage('home'), 'btn ghost small-btn'),
    el('span', `${getComplexLabTodayCount()} mastered today`, 'badge'),
    createComplexLabMasteryBadge(data.complexLabProgress) || el('span', '')
  );
  if (data?.dailyJourney && !data.dailyJourney.finishedAt) {
    app.append(renderJourneyFlowRibbon('complexLab'));
  }
  app.append(
    topBar,
    renderComplexImitationLab({ standalone: true })
  );
  if (inJourneyStage) {
    const foot = section('complex-journey-footer');
    foot.append(
      lines(
        btn("✅ Finish Complex Sentences → Next Stage", () => completeComplexLabJourneyStage(false), 'btn primary'),
        btn("Skip Stage →", () => completeComplexLabJourneyStage(true), 'btn ghost')
      )
    );
    app.append(foot);
  }
}

function renderComplexImitationLab({ standalone = false } = {}) {
  const learnedPool = extractLearnedVocabPool(data, 24);
  const packSpeeches = journeySpeeches().length
    ? mergeBuiltinSurgerySpeeches(journeySpeeches())
    : mergeBuiltinSurgerySpeeches(data.speeches || []);
  const allTodaySpeechDrills = extractSpeechComplexDrills(packSpeeches);
  const ratingsMap = (data.complexLabProgress?.ratings && typeof data.complexLabProgress.ratings === 'object')
    ? data.complexLabProgress.ratings
    : {};
  const todaySpeechDrills = complexReviewVnOnly
    ? allTodaySpeechDrills.filter(d => ['V', 'N'].includes(ratingsMap[d.id]?.rating))
    : allTodaySpeechDrills;
  const usingPackDrills = complexTodaySpeechMode && todaySpeechDrills.length > 0 && !complexCustomDrill;
  const frameFilteredDrills = listDrillsByFrame(complexFrameFilter, complexTopicId);
  let activeTopicId = complexTopicId;
  let activeDrillIdx = complexDrillIdx;

  const buildInterleavedComplexDrills = () => {
    const byFrame = new Map();
    for (const topic of COMPLEX_IMITATION_TOPICS) {
      for (const d of (topic.drills || [])) {
        const fk = d.frameType || d.frame || d.frameId || 'other';
        if (!byFrame.has(fk)) byFrame.set(fk, []);
        byFrame.get(fk).push({ ...d, topicId: topic.id });
      }
    }
    const buckets = [...byFrame.values()];
    const out = [];
    let round = 0;
    while (true) {
      let added = false;
      for (const b of buckets) {
        if (round < b.length) { out.push(b[round]); added = true; }
      }
      if (!added) break;
      round++;
    }
    return out;
  };

  let speechPickedDrill = null;
  if (usingPackDrills) {
    speechPickedDrill = todaySpeechDrills[complexDrillIdx % todaySpeechDrills.length];
  } else {
    const activeDrillPool = complexInterleaveMode ? buildInterleavedComplexDrills() : (complexFrameFilter !== 'all' ? frameFilteredDrills : []);
    if (activeDrillPool.length && !complexCustomDrill) {
      const picked = activeDrillPool[complexDrillIdx % activeDrillPool.length];
      activeTopicId = picked.topicId;
      const topicObj = COMPLEX_IMITATION_TOPICS.find(t => t.id === picked.topicId);
      const localIdx = topicObj ? topicObj.drills.findIndex(d => d.id === picked.id) : 0;
      activeDrillIdx = Math.max(0, localIdx);
    }
  }

  const linked = buildLinkedComplexDrill({
    topicId: activeTopicId,
    drillIndex: activeDrillIdx,
    learnedWords: learnedPool,
    customDrill: complexCustomDrill || speechPickedDrill
  });
  const { topic, drill, frame, drillIndex, totalInTopic, linkedWords, stage3Prompt } = linked;
  const totalPoolCount = usingPackDrills
    ? todaySpeechDrills.length
    : (complexFrameFilter !== 'all' ? Math.max(1, frameFilteredDrills.length) : totalInTopic);
  const displayIdx = usingPackDrills || complexFrameFilter !== 'all'
    ? (complexDrillIdx % totalPoolCount)
    : drillIndex;
  const stageMeta = COMPLEX_STAGE_META.find(s => s.id === complexStage) || COMPLEX_STAGE_META[0];
  const weaknessId = `complex-imitation:${drill.id}`;
  const currentRating = ratingsMap[drill.id]?.rating || '';
  const isDone = currentRating === 'K' || (Array.isArray(data.complexLabProgress?.doneIds) && data.complexLabProgress.doneIds.includes(drill.id));

  const packRatedList = allTodaySpeechDrills.map(d => ratingsMap[d.id]?.rating || '').filter(Boolean);
  const packK = packRatedList.filter(r => r === 'K').length;
  const packV = packRatedList.filter(r => r === 'V').length;
  const packN = packRatedList.filter(r => r === 'N').length;
  const packAllRated = allTodaySpeechDrills.length > 0 && packRatedList.length >= allTodaySpeechDrills.length;

  const advanceToNextLine = (delta = 1) => {
    stopActiveAudio();
    complexCustomDrill = null;
    complexDrillIdx = (displayIdx + delta + totalPoolCount) % totalPoolCount;
    complexStage = 'imitate';
    complexStage2Peek = false;
    complexSwapDraft = '';
    complexSwapFeedback = '';
    render();
  };

  const card = section('complex-imitation-lab is-clean-mobile is-minimal-kvn');

  const headTop = div('complex-clean-header');
  const headLeft = div('complex-clean-title-wrap');
  const sourceTag = drill.isFromTodaySpeech
    ? (complexReviewVnOnly ? 'Retry V/N' : "Today's Pack")
    : topic.label;
  const ratedBadgeText = currentRating ? ` · ${currentRating}` : '';
  headLeft.append(
    h('h2', frame.label, 'complex-clean-title'),
    el('span', `${sourceTag} · ${displayIdx + 1}/${totalPoolCount}${ratedBadgeText}`, 'complex-clean-sub')
  );
  const headRight = div('complex-clean-actions');
  const cxPrevBtn = btn('‹', () => advanceToNextLine(-1), 'btn ghost small-btn complex-nav-arrow');
  cxPrevBtn.setAttribute('aria-label', 'Previous sentence');
  const cxNextBtn = btn('›', () => advanceToNextLine(1), 'btn ghost small-btn complex-nav-arrow');
  cxNextBtn.setAttribute('aria-label', 'Next sentence');
  headRight.append(cxPrevBtn, cxNextBtn);
  if (!standalone) headRight.append(btn("↗ Expand", () => setPage('complexLab'), 'btn ghost small-btn'));
  headTop.append(headLeft, headRight);
  card.append(headTop);

  if (usingPackDrills && packAllRated && !complexReviewVnOnly) {
    const doneBanner = div('complex-complete-card');
    doneBanner.append(
      el('div', `✅ All ${allTodaySpeechDrills.length} Pack Lines Rated · K ${packK} · V ${packV} · N ${packN}`, 'complex-complete-title')
    );
    const doneActions = div('complex-complete-actions');
    if (packV + packN > 0) {
      doneActions.append(btn(`Review V/N (${packV + packN})`, () => {
        complexReviewVnOnly = true;
        complexDrillIdx = 0;
        complexStage = 'imitate';
        render();
      }, 'btn secondary small-btn'));
    }
    if (journeyStage() === 'complexLab') {
      doneActions.append(btn('Next Stage →', () => completeComplexLabJourneyStage(false), 'btn primary small-btn'));
    }
    doneBanner.append(doneActions);
    card.append(doneBanner);
  } else if (complexReviewVnOnly) {
    const vnBar = div('complex-vn-banner');
    vnBar.append(
      el('span', `Focusing on ${todaySpeechDrills.length} V/N lines`, 'tiny'),
      btn('Show All Pack Lines', () => {
        complexReviewVnOnly = false;
        complexDrillIdx = 0;
        render();
      }, 'btn ghost small-btn')
    );
    card.append(vnBar);
  }

  const tabRow = div('complex-stage-tabs is-segmented');
  for (const st of COMPLEX_STAGE_META) {
    const active = complexStage === st.id;
    tabRow.append(btn(st.label, () => {
      complexStage = st.id;
      complexStage2Peek = false;
      render();
    }, active ? 'btn primary small-btn complex-seg-btn is-active' : 'btn ghost small-btn complex-seg-btn'));
  }
  card.append(tabRow);

  const displayBox = div('complex-display-card');
  const badgeTag = drill.isFromTodaySpeech ? " · Today's Pack" : (drill.isAiGenerated ? " · AI Custom" : '');
  displayBox.append(el('div', `${frame.pattern}${badgeTag}`, 'complex-frame-badge'));
  if (complexStage === 'imitate') {
    displayBox.append(renderComplexHighlightedText(drill.chunks || drill.sentence, frame.triggers || [], 'imitate'));
    try {
      const _cxContrast = resolveContrastSurgeryForItem(drill, { stage: 'stage7', state: data });
      const _cxCard = renderContrastSurgeryCard(_cxContrast);
      if (_cxCard) displayBox.append(_cxCard);
    } catch {}
  } else if (complexStage === 'skeleton') {
    displayBox.append(renderComplexHighlightedText(drill.skeleton || drill.sentence, frame.triggers || [], 'skeleton'));
    const peekWrap = div('complex-peek-row');
    const peekBtn = btn(complexStage2Peek ? 'Hide Model' : 'Peek Model', () => {
      complexStage2Peek = !complexStage2Peek;
      render();
    }, 'btn ghost small-btn');
    peekWrap.append(peekBtn);
    displayBox.append(peekWrap);
    if (complexStage2Peek) {
      displayBox.append(p(drill.chunks || drill.sentence, 'tiny complex-peek-reveal'));
    }
  } else {
    displayBox.append(
      p(stage3Prompt, 'complex-swap-prompt'),
      el('div', drill.swapTemplate || frame.pattern, 'complex-swap-template')
    );
    const swapBox = div('complex-swap-builder');
    const stage3StarterText = linked.stage3Starter || buildComplexStage3Starter(drill, frame, linkedWords);
    const starterBar = div('transfer-starter-bar complex-stage3-starter-bar');
    const starterBtn = btn(`💡 Insert starter: ${stage3StarterText.trim()}…`, () => {
      complexSwapDraft = stage3StarterText;
      render();
      setTimeout(() => {
        const ta = document.querySelector('.complex-swap-input');
        if (ta) { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch {} }
      }, 20);
    }, 'btn ghost small-btn complex-stage3-starter-btn');
    starterBar.append(starterBtn);
    swapBox.append(starterBar);

    const swapInput = el('textarea', '', 'textarea complex-swap-input');
    swapInput.rows = 2;
    swapInput.placeholder = "Plug your vocabulary into the frame above—type or dictate below…";
    swapInput.setAttribute('autocorrect', 'off'); swapInput.setAttribute('autocapitalize', 'off'); swapInput.setAttribute('spellcheck', 'false'); swapInput.autocomplete = 'off';
    swapInput.value = complexSwapDraft;

    const liveOfflineBar = div('tiny complex-offline-eval');
    const syncOfflineEval = () => {
      const ev = evaluateComplexSwapOffline({
        userSentence: swapInput.value,
        frame,
        targetWords: linkedWords
      });
      liveOfflineBar.textContent = swapInput.value.trim()
        ? `${ev.summary} · ${ev.nextTip}`
        : "Offline instant check ready: verifies frame match and spoken length.";
    };
    syncOfflineEval();
    swapInput.addEventListener('input', () => {
      complexSwapDraft = swapInput.value;
      syncOfflineEval();
    });

    const swapBtns = lines(
      renderDictationAssistButton(swapInput),
      btn("✅ Check", () => {
        const mine = swapInput.value.trim();
        complexSwapDraft = mine;
        if (!mine) return notify("Write or dictate a sentence using this frame first.");
        const ev = evaluateComplexSwapOffline({ userSentence: mine, frame, targetWords: linkedWords });
        complexSwapFeedback = `${ev.summary}\nTip: ${ev.nextTip}`;
        recordComplexSwapEntry({ drillId: drill.id, frameId: frame.id, topicId: topic.id, sentence: mine, aiFeedback: complexSwapFeedback });
        notify(ev.checks.hasFrame ? "✅ Frame matched!" : "💡 Check the tip below and tweak it.");
        render();
      }, 'btn primary small-btn'),
      btn(complexSwapBusy ? "✨ Reviewing…" : "✨ AI Review", async () => {
        const mine = swapInput.value.trim();
        complexSwapDraft = mine;
        if (!mine) return notify("Write a sentence using this frame before requesting AI review.");
        const cfg = loadAiConfig();
        if (!isAiTutorReady(cfg)) {
          const ev = evaluateComplexSwapOffline({ userSentence: mine, frame, targetWords: linkedWords });
          complexSwapFeedback = `(Offline self-check) ${ev.summary}\nTip: ${ev.nextTip}`;
          render();
          return notify("No AI key set; generated an offline structure check instead!");
        }
        complexSwapBusy = true;
        render();
        try {
          const prompt = buildComplexSwapCritiquePrompt({
            userSentence: mine,
            frame,
            targetWords: linkedWords.map(w => w.word)
          });
          complexSwapFeedback = await askAiFreeTutor({ question: prompt, context: mine });
          recordComplexSwapEntry({ drillId: drill.id, frameId: frame.id, topicId: topic.id, sentence: mine, aiFeedback: complexSwapFeedback });
        } catch (err) {
          notify(`AI review failed: ${String(err?.message || err).slice(0, 45)}`);
        } finally {
          complexSwapBusy = false;
          render();
        }
      }, 'btn secondary small-btn', complexSwapBusy),
      btn("🔊 Hear Mine", () => {
        const mine = swapInput.value.trim() || complexSwapDraft.trim();
        if (!mine) return notify("Type a sentence in the box first.");
        void speakComplexModel(mine, 1.0);
      }, 'btn ghost small-btn')
    );
    swapBox.append(swapInput, liveOfflineBar, swapBtns);
    if (complexSwapFeedback) {
      const fb = div('complex-swap-feedback');
      fb.textContent = complexSwapFeedback;
      swapBox.append(fb);
    }
    displayBox.append(swapBox);
  }
  displayBox.append(p(complexStage === 'imitate' ? frame.tip : stageMeta.hint, 'tiny complex-stage-tip'));
  card.append(displayBox);

  const complexEchoStatus = div('tiny complex-echo-status');
  complexEchoStatus.hidden = true;
  let complexEchoRunId = 0;

  const primaryAudioBar = div('complex-primary-audio-bar');
  primaryAudioBar.append(
    btn("▶ Play 1.0×", () => { void speakComplexModel(drill.sentence, 1.0); }, 'btn primary complex-play-main'),
    btn("🐢 0.85×", () => { void speakComplexModel(drill.sentence, 0.85); }, 'btn secondary complex-play-slow')
  );
  card.append(complexEchoStatus, primaryAudioBar);

  const kvnSection = div('complex-kvn-section');
  kvnSection.append(el('div', 'Say it aloud, then rate to advance:', 'tiny complex-kvn-label'));
  const kvnBar = div('complex-kvn-bar');
  const handleKvn = (rating) => {
    rateComplexDrill(drill, rating);
    try { tactileSynth.tick(rating === 'K'); } catch {}
    if (complexReviewVnOnly && rating === 'K') {
      const remaining = allTodaySpeechDrills.filter(d => d.id !== drill.id && ['V', 'N'].includes(ratingsMap[d.id]?.rating));
      if (!remaining.length) {
        complexReviewVnOnly = false;
        complexDrillIdx = 0;
        notify('🎉 All V/N complex sentences cleared!');
        render();
        return;
      }
    }
    advanceToNextLine(1);
  };
  kvnBar.append(
    btn('K · Know', () => handleKvn('K'), `complex-kvn-btn is-k${currentRating === 'K' ? ' is-active' : ''}`),
    btn('V · Vague', () => handleKvn('V'), `complex-kvn-btn is-v${currentRating === 'V' ? ' is-active' : ''}`),
    btn('N · Retry', () => handleKvn('N'), `complex-kvn-btn is-n${currentRating === 'N' ? ' is-active' : ''}`)
  );
  kvnSection.append(kvnBar);
  card.append(kvnSection);

  const recDrawer = document.createElement('details');
  recDrawer.className = 'complex-record-drawer';
  const recSum = document.createElement('summary');
  recSum.className = 'complex-tools-summary';
  recSum.textContent = '🎙 Voice Record (Optional)';
  const recBody = div('complex-record-drawer-body');
  recBody.append(renderRecordingControls({
    weaknessId,
    taskId: drill.id,
    attemptId: weaknessId,
    role: 'original',
    text: drill.sentence,
    followAlong: false
  }));
  recDrawer.append(recSum, recBody);
  card.append(recDrawer);

  const ctrlRow = div('complex-lab-controls');
  const topicSel = el('select', '', 'select');
  topicSel.setAttribute('aria-label', "Choose Topic");
  for (const tp of COMPLEX_IMITATION_TOPICS) {
    const opt = el('option', tp.label);
    opt.value = tp.id;
    topicSel.append(opt);
  }
  topicSel.value = topic.id;
  topicSel.addEventListener('change', () => {
    complexTodaySpeechMode = false;
    complexReviewVnOnly = false;
    complexTopicId = topicSel.value;
    complexFrameFilter = 'all';
    complexDrillIdx = 0;
    complexCustomDrill = null;
    complexStage = 'imitate';
    complexStage2Peek = false;
    complexSwapDraft = '';
    complexSwapFeedback = '';
    render();
  });

  const frameSel = el('select', '', 'select');
  frameSel.setAttribute('aria-label', "Filter by Spoken Frame");
  const allOpt = el('option', "All 8 Frames");
  allOpt.value = 'all';
  frameSel.append(allOpt);
  for (const fr of COMPLEX_FRAME_TYPES) {
    const opt = el('option', fr.label);
    opt.value = fr.id;
    frameSel.append(opt);
  }
  frameSel.value = complexFrameFilter;
  frameSel.addEventListener('change', () => {
    complexTodaySpeechMode = false;
    complexReviewVnOnly = false;
    complexFrameFilter = frameSel.value;
    complexDrillIdx = 0;
    complexCustomDrill = null;
    complexStage = 'imitate';
    complexStage2Peek = false;
    complexSwapDraft = '';
    complexSwapFeedback = '';
    render();
  });

  const aiBtn = btn(complexAiBusy ? "✨ Generating…" : "✨ AI New Example", async () => {
    if (complexAiBusy) return;
    const cfg = loadAiConfig();
    if (!isAiTutorReady(cfg)) {
      notify("No AI Tutor API key set; using built-in Band 7.5+ spoken frames (offline).");
      return;
    }
    complexAiBusy = true;
    render();
    try {
      const targetFrame = complexFrameFilter !== 'all'
        ? (COMPLEX_FRAME_TYPES.find(f => f.id === complexFrameFilter) || COMPLEX_FRAME_TYPES[0])
        : COMPLEX_FRAME_TYPES[(complexDrillIdx + Math.floor(Math.random() * COMPLEX_FRAME_TYPES.length)) % COMPLEX_FRAME_TYPES.length];
      const prompt = buildAiComplexSentencePrompt({ topicLabel: topic.label, frame: targetFrame, learnedWords: linkedWords });
      const reply = await askAiFreeTutor({ question: prompt, context: `Topic: ${topic.label}; Target frame: ${targetFrame.pattern}` });
      const parsed = parseAiComplexSentenceResponse(reply, { topicId: topic.id, frameId: targetFrame.id, linkedWords });
      if (parsed) {
        complexCustomDrill = parsed;
        complexTodaySpeechMode = false;
        complexReviewVnOnly = false;
        complexStage = 'imitate';
        complexStage2Peek = false;
        complexSwapDraft = '';
        complexSwapFeedback = '';
        notify("✨ Generated a fresh spoken complex sentence with your vocabulary!");
      } else {
        notify("Unexpected AI response format; kept current example.");
      }
    } catch (err) {
      notify(`AI generation failed: ${String(err?.message || err).slice(0, 50)}`);
    } finally {
      complexAiBusy = false;
      render();
    }
  }, 'btn ghost small-btn', complexAiBusy);

  const extraAudioRow = div('complex-extra-audio-row');
  if (allTodaySpeechDrills.length) {
    extraAudioRow.append(btn(
      complexTodaySpeechMode ? '📚 Switch to Frame Library' : `🎙 Today's Speech Drills (${allTodaySpeechDrills.length})`,
      () => {
        complexTodaySpeechMode = !complexTodaySpeechMode;
        complexReviewVnOnly = false;
        complexCustomDrill = null;
        complexDrillIdx = 0;
        complexStage = 'imitate';
        complexStage2Peek = false;
        complexSwapDraft = '';
        complexSwapFeedback = '';
        render();
      },
      'btn secondary small-btn'
    ));
  }
  extraAudioRow.append(
    btn('🔁 Echo Imitate', async () => {
      const runId = ++complexEchoRunId;
      complexEchoStatus.hidden = false;
      complexEchoStatus.textContent = "🔊 1/3 Playing full model sentence…";
      await speakComplexModel(drill.sentence, 1.0);
      if (runId !== complexEchoRunId || !complexEchoStatus.isConnected) return;
      complexEchoStatus.textContent = "🧠 2/3 Silent 2s: replay the thought-group pauses mentally…";
      await new Promise(r => setTimeout(r, 2000));
      if (runId !== complexEchoRunId || !complexEchoStatus.isConnected) return;
      complexEchoStatus.textContent = "🗣️ 3/3 Now say it aloud!";
      try { tactileSynth.tick(true); } catch {}
    }, 'btn ghost small-btn'),
    btn("🔁 Slow → Normal", async () => {
      await speakComplexModel(drill.sentence, 0.85);
      await new Promise(r => setTimeout(r, 450));
      await speakComplexModel(drill.sentence, 1.0);
    }, 'btn ghost small-btn'),
    btn("🔁 A/B Compare", async () => {
      try {
        const rows = await listRecordings({ weaknessId, taskId: drill.id });
        const latest = rows.at(-1);
        if (!latest) {
          notify("Record a take in 'Voice Record' first to A/B compare.");
          return;
        }
        await speakComplexModel(drill.sentence, 1.0);
        await new Promise(r => setTimeout(r, 450));
        await playLocalRecording(latest.id);
      } catch (err) {
        notify(`A/B compare unavailable: ${String(err?.message || err).slice(0, 40)}`);
      }
    }, 'btn ghost small-btn'),
    btn(complexInterleaveMode ? "🔀 Interleave: On" : "🔀 Interleave: Off", () => {
      complexInterleaveMode = !complexInterleaveMode;
      if (complexInterleaveMode) {
        complexTodaySpeechMode = false;
        complexFrameFilter = 'all';
      }
      render();
    }, 'btn ghost small-btn')
  );

  ctrlRow.append(topicSel, frameSel, aiBtn);

  const wordRow = div('complex-word-chips');
  wordRow.append(el('span', complexStage === 'swap' ? "Tap a word to insert:" : "Link word:", 'tiny'));
  for (const lw of linkedWords) {
    const chip = el('button', `${lw.word}${lw.inModel ? ' ✓' : ''}`, 'badge complex-word-chip');
    chip.type = 'button';
    chip.title = complexStage === 'swap' ? `Tap to insert ${lw.word} into your sentence` : (lw.cue ? `${lw.source} · ${lw.cue} (tap to look up)` : `${lw.source} (tap to look up)`);
    chip.addEventListener('click', () => {
      if (complexStage === 'swap') {
        complexSwapDraft = complexSwapDraft ? `${complexSwapDraft.trim()} ${lw.word}` : lw.word;
        render();
      } else {
        openAiLexiconDrawer(lw.word);
      }
    });
    wordRow.append(chip);
  }

  const complexLinkStrip = renderCrossModuleLinkStrip(`${drill?.model||''} ${drill?.prompt||''} ${(linkedWords||[]).join(' ')}`, "This Line", { fallbackTop: true });
  const toolsDrawer = document.createElement('details');
  toolsDrawer.className = 'complex-tools-drawer';
  if (complexStage === 'swap') toolsDrawer.open = true;
  const toolsSum = document.createElement('summary');
  toolsSum.className = 'complex-tools-summary';
  toolsSum.textContent = `⚙️ More Tools · Frame Library & Link Words (${linkedWords.length})`;
  const toolsBody = div('complex-tools-body');
  toolsBody.append(extraAudioRow, ctrlRow, wordRow);
  if (complexLinkStrip) toolsBody.append(complexLinkStrip);
  toolsDrawer.append(toolsSum, toolsBody);
  card.append(toolsDrawer);

  return card;
}

function renderSpeechChamber(){
  app.append(renderJourneyFlowRibbon('speech'));
  stopActiveAudio();

  const speech=currentSpeech();
  if(!speech){const empty=section();empty.append(h('h2','No Speech Yet'),p("Import a daily ZIP with speeches from Library first.",'subtle'),btn("Open Pack Import",()=>setPage('library'),'btn primary'));app.append(empty);return;}
  selectedSpeechId=speech.id;

  const spBar = div('v20-commute-bar' + ' speech-quick-row-single');
  const secList=speechTimerMode==='432'?MINI_432_SECONDS:STEADY_REFINE_SECONDS;
  const curSec=secList[speechRoundIdx%secList.length];
  if (!speech432Running && (speech432RemainSec <= 0 || speech432RemainSec > curSec)) {
    speech432RemainSec = curSec;
  }
  const startOrToggle432 = () => {
    speech432Expanded = true;
    if (speech432Running) {
      stopSpeech432Countdown();
      render();
      return;
    }
    if (speech432RemainSec <= 0 || speech432RemainSec > curSec) speech432RemainSec = curSec;
    speech432Running = true;
    playSpeechCueBeep(580, 120);
    if (speech432Timer) clearInterval(speech432Timer);
    const totalMs = curSec * 1000;
    const startedAt = Date.now();
    const startRemainMs = speech432RemainSec * 1000;
    speech432Timer = setInterval(() => {
      if (!speech432Running) { clearInterval(speech432Timer); speech432Timer = null; return; }
      const leftMs = Math.max(0, startRemainMs - (Date.now() - startedAt));
      speech432RemainSec = Number((leftMs / 1000).toFixed(1));
      const clockEl = document.getElementById('yd-speech-432-clock');
      const fillEl = document.getElementById('yd-speech-432-fill');
      if (clockEl) {
        clockEl.textContent = `${speech432RemainSec.toFixed(1)}s`;
        clockEl.classList.toggle('is-urgent', speech432RemainSec > 0 && speech432RemainSec <= 5);
      }
      if (fillEl) {
        const pct = Math.max(0, Math.min(100, (leftMs / totalMs) * 100));
        fillEl.style.width = `${pct}%`;
        fillEl.classList.toggle('is-urgent', speech432RemainSec > 0 && speech432RemainSec <= 5);
      }
      if (leftMs <= 0) {
        stopSpeech432Countdown();
        playSpeechCueBeep(880, 220);
        const nextR = (speechRoundIdx + 1) % 3;
        const nextSec = secList[nextR];
        notify(speechTimerMode === '432'
          ? `🔔 Round ${(speechRoundIdx % 3) + 1} (${curSec}s) done! Tap 'Next Round' for a faster ${nextSec}s sprint.`
          : `🔔 Round ${(speechRoundIdx % 3) + 1} (${curSec}s) done! Tap 'Next Round' to keep polishing at a steady pace.`);
        render();
      }
    }, 100);
    render();
  };

  // Plain-Chinese 3-Step Top Bar (zero cryptic jargon)
  const planBtn = btn(speechPlanActive?(speechPlanCountdownSec>0?`🧠 Planning (${speechPlanCountdownSec}s)`:'🧠 Keyword Retell'):'🧠 15s Outline',()=>{
      if(speechPlanTimer){clearInterval(speechPlanTimer);speechPlanTimer=null;}
      speechPlanActive=!speechPlanActive;
      if(speechPlanActive){
        speechPlanCountdownSec=15;
        notify("🧠 15s Anti-Script Outline on: transcript hidden—speak from the 3 keyword cues!");
        speechPlanTimer=setInterval(()=>{
          if(!speechPlanActive){clearInterval(speechPlanTimer);speechPlanTimer=null;return;}
          speechPlanCountdownSec=Math.max(0,speechPlanCountdownSec-1);
          const badge=document.getElementById('yd-speech-plan-timer');
          const topBtn=document.getElementById('yd-speech-plan-btn');
          if(badge)badge.textContent=speechPlanCountdownSec>0?`⏱️ Planning ${speechPlanCountdownSec}s (script hidden)`:"🚀 15s up! Speak from the keywords now";
          if(topBtn)topBtn.textContent=speechPlanCountdownSec>0?`🧠 Planning (${speechPlanCountdownSec}s)`:"🧠 Speaking from Keywords";
          if(speechPlanCountdownSec<=0){clearInterval(speechPlanTimer);speechPlanTimer=null;playSpeechCueBeep(740,180);}
        },1000);
      }
      render();
    },speechPlanActive?'btn primary small-btn':'btn ghost small-btn');
  planBtn.id='yd-speech-plan-btn';

  const timerToggleBtn = btn(
    speech432Expanded ? '⏱️ Hide Retell Timer' : '⏱️ Retell Timer',
    () => {
      speech432Expanded = !speech432Expanded;
      if (!speech432Expanded) stopSpeech432Countdown();
      render();
    },
    speech432Expanded ? 'btn primary small-btn' : 'btn ghost small-btn'
  );

  spBar.append(
    planBtn,
    timerToggleBtn,
    btn(complexLabOpen?'🧩 Hide Complex Lab':'🧩 Complex Sentences',()=>{complexLabOpen=!complexLabOpen;if(complexLabOpen)notify("🧩 Complex Frame Lab expanded: practice today's speech lines with instant local checks!");render();},complexLabOpen?'btn primary small-btn':'btn ghost small-btn')
  );
  app.append(spBar);

  // Placeholder slot for Echo Shadowing Bar (wired directly to real <audio> + speechSegments below!)
  const echoSlot = div('speech-echo-slot');
  app.append(echoSlot);

  if(complexLabOpen){app.append(renderComplexImitationLab());}
  const j=journeyStage()==='speech'?data.dailyJourney:null;
  const _rawPool=j?journeySpeeches():(data.speeches||[]);const pool=typeof mergeBuiltinSurgerySpeeches==='function'?mergeBuiltinSurgerySpeeches(_rawPool):_rawPool;
  const box=section('reading-page speech-chamber');
  if(pool.length>1){const select=el('select','','select');for(const item of pool){const opt=el('option',item.title);opt.value=item.id;select.append(opt);}select.value=speech.id;
  select.addEventListener('change',()=>{pauseJourneySpeech();selectedSpeechId=select.value;render();});box.append(field("Select Speech",select));}
  box.append(h('h2',speech.title),p(`Source: ${speech.authorOrSpeaker||speech.sourceType||"User Script"} · ${speech.sourceId}`,'tiny'));
  try{const _pace=createSpeechPaceBadge(speech.scriptEn);if(_pace)box.append(_pace);}catch{}

  if(speech432Expanded){
    const timerCard = div('speech-432-card');
    timerCard.id = 'yd-speech-432-card';
    const headRow = div('speech-432-head');
    const modeTitle = speechTimerMode === '432'
      ? `⏱️ 3-Round Fluency Sprint · Round ${(speechRoundIdx % 3) + 1}/3 (24s → 18s → 14s)`
      : `🎯 Steady Pronunciation Polish · Round ${(speechRoundIdx % 3) + 1}/3 (${curSec}s)`;
    const clock = el('span', `${Number(speech432RemainSec || curSec).toFixed(1)}s`, `speech-432-clock${speech432RemainSec > 0 && speech432RemainSec <= 5 ? ' is-urgent' : ''}`);
    clock.id = 'yd-speech-432-clock';
    headRow.append(el('strong', modeTitle), clock);
    const modeExplain = p(
      speechTimerMode === '432'
        ? "Deliver the same passage 3 times with shrinking time limits to build fluency and cut hesitation."
        : "3 rounds at a steady 20s—no rushing, focus on clean pronunciation, linking, and grammar.",
      'tiny subtle speech-432-desc'
    );
    const modeSwitchRow = div('speech-432-modes');
    modeSwitchRow.append(
      btn('Fluency Speed-Up (24→18→14s)', () => {
        stopSpeech432Countdown();
        speechTimerMode = '432';
        speechRoundIdx = 0;
        speech432RemainSec = MINI_432_SECONDS[0];
        render();
      }, speechTimerMode === '432' ? 'btn primary small-btn' : 'btn ghost small-btn'),
      btn('Steady Clarity (20s×3)', () => {
        stopSpeech432Countdown();
        speechTimerMode = 'steady';
        speechRoundIdx = 0;
        speech432RemainSec = STEADY_REFINE_SECONDS[0];
        render();
      }, speechTimerMode === 'steady' ? 'btn primary small-btn' : 'btn ghost small-btn')
    );
    const bar = div('speech-432-bar');
    const fill = div(`speech-432-fill${speech432RemainSec > 0 && speech432RemainSec <= 5 ? ' is-urgent' : ''}`);
    fill.id = 'yd-speech-432-fill';
    fill.style.width = `${Math.max(0, Math.min(100, (Number(speech432RemainSec || curSec) / Math.max(1, curSec)) * 100))}%`;
    bar.append(fill);
    const nextRoundSec = secList[(speechRoundIdx + 1) % 3];
    const actionsRow = div('speech-432-actions');
    actionsRow.append(
      btn(speech432Running ? "⏸ Pause Timer" : "▶ Start Timer", startOrToggle432, 'btn primary small-btn'),
      btn("↺ Reset", () => { stopSpeech432Countdown(); speech432RemainSec = curSec; render(); }, 'btn secondary small-btn'),
      btn(`⏭ Next Round (${nextRoundSec}s)`, () => { stopSpeech432Countdown(); speechRoundIdx = (speechRoundIdx + 1) % 3; speech432RemainSec = nextRoundSec; render(); }, 'btn ghost small-btn')
    );
    timerCard.append(headRow, modeExplain, modeSwitchRow, bar, actionsRow);
    box.append(timerCard);
  }
  if(speechPlanActive){
    const anchors=extractSpeechAnchorKeywords(speech.scriptEn,3);
    const planCard=div('reading-mode-banner speech-plan-banner');
    planCard.id='yd-speech-plan-card';
    const timerSpan=el('span',speechPlanCountdownSec>0?`⏱️ Planning ${speechPlanCountdownSec}s (script hidden)`:"🚀 15s up! Speak from the keywords now",'tiny');
    timerSpan.id='yd-speech-plan-timer';
    const chipsWrap=div('speech-anchor-chips');
    anchors.forEach((a,i)=>{
      chipsWrap.append(el('span',`#${i+1} ${a}`,'badge'));
    });
    const go432Btn = btn(`▶ Start ${curSec}s Off-Script Timer Now`, () => {
      speech432Expanded = true;
      speech432RemainSec = curSec;
      startOrToggle432();
    }, 'btn primary small-btn');
    planCard.append(timerSpan,chipsWrap,go432Btn);
    box.append(planCard);
  }

  // Compact single-screen player (Pocket Radio style) + hidden native <audio>
  const playerPanel=section('audio-study-controls speech-compact-player');
  const audio=el('audio');audio.preload='metadata';audio.controls=false;audio.style.display='none';audio.setAttribute('aria-label',"Full English speech audio");
  activeAudio=audio;
  const seek=el('input','','audio-scrubber-range');seek.type='range';seek.min='0';seek.max='1';seek.step='.1';seek.value='0';seek.disabled=true;seek.setAttribute('aria-label',"Speech audio progress");
  const time=el('span','0:00 / --:--','tiny speech-time-pill');
  const status=p("Checking local full-speech audio…",'tiny speech-status-line');

  const back=btn('-5s',()=>{const at=clampSpeechSeek(audio.currentTime,-5,audio.duration);if(at!==null)audio.currentTime=at;},'btn secondary radio-seek-btn',true);
  const activeSurgery = typeof resolveSpeechSurgery === 'function' ? resolveSpeechSurgery(speech) : null;
  let speechCloudLoading = false;
  const ensureSeekableSpeechAudio = async ({ autoPlay = false, seekIdx = null } = {}) => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) return true;
    const cfg = loadAiConfig();
    if (!isCloudTtsReady(cfg) || radioOfflineOnly) return false;
    if (speechCloudLoading) return false;
    speechCloudLoading = true;
    play.disabled = true;
    status.textContent = "⏳ Loading seekable voice (~5s once, then cached permanently)…";
    try {
      const entry = await fetchGeminiAudioEntry(speech.scriptEn, cfg);
      if (activeAudio !== audio || !audio.isConnected || !entry?.url) return false;
      const loaded = await new Promise((resolve) => {
        const onMeta = () => { cleanup(); resolve(true); };
        const onErr = () => { cleanup(); resolve(false); };
        const timer = setTimeout(() => { cleanup(); resolve(Number.isFinite(audio.duration) && audio.duration > 0); }, 8000);
        const cleanup = () => { clearTimeout(timer); audio.removeEventListener('loadedmetadata', onMeta); audio.removeEventListener('error', onErr); };
        audio.addEventListener('loadedmetadata', onMeta);
        audio.addEventListener('error', onErr);
        audio.src = entry.url;
        audio.playbackRate = Number(rate.value) || 1;
        audio.load();
      });
      if (!loaded || activeAudio !== audio || !audio.isConnected) return false;
      status.textContent = entry.fromCache
        ? "💾 Cached voice ready · Scrubber, -5s/+5s & A–B loop unlocked."
        : "✨ Voice cached permanently · Scrubber, -5s/+5s & A–B loop unlocked.";
      if (seekIdx !== null && speechSegments[seekIdx] && Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = Math.max(0, Math.min(audio.duration - 0.05, speechSegments[seekIdx].startSec));
      }
      if (autoPlay) {
        await audio.play().catch(() => { status.textContent = "Voice ready · Tap ▶ Play to start."; });
      }
      return true;
    } catch {
      return false;
    } finally {
      speechCloudLoading = false;
      if (activeAudio === audio) play.disabled = false;
    }
  };

  const play=btn("▶ Play",async()=>{
    if(!Number.isFinite(audio.duration)||audio.duration<=0){
      const ok=await ensureSeekableSpeechAudio({autoPlay:true});
      if(!ok)speakComplexModel(speech.scriptEn,Number(rate.value)||1.0,{mediaTitle:speech.title});
      return;
    }
    if(audio.paused)audio.play().catch(()=>{status.textContent="Tap Play once more to start audio.";});else audio.pause();
  },'btn primary radio-play-btn',true);
  const forward=btn('+5s',()=>{const at=clampSpeechSeek(audio.currentTime,5,audio.duration);if(at!==null)audio.currentTime=at;},'btn secondary radio-seek-btn',true);

  const rate=el('select','','select speech-rate-select');for(const speed of [.75,.9,1,1.15,1.25]){const option=el('option',speed+'×');option.value=String(speed);rate.append(option);}rate.value='1';rate.setAttribute('aria-label',"Speech playback speed");rate.addEventListener('change',()=>{audio.playbackRate=Number(rate.value);});
  let a=null,b=null,loop=false;
  let segLoop=false,segLoopIdx=-1,masked=Boolean(speechPlanActive),userScrolled=false,lastActiveIdx=-1;
  if(readingBlurMode)masked=true;
  let speechSegments=(activeSurgery&&Array.isArray(activeSurgery.rows)&&activeSurgery.rows.length)
    ?(()=>{let cursor=0;const weights=activeSurgery.rows.map(r=>Math.max(12,String(r.speakText||'').length));const sum=weights.reduce((x,y)=>x+y,0)||1;return activeSurgery.rows.map((r,idx)=>{const dur=Number(((weights[idx]/sum)*40).toFixed(2));const startSec=Number(cursor.toFixed(2));cursor+=dur;return {index:idx,text:r.speakText,startSec,endSec:Number(cursor.toFixed(2))};});})()
    :buildAutoSyncedSegments({title:speech.title,text:speech.scriptEn},0);
  let activeEchoStopSec = null;
  let activeEchoResolver = null;
  let activeEchoSentenceIdx = 0;

  const clearEchoPlaybackWaiter = (result = null) => {
    activeEchoStopSec = null;
    if (activeEchoResolver) {
      const fn = activeEchoResolver;
      activeEchoResolver = null;
      fn(result);
    }
  };

  const btnSegLoop=btn("🔁 Loop Line",()=>{
    segLoop=!segLoop;
    if(segLoop){
      loop=false;btnLoop.textContent='A–B';
      const curIdx=Math.max(0,findActiveSegmentIndex(speechSegments,audio.currentTime||0));
      segLoopIdx=curIdx;
      btnSegLoop.className='btn primary small-btn';
      btnSegLoop.textContent=`🔁 Loop Line #${curIdx+1}`;
      status.textContent=`Looping line ${curIdx+1}; tap any subtitle line to switch.`;
    }else{
      segLoopIdx=-1;
      btnSegLoop.className='btn ghost small-btn';
      btnSegLoop.textContent="🔁 Loop Line";
      status.textContent="Line loop off.";
    }
    refreshSubtitleHighlights();
  },'btn ghost small-btn');
  const btnA=btn("Set A",()=>{if(Number.isFinite(audio.duration)){a=audio.currentTime;loop=false;status.textContent=`Start A set (${audioTime(a)})`;}} ,'btn ghost small-btn');
  const btnB=btn("Set B",()=>{if(isValidAudioLoop(a,audio.currentTime,audio.duration)){b=audio.currentTime;status.textContent=`End B set (${audioTime(b)})`;}else status.textContent="Set A first, then a later B.";},'btn ghost small-btn');
  const btnLoop=btn('A–B',()=>{loop=!loop;if(!isValidAudioLoop(a,b,audio.duration)){loop=false;status.textContent="Set valid A/B points first.";return;}if(loop){segLoop=false;segLoopIdx=-1;btnSegLoop.className='btn ghost small-btn';btnSegLoop.textContent="🔁 Loop Line";}btnLoop.textContent=loop?"Stop A–B":'A–B';if(loop){audio.currentTime=a;audio.play().catch(()=>status.textContent="Tap Play to start the loop.");}},'btn ghost small-btn');

  const scrubberRow=div('audio-scrubber-row');scrubberRow.append(time,seek);
  const transportRow=div('speech-transport-row');transportRow.append(back,play,forward);
  const toolsRow=div('speech-tools-row');toolsRow.append(rate,btnSegLoop,btnA,btnB,btnLoop);
  playerPanel.append(audio,scrubberRow,transportRow,toolsRow,status);

  // Live Synced Scrolling Subtitle Teleprompter (adapted from Pocket Radio)
  const subPanel=section('radio-subtitle-panel speech-subtitle-panel');
  const subToolbar=div('radio-sub-toolbar');
  let echoWidgetRef = null;
  const applySpeechMaskState = (nextMasked) => {
    masked = Boolean(nextMasked);
    readingBlurMode = masked;
    toggle.textContent = masked ? "👁️ Show Script" : "🙈 Hide Script";
    toggle.className = masked ? 'btn primary small-btn' : 'btn secondary small-btn';
    subList.querySelectorAll('.radio-sub-line').forEach(elRow => elRow.classList.toggle('is-masked', masked));
    if (echoWidgetRef && typeof echoWidgetRef._syncBlur === 'function') echoWidgetRef._syncBlur(masked);
    return masked;
  };
  const toggle=btn(masked?"👁️ Show Script":"🙈 Hide Script",()=>{
    applySpeechMaskState(!masked);
  },masked?'btn primary small-btn':'btn secondary small-btn');
  subToolbar.append(el('span',"📜 Synced Subtitles · Tap to play · Hold 0.8x loop",'tiny'),toggle);
  const subList=div('radio-subtitle-list speech-subtitle-list');
  const scrollRowInsideSubList=(rowEl)=>{
    if(!rowEl||!subList)return;
    const targetTop=Math.max(0,rowEl.offsetTop-Math.max(0,(subList.clientHeight-rowEl.offsetHeight)/2));
    if(typeof subList.scrollTo==='function'){subList.scrollTo({top:targetTop,behavior:preferredScrollBehavior()});}
    else{subList.scrollTop=targetTop;}
  };
  const recenterBtn=btn('🎯 Current Line',()=>{
    userScrolled=false;recenterBtn.hidden=true;
    const activeEl=subList.querySelector('.radio-sub-line.is-active');
    if(activeEl)scrollRowInsideSubList(activeEl);
  },'btn primary small-btn radio-sub-recenter-btn');
  recenterBtn.hidden=true;
  let programmaticScroll=false;
  subList.addEventListener('scroll',()=>{if(!programmaticScroll){userScrolled=true;recenterBtn.hidden=false;}},{passive:true});

  const rowEls=[];
  const renderSubtitleRows=()=>{
    subList.replaceChildren();rowEls.length=0;
    if(activeSurgery && Array.isArray(activeSurgery.rows) && activeSurgery.rows.length && typeof buildInlineSurgeryRowContent==='function'){
      activeSurgery.rows.forEach((sRow,idx)=>{
        const seg=speechSegments[idx]||{startSec:0,endSec:0,text:sRow.speakText};
        const rowBtn=el('button','','radio-sub-line yd-sub-surgery-line'+(masked?' is-masked':''));
        rowBtn.type='button';
        const meta=div('radio-sub-line-meta');
        const lookupBtn=el('span',"🔍 Lookup",'radio-sub-lookup-btn');
        lookupBtn.setAttribute('role','button');
        lookupBtn.setAttribute('aria-label',"Look up words in this line");
        lookupBtn.addEventListener('click',(ev)=>{
          ev.stopPropagation();
          selectedParagraphText=sRow.speakText||seg.text;
          openAiLexiconDrawer('');
        });
        meta.append(el('span',`${sRow.label} → ${sRow.fixLabel}`,'radio-sub-role-badge'),el('span',Number.isFinite(audio.duration)&&audio.duration>0?audioTime(seg.startSec):'🔊 Tap to hear','radio-sub-time'),lookupBtn);
        rowBtn.append(meta,buildInlineSurgeryRowContent(sRow));
        rowBtn.addEventListener('click',()=>{
          activeEchoSentenceIdx = idx;
          clearEchoPlaybackWaiter({ ok: false });
          if(!Number.isFinite(audio.duration)||audio.duration<=0){
            refreshSubtitleHighlights(idx);
            void ensureSeekableSpeechAudio({autoPlay:true,seekIdx:idx}).then((ok)=>{
              if(!ok)speakComplexModel(sRow.speakText||seg.text,Number(rate.value)||1.0,{mediaTitle:speech.title});
            });
            return;
          }
          audio.currentTime=Math.max(0,Math.min(audio.duration-0.05,seg.startSec));
          if(segLoop){segLoopIdx=idx;btnSegLoop.textContent=`🔁 Loop Line #${idx+1}`;}
          userScrolled=false;recenterBtn.hidden=true;
          if(audio.paused)audio.play().catch(()=>{});
          refreshSubtitleHighlights(idx);
        });
        attachSubtitleHoldMicroLoop({rowEl:rowBtn,audioEl:audio,seg,stats:shadowingMicroLoopSessionStats});
        rowEls.push(rowBtn);
        subList.append(rowBtn);
      });
      return;
    }
    if(!speechSegments.length){
      const fallback=div('speech-script');fallback.textContent=speech.scriptEn;subList.append(fallback);return;
    }
    speechSegments.forEach((seg,idx)=>{
      const rowBtn=el('button','','radio-sub-line'+(masked?' is-masked':''));
      rowBtn.type='button';
      const meta=div('radio-sub-line-meta');
      const lookupBtn=el('span',"🔍 Lookup",'radio-sub-lookup-btn');
      lookupBtn.setAttribute('role','button');
      lookupBtn.setAttribute('aria-label',"Look up words in this line");
      lookupBtn.addEventListener('click',(ev)=>{
        ev.stopPropagation();
        selectedParagraphText=seg.text;
        openAiLexiconDrawer('');
      });
      meta.append(el('span',`Line ${idx+1}`,'radio-sub-role-badge'),el('span',audioTime(seg.startSec),'radio-sub-time'),lookupBtn);
      rowBtn.append(meta,el('div',seg.text,'radio-sub-text'));
      rowBtn.addEventListener('click',()=>{
        activeEchoSentenceIdx = idx;
        clearEchoPlaybackWaiter({ ok: false });
        if(!Number.isFinite(audio.duration)||audio.duration<=0){notify("Audio is loading, please wait.");return;}
        audio.currentTime=Math.max(0,Math.min(audio.duration-0.05,seg.startSec));
        if(segLoop){segLoopIdx=idx;btnSegLoop.textContent=`🔁 Loop Line #${idx+1}`;}
        userScrolled=false;recenterBtn.hidden=true;
        if(audio.paused)audio.play().catch(()=>{});
        refreshSubtitleHighlights(idx);
      });
      attachSubtitleHoldMicroLoop({rowEl:rowBtn,audioEl:audio,seg,stats:shadowingMicroLoopSessionStats});
      rowEls.push(rowBtn);
      subList.append(rowBtn);
    });
  };
  const refreshSubtitleHighlights=(forcedIdx=null)=>{
    if(!rowEls.length)return;
    const idx=forcedIdx!==null?forcedIdx:findActiveSegmentIndex(speechSegments,audio.currentTime||0);
    rowEls.forEach((rowBtn,i)=>{
      rowBtn.classList.toggle('is-active',i===idx);
      rowBtn.classList.toggle('is-looping',segLoop&&i===segLoopIdx);
    });
    if(idx>=0&&idx!==lastActiveIdx){
      lastActiveIdx=idx;
      const shouldAutoFollow=!audio.paused||forcedIdx!==null;
      if(shouldAutoFollow&&!userScrolled&&rowEls[idx]){
        programmaticScroll=true;
        scrollRowInsideSubList(rowEls[idx]);
        setTimeout(()=>{programmaticScroll=false;},350);
      }
    }
  };
  renderSubtitleRows();
  subPanel.append(subToolbar,subList,recenterBtn);

  // Real Sentence-Synced Echo Shadowing Helper (uses genuine MP3 audio segment & pauses right at seg.endSec!)
  const playSpeechSegmentForEcho = (targetIdx) => {
    clearEchoPlaybackWaiter({ ok: false });
    const total = speechSegments.length;
    if (!total) {
      const firstSent = String(speech.scriptEn || '').split(/(?<=[.!?])\s+/)[0];
      if (!firstSent) return Promise.resolve({ ok: false, reason: "No model lines in this speech yet." });
      const startedAt = Date.now();
      return speakComplexModel(firstSent, Number(rate.value) || 1.0).then(() => ({
        ok: true,
        durationMs: Math.max(2000, Date.now() - startedAt),
        sentenceIndex: 0,
        totalSentences: 1
      }));
    }
    const idx = ((targetIdx % total) + total) % total;
    activeEchoSentenceIdx = idx;
    const seg = speechSegments[idx];
    refreshSubtitleHighlights(idx);

    const hasRealAudio = Number.isFinite(audio.duration) && audio.duration > 0;
    if (!hasRealAudio) {
      const startedAt = Date.now();
      return speakComplexModel(seg.text, Number(rate.value) || 1.0).then(() => ({
        ok: true,
        durationMs: Math.max(2000, Date.now() - startedAt),
        sentenceIndex: idx,
        totalSentences: total
      }));
    }

    return new Promise((resolve) => {
      const startSec = Math.max(0, Math.min(audio.duration - 0.1, Number(seg.startSec) || 0));
      const endSec = Math.max(startSec + 0.6, Math.min(audio.duration, Number(seg.endSec) || audio.duration));
      const estDurationMs = Math.round(((endSec - startSec) / Math.max(0.5, audio.playbackRate || 1)) * 1000);
      activeEchoStopSec = endSec;
      activeEchoResolver = (res) => resolve(res || { ok: true, durationMs: estDurationMs, sentenceIndex: idx, totalSentences: total });
      audio.currentTime = startSec;
      audio.play().catch(() => {
        clearEchoPlaybackWaiter({ ok: false, reason: "Tap 'Play' below once to unlock browser audio before echo shadowing." });
      });
    });
  };

  try {
    echoWidgetRef = createEchoShadowWidget({
      isBlurred: masked,
      onToggleBlur: (nextFlag) => applySpeechMaskState(nextFlag),
      onPlaySentence: () => {
        const curIdx = Number.isFinite(audio.duration) && audio.duration > 0 && audio.currentTime > 0.2
          ? Math.max(0, findActiveSegmentIndex(speechSegments, audio.currentTime))
          : activeEchoSentenceIdx;
        return playSpeechSegmentForEcho(curIdx);
      },
      onNextSentence: () => playSpeechSegmentForEcho(activeEchoSentenceIdx + 1),
      onStopSentence: () => {
        clearEchoPlaybackWaiter({ ok: false });
        try { audio.pause(); } catch {}
      }
    });
    if (echoWidgetRef) echoSlot.append(echoWidgetRef);
  } catch {}

  const sync=()=>{const duration=audio.duration,ok=Number.isFinite(duration)&&duration>0;
   back.disabled=!ok;forward.disabled=!ok;seek.disabled=!ok;seek.max=String(ok?duration:1);seek.value=String(Math.min(ok?duration:0,audio.currentTime||0));
   time.textContent=`${audioTime(audio.currentTime)} / ${audioTime(duration)}`;play.textContent=audio.paused?"▶ Play":"⏸ Pause";};
  audio.addEventListener('loadedmetadata',()=>{
   if(Number.isFinite(audio.duration)&&audio.duration>0){
     speechSegments=rescaleSyncedSegments(speechSegments,audio.duration);
     renderSubtitleRows();
   }
   sync();refreshSubtitleHighlights();
  });
  audio.addEventListener('timeupdate',()=>{if(activeAudio!==audio)return;sync();accrueJourneySpeech();if(j?.speechRunning&&Date.now()-(window.__speechLastSaveAt||0)>15000){window.__speechLastSaveAt=Date.now();save();}
   if(activeEchoStopSec!==null && audio.currentTime>=activeEchoStopSec-0.05){
     const seg = speechSegments[activeEchoSentenceIdx];
     const durMs = seg ? Math.round(((seg.endSec - seg.startSec) / Math.max(0.5, audio.playbackRate || 1)) * 1000) : 3500;
     audio.pause();
     clearEchoPlaybackWaiter({ ok: true, durationMs: durMs, sentenceIndex: activeEchoSentenceIdx, totalSentences: speechSegments.length });
     return;
   }
   if(segLoop&&segLoopIdx>=0&&speechSegments[segLoopIdx]){
     const targetSeg=speechSegments[segLoopIdx];
     if(audio.currentTime>=targetSeg.endSec-0.05)audio.currentTime=targetSeg.startSec;
   }else if(loop&&isValidAudioLoop(a,b,audio.duration)&&audio.currentTime>=b-.02){
     audio.currentTime=a;
   }
   refreshSubtitleHighlights();
  });
  audio.addEventListener('play',()=>{if(j){j.speechRunning=true;j.speechLastTick=Date.now();}registerMediaSession({title:speech.title||'Speech Practice',artist:'YanDao Speech Chamber',album:'Speech Chamber',onPlay:()=>{audio.play().catch(()=>{});},onPause:()=>{audio.pause();}});sync();});
  audio.addEventListener('pause',()=>{pauseJourneySpeech();sync();});
  audio.addEventListener('ended',()=>{
   if(activeEchoStopSec!==null){
     const seg = speechSegments[activeEchoSentenceIdx];
     const durMs = seg ? Math.round(((seg.endSec - seg.startSec) / Math.max(0.5, audio.playbackRate || 1)) * 1000) : 3500;
     clearEchoPlaybackWaiter({ ok: true, durationMs: durMs, sentenceIndex: activeEchoSentenceIdx, totalSentences: speechSegments.length });
   }
   pauseJourneySpeech();sync();status.textContent="Playback finished.";
  });
  audio.addEventListener('error',()=>{clearEchoPlaybackWaiter({ ok: false, reason: "Audio failed to load." });pauseJourneySpeech();status.textContent="Audio failed to decode or load; check the source ZIP and MP3.";});
  seek.addEventListener('input',()=>{const at=clampSpeechSeek(Number(seek.value),0,audio.duration);if(at!==null){audio.currentTime=at;refreshSubtitleHighlights();}});

  // Built-in Quick Retelling Recorder + 1-Tap Native-vs-Me A/B Compare
  const retellRecBox = section('speech-retell-rec-panel');
  const retellRecHead = div('speech-retell-rec-head');
  const retellWeaknessId = `speech-retell:${speech.id}`;
  retellRecHead.append(
    el('strong', '🎙 Retell Self-Check · Compare'),
    btn('🔁 Compare (Model → Me)', async () => {
      try {
        const rows = await listRecordings({ weaknessId: retellWeaknessId, taskId: speech.id });
        const latest = rows.at(-1);
        if (!latest) return notify("Tap 'Start Recording' below to retell first, then A/B compare with the original!");
        notify("🎧 Playing Line 1 original → 0.45s pause → Your retelling…");
        await playSpeechSegmentForEcho(activeEchoSentenceIdx || 0);
        await new Promise(r => setTimeout(r, 450));
        await playLocalRecording(latest.id);
      } catch (err) {
        notify(`Compare playback unavailable: ${String(err?.message || err).slice(0, 40)}`);
      }
    }, 'btn secondary small-btn')
  );
  retellRecBox.append(
    retellRecHead,
    renderRecordingControls({
      weaknessId: retellWeaknessId,
      taskId: speech.id,
      attemptId: retellWeaknessId,
      role: 'original',
      text: speech.scriptEn,
      followAlong: false
    })
  );

  box.append(playerPanel,subPanel,retellRecBox);
  const transfer=renderSpeechTransfer(speech);if(transfer)box.append(transfer);
  box.append(lines(btn("Finish Speech / Continue",()=>completeSpeech(speech),'btn primary'),btn("🧩 Go to Complex Frame Lab →",()=>setPage('complexLab'),'btn secondary'),btn("Skip Speech",()=>completeSpeech(speech,true),'btn ghost')));
  app.append(box);
  // Only a verified cached speech Blob enables the seekable player; no fake audio.
  void (async()=>{try{
   const hash=await speechTextHash(speech.scriptEn);
   if(speech.scriptSha256&&speech.scriptSha256!==hash)throw Error("Speech script SHA-256 does not match the normalized original");
   const blob=await getSpeechClip(speech.scriptEn,speech.audioVoice||'af_heart');
   if(!blob){
    const cfg=loadAiConfig();
    if(isCloudTtsReady(cfg)&&!radioOfflineOnly){
     const cacheKey=makeTtsCacheKey(speech.scriptEn,activeTtsVoiceForKey(cfg));
     const hasCached=geminiAudioCache.has(cacheKey)||await hasPersistentTtsAudio(cacheKey);
     if(hasCached){
      const entry=await fetchGeminiAudioEntry(speech.scriptEn,cfg);
      if(activeAudio!==audio||!audio.isConnected)return;
      if(entry?.url){audio.src=entry.url;audio.load();play.disabled=false;status.textContent="💾 Cached seekable audio ready · Tap any line to jump & shadow.";return;}
     }
     play.disabled=false;
     status.textContent="Cloud voice ready · Tap ▶ Play once to unlock full scrubber, -5s/+5s & A–B loop.";
     return;
    }
    play.disabled=false;
    status.textContent=activeSurgery?"Tap Play or any 1-to-1 line below to shadow (device voice ready).":"Full MP3 for this speech isn't on this device; tap Play for voice TTS.";
    return;
   }
   if(activeAudio!==audio||!audio.isConnected)return;
   if(speechObjectUrl){try{URL.revokeObjectURL(speechObjectUrl);}catch{} speechObjectUrl=null;}
   speechObjectUrl=URL.createObjectURL(blob);audio.src=speechObjectUrl;audio.load();play.disabled=false;
   status.textContent="Full audio ready · Tap any subtitle line to jump and shadow.";
  }catch(error){if(activeAudio===audio)status.textContent="Speech audio unavailable: "+error.message;}})();
}
function renderSpeechTransfer(speech){
 const task=(data.dailyPack?.transferTasks||[]).find(row=>(row.taskRole==='speech_transfer'||row.task_role==='speech_transfer'||(row.tags||[]).some(tag=>String(tag).toLowerCase()==='speech_transfer'))&&(!row.sourceItemIds?.length||row.sourceItemIds.includes(speech.id)||row.source_item_ids?.includes(speech.id)));if(!task)return null;
 const prior=(data.speechTransferAttempts||[]).find(row=>row.taskId===task.id&&row.packId===data.dailyPack?.packId);const box=section('speech-transfer-panel');box.append(h('h3','Speech Transfer'),p("Answer the new-context question in your own words—no memorization or auto-scoring.",'subtle'),h('h4',task.prompt));const input=textarea(prior?.firstAnswer||'','Your independent answer in English…');input.classList.add('answer-input');
 const submit=()=>{const cur=(data.speechTransferAttempts||[]).find(r=>r.taskId===task.id&&r.packId===data.dailyPack?.packId)||prior;const recIds=cur?.recordingIds||[];if(!input.value.trim()&&!recIds.length){notify("Type an answer or record and save audio first.");return;}const row={id:cur?.id||`speech-transfer:${task.id}:${Date.now()}`,taskId:task.id,packId:data.dailyPack.packId,speechId:speech.id,firstAnswer:input.value.trim(),firstSubmittedAt:cur?.firstSubmittedAt||new Date().toISOString(),promptUsed:Boolean(data.speechTransferHints?.[task.id]),referenceViewed:Boolean(cur?.referenceViewed),evidenceType:'INDEPENDENT',recordingIds:recIds,status:input.value.trim()?'UNASSESSED':'VOICE_UNASSESSED'};data.speechTransferAttempts=[...(data.speechTransferAttempts||[]).filter(x=>x.id!==row.id),row];if(save()){notify(row.firstAnswer?"✓ Independent answer submitted!":`✓ Audio response submitted (${recIds.length} clip(s))!`);render();}};
 box.append(field('Independent first response',input),btn("Show Hint",()=>{data.speechTransferHints??={};data.speechTransferHints[task.id]=true;save();render();},'btn ghost'),btn("Submit Answer",submit,'btn primary'));if(data.speechTransferHints?.[task.id]&&task.hints?.length)box.append(p(`Hint: ${task.hints[0]}`,'hint'));
 if(!prior)box.append(renderRecordingControls({weaknessId:`speech-transfer:${task.id}`,taskId:task.id,attemptId:`speech-transfer:${task.id}`,role:'original',onSaved:row=>{const current=(data.speechTransferAttempts||[]).find(x=>x.taskId===task.id)||{id:`speech-transfer:${task.id}`,taskId:task.id,packId:data.dailyPack.packId,speechId:speech.id,firstAnswer:'',firstSubmittedAt:new Date().toISOString(),evidenceType:'INDEPENDENT',status:'UNASSESSED'};current.recordingIds=[...new Set([...(current.recordingIds||[]),row.id])];data.speechTransferAttempts=[...(data.speechTransferAttempts||[]).filter(x=>x.id!==current.id),current];save();}}));
 if(prior){box.append(p(`1st attempt status: ${prior.evidenceType||'UNASSESSED'}${prior.recordingIds?.length?" · Recording saved":''}`,'hint'),btn(prior.referenceViewed?"Reference shown":"Show Reference",()=>{prior.referenceViewed=true;prior.evidenceType='PROMPTED';if(save())render();},'btn ghost'));if(prior.referenceViewed){box.append(p(`Reference: ${task.referenceAnswer||"Not provided"}`,'small-block'));const retry=textarea(prior.retryAnswer||'','Answer again without looking at the reference…');box.append(field('Optional no-prompt retry',retry),btn("Save Retry Answer",()=>{prior.retryAnswer=retry.value;prior.retrySubmittedAt=new Date().toISOString();prior.evidenceType='REVISED';if(save())render();},'btn secondary'));}}
 return box;
}
function renderReadingRetelling(reading){
 const prior=(data.readingRetellingAttempts||[]).filter(x=>x.readingId===reading.id),last=prior.at(-1)||null;const box=section('reading-retelling-panel');box.append(h('h3','English Retelling'));
 const draft=el('textarea','','textarea');draft.placeholder='Describe the main idea, two key details, and one application in English…';draft.rows=5;draft.value=last?.firstAnswer||'';draft.classList.add('answer-input');draft.setAttribute('autocorrect','off');draft.setAttribute('autocapitalize','off');draft.setAttribute('spellcheck','false');draft.autocomplete='off';
 const latestRetelling=()=>(data.readingRetellingAttempts||[]).filter(x=>x.readingId===reading.id).at(-1)||null;
 const submit=()=>{
   const at=composeReadingRetellingSubmission({reading,packId:data.dailyPack?.packId||null,current:latestRetelling(),answer:draft.value});
   if(!at){notify("Type your retelling or save a recording first.");return;}
   data.readingRetellingAttempts=[...(data.readingRetellingAttempts||[]).filter(x=>x.id!==at.id),at];
   if(save()){
     notify(at.firstAnswer?(at.recordingIds?.length?`✓ Retelling submitted (text + ${at.recordingIds.length} audio clip(s))!`:"✓ Independent retelling submitted!"):`✓ Audio retelling submitted (${at.recordingIds.length} clip(s))!`);
     render();
   }
 };
 const retellMw=renderMissionWordsBar(draft,`retell:${reading.id}`);if(retellMw)box.append(retellMw);box.append(field('Independent first response',draft),lines(renderDictationAssistButton(draft),btn(last?.firstSubmittedAt?"✓ Update Retelling":"Submit Retelling",submit,'btn primary'),btn(retellingRefVisible[reading.id]?"▲ Hide Source / Hints":"Show Source / Hints",()=>{
   const willOpen=!retellingRefVisible[reading.id];
   retellingRefVisible[reading.id]=willOpen;
   if(willOpen){
     const row=latestRetelling()||{id:`retelling:${reading.id}:${Date.now()}`,readingId:reading.id,packId:data.dailyPack?.packId||null,firstAnswer:draft.value,firstSubmittedAt:new Date().toISOString(),recordingIds:[]};
     row.referenceViewed=true;row.promptUsed=true;
     data.readingRetellingAttempts=[...(data.readingRetellingAttempts||[]).filter(x=>x.id!==row.id),row];
     save();
   }
   render();
 },'btn ghost')));
 if(last?.firstSubmittedAt){
   const parts=[];
   if(last.firstAnswer)parts.push("Text");
   if(last.recordingIds?.length)parts.push(`Audio (${last.recordingIds.length} clip(s))`);
   const receipt=div('submitted-recording-receipt is-attached');
   receipt.append(p(`✅ Retelling submitted (${parts.join(' + ')||"Saved"}) · Tap 'Show Source / Hints' above to self-check, or continue.`,'submitted-recording-title'));
   box.append(receipt);
 }
 const attempt=last||{id:`retelling:${reading.id}:draft`,readingId:reading.id,packId:data.dailyPack?.packId||null,recordingIds:[]};box.append(renderRecordingControls({weaknessId:`reading-retelling:${reading.id}`,taskId:reading.id,attemptId:attempt.id,role:'original',onSaved:row=>{const current=(data.readingRetellingAttempts||[]).find(x=>x.id===attempt.id)||attempt;current.recordingIds=[...new Set([...(current.recordingIds||[]),row.id])];data.readingRetellingAttempts=[...(data.readingRetellingAttempts||[]).filter(x=>x.id!==current.id),current];save();render();}}));
 const chapterBoldTargets=[...new Set(Array.from(String(reading?.text||'').matchAll(/\*\*([A-Za-z][A-Za-z'\s-]{1,30})\*\*/g),m=>m[1].trim().toLowerCase()))];
 const liveDiagBar=div('tiny subtle retelling-live-diag');
 const updateLiveDiag=()=>{
   const d=analyzeDiscourseAndChunks(draft.value,{referenceText:reading?.text||'',targetPhrases:chapterBoldTargets});
   const rich=analyzeOutputRichness(draft.value);
   const extras=[];
   if(rich.awlHits.length)extras.push(`AWL ${rich.awlHits.length}`);
   if(rich.mtld)extras.push(`MTLD ${rich.mtld}`);
   else if(rich.wordCount>=8)extras.push(`TTR ${rich.ttrPct}%`);
   if(rich.fillers>0)extras.push(`Fillers ${rich.fillers}`);
   if(rich.overused.length)extras.push(`Repeated: ${rich.overused.join(', ')}`);
   liveDiagBar.textContent=`📊 Live check: ${d.wordCount} words · ${d.sentenceBreaks} sentences · targets ${d.targetHits.length}/${chapterBoldTargets.length}${extras.length?' · '+extras.join(' · '):''}${d.runOnDetected?" · ⚠️ Add periods to split sentences":''}`;
 };
 updateLiveDiag();
 draft.addEventListener('input',updateLiveDiag);
 box.append(liveDiagBar);
 if(last?.firstAnswer){box.append(renderDiscourseDiagnosticCard(last.firstAnswer,{referenceText:reading.text,targetPhrases:chapterBoldTargets}));if(last?.retryAnswer){const _diffC=createUpgradeDiffCard(last.firstAnswer,last.retryAnswer);if(_diffC)box.append(_diffC);}}
 if(last?.firstAnswer){box.append(renderAiReplyWidget("🤖 AI English Retelling Review",()=>askAiCritiqueOutput({prompt:`Retell the article: ${reading.title}`,userAnswer:last.firstAnswer,referenceAnswer:reading.text.slice(0,800)})));}
 if(last?.referenceViewed && retellingRefVisible[reading.id]){
   const refWrap=section('retelling-ref-box');
   const refHead=div('journey-flow-top');
   refHead.append(el('span',"Reference Text & Hints",'eyebrow'),btn("▲ Collapse",()=>{retellingRefVisible[reading.id]=false;render();},'btn ghost small-btn'));
   const jumpTopBtn=btn("⬆ Back to Passage",()=>{
     const art=document.getElementById('reading-article');
     if(art)art.scrollIntoView({behavior:preferredScrollBehavior(),block:'start'});
   },'btn secondary small-btn');
   const cleanPreview=String(reading.text||'').replace(/\*\*/g,'').split(/(?<=[.!?])\s+/).slice(0,2).join(' ');
   const hintLines=[];
   if(chapterBoldTargets.length)hintLines.push(`Keyword cues: ${chapterBoldTargets.slice(0,8).join(' · ')}`);
   if(cleanPreview)hintLines.push(`Opening cue: ${cleanPreview.length>150?cleanPreview.slice(0,147)+'…':cleanPreview}`);
   refWrap.append(refHead,jumpTopBtn);
   hintLines.forEach(t=>refWrap.append(p(t,'tiny subtle')));
   box.append(refWrap);
 }
 if(last?.referenceViewed){
   const retry=textarea(last.retryAnswer||'','After checking the reference, write a fresh retelling without looking at it…');
   const saveRetryBtn=btn(last.retryAnswer?"✓ Update Retry Retelling":"Save Retry Retelling",()=>{
     const val=String(retry.value||'').trim();
     if(!val){notify("Enter your English retry retelling first.");return;}
     const cur=latestRetelling()||last;
     cur.retryAnswer=val;
     cur.retrySubmittedAt=new Date().toISOString();
     data.readingRetellingAttempts=[...(data.readingRetellingAttempts||[]).filter(x=>x.id!==cur.id),cur];
     if(save()){notify("✓ Retry retelling saved!");render();}
   },'btn primary');
   box.append(field("Optional no-prompt retry",retry),lines(saveRetryBtn,last.retrySubmittedAt?el('span',"✓ Retry saved",'chip tiny'):el('span','')));
 }
 return box;
}

function applyReadingMarkHarvest(reading, mark, { tier, recalled }) {
  const now = new Date().toISOString();
  let savedItemId = mark.savedItemId || null;
  let savedStatus = mark.savedStatus || 'UNSAVED';
  if (tier === 'promote') {
    const incoming = [{
      id: readingCardId({ readingId: reading.id, kind: 'word', target: mark.wordText, context: mark.originalSentence, source: reading.title }),
      kind: 'word',
      contentType: 'Words',
      target: mark.wordText,
      originalText: mark.wordText,
      example: mark.originalSentence,
      context: mark.originalSentence,
      readingId: reading.id,
      paragraphIndex: mark.paragraphIndex,
      source: reading.title,
      sourceTitle: reading.title,
      group: 'Reading',
      tags: ['Reading Materials', 'HarvestPromoted'],
      learningStage: 'new',
      createdAt: now
    }];
    const merged = mergeItems(data.items, incoming);
    data.items = merged.items;
    savedItemId = incoming[0].id;
    savedStatus = 'SAVED';
    const hTk = String(mark.wordText || '').toLowerCase().trim();
    if (hTk) {
      if ((recalled === true || recalled === false) && mark.fsrsHarvestSyncedAt !== todayKey()) {
        data.fsrsState = data.fsrsState || {};
        const hRating = recalled === true ? 3 : 1;
        data.fsrsState[hTk] = scheduleFsrsReview(data.fsrsState[hTk], hRating, { ...FSRS_SKILL_PRESETS.vocab, desiredRetention: data.settings?.desiredRetention ?? FSRS_SKILL_PRESETS.vocab.desiredRetention, nowMs: Date.now(), cardKey: hTk });
      }
      const existingQ = Array.isArray(data.streamAQueue) ? data.streamAQueue : [];
      const alreadyQueued = existingQ.some(q => q && (q.id === `harvest:${hTk}` || String(q.term || '').trim().toLowerCase() === hTk));
      if (!alreadyQueued) {
        toggleStreamAQueueItem(data, { id: `harvest:${hTk}`, term: mark.wordText, kind: 'word', note: String(mark.originalSentence || '').slice(0, 60), source: 'reading_harvest' });
      }
    }
  }
  let oneTargetCheck = mark.oneTargetCheck || null;
  if (mark.originalSentence && typeof checkOneTargetSentence === 'function') {
    try {
      const knownWords = [...new Set([...(Array.isArray(data.masteredVocabWords) ? data.masteredVocabWords : Object.keys(data.masteredVocabWords || {})), ...(data.items || []).filter(x => x.kind === 'word' && x.status === 'K').map(x => x.target)])];
      oneTargetCheck = checkOneTargetSentence(mark.originalSentence, knownWords);
    } catch {}
  }
  const syncedToday = (tier === 'promote' && (recalled === true || recalled === false)) ? todayKey() : (mark.fsrsHarvestSyncedAt || null);
  data.readingMarks = (data.readingMarks || []).map(row =>
    row.id === mark.id
      ? {
          ...row,
          harvestTier: tier,
          harvestRecalled: typeof recalled === 'boolean' ? recalled : row.harvestRecalled,
          harvestedAt: now,
          fsrsHarvestSyncedAt: syncedToday,
          oneTargetCheck,
          savedStatus,
          savedItemId
        }
      : row
  );
  readingHarvestRevealed = false;
  readingHarvestActiveMarkId = null;
  readingHarvestStep = 'encode';
  readingHarvestChoicePicked = null;
  if (save()) {
    const labelMap = { promote: "🔥 Harvested as tomorrow's must-test word", passive: "👁️ Marked as recognition-only (kept out of tomorrow's quiz)", drop: "🗑️ Skipped (excluded from tomorrow's pack)" };
    notify(`${mark.wordText}: ${labelMap[tier] || "Processed"}`);
    render();
  }
}

async function fetchHarvestInlineGloss(mark, card, { force = false } = {}) {
  if (!mark || !card?.word || readingHarvestAiBusyId === mark.id) return;
  if (!force && readingHarvestAiAttemptedIds.has(mark.id)) return;
  const cfg = loadAiConfig();
  if (!isAiTutorReady(cfg)) return;
  readingHarvestAiAttemptedIds.add(mark.id);
  readingHarvestAiBusyId = mark.id;
  render();
  try {
    const prompt = buildHarvestAiGlossPrompt(card.word, card.originalSentence);
    const reply = await askAiFreeTutor({ question: prompt, context: card.originalSentence || card.word });
    const parsed = parseHarvestAiGlossResponse(reply);
    if (parsed) {
      mark.savedGloss = parsed;
      data.readingMarks = (data.readingMarks || []).map(row => row.id === mark.id ? { ...row, savedGloss: parsed } : row);
      save();
    }
  } catch {
    // Non-blocking: offline fallback & manual note stay available
  } finally {
    if (readingHarvestAiBusyId === mark.id) readingHarvestAiBusyId = null;
    render();
  }
}

function speakHarvestWordAndSentence(word, sentence = '') {
  const cleanWord = String(word || '').replace(/\*\*([^*\n]{1,80})\*\*/g, '$1').trim();
  const cleanSent = String(sentence || '').replace(/\*\*([^*\n]{1,80})\*\*/g, '$1').trim();
  const phrase = cleanWord && cleanSent ? `${cleanWord}. ${cleanSent}` : (cleanSent || cleanWord);
  if (!phrase) return false;
  try {
    const cfg = loadAiConfig();
    if (isCloudTtsReady(cfg) && !radioOfflineOnly) {
      void speakWithGeminiOrFallback(phrase, { silentFallback: true });
      return true;
    }
  } catch {}
  // Synchronous device TTS call inside the tap handler so iOS Safari never loses user-gesture activation
  return speakDevice(phrase);
}
function renderReadingWordHarvestBridge(reading, marks) {
  if (!Array.isArray(marks) || !marks.length) return null;
  const summary = summarizeHarvestProgress(marks);
  const box = section('reading-harvest-bridge');
  box.id = 'yd-reading-harvest-bridge';

  const headRow = div('journey-flow-top');
  headRow.append(
    el('span', "🌾 WORD HARVEST 2.0", 'eyebrow'),
    el('span', `Harvested ${summary.harvested}/${summary.total} · 🔥 Must-Test ${summary.promoted} · 👁️ Passive ${summary.passive} · 🗑️ Skipped ${summary.dropped}`, 'tiny')
  );
  box.append(
    headRow,
    h('h3', summary.completed && !readingHarvestForceShow ? "All marked words harvested for this article" : "Understand First, Then Quick-Check · 2-Step Harvest"),
    p("Step 1: hear and understand the meaning & collocations. Step 2: quick-check in context and route for tomorrow.", 'tiny subtle')
  );

  const pendingMarks = marks.filter(m => !['promote', 'passive', 'drop'].includes(m.harvestTier));
  let activeMark = marks.find(m => m.id === readingHarvestActiveMarkId) || pendingMarks[0] || null;

  if (!activeMark || (summary.completed && !readingHarvestForceShow)) {
    const chips = div('harvest-summary-chips');
    for (const m of marks) {
      const icon = m.harvestTier === 'promote' ? '🔥' : m.harvestTier === 'passive' ? '👁️' : '🗑️';
      const chip = el('button', `${icon} ${m.wordText}`, `badge harvest-chip is-${m.harvestTier || 'pending'}`);
      chip.type = 'button';
      chip.title = "Tap to review or change routing";
      chip.addEventListener('click', () => {
        readingHarvestActiveMarkId = m.id;
        readingHarvestRevealed = false;
        readingHarvestStep = 'encode';
        readingHarvestChoicePicked = null;
        readingHarvestForceShow = true;
        render();
      });
      chips.append(chip);
    }
    box.append(chips);
    return box;
  }

  const card = buildHarvestCard(activeMark, {
    archive: data.dailyPack?.originalWordArchive || [],
    vocabPractice: data.dailyPack?.vocabularyPractice || [],
    items: data.items || []
  });

  const stageCard = div('harvest-active-card');
  const posIdx = marks.findIndex(m => m.id === activeMark.id) + 1;
  const isEncodeStep = readingHarvestStep !== 'check';
  stageCard.append(el('div', `Word ${posIdx} / ${marks.length} · ${isEncodeStep ? "Step 1: Understand First" : "Step 2: Context Check & Route"}`, 'tiny subtle'));

  if (isEncodeStep) {
    // STEP 1: Encode First — Target Word + 1-Tap Audio + Highlighted Context Sentence + Bilingual/Offline Meaning
    const wordRow = div('journey-flow-top');
    wordRow.append(
      h('h4', card.word),
      lines(
        btn("🔊 Word + Sentence", () => {
          speakHarvestWordAndSentence(card.word, card.originalSentence);
        }, 'btn secondary small-btn'),
        btn("🔍 AI Deep Dive", () => openAiLexiconDrawer(card.word), 'btn ghost small-btn')
      )
    );
    stageCard.append(wordRow);

    if (card.originalSentence) {
      const sentP = el('p', '', 'harvest-context-sentence');
      for (const seg of splitSentenceWithHighlight(card.originalSentence, card.word)) {
        if (seg.highlight) sentP.append(el('mark', seg.text, 'harvest-word-highlight'));
        else sentP.append(document.createTextNode(seg.text));
      }
      stageCard.append(sentP);
    }

    const meaningBox = div('harvest-meaning-box');
    const sg = activeMark.savedGloss;
    const hasStructuredGloss = sg && typeof sg === 'object' && (sg.zh || sg.en);
    const hasStringGloss = typeof sg === 'string' && sg.trim().length > 0;
    const cfg = loadAiConfig();
    const aiReady = isAiTutorReady(cfg);

    if (hasStructuredGloss && (sg.en || sg.chunk || (Array.isArray(sg.phrases) && sg.phrases.length))) {
      if (sg.en) meaningBox.append(el('div', `English: ${sg.en}`, 'harvest-gloss-zh'));
      const phraseList = Array.isArray(sg.phrases) && sg.phrases.length ? sg.phrases : (sg.chunk ? [sg.chunk] : []);
      if (phraseList.length) {
        const pWrap = div('harvest-phrases-wrap');
        pWrap.append(el('div', `COMMON PHRASES (tap to hear, ${phraseList.length} total)`, 'tiny subtle'));
        const chipRow = div('harvest-phrase-chips');
        phraseList.forEach(ph => {
          chipRow.append(btn(`🔊 ${ph}`, () => speakEnglish(ph), 'badge harvest-chunk-badge harvest-phrase-btn'));
        });
        pWrap.append(chipRow);
        meaningBox.append(pWrap);
      }
      if (aiReady && phraseList.length < 3 && readingHarvestAiBusyId !== activeMark.id) {
        meaningBox.append(btn("✨ Expand 3–4 Natural Collocations", () => { void fetchHarvestInlineGloss(activeMark, card, { force: true }); }, 'btn ghost small-btn'));
      }
    } else if (hasStringGloss) {
      meaningBox.append(el('div', `Note: ${sg.trim()}`, 'harvest-gloss-zh'));
    } else if (card.senseEn) {
      meaningBox.append(el('div', `English: ${card.senseEn}`, 'harvest-gloss-zh'));
      if (aiReady && readingHarvestAiBusyId !== activeMark.id) {
        meaningBox.append(btn("✨ Add Collocations", () => { void fetchHarvestInlineGloss(activeMark, card, { force: true }); }, 'btn ghost small-btn'));
      }
    } else if (readCachedEnglishDictionary(card.word)?.senses?.[0]?.definition) {
      const cachedDef = readCachedEnglishDictionary(card.word).senses[0].definition;
      meaningBox.append(el('div', `English: ${cachedDef}`, 'harvest-gloss-zh'));
      if (aiReady && readingHarvestAiBusyId !== activeMark.id) {
        meaningBox.append(btn("✨ Add Collocations", () => { void fetchHarvestInlineGloss(activeMark, card, { force: true }); }, 'btn ghost small-btn'));
      }
    } else if (readingHarvestAiBusyId === activeMark.id) {
      meaningBox.append(el('div', "⏳ Generating English definition and collocations in context…", 'tiny subtle'));
    } else if (aiReady && !readingHarvestAiAttemptedIds.has(activeMark.id)) {
      meaningBox.append(el('div', "⏳ Fetching contextual English definition…", 'tiny subtle'));
      setTimeout(() => { void fetchHarvestInlineGloss(activeMark, card); }, 0);
    } else {
      meaningBox.append(el('div', "New word from the passage with no offline definition yet. Tap 'AI Deep Dive' above or jot a quick English gloss:", 'tiny subtle'));
      const noteRow = div('harvest-manual-note-row');
      const noteInput = el('input', '', 'input');
      noteInput.type = 'text';
      noteInput.placeholder = 'e.g. goods carried on a ship / cargo ferry';
      noteInput.setAttribute('autocorrect', 'off'); noteInput.setAttribute('autocapitalize', 'off'); noteInput.setAttribute('spellcheck', 'false'); noteInput.autocomplete = 'off'; noteInput.enterKeyHint = 'done';
      const saveNoteBtn = btn("Save Gloss", () => {
        const val = noteInput.value.trim();
        if (!val) return;
        activeMark.savedGloss = { zh: '', en: val, chunk: '' };
        save();
        render();
      }, 'btn secondary small-btn');
      noteInput.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); saveNoteBtn.click(); } });
      noteRow.append(noteInput, saveNoteBtn);
      meaningBox.append(noteRow);
    }
    stageCard.append(meaningBox);

    stageCard.append(lines(
      btn("Next: Context Check →", () => {
        readingHarvestStep = 'check';
        readingHarvestRevealed = false;
        readingHarvestChoicePicked = null;
        render();
      }, 'btn primary small-btn'),
      btn("Got it, Route Now", () => {
        readingHarvestStep = 'check';
        readingHarvestRevealed = true;
        readingHarvestChoicePicked = null;
        save();
        render();
      }, 'btn ghost small-btn')
    ));
  } else {
    // STEP 2: Post-Encoding Contextual Quick Check (3-Option Blitz or Self-Check) + Self-Explanatory 3-Tier Triage Cards
    const usageQuiz = buildHarvestUsageQuiz(card, {
      marks,
      archive: data.dailyPack?.originalWordArchive || [],
      vocabPractice: data.dailyPack?.vocabularyPractice || []
    });
    const backRow = div('journey-flow-top');
    backRow.append(
      el('span', usageQuiz ? usageQuiz.prompt : "Fill the word back into the original sentence:", 'tiny'),
      btn("← Back to Meaning & Collocations", () => {
        readingHarvestStep = 'encode';
        readingHarvestChoicePicked = null;
        render();
      }, 'btn ghost small-btn')
    );
    stageCard.append(backRow);

    if (usageQuiz) {
      if (card.originalSentence) {
        const sentP = el('p', '', 'harvest-context-sentence');
        for (const seg of splitSentenceWithHighlight(card.originalSentence, card.word)) {
          if (seg.highlight) sentP.append(el('mark', seg.text, 'harvest-word-highlight'));
          else sentP.append(document.createTextNode(seg.text));
        }
        stageCard.append(sentP);
      }
      const choiceCol = div('harvest-usage-choice-col');
      for (const opt of usageQuiz.options) {
        const picked = readingHarvestChoicePicked !== null;
        const isCorrect = Boolean(opt.correct);
        const isPicked = picked && readingHarvestChoicePicked === opt.text;
        let cls = 'btn secondary small-btn harvest-usage-btn';
        if (picked && isCorrect) cls += ' is-correct';
        else if (isPicked && !isCorrect) cls += ' is-wrong';
        const optBtn = btn(opt.text, () => {
          if (readingHarvestChoicePicked !== null) return;
          readingHarvestChoicePicked = opt.text;
          readingHarvestRevealed = true;
          activeMark.harvestRecalled = isCorrect;
          save();
          speakEnglish(usageQuiz.mode === 'collocation' ? usageQuiz.correctText : card.word);
          render();
        }, cls);
        choiceCol.append(optBtn);
      }
      stageCard.append(choiceCol);
      if (readingHarvestChoicePicked !== null) {
        const ok = readingHarvestChoicePicked === usageQuiz.correctText || activeMark.harvestRecalled === true;
        stageCard.append(p(
          ok
            ? `✓ Correct! Natural ${usageQuiz.mode === 'collocation' ? "Collocations" : "Meaning"}: ${usageQuiz.correctText}. Choose how to route this word for tomorrow:`
            : `💡 The answer is '${usageQuiz.correctText}' — tap '🔥 Must-Test Tomorrow' to review it again:`,
          ok ? 'tiny harvest-feedback-ok' : 'tiny harvest-feedback-miss'
        ));
      }
    } else {
      stageCard.append(p(card.clozedSentence, 'harvest-cloze-sentence'));
      const options = buildHarvestQuizOptions(card.word, {
        marks,
        archive: data.dailyPack?.originalWordArchive || [],
        vocabPractice: data.dailyPack?.vocabularyPractice || []
      });
      if (options.length >= 3) {
        const choiceRow = div('harvest-choice-row');
        for (const opt of options) {
          const picked = readingHarvestChoicePicked !== null;
          const isCorrect = opt.toLowerCase() === card.word.toLowerCase();
          const isPicked = picked && readingHarvestChoicePicked.toLowerCase() === opt.toLowerCase();
          let cls = 'btn secondary small-btn harvest-choice-btn';
          if (picked && isCorrect) cls += ' is-correct';
          else if (isPicked && !isCorrect) cls += ' is-wrong';
          const optBtn = btn(opt, () => {
            if (readingHarvestChoicePicked !== null) return;
            readingHarvestChoicePicked = opt;
            readingHarvestRevealed = true;
            activeMark.harvestRecalled = isCorrect;
            save();
            speakHarvestWordAndSentence(card.word, card.originalSentence);
            render();
          }, cls);
          choiceRow.append(optBtn);
        }
        stageCard.append(choiceRow);
        if (readingHarvestChoicePicked !== null) {
          const ok = readingHarvestChoicePicked.toLowerCase() === card.word.toLowerCase();
          stageCard.append(p(
            ok
              ? `✓ Right in context (${card.word})! Choose how to route this word for tomorrow:`
              : `💡 The answer is '${card.word}' — still fresh, tap '🔥 Must-Test Tomorrow' to lock it in:`,
            ok ? 'tiny harvest-feedback-ok' : 'tiny harvest-feedback-miss'
          ));
        }
      } else if (!readingHarvestRevealed) {
      stageCard.append(lines(
        btn("👁️ Check Word & Audio", () => {
          readingHarvestRevealed = true;
          speakHarvestWordAndSentence(card.word, card.originalSentence);
          render();
        }, 'btn primary small-btn')
      ));
    } else {
      const recallRow = div('harvest-recall-row');
      recallRow.append(
        el('span', `Word: ${card.word} · Did you recall it?`, 'tiny'),
        btn(activeMark.harvestRecalled === true ? "✓ Recalled" : "✓ Recalled", () => {
          activeMark.harvestRecalled = true;
          save();
          render();
        }, activeMark.harvestRecalled === true ? 'btn secondary small-btn' : 'btn ghost small-btn'),
        btn(activeMark.harvestRecalled === false ? "✗ Missed" : "✗ Missed", () => {
          activeMark.harvestRecalled = false;
          save();
          render();
        }, activeMark.harvestRecalled === false ? 'btn secondary small-btn' : 'btn ghost small-btn')
      );
      stageCard.append(recallRow);
      }
    }

    // Self-explanatory 3-Tier Triage Cards (always visible label + 1-line consequence on mobile, zero hidden tooltips)
    const triageRow = div('harvest-triage-bar harvest-triage-cards');
    for (const tier of HARVEST_TRIAGE_TIERS) {
      const cls = tier.id === 'promote'
        ? 'btn primary harvest-triage-card'
        : tier.id === 'passive'
          ? 'btn secondary harvest-triage-card'
          : 'btn ghost harvest-triage-card';
      const cardBtn = el('button', '', cls);
      cardBtn.type = 'button';
      cardBtn.append(
        el('strong', tier.label),
        el('span', tier.desc, 'harvest-triage-desc')
      );
      cardBtn.addEventListener('click', () => {
        readingHarvestForceShow = false;
        applyReadingMarkHarvest(reading, activeMark, { tier: tier.id, recalled: activeMark.harvestRecalled });
      });
      triageRow.append(cardBtn);
    }
    stageCard.append(triageRow);
  }

  box.append(stageCard);
  return box;
}

function renderCrossModuleLinkStrip(sourceText, stageLabel = "This Article", { fallbackTop = false } = {}) {
  try {
    const lex = collectCrossModuleLexicon(data);
    if (!lex.length) return null;
    let hits = matchCrossModuleWordsInText(sourceText, lex, 10);
    let isFallback = false;
    if (!hits.length && fallbackTop) {
      hits = lex.filter(x => x.priority >= 70).slice(0, 6);
      isFallback = true;
    }
    if (!hits.length) return null;
    const wrap = document.createElement('details');
    wrap.className = 'cross-link-strip cross-link-collapsible';
    const title = isFallback
      ? `🔗 Suggested Reuse (${hits.length})`
      : `🔗 ${stageLabel} Core/Learned Words Appearing (${hits.length})`;
    const sum = document.createElement('summary');
    sum.className = 'cross-link-title';
    sum.textContent = title;
    wrap.append(sum);
    const row = div('cross-link-chips');
    for (const item of hits) {
      const chip = el('button', '', 'cross-link-chip');
      chip.type = 'button';
      chip.dataset.source = item.source || 'vocab';
      chip.append(el('span', item.word, 'cross-link-word'), el('span', item.badge, 'cross-link-badge'));
      chip.addEventListener('click', () => {
        openAiLexiconDrawer(item.word);
        try { speakEnglish(item.word); } catch {}
      });
      row.append(chip);
    }
    wrap.append(row);
    return wrap;
  } catch {
    return null;
  }
}
let ccSelectedChunks = [];
let ccActiveBlankId = '';
let ccBlankSelections = {};
let ccSubmittedResult = null;
let ccShowPaperReference = false;
let ccDraftTaskKey = '';

function resetChunkContextDraft(task, key = '') {
  ccSelectedChunks = [];
  ccBlankSelections = {};
  ccSubmittedResult = null;
  ccDraftTaskKey = key;
  ccActiveBlankId = (task?.mode === 'micro_context' && task.blanks?.[0]?.id) ? task.blanks[0].id : '';
}


function renderContrastSurgeryCard(contrast) {
  if (!contrast || (!contrast.original && !contrast.upgraded)) return null;
  const card = div('yd-contrast-surgery is-surgery-feedback');
  const head = div('yd-contrast-head');
  head.append(el('span', `Stream A · ${contrast.dimensionLabel || 'Contrast Surgery'}`, 'yd-contrast-badge'));
  if (contrast.atomicCode) {
    head.append(el('span', contrast.atomicCode, 'yd-contrast-code'));
  }
  card.append(head);

  const buildTokenLine = (tokens, fallbackText, mode) => {
    const line = el('p', '', mode === 'char' ? 'yd-contrast-text is-char' : 'yd-contrast-text');
    if (Array.isArray(tokens) && tokens.length) {
      tokens.forEach((tk, idx) => {
        if (tk.kind === 'del') {
          line.append(el('span', tk.text, 'yd-contrast-tok is-del'));
        } else if (tk.kind === 'add') {
          line.append(el('span', tk.text, 'yd-contrast-tok is-add'));
        } else {
          line.append(document.createTextNode(tk.text));
        }
        if (mode !== 'char' && idx < tokens.length - 1) {
          line.append(document.createTextNode(' '));
        }
      });
    } else if (fallbackText) {
      line.textContent = fallbackText;
    }
    return line;
  };

  const grid = div('yd-contrast-grid');
  if (contrast.original) {
    const colL = div('yd-contrast-col is-wrong');
    colL.append(el('span', contrast.leftLabel || 'Before / Slip', 'yd-contrast-col-label'));
    colL.append(buildTokenLine(contrast.leftTokens, contrast.original, contrast.mode));
    grid.append(colL);
  }
  if (contrast.upgraded) {
    const colR = div('yd-contrast-col is-right');
    colR.append(el('span', contrast.rightLabel || 'Native / Upgraded', 'yd-contrast-col-label'));
    colR.append(buildTokenLine(contrast.rightTokens, contrast.upgraded, contrast.mode));
    grid.append(colR);
  }
  card.append(grid);
  if (contrast.fixCue) {
    card.append(el('div', `Fix: ${contrast.fixCue}`, 'yd-contrast-cue'));
  }
  return card;
}

function renderChunkContextArena() {
  const tasks = Array.isArray(data.dailyPack?.chunkContextTasks) ? data.dailyPack.chunkContextTasks : [];
  const j = journeyStage() === 'reading' ? data.dailyJourney : null;
  if (j) app.append(renderJourneyFlowRibbon('reading'));

  const idx = j ? Math.max(0, Number(j.chunkContextIndex) || 0) : 0;
  const headerRow = div('cc-header-row');
  const _unreadReadings = journeyReadings().filter(r => !(data.dailyJourney?.readingDoneIds || []).includes(r.id)).length;
  const _storyBtnLabel = _unreadReadings > 0 ? `📖 Story Reading (${_unreadReadings})` : '📖 Story Reading';
  headerRow.append(
    h('h1', 'Chunk & Context Arena'),
    (data.readings?.length ? btn(_storyBtnLabel, () => { ccShowPaperReference = true; render(); }, 'btn ghost small-btn') : el('span', ''))
  );
  app.append(headerRow);

  if (!tasks.length || idx >= tasks.length) {
    const doneBox = section('cc-arena-card');
    doneBox.append(
      h('h2', 'Stage 3 Complete!'),
      p(`Finished all ${tasks.length} Chunk & Context items.`, 'subtle'),
      btn('Continue to Next Stage', () => {
        if (j) {
          j.completed = (j.completed || []).filter(r => r.stage !== 'reading');
          j.completed.push({ stage: 'reading', status: 'completed', count: tasks.length, mode: 'chunk_context_ab' });
          j.index++;
          if (save()) beginJourneyStage();
        } else {
          setPage('home');
        }
      }, 'btn primary')
    );
    app.append(doneBox);
    return;
  }

  const task = tasks[idx];
  const _ccKey = `${j?.packId || data.dailyPack?.packId || 'pack'}:${task.id}:${idx}`;
  if (ccDraftTaskKey !== _ccKey) {
    resetChunkContextDraft(task, _ccKey);
  }
  if (task.mode === 'micro_context' && !ccActiveBlankId && task.blanks?.[0]?.id) {
    ccActiveBlankId = task.blanks[0].id;
  }

  const card = section('cc-arena-card');
  const modeLabel = task.mode === 'chunk_builder' ? 'Mode A · Chunk Builder' : 'Mode B · Micro-Context Sniper';
  const topMeta = div('cc-meta-row');
  topMeta.append(
    el('span', modeLabel, `cc-mode-badge is-${task.mode}`),
    el('span', `Item ${idx + 1} / ${tasks.length}${task.atomicCode ? ` · ${task.atomicCode}` : ''}`, 'tiny')
  );
  card.append(topMeta);
  if (task.sourceTag) card.append(p(task.sourceTag, 'tiny subtle'));

  if (task.mode === 'chunk_builder') {
    card.append(h('h3', task.promptEn || 'Tap the chunks in order to build the natural sentence:'));
    const shuffled = deterministicShuffleChunks(task.chunks, `${task.id}:${idx}`);
    const placedIds = new Set(ccSelectedChunks.map(c => c.id));

    const tray = div('cc-tray');
    if (!ccSelectedChunks.length) {
      tray.append(el('span', 'Tap chunks below in order…', 'cc-tray-placeholder'));
    } else {
      ccSelectedChunks.forEach((chip, pos) => {
        const chipBtn = btn(chip.text, () => {
          if (ccSubmittedResult) return;
          ccSelectedChunks = ccSelectedChunks.filter((_, i) => i !== pos);
          render();
        }, 'cc-chip is-placed');
        tray.append(chipBtn);
      });
    }
    card.append(tray);

    const bank = div('cc-chip-bank');
    shuffled.forEach(chip => {
      const used = placedIds.has(chip.id);
      const b = btn(chip.text, () => {
        if (ccSubmittedResult || used) return;
        ccSelectedChunks = [...ccSelectedChunks, chip];
        render();
      }, `cc-chip${used ? ' is-used' : ''}`, used || Boolean(ccSubmittedResult));
      bank.append(b);
    });
    card.append(bank);

    if (!ccSubmittedResult) {
      const actions = div('cc-action-row');
      actions.append(
        btn('Clear', () => { ccSelectedChunks = []; render(); }, 'btn ghost small-btn', !ccSelectedChunks.length),
        btn('Check Answer', () => {
          const res = gradeChunkBuilderAttempt(task, ccSelectedChunks);
          ccSubmittedResult = res;
          const rec = {
            taskId: task.id,
            mode: 'chunk_builder',
            knowledgeTrack: task.knowledgeTrack,
            atomicCode: task.atomicCode,
            sourceTag: task.sourceTag,
            targetSentence: task.targetSentence,
            assembled: res.assembled,
            isCorrect: res.isCorrect,
            status: res.status,
            missedCodes: res.missedCodes,
            at: new Date().toISOString()
          };
          if (j) {
            j.chunkContextAttempts = [...(j.chunkContextAttempts || []), rec];
            if (!res.isCorrect && task.atomicCode) {
              try { addToStreamAQueue(data, { code: task.atomicCode, target: task.targetSentence, source: 'stage_3_chunk_context', track: task.knowledgeTrack }); } catch {}
            }
            save();
          }
          if (task.audioText) { try { speakNaturalOrDevice(task.audioText); } catch {} }
          render();
        }, 'btn primary', ccSelectedChunks.length < task.chunks.length)
      );
      card.append(actions);
    }
  } else {
    // Mode B: Micro-Context Sniper
    const passageBox = div('cc-passage');
    const tokens = tokenizeMicroContextPassage(task.passageEn || '', task.blanks || []);
    for (const tok of tokens) {
      if (tok.type === 'blank' && tok.blank) {
        const bObj = tok.blank;
        const bNum = tok.blankNum || (tok.blank?.index != null ? tok.blank.index + 1 : 1);
        const picked = ccBlankSelections[bObj.id] || '';
        const bRes = ccSubmittedResult?.blankResults?.find(r => r.blankId === bObj.id);
        const stateCls = bRes ? (bRes.isCorrect ? ' is-correct' : ' is-wrong') : (ccActiveBlankId === bObj.id ? ' is-active' : '');
        const pill = btn(picked ? `#${bNum}: ${picked}` : `[ #${bNum} ]`, () => {
          if (ccSubmittedResult) return;
          ccActiveBlankId = bObj.id;
          render();
        }, `cc-blank-pill${stateCls}`);
        passageBox.append(pill);
      } else if (tok.text) {
        passageBox.append(document.createTextNode(tok.text));
      }
    }
    card.append(passageBox);

    if (!ccSubmittedResult) {
      if ((task.blanks || []).length > 1) {
        const switcher = div('cc-blank-switcher');
        task.blanks.forEach((b, bIdx) => {
          const picked = ccBlankSelections[b.id] || '';
          const isActive = (ccActiveBlankId || task.blanks[0]?.id) === b.id;
          switcher.append(btn(
            picked ? `✓ Blank #${bIdx + 1}: ${picked}` : `Blank #${bIdx + 1}`,
            () => { ccActiveBlankId = b.id; render(); },
            `cc-switch-pill${isActive ? ' is-active' : ''}${picked ? ' is-filled' : ''}`
          ));
        });
        card.append(switcher);
      }
      const curBlank = task.blanks.find(b => b.id === ccActiveBlankId) || task.blanks.find(b => !ccBlankSelections[b.id]) || task.blanks[0];
      if (curBlank) {
        ccActiveBlankId = curBlank.id;
        card.append(p(`Select for Blank #${curBlank.index + 1}:`, 'tiny subtle'));
        const optGrid = div('cc-options-grid');
        curBlank.options.forEach(opt => {
          const isPicked = ccBlankSelections[curBlank.id] === opt;
          optGrid.append(btn(opt, () => {
            ccBlankSelections = { ...ccBlankSelections, [curBlank.id]: opt };
            const nextUnfilled = task.blanks.find(b => !ccBlankSelections[b.id]);
            if (nextUnfilled) ccActiveBlankId = nextUnfilled.id;
            render();
          }, `cc-chip${isPicked ? ' is-placed' : ''}`));
        });
        card.append(optGrid);
      }
      const filledCount = task.blanks.filter(b => Boolean(ccBlankSelections[b.id])).length;
      const allFilled = filledCount === task.blanks.length && task.blanks.length > 0;
      const actionRow = div('cc-action-row');
      actionRow.append(btn('Clear', () => { ccBlankSelections = {}; ccActiveBlankId = task.blanks?.[0]?.id || ''; render(); }, 'btn ghost small-btn', filledCount === 0));
      actionRow.append(btn(allFilled ? 'Check All Blanks ✓' : `Check All Blanks (${filledCount}/${task.blanks.length})`, () => {
        const res = gradeMicroContextAttempt(task, ccBlankSelections);
        ccSubmittedResult = res;
        const rec = {
          taskId: task.id,
          mode: 'micro_context',
          knowledgeTrack: task.knowledgeTrack,
          atomicCode: task.atomicCode,
          sourceTag: task.sourceTag,
          targetSentence: task.fullTextEn,
          isCorrect: res.isCorrect,
          status: res.status,
          correctBlanks: res.correctBlanks,
          totalBlanks: res.totalBlanks,
          missedCodes: res.missedCodes,
          at: new Date().toISOString()
        };
        if (j) {
          j.chunkContextAttempts = [...(j.chunkContextAttempts || []), rec];
          if (!res.isCorrect) {
            for (const mc of res.missedCodes || []) {
              try { addToStreamAQueue(data, { code: mc, target: task.fullTextEn, source: 'stage_3_chunk_context', track: task.knowledgeTrack }); } catch {}
            }
          }
          save();
        }
        if (task.audioText) { try { speakNaturalOrDevice(task.audioText); } catch {} }
        render();
      }, 'btn primary', !allFilled));
      card.append(actionRow);
    }
  }

  if (ccSubmittedResult) {
    const fb = div(`cc-feedback-card ${ccSubmittedResult.isCorrect ? 'is-pass' : 'is-surgery-feedback'}`);
    fb.append(
      h('h3', ccSubmittedResult.isCorrect ? '✓ Spot-on!' : '⚡ Surgery Upgrade'),
      p(task.mode === 'chunk_builder' ? task.targetSentence : task.fullTextEn, 'cc-target-sentence')
    );
    let _s3RenderedCue = '';
    try {
      const _s3Contrast = resolveContrastSurgeryForItem(task, { stage: 'stage3', isWrong: !ccSubmittedResult.isCorrect, state: data });
      const _s3Card = renderContrastSurgeryCard(_s3Contrast);
      if (_s3Card) {
        fb.append(_s3Card);
        _s3RenderedCue = String(_s3Contrast?.fixCue || '').trim();
      }
    } catch {}
    if (task.fixCue && String(task.fixCue).trim() !== _s3RenderedCue) fb.append(p(`Fix cue: ${task.fixCue}`, 'tiny cc-fix-cue'));
    if (task.mode === 'micro_context' && Array.isArray(ccSubmittedResult.blankResults)) {
      for (const br of ccSubmittedResult.blankResults) {
        if (!br.isCorrect && br.fixCue) fb.append(p(`Blank (${br.answer}): ${br.fixCue}`, 'tiny cc-fix-cue'));
      }
    }
    const navRow = div('cc-action-row');
    navRow.append(
      btn('🔊 Listen Again', () => { if (task.audioText) speakNaturalOrDevice(task.audioText); }, 'btn secondary small-btn'),
      btn(idx + 1 < tasks.length ? 'Next Item →' : 'Finish Stage 3 →', () => {
        if (j) {
          j.chunkContextIndex = idx + 1;
          if (j.chunkContextIndex >= tasks.length) {
            j.completed = (j.completed || []).filter(r => r.stage !== 'reading');
            j.completed.push({ stage: 'reading', status: 'completed', count: tasks.length, mode: 'chunk_context_ab' });
            j.index++;
            resetChunkContextDraft(null);
            if (save()) beginJourneyStage();
            return;
          }
          resetChunkContextDraft(tasks[j.chunkContextIndex]);
          if (save()) render();
        } else {
          resetChunkContextDraft(null);
          render();
        }
      }, 'btn primary')
    );
    fb.append(navRow);
    card.append(fb);
  }

  app.append(card);
}

function renderReading(){
  if ((data.dailyPack?.chunkContextTasks || []).length > 0 && !ccShowPaperReference) {
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('pure-book-mode', 'sentence-focus-mode', 'reading-night-surface');
    }
    return renderChunkContextArena();
  }
  if(typeof data.settings?.readingPureBookMode==='boolean')readingPureBookMode=data.settings.readingPureBookMode;
  if(typeof data.settings?.readingSentenceFocusMode==='boolean')readingSentenceFocusMode=data.settings.readingSentenceFocusMode;
  if(typeof data.settings?.readingProsodyMode==='boolean')readingProsodyMode=data.settings.readingProsodyMode;
  const curRead=(data.readings||[]).find(x=>x.id===selectedReadingId)||journeyReadings()[0]||data.readings?.[0]||data.dailyPack?.readings?.[0];
  const knownSet=new Set([...(Array.isArray(data.masteredVocabWords)?data.masteredVocabWords:Object.keys(data.masteredVocabWords||{})),...Object.entries(data.fsrsState||{}).filter(([,c])=>Number(c?.s||0)>=7&&!c?.leech&&!c?.suspended).map(([w])=>w),...(data.items||[]).filter(x=>x.kind==='word'&&x.status==='K').map(x=>x.target)]);
  const cov=curRead?computeLexicalCoverage(curRead.text||curRead.passage||'',[...knownSet]):null;
  const rPrefs=normalizeReadingPrefs(data.settings);
  if(typeof document!=='undefined'&&document.body){
    document.body.classList.toggle('pure-book-mode',readingPureBookMode);
    document.body.classList.toggle('sentence-focus-mode',readingSentenceFocusMode);
    document.body.classList.toggle('reading-night-surface',rPrefs.theme==='night');
  }
  const aaThemeRow=div('reading-aa-seg-row');
  READING_THEMES.forEach(t=>{
    aaThemeRow.append(btn(t.label,()=>{data.settings=data.settings||{};data.settings.readingTheme=t.id;save();render();},rPrefs.theme===t.id?'btn primary small-btn':'btn ghost small-btn'));
  });
  const aaFontRow=div('reading-aa-seg-row');
  READING_FONT_FAMILIES.forEach(f=>{
    const fBtn=btn(f.label,()=>{data.settings=data.settings||{};data.settings.readingFontFamily=f.id;save();render();},rPrefs.fontFamily===f.id?'btn primary small-btn':'btn ghost small-btn');fBtn.setAttribute('aria-pressed',String(rPrefs.fontFamily===f.id));aaFontRow.append(fBtn);
  });
  READING_FONT_SIZES.forEach(sz=>{
    const szBtn=btn(sz.label,()=>{data.settings=data.settings||{};data.settings.readingFontSize=sz.id;save();render();},rPrefs.fontSize===sz.id?'btn primary small-btn':'btn ghost small-btn');szBtn.setAttribute('aria-pressed',String(rPrefs.fontSize===sz.id));aaFontRow.append(szBtn);
  });
  const aaModeRow=div('reading-aa-seg-row');
  aaModeRow.append(
    btn(readingPureBookMode?"📖 Pure Paper: On":"📖 Pure Paper",()=>{readingPureBookMode=!readingPureBookMode;data.settings=data.settings||{};data.settings.readingPureBookMode=readingPureBookMode;document.body.classList.toggle('pure-book-mode',readingPureBookMode);save();render();},readingPureBookMode?'btn primary small-btn':'btn ghost small-btn'),
    btn(readingSentenceFocusMode?"🎯 Line Focus: On":"🎯 Line Focus",()=>{readingSentenceFocusMode=!readingSentenceFocusMode;data.settings=data.settings||{};data.settings.readingSentenceFocusMode=readingSentenceFocusMode;if(readingSentenceFocusMode)readingFocusSentenceIdx=0;document.body.classList.toggle('sentence-focus-mode',readingSentenceFocusMode);save();render();},readingSentenceFocusMode?'btn primary small-btn':'btn ghost small-btn'),
    btn(readingProsodyMode?"🎵 Rhythm Cues: On":"🎵 Rhythm Cues",()=>{readingProsodyMode=!readingProsodyMode;data.settings=data.settings||{};data.settings.readingProsodyMode=readingProsodyMode;save();render();},readingProsodyMode?'btn primary small-btn':'btn ghost small-btn'),
    btn(rPrefs.tapLookup?"⚡ Tap Lookup: On":"⚡ Tap Lookup",()=>{data.settings=data.settings||{};data.settings.readingTapLookup=!rPrefs.tapLookup;save();render();},rPrefs.tapLookup?'btn primary small-btn':'btn ghost small-btn'),
    btn(rPrefs.inlineGloss?"💬 Inline Gloss: On":"💬 Inline Gloss",()=>{data.settings=data.settings||{};data.settings.readingInlineGloss=!rPrefs.inlineGloss;save();render();},rPrefs.inlineGloss?'btn primary small-btn':'btn ghost small-btn')
  );
  app.append(
    h('h1',cov?`Read English · Coverage ${cov.coveragePct}%`:"Read English Material"),
    lines(
      ((data.dailyPack?.chunkContextTasks || []).length > 0 ? btn('← Back to Chunk & Context Arena', () => { ccShowPaperReference = false; render(); }, 'btn primary small-btn') : el('span', '')),
      createAllStoriesPlayButton({
        storyCount: (data.readings || []).length,
        onPlayAllStories: () => {
          stopSpeech();
          radioOpen = true;
          radioSubView = 'player';
          radioChannel = 'all_stories';
          radioPlayMode = 'podcast';
          refreshRadioTracks();
          const curIdx = Math.max(0, radioEpisodes.findIndex(ep => ep.readingId === selectedReadingId));
          render();
          playRadioPodcastAt(curIdx >= 0 ? curIdx : 0);
        }
      }) || el('span', ''),
      btn("Saved Reading Words",()=>setPage('readingVocabulary'),'btn secondary')
    ),
    createCleanMoreDrawer("Aa Typography & Reading Mode", [aaThemeRow, aaFontRow, aaModeRow], { open: Boolean(readingPureBookMode || readingSentenceFocusMode || readingProsodyMode) }) || el('span', '')
  );
const readingJourney=journeyStage()==='reading'?data.dailyJourney:null;
if(readingJourney){app.append(renderJourneyFlowRibbon('reading'));const remaining=journeyReadings().filter(a=>!readingJourney.readingDoneIds.includes(a.id));if(remaining.length)selectedReadingId=remaining[0].id;const box=section('daily-journey-card reading-journey-compact');box.dataset.moduleLabel="Today's Plan · Stage 3";const timer=el('span',fmtTime(journeyElapsedMs()),'timer reading-compact-timer');timer.id='journey-reading-timer';const recallActive=Boolean(readingJourney.readingRecallQueue?.length);const jRow=div('reading-journey-compact-row');jRow.append(timer,btn(readingJourney.readingRunning?'Pause':'Resume',()=>{if(readingJourney.readingRunning){pauseJourneyReading({userInitiated:true});render();}else resumeJourneyReading();},'btn secondary small-btn'),btn(recallActive?"Complete Immediate Recall First":remaining.length>1?"Finish Article · Next":"Finish Reading & Next Stage",completeJourneyReading,'btn primary small-btn',!readingJourney.readingRunning||recallActive));box.append(jRow);app.append(box);}
if(!data.readings?.length){const empty=section();empty.append(h('h2','No Readings Yet'),p("Import TXT or Markdown from Library to read articles here.",'subtle'),lines(btn('Open Library',()=>setPage('library'),'btn primary')));app.append(empty);return;}const list=section('reading-page');const select=el('select','','select');for(const reading of data.readings){const option=el('option',reading.title);option.value=reading.id;select.append(option);}select.value=selectedReadingId||data.readings[0].id;selectedReadingId=select.value;select.addEventListener('change',()=>{stopSpeech();clearReadingPopoverGuard();selectedReadingId=select.value;selectedText='';selectedParagraphText='';selectedParagraphIndex=0;readingFocusSentenceIdx=0;render();});if(!readingJourney)list.append(field("Select Article",select));const reading=data.readings.find(x=>x.id===selectedReadingId)||data.readings[0];const paragraphs=readingParagraphs(reading.text);const rfSize=rPrefs.fontSize||'md';const article=div(`reading-article font-${rfSize} theme-${rPrefs.theme} family-${rPrefs.fontFamily}${rPrefs.inlineGloss?' has-inline-gloss':''}${readingBlurMode?' is-blind-blur':''}`);const scrollRibbon=div('reading-scroll-bar');const scrollFill=div('reading-scroll-fill');scrollRibbon.append(scrollFill);list.append(scrollRibbon);article.id='reading-article';const readingLabel=reading.sectionTitle?`${reading.storyTitle||reading.title} — ${reading.sectionTitle}`:reading.title;const rMetrics=analyzeReadingPassageMetrics(reading.text,readingJourney?.readingMs||0,[...(data.dailyPack?.vocabularyPractice||[]).map(t=>t.target),...todayPackItems().filter(i=>i.kind==='word').map(i=>i.target)]);const progressPill=div('reading-progress-pill');progressPill.id='yd-reading-progress-pill';const initProg=computeReadingProgressStats({scrollPct:data.readingScrollProgress?.[reading.id]||0,wordCount:rMetrics.wordCount,wpm:rMetrics.observedWpm||160});progressPill.textContent=initProg.label;const topFab=btn('↑',()=>{window.scrollTo({top:0,behavior:preferredScrollBehavior()});},'reading-top-fab');topFab.id='yd-reading-top-btn';topFab.setAttribute('aria-label',"Back to Top");topFab.hidden=true;list.append(progressPill,topFab);const syncReadScroll=()=>{if(!article.isConnected)return;const rect=article.getBoundingClientRect();const total=Math.max(1,article.offsetHeight-window.innerHeight*0.5);const pct=Math.max(0,Math.min(100,Math.round((-rect.top/total)*100)));if(Date.now()<readingScrollGuardUntil&&pct===0)return;scrollFill.style.width=`${pct}%`;topFab.hidden=pct<35;const st=computeReadingProgressStats({scrollPct:pct,wordCount:rMetrics.wordCount,wpm:rMetrics.observedWpm||160});progressPill.textContent=st.label;clearTimeout(_scrollSaveTimer);_scrollSaveTimer=setTimeout(()=>{data.readingScrollProgress=recordReadingScrollProgress(data.readingScrollProgress,reading.id,pct);try{save();}catch{}},700);};if(typeof window!=='undefined'){window.removeEventListener('scroll',window.__ydReadScroll);window.__ydReadScroll=syncReadScroll;window.addEventListener('scroll',syncReadScroll,{passive:true});}article.append(h('h2',readingLabel),p(buildEditorialByline({wordCount:rMetrics.wordCount,estimatedMinutes:rMetrics.estimatedMinutesAt160Wpm,observedWpm:rMetrics.observedWpm,matchedCount:rMetrics.matchedPackCount}),'tiny reading-meta-line'));const resumePrompt=getResumeReadingPrompt(data.readingScrollProgress,reading.id);if(resumePrompt){const resumeBtn=btn(resumePrompt.label,()=>{const total=Math.max(1,article.offsetHeight-window.innerHeight*0.5);const topY=article.getBoundingClientRect().top+window.scrollY+Math.round((resumePrompt.pct/100)*total);window.scrollTo({top:Math.max(0,topY),behavior:preferredScrollBehavior()});},'btn secondary small-btn reading-resume-pill');article.append(resumeBtn);}const _p1ReadStrip=createReadingTargetPillStrip(paragraphs,rMetrics.matchedPackWords||[]);if(_p1ReadStrip)article.append(_p1ReadStrip);
try{
  const _wsLookup=buildWordStatusLookup(data);
  const _covStats=computePassageStatusStats(reading.text,_wsLookup);
  const _readHud=createReadingCoverageHud(_covStats,{
    showStatusCue:ydReadingStatusCue,
    onToggleStatusCue:()=>{ydReadingStatusCue=!ydReadingStatusCue;render();},
    onMarkRestKnown:()=>{
      const existing=new Set(Array.isArray(data.masteredVocabWords)?data.masteredVocabWords:Object.keys(data.masteredVocabWords||{}));
      _covStats.unknownWords.forEach(w=>existing.add(w));
      data.masteredVocabWords=[...existing];
      if(save()){tactileSynth.wordClear(2,data?.settings?.soundFeedback!==false);notify(`✓ Marked the remaining ${_covStats.unknownCount} unmarked word(s) in this article as known.`);render();}
    }
  });
  if(_readHud)article.append(_readHud);
  article.classList.toggle('yd-status-cues-on',ydReadingStatusCue);
}catch{}
/* v20.8.57: editorial byline already shows word count & minutes; skip duplicate estimate pill above prose */
const readLinkStrip=renderCrossModuleLinkStrip(reading.text,"Article");if(readLinkStrip&&!readingPureBookMode)article.append(readLinkStrip);
const totalSentences=readingSentenceFocusMode?paragraphs.reduce((acc,para)=>acc+splitReadingSentences(para).length,0):0;
if(readingSentenceFocusMode&&totalSentences>0){
  readingFocusSentenceIdx=Math.max(0,Math.min(totalSentences-1,readingFocusSentenceIdx));
}
const sentenceTracker={list:[],rawList:[],activeIdx:readingFocusSentenceIdx};
const marks=(data.readingMarks||[]).filter(mark=>mark.readingId===reading.id);
const paraNodes=[];
paragraphs.forEach((para,index)=>{
  const node=renderEnhancedReadingParagraph(para,marks.filter(mark=>Number(mark.paragraphIndex)===index),sentenceTracker);
  node.dataset.paragraphIndex=String(index);
  if(readingFlashParagraphIndex===index)node.classList.add('is-reading-return-flash');
  paraNodes.push(node);
});
if(readingPureBookMode||readingProsodyMode){
  const modeStrip=div('reading-mode-compact-strip');
  if(readingPureBookMode){
    modeStrip.append(el('span',"📖 Paper · Double-tap to mark",'tiny'));
    if(marks.length){
      const paperMarkPill=btn(`🔖 ${marks.length} marked`,()=>{document.getElementById('yd-reading-harvest-bridge')?.scrollIntoView({behavior:preferredScrollBehavior(),block:'center'});},'btn ghost small-btn paper-mark-count-pill');
      modeStrip.append(paperMarkPill);
    }
    modeStrip.append(btn("Exit",()=>{readingPureBookMode=false;data.settings=data.settings||{};data.settings.readingPureBookMode=false;document.body.classList.remove('pure-book-mode');save();render();},'btn ghost small-btn'));
  }
  if(readingProsodyMode){
    modeStrip.append(el('span',"🎵 Weak forms · ‿Linking · /Pause",'tiny'));
  }
  article.append(modeStrip);
}
if(readingSentenceFocusMode&&sentenceTracker.list.length>0){
  const focusBar=div('reading-mode-banner reading-focus-bar');
  const curSentText=sentenceTracker.list[sentenceTracker.activeIdx]||'';
  const curSentRaw=sentenceTracker.rawList[sentenceTracker.activeIdx]||curSentText;
  focusBar.append(
    el('span',`🎯 ${sentenceTracker.activeIdx+1}/${sentenceTracker.list.length}`,'tiny focus-counter-pill'),
    Object.assign(btn('◀',()=>{stopSpeech();readingFocusSentenceIdx=Math.max(0,readingFocusSentenceIdx-1);render();},'btn ghost small-btn focus-nav-btn',sentenceTracker.activeIdx<=0),{ariaLabel:'Previous focus sentence'}),
    btn('🔊 Play',()=>{if(curSentRaw)void speakNaturalOrDevice(curSentText,[curSentRaw],{silentMissing:true});},'btn secondary small-btn'),
    btn("⏭ Read & Next",()=>{stopSpeech();const nextIdx=Math.min(sentenceTracker.list.length-1,readingFocusSentenceIdx+1);readingFocusSentenceIdx=nextIdx;const nextTxt=sentenceTracker.list[nextIdx]||'';const nextRaw=sentenceTracker.rawList[nextIdx]||nextTxt;render();if(nextRaw)void speakNaturalOrDevice(nextTxt,[nextRaw],{silentMissing:true});},'btn primary small-btn',sentenceTracker.activeIdx>=sentenceTracker.list.length-1),
    Object.assign(btn('▶',()=>{stopSpeech();readingFocusSentenceIdx=Math.min(sentenceTracker.list.length-1,readingFocusSentenceIdx+1);render();},'btn ghost small-btn focus-nav-btn',sentenceTracker.activeIdx>=sentenceTracker.list.length-1),{ariaLabel:'Next focus sentence'})
  );
  article.append(focusBar);
}
let _lensCleanCount=0,_lensPeekCount=0,_lensActiveCount=0,_lensCappedCount=0;
paraNodes.forEach(node=>{
  if(rPrefs.inlineGloss){
    let _activeInPara=0;
    node.querySelectorAll('mark.reading-mark').forEach(mk=>{
      const w=String(mk.dataset?.word||mk.textContent||'').trim();
      if(w&&!mk.dataset.word)mk.dataset.word=w;
      const tierInfo=classifyReadingWordTier(w,data.fsrsState||{},data.masteredVocabWords||[]);
      if(tierInfo.tier==='clean'){
        mk.classList.add('reading-tier-clean');
        _lensCleanCount+=1;
        return;
      }
      const info=resolveInlineWordGloss(w,{marks,items:data.items||[],originalWordArchive:data.dailyPack?.originalWordArchive||[],vocabularyPractice:data.dailyPack?.vocabularyPractice||[]});
      const shortGloss=compactInlineGloss(info.gloss,32);
      if(tierInfo.tier==='peek'){
        mk.classList.add('reading-tier-peek');
        _lensPeekCount+=1;
        if(shortGloss){
          const ruby=el('span',shortGloss,'reading-inline-gloss is-peek');
          mk.append(ruby);
        }
        return;
      }
      if(_activeInPara>=MAX_ACTIVE_GLOSS_PER_PARAGRAPH){
        mk.classList.add('reading-tier-capped');
        _lensCappedCount+=1;
        return;
      }
      if(shortGloss){
        const ruby=el('span',shortGloss,'reading-inline-gloss');
        mk.append(ruby);
        _activeInPara+=1;
        _lensActiveCount+=1;
      }
    });
  }
  article.append(node);
});
const openWordPopover=(hit,pIdx,{pushStack=false,overrideStack=null}={})=>{
  if(!hit||!hit.word)return;
  const info=resolveInlineWordGloss(hit.word,{marks,items:data.items||[],originalWordArchive:data.dailyPack?.originalWordArchive||[],vocabularyPractice:data.dailyPack?.vocabularyPractice||[]});
  const targetWord=info.word||hit.word;
  const cachedDict=readCachedEnglishDictionary(targetWord);
  const seq=++readingPopoverLookupSeq;
  const prevStack=Array.isArray(overrideStack)?overrideStack:(pushStack&&readingPopoverState?([...(readingPopoverState.lookupStack||[]),{word:readingPopoverState.word,paragraphIndex:readingPopoverState.paragraphIndex,position:readingPopoverState.position,markId:readingPopoverState.markId}]).slice(-4):[]);
  readingPopoverState={
    readingId:reading.id,
    lookupStack:prevStack,
    word:targetWord,
    ipa:info.ipa||cachedDict?.ipa||'',
    gloss:info.gloss,
    example:info.example,
    dictEntry:cachedDict||null,
    dictLoading:!cachedDict,
    paragraphText:paragraphs[pIdx]||'',
    isMarked:info.isMarked,
    markId:info.markId||hit.existingMarkId||null,
    paragraphIndex:pIdx,
    position:hit.position
  };
  render();
  if(!cachedDict){
    void fetchEnglishDictionaryEntry(targetWord).then(entry=>{
      if(seq!==readingPopoverLookupSeq)return;
      if(!readingPopoverState||readingPopoverState.readingId!==reading.id)return;
      if(String(readingPopoverState.word||'').toLowerCase()!==String(targetWord||'').toLowerCase())return;
      readingPopoverState={
        ...readingPopoverState,
        ipa:readingPopoverState.ipa||entry?.ipa||'',
        dictEntry:entry||null,
        dictLoading:false
      };
      render();
    });
  }
};
if(rPrefs.tapLookup){
  article.addEventListener('click',e=>{
    const paraEl=e.target?.closest?.('.reading-paragraph');
    if(!paraEl||readingSentenceFocusMode)return;
    const sel=window.getSelection?.()?.toString?.().trim();
    if(sel)return;
    const pIdx=Number(paraEl.dataset.paragraphIndex||0);
    const paraText=paragraphs[pIdx]||'';
    const isHighlightTap=Boolean(e.target?.closest?.('strong.story-target-word'));
    const runLookup=()=>{
      readingTapLookupTimer=null;
      const hit=resolveWordFromPointInParagraph(paraEl,paraText,e.clientX,e.clientY,e.target);
      if(hit&&hit.word)openWordPopover(hit,pIdx);
    };
    if(isHighlightTap){
      if(readingTapLookupTimer){clearTimeout(readingTapLookupTimer);readingTapLookupTimer=null;}
      runLookup();
    }else{
      if(readingTapLookupTimer){clearTimeout(readingTapLookupTimer);readingTapLookupTimer=null;}
      readingTapLookupTimer=setTimeout(runLookup,230);
    }
  });
}
if(readingPopoverState&&readingPopoverState.readingId===reading.id){
  const popSnap={...readingPopoverState};
  const pop=div('reading-word-popover yd-swipe-sheet');
  pop.id='yd-reading-word-popover';
  pop.setAttribute('role','dialog');
  pop.setAttribute('aria-label','Word definition');
  bindSwipeToDismissSheet(pop,()=>{readingPopoverLookupSeq++;readingPopoverState=null;render();});
  const head=div('reading-popover-head');
  const titleWrap=div('reading-popover-title-wrap');
  if(readingPopoverState.lookupStack?.length){
    const prevItem=readingPopoverState.lookupStack[readingPopoverState.lookupStack.length-1];
    const backBtn=btn(`← ${prevItem.word}`,()=>{const nextStack=readingPopoverState.lookupStack.slice(0,-1);openWordPopover({word:prevItem.word,position:prevItem.position,existingMarkId:prevItem.markId},prevItem.paragraphIndex,{pushStack:false,overrideStack:nextStack});},'reading-dict-mini-link reading-popover-back-btn');
    titleWrap.append(backBtn);
  }
  titleWrap.append(el('strong',readingPopoverState.word,'reading-popover-word'));
  if(readingPopoverState.ipa)titleWrap.append(el('span',readingPopoverState.ipa,'reading-popover-ipa'));
  if(readingPopoverState.dictEntry?.matchedLemma&&readingPopoverState.dictEntry.matchedLemma.toLowerCase()!==String(readingPopoverState.word||'').toLowerCase()){
    titleWrap.append(el('span',`→ ${readingPopoverState.dictEntry.matchedLemma}`,'reading-popover-lemma'));
  }
  const dictLinks=buildLearnerDictionaryLinks(readingPopoverState.dictEntry?.matchedLemma||readingPopoverState.word);
  if(dictLinks.longman||dictLinks.cambridge){
    const miniLinks=div('reading-popover-mini-links');
    if(dictLinks.longman){
      const aL=document.createElement('a');
      aL.href=dictLinks.longman;aL.target='_blank';aL.rel='noopener noreferrer';
      aL.className='reading-dict-mini-link';aL.textContent='Longman ↗';
      miniLinks.append(aL);
    }
    if(dictLinks.cambridge){
      const aC=document.createElement('a');
      aC.href=dictLinks.cambridge;aC.target='_blank';aC.rel='noopener noreferrer';
      aC.className='reading-dict-mini-link';aC.textContent='Cambridge ↗';
      miniLinks.append(aC);
    }
    titleWrap.append(miniLinks);
  }
  const popCloseBtn=btn('✕',()=>{readingPopoverLookupSeq++;readingPopoverState=null;render();},'btn ghost small-btn reading-popover-close');popCloseBtn.setAttribute('aria-label','Close word definition');head.append(titleWrap,popCloseBtn);
  const bodyBox=div('reading-popover-body');
  const senses=readingPopoverState.dictEntry?.senses||[];
  if(senses.length){
    senses.slice(0,2).forEach((s,idx)=>{
      const row=div('reading-popover-sense');
      if(s.pos)row.append(el('span',s.pos,'reading-popover-pos'));
      const defSpan=el('span','','reading-popover-def');
      String(s.definition||'').split(/([A-Za-z][A-Za-z'-]{2,})/).forEach(part=>{
        if(/^[A-Za-z][A-Za-z'-]{2,}$/.test(part)&&part.toLowerCase()!==String(readingPopoverState.word||'').toLowerCase()){
          const wb=document.createElement('button');
          wb.type='button';wb.className='reading-def-word';wb.textContent=part;
          wb.addEventListener('click',ev=>{ev.stopPropagation();openWordPopover({word:part,position:readingPopoverState.position},readingPopoverState.paragraphIndex,{pushStack:true});});
          defSpan.append(wb);
        }else{defSpan.append(document.createTextNode(part));}
      });
      row.append(defSpan);
      bodyBox.append(row);
      if(idx===0&&s.example){
        bodyBox.append(p(`“${s.example}”`,'reading-popover-example'));
      }
    });
    bodyBox.append(p('Tap any unfamiliar word inside the definition to look it up.','reading-popover-tip'));
    if(readingPopoverState.gloss){
      bodyBox.append(p(`📚 ${readingPopoverState.gloss}`,'reading-popover-deck-note'));
    }
  }else if(readingPopoverState.dictLoading){
    if(readingPopoverState.gloss)bodyBox.append(p(readingPopoverState.gloss,'reading-popover-gloss'));
    bodyBox.append(p('Looking up English-English definition…','reading-popover-loading'));
  }else if(readingPopoverState.gloss){
    bodyBox.append(p(readingPopoverState.gloss,'reading-popover-gloss'));
  }else{
    bodyBox.append(p("No instant entry found — tap Longman, Cambridge, or AI Explain below.",'reading-popover-gloss'));
  }
  const popActions=div('reading-popover-actions');
  popActions.append(
    btn('🔊 Play',()=>{const st=readingPopoverState||popSnap;try{if(st?.word)speakEnglish(st.word);}catch{}},'btn secondary small-btn'),
    btn(readingPopoverState.isMarked?'🔖 Unmark':'🔖 Mark Word',()=>{
      const st=readingPopoverState||popSnap;
      readingPopoverLookupSeq++;
      readingPopoverState=null;
      if(st?.word){
        if(Array.isArray(st.lookupStack)&&st.lookupStack.length>0){
          const normW=String(st.word).trim().toLowerCase();
          data.manualReviewMarks=[...(data.manualReviewMarks||[]).filter(m=>String(m?.word||'').trim().toLowerCase()!==normW),{word:st.word,markedAt:new Date().toISOString(),packId:reading.packId||data.dailyPack?.packId||null,source:'reading_popover_nested'}];
          if(save()){notify(`🔖 Saved '${st.word}' to manual review marks.`);render();}
        }else{
          toggleReadingWordAt(reading,paragraphs,{word:st.word,paragraphIndex:st.paragraphIndex,position:st.position,existingMarkId:st.markId});
        }
      }
    },readingPopoverState.isMarked?'btn ghost small-btn':'btn primary small-btn'),
    btn("🤖 AI Explain",()=>{
      const st=readingPopoverState||popSnap;
      if(st?.paragraphText)selectedParagraphText=st.paragraphText;
      readingPopoverLookupSeq++;
      readingPopoverState=null;
      if(st?.word)openAiLexiconDrawer(st.word);
    },'btn secondary small-btn')
  );
  pop.append(head,bodyBox,popActions);
  list.append(pop);
}if(readingQuestionReturnState&&readingQuestionReturnState.readingId===reading.id){const backQ=btn(`↩ Back to Question ${readingQuestionReturnState.questionIndex+1}`,()=>{const target=document.querySelector('.reading-check-panel');if(target)target.scrollIntoView({behavior:preferredScrollBehavior(),block:'center'});readingFlashParagraphIndex=null;if(target){const fieldEl=target.querySelector('textarea,input[type=text]');if(fieldEl&&readingQuestionReturnState?.draft&&!fieldEl.value)fieldEl.value=readingQuestionReturnState.draft;}render();},'btn primary small-btn reading-back-to-q-btn');article.append(backQ);}
const handleDoubleTapAt=(paraEl,x,y,targetEl)=>{
  if(!paraEl)return false;
  clearReadingPopoverGuard();
  const pIdx=Number(paraEl.dataset.paragraphIndex||0);
  const paraText=paragraphs[pIdx]||'';
  const hit=resolveWordFromPointInParagraph(paraEl,paraText,x,y,targetEl);
  if(!hit||!hit.word)return false;
  return toggleReadingWordAt(reading,paragraphs,{word:hit.word,paragraphIndex:pIdx,position:hit.position,existingMarkId:hit.existingMarkId});
};
article.addEventListener('touchstart',e=>{
  if(e.touches&&e.touches.length===1){
    const t=e.touches[0];
    dtDetector.onTouchStart(t.clientX,t.clientY);
  }else{
    dtDetector.onTouchCancel();
  }
},{passive:true});
article.addEventListener('touchmove',e=>{
  if(e.touches&&e.touches.length===1){
    const t=e.touches[0];
    dtDetector.onTouchMove(t.clientX,t.clientY);
  }else{
    dtDetector.onTouchCancel();
  }
},{passive:true});
article.addEventListener('touchcancel',()=>dtDetector.onTouchCancel(),{passive:true});
article.addEventListener('touchend',e=>{
  const paraEl=e.target?.closest?.('.reading-paragraph');
  if(!paraEl||!e.changedTouches||e.changedTouches.length!==1)return;
  const t=e.changedTouches[0];
  const res=dtDetector.onTouchEnd(t.clientX,t.clientY,Date.now());
  if(res.isDoubleTap){
    e.preventDefault();
    handleDoubleTapAt(paraEl,res.x,res.y,e.target);
  }
},{passive:false});
article.addEventListener('dblclick',e=>{
  const paraEl=e.target?.closest?.('.reading-paragraph');
  if(!paraEl)return;
  const res=dtDetector.onDblClick(Date.now());
  if(!res.isDoubleTap)return;
  if(!handleDoubleTapAt(paraEl,e.clientX,e.clientY,e.target)){
    const selection=window.getSelection?.();
    if(selection?.toString().trim())toggleReadingMark(reading,paragraphs);
  }
});const pending=marks.filter(mark=>mark.savedStatus!=='SAVED').length;const toolbar=div('reading-toolbar');
const primaryDock=div('reading-dock-primary');
const markBtn=btn(pending?`🔖 Mark (${pending})`:"🔖 Mark",()=>toggleReadingMark(reading,paragraphs),'btn secondary small-btn');
const aiBtn=makeAiLookupTriggerButton('btn secondary small-btn');aiBtn.textContent="🔍 AI Lookup";
const harvestPendingCount=summarizeHarvestProgress(marks).pending;const harvestJumpBtn=marks.length?btn(harvestPendingCount?`🌾 Harvest (${harvestPendingCount})`:"🌾 Harvested",()=>{document.getElementById('yd-reading-harvest-bridge')?.scrollIntoView({behavior:preferredScrollBehavior(),block:'center'});},harvestPendingCount?'btn primary small-btn':'btn ghost small-btn'):el('span','');const dockPlayRawList=readingSentenceFocusMode&&sentenceTracker.rawList.length?sentenceTracker.rawList.slice(sentenceTracker.activeIdx):splitSpeechSegments(reading.text);
const dockPlayFocusText=readingSentenceFocusMode&&sentenceTracker.list.length?sentenceTracker.list.slice(sentenceTracker.activeIdx).join(' '):null;
primaryDock.append(speechControls(reading.text,dockPlayRawList,{useGemini:true,iconOnly:true,focusText:dockPlayFocusText}),aiBtn,markBtn,harvestJumpBtn);
const moreTools=el('details','','reading-more-tools');
moreTools.append(el('summary',pending?`More Tools · ${pending} unsaved`:"More Reading Tools (Blind Listen / Sentence Breakdown / Save Card)"));
const moreGrid=div('reading-more-grid');
moreGrid.append(
  btn(readingBlurMode?'👁️ Show Text':'🙈 Blur Text',()=>{readingBlurMode=!readingBlurMode;render();},'btn secondary small-btn'),
  btn(readingChunkLensMode?'✨ Chunk Lens: On':'✨ Chunk Lens',()=>{readingChunkLensMode=!readingChunkLensMode;render();},readingChunkLensMode?'btn primary small-btn':'btn secondary small-btn'),
  btn(`🔤 Size: ${rfSize==='sm'?"S":rfSize==='lg'?"L":rfSize==='xl'?"XL":"M"}`,()=>{const order=['sm','md','lg','xl'];data.settings.readingFontSize=order[(order.indexOf(rfSize)+1)%order.length];if(save())render();},'btn secondary small-btn'),
  btn(`💾 Save Words (${pending})`,()=>saveMarkedReadingWords(reading),'btn primary small-btn',pending===0),
  btn("🗂 Save Card",()=>saveSelectedReadingText(reading,paragraphs),'btn secondary small-btn')
);
const aiSentenceWrap=div('reading-ai-sentence-wrap');
const cleanArticleSents=String(reading.text||'').replace(/\*\*/g,'').split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>s.split(/\s+/).length>=10);
const longSents=cleanArticleSents.slice().sort((a,b)=>b.length-a.length).slice(0,8);
const sentSelect=el('select','','select reading-ai-sent-select');
const optAuto=el('option',"Auto-breakdown: selected sentence (or longest complex sentence)");optAuto.value='';sentSelect.append(optAuto);
longSents.forEach((s,idx)=>{
  const opt=el('option',`Complex ${idx+1}: ${s.length>62?s.slice(0,60)+'…':s}`);
  opt.value=s;
  sentSelect.append(opt);
});
aiSentenceWrap.append(
  sentSelect,
  renderAiReplyWidget("🤖 AI Sentence Breakdown",()=>{
    const pickedSent=sentSelect.value||window.getSelection?.()?.toString().trim()||selectedText||longSents[0]||reading.text.replace(/\*\*/g,'').slice(0,260);
    return askAiExplainSentence({sentence:pickedSent,context:selectedParagraphText||reading.text.replace(/\*\*/g,'').slice(0,500)});
  })
);
moreTools.append(moreGrid,aiSentenceWrap);
if(geminiAudioEl||readingAudioStatus)toolbar.append(buildAudioScrubberBar('reading',geminiAudioEl,readingAudioStatus));toolbar.append(primaryDock,moreTools);list.append(article,toolbar);const harvestBridge=renderReadingWordHarvestBridge(reading,marks);if(harvestBridge)list.append(harvestBridge);if(readingJourney&&readingJourney.readingRecallQueue?.length)list.append(renderReadingRecall(readingJourney,reading));const check=renderReadingCheck(reading);if(check)list.append(check);list.append(renderReadingRetelling(reading));app.append(list);
if(readingChunkLensMode){
  const _customMwe=extractCustomMwePhrases(getStreamAQueue(data),marks);
  const _hl=applyReadingChunkHighlights(article,{customPhrases:_customMwe,enabled:true});
  readingLensSessionStats={..._hl,cleanCount:_lensCleanCount,peekCount:_lensPeekCount,activeCount:_lensActiveCount,cappedCount:_lensCappedCount};
}else{
  clearReadingChunkHighlights();
  readingLensSessionStats={...readingLensSessionStats,cleanCount:_lensCleanCount,peekCount:_lensPeekCount,activeCount:_lensActiveCount,cappedCount:_lensCappedCount};
}
}
function trendSummary(days){const endDay=dateKeyInTimeZone(new Date());const startDay=dateKeyInTimeZone(new Date(Date.now()-(Math.max(1,days)-1)*86400000));const sessions=data.sessions.filter(x=>{const day=dateKeyInTimeZone(x.endedAt);return day&&day>=startDay&&day<=endDay;});const time=summarizeSessionTime(data.sessions,startDay,endDay);return {minutes:Math.round(time.knownMs/60000),unallocatedMs:time.unknownMs,sessions:sessions.length,attempts:sessions.reduce((sum,x)=>sum+Number(x.count||0),0)};}
/** Non-destructive local audit: IndexedDB recording metadata and StorageManager are read only. */
function dataSafetyPanel(){
  const box=section('settings-card');
  const last=data.settings?.lastBackupExportAttemptAt;
  const backupAttempt=last&&!Number.isNaN(new Date(last).getTime())?new Date(last).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai'}):"No record yet";
  const count=p("Checking recordings…",'subtle');
  const list=div('recording-list');
  const disk=p("Device storage status not checked yet.",'tiny');
  box.append(h('h2',"Local Data Safety Check"),p("Local records: "+data.items.length+" cards · "+(data.reports?.length||0)+" reports · Last manual JSON backup: "+backupAttempt,'subtle'),p("JSON backups contain structured study data only—IndexedDB audio recordings are exported separately.",'tiny'),count,list);
  listRecordings().then(rows=>{
    const sorted=rows.slice().sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
    count.textContent="Found "+sorted.length+" local recordings. Export any recordings you want to keep long-term to Files or private Drive.";
    if(!sorted.length){list.append(p("No local recordings to export yet.",'tiny'));return;}
    const entries=div();
    const renderEntries=(all=false)=>{
      entries.replaceChildren();
      for(const row of (all?sorted:sorted.slice(0,8))){
        const line=div('recording-row');
        const date=Number.isNaN(new Date(row.createdAt).getTime())?"Time not recorded":new Date(row.createdAt).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai'});
        line.append(el('span',(row.role==='retry'?"Retry":"1st Attempt")+' · '+date+' · '+(row.taskId||"Task ID not recorded"),'tiny'),btn('Export Audio',()=>exportLocalRecording(row.id),'btn secondary'));
        entries.append(line);
      }
    };
    renderEntries();list.append(entries);
    if(sorted.length>8)list.append(btn("View All "+sorted.length+" Recordings",()=>renderEntries(true),'btn ghost'));
  }).catch(error=>{count.textContent="Recording database temporarily unreadable: "+String(error?.message||"unknown reason")+". This does not mean you have zero recordings.";});
  const check=btn("Check Browser Local Storage Status",async()=>{
    if(!navigator.storage?.estimate){disk.textContent="StorageManager API is not exposed in this browser; persistent storage cannot be verified.";return;}
    try{
      const estimate=await navigator.storage.estimate();
      const persisted=typeof navigator.storage.persisted==='function'?await navigator.storage.persisted():null;
      const used=Number.isFinite(estimate.usage)?(estimate.usage/1024/1024).toFixed(1)+' MB':"Unknown";
      disk.textContent="Estimated site usage: "+used+"; persistent storage: "+(persisted===true?"Confirmed by browser":persisted===false?"Unconfirmed (may be evicted)":"Not reported by browser")+". Either way, keep regular manual backups.";
    }catch(error){disk.textContent="Storage check failed: "+String(error?.message||"Browser denied access")+". Your study records are not affected.";}
  },'btn secondary');
  box.append(lines(check,btn("Export Local JSON Backup",exportBackup,'btn primary'),btn("🧹 Clear Old Pack Audio Cache",pruneHistoricalSpeechCache,'btn ghost')),disk);
  return box;
}
function buildSettingsPanel(){const dataBox=section('settings-card');dataBox.append(h('h2',"Study Parameters & Backups"),p("All data stays on this device—export backups regularly.",'subtle'),lines(btn("Export Gzip Backup (.json.gz)",exportGzipBackup,'btn primary'),btn("Export JSON Backup",exportBackup,'btn secondary'),btn("Export Practice CSV",exportHistory,'btn')));dataBox.append(field("Restore JSON Backup (Preview & Merge)",inputBackupFile('.json,.gz,application/json,application/gzip',importBackup)));const quotaPill=div('yd-quota-gauge tiny subtle');quotaPill.textContent='Checking device storage quota…';dataBox.append(quotaPill);if(typeof navigator!=='undefined'&&navigator.storage?.estimate){navigator.storage.estimate().then(est=>{const q=evaluateStorageQuotaPressure(est||{});pwaResilienceStats.quotaPct=q.pct;quotaPill.textContent=`💾 ${q.label}`;quotaPill.dataset.tier=q.tier;}).catch(()=>{quotaPill.textContent='💾 Storage estimate unavailable';});}dataBox.append(lines(btn("🛟 Safe-Mode Cache Reset (Keeps Progress)",async()=>{if(!confirm("Reset cached app shell & Service Worker? Your study cards and progress stay untouched."))return;const r=await executeSafeModeCacheReset();notify(`Safe-Mode reset done (${r.unregistered} SW, ${r.deletedCaches} caches). Reloading…`);setTimeout(()=>location.reload(),600);},'btn ghost small-btn')));const duration=el('input','','input');duration.type='number';duration.min='1';duration.max='180';duration.value=data.settings.duration||40;duration.addEventListener('change',()=>{data.settings.duration=Math.max(1,Math.min(180,Number(duration.value)||40));save();});dataBox.append(field("Target study minutes (count-up timer, no forced stop)",duration));
const presets=lines(...[30,40,60].map(minutes=>btn(`${minutes} min`,()=>{data.settings.duration=minutes;if(save()){duration.value=String(minutes);notify(`Target adjusted to ${minutes} min; timer keeps running.`);}},'btn ghost')));dataBox.append(presets);const speed=el('select','','select');for(const [rate,label] of [[.75,"Slower (0.75×)"],[.85,"Steady (0.85×)"],[.9,"Gentle (0.9×)"],[1,"Normal (1.0×)"],[1.1,"Slightly fast (1.10×)"],[1.15,"Brisk (1.15×)"],[1.25,"Fast (1.25×)"]]){const opt=el('option',label);opt.value=String(rate);speed.append(opt);}speed.value=String(data.settings.speechRate||.9);speed.addEventListener('change',()=>{data.settings.speechRate=Number(speed.value);save();});dataBox.append(field("English Speech Rate",speed));const theme=el('select','','select');for(const [value,label] of [['system',"Follow System"],['day',"Light Mode"],['night',"Dark Mode"]]){const opt=el('option',label);opt.value=value;theme.append(opt);}theme.value=data.settings.theme||'system';theme.addEventListener('change',()=>setTheme(theme.value));dataBox.append(field("Appearance Theme",theme));const hints=el('input');hints.type='checkbox';hints.checked=data.settings.chineseHints!==false;hints.addEventListener('change',()=>{data.settings.chineseHints=hints.checked;if(save())render();});const hintLabel=el('label');hintLabel.className='setup-options';hintLabel.append(hints,el('span',"Allow optional meaning hint (hidden by default on new cards)"));dataBox.append(hintLabel);const retry=el('input');retry.type='checkbox';retry.checked=data.settings.retryAfterError!==false;retry.addEventListener('change',()=>{data.settings.retryAfterError=retry.checked;if(save())render();});const retryLabel=el('label');retryLabel.className='setup-options';retryLabel.append(retry,el('span',"Immediate retry after miss"));dataBox.append(retryLabel);const newLimit=el('input','','input');newLimit.type='number';newLimit.min='1';newLimit.max='100';newLimit.value=data.settings.newLimit||10;newLimit.addEventListener('change',()=>{data.settings.newLimit=Math.max(1,Math.min(100,Number(newLimit.value)||10));save();});dataBox.append(field("Daily new card cap",newLimit));const reviewLimit=el('input','','input');reviewLimit.type='number';reviewLimit.min='1';reviewLimit.max='200';reviewLimit.value=data.settings.reviewLimit||20;reviewLimit.addEventListener('change',()=>{data.settings.reviewLimit=Math.max(1,Math.min(200,Number(reviewLimit.value)||20));save();});dataBox.append(field("Daily review cap",reviewLimit));return dataBox;}
function voiceSettingsPanel(){
  const cfg=loadAiConfig(); const box=section('voice-settings');
  box.append(el('div',"CLOUD TTS",'eyebrow'),h('h2',"Voice Playback & Cache"),p("Supports Gemini and SiliconFlow voices; cached locally after synthesis for 0-cost replays.",'subtle'));

  const engineSelect=el('select','','select');engineSelect.id='tts-engine-select';
  [['gemini',"Google Gemini Voice (Default · 429 fallback)"],['siliconflow',"SiliconFlow CosyVoice2 (Direct connection)"]].forEach(([val,lab])=>{const opt=el('option',lab);opt.value=val;engineSelect.append(opt);});
  engineSelect.value=cfg.ttsEngine||'gemini';

  const voiceSelect=el('select','','select');voiceSelect.id='gemini-voice-select';
  GEMINI_TTS_VOICES.forEach(v=>{const opt=el('option',v.label);opt.value=v.id;voiceSelect.append(opt);});
  voiceSelect.value=cfg.ttsVoice||'Kore';
  const ttsModelInput=textInput(cfg.ttsModel||GEMINI_TTS_DEFAULT_MODEL,'gemini-3.8-flash-lite-tts');
  ttsModelInput.id='gemini-tts-model-input';

  const sfKeyInput=textInput(cfg.siliconflowApiKey||'',"sk-... (get from cloud.siliconflow.cn)");
  sfKeyInput.type='password';sfKeyInput.id='siliconflow-key-input';
  const sfVoiceSelect=el('select','','select');sfVoiceSelect.id='siliconflow-voice-select';
  SILICONFLOW_TTS_VOICES.forEach(v=>{const opt=el('option',v.label);opt.value=v.id;sfVoiceSelect.append(opt);});
  sfVoiceSelect.value=cfg.siliconflowVoice||SILICONFLOW_TTS_DEFAULT_VOICE;

  const usage=getDailyTtsUsage();
  const quotaCard=div('tts-quota-card');
  const cacheCountText=el('span',"Counting local permanent cache…",'tiny');
  countPersistentTtsAudio().then(n=>{if(cacheCountText.isConnected)cacheCountText.textContent=`💾 ${n} voice clips cached locally (0-cost replay)`;});
  quotaCard.append(
    el('strong',`📊 Cloud voice calls today: ${usage.count} (resets 16:00 BJT)`,'tiny'),
    cacheCountText
  );

  const voiceStatus=p(isCloudTtsReady(cfg)?`Engine: ${engineSelect.value==='siliconflow'?"SiliconFlow CosyVoice2":'Google Gemini'} · Voice: ${engineSelect.value==='siliconflow'?sfVoiceSelect.value:voiceSelect.value} (ready)`:"No cloud voice key set: using local offline voice automatically.",'tiny');
  voiceStatus.id='gemini-voice-status';
  const persistTts=()=>{
    const nextEngine=engineSelect.value==='siliconflow'?'siliconflow':'gemini';
    const nextVoice=voiceSelect.value||'Kore';
    const nextModel=ttsModelInput.value.trim()||GEMINI_TTS_DEFAULT_MODEL;
    const nextSfKey=sfKeyInput.value.trim();
    const nextSfVoice=sfVoiceSelect.value||SILICONFLOW_TTS_DEFAULT_VOICE;
    if(saveAiConfig({ttsEngine:nextEngine,ttsVoice:nextVoice,ttsModel:nextModel,siliconflowApiKey:nextSfKey,siliconflowVoice:nextSfVoice})){
      voiceStatus.textContent=`Saved: ${nextEngine==='siliconflow'?"SiliconFlow CosyVoice2":'Google Gemini'} · Voice ${nextEngine==='siliconflow'?nextSfVoice:nextVoice}`;
      notify("Cloud voice settings saved.");
    }
  };
  voiceSelect.addEventListener('change',persistTts);[engineSelect,ttsModelInput,sfKeyInput,sfVoiceSelect].forEach(ctrl=>ctrl.addEventListener('change',persistTts));

  box.append(
    quotaCard,
    field("Cloud Voice Engine",engineSelect),
    field("Gemini English Voice",voiceSelect),
    field("Gemini Voice Model ID (default gemini-3.8-flash-lite-tts)",ttsModelInput),
    field("SiliconFlow API Key (optional, direct CosyVoice2)",sfKeyInput),
    field("SiliconFlow CosyVoice2 Voice",sfVoiceSelect),
    voiceStatus,
    lines(
      btn("▶ Preview Gemini Voice",()=>{persistTts();speakWithGeminiOrFallback("Hello! Let's practice English together.");},'btn secondary'),
      btn('Stop Audio',stopSpeech,'btn ghost'),
      btn("🗑 Clear Voice Cache",async()=>{await clearPersistentTtsAudio();clearGeminiAudioCache();cacheCountText.textContent="💾 0 voice clips cached locally";notify("Voice cache cleared; study records and recordings are untouched.");},'btn ghost')
    ),
    p("Automatically falls back to local offline TTS when offline or rate-limited.",'tiny')
  );
  return box;
}
function renderSettings(){const _legacyIsolationRe=/本机学习记录、录音和缓存彼此隔离/;const _rawEntryMode=String(runtimeEntryMode()||'');const _entryModeEn=/PWA/i.test(_rawEntryMode)?'Home Screen Standalone PWA':'Safari Tab';const entryNotice=section('runtime-entry-notice');entryNotice.append(el('div',`Entry mode: ${_entryModeEn}`,'eyebrow'),p("Local records, recordings, and cache are isolated per browser/origin—stick to one entry point and back up regularly.",'subtle'));app.append(el('div',"SETTINGS",'eyebrow'),h('h1',"Study Settings"),p("Voice, theme, study parameters, and local backups.",'lead'),entryNotice,aiTutorSettingsPanel(),voiceSettingsPanel(),buildSettingsPanel(),dataSafetyPanel(),createStorageQuotaPanel({listRecordingsFn:()=>listRecordings(),deleteRecordingFn:id=>deleteRecording(id),onPruned:res=>notify(res.deletedCount?`Cleaned ${res.deletedCount} recording(s) older than 14 days, freed ${formatBytesCompact(res.freedBytes)}.`:"No old recordings to clean up.")}),createErgonomicsSettingsPanel(data.settings||{},{onUpdate:patch=>{data.settings={...(data.settings||{}),...patch};if(save())render();}}));try{const _dcCard=createDualChannelReadinessCard(data,{onExportStreamA:()=>{const payload={exported_at:new Date().toISOString(),stream_a_queue:getStreamAQueue(data)};download(`yandao-stream-a-queue-${shanghaiDateStamp()}.json`,JSON.stringify(payload,null,2),'application/json');notify("Stream A queue JSON exported.");}});if(_dcCard)app.append(_dcCard);}catch{}}
function formatActiveDuration(totalSeconds){const s=Math.max(0,Math.round(Number(totalSeconds)||0));if(s<60)return `${s}s`;const mins=Math.floor(s/60),remSec=s%60;if(mins<60)return remSec?`${mins}m ${remSec}s`:`${mins}m`;const hrs=Math.floor(mins/60),remMin=mins%60;return remMin?`${hrs}h ${remMin}m`:`${hrs}h`;}
function renderMasteryAnalytics(){const analytics=buildMasteryAnalytics({items:data.items,attempts:data.attempts,sessions:data.sessions,transferAttempts:data.transferAttempts,now:new Date()});const box=section('mastery-evidence-panel');box.append(h('h2','Mastery Evidence'),p("Metrics reflect real attempts, hints, retries, and delayed retests—reading, peeking, and self-ratings never auto-count as mastery.",'subtle'));const grid=div('grid-3');const labels=[['UNTESTED',"Not tested yet"],['exposed',"Exposed & logged"],['independentCorrect',"1st-try correct (no hints)"],['promptedCorrect',"Correct with hints"],['correctedAfterError',"Corrected after miss"],['delayedReviewSuccess',"Delayed retest passed"]];for(const [key,label] of labels)grid.append(statistic(label,analytics.evidence[key]||0));box.append(grid);const windows=section('panel soft');windows.append(h('h3','Study Activity'),p(`Last 7d: ${formatActiveDuration(analytics.windows.days7.activeSeconds)} · ${analytics.windows.days7.tasks} tasks · ${analytics.windows.days7.rated} rated attempts`,'tiny'),p(`Last 30d: ${formatActiveDuration(analytics.windows.days30.activeSeconds)} · ${analytics.windows.days30.tasks} tasks · ${analytics.windows.days30.rated} rated attempts`,'tiny'));if(analytics.errors.length)windows.append(h('h3',"Most Frequent Logged Issues"),p(analytics.errors.slice(0,5).map(row=>`${row.type} · ${row.count}×`).join(' · '),'tiny'));if(analytics.unmeasured.length)windows.append(p(`Cards without interpretable ratings yet: ${analytics.unmeasured.length}.`,'hint'));
  const shadow=replayFsrsShadowHistory(data.attempts||[],new Date());
  const shadowBox=section('panel soft fsrs-shadow-panel');
  const _fsrsDist=computeStabilityDistribution(data.fsrsState||{});
  shadowBox.append(
    el('div',"FSRS SHADOW SCHEDULER",'eyebrow'),
    h('h3',"Independent recall stability tracking (recognition excluded)"),
    p(`Qualified recalls: ${shadow.qualifiedIndependentEvents} · Tracked: ${shadow.trackedCards} cards · Avg half-life: ${shadow.avgStabilityDays||0}d · High-risk/Due: ${shadow.highRiskCount||0} (excluded ${shadow.excludedNonIndependentOrUnrated} non-independent)`,'tiny'),
    p(`FSRS stability tiers: Sprout (<7d) ${_fsrsDist.sprout} · Solidifying (7–29d) ${_fsrsDist.solidifying} · Long-term (30–89d) ${_fsrsDist.longTerm} · Permanent (90d+) ${_fsrsDist.permanent}`,'tiny subtle')
  );
  box.append(windows,shadowBox);return box;}
function renderProgress(){
  const s=stats();
  app.append(el('div',"PROGRESS",'eyebrow'),h('h1',"Progress"));
  try{const _flagshipAnalytics=createProgressFlagshipAnalytics(data,dateKeyInTimeZone);if(_flagshipAnalytics)app.append(_flagshipAnalytics);}catch{}
  try{const _wkCard=createWeeklyStudyLeaderboardCard(summarizeWeeklyStudyTime(data));if(_wkCard)app.append(_wkCard);}catch{}
  const row=div('grid-3');
  const activeMinutes=Math.round((data.sessions||[]).reduce((sum,x)=>sum+Number(x.activeMs||0),0)/60000);
  row.append(statistic("Practiced Cards",s.reviewed),statistic("Active Minutes",activeMinutes),statistic("Sessions",data.sessions.length));
  app.append(row);

  const t7=trendSummary(7),t30=trendSummary(30);
  const trends=section('panel soft compact-trend-card');
  trends.append(
    el('div',"REAL TRENDS",'eyebrow'),
    p(`Last 7d: ${t7.minutes} min · ${t7.sessions} sessions · ${t7.attempts} attempts`,'subtle'),
    p(`Last 30d: ${t30.minutes} min · ${t30.sessions} sessions · ${t30.attempts} attempts`,'tiny')
  );
  app.append(renderRealmAndGritPanel(),trends);

  const kvnPanel=section('panel kvn-summary-card');
  kvnPanel.append(el('div',"MASTERY · K / V / N",'eyebrow'));
  for(const [kind,label] of [['word',"Words"],['sentence',"Sentences"]]){
    const group=data.items.filter(x=>x.kind===kind);
    const k=group.filter(x=>x.status==='K').length,v=group.filter(x=>x.status==='V').length,n=group.filter(x=>x.status==='N').length,untested=group.filter(x=>x.status==='UNTESTED').length;
    const r=div('kvn-row');
    r.append(
      el('strong',label,'kvn-label'),
      el('span',`K ${k}`,'chip tiny k-pill'),
      el('span',`V ${v}`,'chip tiny v-pill'),
      el('span',`N ${n}`,'chip tiny n-pill'),
      el('span',`Untested ${untested}/${group.length}`,'tiny')
    );
    kvnPanel.append(r);
  }
  app.append(kvnPanel);
  try { const kpiCard = createWeeklyHealthKpiCard(data, new Date()); if (kpiCard) app.append(kpiCard); } catch {}

  const reportsBox=section('panel soft');
  reportsBox.append(
    h('h2',"Battle Reports"),
    p(`${data.reports?.length||0} structured Battle Report(s) saved locally.`,'tiny'),
    lines(
      btn("Open Battle Reports",()=>setPage('reports'),'btn primary'),
      btn("Export Markdown",()=>exportReportMarkdown(data.reports?.at(-1)),'btn secondary',!data.reports?.length),
      btn("Export JSON",()=>exportReportJSON(data.reports?.at(-1)),'btn ghost',!data.reports?.length)
    )
  );
  app.append(reportsBox);

  const accHeat=el('details','','progress-accordion');
  accHeat.append(el('summary',"90-Day Cultivation Pulse & FSRS Retention Radar"),renderCultivationHeatmapSvg(),renderFsrsForecastPanel());
  const accEvidence=el('details','','progress-accordion');
  accEvidence.append(el('summary',"Real Mastery Evidence & FSRS Shadow Scheduler"),renderMasteryAnalytics());
  const accRecent=el('details','','progress-accordion');
  accRecent.append(el('summary',`Recent Sessions (${data.sessions.length})`));
  if(!data.sessions.length){accRecent.append(p("No finished sessions yet.",'subtle'));}
  else{
    const list=el('ul','','list');
    data.sessions.slice(-10).reverse().forEach(x=>{
      const li=el('li');const left=div();
      left.append(el('div',new Date(x.endedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}),'item-title'),el('div',`${x.count} attempts · ${modeLabel(x.mode)} · K${x.K} / V${x.V} / N${x.N}`,'item-sub'));
      li.append(left,el('span',fmtTime(x.activeMs),'chip'));list.append(li);
    });
    accRecent.append(list);
  }
  app.append(accHeat,accEvidence,accRecent);
}
let tickCount=0;setInterval(()=>{
  if(!document.hidden&&isStudyActivePage(page))ensureActiveStudyTimerForPage(page);
  if(data.dailyJourney?.vocabularyRunning){accrueJourneyVocabulary();if(++tickCount%20===0)save();}
  if(data.dailyJourney?.transferRunning){accrueTransfer();if(++tickCount%20===0)save();}
  if(data.dailyJourney?.speechRunning){accrueJourneySpeech();if(++tickCount%20===0)save();}
  if(data.dailyJourney?.readingRunning){
    accrueJourneyReading();const reader=document.getElementById('journey-reading-timer');if(reader)reader.textContent=fmtTime(journeyElapsedMs());
    if(++tickCount%20===0)save();
  }
  if(data.paperStoryPractice?.running&&page==='storyPractice'){accruePaperStory();if(++tickCount%20===0)save();}
  if(['spelling','complexLab','companion','flexible'].includes(page)){accrueGeneralStudyPage();if(++tickCount%20===0)save();}
  const _liveClock=fmtTime(journeyElapsedMs());
  const liveChip=document.getElementById('yd-live-study-timer');
  if(liveChip)liveChip.textContent=`⏱ ${_liveClock}`;
  document.querySelectorAll('[data-live-journey-timer]').forEach(node=>{node.textContent=`${node.dataset.liveJourneyTimer||''}${_liveClock}`;});
  const s=data.activeSession;if(!s||!s.running)return;accrue();const timer=document.getElementById('timer'),bar=document.getElementById('timer-bar');if(timer)timer.textContent=fmtTime(s.journeyStage?journeyElapsedMs():s.activeMs);if(bar)bar.style.width=`${Math.min(100,(s.journeyStage?journeyElapsedMs():s.activeMs)/(s.dueGoal*60000)*100)}%`;if(++tickCount%20===0)save();if(s.journeyStage){
    const j=data.dailyJourney;
    if(j&&!j.goalNotified&&journeyElapsedMs()>=j.targetMinutes*60000){j.goalNotified=true;save();notify(`Reached your ${j.targetMinutes}-min target. Keep going to finish remaining modules.`);}
  }else if(s.activeMs>=s.dueGoal*60000 && !s.goalNotified){s.goalNotified=true;save();notify(`Reached your ${s.dueGoal}-min target. Continue as needed.`);}},1000);
document.addEventListener('selectionchange',()=>{const selection=window.getSelection();const text=selection?.toString().trim();const article=document.getElementById('reading-article');const anchor=selection?.anchorNode;const paragraph=anchor?.parentElement?.closest?.('.reading-paragraph');if(text&&article&&anchor&&article.contains(anchor)&&paragraph){selectedText=text;selectedParagraphText=paragraph.textContent||'';selectedParagraphIndex=Number(paragraph.dataset.paragraphIndex||0);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(vocabQuestionShownAt&&!vocabQuestionHiddenAt)vocabQuestionHiddenAt=Date.now();}else if(vocabQuestionHiddenAt){vocabQuestionHiddenMs+=Math.max(0,Date.now()-vocabQuestionHiddenAt);vocabQuestionHiddenAt=0;}if(document.hidden&&!radioPlaying){radioAudioUnlocked=false;}if(!document.hidden){initSpeechVoices();refreshSpeechVoiceUi();if(typeof navigator!=='undefined'&&'serviceWorker'in navigator){navigator.serviceWorker.getRegistration?.().then(r=>r?.update?.()).catch(()=>{});}}if(document.hidden&&data.dailyJourney?.vocabularyRunning)pauseJourneyVocabulary();if(document.hidden&&data.dailyJourney?.readingRunning)pauseJourneyReading();if(document.hidden&&data.dailyJourney?.speechRunning)pauseJourneySpeech();if(document.hidden&&data.dailyJourney?.transferRunning){accrueTransfer({allowHiddenFlush:true});data.dailyJourney.transferRunning=false;data.dailyJourney.transferLastTick=null;save();notify("Paused transfer timer when leaving the page.");}if(document.hidden&&data.paperStoryPractice?.running){accruePaperStory({allowHiddenFlush:true});data.paperStoryPractice.running=false;data.paperStoryPractice.lastTick=null;save();notify("Paper story practice paused; original answers preserved.");}if(document.hidden){const s=data.activeSession;if(s||journeyStage())saveV19ExactResume({stage:s?.journeyStage||journeyStage()||'',itemId:s?.queue?.[s?.index]||'',draftText:s?.draft||data.dailyJourney?.transferDraft||'',answerRevealedBeforeExit:Boolean(s?.step==='revealed'||s?.viewedAnswer||data.dailyJourney?.transferState==='revealed'),hintTierBeforeExit:s?.hintLevel?String(s.hintLevel):null});}if(document.hidden){generalStudyLastTick=0;if(data.activeSession?.running){pauseSession();notify("Timer auto-paused in background; resumes when you return.");}}else if(isStudyActivePage(page)){ensureActiveStudyTimerForPage(page);if(page==='practice'||page==='storyPractice')render();}});
window.addEventListener('pagehide',()=>{/* pagehide-v19-resume */const s=data.activeSession;if(s||journeyStage())saveV19ExactResume({stage:s?.journeyStage||journeyStage()||'',itemId:s?.queue?.[s?.index]||'',draftText:s?.draft||data.dailyJourney?.transferDraft||'',answerRevealedBeforeExit:Boolean(s?.step==='revealed'||s?.viewedAnswer||data.dailyJourney?.transferState==='revealed'),hintTierBeforeExit:s?.hintLevel?String(s.hintLevel):null});flushDraftSave();if(data.dailyJourney?.vocabularyRunning)pauseJourneyVocabulary();if(data.dailyJourney?.readingRunning)pauseJourneyReading();if(data.dailyJourney?.speechRunning)pauseJourneySpeech();if(data.dailyJourney?.transferRunning){accrueTransfer({allowHiddenFlush:true});data.dailyJourney.transferRunning=false;data.dailyJourney.transferLastTick=null;save();}if(data.paperStoryPractice?.running){accruePaperStory({allowHiddenFlush:true});data.paperStoryPractice.running=false;data.paperStoryPractice.lastTick=null;save();}if(radioPlayStartAt){radioSessionLog.activeMs+=Math.min(1800000,Math.max(0,Date.now()-radioPlayStartAt));radioPlayStartAt=0;}generalStudyLastTick=0;if(data.activeSession)pauseSession();clearRetrievalPauseCountdown();clearRadioSilenceConsolidation();clearComicPlanTimer();stopSpeech432Countdown();if(speechPlanTimer){clearInterval(speechPlanTimer);speechPlanTimer=null;}clearVocabFastAdvance();if(stageGateRestTimer){clearInterval(stageGateRestTimer);stageGateRestTimer=null;}if(companionTimerId){clearInterval(companionTimerId);companionTimerId=null;companionTimerRunning=false;}if(companionMicroTimerId){clearInterval(companionMicroTimerId);companionMicroTimerId=null;companionMicroTimerRunning=false;}stopActiveAudio();stopLocalAudio();stopActiveRecording({renderAfter:false});});
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.page)));
const themeToggle=document.getElementById('theme-toggle');if(themeToggle)themeToggle.addEventListener('click',()=>setTheme(data.settings.theme==='night'?'day':'night'));
const helpButton=document.getElementById('help-button');if(helpButton)helpButton.addEventListener('click',showGuide);
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{if(reg.waiting){swWaitingWorker=reg.waiting;render();}reg.addEventListener('updatefound',()=>{const inst=reg.installing;if(!inst)return;inst.addEventListener('statechange',()=>{if(inst.state==='installed'&&navigator.serviceWorker.controller){swWaitingWorker=inst;render();}});});return reg.update();}).catch(()=>{});
installFlagshipInteractions();
render();
if(migrationNotice){notify(migrationNotice);migrationNotice='';}
void (async()=>{try{const snap=await readStateMirrorFromIdb(STORE);if(!snap?.serialized)return;const parsed=JSON.parse(snap.serialized);if(pickNewerStateSnapshot(data,parsed)==='idb'){const restored=migrateBackupPayload(parsed);if(parsed.activeSession&&typeof parsed.activeSession==='object'&&Array.isArray(parsed.activeSession.queue))restored.activeSession={...parsed.activeSession,running:false,lastTick:null};data=restored;lastPersistedRaw=JSON.stringify(restored);try{localStorage.setItem(STORE,lastPersistedRaw);}catch{}render();notify("🛡️ Found newer local backup records—restored automatically!");}}catch{}})();


if (typeof window !== "undefined") {
  window.addEventListener("keydown", e => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.defaultPrevented) return;
    if (radioOpen || lexiconDrawerOpen || readingPopoverState) return;
    if (document.querySelector(".switch-backdrop")) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    if (page === "vocabulary" && journeyStage() === "vocabulary") {
      const keyMap = { "1": "A", "2": "B", "3": "C", "4": "D", a: "A", b: "B", c: "C", d: "D" };
      const mapped = keyMap[String(e.key || "").toLowerCase()];
      if (mapped) {
        const btns = [...document.querySelectorAll(".vocab-option-btn:not([disabled])")];
        const targetBtn = btns.find(b => b.querySelector(".vocab-option-key")?.textContent?.trim() === mapped);
        if (targetBtn) { e.preventDefault(); targetBtn.click(); return; }
      }
      if (e.key === "Enter" || e.key === " ") {
        const nextBtn = document.querySelector(".vocab-next-btn");
        if (nextBtn) { e.preventDefault(); nextBtn.click(); }
      }
    }
    if (page === "practice" && document.querySelector(".listening-micro-cloze-card")) {
      if (/^[1-9]$/.test(String(e.key || ""))) {
        const chips = [...document.querySelectorAll(".listening-micro-cloze-card .yd-cloze-chip:not([disabled])")];
        const targetChip = chips[Number(e.key) - 1];
        if (targetChip) { e.preventDefault(); targetChip.click(); return; }
      }
      if (e.key === "Backspace") {
        const filled = [...document.querySelectorAll(".listening-micro-cloze-card .yd-cloze-blank.is-filled")];
        const lastFilled = filled[filled.length - 1];
        if (lastFilled) { e.preventDefault(); lastFilled.click(); return; }
      }
      if (e.key === "Enter") {
        const checkBtn = document.querySelector('[data-cloze-check="1"]:not([disabled])');
        if (checkBtn) { e.preventDefault(); checkBtn.click(); return; }
      }
    }
  });
}


if (typeof window !== 'undefined' && window.visualViewport) {
  const syncV19Keyboard = () => {
    const inset = Math.max(0, Math.round(window.innerHeight - window.visualViewport.height - (window.visualViewport.offsetTop || 0)));
    const kbOpen = inset > 120;
    document.documentElement.classList.toggle('v19-keyboard-open', kbOpen);
    document.documentElement.style.setProperty('--yd-kb-inset', kbOpen ? `${inset}px` : '0px');
  };
  window.visualViewport.addEventListener('resize', syncV19Keyboard);
  window.visualViewport.addEventListener('scroll', syncV19Keyboard);
}
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    try { save(); } catch {}
    pwaUpdateReady = true; if (pwaUpdateReloading) { try { location.reload(); } catch {} return; } if (typeof notify === 'function') notify("New version ready: drafts and study records are safely saved—tap 'Update Now' at the top."); render();
  });
}
if (typeof window !== 'undefined') {
  window.addEventListener('offline', () => {
    if (typeof notify === 'function') notify("Offline mode active — local study, cached audio & backups stay available.");
  });
  window.addEventListener('online', () => {
    if (typeof notify === 'function') notify("Back online — cloud voice & sync ready.");
  });
}


// ===== v20.6.3 Adaptive Paper-Companion Lab =====
function ensureCompanionState() {
  if (!data.companionState || typeof data.companionState !== 'object') {
    data.companionState = { activeModuleId: '', customModules: [], progress: {} };
  }
  if (!Array.isArray(data.companionState.customModules)) data.companionState.customModules = [];
  if (!data.companionState.progress || typeof data.companionState.progress !== 'object') data.companionState.progress = {};
  return data.companionState;
}

function getCompanionProgress(modId) {
  const st = ensureCompanionState();
  if (!st.progress[modId] || typeof st.progress[modId] !== 'object') {
    st.progress[modId] = { doneIds: [], unseenMarks: {}, dictationResults: {}, checklistIds: [], lastStudiedAt: '' };
  }
  const p = st.progress[modId];
  if (!Array.isArray(p.doneIds)) p.doneIds = [];
  if (!p.unseenMarks || typeof p.unseenMarks !== 'object') p.unseenMarks = {};
  if (!p.dictationResults || typeof p.dictationResults !== 'object') p.dictationResults = {};
  if (!Array.isArray(p.checklistIds)) p.checklistIds = [];
  if (!p.recordingIds || typeof p.recordingIds !== 'object') p.recordingIds = {};
  if (!p.errorBank || typeof p.errorBank !== 'object') p.errorBank = {};
  if (!p.hvptResults || typeof p.hvptResults !== 'object') p.hvptResults = {};
  if (!Array.isArray(p.flashDoneIds)) p.flashDoneIds = [];
  if (!Array.isArray(p.chainDoneIds)) p.chainDoneIds = [];
  if (!Array.isArray(p.microDemoDoneIds)) p.microDemoDoneIds = [];
  if (!Array.isArray(p.pronRescueDoneIds)) p.pronRescueDoneIds = [];
  return p;
}

let companionAudioEl = null;

function stopCompanionAudio() {
  try {
    if (companionAudioEl) {
      companionAudioEl.pause();
      companionAudioEl.onended = null;
      companionAudioEl.onerror = null;
      companionAudioEl.currentTime = 0;
      companionAudioEl.src = '';
      companionAudioEl = null;
    }
  } catch {}
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {}
  companionSpeakUtterance = null;
}

function speakCompanionAudio(text, rate = 1.0, audioUrl = '') {
  const safeRate = Math.max(0.65, Math.min(1.25, Number(rate) || 1.0));
  stopCompanionAudio();
  const url = String(audioUrl || '').trim();
  if (url && typeof Audio !== 'undefined') {
    try {
      const a = new Audio(url);
      a.preload = 'auto';
      a.playbackRate = safeRate;
      if ('preservesPitch' in a) a.preservesPitch = true;
      companionAudioEl = a;
      a.onended = () => { if (companionAudioEl === a) stopCompanionAudio(); };
      a.onerror = () => {
        if (companionAudioEl === a) stopCompanionAudio();
        if (text) speakCompanionAudio(text, safeRate, '');
      };
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (companionAudioEl === a) stopCompanionAudio();
          if (text) speakCompanionAudio(text, safeRate, '');
        });
      }
      return true;
    } catch {}
  }
  const clean = String(text || '').replace(/\*\*([^*\n]{1,80})\*\*/g, '$1').trim();
  if (!clean) return false;
  try {
    if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'en-US';
      u.rate = safeRate;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const enVoice = voices.find(v => /^en-US/i.test(v.lang) && /Samantha|Ava|Allison|Aaron|Alex|Google US/i.test(v.name))
        || voices.find(v => /^en-US/i.test(v.lang))
        || voices.find(v => /^en/i.test(v.lang));
      if (enVoice) u.voice = enVoice;
      companionSpeakUtterance = u;
      u.onend = () => { if (companionSpeakUtterance === u) companionSpeakUtterance = null; };
      u.onerror = () => { if (companionSpeakUtterance === u) companionSpeakUtterance = null; };
      window.speechSynthesis.speak(u);
      return true;
    }
  } catch {}
  return speakDevice(clean);
}

async function exportCompanionBattleReport(active, prog) {
  try {
    const weaknessId = `companion:${active.id}`;
    const rows = await listRecordings({ weaknessId }).catch(() => []);
    const enc = new TextEncoder();
    const recPayloads = [];
    for (const row of rows) {
      const full = await getRecording(row.id).catch(() => null);
      if (!full?.blob) continue;
      const bytes = new Uint8Array(await full.blob.arrayBuffer());
      const sha256 = await sha256Hex(bytes);
      const ext = companionRecordingExt(full.mimeType || row.mimeType || '');
      const safeBlock = String(full.taskId || row.taskId || 'block').replace(/[^a-zA-Z0-9_-]/g, '_');
      const safeId = String(full.id || row.id || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '_');
      const file = `recordings/${safeBlock}_${safeId}.${ext}`;
      recPayloads.push({ ...full, bytes, sha256, file });
    }
    const exportedAt = new Date().toISOString();
    const report = buildCompanionBattleReport({
      module: active,
      progress: prog,
      recordings: recPayloads,
      appVersion: APP_VERSION,
      exportedAt
    });
    const md = companionBattleReportMarkdown(report);
    const entries = [
      { name: 'companion-battle-report.json', bytes: enc.encode(JSON.stringify(report, null, 2)) },
      { name: 'companion-battle-report.md', bytes: enc.encode(md) },
      ...recPayloads.map(r => ({ name: r.file, bytes: r.bytes }))
    ];
    const zip = zipStore(entries);
    const reread = readZipStore(zip.bytes);
    if (!reread.some(e => e.name === 'companion-battle-report.json')) {
      throw Error("ZIP verification failed: missing companion-battle-report.json");
    }
    const dayStr = shanghaiDateStamp(new Date(exportedAt));
    downloadBytes(`yandao-companion-report-${active.id}-${dayStr}.zip`, zip.bytes, 'application/zip');
    notify(`Companion Report ZIP exported (${recPayloads.length} recording(s), ${entries.length} files total)!`);
  } catch (err) {
    notify(`Companion report export failed: ${err.message}`);
  }
}

function formatCompanionTimer(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

let companionLabMode = 'study'; // 'study' | 'review'
let companionReviewTab = 'gpc_flash'; // 'gpc_flash' | 'word_chain' | 'hvpt' | 'error_bank' | 'micro_demo'
let companionFlashSubMode = 'visual'; // 'visual' | 'auditory'
let companionFlashIdx = 0;
let companionFlashRevealed = false;
let companionFlashAuditDraft = '';
let companionHvptIdx = 0;
let companionMicroDemoIdx = 0;
let companionPronIdx = 0;
let companionMicroTimerLeft = 60;
let companionMicroTimerRunning = false;
let companionMicroTimerId = null;

function renderCompanionReviewSuite(active, prog, markStudied) {
  const rs = active.reviewSuite;
  if (!rs) {
    const empty = section('companion-card');
    empty.append(h('h2', "No review bank configured for this module yet"), p("Review mode will appear automatically after updating to the next lesson.", 'subtle'));
    app.append(empty);
    return;
  }
  const bank = collectCompanionErrorBank(prog);
  const tabBar = div('companion-block-nav');
  const pronCards = listPronunciationRescueCards(data);
  const tabs = [
    ['gpc_flash', "⚡ Rapid Flash"],
    ['word_chain', "🔗 Word Chains"],
    ['hvpt', "🎧 Multi-Voice Discrimination"],
    ['error_bank', `🎯 Mistake Pool (${bank.open.length})`],
    ['micro_demo', "🎙 60s Off-Script Demo"],
    ['pron_rescue', `🗣️ Pron Fix Cards (${prog.pronRescueDoneIds.length}/${pronCards.length})`]
  ];
  for (const [tid, tlabel] of tabs) {
    tabBar.append(btn(tlabel, () => {
      companionReviewTab = tid;
      render();
    }, companionReviewTab === tid ? 'btn primary small-btn' : 'btn secondary small-btn'));
  }
  app.append(tabBar);

  const card = section('companion-card');

  if (companionReviewTab === 'gpc_flash' && rs.gpcFlash) {
    const gf = rs.gpcFlash;
    card.append(el('div', 'REVIEW MODE 1 · UFLI BIDIRECTIONAL DRILL', 'eyebrow'), h('h2', gf.title), p(gf.tip, 'tiny subtle'));
    card.append(lines(
      btn("👀 Visual Flash", () => { companionFlashSubMode = 'visual'; companionFlashIdx = 0; companionFlashRevealed = false; render(); }, companionFlashSubMode === 'visual' ? 'btn primary small-btn' : 'btn secondary small-btn'),
      btn("👂 Auditory Dictation", () => { companionFlashSubMode = 'auditory'; companionFlashIdx = 0; companionFlashRevealed = false; companionFlashAuditDraft = ''; render(); }, companionFlashSubMode === 'auditory' ? 'btn primary small-btn' : 'btn secondary small-btn')
    ));
    if (companionFlashSubMode === 'visual') {
      const list = gf.visualCards || [];
      const cur = list[companionFlashIdx % Math.max(1, list.length)];
      if (cur) {
        const box = div('companion-flash-card');
        box.append(
          el('div', `Card ${(companionFlashIdx % list.length) + 1} / ${list.length}`, 'tiny subtle'),
          el('div', cur.grapheme, 'companion-flash-big')
        );
        if (companionFlashRevealed) {
          box.append(
            el('div', `${cur.ipa} · anchor: ${cur.anchor}`, 'dictation-answer'),
            p(cur.caution || '', 'tiny subtle')
          );
        } else {
          box.append(p("Say the crisp pure sound first (no trailing /uh/), then reveal to check.", 'tiny subtle'));
        }
        box.append(lines(
          btn("👁 Reveal + Pure Sound", () => {
            companionFlashRevealed = true;
            speakCompanionAudio(cur.anchor, 0.95, cur.audioUrl || '');
            markStudied();
            render();
          }, 'btn primary small-btn'),
          btn("✓ Instant Hit", () => {
            if (!prog.flashDoneIds.includes(cur.id)) prog.flashDoneIds.push(cur.id);
            companionFlashIdx = (companionFlashIdx + 1) % list.length;
            companionFlashRevealed = false;
            markStudied();
            render();
          }, 'btn secondary small-btn'),
          btn("✗ Add to Mistake Pool", () => {
            upsertCompanionErrorBank(prog, { id: cur.id, label: `${cur.grapheme} ${cur.ipa}`, ipa: cur.anchor, audioUrl: cur.audioUrl || '', source: "Rapid Flash · Visual" });
            companionFlashIdx = (companionFlashIdx + 1) % list.length;
            companionFlashRevealed = false;
            markStudied();
            render();
          }, 'btn ghost small-btn')
        ));
        card.append(box);
      }
    } else {
      const list = gf.auditoryCards || [];
      const cur = list[companionFlashIdx % Math.max(1, list.length)];
      if (cur) {
        const box = div('companion-flash-card');
        box.append(el('div', `Dictation ${(companionFlashIdx % list.length) + 1} / ${list.length}`, 'tiny subtle'));
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'dictation-input';
        inp.placeholder = "Listen and write on paper, or type here to verify";
        inp.autocomplete = 'off';
        inp.setAttribute('autocorrect', 'off');
        inp.autocapitalize = 'none';
        inp.spellcheck = false;
        inp.value = companionFlashAuditDraft;
        inp.addEventListener('input', () => { companionFlashAuditDraft = inp.value; });
        box.append(
          lines(
            btn("🔊 Play Audio", () => { speakCompanionAudio(cur.answer, 0.95, cur.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
            btn('🔊 Slow', () => { speakCompanionAudio(cur.answer, 0.75, cur.audioUrl || ''); markStudied(); }, 'btn secondary small-btn')
          ),
          inp
        );
        if (companionFlashRevealed) {
          box.append(el('div', `Answer: ${cur.answer} (${cur.ipa})`, 'dictation-answer'));
        }
        box.append(lines(
          btn(companionFlashRevealed ? "Hide Answer" : "👁 Reveal & Check", () => { companionFlashRevealed = !companionFlashRevealed; render(); }, 'btn ghost small-btn'),
          btn("✓ Spelled Right", () => {
            if (!prog.flashDoneIds.includes(cur.id)) prog.flashDoneIds.push(cur.id);
            companionFlashIdx = (companionFlashIdx + 1) % list.length;
            companionFlashRevealed = false;
            companionFlashAuditDraft = '';
            markStudied();
            render();
          }, 'btn secondary small-btn'),
          btn("✗ Missed → Pool", () => {
            upsertCompanionErrorBank(prog, { id: cur.id, label: cur.answer, ipa: cur.ipa, audioUrl: cur.audioUrl || '', source: "Rapid Flash · Dictation" });
            companionFlashIdx = (companionFlashIdx + 1) % list.length;
            companionFlashRevealed = false;
            companionFlashAuditDraft = '';
            markStudied();
            render();
          }, 'btn ghost small-btn')
        ));
        card.append(box);
      }
    }
  } else if (companionReviewTab === 'word_chain' && rs.wordChains) {
    const wc = rs.wordChains;
    card.append(el('div', 'REVIEW MODE 2 · SINGLE-PHONEME WORD CHAINS', 'eyebrow'), h('h2', wc.title), p(wc.tip, 'tiny subtle'));
    for (const ch of (wc.chains || [])) {
      card.append(h('h3', ch.name));
      for (const stp of (ch.steps || [])) {
        const done = prog.chainDoneIds.includes(stp.id);
        const row = div('blend-row');
        const wordEl = div('blend-parts');
        const wSpan = el('span', '', 'blend-target');
        [...stp.word].forEach((chLetter, i) => {
          wSpan.append(i === stp.changedIdx ? el('mark', chLetter, 'chain-diff-mark') : document.createTextNode(chLetter));
        });
        wordEl.append(wSpan, el('span', stp.note || '', 'tiny subtle'));
        const acts = lines(
          btn('🔊 Normal', () => { speakCompanionAudio(stp.word, 1.0, stp.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
          btn('🔊 Slow', () => { speakCompanionAudio(stp.word, 0.75, stp.audioUrl || ''); markStudied(); }, 'btn secondary small-btn'),
          btn(done ? "✓ Smooth" : "Mark Smooth", () => {
            if (done) prog.chainDoneIds = prog.chainDoneIds.filter(x => x !== stp.id);
            else prog.chainDoneIds.push(stp.id);
            markStudied();
            render();
          }, done ? 'btn primary small-btn' : 'btn ghost small-btn'),
          btn("✗ Stuck", () => {
            upsertCompanionErrorBank(prog, { id: stp.id, label: stp.word, ipa: stp.note || '', audioUrl: stp.audioUrl || '', source: "Word Chains" });
            markStudied();
            notify(`Added '${stp.word}' to Mistake Pool`);
            render();
          }, 'btn ghost small-btn')
        );
        row.append(wordEl, acts);
        card.append(row);
      }
    }
  } else if (companionReviewTab === 'hvpt' && rs.hvptTrials) {
    const hv = rs.hvptTrials;
    const trials = hv.trials || [];
    const curIdx = companionHvptIdx % Math.max(1, trials.length);
    const cur = trials[curIdx];
    const doneN = Object.keys(prog.hvptResults || {}).length;
    const okN = Object.values(prog.hvptResults || {}).filter(x => x && x.correct).length;
    card.append(
      el('div', 'REVIEW MODE 3 · 4-TALKER HVPT MINIMAL-PAIR LISTENING', 'eyebrow'),
      h('h2', hv.title),
      el('div', hv.articulatoryCue, 'companion-rule-callout'),
      el('div', `Progress: ${doneN}/${trials.length} tried · ${okN}/${doneN || 0} correct (4 US voices mixed)`, 'tiny subtle')
    );
    if (cur) {
      const res = prog.hvptResults[cur.id] || null;
      const box = div('companion-flash-card');
      box.append(
        el('div', `Item ${curIdx + 1} / ${trials.length} · Talker: ${cur.talker}`, 'tiny subtle'),
        lines(
          btn("🔊 Hear Word", () => { speakCompanionAudio(cur.target, 0.98, cur.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
          btn("🔊 Slow Replay", () => { speakCompanionAudio(cur.target, 0.78, cur.audioUrl || ''); markStudied(); }, 'btn secondary small-btn')
        )
      );
      const optRow = div('companion-chip-grid');
      for (const opt of (cur.options || [])) {
        const picked = res && res.picked === opt.word;
        const isTarget = opt.word === cur.target;
        let cls = 'btn secondary small-btn';
        if (res) {
          if (isTarget) cls = 'btn primary small-btn';
          else if (picked) cls = 'btn danger small-btn';
          else cls = 'btn ghost small-btn';
        }
        optRow.append(btn(`${opt.word} ${opt.ipa}`, () => {
          const ok = opt.word === cur.target;
          prog.hvptResults[cur.id] = { picked: opt.word, correct: ok, target: cur.target, talker: cur.talker };
          if (!ok) {
            upsertCompanionErrorBank(prog, { id: cur.id, label: `${cur.target} (${cur.targetIpa})`, ipa: cur.talker, audioUrl: cur.audioUrl || '', source: "HVPT Multi-Voice Discrimination" });
          }
          markStudied();
          render();
        }, cls));
      }
      box.append(optRow);
      if (res) {
        box.append(p(res.correct
          ? `✓ Spot on! It's ${cur.target} (${cur.targetIpa})—shadow it aloud once to lock sound to spelling.`
          : `✗ The answer is ${cur.target} (${cur.targetIpa}), added to Mistake Pool. Replay above before moving on.`,
          res.correct ? 'dictation-answer' : 'tiny subtle'));
      }
      const stepHvpt = (delta) => {
        const now = Date.now();
        if (now - hvptLastStepAt < 180) return;
        hvptLastStepAt = now;
        stopSpeech();
        const snap = captureStableViewport();
        companionHvptIdx = (curIdx + delta + trials.length) % trials.length;
        render();
        restoreStableViewport(snap);
      };
      box.append(lines(
        btn("← Prev", () => stepHvpt(-1), 'btn ghost small-btn'),
        btn("Next →", () => stepHvpt(1), 'btn primary small-btn')
      ));
      card.append(box);
    }
  } else if (companionReviewTab === 'error_bank' && rs.connectedCheck) {
    const cc = rs.connectedCheck;
    card.append(el('div', 'REVIEW MODE 4 · CROSS-DAY ERROR BANK + CONNECTED TEXT', 'eyebrow'), h('h2', cc.title), p(cc.tip, 'tiny subtle'));
    if (!bank.open.length) {
      card.append(el('div', "🎉 Mistake pool cleared! Any shaky items from Flash, Chains, HVPT, Non-words, or Dictation will show up here.", 'companion-rule-callout'));
    } else {
      card.append(h('h3', `Open Mistakes (${bank.open.length} items · 2 consecutive hits to clear)`));
      for (const item of bank.open) {
        const row = div('blend-row');
        row.append(
          div('blend-parts'),
          lines(
            item.audioUrl ? btn("🔊 Audio", () => speakCompanionAudio(item.label, 0.92, item.audioUrl), 'btn secondary small-btn') : el('span', ''),
            btn(`✓ Clean Hit (${item.streak}/2)`, () => {
              const updated = recordCompanionErrorPass(prog, item.id, 2);
              markStudied();
              if (updated?.cleared) notify(`🎉 '${item.label}' cleared after 2 consecutive hits!`);
              render();
            }, 'btn primary small-btn'),
            btn("✗ Still Stuck", () => {
              upsertCompanionErrorBank(prog, item);
              markStudied();
              render();
            }, 'btn ghost small-btn')
          )
        );
        row.firstChild.append(el('span', item.label, 'blend-target'), el('span', `${item.ipa || ''} · Source: ${item.source} · ${item.misses} miss(es)`, 'tiny subtle'));
        card.append(row);
      }
    }
    if (bank.cleared.length) {
      card.append(p(`Cleared mistakes: ${bank.cleared.map(x => x.label).join(', ')}`, 'tiny subtle'));
    }
    card.append(h('h3', "Controlled-Sentence Transfer Check (Tap to listen + record self-check)"));
    const passage = div('companion-reading-box');
    for (const s of (cc.sentences || [])) {
      const sb = el('button', s.text, 'companion-sent-btn');
      sb.type = 'button';
      sb.addEventListener('click', () => { speakCompanionAudio(s.text, 0.95, s.audioUrl || ''); markStudied(); });
      passage.append(sb);
    }
    card.append(passage);
    const recWrap = div('companion-record-wrap');
    recWrap.append(renderRecordingControls({
      weaknessId: `companion:${active.id}`,
      taskId: 'review-connected',
      attemptId: `companion:${active.id}:review-connected`,
      role: 'original',
      onSaved: row => {
        prog.recordingIds['review-connected'] = [...new Set([...(prog.recordingIds['review-connected'] || []), row.id])];
        markStudied();
      }
    }));
    card.append(recWrap);
  } else if (companionReviewTab === 'micro_demo' && rs.microDemos) {
    const md = rs.microDemos;
    const prompts = md.prompts || [];
    const cur = prompts[companionMicroDemoIdx % Math.max(1, prompts.length)];
    card.append(
      el('div', 'REVIEW MODE 5 · UNSCRIPTED 60S MICRO-DEMO + A/B COMPARE', 'eyebrow'),
      h('h2', md.title),
      p(md.tip, 'tiny subtle'),
      el('div', md.correctionProtocol, 'companion-rule-callout')
    );
    if (cur) {
      const done = prog.microDemoDoneIds.includes(cur.id);
      const box = div('companion-flash-card');
      box.append(
        el('div', `Off-Script Card #${(companionMicroDemoIdx % prompts.length) + 1} / ${prompts.length}`, 'eyebrow'),
        h('h3', cur.title),
        p(cur.goal, 'subtle'),
        lines(
          btn("🎲 Random Item", () => {
            companionMicroDemoIdx = (companionMicroDemoIdx + 1 + Math.floor(Math.random() * Math.max(1, prompts.length - 1))) % prompts.length;
            render();
          }, 'btn secondary small-btn'),
          btn(done ? "✓ Card Done" : "Mark Rehearsed", () => {
            if (!done) prog.microDemoDoneIds.push(cur.id);
            markStudied();
            render();
          }, done ? 'btn primary small-btn' : 'btn ghost small-btn')
        )
      );
      card.append(box);
    }
    const tBox = div('tpr-timer-box');
    const disp = el('div', formatCompanionTimer(companionMicroTimerLeft), 'tpr-timer-display companion-micro-display');
    tBox.append(disp, lines(
      btn(companionMicroTimerRunning ? "⏸ Pause 60s" : "▶ Start 60s Off-Script Timer", () => {
        if (companionMicroTimerRunning) {
          clearInterval(companionMicroTimerId);
          companionMicroTimerId = null;
          companionMicroTimerRunning = false;
          render();
        } else {
          if (companionMicroTimerId) { clearInterval(companionMicroTimerId); companionMicroTimerId = null; }
          if (companionMicroTimerLeft <= 0) companionMicroTimerLeft = 60;
          companionMicroTimerRunning = true;
          companionMicroTimerId = setInterval(() => {
            if (!companionMicroTimerRunning) { clearInterval(companionMicroTimerId); companionMicroTimerId = null; return; }
            companionMicroTimerLeft = Math.max(0, companionMicroTimerLeft - 1);
            const dEl = document.querySelector('.companion-micro-display');
            if (dEl) dEl.textContent = formatCompanionTimer(companionMicroTimerLeft);
            if (companionMicroTimerLeft <= 0) {
              clearInterval(companionMicroTimerId);
              companionMicroTimerId = null;
              companionMicroTimerRunning = false;
              markStudied();
              notify("⏱️ 60s demo finished! Listen back, spot 1 fix, and record a second take to compare.");
              render();
            }
          }, 1000);
          render();
        }
      }, 'btn primary small-btn'),
      btn("↺ Reset 60s", () => {
        if (companionMicroTimerId) { clearInterval(companionMicroTimerId); companionMicroTimerId = null; }
        companionMicroTimerRunning = false;
        companionMicroTimerLeft = 60;
        render();
      }, 'btn ghost small-btn')
    ));
    card.append(tBox);

    const recWrap = div('companion-record-wrap');
    recWrap.append(
      el('div', "🎙 Take 1 vs Take 2 A/B Compare (unlocks after both recordings)", 'eyebrow'),
      renderRecordingControls({
        weaknessId: `companion:${active.id}`,
        taskId: 'review-micro-demo',
        attemptId: `companion:${active.id}:review-micro-demo:orig`,
        role: 'original',
        onSaved: row => {
          prog.recordingIds['review-micro-demo'] = [...new Set([...(prog.recordingIds['review-micro-demo'] || []), row.id])];
          markStudied();
        }
      }),
      renderRecordingControls({
        weaknessId: `companion:${active.id}`,
        taskId: 'review-micro-demo',
        attemptId: `companion:${active.id}:review-micro-demo:retry`,
        role: 'retry',
        onSaved: row => {
          prog.recordingIds['review-micro-demo'] = [...new Set([...(prog.recordingIds['review-micro-demo'] || []), row.id])];
          markStudied();
        }
      })
    );
    card.append(recWrap);
  }


  if (companionReviewTab === 'pron_rescue') {
    const allCards = listPronunciationRescueCards(data);
    const activeCards = allCards.filter(item => !isWordMuted(data.mutedWordsUntil, item.word));
    const cards = activeCards.length ? activeCards : allCards;
    const cur = cards[companionPronIdx % Math.max(1, cards.length)] || cards[0];
    card.append(
      el('div', 'REVIEW MODE 6 · PERSONAL FOSSILIZED PRONUNCIATION RESCUE', 'eyebrow'),
      h('h2', `🗣️ Pronunciation Fix Cards (${prog.pronRescueDoneIds.length}/${cards.length} clean)`),
      p("Targeted fossilized pronunciation fixes: check the rhyming anchor → hear word & 6–8 word micro-sentence → record A/B compare.", 'tiny subtle')
    );
    const pillRow = div('companion-block-nav pron-rescue-pills');
    cards.forEach((item, idx) => {
      const isDone = prog.pronRescueDoneIds.includes(item.id);
      const isCur = (companionPronIdx % cards.length) === idx;
      pillRow.append(btn(
        `${isDone ? '✓ ' : ''}${item.word}`,
        () => { companionPronIdx = idx; render(); },
        isCur ? 'btn primary small-btn' : (isDone ? 'btn secondary small-btn' : 'btn ghost small-btn')
      ));
    });
    card.append(pillRow);

    if (cur) {
      const isCurDone = prog.pronRescueDoneIds.includes(cur.id);
      const box = div('companion-flash-card pron-rescue-card');
      box.append(
        el('div', `Fix Card #${(companionPronIdx % cards.length) + 1} / ${cards.length}`, 'tiny subtle'),
        h('h3', `${cur.word}  ${cur.ipa}`),
        el('div', `🎯 Rhyming anchor: ${cur.rhymeAnchor}`, 'dictation-answer'),
        p(`🗣️ 6–8 word micro-sentence: ${cur.microSentence}`, 'lead')
      );
      box.append(lines(
        btn("🔊 Model Word", () => { speakCompanionAudio(cur.word, 0.92, ''); markStudied(); }, 'btn primary small-btn'),
        btn("🔊 Model Micro-Sentence", () => { speakCompanionAudio(cur.microSentence, 0.95, ''); markStudied(); }, 'btn secondary small-btn'),
        btn("🐢 Slow Micro-Sentence 0.8×", () => { speakCompanionAudio(cur.microSentence, 0.8, ''); markStudied(); }, 'btn ghost small-btn'),
        btn(isCurDone ? "✓ Marked Accurate" : "✓ Accurate Today (Next)", () => {
          if (!prog.pronRescueDoneIds.includes(cur.id)) prog.pronRescueDoneIds.push(cur.id);
          recordCompanionErrorPass(prog, cur.id, 2);
          companionPronIdx = (companionPronIdx + 1) % cards.length;
          markStudied();
          render();
        }, isCurDone ? 'btn secondary small-btn' : 'btn primary small-btn'),
        btn("✗ Still Slipped → Pool", () => {
          upsertCompanionErrorBank(prog, {
            id: cur.id,
            label: `${cur.word} ${cur.ipa}`,
            ipa: cur.rhymeAnchor,
            audioUrl: '',
            source: "Pronunciation Fix Card"
          });
          companionPronIdx = (companionPronIdx + 1) % cards.length;
          markStudied();
          render();
        }, 'btn ghost small-btn'),
        btn("⏸ Snooze 14d", () => {
          data.mutedWordsUntil = muteWordForDays(data.mutedWordsUntil, cur.word, 14);
          if (save()) { notify(`Snoozed "${cur.word}" for 14 days.`); render(); }
        }, 'btn ghost small-btn')
      ));
      card.append(box);
      const mutedList = listActiveMutedWords(data.mutedWordsUntil);
      if (mutedList.length) {
        const mRow = div('tiny subtle');
        mRow.style.marginTop = '8px';
        mRow.append(el('span', `⏸ ${mutedList.length} snoozed word(s):`));
        mutedList.forEach(m => {
          mRow.append(btn(`${m.word} (until ${m.until.slice(5)}) × Restore`, () => {
            data.mutedWordsUntil = unmuteWord(data.mutedWordsUntil, m.word);
            if (save()) { notify(`Restored "${m.word}".`); render(); }
          }, 'btn ghost small-btn'));
        });
        card.append(mRow);
      }

      const recTaskId = `pron-rescue-${cur.word}`;
      const recWrap = div('companion-record-wrap');
      recWrap.append(
        el('div', `🎙 Record & A/B Compare (say "${cur.word}" twice, then "${cur.microSentence}")`, 'eyebrow'),
        lines(
          btn("🔁 A/B Compare (Model → Me)", async () => {
            try {
              const rows = await listRecordings({ weaknessId: `companion:${active.id}`, taskId: recTaskId });
              const latest = rows.at(-1);
              if (!latest) {
                notify("Tap 'Start Recording' below to read the word + micro-sentence first, then A/B compare!");
                return;
              }
              notify("🎧 A/B Compare: Model micro-sentence → 0.45s pause → Your take…");
              await speakCompanionAudio(cur.microSentence, 0.95, '');
              await new Promise(r => setTimeout(r, 450));
              stopCompanionAudio();
              stopSpeech();
              await playLocalRecording(latest.id);
            } catch (err) {
              notify(`A/B compare unavailable: ${String(err?.message || err).slice(0, 40)}`);
            }
          }, 'btn secondary small-btn')
        ),
        renderRecordingControls({
          weaknessId: `companion:${active.id}`,
          taskId: recTaskId,
          attemptId: `companion:${active.id}:${recTaskId}:orig`,
          role: 'original',
          text: `${cur.word}. ${cur.microSentence}`,
          onSaved: row => {
            prog.recordingIds[recTaskId] = [...new Set([...(prog.recordingIds[recTaskId] || []), row.id])];
            markStudied();
          }
        })
      );
      card.append(recWrap);
    }
  }

  const foot = lines(
    btn("← Back to Companion Lab", () => { companionLabMode = 'study'; render(); }, 'btn secondary small-btn'),
    btn('📦 Export Companion ZIP (w/ Audio)', () => exportCompanionBattleReport(active, prog), 'btn primary small-btn')
  );
  foot.classList.add('companion-foot');
  card.append(foot);
  app.append(card);
}


function renderFlexibleSpotlightStage(){
  const j=data.dailyJourney;
  const mods=journeyFlexibleModules();
  app.append(renderJourneyFlowRibbon('flexible'));
  if(!mods.length){
    const empty=section('card yd-flex-spotlight');
    empty.append(el('div','FOCUS SPOTLIGHT','eyebrow'),h('h1',"No Flexible Spotlight in Today's Pack"),p('When you want to add Phonics, pronunciation, or a custom topic on demand, it will appear right here inside your single daily flow.','subtle'),btn('Continue Journey →',()=>{if(j&&!j.finishedAt&&journeyStage()==='flexible'){j.completed.push({stage:'flexible',status:'completed',count:0});j.index++;if(save())beginJourneyStage();}else setPage('home');},'btn primary'));
    app.append(empty);
    return;
  }
  const idx=Math.max(0,Math.min(mods.length-1,Number(j?.flexibleIndex||0)));
  const mod=mods[idx];
  const attempts=Array.isArray(j?.flexibleAttempts)?j.flexibleAttempts:[];
  const existing=attempts.find(a=>a&&a.moduleId===mod.id)||null;

  const card=section('card yd-flex-spotlight');
  const head=div('yd-flex-head');
  head.append(el('span',`⚡ FOCUS SPOTLIGHT · ${idx+1} / ${mods.length}`,'eyebrow'),el('span',mod.badgeLabel||'SPOTLIGHT','chip tiny yd-flex-badge'));
  if(mod.atomicCode)head.append(el('span',mod.atomicCode,'chip tiny'));
  const bktTag=deriveSkillTag(mod);
  const bktPill=formatBktPill(data.bktMastery?.[bktTag]||null);
  head.append(el('span',bktPill.text,`chip tiny yd-bkt-pill is-${bktPill.tone}`));
  card.append(head,h('h1',mod.title));
  if(mod.cueEn)card.append(p(mod.cueEn,'lead'));
  const articProf=resolveArticulatoryProfile(mod);
  if(articProf){
    const articDrawer=document.createElement('details');
    articDrawer.className='yd-artic-drawer';
    const articSum=document.createElement('summary');
    articSum.className='tiny yd-artic-summary';
    articSum.textContent=`👄 Articulatory Cue · ${articProf.title}`;
    const articBody=div('yd-artic-body');
    const svgWrap=div('yd-artic-svg-wrap');
    svgWrap.innerHTML=buildArticulatoryCueSvg(articProf);
    const cueGrid=div('yd-artic-cue-grid');
    cueGrid.append(el('div',`Target: ${articProf.targetCue}`,'tiny yd-artic-cue-box'),el('div',`Contrast: ${articProf.contrastCue}`,'tiny yd-artic-cue-box'));
    articBody.append(svgWrap,cueGrid);
    articDrawer.append(articSum,articBody);
    card.append(articDrawer);
  }

  if(mod.audioText){
    card.append(lines(btn('🔊 Listen Model Audio',()=>speakWithGeminiOrFallback(mod.audioText,{silentFallback:true}),'btn secondary small-btn')));
  }

  if(mod.examples?.length){
    const exBox=div('yd-flex-examples');
    mod.examples.forEach(ex=>{
      const row=div('yd-flex-example-row');
      const txtWrap=div('yd-flex-example-text');
      txtWrap.append(el('strong',ex.text));
      if(ex.note)txtWrap.append(el('span',ex.note,'tiny subtle'));
      row.append(txtWrap,btn('🔊',()=>speakWithGeminiOrFallback(ex.text,{silentFallback:true}),'btn ghost small-btn'));
      exBox.append(row);
    });
    card.append(exBox);
  }

  if(mod.sideBySideSurgery&&(mod.sideBySideSurgery.original||mod.sideBySideSurgery.upgraded)){
    const contrastCard=renderContrastSurgeryCard({
      original:mod.sideBySideSurgery.original,
      upgraded:mod.sideBySideSurgery.upgraded,
      fixCue:mod.sideBySideSurgery.fixCue,
      atomicCode:mod.atomicCode,
      stageLabel:'FOCUS SPOTLIGHT · STREAM A CONTRAST'
    });
    if(contrastCard)card.append(contrastCard);
  }

  if(mod.quickCheck){
    const qcBox=div('yd-flex-quickcheck');
    qcBox.append(el('div','QUICK CHECK','eyebrow'),p(mod.quickCheck.prompt,'subtle'));
    const optWrap=div('yd-flex-opts');
    mod.quickCheck.options.forEach(opt=>{
      const isChosen=existing&&existing.selectedAnswer===opt;
      const isRight=existing&&opt.toLowerCase()===mod.quickCheck.answer.toLowerCase();
      const cls='btn '+(existing?(isRight?'primary':(isChosen?'danger':'ghost')):'secondary')+' yd-flex-opt';
      const b=btn(opt,()=>{
        if(existing)return;
        const ok=opt.trim().toLowerCase()===mod.quickCheck.answer.trim().toLowerCase();
        const rec={moduleId:mod.id,title:mod.title,category:mod.category,atomicCode:mod.atomicCode||'',hasQuickCheck:true,quickCheckCorrect:ok,selectedAnswer:opt,expectedAnswer:mod.quickCheck.answer,fixCue:mod.quickCheck.fixCue||'',at:new Date().toISOString()};
        if(j){
          j.flexibleAttempts=[...(j.flexibleAttempts||[]).filter(a=>a.moduleId!==mod.id),rec];
          data.bktMastery=recordBktSpotlightOutcome(data.bktMastery||{},bktTag,ok,Date.now());
          if(!ok){
            enqueueStreamAItem(data,{atomicCode:mod.atomicCode||`FLEX-${idx+1}`,word:mod.title,original:opt,upgraded:mod.quickCheck.answer,fixCue:mod.quickCheck.fixCue||mod.cueEn,source:'flexible_spotlight'});
          }
          save();
        }
        render();
      },cls);
      optWrap.append(b);
    });
    qcBox.append(optWrap);
    if(existing){
      qcBox.append(p(existing.quickCheckCorrect?`✓ Clean hit! ${mod.quickCheck.fixCue||''}`:`✗ Target: ${mod.quickCheck.answer}${mod.quickCheck.fixCue?` — ${mod.quickCheck.fixCue}`:''}`,existing.quickCheckCorrect?'tiny':'tiny danger-text'));
      if(!existing.quickCheckCorrect){
        const missContrast=renderContrastSurgeryCard({
          original:existing.selectedAnswer,
          upgraded:mod.quickCheck.answer,
          fixCue:mod.quickCheck.fixCue||mod.cueEn,
          atomicCode:mod.atomicCode,
          stageLabel:'SPOTLIGHT MISS → STREAM A'
        });
        if(missContrast)qcBox.append(missContrast);
      }
    }
    card.append(qcBox);
  }

  if(mods.length>1){
    const dots=div('yd-flex-dots');
    mods.forEach((mItem,mIdx)=>{
      const done=attempts.some(a=>a&&a.moduleId===mItem.id);
      const dot=el('span','',`yd-flex-dot${mIdx===idx?' is-current':''}${done?' is-done':''}`);
      dot.setAttribute('aria-label',`Spotlight ${mIdx+1}${done?' completed':''}`);
      dots.append(dot);
    });
    card.append(dots);
  }
  const actions=div('yd-flex-actions');
  const isLast=idx>=mods.length-1;
  const canAdvance=!mod.quickCheck||Boolean(existing);
  if(idx>0){
    actions.append(btn('← Previous',()=>{
      if(j){j.flexibleIndex=idx-1;if(save())render();}
    },'btn ghost'));
  }
  const nextBtn=btn(isLast?'Finish Spotlight & Continue →':'Next Spotlight →',()=>{
    if(j){
      if(!existing){
        j.flexibleAttempts=[...(j.flexibleAttempts||[]).filter(a=>a.moduleId!==mod.id),{moduleId:mod.id,title:mod.title,category:mod.category,atomicCode:mod.atomicCode||'',hasQuickCheck:false,quickCheckCorrect:true,at:new Date().toISOString()}];
        data.bktMastery=recordBktSpotlightOutcome(data.bktMastery||{},bktTag,true,Date.now());
      }
      if(!isLast){
        j.flexibleIndex=idx+1;
        if(save())render();
        return;
      }
      if(!j.completed.some(c=>c.stage==='flexible'))j.completed.push({stage:'flexible',status:'completed',count:mods.length});
      if(journeyStage()==='flexible')j.index++;
      if(save())beginJourneyStage();
    }else{
      setPage('home');
    }
  },'btn primary');
  if(!canAdvance){
    nextBtn.disabled=true;
    card.append(p('Answer the Quick Check above to continue.','tiny subtle yd-flex-lock-hint'));
  }
  actions.append(nextBtn);
  if(mod.linkToCompanion){
    actions.append(btn('Open Full Companion Lab',()=>setPage('companion'),'btn ghost small-btn'));
  }
  card.append(actions);
  app.append(card);
}

function renderCompanionLab() {
  const st = ensureCompanionState();
  const modules = listCompanionModules(data);
  const active = resolveActiveCompanionModule(data);
  const prog = getCompanionProgress(active.id);
  const blocks = active.blocks || [];
  if (!companionActiveBlockId || !blocks.some(b => b.id === companionActiveBlockId)) {
    companionActiveBlockId = blocks[0]?.id || '';
  }

  const top = section('companion-hero');
  const headRow = div('journey-flow-top');
  headRow.append(
    el('span', active.badge || 'ADAPTIVE PAPER COMPANION', 'eyebrow'),
    btn('← Back Home', () => setPage('home'), 'btn ghost small-btn')
  );
  top.append(headRow, h('h1', active.title || "Adaptive Companion Lab"));
  if (active.paperRef) top.append(el('div', `📄 ${active.paperRef}`, 'companion-paper-ref'));
  if (active.subtitle) top.append(p(active.subtitle, 'tiny subtle'));
  try { const _cProg = createCompanionProgressBar(prog?.doneIds || [], blocks.length); if (_cProg) top.append(_cProg); } catch {}

  const switcher = div('companion-switcher');
  for (const mod of modules) {
    const b = btn(
      `${mod.id === active.id ? '● ' : ''}${mod.shortTitle || mod.title}`,
      () => {
        st.activeModuleId = mod.id;
        companionActiveBlockId = (mod.blocks || [])[0]?.id || '';
        save();
        render();
      },
      mod.id === active.id ? 'btn primary small-btn' : 'btn secondary small-btn'
    );
    switcher.append(b);
  }
  switcher.append(
    btn("⚡ 5-Min Commute Sprint", () => {
      const q = buildCommuteSprintQueue(data.items || []);
      if (!q.length) { notify("No cards available for a sprint right now—import a learning pack first."); return; }
      startSession('mixed', { scope: 'commute', queue: q, dueGoal: 5 });
    }, 'btn ghost small-btn'),
    btn("📦 Export Companion Report ZIP", () => exportCompanionBattleReport(active, prog), 'btn primary small-btn'),
    btn(companionImportOpen ? "Hide Import" : "📥 Import Companion Module JSON", () => {
      companionImportOpen = !companionImportOpen;
      render();
    }, 'btn ghost small-btn')
  );
  top.append(switcher);

  if (companionImportOpen) {
    const impBox = div('companion-import-box');
    impBox.append(p("Paste any companion module JSON (Phonics Day 02–10, VOA reading, grammar lab) to switch interactive tools automatically.", 'tiny subtle'));
    const ta = document.createElement('textarea');
    ta.className = 'companion-json-input';
    ta.rows = 5;
    ta.autocomplete = 'off';
    ta.setAttribute('autocorrect', 'off');
    ta.autocapitalize = 'none';
    ta.spellcheck = false;
    ta.placeholder = "{\"id\":\"phonics-day-02\",\"homeLabel\":\"📄 Lab · Phonics Day 2\",\"title\":\"Phonics Day 02\",\"blocks\":[...]}";
    const impActions = lines(
      btn("Load & Switch", () => {
        try {
          const parsed = JSON.parse(ta.value.trim());
          const norm = normalizeCompanionModule(parsed);
          if (!norm) { notify("JSON is missing a valid blocks array."); return; }
          st.customModules = [...st.customModules.filter(m => m.id !== norm.id), norm];
          st.activeModuleId = norm.id;
          companionActiveBlockId = norm.blocks[0]?.id || '';
          companionImportOpen = false;
          save();
          notify(`Switched companion module: ${norm.title}`);
          render();
        } catch (err) {
          notify(`JSON parse failed: ${err.message}`);
        }
      }, 'btn primary small-btn')
    );
    impBox.append(ta, impActions);
    top.append(impBox);
  }
  const openErrCount = collectCompanionErrorBank(prog).open.length;
  const modeSwitch = div('companion-mode-switch');
  modeSwitch.append(
    btn("📖 New Lesson Lab", () => { companionLabMode = 'study'; render(); }, companionLabMode === 'study' ? 'btn primary small-btn' : 'btn secondary small-btn'),
    btn(`🔁 All-In-One Review (6 Modes)${openErrCount ? ` · ${openErrCount} mistakes` : ''}`, () => { companionLabMode = 'review'; render(); }, (companionLabMode === 'review' && companionReviewTab !== 'pron_rescue') ? 'btn primary small-btn' : 'btn secondary small-btn'),
    btn(`🗣️ Pronunciation Fix Cards (${prog.pronRescueDoneIds.length}/${listPronunciationRescueCards(data).length})`, () => { companionLabMode = 'review'; companionReviewTab = 'pron_rescue'; render(); }, (companionLabMode === 'review' && companionReviewTab === 'pron_rescue') ? 'btn primary small-btn' : 'btn ghost small-btn')
  );
  top.append(modeSwitch);
  app.append(top);
  try { app.append(createPhonics7DaySyncCard({ onNotify: notify, onCopyFallback: showHandoffCopyFallback })); } catch {}

  const markStudiedTop = () => {
    prog.lastStudiedAt = new Date().toISOString();
    save();
  };
  if (companionLabMode === 'review') {
    renderCompanionReviewSuite(active, prog, markStudiedTop);
    return;
  }

  if (blocks.length > 1) {
    const navBar = div('companion-block-nav');
    blocks.forEach((blk, idx) => {
      const shortLbl = `${idx + 1}. ${blk.title.length > 14 ? blk.title.slice(0, 14) + '…' : blk.title}`;
      const pill = btn(
        shortLbl,
        () => {
          companionActiveBlockId = blk.id;
          render();
        },
        blk.id === companionActiveBlockId ? 'btn primary small-btn' : 'btn secondary small-btn'
      );
      navBar.append(pill);
    });
    app.append(navBar);
  }

  const activeBlock = blocks.find(b => b.id === companionActiveBlockId) || blocks[0];
  if (!activeBlock) {
    app.append(section('companion-card'));
    return;
  }

  const card = section('companion-card');
  if (activeBlock.sectionTag) card.append(el('div', activeBlock.sectionTag, 'eyebrow'));
  card.append(h('h2', activeBlock.title || "Companion Practice"));
  if (activeBlock.instruction) card.append(p(activeBlock.instruction, 'subtle'));

  const markStudied = () => {
    prog.lastStudiedAt = new Date().toISOString();
    save();
  };

  if (activeBlock.type === 'rule_focus') {
    if (activeBlock.rule) card.append(el('div', activeBlock.rule, 'companion-rule-callout'));
    if (Array.isArray(activeBlock.cautions) && activeBlock.cautions.length) {
      const ul = document.createElement('ul');
      ul.className = 'companion-list';
      for (const c of activeBlock.cautions) {
        const li = document.createElement('li');
        li.textContent = c;
        ul.append(li);
      }
      card.append(h('h3', 'Pronunciation Caution'), ul);
    }
    if (Array.isArray(activeBlock.contrastDemo) && activeBlock.contrastDemo.length) {
      card.append(h('h3', 'Minimal Pair Audio Contrast'));
      const row = div('companion-chip-grid');
      for (const item of activeBlock.contrastDemo) {
        const b = el('button', '', 'companion-sound-chip');
        b.type = 'button';
        b.append(el('strong', `🔊 ${item.label}`), el('span', item.note || '', 'tiny'));
        b.addEventListener('click', () => { speakCompanionAudio(item.speak || item.label, 0.92, item.audioUrl || ''); markStudied(); });
        row.append(b);
      }
      card.append(row);
    }
  } else if (activeBlock.type === 'sound_board') {
    const grid = div('phoneme-grid');
    for (const tile of (activeBlock.tiles || [])) {
      const isDone = prog.doneIds.includes(tile.id);
      const tEl = el('button', '', `phoneme-tile ${tile.kind === 'vowel' ? 'is-vowel' : 'is-consonant'}${isDone ? ' is-done' : ''}`);
      tEl.type = 'button';
      tEl.append(
        el('div', `${tile.grapheme}  ${tile.ipa || ''}`, 'phoneme-main'),
        el('div', `anchor: ${tile.anchor || ''}`, 'phoneme-anchor'),
        el('div', tile.tip || '', 'tiny')
      );
      tEl.addEventListener('click', () => {
        speakCompanionAudio(tile.speak || tile.anchor || tile.grapheme, 0.95, tile.audioUrl || '');
        if (!prog.doneIds.includes(tile.id)) prog.doneIds.push(tile.id);
        markStudied();
        tEl.classList.add('is-done');
      });
      grid.append(tEl);
    }
    card.append(grid);
  } else if (activeBlock.type === 'blend_stepper') {
    if (Array.isArray(activeBlock.guided) && activeBlock.guided.length) {
      card.append(h('h3', 'Guided Touch → Sound → Blend'));
      for (const g of activeBlock.guided) {
        const row = div('blend-row');
        const partsWrap = div('blend-parts');
        for (const pt of (g.parts || [])) {
          const pb = btn(pt, () => speakCompanionAudio(pt, 0.92, activeBlock.partAudioMap?.[String(pt).toLowerCase()] || ''), 'btn ghost small-btn blend-pill');
          partsWrap.append(pb);
        }
        partsWrap.append(el('span', `→ ${g.word}`, 'blend-target'), el('span', g.ipa || '', 'tiny'));
        const actWrap = lines(
          btn('🔊 Slow', () => { speakCompanionAudio(g.word, 0.75, g.audioUrl || ''); markStudied(); }, 'btn secondary small-btn'),
          btn('🔊 Normal', () => { speakCompanionAudio(g.word, 1.0, g.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
          btn(prog.doneIds.includes(g.id) ? "✓ Solid" : "Mark Solid", () => {
            if (prog.doneIds.includes(g.id)) prog.doneIds = prog.doneIds.filter(x => x !== g.id);
            else prog.doneIds.push(g.id);
            markStudied();
            render();
          }, prog.doneIds.includes(g.id) ? 'btn primary small-btn' : 'btn ghost small-btn')
        );
        row.append(partsWrap, actWrap);
        card.append(row);
      }
    }
    if (Array.isArray(activeBlock.wordList) && activeBlock.wordList.length) {
      card.append(h('h3', '12 Syllabus Example Words (Tap to Listen)'));
      const wl = div('companion-chip-grid');
      for (const w of activeBlock.wordList) {
        const b = btn(`🔊 ${w}`, () => { speakCompanionAudio(w, 0.95, activeBlock.wordAudioMap?.[String(w).toLowerCase()] || ''); markStudied(); }, 'btn secondary small-btn');
        wl.append(b);
      }
      card.append(wl);
    }
  } else if (activeBlock.type === 'unseen_decoder') {
    const cleanCount = Object.values(prog.unseenMarks).filter(v => v === 'clean').length;
    const revCount = Object.values(prog.unseenMarks).filter(v => v === 'review').length;
    card.append(el('div', `Progress: ✓ Clean ${cleanCount} · ? Retry ${revCount} / ${(activeBlock.items || []).length}`, 'tiny subtle'));
    const list = div('unseen-grid');
    for (const item of (activeBlock.items || [])) {
      const mark = prog.unseenMarks[item.id] || '';
      const box = div(`unseen-item${mark === 'clean' ? ' is-clean' : mark === 'review' ? ' is-review' : ''}`);
      box.append(
        el('div', item.text, 'unseen-word'),
        el('div', `${item.pattern || ''} · ${item.ipa || ''}`, 'tiny subtle')
      );
      const acts = lines(
        btn("🔊 Reference", () => { speakCompanionAudio(item.speak || item.text.replace(/\*/g, ''), 0.9, item.audioUrl || ''); markStudied(); }, 'btn secondary small-btn'),
        btn("✓ Accurate", () => { prog.unseenMarks[item.id] = 'clean'; markStudied(); render(); }, mark === 'clean' ? 'btn primary small-btn' : 'btn ghost small-btn'),
        btn("? Shaky", () => { prog.unseenMarks[item.id] = 'review'; upsertCompanionErrorBank(prog, { id: item.id, label: item.text, ipa: item.ipa, audioUrl: item.audioUrl || '', source: "Non-Word Decoding" }); markStudied(); render(); }, mark === 'review' ? 'btn secondary small-btn' : 'btn ghost small-btn')
      );
      box.append(acts);
      list.append(box);
    }
    card.append(list);
  } else if (activeBlock.type === 'blind_dictation') {
    const words = activeBlock.words || [];
    const correctN = words.filter(w => prog.dictationResults[w.id]?.correct === true).length;
    const revealedN = words.filter(w => { const r = prog.dictationResults[w.id]; return Boolean(r?.revealed || r?.checked || (r?.correct !== null && r?.correct !== undefined)); }).length;
    card.append(el('div', `Blind dictation: ${revealedN}/${words.length} checked · ${correctN}/${words.length} spelled right`, 'tiny subtle'));
    words.forEach((w, idx) => {
      const res = prog.dictationResults[w.id] || { revealed: false, typed: '', correct: null };
      const row = div('dictation-row');
      const topLine = div('dictation-top');
      topLine.append(
        el('strong', `Word #${idx + 1}`),
        el('span', res.revealed ? `Answer: ${w.word} (${w.hint || ''})` : "Spelling hidden · Listen first, then write on paper", res.revealed ? 'dictation-answer' : 'tiny subtle')
      );
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'dictation-input';
      inp.placeholder = "Optional: type here or write on paper Section F";
      inp.autocomplete = 'off';
      inp.setAttribute('autocorrect', 'off');
      inp.autocapitalize = 'none';
      inp.spellcheck = false;
      inp.value = companionDictationDrafts[w.id] ?? res.typed ?? '';
      inp.addEventListener('input', () => { companionDictationDrafts[w.id] = inp.value; });

      const actLine = lines(
        btn(`🔊 Play Word #${idx + 1}`, () => { speakCompanionAudio(w.word, 0.95, w.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
        btn('🔊 Slow', () => { speakCompanionAudio(w.word, 0.74, w.audioUrl || ''); markStudied(); }, 'btn secondary small-btn'),
        btn(res.revealed ? "Hide Answer" : "👁 Reveal & Check", () => {
          const typed = String(companionDictationDrafts[w.id] ?? res.typed ?? '').trim().toLowerCase();
          const autoCorrect = typed ? typed === String(w.word).trim().toLowerCase() : res.correct;
          const wasChecked = Boolean(res.checked || res.revealed || (res.correct !== null && res.correct !== undefined));
          prog.dictationResults[w.id] = { ...res, revealed: !res.revealed, checked: Boolean(wasChecked || !res.revealed), typed, correct: autoCorrect };
          markStudied();
          render();
        }, 'btn ghost small-btn')
      );
      row.append(topLine, inp, actLine);
      if (res.revealed) {
        const scoreLine = lines(
          btn("✓ Spelled right on paper", () => {
            prog.dictationResults[w.id] = { ...res, revealed: true, correct: true };
            markStudied();
            render();
          }, res.correct === true ? 'btn primary small-btn' : 'btn ghost small-btn'),
          btn("✗ Missed (needs review)", () => {
            prog.dictationResults[w.id] = { ...res, revealed: true, correct: false };
            upsertCompanionErrorBank(prog, { id: w.id, label: w.word, ipa: w.hint || '', audioUrl: w.audioUrl || '', source: "Blind Dictation" });
            markStudied();
            render();
          }, res.correct === false ? 'btn secondary small-btn' : 'btn ghost small-btn')
        );
        row.append(scoreLine);
      }
      card.append(row);
    });
  } else if (activeBlock.type === 'reading_companion') {
    const sents = activeBlock.sentences || [];
    card.append(lines(
      btn("🔊 Full Passage (Normal)", () => { speakCompanionAudio(sents.join(' '), 0.98, activeBlock.fullAudioUrl || ''); markStudied(); }, 'btn primary small-btn'),
      btn("🔊 Full Passage (0.78× Slow)", () => { speakCompanionAudio(sents.join(' '), 0.78, activeBlock.fullAudioUrl || ''); markStudied(); }, 'btn secondary small-btn')
    ));
    const passage = div('companion-reading-box');
    sents.forEach((s, sIdx) => {
      const sb = el('button', s, 'companion-sent-btn');
      sb.type = 'button';
      sb.addEventListener('click', () => { speakCompanionAudio(s, 0.95, activeBlock.sentenceAudioUrls?.[sIdx] || ''); markStudied(); });
      passage.append(sb);
    });
    card.append(passage);
    if (Array.isArray(activeBlock.tasks) && activeBlock.tasks.length) {
      card.append(h('h3', 'Paper Section E Tasks'));
      const ul = document.createElement('ul');
      ul.className = 'companion-list';
      for (const t of activeBlock.tasks) {
        const li = document.createElement('li');
        li.textContent = t;
        ul.append(li);
      }
      card.append(ul);
    }
  } else if (activeBlock.type === 'tpr_timer') {
    if (activeBlock.teacherVoice) {
      const tv = div('companion-rule-callout');
      tv.append(el('div', 'Teacher Voice Model', 'eyebrow'), p(activeBlock.teacherVoice, ''), btn("🔊 Model Classroom Script", () => speakCompanionAudio(activeBlock.teacherVoice, 0.95, activeBlock.teacherVoiceAudioUrl || ''), 'btn secondary small-btn'));
      card.append(tv);
    }
    const timerBox = div('tpr-timer-box');
    const display = el('div', formatCompanionTimer(companionTimerLeft), 'tpr-timer-display');
    const presetRow = div('companion-switcher');
    for (const pr of (activeBlock.presets || [{ id: 'p60', label: '60s', seconds: 60 }])) {
      presetRow.append(btn(pr.label, () => {
        if (companionTimerId) { clearInterval(companionTimerId); companionTimerId = null; }
        companionTimerRunning = false;
        companionTimerTotal = pr.seconds;
        companionTimerLeft = pr.seconds;
        render();
      }, companionTimerTotal === pr.seconds ? 'btn primary small-btn' : 'btn secondary small-btn'));
    }
    const ctrlRow = lines(
      btn(companionTimerRunning ? "⏸ Pause Timer" : "▶ Start Timer", () => {
        if (companionTimerRunning) {
          clearInterval(companionTimerId);
          companionTimerId = null;
          companionTimerRunning = false;
          render();
        } else {
          if (companionTimerId) { clearInterval(companionTimerId); companionTimerId = null; }
          if (companionTimerLeft <= 0) companionTimerLeft = companionTimerTotal || 60;
          companionTimerRunning = true;
          companionTimerId = setInterval(() => {
            if (!companionTimerRunning) { clearInterval(companionTimerId); companionTimerId = null; return; }
            companionTimerLeft = Math.max(0, companionTimerLeft - 1);
            const elDisp = document.querySelector('.tpr-timer-display');
            if (elDisp) elDisp.textContent = formatCompanionTimer(companionTimerLeft);
            if (companionTimerLeft <= 0) {
              clearInterval(companionTimerId);
              companionTimerId = null;
              companionTimerRunning = false;
              markStudied();
              notify("⏱️ Demo timer finished! Self-check against the list below.");
              render();
            }
          }, 1000);
          render();
        }
      }, 'btn primary small-btn'),
      btn('↺ Reset', () => {
        if (companionTimerId) { clearInterval(companionTimerId); companionTimerId = null; }
        companionTimerRunning = false;
        companionTimerLeft = companionTimerTotal || 60;
        render();
      }, 'btn ghost small-btn')
    );
    timerBox.append(presetRow, display, ctrlRow);
    card.append(timerBox);

    if (Array.isArray(activeBlock.phases) && activeBlock.phases.length) {
      card.append(h('h3', 'Practicum P01 Timeline'));
      const ul = document.createElement('ul');
      ul.className = 'companion-list';
      for (const ph of activeBlock.phases) {
        const li = document.createElement('li');
        li.textContent = ph;
        ul.append(li);
      }
      card.append(ul);
    }
    if (Array.isArray(activeBlock.checklist) && activeBlock.checklist.length) {
      card.append(h('h3', 'Self-Check Before Closing'));
      activeBlock.checklist.forEach((chk, i) => {
        const cid = `${activeBlock.id}:chk:${i}`;
        const checked = prog.checklistIds.includes(cid);
        const cb = btn(`${checked ? '☑ ' : '☐ '}${chk}`, () => {
          if (checked) prog.checklistIds = prog.checklistIds.filter(x => x !== cid);
          else prog.checklistIds.push(cid);
          markStudied();
          render();
        }, checked ? 'btn primary small-btn companion-check-btn' : 'btn ghost small-btn companion-check-btn');
        card.append(cb);
      });
    }
  } else if (activeBlock.type === 'qa_checklist') {
    for (const q of (activeBlock.items || [])) {
      const box = div('dictation-row');
      box.append(el('strong', q.prompt || ''), (q.speak || q.audioUrl) ? btn('🔊 Play', () => speakCompanionAudio(q.speak || '', 0.95, q.audioUrl || ''), 'btn secondary small-btn') : el('span', ''));
      if (q.answer) {
        const det = el('details', '');
        det.append(el('summary', "Show Reference Points"), p(q.answer, 'tiny'));
        box.append(det);
      }
      card.append(box);
    }
  }

  const recordableTypes = ['sound_board', 'blend_stepper', 'unseen_decoder', 'reading_companion', 'tpr_timer', 'qa_checklist'];
  if (recordableTypes.includes(activeBlock.type)) {
    const recWrap = div('companion-record-wrap');
    recWrap.append(
      el('div', "🎙 Stage Audio · Export ZIP when done for feedback", 'eyebrow'),
      p(activeBlock.recordPrompt || "Record your reading or demo below, then tap 'Export Companion Report ZIP' for pronunciation feedback.", 'tiny subtle'),
      renderRecordingControls({
        weaknessId: `companion:${active.id}`,
        taskId: activeBlock.id,
        attemptId: `companion:${active.id}:${activeBlock.id}`,
        role: 'original',
        onSaved: row => {
          if (!prog.recordingIds || typeof prog.recordingIds !== 'object') prog.recordingIds = {};
          prog.recordingIds[activeBlock.id] = [...new Set([...(prog.recordingIds[activeBlock.id] || []), row.id])];
          markStudied();
        }
      })
    );
    card.append(recWrap);
  }

  const curIdx = blocks.findIndex(b => b.id === activeBlock.id);
  const foot = lines(
    curIdx > 0 ? btn("← Previous", () => { companionActiveBlockId = blocks[curIdx - 1].id; render(); }, 'btn secondary small-btn') : el('span', ''),
    btn('📦 Export Companion ZIP (w/ Audio)', () => exportCompanionBattleReport(active, prog), 'btn secondary small-btn'),
    curIdx < blocks.length - 1 ? btn("Next →", () => { companionActiveBlockId = blocks[curIdx + 1].id; render(); }, 'btn primary small-btn') : btn("✓ Finish & Return Home", () => { markStudied(); setPage('home'); }, 'btn primary small-btn')
  );
  foot.classList.add('companion-foot');
  card.append(foot);
  app.append(card);
}


function getTransferThreeAnchorCue(task){try{return typeof buildThreeAnchorSpeakingCue==='function'?buildThreeAnchorSpeakingCue(task||{}):null;}catch{return null;}}
function saveDeferredSpeakingSelfCheck(taskId,check){const res=recordDeferredSpeakingCheck(data,taskId,check);save();return res;}
function getRadioTrackRetrievalPauseMs(track){return typeof computeRetrievalPauseMs==='function'?computeRetrievalPauseMs(track):3000;}
function formatTransferStarterFrame(task){
  const sf=String(task?.starter_frame||task?.starterFrame||'').trim();
  return sf;
}
function getHvptRotationNotice(sessionCount,recentAccuracies=[]){
  const sc=Number(sessionCount)||0;
  const recent=(Array.isArray(recentAccuracies)?recentAccuracies:[]).slice(-2);
  const twoHigh=recent.length>=2&&recent.every(a=>Number(a)>=0.95);
  if(twoHigh||sc>=7){
    return "🎯 Phoneme pair peaked (7 rounds or 2 consecutive ≥95%)—ready to switch to the next contrast pair.";
  }
  return '';
}

function enhanceP0Batch1Overlays(){try{syncScreenWakeLock({page,radioOpen,recordingActive:Boolean(recordingController)});applyFontScale(data?.settings?.fontScale||'normal');if(page==='complexLab'){const ta=document.querySelector('#app textarea');if(ta)mountComplexSkeletonHelper(ta);}}catch{}
  try{
    if(page==='vocabulary'||page==='practice'){
      const errBlock=app.querySelector('.vocab-feedback-card.is-wrong,.feedback-wrong,.vocab-feedback-wrong,.answer-wrong');
      if(errBlock&&!errBlock.querySelector('.yd-triplet-card')){
        let curTask=null;
        if(page==='vocabulary'){
          const vTasks=journeyVocabularyTasks();
          curTask=vTasks[data.dailyJourney?.vocabularyIndex]||null;
        }else if(data.activeSession){
          const qEntry=data.activeSession.queue?.[data.activeSession.index];
          curTask=typeof qEntry==='string'?(data.items||[]).find(x=>x.id===qEntry):qEntry;
        }
        const tri=findConfusableTriplet(curTask?.target||curTask?.answer||'',curTask);
        if(tri){const card=createTripletComparisonCard(tri);if(card)errBlock.append(card);}
      }
    }
    if(page==='reading'||page==='complexLab'){
      app.querySelectorAll('textarea').forEach(ta=>{
        if(ta.dataset.ydGrammarBound)return;
        ta.dataset.ydGrammarBound='1';
        if(ta.parentElement)attachLiveGrammarScanner(ta,ta.parentElement);
      });
    }
  }catch{}
}


// === v22.1.0 Comic Theater Storytelling Stage ===
let comicTheaterSession = null;
let comicTheaterPlanTimer = null;
let comicTheaterImageUrlCache = {};
function revokeComicTheaterImageUrls() { for (const k of Object.keys(comicTheaterImageUrlCache)) { try { URL.revokeObjectURL(comicTheaterImageUrlCache[k]); } catch {} delete comicTheaterImageUrlCache[k]; } }

function clearComicPlanTimer() {
  if (comicTheaterPlanTimer) {
    clearInterval(comicTheaterPlanTimer);
    comicTheaterPlanTimer = null;
  }
}

function renderComicTheaterStage() {
  clearComicPlanTimer();
  const prompts = journeyComicTheaters();
  const j = data.dailyJourney;
  if (!prompts.length) {
    app.append(
      el('div', "COMIC THEATER · STORYTELLING", 'eyebrow'),
      h('h1', "No Comic Theater in This Pack"),
      p("Starting from the next learning pack, a 4-panel wordless mystery comic and required word capsules will load here automatically.", 'subtle'),
      lines(btn("Continue to Output", () => setPage('transfer'), 'btn primary'), btn("Back to Home", () => setPage('home'), 'btn ghost'))
    );
    return;
  }
  const idx = Math.max(0, Math.min(Number(j?.comicTheaterIndex || 0), prompts.length - 1));
  const prompt = prompts[idx];
  if (!comicTheaterSession || comicTheaterSession.promptId !== prompt.id) {
    comicTheaterSession = createComicTheaterSessionState(prompt);
  }
  const existingAttempt = (j?.comicTheaterAttempts || []).find((a) => a.promptId === prompt.id);
  const isSaved = Boolean(existingAttempt);
  if (isSaved) comicTheaterSession.modelUnlocked = true;

  const packId = data.dailyPack?.packId || j?.packId || '';
  const cacheKey = `${packId}:${prompt.imageFile || ''}`;
  const imageUrl = comicTheaterImageUrlCache[cacheKey] || '';

  const recHost = div('comic-theater-rec-host');
  const recMeta = {
    weaknessId: `comic:${prompt.id}`,
    taskId: prompt.id,
    attemptId: `comic:${j?.id || 'solo'}:${prompt.id}`,
    role: 'original',
    onSaved: (saved) => {
      const recId = typeof saved === 'string' ? saved : saved?.id;
      if (j && recId) {
        j.comicTheaterRecordingIds = j.comicTheaterRecordingIds || {};
        const arr = Array.isArray(j.comicTheaterRecordingIds[prompt.id]) ? j.comicTheaterRecordingIds[prompt.id] : [];
        if (!arr.includes(recId)) arr.push(recId);
        j.comicTheaterRecordingIds[prompt.id] = arr;
        save();
      }
      if (comicTheaterSession) comicTheaterSession.modelUnlocked = true;
      render();
    },
  };
  if (typeof renderRecordingControls === 'function') {
    const recEl = renderRecordingControls(recMeta);
    if (recEl) recHost.append(recEl);
  }

  const wrap = div('comic-theater-wrap');
  try {
    const ribbon = typeof renderJourneyFlowRibbon === 'function' ? renderJourneyFlowRibbon('comicTheater') : null;
    if (ribbon) wrap.append(ribbon);
  } catch {}

  const holder = div();
  holder.innerHTML = renderComicTheaterMarkup({
    prompt,
    index: idx,
    total: prompts.length,
    imageUrl,
    session: comicTheaterSession,
    recordingHtml: '<div data-comic-rec-mount></div>',
    isSaved,
  });
  const mount = holder.querySelector('[data-comic-rec-mount]');
  if (mount) mount.replaceWith(recHost);
  wrap.append(holder);
  app.append(wrap);

  // Revoke stale ObjectURLs from previous packs to avoid memory leaks
  Object.keys(comicTheaterImageUrlCache).forEach((k) => {
    if (packId && !k.startsWith(`${packId}:`)) {
      try { URL.revokeObjectURL(comicTheaterImageUrlCache[k]); } catch {}
      delete comicTheaterImageUrlCache[k];
    }
  });
  // Lazy-load image blob from IndexedDB if not cached yet
  if (!imageUrl && prompt.imageFile && typeof getPackImageBlob === 'function') {
    getPackImageBlob(packId, prompt.imageFile).then((blob) => {
      if (!blob) {
        const frameEl = holder.querySelector('.comic-theater-frame');
        if (frameEl && !frameEl.querySelector('.comic-missing-fallback')) {
          frameEl.append(p('Comic artwork is unavailable offline — you can still practice retelling with the word capsules below.', 'tiny subtle comic-missing-fallback'));
        }
        return;
      }
      if (comicTheaterImageUrlCache[cacheKey]) { try { URL.revokeObjectURL(comicTheaterImageUrlCache[cacheKey]); } catch {} }
      comicTheaterImageUrlCache[cacheKey] = URL.createObjectURL(blob);
      if (page === 'comicTheater') render();
    }).catch(() => {});
  }

  // Event bindings
  holder.querySelector('[data-comic-plan-toggle]')?.addEventListener('click', () => {
    if (!comicTheaterSession) return;
    if (comicTheaterSession.planningRunning) {
      comicTheaterSession.planningRunning = false;
      clearComicPlanTimer();
      render();
    } else {
      comicTheaterSession.planningRunning = true;
      if (comicTheaterSession.planningLeftSec <= 0) comicTheaterSession.planningLeftSec = prompt.planningSeconds || 60;
      render();
      clearComicPlanTimer();
      comicTheaterPlanTimer = setInterval(() => {
        if (!comicTheaterSession || !comicTheaterSession.planningRunning || page !== 'comicTheater') {
          clearComicPlanTimer();
          return;
        }
        comicTheaterSession.planningLeftSec = Math.max(0, comicTheaterSession.planningLeftSec - 1);
        const elTimer = document.querySelector('[data-comic-plan-toggle]');
        if (elTimer) elTimer.textContent = comicTheaterSession.planningLeftSec > 0 ? `⏱ Planning ${comicTheaterSession.planningLeftSec}s` : "✅ Ready—Start Recording";
        if (comicTheaterSession.planningLeftSec === 0) {
          comicTheaterSession.planningRunning = false;
          clearComicPlanTimer();
        }
      }, 1000);
    }
  });

  const _zoomFrame = holder.querySelector('.comic-theater-frame');
  if (_zoomFrame && comicTheaterSession?.imageZoomed) _zoomFrame.classList.add('is-zoomed');
  holder.querySelector('[data-comic-zoom]')?.addEventListener('click', () => {
    if (comicTheaterSession) stepComicQuadrantZoom(comicTheaterSession);
    render();
  });
  holder.querySelectorAll('[data-comic-panel-pill]').forEach((b) => {
    b.addEventListener('click', () => {
      const n = Number(b.getAttribute('data-comic-panel-pill') || 0);
      if (comicTheaterSession && n) {
        toggleComicPanelPill(comicTheaterSession, n);
        setComicQuadrantZoom(comicTheaterSession, comicTheaterSession.zoomStep === n ? 0 : n);
      }
      render();
    });
  });
  holder.querySelector('[data-comic-hint-ladder]')?.addEventListener('click', () => {
    if (comicTheaterSession) advanceComicHintLevel(comicTheaterSession);
    render();
  });
  holder.querySelector('[data-comic-reecho-toggle]')?.addEventListener('click', () => {
    if (comicTheaterSession) toggleComicReEcho(comicTheaterSession);
    render();
  });

  holder.querySelectorAll('[data-comic-word-tap]').forEach((b) => {
    b.addEventListener('click', () => {
      toggleComicWordTapped(comicTheaterSession, b.getAttribute('data-comic-word-tap') || '');
      render();
    });
  });

  holder.querySelectorAll('[data-comic-word-hint]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      markComicWordHintPeeked(comicTheaterSession, b.getAttribute('data-comic-word-hint') || '');
      render();
    });
  });

  holder.querySelectorAll('[data-comic-word-tts]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const w = b.getAttribute('data-comic-word-tts') || '';
      markComicWordTtsPlayed(comicTheaterSession, w);
      if (typeof speakWithGeminiOrFallback === 'function') speakWithGeminiOrFallback(w);
    });
  });

  const _connectorEl = holder.querySelector('[data-comic-connector-toggle]');
  const _connectorDetails = _connectorEl?.tagName === 'DETAILS' ? _connectorEl : _connectorEl?.closest('details');
  _connectorDetails?.addEventListener('toggle', (e) => {
    if (e.currentTarget.open && comicTheaterSession) comicTheaterSession.connectorSparkOpened = true;
  });

  holder.querySelector('[data-comic-play-model]')?.addEventListener('click', () => {
    const modelAudioUrl = safeAudioUrl(prompt.modelAudioUrl || prompt.model_audio_url || '');
    const modelText = String(prompt.modelNarrationEn || prompt.model_narration_en || '').trim();
    if (modelAudioUrl) {
      stopSpeech();
      stopActiveAudio();
      const modelAudio = new Audio(modelAudioUrl);
      activeAudio = modelAudio;
      const fallbackToTts = () => {
        if (activeAudio === modelAudio) stopActiveAudio();
        if (modelText && typeof speakWithGeminiOrFallback === 'function') speakWithGeminiOrFallback(modelText);
      };
      modelAudio.onended = () => { if (activeAudio === modelAudio) stopActiveAudio(); };
      modelAudio.onerror = fallbackToTts;
      const p = modelAudio.play();
      if (p && typeof p.catch === 'function') p.catch(fallbackToTts);
    } else if (modelText && typeof speakWithGeminiOrFallback === 'function') {
      speakWithGeminiOrFallback(modelText);
    }
  });

  holder.querySelector('[data-comic-submit]')?.addEventListener('click', () => {
    clearComicPlanTimer();
    const elapsedMs = Math.min(600000, Math.max(1000, Date.now() - (comicTheaterSession?.startedAt || Date.now())));
    const recIds = (j?.comicTheaterRecordingIds?.[prompt.id]) || [];
    if (!isSaved) {
      const payload = buildComicAttemptPayload({
        prompt,
        session: comicTheaterSession,
        packId,
        journeyId: j?.id || '',
        recordingIds: recIds,
        elapsedSeconds: Math.round(elapsedMs / 1000),
        durationMs: elapsedMs,
      });
      if (j) {
        j.comicTheaterAttempts = [...(j.comicTheaterAttempts || []).filter((a) => a.promptId !== prompt.id), payload];
        j.comicTheaterMs = Number(j.comicTheaterMs || 0) + elapsedMs;
        const _ctNow = Date.now(); for (let _ct = _ctNow - elapsedMs; _ct < _ctNow; _ct += 5000) { const _ctEnd = _ct + 5000 < _ctNow ? _ct + 5000 : _ctNow; j.comicTheaterActiveByDay = addActiveInterval(j.comicTheaterActiveByDay, _ct, _ctEnd, 5000); }
      }
      if (comicTheaterSession) comicTheaterSession.modelUnlocked = true;
      if (save()) {
        notify("Saved! C1 model narration unlocked below — listen and compare, then tap Continue.");
        render();
      }
      return;
    }
    if (j) {
      if (idx + 1 < prompts.length) {
        j.comicTheaterIndex = idx + 1;
        comicTheaterSession = null;
        if (save()) render();
      } else {
        if (!(j.completed || []).some((c) => c.stage === 'comicTheater')) {
          j.completed = [...(j.completed || []), { stage: 'comicTheater', status: 'completed', count: (j.comicTheaterAttempts || []).length }];
        }
        if (journeyStage() === 'comicTheater') j.index++;
        comicTheaterSession = null;
        if (save()) {
          notify("Comic Theater complete! Your recording and target words have been saved to the Battle Report.");
          beginJourneyStage();
        }
      }
    } else {
      notify("Comic Theater session saved.");
      setPage('home');
    }
  });
}
