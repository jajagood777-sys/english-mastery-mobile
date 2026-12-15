// v21.7.2 P0 Contract Passthrough + iOS MediaSession Seek/Sync + One-Hand x3 Shadowing Capsule // prev v21.3.3 Flagship Open-Source + Apple HIG + SLA Overhaul (Liquid Glass Nav, Swipe Bottom Sheets, Activity Rings, Split Heatmap + FSRS Curve, Datamuse/Tatoeba E-E Dict, Syllable Letter Slots + Tactile Synth, Reading Status HUD, Echo-Shadowing, Output Richness & Upgrade Diff) // prev v20.8.57: Reading Night Full-Surface Theme + Obvious Font Size Steps + Full-Width AI Sentence Breakdown Picker + Compact Retelling Reference Scroll + Speech Chamber Declutter + Slim Inline Longman/Cambridge Popover Links + Instant English-English Reading Dictionary + Local Cache + Combined Longman & Cambridge Direct Links + COBUILD/Longman AI Lexicon Context + Reading Popover Double-Tap & Navigation Guard + Reading Scroll Progress Backup Persistence + Reading Studio 2.0 (Editorial Paper Themes, Instant Offline Word Popover, Inline Saved-Word Gloss, Live Progress & Resume, Focus Auto-Advance) + Global Minimalist Practice UI & Zero-Instruction Declutter (All 6 Practice Screens + Vocab/Spelling/Listening/Reading/Transfer/Recorder) + Vocab Word-Type Pill Badge + Maximal Clean Redesign of Complex Imitation Lab + Fix Word->Meaning Delayed Retry Blank-Word Bug (Preserve Target Word & Header + Self-Heal Queued Retries) + Show Checkmark for Finished Stages with Skipped Tasks + Ribbon Multi-Stage Report Drawer & iOS Double-Tap Unmark Fix + Per-Stage Checkpoint Battle Report + 7-Day Phonics NotebookLM Sync Card in Companion Lab + Instant PWA Update + Sequential Wakeup Dialogue Audio
import {shanghaiDateStamp,validRecordingBlob,isCurrentAiLookup,runtimeEntryMode} from './release-safety.mjs';
import {READING_THEMES,READING_FONT_FAMILIES,READING_FONT_SIZES,normalizeReadingPrefs,computeReadingProgressStats,recordReadingScrollProgress,getResumeReadingPrompt,buildEditorialByline,compactInlineGloss,resolveInlineWordGloss,buildLearnerDictionaryLinks,readCachedEnglishDictionary,fetchEnglishDictionaryEntry} from './reading-studio.mjs';
let readingPopoverState=null;let readingPopoverLookupSeq=0;
let readingTapLookupTimer=null;
function clearReadingPopoverGuard(){if(readingTapLookupTimer){clearTimeout(readingTapLookupTimer);readingTapLookupTimer=null;}readingPopoverState=null;}
import {findConfusableTriplet,createTripletComparisonCard,createSpellingDiffPanel,attachLiveGrammarScanner,createThreeAnchorCueCard,createDeferredSelfCheckBar} from './p0-learning-enhancers.mjs';
import {syncDailyPackDualChannelBridge,summarizeDualChannelTracks,findPaperExposureForItem,createPaperExposureBadge,toggleStreamAQueueItem,getStreamAQueue,clearStreamAQueue,resetStreamAQueueForNewPack,formatStreamAQueueMarkdown,appendStreamAToBattleReport,createStreamAQueueButton,createCarryoverBanner,createDualChannelBridgePanel} from './p0-dual-channel-bridge.mjs';
import {PRON_RESCUE_CHANNEL,resolveRetrievalPauseMs,startRetrievalPauseCountdown,clearRetrievalPauseCountdown,createHandoverChecklistPanel,createStorageQuotaPanel,formatBytesCompact} from './p0-radio-storage-handover.mjs';
import {syncScreenWakeLock,playFeedbackTone,applyFontScale,createErgonomicsSettingsPanel,createContrastFlashcardWidget} from './p1-mobile-ergonomics.mjs';
import {createSpellingHintLadderBar,createWordFamilyCard,createFluency432Widget,createAntiSycophancyCard} from './p1-spelling-fluency.mjs';
import {createReadingTargetPillStrip,createRadioSleepAndYouglishBar,mountComplexSkeletonHelper} from './p1-reading-radio-complex.mjs';
import {createQuietConsolidationBanner,createStreamAQueueDrawerCard,createWeeklyHealthKpiCard,pickBusyDayMvdQueue} from './p1-listening-progress-ergo.mjs';
import {attachWritingGoalAndRegisterBar,createVocabStreakPill,createDualChannelReadinessCard} from './p1-writing-reading-polish.mjs';
import {createReadingEstimateBadge,createSpellingMissesPill,createHandoverContentsPreview} from './p1-reading-transfer-ux.mjs';
import {createVocabEtaPill,createSpeechPaceBadge,createSessionHighlightStrip} from './p1-vocab-speech-finish.mjs';
import {createRadioSlowDrillToggle,createCompanionProgressBar,createLibraryPackStatusCard} from './p1-immersion-companion-polish.mjs';
import {isWordMuted,muteWordForDays,unmuteWord,listActiveMutedWords,createReviewScheduleStrip} from './p1-review-schedule-mute.mjs';
import {shouldWatchdogYieldToActivePlayback,computeSafeWatchdogMs,syncNativeLoopAndAudioSession,createMp3UploadBanner,createCleanMoreDrawer} from './p1-radio-lockscreen-cleanui.mjs';
import {createSilentHoldController,syncMusicAppMediaSession,createMusicAppNowPlayingHero,createMusicAppTransportBar} from './p1-music-player-engine.mjs';
import {computeAtomicNextDueBjt,createAtomicCodeBadge,nextSleepPresetValue,formatSleepPresetLabel} from './p1-atomic-kvn-and-sleeptimer.mjs';
const radioSilentHold = createSilentHoldController({ hardPauseTimeoutMs: 300000 });
let radioMusicViewMode = 'cover';
import {buildAllStoriesPlaylist,createAllStoriesPlayButton} from './p1-all-stories-player.mjs';
import {enhanceButtonA11y,wrapAsyncClickGuard} from './p1-button-design-system.mjs';
import {isDormantWakeupTask,isDialogueDiscoveryTask,createWakeupDialogueDiscoveryCard, buildAntiSpoilerMeaningQuizTask, buildAntiSpoilerDelayedRetestTask} from './p1-wakeup-dialogue-stage.mjs';
import {isStudyActivePage,computeSafeTickDeltaMs,addBjtDailyStudyMs,summarizeWeeklyStudyTime,createWeeklyStudyLeaderboardCard} from './p1-study-timer-engine.mjs';
let dialogueSeqToken=0;
let generalStudyLastTick=0;
import {shouldAutoPauseAtSegmentEnd,appendStatusAnnotatedSubtitle,computeSpellingCharDiff} from './p1-oss-immersion-upgrades.mjs';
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
  markStopHereCheckpoint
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
import {VERSION,APP_VERSION,revealedReadingRecall,composeReadingRetellingSubmission,recordsFromCSV,sentencesFromText,recordsFromLearningPack,mergeItems,wordPrompt,sentenceCloze,sentenceClozeParts,autoSentenceClozeParts,buildSentenceChunks,dateKeyInTimeZone,addActiveInterval,summarizeSessionTime,readingQuestionProgress,transferTaskProgressState,compareAnswer,compareWordAnswer,scheduleReview,nextDue,isDue,buildQueue,migrateBackupPayload,buildBattleReport,battleReportMarkdown,makeCSV,normalized,homeSummary,persistState,mergeBackupState,readingSelectionContext,readingCardId,readingMarkId,mergeReadingMarks,collectSavedReadingWords,readingVocabularyHandoff,centralLearningHandoff,buildCentralLearningFeedback,mergeDailyPackItems,isFullBackup,safeSourceUrl,safeAudioUrl,isValidAudioLoop,clampSpeechSeek,normalizeSourceMeta,makeWeakness,mergeWeaknesses,mergeTransferAttempts,normalizeTransferAttempt,buildTransferAnalytics,transferEvidenceStatus,buildMasteryAnalytics,resolveTaskInputMode,compareReadingChoice,compareSpellingAnswer,buildSpellingSummary,findExistingSpellingAttempt,createSpellingFirstAttempt,spellingPassed,slimPackHistoryEntry,compactStateForStorage, recordDeferredSpeakingCheck, importDualChannelBridgePayload } from './core.mjs';
import {recordingCapability,recordingMetadata,putRecording,listRecordings,getRecording,deleteRecording} from './recordings.mjs';
import {mirrorStateToIdb,readStateMirrorFromIdb,pickNewerStateSnapshot} from './state-mirror.mjs';
import {englishDefinitionFor,englishSpellingCue,maskSpellingTarget,englishWordHint} from './english-first.mjs';
import {VISUAL_ASSETS,VISUAL_ASSET_NOTICE,visualAsset} from './visuals.mjs';
import {unpackSpeechZip,importSpeechClips,importPackImages,getPackImageBlob,createClipPlayer,splitSpeechSegments,getSpeechClip,getSpeechClipRecord,hasLocalSpeechClip,deleteSpeechClip,putRawAudioBlob,getRawAudioBlob,getRawAudioRecord,updateRawAudioSegments,deleteRawAudioBlob,hasRawAudioBlob,speechTextHash,pruneOldPackSpeechClips} from './speech-clips.mjs';
import {createComicTheaterSessionState,toggleComicWordTapped,markComicWordHintPeeked,markComicWordTtsPlayed,buildComicAttemptPayload,renderComicTheaterMarkup} from './p2-comic-theater.mjs';
import {insertDictationAtCursor,buildWordDiffHighlight,buildHomeResumeBanner,buildEndOfDayContinuationCue,buildWeeklyThreePairHighlights,shouldHideVocabTargetHeader} from './ux-100.mjs';
import {collectCrossModuleLexicon,matchCrossModuleWordsInText} from './cross-link.mjs';
import { createPhonics7DaySyncCard } from './p1-phonics-7day-sync.mjs';
import { listCompanionModules, resolveActiveCompanionModule, normalizeCompanionModule, summarizeCompanionEvidence, buildCompanionBattleReport, companionBattleReportMarkdown, companionRecordingExt, upsertCompanionErrorBank, recordCompanionErrorPass, collectCompanionErrorBank, PERSONAL_PRONUNCIATION_RESCUE_CARDS, listPronunciationRescueCards } from './adaptive-companion.mjs';
import {RADIO_SOURCE_LABELS,resolveRadioSourceLabel,episodeBookmarkKey,resolveVersionedBookmark,findSentenceStartForTime,searchEpisodeSegments,createRadioMoment,mergeRadioQueue,createEpisodeCoverageTracker,shouldTriggerCloudPreload,planRawAudioImport,reorderMyAudioTrack,renameMyAudioTrack,formatDurationZh,formatBytesHuman,formatRadioImportSummary,parseSubtitleText,findActiveSegmentIndex,shouldAutoPauseAfterQuestion,pairAudioAndSubtitleFiles,evaluateRadioPlaybackPolicy,resolveEpisodeByIdentity,naturalSortTracks,createUnclearMark,buildUnclearReplayQueue,computeScrubberUndoTarget,computeInterruptionResumeAction,computeCommuteReadiness} from './radio-offline.mjs';
import {splitStudioSegments,isExtendedListening} from './studio.mjs';
import {zipStore,handoverEntries,readZipStore,sha256Hex,describeHandoverRecordings,isSupportedSourcePackSchema} from './handover.mjs';
import {evaluateVocabularyChoice,summarizeVocabularyPractice,buildIntraSessionRehearsalQueue,VOCAB_TYPE_LABELS,scheduleInSessionDelayedRetry,parseVocabPromptParts,resolveOptionMicroGloss,findLookAlikeWords,highlightLookAlikeDiff, hydrateDailyPackVocab} from './vocab.mjs';
import {FSRS_DEFAULTS,clampDesiredRetention,scheduleFsrsReview,mapBehaviorToFsrsRating,isLeechCard,evaluateThreeDayCriterion,selectDifficultyTierByStability,computeStabilityDistribution} from './fsrs-engine.mjs';
import {isHypercorrectionError,computeLexicalCoverage,annotateConnectedSpeechAndWeakForms,MINI_432_SECONDS,STEADY_REFINE_SECONDS,DISCOVERY_DIAGNOSIS_TAGS,FOCUSED_SELF_CHECK_DIMENSIONS,CIRCUMLOCUTION_CUES,buildThreeAnchorSpeakingCue} from './sla-enhancers.mjs';
import {buildCdtlCard,buildInterferenceRadar} from './cdtl.mjs';
import {analyzeDiscourseAndChunks,analyzeReadingPassageMetrics,buildWeakFormPrepositionCloze} from './discourse.mjs';
import {registerMediaSession,createAbLoopState,setAbLoopPoint,shouldLoopBack,dictationCapability,createDictationController} from './immersion.mjs';
import {buildCultivationHeatmap,buildFsrsForecast,lookupOfflineLexicon,buildCommuteSprintQueue,evaluateBackupFreshness} from './mastery-os.mjs';
import {RADIO_CHANNELS,RADIO_SPEED_PRESETS,RADIO_PLAYBACK_MODES,normalizeRadioPlaybackMode,nextRadioPlaybackMode,pickNextRadioIndex,computeShadowPauseMs,computeSegmentWatchdogMs,buildRadioPlaylist,buildRadioPodcastEpisodes,summarizeRadioExposure,buildPackSpeakingQaEpisodes,buildAutoSyncedSegments,rescaleSyncedSegments, computeRetrievalPauseMs } from './radio.mjs';
import {CULTIVATION_REALMS,computeCultivationRealm,getAdversityQuote,computeGritBadges} from './motivation.mjs';
import {AI_PROVIDERS,GEMINI_TTS_VOICES,GEMINI_TTS_DEFAULT_MODEL,GEMINI_TTS_FALLBACK_MODEL,SILICONFLOW_TTS_VOICES,SILICONFLOW_TTS_DEFAULT_VOICE,loadAiConfig,saveAiConfig,clearAiConfig,isAiTutorReady,isGeminiTtsReady,isSiliconFlowTtsReady,isCloudTtsReady,synthesizeGeminiSpeech,synthesizeCloudSpeech,makeTtsCacheKey,readPersistentTtsAudio,writePersistentTtsAudio,deletePersistentTtsAudio,hasPersistentTtsAudio,countPersistentTtsAudio,clearPersistentTtsAudio,saveAudioBookmark,loadAudioBookmark,clearAudioBookmark,recordTtsApiCall,getDailyTtsUsage,askAiCritiqueOutput,askAiExplainSentence,askAiContrastWords,askAiDictionary,askAiFreeTutor,askAiCheckGrammar,askAiSpeakingDemoCoach,testAiTutorConnection} from './ai-tutor.mjs';
import {replayFsrsShadowHistory} from './core.mjs';
import {COMPLEX_FRAME_TYPES,COMPLEX_STAGE_META,COMPLEX_IMITATION_TOPICS,extractLearnedVocabPool,buildLinkedComplexDrill,buildComplexStage3Starter,buildAiComplexSentencePrompt,parseAiComplexSentenceResponse,listDrillsByFrame,buildComplexSwapCritiquePrompt,evaluateComplexSwapOffline,extractSpeechComplexDrills} from './complex-imitation.mjs';
import {HARVEST_TRIAGE_TIERS,buildHarvestCard,summarizeHarvestProgress,filterMarksForTomorrowPack,splitSentenceWithHighlight,buildHarvestQuizOptions,buildHarvestUsageQuiz,buildHarvestAiGlossPrompt,parseHarvestAiGlossResponse} from './reading-harvest.mjs';
import {extractWordAtOffset,findReadingMarkMatch,createDoubleTapWordDetector,resolveWordFromPointInParagraph,notifyReadingScrolled} from './p1-reading-doubletap-mark.mjs';
if(typeof window!=='undefined'){window.addEventListener('scroll',()=>notifyReadingScrolled(Date.now()),{passive:true});}
import { STAGE_CHECKPOINT_LABELS, collectExportableStages, buildStageCheckpointReport, recordStageCheckpointExport, appendCheckpointHeaderToMarkdown, createStageCheckpointStrip } from './p1-stage-checkpoint-report.mjs';
import {SESSION_PACING_MODES,LISTENING_DECODE_STEPS,selectTodayMissionWords,detectActivatedMissionWords,buildOpeningWarmupQueue,buildClosingExitTicket,clampShadowRepCount} from './pipeline-mastery.mjs';

const STORE='central-english-mastery.v2';
const LEGACY_STORE='english-mastery-v1';
const DEMO=[
{id:'w:demo-address',kind:'word',target:'address',example:'We need to address the underlying problem.',cue:'处理（问题）',group:'Words in context',source:'Demo'},
{id:'w:demo-account',kind:'word',target:'account for',example:'Several factors account for the difference.',cue:'解释原因',group:'Phrasal verbs',source:'Demo'},
{id:'w:demo-evidence',kind:'word',target:'evidence',example:'The evidence does not support that conclusion.',cue:'证据',group:'Academic English',source:'Demo'},
{id:'s:demo-practice',kind:'sentence',text:'Consistent practice matters more than occasional bursts of motivation.',group:'Everyday English',source:'Demo'},
{id:'s:demo-reading',kind:'sentence',text:'A good reader questions the evidence before accepting a claim.',group:'Academic English',source:'Demo'}
].map(x=>({...x,status:'UNTESTED',learningStage:'new',attempts:0,lastAt:null,dueAt:null,createdAt:new Date().toISOString()}));
const el=(tag,text='',cls='')=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==null)node.textContent=text;return node;};
const app=document.getElementById('app');let page='home';let draft=null;let filter='all';let searchTerm='';let showHint=false;let lastSessionSummary=null;let toastTimer;let lastPersistedRaw=null;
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
    el("div", "问道破境 · CULTIVATION REALM", "eyebrow"),
    h("h2", `第 ${realm.realmIndex} 境 · ${realm.realmName}`),
    p(`已掌握 ${realm.kCount} 项 · 累计 ${realm.totalMinutes} 分钟 · 已点亮 ${unlockedCount}/${badges.length} 枚徽章`, "tiny")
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
      el("div", "🤖 随身 AI 导师辅导 · BYOK COACHING", "eyebrow"),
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
          p("尚未配置随身 AI 导师 API Key。请前往「我的 → 随身 AI 导师」粘贴你的 Key（仅保存在本机）。", "tiny"),
          btn("Close ✕", closeOut, "btn ghost small-btn")
        ),
        btn("Configure Key in Settings →", () => setPage("settings"), "btn secondary small-btn")
      );
      return;
    }
    trigger.disabled = true;
    const orig = trigger.textContent;
    trigger.textContent = "🤖 AI 导师思考中……";
    out.hidden = false;
    out.replaceChildren(
      lines(
        p("正在连线你的随身 AI 导师，请稍候 2–5 秒……", "tiny"),
        btn("Cancel ✕", closeOut, "btn ghost small-btn")
      )
    );
    try {
      const reply = await runner();
      if (typeof onReply === 'function') { try { onReply(reply); } catch {} }
      showReply(reply);
    } catch (err) {
      out.replaceChildren(
        p(`AI 导师暂时无法响应：${String(err?.message || err)}`, "error tiny"),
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
    el("div", "随身 AI 导师 · BYOK FREE API (15.0)", "eyebrow"),
    h("h2", "配置你自己的免费 AI 导师 Key"),
    p("Key 仅存本机浏览器，不上传，不填也可离线学习。", "subtle")
  );
  const provSel = el("select", "", "select");
  Object.values(AI_PROVIDERS).forEach(pr => {
    const opt = el("option", pr.label);
    opt.value = pr.id;
    provSel.append(opt);
  });
  provSel.value = cfg.provider;
  const keyInput = textInput(cfg.apiKey, AI_PROVIDERS[cfg.provider]?.keyHint || "粘贴 API Key");
  keyInput.type = "password";
  keyInput.autocomplete = "off";
  const modelInput = textInput(cfg.model, "模型名称，如 openrouter/free");
  const endpointInput = textInput(cfg.customEndpoint, "仅自定义接口需要填写完整 /v1/chat/completions 地址");
  const endpointWrap = field("自定义接口地址（仅自定义兼容模式需填写）", endpointInput);
  endpointWrap.hidden = cfg.provider !== "openai_compatible";

  provSel.addEventListener("change", () => {
    const nextProv = AI_PROVIDERS[provSel.value];
    if (nextProv) {
      modelInput.value = nextProv.defaultModel;
      keyInput.placeholder = nextProv.keyHint;
    }
    endpointWrap.hidden = provSel.value !== "openai_compatible";
  });

  const statusLine = p(isAiTutorReady(cfg) ? "状态：✓ 已在本机配置 API Key，可在做题/阅读/写作中随时呼出 AI 导师。" : "状态：未配置（当前为纯离线模式）。", "tiny");
  const saveBtn = btn("Save Settings Locally", () => {
    const next = { provider: provSel.value, apiKey: keyInput.value.trim(), model: modelInput.value.trim(), customEndpoint: endpointInput.value.trim() };
    if (saveAiConfig(next)) {
      statusLine.textContent = isAiTutorReady(next) ? "状态：✓ 已保存至本机安全存储！" : "状态：API Key 过短或为空，当前仍为纯离线模式。";
      notify("随身 AI 导师配置已保存至本机。");
    }
  }, "btn primary");
  const testBtn = btn("Test Connection", async () => {
    const next = { provider: provSel.value, apiKey: keyInput.value.trim(), model: modelInput.value.trim(), customEndpoint: endpointInput.value.trim() };
    saveAiConfig(next);
    statusLine.textContent = "正在测试 AI 导师连通性……";
    try {
      const reply = await testAiTutorConnection(next);
      statusLine.textContent = `✓ 连通成功！AI 回复：${reply.slice(0, 100)}`;
      notify("随身 AI 导师连通成功！");
    } catch (err) {
      statusLine.textContent = `✗ 连通失败：${String(err?.message || err)}`;
    }
  }, "btn secondary");
  const clearBtn = btn("Clear Local Key", () => {
    clearAiConfig();
    keyInput.value = "";
    statusLine.textContent = "状态：已清除本机 Key，恢复纯离线模式。";
    notify("已清除本机 AI Key。");
  }, "btn ghost");

  box.append(
    field("AI 服务商（推荐 OpenRouter 免费路由，免绑卡）", provSel),
    field("你的 API Key（仅存本机）", keyInput),
    field("模型 ID", modelInput),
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
let complexTodaySpeechMode = false;
let complexSwapFeedback = '';
let complexSwapBusy = false;
let readingHarvestActiveMarkId = null;
let readingHarvestRevealed = false;
let readingHarvestForceShow = false;
let readingHarvestStep = 'encode';
let readingHarvestChoicePicked = null;
let readingHarvestAiBusyId = null;
let warmupIdx = 0;
let warmupRevealed = false;
let warmupDoneIds = new Set();
let exitTicketIdx = 0;
let exitTicketRevealed = false;
let exitTicketDoneIds = new Set();
let missionManualChecked = {};
let listeningDecodeStepMap = {};
let listeningShadowRepsMap = {};
function isSilentCommuteOn(){return Boolean(data?.settings?.silentCommuteMode);}
function toggleSilentCommute(){data.settings=data.settings||{};data.settings.silentCommuteMode=!data.settings.silentCommuteMode;if(data.settings.silentCommuteMode){stopSpeech();stopActiveAudio();stopLocalAudio();}save();notify(data.settings.silentCommuteMode?'🚇 已开启通勤静音模式（停止自动外放，保留音标锚点）':'🔊 已关闭通勤静音模式');render();}
function showFloatingUndoPill(label,onUndo){if(vocabUndoTimer){clearTimeout(vocabUndoTimer);vocabUndoTimer=null;}document.getElementById('yd-floating-undo')?.remove();const bar=div('floating-undo-pill');bar.id='yd-floating-undo';bar.append(el('span',label,'tiny'),btn('Undo',()=>{if(vocabUndoTimer){clearTimeout(vocabUndoTimer);vocabUndoTimer=null;}bar.remove();onUndo();},'btn primary small-btn'));document.body.append(bar);vocabUndoTimer=setTimeout(()=>{vocabUndoTimer=null;bar.remove();},3500);}
try{if(typeof navigator!=='undefined'&&navigator.storage&&typeof navigator.storage.persist==='function'){void navigator.storage.persist().catch(()=>{});}}catch{}

function cleanRadioEpisodeLabel(title, fallbackIdx = 0) {
  const cleaned = String(title || `第 ${fallbackIdx + 1} 集`)
    .replace(/^\d+[_\-\s]*/, "")
    .replace(/^IELTS[_\s]+Band\d+[_\s]*/i, "")
    .replace(/_/g, " ")
    .trim();
  return cleaned || String(title || `第 ${fallbackIdx + 1} 集`);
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
  }
  return radioAudioEl;
}

function unlockRadioAudio() {
  try {
    if (typeof navigator !== "undefined" && navigator.audioSession) {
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
      radioSessionLog.activeMs += Math.max(0, Date.now() - radioPlayStartAt);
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
      radioAudioStatus = "🔒 锁屏防断连已恢复 · 正在播放";
      render();
      return;
    }
  }
  if (radioPlayMode === "podcast" && radioPaused && radioAudioEl && radioAudioEl.src && !radioAudioEl.ended) {
    radioPaused = false;
    radioAudioUnlocked = true;
    radioAudioEl.play().then(() => {
      if (!radioPlayStartAt && !radioAudioEl.paused) radioPlayStartAt = Date.now();
      radioAudioStatus = "💾 本地永久缓存 · 正在播放";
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
    notify("请先点击开始播放音频，再使用 5 秒快进/后退。");
    return;
  }
  seekAudioElement(radioAudioEl, deltaSeconds);
  if (radioPlayMode === "podcast") {
    const ep = radioEpisodes[radioEpisodeIndex];
    if (ep) saveAudioBookmark(ep.id, radioAudioEl.currentTime, radioAudioEl.duration);
  }
  notify(deltaSeconds < 0 ? `⏪ 已后退 ${Math.abs(deltaSeconds)} 秒` : `⏩ 已前进 ${deltaSeconds} 秒`);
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
  const statusSpan = el('span', statusText || (dur ? '🎧 长音频就绪' : '⏳ 音频加载中'), 'tts-status-pill');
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
  range.setAttribute('aria-label', '音频播放进度');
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
  backBtn.setAttribute("aria-label", kind === "radio" ? "后退 5 秒" : "后退 15 秒");
  fwdBtn.setAttribute("aria-label", kind === "radio" ? "前进 5 秒" : "前进 15 秒");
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
    radioSessionLog.activeMs += Math.max(0, Date.now() - radioPlayStartAt);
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
      subtext: ep.source || "本机已存故事"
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
      title: t.title || t.filename || (radioChannel === "speaking_qa" ? `口语问答 ${i + 1}` : `我的音频 ${i + 1}`),
      badge: radioChannel === "speaking_qa"
        ? `🎤 口语问答 · 同步字幕${t.segmentCount ? ` (${t.segmentCount}句)` : ""}`
        : `🎵 我的音频 · 节目原声${t.hasSubtitles ? " · 含字幕" : ""}`,
      text: "",
      isOriginalAudio: true,
      hasSubtitles: Boolean(t.hasSubtitles || Number(t.segmentCount) > 0),
      hasQaRoles: Boolean(t.hasQaRoles),
      segmentCount: Number(t.segmentCount) || 0,
      estimatedMinutes: Math.max(1, Math.round((Number(t.durationSec) || 60) / 60)),
      durationSec: Number(t.durationSec) || 0,
      bytes: Number(t.bytes) || 0,
      trackCount: Math.max(1, Number(t.segmentCount) || 1),
      tracksIncluded: [{ title: t.title || t.filename, text: t.hasSubtitles ? `已配同步字幕（${t.segmentCount || 0} 句 · 节目原声）` : "原始音频文件（无文字稿，仅存本机）", subtext: formatBytesHuman(t.bytes || 0) }]
    }));
    if (radioChannel === "speaking_qa") {
      const allPackTransferTasks = [
        ...(Array.isArray(data.dailyPack?.transferTasks) ? data.dailyPack.transferTasks : []),
        ...(Array.isArray(data.dailyPack?.transfer_tasks) ? data.dailyPack.transfer_tasks : []),
        ...(Array.isArray(data.packHistory) ? data.packHistory.flatMap(p => [...(p?.transferTasks || []), ...(p?.transfer_tasks || [])]) : [])
      ];
      const packSpeakingEps = buildPackSpeakingQaEpisodes(
        allPackTransferTasks,
        { packTitle: data.dailyPack?.title || "学习包题库" }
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
      subtext: ep.fromLearningPack ? "学习包口语题 · 语音朗读" : "节目原声 · 仅存本机",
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
        title: ep.title || `${pack.title || "离线电台"} · 第 ${i + 1} 集`,
        badge: ep.badge || `📦 ${pack.title || "自定义离线包"}`,
        text: String(ep.text || "").trim(),
        estimatedMinutes: Math.max(1, Math.round(Number(ep.estimatedMinutes) || (String(ep.text || "").split(/\s+/).filter(Boolean).length / 135))),
        trackCount: Number(ep.trackCount) || 1,
        tracksIncluded: Array.isArray(ep.tracksIncluded) && ep.tracksIncluded.length
          ? ep.tracksIncluded
          : [{ title: ep.title || `第 ${i + 1} 集`, text: String(ep.text || "").trim(), subtext: pack.title || "" }]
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
      notify(`字幕文件未解析出有效时间轴：${subtitleFile.name}`);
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
    notify(`✓ 已为「${track.title}」配好同步字幕（${segs.length} 句），已加入「🎤 口语问答·同步字幕」。`);
    render();
    return true;
  } catch (err) {
    notify(`字幕读取失败：${err?.message || err}`);
    return false;
  }
}

function triggerSubtitlePickerForTrack(track) {
  const input = el("input", "");
  input.type = "file";
  input.accept = ".srt,.vtt,text/vtt,application/x-subrip,text/plain";
  input.addEventListener("change", async () => {
    const f = input.files?.[0];
    if (f) await attachSubtitleToTrack(track, f);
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
      notify("已选字幕文件，请同时选中对应的 MP3 音频，或在「📦 已下载」点「📝 配字幕」。");
    }
    return;
  }
  let importedCount = 0, skippedCount = 0, subtitledCount = 0, totalDurationSec = 0, totalBytes = 0;
  data.myAudioTracks = Array.isArray(data.myAudioTracks) ? data.myAudioTracks : [];
  for (const { audioFile: file, subtitleFile } of pairs) {
    if (file.size > 50 * 1024 * 1024) {
      notify(`文件过大（超过 50 MB）已跳过：${file.name}`);
      continue;
    }
    try {
      const buf = await file.arrayBuffer();
      if (buf.byteLength < 64) {
        notify(`音频文件为空或损坏，已跳过：${file.name}`);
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
      notify(`导入失败（${file.name}）：${err?.message || err}`);
    }
  }
  if (importedCount > 0 || subtitledCount > 0) {
    radioChannel = subtitledCount > 0 ? "speaking_qa" : "my_audio";
    radioPlayMode = "podcast";
    save();
    refreshRadioTracks();
    radioEpisodeIndex = Math.max(0, radioEpisodes.length - Math.max(1, importedCount));
  }
  const summary = formatRadioImportSummary({ importedCount, skippedCount, totalDurationSec, totalBytes, unit: "首" });
  const subNote = subtitledCount > 0 ? `（含 ${subtitledCount} 首同步滚动字幕，已放入「🎤 口语问答·同步字幕」）` : "";
  notify(`${summary}${subNote}。已保存在本机，建议保留「文件」里的原文件以便恢复。`);
  render();
}

async function importOfflineRadioZipFile(file) {
  if (!file) return;
  if (file.size > 100 * 1024 * 1024) {
    notify("离线音频包过大，请控制在 100 MB 以内。");
    return;
  }
  try {
    notify("⏳ 正在预检并导入离线电台音频包 ZIP…");
    const files = await unpackSpeechZip(file);
    const manifestFile = files.find(item => item.name === "speech-manifest.json" || item.name === "manifest.json");
    if (!manifestFile) {
      const zipMedia = files.filter(item => /\.(mp3|m4a|aac|wav|srt|vtt)$/i.test(item.name || ""));
      if (zipMedia.some(item => /\.(mp3|m4a|aac|wav)$/i.test(item.name || ""))) {
        await importRawAudioFiles(zipMedia);
        return;
      }
      throw Error("ZIP 中缺少 speech-manifest.json 或可导入的 MP3+SRT/VTT 音频文件。");
    }
    const audioSummary = await importSpeechClips(files);
    const radioPackFile = files.find(item => item.name === "radio-pack.json");
    let customPackTitle = "";
    if (radioPackFile) {
      const parsedPack = JSON.parse(await radioPackFile.text());
      if (parsedPack && Array.isArray(parsedPack.episodes) && parsedPack.episodes.length) {
        const packId = String(parsedPack.id || parsedPack.pack_id || `custom:${Date.now()}`).trim();
        customPackTitle = String(parsedPack.title || "自定义离线电台").trim();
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
      unit: "集"
    });
    const destLabel = customPackTitle ? `「📦 ${customPackTitle}」` : "「📓 Notebook 口语与对话」（离线配音已就绪，非「我的音频」）";
    notify(`${human} · 已切换到${destLabel}。`);
    render();
  } catch (err) {
    notify(`离线音频包导入失败（原有音频未受影响）：${err?.message || err}`);
  }
}

function triggerOfflineRadioZipPicker() {
  const input = el("input", "");
  input.type = "file";
  input.multiple = true;
  input.accept = ".zip,.mp3,.m4a,.aac,.wav,.srt,.vtt,audio/*,application/zip,text/vtt,application/x-subrip";
  input.addEventListener("change", async () => {
    const picked = Array.from(input.files || []);
    if (!picked.length) return;
    const zips = picked.filter(f => /\.zip$/i.test(f.name || ""));
    const mediaAndSubs = picked.filter(f => /\.(mp3|m4a|aac|wav|srt|vtt)$/i.test(f.name || ""));
    for (const z of zips) await importOfflineRadioZipFile(z);
    if (mediaAndSubs.length) await importRawAudioFiles(mediaAndSubs);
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
        if (!userRecentlyScrolled && typeof activeEl.scrollIntoView === "function") {
          try { activeEl.scrollIntoView({ block: "center", behavior: "smooth" }); } catch {}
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
    notify("请先开始播放音频，再使用回退功能。");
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
    notify(`↺ 回到本句开头（${fmtAudioClock(res.targetSec)}）`);
  } else {
    notify(`↺ 已后退 5 秒（${fmtAudioClock(res.targetSec)}）`);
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
      title: curEpMeta?.title || "言道随身听",
      artist: `言道随身听 · ${radioActiveSourceLabel || "离线原声"}`,
      album: data.dailyPack?.title || "言道随身听",
      duration: Number(radioAudioEl.duration) || 0,
      position: Number(radioAudioEl.currentTime) || 0,
      playbackRate: Number(radioAudioEl.playbackRate) || radioRate || 1,
      isPlaying: playingNow
    });
  } catch {}
}

function toggleRadioRepeat3() {
  if (radioRepeat3Remaining > 0) {
    clearRadioRepeat3();
    radioSentenceLoopIdx = -1;
    notify("已关闭 ×3 跟读复读。");
    render();
    return;
  }
  if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration) || radioAudioEl.duration <= 0) {
    notify("请先开始播放音频，再开启 ×3 跟读复读。");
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
  notify("🔁 已开启单手 ×3 跟读复读（每遍后留白 1.5 秒跟读）");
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
  const targetExpr = String(moment.sentenceText || moment.title || "口语原声句").trim();
  const weakness = makeWeakness({
    id: wId,
    sourceType: "radio_moment",
    sourceId: moment.episodeId || moment.id,
    sourceName: moment.title || "随身电台收藏",
    targetExpression: targetExpr,
    skillType: "Speaking & Transfer",
    evidenceType: "radio_moment",
    retrievalStatus: "UNTESTED",
    taskType: "speaking",
    contexts: [{
      id: `${wId}:ctx1`,
      prompt: moment.sentenceText
        ? `先遮住原句回忆刚听到的英文表达，再换一个你自己的生活/工作场景造句：原句位置 ${fmtAudioClock(moment.timeSec || 0)}`
        : `用自己的英文复述「${moment.title}」在 ${fmtAudioClock(moment.timeSec || 0)} 附近听到的核心表达，并造一个新句。`,
      referenceAnswer: moment.sentenceText || "（原 MP3 无字幕，请对照原音频时间点核对）",
      hints: ["先尝试不看原句说一遍，再对照原句检查搭配和连接词。"],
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
    notify("⚠️ 该集内容已更新，原书签可能不再对应同一段话，请从列表重新定位。");
    render();
    return false;
  }
  if (res.status === "not_found" || res.index < 0) {
    notify("⚠️ 未在当前频道找到原音频（可能已被移除或未导入），已拦截错播。");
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
    notify(`⭐ 已收藏原声瞬间（${fmtAudioClock(curSec)}，下次将从 ${fmtAudioClock(moment.resumeAtSec)} 续听上下文）`);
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
  notify("已撤销刚才的「没听清」标记。");
  render();
}

function startUnclearReplay({ episodeOnly = false } = {}) {
  const ep = radioEpisodes[radioEpisodeIndex];
  const queue = buildUnclearReplayQueue(data.radioUnclearMarks || [], {
    episodeId: episodeOnly && ep ? ep.id : null,
    dateKey: episodeOnly ? null : getShanghaiTodayKey()
  });
  if (!queue.length) {
    notify("当前没有待重听的「没听清」片段。");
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
    notify("✓ 刚才标记的没听清片段已全部连听完毕。");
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
      ? "「口语问答·同步字幕」还是空的，请点「➕ 导入音频」选中问答 ZIP 或 MP3 + SRT 字幕。"
      : radioChannel === "my_audio"
        ? "「我的音频」还是空的，请点「➕ 导入音频」直接选 iPhone 文件里的 MP3。"
        : "当前频道暂无可播放条目，请切换到「YouTube 励志演讲」或「Notebook 口语与对话」。");
    stopPocketRadio(true);
    return;
  }
  if (radioStopAfterRound && epIdx >= radioEpisodes.length) {
    notify("✓ 本轮整集播客已全部播完并自动停播。");
    stopPocketRadio(true);
    return;
  }
  if (radioSleepDeadline && Date.now() >= radioSleepDeadline) {
    notify("🌙 睡眠定时时间已到，随身电台已自动停止播放。");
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
    radioSessionLog.activeMs += Math.max(0, Date.now() - radioPlayStartAt);
    radioPlayStartAt = 0;
  }

  const cfg = loadAiConfig();
  if (episode.isStoryEpisode && Array.isArray(episode.segments) && episode.segments.length) {
    const segs = episode.segments;
    radioAudioStatus = `📚 故事连播 (${radioEpisodeIndex + 1}/${radioEpisodes.length}) · 共 ${segs.length} 段`;
    radioActiveSourceLabel = "本机离线故事女声";
    radioActiveSegments = [];
    registerMediaSession({
      title: episode.title,
      artist: `言道故事连播 · 第 ${radioEpisodeIndex + 1}/${radioEpisodes.length} 篇`,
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
        notify("🌙 睡眠定时时间已到，已自动停止故事连播。");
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
      radioAudioStatus = `📚 ${episode.title} · 第 ${si + 1}/${segs.length} 段（离线锁屏连播）`;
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
        radioAudioStatus = "🎧 故事音频已就绪 · 点「▶ 继续」开播";
        render();
        return;
      }
    }
    if (radioPlaying !== myPlayToken) return;
    if (!playedAnySeg) {
      notify(`「${episode.title}」暂无离线音频，已自动跳到下一篇故事。`);
    }
    if (radioSleepAtEpisodeEnd) {
      radioSleepAtEpisodeEnd = false;
      notify("🌙 本篇故事已播完并自动停止。");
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
      notify("✓ 全部已存故事已连播完毕。");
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
      radioAudioStatus = "⚠️ 原 MP3 文件未找到 · 请从「文件」重新导入";
      notify(`未在本机找到「${episode.title}」的音频数据，请点「➕ 导入音频」重新导入原 MP3。`);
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
    radioAudioStatus = `✈️ 仅离线模式：缺少第 ${radioEpisodeIndex + 1} 集，请跳过或重新导入音频包`;
    notify(`✈️ 仅离线模式已拦截云端请求：第 ${radioEpisodeIndex + 1} 集「${episode.title}」未在本机找到，可点「⟩」跳过或导入离线 ZIP。`);
    render();
    return;
  }

  if (!isOriginalAudio && !offlineRec && !hasCloudLocalCache && (radioVoiceMode !== "gemini" || !isCloudTtsReady(cfg))) {
    notify("当前集尚未导入离线音频包且未启用云端语音，已自动切回逐条离线朗读。");
    radioPlayMode = "single";
    playRadioTrackAt(0);
    return;
  }

  const alreadyCached = Boolean(originalBlob || offlineRec || hasCloudLocalCache);
  if (!alreadyCached && radioAudioEl) {
    try { radioAudioEl.removeAttribute("src"); radioAudioEl.load(); } catch {}
  }
  radioAudioStatus = originalBlob
    ? "🎵 节目原声 · 仅存本机（0 AI 消耗）"
    : offlineRec
      ? "📦 Kokoro 合成朗读 · 离线音频包（0 AI 消耗）"
      : (hasCloudLocalCache ? "💾 云端合成 · 本机缓存（0 消耗）" : "⏳ 首次合成整集约需 6–15 秒，完成后保存在本机…");
  if (!alreadyCached && !retryFresh) notify("⏳ 正在一次性合成整集播客（约 6–15 秒），完成后保存在本机。");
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
      ? `🎵 ${radioActiveSourceLabel} · 已保存在本机`
      : entry.fromOfflinePack
        ? `📦 ${radioActiveSourceLabel} · 离线秒播`
        : (entry.fromCache ? `💾 ${radioActiveSourceLabel} · 本机缓存` : `✨ ${radioActiveSourceLabel} · 今日已请求 ${usage.count} 次`);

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
          radioSessionLog.activeMs += Math.max(0, Date.now() - radioPlayStartAt);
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
          radioAudioStatus = "🎤 考官问完啦！先自己答一遍，再点「▶ 继续」听示范";
          notify("🎤 考官问完啦！先自己张嘴回答，准备好点「▶ 继续」听原声示范。");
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
          radioAudioStatus = "⏸ 本句已停顿（跟读/复述后点「▶ 继续」下一句）";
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
        notify(`🎧 已自动续播至 ${fmtAudioClock(savedPos)}`);
      }
      syncAudioScrubbers();
    };
    registerMediaSession({
      title: episode.title,
      artist: `言道修炼殿 · ${radioActiveSourceLabel}`,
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
    try {
      if (typeof navigator !== "undefined" && navigator.mediaSession?.setActionHandler) {
        navigator.mediaSession.setActionHandler("seekbackward", () => rewindSentenceOrFiveSeconds());
        navigator.mediaSession.setActionHandler("seekforward", () => { seekAudioElement(audio, 15); syncRadioMediaSessionPosition(true); });
        navigator.mediaSession.setActionHandler("seekto", (details) => {
          if (!details || !Number.isFinite(Number(details.seekTime)) || !audio || !Number.isFinite(audio.duration)) return;
          const clamped = Math.max(0, Math.min(audio.duration, Number(details.seekTime)));
          try { audio.currentTime = clamped; } catch {}
          syncAudioScrubbers();
          syncRadioMediaSessionPosition(!audio.paused);
        });
      }
    } catch {}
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
        radioSessionLog.activeMs += Math.max(0, Date.now() - radioPlayStartAt);
        radioPlayStartAt = 0;
      }
      if (radioPlaying !== myPlayToken) return;
      clearVersionedRadioBookmark(episode.id, contentHash);
      if (radioSleepAtEpisodeEnd) {
        radioSleepAtEpisodeEnd = false;
        notify("🌙 本集已播完并自动停止（下次将从停播前几秒接回）。");
        stopPocketRadio(true);
        return;
      }
      if (radioSleepDeadline && Date.now() >= radioSleepDeadline) {
        notify("🌙 睡眠定时时间已到，已自动停止播放。");
        radioSleepDeadline = 0;
        radioSleepMinutes = 0;
        stopPocketRadio(true);
        return;
      }
      const epUnclearMarks = buildUnclearReplayQueue(data.radioUnclearMarks || [], { episodeId: episode.id });
      if (epUnclearMarks.length > 0 && radioUnclearReplayCursor < 0 && !radioSingleLoop) {
        notify(`🎧 本集记下了 ${epUnclearMarks.length} 处没听清（已继续连播，随时可点一键回听）。`);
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
        notify("✓ 本轮音频已全部播完。");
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
      radioSessionLog.activeMs += Math.max(0, Date.now() - radioPlayStartAt);
      radioPlayStartAt = 0;
    }
    if (radioPlaying !== myPlayToken) return;
    if (playRes.ok) {
      advanceAfterEpisode();
    } else if (playRes.reason === "aborted") {
      return;
    } else if (playRes.reason === "decode_error" && entry.isOriginalAudio) {
      radioPlaying = false;
      radioAudioStatus = "⚠️ 原 MP3 解码失败 · 请检查原文件";
      notify("该 MP3 文件无法解码，请检查「文件」里的原音频格式。");
      render();
    } else if (playRes.reason === "decode_error" && entry.fromOfflinePack && !radioOfflineOnly) {
      await deleteSpeechClip(episode.text, "af_heart");
      notify("离线音频片段解码失败，已清理损坏副本。");
      radioPlaying = false;
      render();
    } else if (playRes.reason === "decode_error" && entry.fromCache && !retryFresh && !radioOfflineOnly) {
      await evictGeminiAudioCache(entry.cacheKey || cacheKey);
      radioAudioStatus = "🔄 检测到旧缓存损坏，正在自动重新合成…";
      notify("检测到旧音频缓存损坏，已自动清理并重新合成。");
      render();
      return playRadioPodcastAt(radioEpisodeIndex, { retryFresh: true });
    } else if (playRes.reason === "decode_error") {
      radioAudioStatus = "⚠️ 当前音频无法解码，请跳过或重新导入";
      notify("当前音频无法解码，可点「⟩」跳过或重新导入离线包。");
      radioPlaying = false;
      render();
    } else {
      radioPaused = true;
      radioAudioStatus = "🎧 音频已缓存就绪 · 点「▶ 继续」立即播放";
      audio.onplaying = markEpisodeStarted;
      audio.onended = advanceAfterEpisode;
      notify("🎧 整集音频已就绪，请点一下「▶ 继续」立即开播（iOS 自动播放保护）。");
      render();
    }
  } catch (err) {
    if (radioPlaying !== myPlayToken) return;
    radioAudioStatus = "";
    if (radioOfflineOnly || isOriginalAudio) {
      radioPlaying = false;
      notify(`离线播放失败（未触发云端请求）：${String(err?.message || err).slice(0, 60)}`);
      render();
      return;
    }
    notify(`云端整集合成暂不可用，已切换本地逐条朗读：${String(err?.message || err).slice(0, 55)}`);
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
    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (wd) { clearTimeout(wd); wd = null; }
      try { audio.onended = null; audio.onerror = null; audio.onplaying = null; } catch {}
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
          title: curEpMeta?.title || "言道随身听",
          artist: `言道随身听 · ${radioActiveSourceLabel || "离线原声"}`,
          album: data.dailyPack?.title || "言道随身听",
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
    const prevLoadedMeta = audio.onloadedmetadata;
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
        ? `硅基流动 CosyVoice2 (${cfg.siliconflowVoice || SILICONFLOW_TTS_DEFAULT_VOICE})`
        : `Gemini 语音 (${cfg.ttsVoice || "Kore"})`;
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
        radioActiveEngine = "Kokoro 离线美音";
        const url = URL.createObjectURL(blob);
        const playRes = await playUrlOnRadioAudio(url, rate, watchdogMs, myPlayToken, true);
        if (playRes?.ok || playRes?.reason === "aborted") return;
      }
    }
  } catch {}
  if (radioPlaying !== myPlayToken) return;

  // 3. Watchdog-protected Web Speech fallback (prevents iOS Safari silent hang on track 3)
  if (typeof window !== "undefined" && window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
    radioActiveEngine = "系统朗读兜底";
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
    notify("当前频道暂无可播放条目，请切换到「YouTube 励志演讲」或「Notebook 口语与对话」。");
    stopPocketRadio(true);
    return;
  }
  if (radioStopAfterRound && idx >= radioTracks.length) {
    notify("✓ 本轮磨耳朵已全部播完并自动停播（防重复模式）。");
    stopPocketRadio(true);
    return;
  }
  if (radioSleepDeadline && Date.now() >= radioSleepDeadline) {
    notify("🌙 睡眠定时时间已到，随身电台已自动停止播放。");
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
    artist: "言道修炼殿 18.2 随身听 (云端真人语音优先)",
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
    notify("✓ 本轮磨耳朵已全部播完。");
    stopPocketRadio(true);
    return;
  }
  const nextTrackIdx = pickNextRadioIndex({ currentIndex: radioIndex, total: radioTracks.length, mode: radioPlaybackMode });
  if (nextTrackIdx < 0) return;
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
  panel.setAttribute("aria-label", "🎧 随身听 · POCKET RADIO");
  const grabber = div("yd-apple-grabber");
  panel.append(grabber);
  const allChannelsPre = [
    { id: "my_audio", label: "我的音频" },
    { id: "youtube_speeches", label: "励志演讲" },
    { id: "speaking_qa", label: "口语问答" },
    { id: "all_stories", label: `故事连播(${(data.readings || []).length})` },
    ...RADIO_CHANNELS.filter(c => c.id !== "youtube_speeches" && c.id !== "speaking_qa"),
    PRON_RESCUE_CHANNEL,
    ...(Array.isArray(data.customRadioPacks) && data.customRadioPacks.length ? [{ id: "custom_offline", label: "离线电台" }] : [])
  ];
  const curChMeta = allChannelsPre.find(c => c.id === radioChannel) || { label: "随身听" };
  const curChClean = String(curChMeta.label || "随身听").replace(/^[🎧📚🎵🎙️📦🗣️💬⚡🔥✨🎯📝]+\s*/u, "").trim();
  const head = div("journey-flow-top yd-music-topbar yd-apple-topbar");
  const closeCircle = btn("⌄", () => stopPocketRadio(false), "yd-apple-top-icon");
  closeCircle.setAttribute("aria-label", "关闭随身电台");
  const chSwitcherPill = btn(`${curChClean} ⌄`, () => {
    radioSubView = "player";
    radioMusicViewMode = radioMusicViewMode === "playlist" ? "cover" : "playlist";
    if (radioMusicViewMode === "playlist") radioPlayerTab = "playlist";
    render();
  }, `yd-apple-channel-trigger${isPlaylistOpen ? " is-open" : ""}`);
  chSwitcherPill.setAttribute("aria-label", "切换歌单与分类");
  const importCircle = btn("+", () => triggerOfflineRadioZipPicker(), "yd-apple-top-icon");
  importCircle.setAttribute("aria-label", "导入本地音频");
  head.append(closeCircle, chSwitcherPill, importCircle);
  panel.append(head);

  // Collect secondary tools into the collapsible bottom sheet so main player fits 100% on ONE iPhone screen
  const radioToolsNodes = [];
  const commuteBar = div("radio-quick-bar");
  commuteBar.append(
    btn("▶ Player", () => { radioSubView = "player"; render(); }, radioSubView === "player" ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(`📦 已下载${(data.myAudioTracks?.length || 0) ? `(${data.myAudioTracks.length})` : ""}`, () => { radioSubView = "downloaded"; render(); }, radioSubView === "downloaded" ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(`📋 待听队列${(data.radioQueue?.length || 0) ? `(${data.radioQueue.length})` : ""}`, () => { radioSubView = "queue"; render(); }, radioSubView === "queue" ? "btn primary small-btn" : "btn secondary small-btn"),
    btn("➕ Import Audio", () => triggerOfflineRadioZipPicker(), "btn secondary small-btn")
  );
  radioToolsNodes.push(commuteBar);
  try {
    const _slowBtn = createRadioSlowDrillToggle(radioRate, {
      onToggle: next => {
        radioRate = next;
        try { if (radioAudioEl) radioAudioEl.playbackRate = next; if (geminiAudioEl) geminiAudioEl.playbackRate = next; } catch {}
        notify(next < 0.95 ? '🐢 已切换 0.85x 慢速精听' : '⚡ 已恢复 1.0x 正常语速');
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
      h("h3", "📦 本机离线音频与「我的音频」"),
      p("支持直接导入普通 MP3（无需 manifest/ZIP/API Key）或离线节目包 ZIP。个人音频仅保存在当前设备，不上传服务器。", "tiny")
    );
    const myList = Array.isArray(data.myAudioTracks) ? data.myAudioTracks : [];
    const totalMyBytes = myList.reduce((s, t) => s + (Number(t.bytes) || 0), 0);
    const totalMySec = myList.reduce((s, t) => s + (Number(t.durationSec) || 0), 0);
    dlBox.append(p(
      myList.length
        ? `我的音频：${myList.length} 首（共 ${formatDurationZh(totalMySec)}，占用 ${formatBytesHuman(totalMyBytes)}）· 已保存在本机，请保留「文件」里的原 MP3 以便恢复。`
        : "还没有导入个人 MP3。点上方「➕ 导入音频」选一个或多个 MP3 即可立即收听原声。",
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
            notify(`已插播到待听队列最前：${t.title}`);
            render();
          }, "btn secondary small-btn"),
          btn(t.hasSubtitles ? "📝 换字幕" : "📝 配字幕", () => triggerSubtitlePickerForTrack(t), "btn secondary small-btn"),
          btn("Rename", () => {
            const next = typeof prompt === "function" ? prompt("输入新的音频标题：", t.title) : null;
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
            if (!confirm(`确定从本机移除「${t.title}」？（不会删除「文件」里的原 MP3）`)) return;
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
        p(`${t.hasSubtitles ? "同步字幕原声" : "节目原声"} · ${formatDurationZh(t.durationSec || 0)} · ${formatBytesHuman(t.bytes || 0)}`, "tiny subtle"),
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
    qBox.append(h("h3", `📋 待听队列（${qList.length}）`));
    if (!qList.length) {
      qBox.append(p("待听队列还是空的：下方可直接勾选任意频道的节目自由混排，或把收藏瞬间串成连播。", "tiny subtle"));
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
    qBox.append(h("h3", `⭐ 收藏的原声瞬间（${moments.length}）`));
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
        notify(`已将 ${Math.min(20, moments.length)} 条收藏加入今日通勤队列。`);
        render();
      }, "btn secondary small-btn"));
      moments.slice(0, 20).forEach(m => {
        const row = div("radio-script-item");
        row.append(
          el("strong", `${m.title} · ${fmtAudioClock(m.timeSec)}`, "tiny"),
          m.sentenceText ? p(m.sentenceText, "tiny") : el("span", ""),
          lines(
            btn(`▶ 从 ${fmtAudioClock(m.resumeAtSec)} 听上下文`, () => {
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
      qBox.append(p("收听时点「⭐ 收藏瞬间」，会自动记住时间点与原句，下次从前 3 秒开始听上下文。", "tiny subtle"));
    }
    // Cross-channel episode picker so user can freely mix & pick from every channel
    const pickerSec = div("radio-queue-picker");
    pickerSec.append(
      h("h3", "🎛️ 自选跨频道节目加入待听队列"),
      p("从下面不同频道点「+ 加入」自由混搭，想听哪几条就排哪几条：", "tiny subtle")
    );
    const pickerChannels = [
      ...RADIO_CHANNELS,
      { id: "my_audio", label: "🎵 我的音频" },
      ...(Array.isArray(data.customRadioPacks) && data.customRadioPacks.length ? [{ id: "custom_offline", label: "📦 离线电台" }] : [])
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
          ...pickTracks.map((t, i) => ({ id: t.id || `qa-${i}`, title: t.title || `口语问答 ${i + 1}`, audioSha256: t.audioSha256 || "", trackCount: t.segmentCount || 1 })),
          ...buildPackSpeakingQaEpisodes(
            [...(data.dailyPack?.transferTasks || []), ...(Array.isArray(data.packHistory) ? data.packHistory.flatMap(p => p?.transferTasks || []) : [])],
            { packTitle: data.dailyPack?.title || "学习包口语" }
          )
        ]
      : (activePickCh === "my_audio" || activePickCh === "custom_offline"
          ? pickTracks.map((t, i) => ({ id: t.id || `track-${i}`, title: t.title || `音频 ${i + 1}`, audioSha256: t.audioSha256 || "", trackCount: 1 }))
          : buildRadioPodcastEpisodes(pickTracks, { channel: activePickCh }));
    if (!pickEps.length) {
      pickerSec.append(p("该频道当前暂无节目，可切换其他频道挑选。", "tiny subtle"));
    } else {
      pickEps.slice(0, 24).forEach((ep, epIdx) => {
        const alreadyIn = qList.some(q => q.episodeId === ep.id && q.channel === activePickCh);
        const cleanTitle = cleanRadioEpisodeLabel(ep.title, epIdx);
        const row = div("radio-script-item");
        row.append(
          el("strong", `${epIdx + 1}. ${cleanTitle}`, "tiny"),
          lines(
            btn(alreadyIn ? "✓ 已在队列" : "+ 加入队列", () => {
              data.radioQueue = mergeRadioQueue(data.radioQueue || [], {
                channel: activePickCh,
                episodeId: ep.id,
                contentHash: ep.audioSha256 || "",
                title: cleanTitle,
                startSec: 0
              });
              save();
              notify(`已加入待听队列：${cleanTitle}`);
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
      channelLabel: radioChannel === "youtube_speeches" ? "励志演讲 · 支持直接传 MP3" : "我的本地音频"
    });
    if (mp3Banner) radioToolsNodes.push(mp3Banner);
  }

  const nowCard = section("radio-now-playing");
  const p0PauseHost = div("p0-radio-pause-host"); p0PauseHost.id = "p0-radio-pause-host"; p0PauseHost.hidden = true; nowCard.append(p0PauseHost);
  const _curRadioTerm = (radioTracks[radioIndex]?.title || radioTracks[radioIndex]?.text || radioEpisodes[radioEpisodeIndex]?.title || "");
  const _p1RadioBar = createRadioSleepAndYouglishBar({ currentTerm: _curRadioTerm, onSleepExpire: () => { stopPocketRadio(true); notify("🌙 睡前定时已到，电台已自动暂停。"); }, onUpdate: msg => { notify(msg); render(); } });
  if (_p1RadioBar) radioToolsNodes.push(_p1RadioBar);
  if (isPodcast && episode) {
    const badgeRow = div("radio-card-meta");
    badgeRow.append(
      el("span", `${episode.badge} · ${radioEpisodeIndex + 1} / ${radioEpisodes.length}`, "chip tiny"),
      el("span", radioActiveSourceLabel || (episode.isOriginalAudio ? RADIO_SOURCE_LABELS.original_audio : `本集 ~${episode.estimatedMinutes} 分钟`), "tiny")
    );
    const previewText = (episode.tracksIncluded || []).slice(0, 2).map(t => t.title).join(" · ");
    const cachePill = el("span", "⏳ 检测本机离线状态…", "tts-status-pill");
    const cfgNow = loadAiConfig();
    if (episode.isOriginalAudio) {
      hasRawAudioBlob(episode.audioSha256).then(ok => {
        if (!cachePill.isConnected) return;
        cachePill.textContent = ok
          ? `🎵 节目原声 · 已保存在本机（${formatBytesHuman(episode.bytes || 0)} · 0 AI 消耗）`
          : "⚠️ 本机音频缺失 · 请点「➕ 导入音频」从「文件」恢复";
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
        const readiness = `本频道已备好 ${readyCount}/${radioEpisodes.length} 集离线`;
        if (offlineRec) {
          cachePill.textContent = `📦 Kokoro 合成朗读 · 已保存在本机（${formatDurationZh(offlineRec.durationSeconds || 0)} · ${formatBytesHuman(offlineRec.bytesLen || 0)} · ${readiness}）`;
        } else if (cloudHit) {
          cachePill.textContent = `💾 云端合成 · 本机已缓存（0 消耗 · ${readiness}）`;
        } else {
          cachePill.textContent = radioOfflineOnly
            ? `✈️ 仅离线模式：本集缺失（${readiness}），请导入离线包 ZIP`
            : `☁️ 首次需 1 次额度，或导入离线 ZIP 免额度（${readiness}）`;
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
      subtitle: radioActiveSourceLabel || (episode.isOriginalAudio ? "本地原声 MP3 · 离线零流量" : `本集约 ${episode.estimatedMinutes || 1} 分钟`),
      channelLabel: activeChObj ? activeChObj.label : (episode.badge || "🎧 随身听"),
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
      p(`本集内容：${prettyPreview}${episode.trackCount > 2 ? ` 等 ${episode.trackCount} 段` : ""}`, "tiny subtle")
    );
    if (covSnap && covSnap.actualListeningSec > 0) {
      radioToolsNodes.push(p(`实际收听 ${formatDurationZh(covSnap.actualListeningSec)} · 本集已听范围 ${covSnap.coveragePct}%（${formatDurationZh(covSnap.coveredSec)}）`, "tiny"));
    }
    if (radioMusicViewMode !== "playlist") nowCard.append(buildAudioScrubberBar("radio", radioAudioEl, radioAudioStatus));
    if (radioScrubberUndo) {
      const undoBar = div("radio-scrubber-undo-bar");
      const fromLabel = fmtAudioClock(radioScrubberUndo.fromSec);
      undoBar.append(
        el("span", `已跳到 ${fmtAudioClock(radioScrubberUndo.toSec)}`),
        btn(`↩ 回到 ${fromLabel}`, () => {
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
        el("span", `🎧 已在 ${fmtAudioClock(radioInterruptedAtSec)} 安静暂停`),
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
        el("span", `👂 已记下 ${radioLastUnclearToast.timeLabel}（节目继续播放）`),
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
          el("span", `🔁 连听没听清 ${radioUnclearReplayCursor + 1}/${radioUnclearReplayQueue.length} · ${fmtAudioClock(curM.timeSec)}`),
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
          btns.push(btn(`🔁 连听本集没听清的 ${curEpUnclear.length} 处`, () => startUnclearReplay({ episodeOnly: true }), "btn primary small-btn"));
        }
        if (todayUnclear.length > curEpUnclear.length) {
          btns.push(btn(`🎧 连听今天全部 ${todayUnclear.length} 处`, () => startUnclearReplay({ episodeOnly: false }), "btn secondary small-btn"));
        }
        uBar.append(el("span", `👂 本集已记 ${curEpUnclear.length} 处没听清`), lines(...btns));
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
      viewTabs.setAttribute("aria-label", "随身电台视图切换");
      if (hasSyncedSegments) {
        const tLyrics = el("button", "📜 同步字幕", `radio-view-tab${effectiveTab === "lyrics" ? " is-active" : ""}`);
        tLyrics.type = "button";
        tLyrics.addEventListener("click", () => { radioPlayerTab = "lyrics"; render(); });
        viewTabs.append(tLyrics);
      }
      if (allQuestions.length > 0) {
        const tQ = el("button", `💬 选问题 (${allQuestions.length})`, `radio-view-tab${effectiveTab === "questions" ? " is-active" : ""}`);
        tQ.type = "button";
        tQ.addEventListener("click", () => { radioPlayerTab = "questions"; render(); });
        viewTabs.append(tQ);
      }
      if (hasPlaylist) {
        const tList = el("button", `🎵 歌单 (${radioEpisodes.length})`, `radio-view-tab${effectiveTab === "playlist" ? " is-active" : ""}`);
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
      searchInp.placeholder = "🔍 搜索话题或集数…";
      searchInp.value = radioPlaylistFilter;
      const plList = div("radio-playlist-list");
      plList.setAttribute("role", "list");
      plList.setAttribute("aria-label", "节目歌单列表");

      const populatePlaylistRows = () => {
        plList.textContent = "";
        const kw = radioPlaylistFilter.trim().toLowerCase();
        const matchedEps = radioEpisodes
          .map((ep, epIdx) => ({ ep, epIdx }))
          .filter(({ ep }) => !kw || String(ep.title || "").replace(/_/g, " ").toLowerCase().includes(kw) || String(ep.badge || "").toLowerCase().includes(kw));

        if (matchedEps.length === 0) {
          plList.append(p("没有匹配的话题，换个关键词试试。", "tiny subtle"));
          return;
        }
        matchedEps.forEach(({ ep, epIdx }) => {
          const isCur = epIdx === radioEpisodeIndex;
          const cleanName = cleanRadioEpisodeLabel(ep.title, epIdx);
          const metaParts = [];
          if (ep.trackCount) metaParts.push(`${ep.trackCount} 段`);
          if (ep.durationSec) metaParts.push(formatDurationZh(ep.durationSec));
          else if (ep.estimatedMinutes) metaParts.push(`~${ep.estimatedMinutes} 分钟`);
          if (ep.isOriginalAudio) metaParts.push("本机原声");

          const rowBtn = el("button", "", `radio-playlist-row${isCur ? " is-active" : ""}`);
          rowBtn.type = "button";
          const idxBadge = el("span", isCur && radioPlaying && !radioPaused ? "♫" : String(epIdx + 1).padStart(2, "0"), "radio-playlist-index");
          const info = div("radio-playlist-info");
          info.append(
            el("span", cleanName, "radio-playlist-title"),
            el("span", metaParts.join(" · ") || ep.badge || "", "radio-playlist-meta")
          );
          const right = el("span", isCur ? (radioPlaying && !radioPaused ? "播放中" : "当前") : "▶", "radio-playlist-right");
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
      qSearchInp.placeholder = "🔍 搜问题关键词（如 job / city / phone）…";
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
        notify(`🎲 已抽中【${pick.epTitle}】Q${pick.qInEp}，听完考官提问后会自动暂停等你作答。`);
        jumpToQuestionItem(pick, { enablePause: true });
      }, "btn primary small-btn");
      qBar.append(qSearchInp, randBtn);

      const qList = div("radio-question-list");
      qList.setAttribute("role", "list");
      qList.setAttribute("aria-label", "口语考官问题列表");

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
          qList.append(p("没有搜到匹配的问题，换个英文关键词试试。", "tiny subtle"));
          return;
        }
        let lastEpIdx = -1;
        filteredQ.forEach(item => {
          if (item.epIdx !== lastEpIdx) {
            lastEpIdx = item.epIdx;
            qList.append(el("div", `第 ${item.epIdx + 1} 集 · ${item.epTitle}`, "radio-q-section-label"));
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
        btn(radioSentenceLoopIdx >= 0 ? "⏹ 停止复读本句" : "🔁 单句循环", () => {
          if (radioSentenceLoopIdx >= 0) {
            radioSentenceLoopIdx = -1;
            notify("已关闭单句循环。");
          } else {
            const cur = radioAudioEl?.currentTime || 0;
            const idx = Math.max(0, findActiveSegmentIndex(radioActiveSegments, cur, { offsetSec: radioSubtitleOffsetSec }));
            radioSentenceLoopIdx = idx;
            notify(`🔁 已开启第 ${idx + 1} 句单句循环跟读。`);
          }
          render();
        }, radioSentenceLoopIdx >= 0 ? "btn primary small-btn" : "btn secondary small-btn")
      );
      if (hasQa) {
        subTools.append(
          btn(radioPauseAfterQ ? "⏸ 问完停顿:开" : "⏸ 问完停顿:关", () => {
            radioPauseAfterQ = !radioPauseAfterQ;
            radioPausedQIndices.clear();
            notify(radioPauseAfterQ ? "已开启「问完停顿」：考官 Q 播完后自动暂停等你先答。" : "已关闭问完停顿，连续连播。");
            render();
          }, radioPauseAfterQ ? "btn primary small-btn" : "btn secondary small-btn"),
          btn(radioHideAnswers ? "👁️ 显示回答" : "🙈 遮住回答", () => {
            radioHideAnswers = !radioHideAnswers;
            radioRevealedAnswerIndices.clear();
            render();
          }, radioHideAnswers ? "btn primary small-btn" : "btn secondary small-btn")
        );
      }
      subTools.append(
        btn("Subs -0.2s", () => {
          radioSubtitleOffsetSec = Number(Math.max(-3, radioSubtitleOffsetSec - 0.2).toFixed(1));
          notify(`字幕偏移已微调为 ${radioSubtitleOffsetSec >= 0 ? "+" : ""}${radioSubtitleOffsetSec}s`);
          syncRadioSubtitlesDom(radioAudioEl?.currentTime || 0, { forceCenter: true });
          render();
        }, "btn ghost small-btn"),
        btn("Subs +0.2s", () => {
          radioSubtitleOffsetSec = Number(Math.min(3, radioSubtitleOffsetSec + 0.2).toFixed(1));
          notify(`字幕偏移已微调为 ${radioSubtitleOffsetSec >= 0 ? "+" : ""}${radioSubtitleOffsetSec}s`);
          syncRadioSubtitlesDom(radioAudioEl?.currentTime || 0, { forceCenter: true });
          render();
        }, "btn ghost small-btn")
      );
      if (Math.abs(radioSubtitleOffsetSec) >= 0.1) {
        subTools.append(el("span", `偏移 ${radioSubtitleOffsetSec > 0 ? "+" : ""}${radioSubtitleOffsetSec}s`, "chip tiny"));
      }
      subPanel.append(subTools);

      const subList = div("radio-subtitle-list");
      subList.setAttribute("role", "region");
      subList.setAttribute("aria-label", "同步滚动字幕");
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
        if (seg.role === "Q") metaRow.append(el("span", seg.speaker || "Q · 提问", "radio-sub-role-badge is-q"));
        else if (seg.role === "A") metaRow.append(el("span", seg.speaker || "A · 示范", "radio-sub-role-badge is-a"));
        else if (seg.speaker) metaRow.append(el("span", seg.speaker, "radio-sub-role-badge"));
        metaRow.append(el("span", fmtAudioClock(seg.startSec || 0), "radio-sub-time"));
        const subTextEl = el("span", "", "radio-sub-text");
        if (isMasked) {
          subTextEl.textContent = "点击揭晓本句示范回答…";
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
        el("span", "新压缩包会自动追加到列表末尾，不覆盖已有曲目", "tiny subtle"),
        btn("➕ Import Q&A ZIP / MP3", () => triggerOfflineRadioZipPicker(), "btn secondary small-btn")
      );
      radioToolsNodes.push(appendBar);
    }
    if (!episode.isOriginalAudio) {
      const scriptDetails = el("details", "", "radio-episode-script");
      scriptDetails.append(el("summary", `📖 展开原文与句内搜索（共 ${episode.trackCount} 条）`));
      const searchInp = textInput(radioSearchQuery, "搜索当前节目里的一句话并跳转…");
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
      el("span", `已听 ${radioSessionLog.clipsPlayed} 条`, "tiny")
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
        ? "「口语问答·同步字幕」还是空的。点上方「➕ 导入音频」，从 iPhone「文件」同时选中 YouTube 原声 MP3 + 同名 .srt/.vtt 字幕，或导入我为你打好的问答 ZIP，即可边听真人原声边看同步滚动字幕。"
        : radioChannel === "my_audio"
          ? "「我的音频」暂无文件。点上方「➕ 导入音频」，从 iPhone「文件」选 MP3 即可立即离线收听原声。"
          : "当前频道暂无可播放条目，可切换「YouTube 励志演讲」或「Notebook 口语与对话」。",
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
  prevBtn.setAttribute("aria-label", isPodcast ? "上一集" : "上一条");
  const isActivelyPlaying = Boolean(radioPlaying && !radioPaused);
  const playLabel = isActivelyPlaying ? "⏸ 暂停" : (radioPaused ? "▶ 继续" : "▶ 开始");
  const playBtn = btn(playLabel, () => {
    if (isActivelyPlaying) pausePocketRadio();
    else resumePocketRadio();
  }, "btn primary radio-play-btn");
  const hasRealSegments = Array.isArray(radioActiveSegments) && radioActiveSegments.length > 0;
  const rewindBtn = btn(hasRealSegments ? "↺ 本句" : "↺ -5s", () => rewindSentenceOrFiveSeconds(), "btn secondary radio-seek-btn");
  rewindBtn.setAttribute("aria-label", hasRealSegments ? "再听这句（连点回上一句）" : "后退 5 秒");
  const momentBtn = btn("👂 Unclear", () => markCurrentRadioUnclear(), "btn secondary radio-seek-btn");
  momentBtn.setAttribute("aria-label", "标记这里没听清并继续播放");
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
  nextBtn.setAttribute("aria-label", isPodcast ? "下一集" : "下一条");
  const musicTransport = createMusicAppTransportBar({
    isPlaying: isActivelyPlaying,
    isPaused: Boolean(radioPaused),
    loopMode: radioPlaybackMode,
    trackCount: isPodcast ? radioEpisodes.length : radioTracks.length,
    onLoopToggle: () => {
      const nextMode = nextRadioPlaybackMode(radioPlaybackMode);
      applyRadioPlaybackMode(nextMode);
      const meta = RADIO_PLAYBACK_MODES.find(m => m.id === nextMode) || RADIO_PLAYBACK_MODES[0];
      notify(`播放模式已切换为「${meta.shortLabel}」`);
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
      notify(`语速已切换为 ${next.rate}×`);
      render();
    }, "yd-music-dock-btn");
    const curSleepVal = radioSleepAtEpisodeEnd ? -1 : (radioSleepMinutes || 0);
    const dockSleep = btn(formatSleepPresetLabel(curSleepVal), () => {
      const nextVal = nextSleepPresetValue(curSleepVal);
      if (nextVal === -1) {
        radioSleepAtEpisodeEnd = true; radioSleepMinutes = 0; radioSleepDeadline = 0;
        notify("🌙 已设为「本集播完后自动停止」（已记住睡前偏好）。");
      } else if (nextVal > 0) {
        radioSleepAtEpisodeEnd = false; radioSleepMinutes = nextVal; radioSleepDeadline = Date.now() + nextVal * 60000;
        notify(`🌙 睡眠定时：${nextVal} 分钟后自动停止（已记住睡前偏好）。`);
      } else {
        radioSleepMinutes = 0; radioSleepDeadline = 0; radioSleepAtEpisodeEnd = false;
        notify("已关闭睡眠定时。");
      }
      if (data && data.settings) {
        data.settings.radioDefaultSleepMin = nextVal;
        save();
      }
      render();
    }, "yd-music-dock-btn");
    const dockRewind = btn(hasRealSegments ? "↺ 本句" : "↺ -5s", () => rewindSentenceOrFiveSeconds(), "yd-music-dock-btn");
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
    const pillLabel = el("span", repeatActive ? `×3 跟读 ${completedReps}/3` : "×3 跟读复读", "yd-repeat3-label");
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
      ? "🌙 本集结束后停止"
      : radioPlaybackMode === "single_loop"
        ? "🔂 单曲循环 · 播完无缝重播本集"
        : radioPlaybackMode === "shuffle"
          ? "🔀 随机播放 · 播完自动随机切下一集"
          : (radioStopAfterRound && radioEpisodeIndex + 1 >= radioEpisodes.length)
            ? "⏹ 本轮结束后停止"
            : nextEp && radioEpisodes.length > 1
              ? `下一集：${cleanRadioEpisodeLabel(nextEp.title, radioEpisodeIndex + 1)}`
              : "🔁 自动连播 · 当前频道共 1 集（播完重播）";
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
    notify(`播放模式已切换为「${meta.shortLabel}」：${meta.desc}`);
    render();
  }, "btn primary small-btn radio-mode-toggle-btn");
  modeToggleBtn.setAttribute("aria-label", `切换播放模式，当前：${activeModeMeta.shortLabel}`);
  quickBar.append(
    modeToggleBtn,
    btn(radioOfflineOnly ? "✈️ 仅离线:开" : "✈️ 仅离线:关", () => {
      radioOfflineOnly = !radioOfflineOnly;
      data.settings.radioOfflineOnly = radioOfflineOnly;
      save();
      notify(radioOfflineOnly ? "已开启并记住「仅离线」模式：严禁调用任何云端语音接口。" : "已关闭仅离线模式，缺失节目可按需使用云端语音。");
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
      notify(`语速已切换为 ${next.rate}×（已为本集记住）`);
      render();
    }, "btn secondary small-btn"),
    btn(radioSleepAtEpisodeEnd ? "🌙 本集停" : (radioSleepMinutes ? `🌙 ${radioSleepMinutes}分` : "🌙 定时"), () => {
      if (!radioSleepMinutes && !radioSleepAtEpisodeEnd) {
        radioSleepAtEpisodeEnd = true;
        radioSleepMinutes = 0;
        radioSleepDeadline = 0;
        notify("已开启「本集结束后停止」。");
      } else if (radioSleepAtEpisodeEnd) {
        radioSleepAtEpisodeEnd = false;
        radioSleepMinutes = 15;
        radioSleepDeadline = Date.now() + 15 * 60000;
        notify("已切换为 15 分钟睡眠定时。");
      } else if (radioSleepMinutes === 15) {
        radioSleepMinutes = 30;
        radioSleepDeadline = Date.now() + 30 * 60000;
        notify("已切换为 30 分钟睡眠定时。");
      } else {
        radioSleepMinutes = 0;
        radioSleepDeadline = 0;
        radioSleepAtEpisodeEnd = false;
        notify("已关闭睡眠定时。");
      }
      render();
    }, (radioSleepMinutes || radioSleepAtEpisodeEnd) ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(data?.settings?.radioLeftHand ? "✋ 左手布局" : "✋ 右手布局", () => {
      data.settings.radioLeftHand = !data.settings.radioLeftHand;
      save();
      render();
    }, "btn ghost small-btn")
  );
  radioToolsNodes.unshift(quickBar);

  // Intensive listening panel (A-B loop, single-episode loop, blind listen)
  const intensiveDetails = el("details", "", "radio-more-details");
  intensiveDetails.append(el("summary", "🎯 精听面板（A–B 循环 / 单集循环 / 盲听）"));
  const abRow = div("radio-quick-bar");
  abRow.append(
    btn(radioAbA !== null ? `A ${fmtAudioClock(radioAbA)}` : "设为 A", () => {
      if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration)) return notify("请先开始播放音频。");
      radioAbA = radioAudioEl.currentTime || 0;
      radioAbLoop = false;
      render();
    }, "btn secondary small-btn"),
    btn(radioAbB !== null ? `B ${fmtAudioClock(radioAbB)}` : "设为 B", () => {
      if (!radioAudioEl || !Number.isFinite(radioAudioEl.duration)) return notify("请先开始播放音频。");
      const cur = radioAudioEl.currentTime || 0;
      if (radioAbA === null || !isValidAudioLoop(radioAbA, cur, radioAudioEl.duration)) return notify("请先设 A，再设晚于 A 的 B。");
      radioAbB = cur;
      render();
    }, "btn secondary small-btn"),
    btn(radioAbLoop ? "⏹ 停止 A-B" : "🔁 A-B 循环", () => {
      if (!radioAudioEl || !isValidAudioLoop(radioAbA, radioAbB, radioAudioEl.duration)) return notify("请先设置有效的 A 和 B 点。");
      radioAbLoop = !radioAbLoop;
      if (radioAbLoop) try { radioAudioEl.currentTime = radioAbA; } catch {}
      render();
    }, radioAbLoop ? "btn primary small-btn" : "btn secondary small-btn"),
    btn(radioSingleLoop ? "🔂 单集循环:开" : "🔂 单集循环:关", () => {
      applyRadioPlaybackMode(radioSingleLoop ? "auto_next" : "single_loop");
      notify(radioSingleLoop ? "已开启单曲循环。" : "已切换为自动连播。");
      render();
    }, radioSingleLoop ? "btn primary small-btn" : "btn ghost small-btn"),
    btn(radioAutoPauseEachLine ? "⏸ 句末停顿:开" : "⏸ 句末停顿:关", () => {
      radioAutoPauseEachLine = !radioAutoPauseEachLine;
      radioPausedLineIndices.clear();
      notify(radioAutoPauseEachLine ? "已开启「句末自动停顿」：每句播完自动停下给你跟读/消化。" : "已关闭句末自动停顿。");
      render();
    }, radioAutoPauseEachLine ? "btn primary small-btn" : "btn ghost small-btn"),
    btn(radioBlindScript ? "👁️ 显示原文" : "🙈 盲听遮罩", () => {
      radioBlindScript = !radioBlindScript;
      render();
    }, "btn ghost small-btn")
  );
  intensiveDetails.append(abRow);
  radioToolsNodes.push(intensiveDetails);

  // Advanced options collapsed by default
  const moreDetails = el("details", "", "radio-more-details");
  const usageNow = getDailyTtsUsage();
  moreDetails.append(el("summary", `更多播放选项 · 今日云端请求 ${usageNow.count} 次`));
  const moreOpts = div("radio-quick-bar");
  moreOpts.append(
    btn(isPodcast ? "🎙️ 整集模式" : "🎵 逐条模式", () => {
      stopPocketRadio(true);
      radioPlayMode = isPodcast ? "single" : "podcast";
      radioAudioStatus = "";
      render();
    }, "btn secondary small-btn"),
    btn(radioAutoPreloadNext ? "⚡ 40秒云预载:开（耗额度）" : "⚡ 40秒云预载:关（省额度）", () => {
      radioAutoPreloadNext = !radioAutoPreloadNext;
      notify(radioAutoPreloadNext ? "已开启 40 秒云预载（开启后可能使用语音额度）。" : "已关闭 40 秒云预载（默认省额度）。");
      render();
    }, radioAutoPreloadNext ? "btn primary small-btn" : "btn secondary small-btn"),
    btn("📦 导入离线音频包 ZIP / MP3", () => triggerOfflineRadioZipPicker(), "btn secondary small-btn"),
    btn(radioStopAfterRound ? "⏹ 播完停播" : "🔁 整季循环", () => {
      radioStopAfterRound = !radioStopAfterRound;
      render();
    }, "btn ghost small-btn"),
    btn(radioShuffle ? "🔀 随机:开" : "🔀 顺序", () => {
      applyRadioPlaybackMode(radioShuffle ? "auto_next" : "shuffle");
      notify(radioShuffle ? "已切换为随机播放。" : "已切换为自动连播。");
      render();
    }, radioShuffle ? "btn primary small-btn" : "btn secondary small-btn"),
    btn("🗑 Clear Cloud Cache", async () => {
      await clearPersistentTtsAudio();
      geminiAudioCache.clear();
      radioAudioStatus = "";
      notify("已清空云端语音缓存（个人录音与「我的音频」均完整保留）。");
      render();
    }, "btn ghost small-btn")
  );
  if (radioChannel === "sentences_listening") {
    moreOpts.append(btn(radioScope === "today" ? "范围：今日包" : "范围：全词库", () => {
      radioScope = radioScope === "today" ? "all" : "today";
      radioIndex = 0;
      refreshRadioTracks();
      render();
    }, "btn ghost small-btn"));
  }
  moreDetails.append(moreOpts);
  radioToolsNodes.push(moreDetails);
  const toolsDrawer = createCleanMoreDrawer("⋯ More Tools · 精听 / 队列 / 选项", radioToolsNodes, { open: false });
  if (toolsDrawer) panel.append(toolsDrawer);

  overlay.append(panel);
  overlay.addEventListener("click", e => { if (e.target === overlay) stopPocketRadio(false); });
  return overlay;
}

let readingBlurMode = false;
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
function toggleZenFocusMode() { zenFocusMode = !zenFocusMode; if (typeof document !== "undefined") document.documentElement.classList.toggle("zen-focus-mode", zenFocusMode); if (typeof notify === "function") notify(zenFocusMode ? "🧘 已开启专注模式：已隐藏顶栏、底栏与多余卡片，只留当前题目（再点「🧘 退出」即可恢复）" : "已退出专注模式，恢复完整导航栏。"); render(); }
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
    if (e.target === overlay) { invalidateAiDictRequest(); lexiconDrawerOpen = false; render(); }
  });
  const panel = section("lexicon-drawer-panel yd-swipe-sheet");
  bindSwipeToDismissSheet(panel, () => { invalidateAiDictRequest(); lexiconDrawerOpen = false; render(); });
  const head = div("journey-flow-top");
  head.append(
    el("span", "🔍 英英词典与 AI 教练", "eyebrow"),
    btn("Close ✕", () => { invalidateAiDictRequest(); lexiconDrawerOpen = false; render(); }, "btn secondary small-btn")
  );
  const input = textInput(lexiconQuery, "长按选中页面单词后点「AI 查词」，或直接输入英文词/短语……");
  input.setAttribute("aria-label", "AI 全英文词典输入框");
  const aiOut = div("ai-tutor-output");
  aiOut.hidden = !aiDictReplyText && !aiDictLoading;
  const renderAiOut = () => {
    aiOut.hidden = !aiDictReplyText && !aiDictLoading;
    if (aiDictLoading) {
      aiOut.replaceChildren(p("🤖 正在连线你的 Google AI 导师生成纯英文词典精讲……", "tiny"));
    } else if (aiDictReplyText) {
      const headRow = div("ai-tutor-head-row");
      headRow.append(
        el("div", "🤖 AI 全英文释义与搭配 · ENGLISH-TO-ENGLISH", "eyebrow"),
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
    if (!q) { notify("请先输入要查的英文单词或问题。"); return; }
    if (!isAiTutorReady()) {
      aiDictReplyText = "尚未配置 Google AI API Key。请点击下方按钮前往「设置 → 随身 AI 导师」粘贴你的 Key。";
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
        reply = await askAiSpeakingDemoCoach({ prompt: 'IELTS Speaking / Kids English Demo Practice', userTranscript: q });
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
      aiDictReplyText = `AI 查询失败：${String(err?.message || err)}`;
    } finally {
      if (requestId === aiDictRequestSerial) {
        aiDictLoading = false;
        renderAiOut();
      }
    }
  };

  const modeBar = lines(
    ...[['auto','🔍 查词/问答'],['grammar','📐 语法批改'],['writing','✍️ 微写作精批'],['speaking','🎤 口语/试讲点评']].map(([m, label]) => {
      const active = (window.__yandaoAiDrawerMode || 'auto') === m;
      return btn(label, () => { invalidateAiDictRequest(); window.__yandaoAiDrawerMode = m; render(); }, active ? "btn secondary small-btn" : "btn ghost small-btn");
    })
  );
  const actionRow = lines(
    modeBar,
    btn("🤖 AI English Lookup / Check", runAiLookup, "btn primary small-btn"),
    btn("🔊 Pronounce Word", () => { if (input.value.trim()) speakWithGeminiOrFallback(input.value.trim()); }, "btn ghost small-btn")
  );
  input.addEventListener("keydown", e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === "Enter") { e.preventDefault(); runAiLookup(); } });
  if (aiDictAutoRunQuery && aiDictAutoRunQuery === lexiconQuery && !aiDictLoading) {
    aiDictAutoRunQuery = "";
    setTimeout(() => runAiLookup(), 0);
  }

  const instantDictBox = div("lexicon-instant-dict-box");
  instantDictBox.hidden = true;
  let drawerDictSeq = 0;
  let drawerDictTimer = null;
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
    for (const [k, lbl] of [["oxford","Oxford ↗"],["collocation","搭配 ↗"],["youglish","YouGlish ↗"]]) {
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
        if (ex.syllables) metaChips.append(el("span", `${ex.syllables} 音节`, "yd-dict-badge"));
        if (metaChips.childNodes.length) extrasSlot.append(metaChips);
        if (ex.collocations?.length) extrasSlot.append(p(`🔗 Collocations: ${ex.collocations.join(" · ")}`, "tiny yd-dict-colloc"));
        if (ex.synonyms?.length) extrasSlot.append(p(`≈ Synonyms: ${ex.synonyms.join(", ")}`, "tiny yd-dict-syn"));
        if (ex.sentences?.length) extrasSlot.append(p(`💬 "${ex.sentences[0]}"`, "tiny yd-dict-tatoeba"));
      });
    }
  };
  const triggerInstantDict = (rawQ) => {
    clearTimeout(drawerDictTimer);
    const cleanW = String(rawQ || "").trim();
    if (!cleanW || !/^[a-zA-Z][a-zA-Z' -]{1,36}$/.test(cleanW) || cleanW.split(/\s+/).length > 2) {
      instantDictBox.hidden = true;
      instantDictBox.replaceChildren();
      return;
    }
    const cached = readCachedEnglishDictionary(cleanW);
    if (cached && cached.definition) {
      renderInstantDictEntry(cleanW, cached, false);
      return;
    }
    renderInstantDictEntry(cleanW, null, true);
    const seq = ++drawerDictSeq;
    drawerDictTimer = setTimeout(() => {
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
      if (q.trim().length >= 2) listBox.append(p("本机词包暂无该词条，直接点上方「🤖 AI 纯英文精查」获取权威英文释义与例句。", "tiny"));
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
          if (save()) { notify(`已将「${matchedItem.target}」加入待复习并同步至战报。`); updateList(lexiconQuery); }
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
    quickStrip.append(el("span", "当前题词（点一下直接查）：", "tiny"));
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
  panel.append(head, quickWords.length ? quickStrip : el("span", ""), inputRow, actionRow, instantDictBox, aiOut, listBox);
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
      b.textContent = "🎙️ 语音转英文草稿";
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
        b.textContent = "🎙️ 语音转英文草稿";
      },
      onError: () => {
        active = false;
        b.textContent = "🎙️ 语音转英文草稿";
        notify("浏览器语音转写暂时不可用，请继续使用文字或录音。");
      }
    });
    if (ctrl.start("")) {
      active = true;
      b.textContent = "⏹ 停止语音转写";
      notify("正在转写英文草稿（仅作输入辅助，不代表发音评分）。");
    }
  }, "btn ghost small-btn");
  return b;
}

function renderCultivationHeatmapSvg() {
  const hm = buildCultivationHeatmap(data.sessions || [], { days: 90, now: new Date() });
  const box = section("panel soft v12-heatmap-panel");
  box.append(
    el("div", "90 天真实修炼热力图 · CULTIVATION PULSE (12.0)", "eyebrow"),
    h("h2", `近 90 天累计活跃 ${hm.activeDays} 天 · 真实训练 ${hm.totalMinutes} 分钟${hm.currentStreak ? ` · 当前连修 ${hm.currentStreak} 天` : ""}`),
    p("每一格均来自本机真实前台计时记录，绝不虚构任何打卡天数。", "tiny")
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
    return `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="3" fill="${fill}"><title>${cell.date}: ${cell.minutes} 分钟</title></rect>`;
  }).join("");
  const wrap = div("svg-viz-wrap");
  wrap.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="90天真实学习热力图">${rects}</svg>`;
  box.append(wrap);
  return box;
}

function renderFsrsForecastPanel() {
  const fc = buildFsrsForecast(data.attempts || [], data.items || [], { horizonDays: 7, now: new Date() });
  const box = section("panel soft v12-forecast-panel");
  box.append(
    el("div", "FSRS 6.3.2 未来 7 天记忆遗忘预测 · RETENTION RADAR (12.0)", "eyebrow"),
    h("h2", `已追踪 ${fc.trackedCards} 张独立回忆卡 · 平均记忆稳定度 ${fc.avgStabilityDays} 天`),
    p("只统计真实独立回忆（已剔除触控选择与提示作答）；柱越高代表当天到期复习卡片越多。", "tiny")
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
  wrap.innerHTML = `<svg viewBox="0 0 ${w} ${hSvg}" width="100%" role="img" aria-label="未来7天FSRS复习负载预测">${bars}</svg>`;
  box.append(wrap);
  if (fc.topRiskCards.length) {
    const riskList = div("risk-card-chips");
    fc.topRiskCards.slice(0, 8).forEach(rc => {
      riskList.append(el("span", `${rc.target}（稳定度 ${rc.stabilityDays}天）`, "chip tiny"));
    });
    box.append(p("高危遗忘预警 Top 词卡：", "tiny"), riskList, btn("Rescue High-Risk Words", () => startSession("words", { scope: "difficult" }), "btn secondary small-btn"));
  }
  return box;
}

async function pruneHistoricalSpeechCache() {
  if (typeof indexedDB === "undefined") { notify("当前环境不支持 IndexedDB 清理。"); return; }
  try {
    const activePackId = data.dailyPack?.packId || "";
    const res = await pruneOldPackSpeechClips(activePackId);
    notify(res.deleted
      ? `已安全清理 ${res.deleted} 条旧学习包缓存（已保留 ${res.preserved} 条个人 MP3、电台原声、当前包音频与未知来源文件）。`
      : `未发现可清理的旧学习包缓存（已完好保留 ${res.preserved} 条本机音频）。`);
  } catch {
    notify("历史语音清理暂不可用，未影响学习数据。");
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
  if (!data?.settings?.autoPlayAudio || !key || lastAutoPlayedKey === key) return;
  lastAutoPlayedKey = key;
  registerMediaSession({ title: `${data.dailyPack?.title || '言道修炼殿'} · ${key}`, artist: 'Kokoro af_heart Offline Audio', onPlay: () => audioUrl ? playReferenceAudio(audioUrl, text) : speakEnglish(text), onPause: () => { stopSpeech(); stopActiveAudio(); } });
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
  stageExportBtn.title = '展开所有已完成/进行中环节，一键导出单关战报（不中断今日流程）';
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
          notify(`「${JOURNEY_LABELS[step] || step}」已完成！可在下方直接导出该关战报 ZIP 或复制文字。`);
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
        p("当前还没有已完成的环节，也可以先导出本关快照：", "tiny"),
        btn(`📤 导出「${JOURNEY_LABELS[activeStage || journeyStage()] || '本关'}」战报`, () => exportStageCheckpointHandover(activeStage || journeyStage()), "btn secondary small-btn")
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
    el("div", "零幻觉表达体检 · EXPRESSION X-RAY (11.0)", "eyebrow"),
    h("h4", `客观统计：${diag.wordCount} 词 · ${diag.sentenceCount} 句 · 均句长 ${diag.avgSentenceWords} 词 · 词汇多样性 ${Math.round(diag.lexicalDiversity * 100)}%`),
    diag.runOnDetected ? p(diag.runOnSplitHint, "hint") : el("span", ""),
    p(diag.integrityNotice, "tiny")
  );
  const grid = div("cdtl-compare-grid");
  const hitCol = div("cdtl-col cdtl-correct");
  hitCol.append(
    el("div", "已命中目标词块与衔接词", "eyebrow"),
    p(diag.targetHits.length ? `题目目标词块命中：${diag.targetHits.join(" · ")}` : "题目指定词块：暂未检出直接命中", "tiny"),
    p(diag.packHits.length ? `今日词包主动复用：${diag.packHits.join(" · ")}` : "今日词包复用：可尝试融入今日新词", "tiny"),
    p(diag.cohesionUsed.length ? `逻辑衔接词（${diag.cohesionCategoryCount} 类）：${diag.cohesionUsed.join(" · ")}` : "逻辑衔接词：未检出显式转折/因果/举例连接词", "tiny")
  );
  grid.append(hitCol);
  const upCol = div("cdtl-col cdtl-distractor");
  upCol.append(
    el("div", "可吸收的参考升级锚点", "eyebrow"),
    p(diag.targetMissed.length ? `未用目标表达：${diag.targetMissed.join(" · ")}` : "目标表达已全部覆盖！", "tiny"),
    p(diag.upgradeSuggestions.length ? `参考高阶词块建议：${diag.upgradeSuggestions.map(s => s.expression).join(" · ")}` : "参考答案核心词块已充分覆盖", "tiny")
  );
  grid.append(upCol);
  card.append(grid);
  return card;
}
let migrationNotice='';let selectedReadingId=null;let selectedSpeechId=null;let selectedText='';let selectedParagraphText='';let selectedParagraphIndex=0;let availableVoices=[];let speechVoicesBound=false;let speechQueue=[];let speechQueueIndex=0;let speechPaused=false;
let data=load();
applyTheme();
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
function playSpeechChunk(){if(!('speechSynthesis'in window)||speechPaused)return;if(speechQueueIndex>=speechQueue.length){speechQueue=[];speechQueueIndex=0;speechPaused=false;syncReadingPlayButtons();return;}const value=speechQueue[speechQueueIndex];const utter=new SpeechSynthesisUtterance(value);const voice=selectedSpeechVoice();utter.lang=voice?.lang||'en-US';if(voice)utter.voice=voice;utter.rate=Math.max(.5,Math.min(1.5,Number(data.settings.speechRate)||.9));utter.onstart=()=>syncReadingPlayButtons();utter.onend=()=>{speechQueueIndex++;playSpeechChunk();};utter.onerror=()=>{speechQueue=[];speechQueueIndex=0;speechPaused=false;syncReadingPlayButtons();notify('朗读失败，仍可继续文字学习。');};window.speechSynthesis.speak(utter);syncReadingPlayButtons();}
function speakDevice(text){const value=String(text||'').replace(/\*\*([^*\n]{1,80})\*\*/g,'$1').trim();if(!value)return false;if(!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined'){notify('当前文字没有自然配音，且此浏览器不支持设备朗读。');return false;}stopSpeech();initSpeechVoices();speechQueue=speechChunks(value);speechQueueIndex=0;speechPaused=false;playSpeechChunk();return true;}
async function speakNaturalOrDevice(text,segments=null,{silentMissing=false}={}){const values=Array.isArray(segments)&&segments.length?segments.filter(Boolean):[String(text||'').trim()];if(!values.some(Boolean))return false;stopSpeech();try{naturalSpeechPlayer??=createClipPlayer({onStatus:message=>notify(message),onStateChange:()=>syncReadingPlayButtons()});const result=await naturalSpeechPlayer.speakSegments(values,'af_heart');if(result==='playing'||result==='ready'||result==='paused')return true;if(result==='cancelled')return false;if(result==='missing'&&!silentMissing)notify('这段内容尚未准备自然语音，已切换设备朗读。');}catch(error){if(!silentMissing)notify(`自然语音播放失败，已切换设备朗读：${error.message}`);}return speakDevice(values.join(' '));}
let geminiAudioEl=null;let readingGeminiAudioEl=null;let readingAudioUnlocked=false;let geminiPlaybackToken=0;let activeReadingBookmarkId='';const geminiAudioCache=new Map();
function ensureReadingGeminiAudio(){if(!readingGeminiAudioEl){readingGeminiAudioEl=new Audio();readingGeminiAudioEl.preload='auto';readingGeminiAudioEl.playsInline=true;readingGeminiAudioEl.setAttribute('playsinline','');readingGeminiAudioEl.setAttribute('webkit-playsinline','');}return readingGeminiAudioEl;}
function unlockReadingGeminiAudio(){try{if(typeof navigator!=='undefined'&&navigator.audioSession&&'type'in navigator.audioSession)navigator.audioSession.type='playback';}catch{}const a=ensureReadingGeminiAudio();if(!readingAudioUnlocked){try{a.src=getSilentWavBlobUrl();const p=a.play();if(p&&typeof p.then==='function')p.then(()=>{readingAudioUnlocked=true;}).catch(()=>{});}catch{}}}
function geminiSpeechChunks(text){const clean=String(text||'').replace(/\s+/g,' ').trim();if(!clean)return [];if(clean.length<=1400)return [clean];const sentences=clean.match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g)||[clean];const chunks=[];let current='';for(const sentence of sentences){const s=sentence.trim();if(!s)continue;const next=current?`${current} ${s}`:s;if(current&&next.length>1400){chunks.push(current);current=s;}else current=next;}if(current)chunks.push(current);return chunks;}
function isSpeechCurrentlyPlaying(){return Boolean((geminiAudioEl&&!geminiAudioEl.paused&&!geminiAudioEl.ended)||naturalSpeechPlayer?.isPlaying?.()||(speechQueue.length>0&&!speechPaused&&typeof window!=="undefined"&&"speechSynthesis"in window&&window.speechSynthesis.speaking));}
function isSpeechCurrentlyPaused(){return Boolean((geminiAudioEl&&geminiAudioEl.paused&&!geminiAudioEl.ended)||naturalSpeechPlayer?.isPaused?.()||(speechQueue.length>0&&speechPaused));}
function syncReadingPlayButtons(){if(typeof document==="undefined")return;const playing=isSpeechCurrentlyPlaying();document.querySelectorAll(".reading-play-toggle").forEach(b=>{b.textContent=playing?"⏸":"▶";b.setAttribute("aria-pressed",playing?"true":"false");b.title=playing?"暂停朗读":"朗读英文文章";});}
function stopGeminiAudio(){geminiPlaybackToken++;readingAudioStatus='';activeReadingBookmarkId='';if(geminiAudioEl){try{geminiAudioEl.onplay=null;geminiAudioEl.onpause=null;geminiAudioEl.onended=null;geminiAudioEl.onerror=null;geminiAudioEl.ontimeupdate=null;geminiAudioEl.onloadedmetadata=null;geminiAudioEl.pause();geminiAudioEl.currentTime=0;}catch{}geminiAudioEl=null;}syncReadingPlayButtons();syncAudioScrubbers();}
function activeTtsVoiceForKey(cfg){return cfg?.ttsEngine==='siliconflow'&&isSiliconFlowTtsReady(cfg)?`sf:${cfg.siliconflowVoice||SILICONFLOW_TTS_DEFAULT_VOICE}`:(cfg?.ttsVoice||'Kore');}
async function evictGeminiAudioCache(cacheKey){if(!cacheKey)return;const oldUrl=geminiAudioCache.get(cacheKey);if(oldUrl)try{URL.revokeObjectURL(oldUrl);}catch{}geminiAudioCache.delete(cacheKey);try{await deletePersistentTtsAudio(cacheKey);}catch{}}
async function fetchGeminiAudioEntry(chunkText,cfg,{bypassCache=false}={}){const voiceTag=activeTtsVoiceForKey(cfg);const cacheKey=makeTtsCacheKey(chunkText,voiceTag);if(bypassCache){await evictGeminiAudioCache(cacheKey);}else{if(geminiAudioCache.has(cacheKey))return {url:geminiAudioCache.get(cacheKey),fromCache:true,modelUsed:'memory',cacheKey};const persisted=await readPersistentTtsAudio(cacheKey);if(persisted?.blob&&Number(persisted.blob.size||0)>=64){const url=URL.createObjectURL(persisted.blob);geminiAudioCache.set(cacheKey,url);return {url,fromCache:true,modelUsed:persisted.modelUsed||'indexeddb',cacheKey};}}const result=await synthesizeCloudSpeech(chunkText,cfg);recordTtsApiCall(result.modelUsed);const blob=new Blob([result.bytes],{type:result.mimeType||'audio/wav'});writePersistentTtsAudio(cacheKey,{blob,bytes:result.bytes,mimeType:result.mimeType||'audio/wav',modelUsed:result.modelUsed||''}).catch(()=>{});const url=URL.createObjectURL(blob);if(geminiAudioCache.size>=60){const oldestKey=geminiAudioCache.keys().next().value;const oldestUrl=geminiAudioCache.get(oldestKey);if(oldestUrl)try{URL.revokeObjectURL(oldestUrl);}catch{}geminiAudioCache.delete(oldestKey);}geminiAudioCache.set(cacheKey,url);return {url,fromCache:false,modelUsed:result.modelUsed||'',cacheKey};}
async function fetchGeminiAudioUrl(chunkText,cfg){const entry=await fetchGeminiAudioEntry(chunkText,cfg);return entry.url;}
async function speakWithGeminiOrFallback(text,{segments=null,silentFallback=false,forceCloud=false}={}){const clean=String(text||'').replace(/\s+/g,' ').trim();if(!clean)return false;if(!forceCloud){const segList=Array.isArray(segments)&&segments.length?segments.map(s=>String(s||'').trim()).filter(Boolean):[clean];if(segList.length&&typeof hasLocalSpeechClip==='function'){const hasOffline=await hasLocalSpeechClip(segList[0],'af_heart').catch(()=>false);if(hasOffline){readingAudioStatus='🎧 本包离线女声 · 0消耗';notify('🎧 秒开本包内置加州女声（0消耗 · 无云端杂音）');return speakNaturalOrDevice(clean,segList,{silentMissing:true});}}}const cfg=loadAiConfig();if(!isCloudTtsReady(cfg)){if(!silentFallback)notify('尚未配置云端语音 API Key，已使用本地朗读。');return speakNaturalOrDevice(clean,segments);}stopSpeech();unlockReadingGeminiAudio();const token=++geminiPlaybackToken;const chunks=geminiSpeechChunks(clean);if(!chunks.length)return false;try{const firstKey=makeTtsCacheKey(chunks[0],activeTtsVoiceForKey(cfg));const firstCached=geminiAudioCache.has(firstKey)||await hasPersistentTtsAudio(firstKey);readingAudioStatus=firstCached?'💾 本地永久缓存 · 0消耗':'⏳ 首次合成整篇约需 5–12 秒，完成后永久缓存…';notify(firstCached?'🔊 秒开本机缓存的 Gemini 语音…':'⏳ 正在一次性合成整篇语音（约 5–12 秒），完成后将永久缓存在本机。');if(page==='reading')render();let nextPromise=fetchGeminiAudioEntry(chunks[0],cfg);const audio=ensureReadingGeminiAudio();for(let i=0;i<chunks.length;i++){if(token!==geminiPlaybackToken)return false;const entry=await nextPromise;if(token!==geminiPlaybackToken||!entry?.url)return false;const usage=getDailyTtsUsage();readingAudioStatus=entry.fromCache?'💾 本地永久缓存 · 本次 0 消耗':`✨ 已永久缓存 · 今日已请求 ${usage.count} 次`;if(i+1<chunks.length)nextPromise=fetchGeminiAudioEntry(chunks[i+1],cfg).catch(()=>null);await new Promise((resolve,reject)=>{const rate=Math.max(0.75,Math.min(1.25,Number(data.settings.speechRate)||1));const startOn=(elA,allowFresh)=>{elA.onplay=null;elA.onpause=null;elA.onended=null;elA.onerror=null;let lastReadBm=0;const readBmId='reading:'+(selectedReadingId||firstKey);if(i===0)activeReadingBookmarkId=readBmId;const readSavedPos=i===0?loadAudioBookmark(readBmId):0;elA.ontimeupdate=()=>{syncAudioScrubbers();syncReadingSentenceToAudio(elA);if(i===0&&Date.now()-lastReadBm>3000){lastReadBm=Date.now();saveAudioBookmark(readBmId,elA.currentTime,elA.duration);}};elA.onloadedmetadata=()=>{if(readSavedPos>3&&Number.isFinite(elA.duration)&&readSavedPos<elA.duration-5){try{elA.currentTime=readSavedPos;}catch{}notify(`🎧 已从 ${fmtAudioClock(readSavedPos)} 续播`);}syncAudioScrubbers();};elA.src=entry.url;elA.playbackRate=rate;geminiAudioEl=elA;registerMediaSession({title:'阅读文章朗读',artist:'言道修炼殿 18.0 云端语音',album:data.dailyPack?.title||'Reading Chamber',onPlay:()=>resumeSpeech(),onPause:()=>pauseSpeech()});try{if(typeof navigator!=='undefined'&&navigator.mediaSession?.setActionHandler){navigator.mediaSession.setActionHandler('seekbackward',()=>seekAudioElement(elA,-15));navigator.mediaSession.setActionHandler('seekforward',()=>seekAudioElement(elA,15));}}catch{}elA.onplay=()=>{syncReadingPlayButtons();syncAudioScrubbers();if(page==='reading'&&!document.querySelector('.audio-scrubber-bar[data-scrubber-kind="reading"]'))render();};elA.onpause=()=>{syncReadingPlayButtons();syncAudioScrubbers();};elA.onended=()=>{if(i===0)clearAudioBookmark(readBmId);if(geminiAudioEl===elA){geminiAudioEl=null;activeReadingBookmarkId='';}syncReadingPlayButtons();resolve();};elA.onerror=()=>{if(allowFresh){startOn(new Audio(),false);}else reject(Error('音频解码或播放失败'));};elA.play().catch(err=>{if(allowFresh){startOn(new Audio(),false);}else reject(err);});};startOn(audio,true);});}return true;}catch(error){if(token!==geminiPlaybackToken)return false;readingAudioStatus='';stopGeminiAudio();if(!silentFallback)notify(`Gemini 语音暂不可用，已切换本地朗读：${String(error?.message||error).slice(0,55)}`);return speakNaturalOrDevice(clean,segments,{silentMissing:true});}}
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
    notify(`🔊 正在播放对话第 ${i+1} / ${list.length} 句`);
    let playedLocal=false;
    try{
      const hasClip=typeof hasLocalSpeechClip==='function'?await hasLocalSpeechClip(list[i],'af_heart').catch(()=>false):false;
      if(cancelled())return false;
      if(hasClip){
        naturalSpeechPlayer??=createClipPlayer({onStatus:()=>{},onStateChange:()=>syncReadingPlayButtons()});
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
function emptyData(){return {version:VERSION,items:[],attempts:[],sessions:[],reports:[],readings:[],speeches:[],speechAttempts:[],speechProgress:{},speechTransferAttempts:[],speechTransferHints:{},readingMarks:[],readingChecks:[],readingRetellingAttempts:[],weaknesses:[],transferAttempts:[],listeningDiagnosticAttempts:[],vocabularyAttempts:[],dailyPack:null,dailyJourney:null,paperStoryPractice:null,dualChannelBridge:null,streamAQueue:[],mutedWordsUntil:{},packHistory:[],activeSession:null,settings:{duration:40,speechRate:0.9,theme:'system',chineseHints:false,onboardingSeen:false,retryAfterError:true,newLimit:10,reviewLimit:20}};}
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
      migrationNotice=`已迁移 ${migrated.items.length} 张卡片和 ${migrated.attempts.length} 条旧版记录。`;
      lastPersistedRaw=JSON.stringify(migrated);localStorage.setItem(STORE,lastPersistedRaw);
      return migrated;
    }
  }catch(err){console.warn('Legacy data migration unavailable:',err);}
  return emptyData();
}
let draftSaveTimer=null;
function flushDraftSave(){if(draftSaveTimer){clearTimeout(draftSaveTimer);draftSaveTimer=null;save();}}
function scheduleDraftSave(delayMs=450){clearTimeout(draftSaveTimer);draftSaveTimer=setTimeout(()=>{draftSaveTimer=null;save();},delayMs);}
function showStaleConflictDraftDialog(draftSnapshot){if(!draftSnapshot||typeof document==='undefined')return;document.getElementById('conflict-draft-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='conflict-draft-dialog';const card=section('switch-dialog');const area=textarea(draftSnapshot,'');area.readOnly=true;area.rows=6;card.append(el('div','多标签页冲突保护 · DRAFT RECOVERY','eyebrow'),h('h2','另一标签页有更新的学习记录'),p('为保护新记录不被旧页面覆盖，本次写入已拦截。你刚才在本页输入的未提交草稿已保留在下方，可一键复制：','subtle'),field('本页未提交草稿',area),lines(btn('Copy Draft',()=>{try{navigator.clipboard?.writeText(draftSnapshot);notify('草稿已复制。');}catch{area.select();}},'btn primary'),btn('Close',()=>backdrop.remove(),'btn ghost')));backdrop.append(card);document.body.append(backdrop);}
function save(){if(draftSaveTimer){clearTimeout(draftSaveTimer);draftSaveTimer=null;}const pendingDraft=String(data?.activeSession?.draft||data?.dailyJourney?.transferDraft||data?.v19?.exactResume?.draftText||'').trim();let result=persistState(localStorage,STORE,{...data,version:VERSION},lastPersistedRaw);if(!result.ok&&result.conflict!=='stale_tab_revision'&&/quota|exceeded|storage/i.test(String(result.error||''))){let compacted=compactStateForStorage({...data,version:VERSION},{aggressive:false});result=persistState(localStorage,STORE,compacted,lastPersistedRaw);if(!result.ok){compacted=compactStateForStorage({...data,version:VERSION},{aggressive:true});result=persistState(localStorage,STORE,compacted,lastPersistedRaw);}if(result.ok){data.packHistory=compacted.packHistory;data.reports=compacted.reports;if(compacted.dailyPack)data.dailyPack=compacted.dailyPack;}}if(result.ok){lastPersistedRaw=result.serialized;try{const parsed=JSON.parse(result.serialized);if(parsed&&Number.isFinite(Number(parsed.stateRevision)))data.stateRevision=Number(parsed.stateRevision);}catch{}void mirrorStateToIdb(STORE,result.serialized,data).catch(()=>{});return true;}if(result.conflict!=='stale_tab_revision'&&result.serialized){void mirrorStateToIdb(STORE,result.serialized,data).catch(()=>{});}if(result.conflict==='stale_tab_revision'&&pendingDraft){showStaleConflictDraftDialog(pendingDraft);}if(lastPersistedRaw){try{data=migrateBackupPayload(JSON.parse(lastPersistedRaw));}catch{}}notify(`保存失败：${result.error||'本地存储不可用'}。已尝试写入本地 IndexedDB 双保险，请先导出备份。`);return false;}
function notify(message){const n=document.getElementById('notice');n.textContent=message;n.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.hidden=true,3800);}
function applyTheme(){const choice=data?.settings?.theme||'system';const night=choice==='night'||(choice==='system'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=night?'night':'day';const metaTheme=document.querySelector('meta[name="theme-color"]');if(metaTheme)metaTheme.setAttribute('content',night?'#07080b':'#f5f5f7');}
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
function visualPlaceholder(asset){const box=div('visual-placeholder');box.append(el('span','水墨画卷','visual-placeholder-title'),p(`${asset.title} · ${asset.caption}`,'tiny'));return box;}
function visualFrame(asset,{button=false}={}){const frame=button?el('button','','visual-frame visual-frame-button'):div('visual-frame');if(button)frame.type='button';frame.dataset.visualId=asset.id;const image=optionalImage(asset,asset.title);const markLoaded=()=>frame.classList.add('has-image');image.addEventListener('load',markLoaded);frame.append(image,visualPlaceholder(asset));if(image.complete&&image.naturalWidth>0)markLoaded();return frame;}
function showVisualDialog(asset){document.getElementById('visual-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='visual-dialog';const card=section('switch-dialog visual-dialog');card.append(el('div','修炼画卷 · VISUAL SCROLL','eyebrow'),h('h2',asset.title),p(asset.caption,'subtle'));const frame=visualFrame(asset);frame.classList.add('visual-dialog-frame');card.append(frame,lines(btn('Close',()=>backdrop.remove(),'btn primary')));backdrop.append(card);document.body.append(backdrop);}
function stats(){const active=activeItems(),words=active.filter(x=>x.kind==='word'),sentences=active.filter(x=>x.kind==='sentence');const todayMinutes=homeSummary(data,new Date()).todayMinutes;return {words:words.length,sentences:sentences.length,due:active.filter(x=>isDue(x)).length,weak:active.filter(x=>x.status==='N'||x.status==='V').length,newItems:active.filter(x=>x.status==='UNTESTED').length,reviewed:active.filter(x=>x.attempts>0).length,todayMinutes};}
function statistic(label,value){const box=div('stat');box.append(h('strong',String(value)),el('span',label));return box;}
function navActive(){const navPage=page==='readingVocabulary'?'more':(page==='speech'||page==='vocabulary')?'home':page;document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===navPage);b.setAttribute('aria-current',b.dataset.page===navPage?'page':'false');});}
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
  else if(['spelling','complexLab','companion'].includes(targetPage)){if(!generalStudyLastTick)generalStudyLastTick=now;}
}
function accrueGeneralStudyPage(){
  if(typeof document!=='undefined'&&document.hidden)return;
  if(!['spelling','complexLab','companion'].includes(page)){generalStudyLastTick=0;return;}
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
  data.studyTimeByDay=addBjtDailyStudyMs(data.studyTimeByDay,delta,new Date(now));
}
function setPage(which){if(radioTimer){clearTimeout(radioTimer);radioTimer=null;}if(companionTimerId){clearInterval(companionTimerId);companionTimerId=null;companionTimerRunning=false;}if(radioPlaying){if(radioPlayStartAt){radioSessionLog.activeMs+=Math.max(0,Date.now()-radioPlayStartAt);radioPlayStartAt=0;}radioPlaying=false;}radioPaused=false;radioAudioStatus='';readingAudioStatus='';activeReadingBookmarkId='';clearReadingPopoverGuard();if(page==='reading'&&which!=='reading'&&window.__ydReadScroll){window.removeEventListener('scroll',window.__ydReadScroll);window.__ydReadScroll=null;}if(page==='vocabulary'&&which!=='vocabulary')pauseJourneyVocabulary();if(page==='reading'&&which!=='reading')pauseJourneyReading();if(page==='speech'&&which!=='speech')pauseJourneySpeech();if(data.activeSession&&which!=='practice'&&page==='practice') pauseSession();stopSpeech();stopActiveAudio();stopLocalAudio();page=which;if(['spelling','complexLab','companion'].includes(which))generalStudyLastTick=Date.now();else generalStudyLastTick=0;ensureActiveStudyTimerForPage(which);render();window.scrollTo({top:0,behavior:'instant'});}
function renderError(error){
  console.error('English Cultivation render failed:',error);
  const box=section('panel error-state');
  box.append(el('div','当前学习状态需要恢复 · RECOVERABLE ERROR','eyebrow'),h('h1','当前题目暂时无法显示'),p('你的学习记录没有被清除。可以返回学习总览，或恢复当前学习包的迁移题目。','subtle'));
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
function showGuide(){document.getElementById('guide-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='guide-dialog';const card=section('switch-dialog guide-dialog');card.append(el('div','使用帮助 · QUICK GUIDE','eyebrow'),h('h2','第一次训练这样做'),p('1. 选择“炼词”只练单词与词块；选择“炼句”只练句子；“混合训练”才会混合两种题目。','subtle'),p('2. 词汇和句子填空只填写缺少的英文单词或词块；整句回忆才需要写完整句子。','subtle'),p('3. 查看答案后，K｜会用、V｜模糊、N｜不会会决定下一次复习时间。','subtle'),p('4. 训练结束后打开“修炼战报”，可以复制给中央仙窍、分享或下载。','subtle'),lines(btn('Got it',()=>backdrop.remove(),'btn primary')));backdrop.append(card);document.body.append(backdrop);}

function scopeLabel(scope){return scope==='journey'?'今日综合学习':scope==='today'?'今日学习':scope==='due'?'历史到期复习':'全部资料';}
function todayPackItems(){const ids=new Set(data.dailyPack?.itemIds||[]);return ids.size?data.items.filter(item=>ids.has(item.id)):data.items.filter(item=>item.packId&&item.packId===data.dailyPack?.packId);}
function paperStorySections(){return (data.dailyPack?.storyPractice?.stories||[]).flatMap(story=>story.sections.map(section=>({...section,storyTitle:story.title,storySource:story.source,storyId:story.id})));}
function paperStoryTasks(section){if(!section)return[];const groups=[['vocabulary','vocabulary'],['cloze','cloze'],['grammar','grammar'],['comprehension','comprehension'],['spokenPhrases','spoken_phrase'],['goldenSentences','golden_sentence'],['retelling','retelling'],['speakingQuestions','speaking'],['writing','writing']];const tasks=[];for(const [key,type] of groups){const rawValues=Array.isArray(section[key])?section[key]:section[key]?[section[key]]:[];const values=type==='spoken_phrase'?rawValues.filter(task=>task.practiceEligible!==false):rawValues;for(const task of values)tasks.push({...task,type});}return tasks;}
function storyTaskLabel(type){return ({vocabulary:'Vocabulary recall',cloze:'Cloze',grammar:'Grammar',comprehension:'Comprehension',spoken_phrase:'Spoken phrase',golden_sentence:'Golden sentence',retelling:'Story retelling',speaking:'IELTS Speaking Part 3',writing:'Writing'}[type]||'Story practice');}
function currentPaperStorySection(){const session=data.paperStoryPractice;if(!session)return null;return paperStorySections().find(section=>section.id===session.sectionId&&section.storyId===session.storyId)||null;}
function startPaperStoryPractice(storyId,sectionId){
  if(data.activeSession){notify('请先完成或暂停当前训练；纸上故事练习不会覆盖已有训练。');return;}
  const section=paperStorySections().find(row=>row.storyId===storyId&&row.id===sectionId);if(!section){notify('找不到这个故事 Section，未修改已有记录。');return;}
  const prior=data.paperStoryPractice;if(prior&&!prior.finishedAt&&prior.storyId===storyId&&prior.sectionId===sectionId){prior.running=true;prior.lastTick=Date.now();if(save()){page='storyPractice';render();}return;}
  if(prior&&!prior.finishedAt){notify('已有未完成的纸上故事练习。请先完成或返回继续，避免覆盖原始回答。');page='storyPractice';render();return;}
  const tasks=paperStoryTasks(section);if(!tasks.length){notify('这个 Section 暂无可练习题目。');return;}
  data.paperStoryPractice={id:`paper-story:${data.dailyPack.packId}:${storyId}:${sectionId}:${Date.now()}`,packId:data.dailyPack.packId,storyId,sectionId,startedAt:new Date().toISOString(),activeMs:0,lastTick:Date.now(),running:true,index:0,tasks,attempts:[],paperReadAcknowledged:false,finishedAt:null,recordingIds:{},hintEvents:[]};
  if(save()){page='storyPractice';render();}
}
function accruePaperStory(){const session=data.paperStoryPractice;if(!session||session.finishedAt||!session.running)return;const now=Date.now();if(!document.hidden)session.activeMs=Math.max(0,Number(session.activeMs)||0)+computeSafeTickDeltaMs(session.lastTick||now,now,5000);session.lastTick=now;}
function storyCurrentTask(){const session=data.paperStoryPractice;return session?.tasks?.[Number(session.index)||0]||null;}
function storyAnswerCheck(task,answer){if(task.type==='vocabulary')return compareWordAnswer(answer,{target:task.target,acceptedAnswers:task.acceptedAnswers,definitionEn:task.definitionEn},{confidence:task.definitionEn?'high':'medium'});if(task.acceptedAnswers?.length||task.target)return compareAnswer(answer,task.referenceAnswer||task.target,{accepted:task.acceptedAnswers||[]});return {status:'unassessed',message:'This response is open-ended and has not been automatically scored.'};}
function recordStoryHint(type){const session=data.paperStoryPractice;if(!session)return;const task=storyCurrentTask();session.hintEvents=[...(session.hintEvents||[]),{taskId:task?.id||null,type,at:new Date().toISOString()}];}
function submitPaperStoryTask(task,answer=''){const session=data.paperStoryPractice;if(!session||session.finishedAt||session.referenceVisible)return;accruePaperStory();const value=String(answer||'').trim();const check=storyAnswerCheck(task,value);const recordingIds=session.recordingIds?.[task.id]||[];const at=new Date().toISOString();session.attempts.push({id:`paper-story-attempt:${session.id}:${task.id}`,sessionId:session.id,packId:session.packId,storyId:session.storyId,sectionId:session.sectionId,taskId:task.id,taskType:task.type,firstAnswer:value,firstSubmittedAt:at,initialCheck:check,hintUsed:Boolean((session.hintEvents||[]).some(row=>row.taskId===task.id)),hintEvents:(session.hintEvents||[]).filter(row=>row.taskId===task.id),referenceViewed:false,referenceViewedAfterSubmit:true,recordingIds,recordingOnly:['retelling','speaking','spoken_phrase'].includes(task.type),rating:null,evidenceType:(session.hintEvents||[]).some(row=>row.taskId===task.id)?'prompted':'independent',sourceReference:task.sourceReference||null,storyBeats:task.storyBeats||[],at});session.referenceVisible=true;session.currentTaskId=task.id;if(save())render();}
function ratePaperStory(rating){const session=data.paperStoryPractice,task=storyCurrentTask();if(!session||!task||!session.referenceVisible)return;accruePaperStory();const row=session.attempts.find(item=>item.taskId===task.id&&item.id===session.attempts.at(-1)?.id)||session.attempts.at(-1);if(!row||row.rating)return;row.rating=rating;row.selfRatedAt=new Date().toISOString();row.evidenceType=row.hintUsed?'prompted':row.evidenceType||'independent';session.index++;session.referenceVisible=false;session.currentTaskId=null;session.hintEvents=(session.hintEvents||[]).filter(item=>item.taskId!==task.id);session.lastTick=Date.now();if(session.index>=session.tasks.length)finishPaperStoryPractice();else if(save())render();}
function finishPaperStoryPractice(){const session=data.paperStoryPractice;if(!session||session.finishedAt)return;accruePaperStory();const section=currentPaperStorySection();const endedAt=new Date().toISOString();const attempts=session.attempts||[];const report={schema_version:1,report_id:`report:${session.id}`,session_id:session.id,created_at:endedAt,started_at:session.startedAt,ended_at:endedAt,active_seconds:Math.round(Number(session.activeMs||0)/1000),mode:'paper_story',pack_id:session.packId,story_id:session.storyId,section_id:session.sectionId,story_title:section?.storyTitle||null,section_title:section?.title||null,paper_read_acknowledged:Boolean(session.paperReadAcknowledged),paper_reading_time_measured:false,source_app:'English Cultivation',app_version:APP_VERSION,sync_status:'NOT_SUBMITTED',mode_breakdown:{words:attempts.filter(x=>x.taskType==='vocabulary').length,sentences:attempts.filter(x=>['cloze','grammar','golden_sentence'].includes(x.taskType)).length,listening:0},total_rated_attempts:attempts.filter(x=>['K','V','N'].includes(x.rating)).length,unrated_attempts:attempts.filter(x=>!['K','V','N'].includes(x.rating)).length,ratings_summary:{K:attempts.filter(x=>x.rating==='K').length,V:attempts.filter(x=>x.rating==='V').length,N:attempts.filter(x=>x.rating==='N').length},attempts,story_practice:{paper_first:true,reading_not_repeated:true,spoken_phrase_limit:10,deferred_spoken_phrases:Math.max(0,(section?.spokenPhrases||[]).filter(x=>!x.practiceEligible).length),recording_ids:[...new Set(attempts.flatMap(x=>x.recordingIds||[]))],unassessed_open_responses:attempts.filter(x=>x.initialCheck?.status==='unassessed').map(x=>x.taskId)},data_quality:{paper_reading_self_reported:Boolean(session.paperReadAcknowledged),paper_reading_seconds_not_measured:true,no_automatic_ielts_or_pronunciation_score:true,original_answers_immutable:true}};data.reports=[...(data.reports||[]).filter(item=>item.report_id!==report.report_id),report];const weak=attempts.filter(row=>['V','N'].includes(row.rating)).map(row=>{const task=session.tasks.find(item=>item.id===row.taskId)||{};return makeWeakness({id:`weakness:paper-story:${session.storyId}:${session.sectionId}:${row.taskId}`,sourceType:'paper_story',sourceId:session.storyId,sourceItemId:row.taskId,sourceName:section?.storyTitle||'Paper story',targetExpression:task.target||task.prompt||row.taskId,skillType:row.taskType,evidenceType:'real_error',retrievalStatus:row.rating==='N'?'LEARNING':'PROMPTED',contexts:[{id:row.taskId,prompt:row.firstAnswer||'Revisit this story expression in a new context.',referenceAnswer:task.referenceAnswer||task.target||'',hints:row.hintEvents||[],source:section}]});});data.weaknesses=mergeWeaknesses(data.weaknesses||[],weak);session.finishedAt=endedAt;session.running=false;session.lastTick=null;if(!save())return;lastSessionSummary=report;setPage('summary');}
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
  const sections=paperStorySections();if(!sections.length)return null;const box=section('paper-story-entry');box.append(el('div','纸上故事练习 · PAPER-FIRST STORY PRACTICE','eyebrow'),h('h2','读纸上故事，直接练习'),p('故事正文不在网页重复显示；纸上阅读只可自我确认，不计入浏览器阅读时长。','subtle'));
  const select=el('select','','select');sections.forEach(section=>{const option=el('option',`${section.storyTitle} · ${section.title}`);option.value=`${section.storyId}|${section.id}`;select.append(option);});const current=sections[0];select.value=`${current.storyId}|${current.id}`;const details=p('','tiny');const deferred=p('','tiny');const acknowledge=el('input');acknowledge.type='checkbox';const label=el('label');label.append(acknowledge,el('span','我已在纸上阅读这一 Section（自我报告，不计时）'));const start=btn('Practice this Section',()=>{const [storyId,sectionId]=select.value.split('|');const found=sections.find(row=>row.storyId===storyId&&row.id===sectionId);if(found){startPaperStoryPractice(storyId,sectionId);if(data.paperStoryPractice&&!data.paperStoryPractice.finishedAt){data.paperStoryPractice.paperReadAcknowledged=acknowledge.checked;save();render();}}} ,'btn primary');const update=()=>{const selected=sections.find(row=>`${row.storyId}|${row.id}`===select.value)||sections[0];details.textContent=`可用练习：词汇 ${selected.availability.vocabulary} · Cloze ${selected.availability.cloze} · Grammar ${selected.availability.grammar} · 理解 ${selected.availability.comprehension} · 口语短语 ${selected.availability.spokenPhrases}/10 · 延后短语 ${selected.availability.deferredPhrases}`;const deferredRows=(selected.spokenPhrases||[]).filter(row=>!row.practiceEligible);deferred.textContent=deferredRows.length?`ARCHIVED / NOT STUDIED：${deferredRows.map(row=>row.prompt||row.referenceAnswer||row.id).join(' · ')}`:'没有延后的口语短语。';};select.addEventListener('change',update);update();box.append(field('Story / Section',select),details,deferred,label,lines(start));return box;
}
function renderPaperStoryPractice(){
  const session=data.paperStoryPractice;if(!session){setPage('home');return;}
  const readingSection=currentPaperStorySection(),task=storyCurrentTask();
  if(!readingSection||!task){if(session.finishedAt){app.append(el('div','纸上故事练习 · COMPLETED','eyebrow'),h('h1','本次故事练习已完成'),p('Battle Report 已保留原始答案、录音和 K/V/N。','subtle'),btn('Back Home',()=>setPage('home'),'btn primary'));return;}notify('故事 Section 状态无法恢复；已有数据未清除。');setPage('home');return;}
  const box=section('paper-story-practice');
  box.append(el('div','纸上故事练习 · PAPER-FIRST','eyebrow'),h('h1',`${readingSection.storyTitle} · ${readingSection.title}`),p('纸上阅读已经完成后，直接进行练习。网页不重复显示故事正文，也不记录纸上阅读时长。','subtle'));
  const paper=el('input');paper.type='checkbox';paper.checked=Boolean(session.paperReadAcknowledged);paper.addEventListener('change',()=>{session.paperReadAcknowledged=paper.checked;save();});const paperLabel=el('label');paperLabel.append(paper,el('span','我已在纸上阅读本 Section（自我报告）'));box.append(paperLabel,p(`第 ${session.index+1} / ${session.tasks.length} 项 · ${storyTaskLabel(task.type)}`,'tiny'));
  if(readingSection.storyText){
    const storyReader=el('details','','secondary-modes-drawer story-inline-reader');
    storyReader.append(el('summary','📖 站内展开本节故事正文（点击加粗目标词可查词 · 支持 Gemini 朗读）'));
    const bodyWrap=div('reading-article');
    readingParagraphs(readingSection.storyText).forEach(para=>bodyWrap.append(renderMarkedParagraph(para,[])));
    storyReader.append(bodyWrap,speechControls(readingSection.storyText,splitSpeechSegments(readingSection.storyText),{useGemini:true}));
    box.append(storyReader);
  }
  const prompt=section('panel');storyPromptPanel(prompt,task,session);
  if(session.referenceVisible){
    const row=session.attempts.at(-1);
    prompt.append(p(`Your first response: ${row?.firstAnswer||'（audio response saved locally）'}`,'small-block'),p(`Reference: ${storyReference(task)}`,'story-reference'));
    if(task.storyBeats?.length)prompt.append(p(`Story beats: ${task.storyBeats.join(' · ')}`,'hint'));
    if(task.type==='writing')prompt.append(p(`Original word count: ${(row?.firstAnswer||'').trim().split(/\s+/).filter(Boolean).length}`,'tiny'));
    if(row?.firstAnswer){
      const isGram=task.type==='grammar';
      const isSpk=['speaking','retelling','spoken_phrase'].includes(task.type);
      prompt.append(renderAiReplyWidget(
        isGram?'🤖 AI 语法专项批改（规则 + 平行例句）':isSpk?'🤖 AI 口语 / 复述教练点评':'🤖 AI 导师逐句精批与升级',
        ()=>isGram?askAiCheckGrammar({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:storyReference(task)}):isSpk?askAiSpeakingDemoCoach({prompt:task.prompt,userTranscript:row.firstAnswer}):askAiCritiqueOutput({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:storyReference(task)}),
        reply=>{row.aiCritique=reply;save();},
        row.aiCritique||''
      ));
    }
    prompt.append(h('h3','Rate Your Recall'),lines(...[['K','本次掌握','k'],['V','模糊','v'],['N','不会','n']].map(([rating,label,cls])=>btn(`${rating} · ${label}`,()=>ratePaperStory(rating),`btn ${cls}`))));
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
  box.append(el('div','站内微课 · MICRO LESSONS','eyebrow'),h('h2',`发音与词根微课（${doneCount}/${lessons.length} 已完成）`),p('已把 YouTube / NotebookLM 精华直接装进网站，点击即可听示范发音并做小测。','subtle'));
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
        qBox.append(p(`小测：${q.prompt}`,'tiny'));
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
              notify(ok?`✓ 正确！${q.explanation||''}`:`再试试看！${q.explanation||''}`);
              render();
            },cls);
          }));
          qBox.append(opts);
          if(ans)qBox.append(p(ans.correct?`✓ 已答对：${q.explanation||'很稳！'}`:`提示：${q.explanation||'再对照上方规则试一次。'}`,ans.correct?'success tiny':'hint tiny'));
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
    const cond=restored.preservePromptedFlag?'（保留已看提示/答案标记）':'（独立作答条件）';
    box.append(p(`上次停在：${restored.page} ${restored.draftText?'· 含未提交草稿':''} ${cond}`,'subtle'));
    box.append(btn('Resume Exact Spot',()=>setPage(restored.page),'btn primary'));
  }
  if(data.dailyPack){
    const sliceRow=lines();
    [5,15,30].forEach(mins=>{
      sliceRow.append(btn(`${mins} min`,()=>{
        const slice=buildTimeSlicedContinuation({packId:data.dailyPack.packId,remainingItems:todayPackItems(),availableMinutes:mins});
        if(!slice.selectedIds.length){notify('当前包已没有待练词句。');return;}
        notify(`已按当前包切出 ${mins} 分钟自然收尾段（${slice.selectedCount} 项，不拆新包）`);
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
    lifeDetails.append(p(`最近任务：${latest.scenarioTitle}（仅作用户自述，不自动生成 K/V/N）`,'tiny'));
  }
  box.append(lifeDetails);
  return box;
}
function renderV19ToolsInMore(){
  const v=getV19State();
  const box=section('v19-more-tools');
  box.append(el('div','离线、存储与备份安全','study-section-label'),h('h2','出门离线与数据体检'));
  // #20 Offline readiness
  const offline=auditPackOfflineReadiness({pack:data.dailyPack,cachedAudioKeys:[]});
  box.append(p(`离线出门检查：当前包正文${offline.hasPackTextOffline?'已就绪':'未导入'} · 文本项 ${offline.textItemCount} 条 · 阅读 ${offline.readingCount} 篇 · 缺失参考音频 ${offline.missingAudioCount} 条`,'subtle'));
  // #23 Storage breakdown
  const rawBytes=new Blob([JSON.stringify(data||{})]).size;
  const storage=computeStorageBreakdown({podcastCacheBytes:0,referenceAudioBytes:0,userRecordingsBytes:0,draftsAndReportsBytes:rawBytes});
  box.append(p(`存储明细：不可替代个人战报/草稿约 ${Math.max(1,Math.round(storage.irreplaceable.subtotalBytes/1024))} KB；可重下缓存与个人录音分离管理。`,'tiny'));
  // #21 & #19 Accessibility & One-hand & #24 AI preview toggles
  const toggles=lines(
    btn(v.prefs.largeText?'✓ 大字号无障碍已开':'开启大字号无障碍',()=>{v.prefs.largeText=!v.prefs.largeText;applyV19AccessibilityPrefs();save();render();},'btn ghost'),
    btn(v.prefs.oneHandMode?'✓ 通勤单手大触控已开':'开启通勤单手大触控',()=>{v.prefs.oneHandMode=!v.prefs.oneHandMode;applyV19AccessibilityPrefs();save();render();},'btn ghost'),
    btn(v.prefs.aiOutboundPreview?'✓ AI外发前预览已开':'开启AI外发前预览',()=>{v.prefs.aiOutboundPreview=!v.prefs.aiOutboundPreview;save();render();},'btn ghost')
  );
  box.append(toggles);
  // #22 Isolated backup dry-run
  const dryBtn=btn('Dry-Run Backup Restore',()=>{
    const preview=dryRunBackupRestore(data,data);
    notify(`隔离预演完成（未改动实时数据）：可找回战报 ${preview.recoverable.totalBackupReports} 份，冲突 ${preview.conflicts.length} 项`);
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
  box.append(el('div','本周证据回顾与导出体检','study-section-label'),h('h3',review.actionQuestion));
  if(review.failedAfterContextChange?.length){
    review.failedAfterContextChange.slice(0,3).forEach((item,idx)=>{
      box.append(p(`${idx+1}. ${item.target}（${item.source}）· 原答：${item.originalAnswer||'—'} → 换场景：${item.newContextAnswer||'—'}`,'tiny'));
    });
  }else{
    box.append(p('本周换场景表达：尚未复测或暂无失误记录。','tiny'));
  }
  box.append(p(`信心诊断：猜对 ${conf.guessedCorrectCount} 题 · 确信却答错 ${conf.highConfidenceErrorCount} 题 · 待复核争议 ${health.pendingDisputes} 条`,'subtle'));
  if(health.warnings.length)box.append(p(`导出前提醒：${health.warnings.join('；')}`,'hint'));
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
        notify('⚡ 已切至「10分钟保底版」：触控词汇自动按 15 题小段收口，先保底不断档！');
      } else {
        vocabBatchTargetCount = 0;
        notify('🔥 已切至「25分钟标准精修」：完整 7 步全链路模式。');
      }
      if (save()) render();
    }, mode === m.id ? 'btn primary small-btn' : 'btn ghost small-btn')),
    btn(quiet ? '🤫 Quiet: On' : '🤫 Quiet: Off', () => {
      data.settings.quietCommuteMode = !quiet;
      if (data.settings.quietCommuteMode) stopSpeech();
      notify(data.settings.quietCommuteMode ? '🤫 已开启地铁/静音模式：暂停自动播音，口语题可切文字或晚点开口。' : '🔊 已恢复正常有声模式。');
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
    if (item.cue) box.append(p(`释义：${item.cue}`, 'subtle'));
    if (item.sentence) box.append(p(`原句：${item.sentence}`, 'hint'));
    box.append(lines(
      btn('✓ Got It', () => { warmupDoneIds.add(item.id); warmupRevealed = false; render(); }, 'btn primary small-btn'),
      btn('✗ Fuzzy — Review Later', () => { warmupDoneIds.add(item.id); warmupRevealed = false; notify(`已留意「${item.word}」，今日输出时尽量用上它！`); render(); }, 'btn secondary small-btn'),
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
  titleRow.append(el('span', '🎯 今日任务词 · 用进输出即点亮（口语说了可手动点勾）', 'eyebrow'), statusEl);
  const chipsRow = div('mission-chips-row');

  const refresh = () => {
    const val = inputEl ? String(inputEl.value || '') : '';
    const res = detectActivatedMissionWords(val, missionWords, missionManualChecked[scopeKey]);
    statusEl.textContent = `已激活 ${res.activatedCount} / ${res.total}`;
    chipsRow.replaceChildren();
    for (const mw of [...res.activated, ...res.remaining]) {
      const chip = el('button', `${mw.activated ? '✓ ' : ''}${mw.word}`, `badge mission-word-chip${mw.activated ? ' is-activated' : ''}`);
      chip.type = 'button';
      chip.title = `${mw.source}${mw.cue ? ` · ${mw.cue}` : ''}（点一下手动打卡）`;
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
    el('span', '🌙 60 秒课末混测 · PRE-SLEEP EXIT TICKET', 'eyebrow'),
    el('span', `${items.length - remaining.length} / ${items.length} 完成`, 'tiny')
  );
  box.append(head);
  if (!remaining.length) {
    box.append(
      p('✅ 课末交错混测已全部巩固！睡前记忆边界已锁牢，现在可以安心导出战报了。', 'tiny'),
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
      p(`参考核心：${cur.answer}`, 'subtle'),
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
  const heroActions=lines(btn(homeUx.primaryLabel,()=>{if(data.dailyPack)startDailyJourney();else if(s.due)startSession('mixed',{scope:'due'});else if(s.newItems)startSession('mixed',{scope:'new'});else startSession('mixed');},'btn primary home-primary'),btn('🎧 Pocket Radio',()=>{radioOpen=true;refreshRadioTracks();render();},'btn secondary radio-launch-btn'),btn((resolveActiveCompanionModule(data)?.homeLabel||'📄 Paper Companion'),()=>{setPage('companion');},'btn secondary radio-launch-btn companion-launch-btn'),data.packItems?btn('Manage Packs',()=>setPage('library'),'btn ghost'):btn("Import Today's Pack",()=>setPage('library'),'btn ghost'));
  heroActions.classList.add('home-hero-actions');
  if(s.unallocatedActiveMs>0)summary.append(p('历史跨日累计时间中有每日分配未知的部分；不会计入今天。','tiny'));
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
  const _weekDaysV21=[];
  let _activeDays7Real=0;
  for(let d=6;d>=0;d--){
    const dt=new Date(todayBase.getTime()-d*86400000);
    const dk=dateKeyInTimeZone(dt);
    const rec=_actMap.get(dk)||{ms:0,events:0};
    const mins=Math.max(Math.round(summarizeSessionTime(data.sessions||[],dk,dk).knownMs/60000),Math.round(rec.ms/60000),rec.events>0?1:0);
    if(mins>0)_activeDays7Real++;
    _weekDaysV21.push({dateKey:dk,mins,label:d===0?'Today':dk.slice(8),today:d===0});
  }
  const _totalDays=Math.max(_activeDays7Real,_allDays.size);
  let _streak=0;
  for(let k=0;k<3650;k++){const dk=dateKeyInTimeZone(new Date(todayBase.getTime()-k*86400000));if(_allDays.has(dk))_streak++;else if(k>0)break;}
  weekWrap.append(el('span',`${_totalDays} total days · ${_streak}-day streak · Last 7d ${_activeDays7Real}/7`,'tiny'),weekStrip);
  const _ringsWidget=createHomeRingsWidget(computeHomeRingMetrics(data,s,dateKeyInTimeZone),_weekDaysV21,{streak:_streak,totalDays:_totalDays});
  hero.append(heroVisual,heroCopy,_ringsWidget||weekWrap,summary,heroActions);
  if(homeUx.draftPreview)hero.append(p(homeUx.draftPreview,'tiny subtle'));
  if(homeUx.lastLeaveReceipt)hero.append(p(`🧾 ${homeUx.lastLeaveReceipt}`,'tiny'));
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
    const b=el('button','','mode-card feature-card');b.append(el('div',icon,'mode-icon'),h('strong',name),el('span',english,'mode-english'),el('span',description));b.addEventListener('click',()=>mode==='speech'?setPage('speech'):mode==='complexLab'?setPage('complexLab'):mode==='reading'?setPage('reading'):startSession(mode==='sentences'?'sentences':'words',name==='Listening'?{scope:'listening',sentenceStyle:'listening'}:{sentenceStyle:'cloze'}));modes.append(b);
  }
  const commute=el('button','','mode-card feature-card');commute.append(el('div','⚡','mode-icon'),h('strong','5-Min Commute Sprint'),el('span','Quick Drill','mode-english'),el('span','Drill your 5 most urgent words + 2 sentences on the go.'));commute.addEventListener('click',()=>{const q=buildCommuteSprintQueue(data.items||[]);if(!q.length){notify('当前没有可冲刺的词句卡片。');return;}startSession('mixed',{scope:'commute',queue:q,dueGoal:5});});modes.append(commute);
  const mvdBtn=el('button','','mode-card feature-card');mvdBtn.append(el('div','🌿','mode-icon'),h('strong','Busy-Day 5-Word MVD'),el('span','Streak Saver','mode-english'),el('span','Protect your streak with 5 high-priority words.'));mvdBtn.addEventListener('click',()=>{const q=pickBusyDayMvdQueue(data.items||[],5,new Date());if(!q.length){notify('当前没有可练习的卡片。');return;}startSession('mixed',{scope:'commute',queue:q,dueGoal:5});});modes.append(mvdBtn);
  const difficult=el('button','','mode-card feature-card');difficult.append(el('div','!','mode-icon'),h('strong','Weak Items'),el('span','Targeted Repair','mode-english'),el('span','Focus on cards marked fuzzy or missed.'));difficult.addEventListener('click',()=>startSession('words',{scope:'difficult'}));modes.append(difficult);modeDrawer.append(modes);app.append(modeDrawer);
  const homeSecondaryNodes=[];
  const backupCheck=evaluateBackupFreshness(data.settings||{},(data.items||[]).length,(data.attempts||[]).length,new Date());if(backupCheck.needsReminder){const bk=section('backup-freshness-strip');bk.append(el('span',`🛡️ ${backupCheck.message}`,'tiny'),btn('Export Backup',exportBackup,'btn secondary small-btn'));homeSecondaryNodes.push(bk);}
  const p0BridgePanel=createDualChannelBridgePanel(data,{onImportJson:payload=>{if(payload?.__parseError){notify(`双端 JSON 解析失败：${payload.__parseError}`);return;}try{const res=importDualChannelBridgePayload(data,payload);if(save()){notify(`双端联动已同步：新增 ${res.added} 条，更新 ${res.updated} 条（共 ${res.total} 条，纸网互不压制）。`);render();}}catch(err){notify(`双端 JSON 校验失败：${err.message}`);}},onCopyStreamA:async()=>{const md=formatStreamAQueueMarkdown(data);try{await navigator.clipboard.writeText(md);notify('今晚 Stream A 清单已复制。');}catch{showHandoffCopyFallback(md);}},onExportStreamA:()=>{const payload={exported_at:new Date().toISOString(),stream_a_queue:getStreamAQueue(data)};download(`yandao-stream-a-queue-${shanghaiDateStamp()}.json`,JSON.stringify(payload,null,2),'application/json');notify('已导出 Stream A 队列 JSON。');},onClearStreamA:()=>{clearStreamAQueue(data);if(save()){notify('已清空今晚 Stream A 队列。');render();}}});
  if(p0BridgePanel){const p1Contrast=createContrastFlashcardWidget(data,{onSpeak:txt=>speakEnglish(txt)});if(p1Contrast)p0BridgePanel.append(p1Contrast);homeSecondaryNodes.push(p0BridgePanel);}
  const homeMoreDrawer=createCleanMoreDrawer('⋯ More Tools & Paper Bridge',homeSecondaryNodes,{open:false});if(homeMoreDrawer)app.append(homeMoreDrawer);
  try {
    const streamADrawer = createStreamAQueueDrawerCard(data, {
      onRemove: id => { data.streamAQueue = (data.streamAQueue || []).filter(x => x && x.id !== id); if (save()) { notify('已从今晚 Stream A 队列移除。'); render(); } },
      onCopy: async () => { const md = formatStreamAQueueMarkdown(data); try { await navigator.clipboard.writeText(md); notify('今晚 Stream A 清单已复制。'); } catch { showHandoffCopyFallback(md); } },
      onExport: () => { const payload = { exported_at: new Date().toISOString(), stream_a_queue: getStreamAQueue(data) }; download(`yandao-stream-a-queue-${shanghaiDateStamp()}.json`, JSON.stringify(payload, null, 2), 'application/json'); notify('已导出 Stream A 队列 JSON。'); },
      onClear: () => { const n = clearStreamAQueue(data); if (save()) { notify(`已一键清空今晚 Stream A 队列（${n} 项）。`); render(); } }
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
  const trainingVisual=div('training-visual-strip');trainingVisual.append(visualFrame(visualAsset('02')));app.append(trainingVisual,el('div','学习训练 · TRAINING','eyebrow'),h('h1',"Today's Training"),p('先处理到期内容，再学习新卡片。你也可以只练指定学习包。','lead'));
  if(data.dailyPack){const overview=renderDailyOverview();if(overview)app.append(overview);app.append(journeyPanel());}
  const queue=section('training-queue');queue.append(h('h2',"Today's Queue"),p(`到期 ${s.due} · 新内容 ${s.newItems} · 薄弱 ${s.weak} · 实际训练 ${s.todayMinutes} 分钟`,'subtle'),lines(btn('Start Daily Practice',()=>{if(s.due)startSession('mixed',{scope:'due'});else if(s.newItems)startSession('mixed',{scope:'new'});else startSession('mixed');},'btn primary'),btn('Due Review Only',()=>startSession('mixed',{scope:'due'}),'btn secondary',!s.due)));app.append(queue);
  const grid=div('feature-grid training-grid');for(const [title,desc,mode,scope,cls] of [['学习新内容','首次接触的新卡片会先进入学习阶段。','mixed','new','primary'],['复习已学内容','只练已经到期的历史项目。','mixed','due','secondary'],['自由炼词','单词、词块和搭配。','words',undefined,''],['自由炼句','句子填空或整句回忆。','sentences',undefined,''],['困难词专项','集中处理薄弱项目。','words','difficult','']]){const b=el('button','','mode-card feature-card '+cls);b.append(el('div',title==='自由炼词'?'Aa':title==='自由炼句'?'“ ”':title==='困难词专项'?'!':'✦','mode-icon'),h('strong',title),el('span',desc));b.addEventListener('click',()=>startSession(mode,scope?{scope}:{}));grid.append(b);}const retrieval=el('button','','mode-card feature-card secondary');retrieval.append(el('div','↻','mode-icon'),h('strong','Quick Retrieval'),el('span','只呈现一题真实弱项；先独立回答，再选择提示。'));retrieval.addEventListener('click',()=>setPage('transferHub'));grid.append(retrieval);app.append(grid);
  if(data.dailyPack){const pack=todayPackItems();const panel=section('daily-pack-panel');panel.append(el('div','今日学习包','eyebrow'),h('h2',data.dailyPack.title||'今日学习包'),p(`${pack.length} 项 · ${data.dailyPack.source||'中央仙窍英语资料库'}`,'subtle'),lines(btn("Today's Words Only",()=>startSession('words',{scope:'today'}),'btn'),btn("Today's Sentences Only",()=>startSession('sentences',{scope:'today'}),'btn'),btn('Mixed Daily Practice',()=>startSession('mixed',{scope:'today'}),'btn primary')));app.append(panel);}
}
function sourceHref(meta){const safe=safeSourceUrl(meta?.sourceUrl);if(meta?.youtubeVideoId){const base=safe||`https://www.youtube.com/watch?v=${encodeURIComponent(meta.youtubeVideoId)}`;try{const url=new URL(base);if(meta.youtubeStartSeconds!==null&&meta.youtubeStartSeconds!==undefined)url.searchParams.set('t',String(Math.max(0,Math.floor(Number(meta.youtubeStartSeconds)||0))));return url.toString();}catch{return null;}}return safe;}
function sourcePanel(raw,label='查看原始来源'){
  const meta=normalizeSourceMeta(raw||{});if(!meta.sourceName&&!meta.sourceId&&!meta.sourceUrl&&!meta.sourceLocator&&!meta.learningGoal)return null;
  const box=div('source-trace');box.append(el('span','来源回链 · SOURCE TRACE','eyebrow'));
  const name=meta.sourceName||meta.sourceType||'本地材料';const details=[name,meta.sourceId,meta.sourceLocator,meta.sourceDate].filter(Boolean).join(' · ');box.append(p(details,'tiny'));
  if(meta.learningGoal)box.append(p(`学习目标：${meta.learningGoal}`,'tiny'));
  const rawUrl=raw?.sourceUrl||raw?.source_url||'';const href=(!rawUrl||safeSourceUrl(rawUrl))?sourceHref(meta):null;if(href){const link=el('a',label,'source-link');link.href=href;link.target='_blank';link.rel='noopener noreferrer';box.append(link);}else if(rawUrl)box.append(p('链接未通过安全校验，仅显示来源文字。','tiny'));
  return box;
}
function inferredWeaknesses(){
  const rows=[...(data.weaknesses||[])];
  for(const item of data.items){const history=data.attempts.filter(attempt=>attempt.itemId===item.id);const hasError=item.status==='N'||item.status==='V'||history.some(attempt=>attempt.status==='N');if(!hasError)continue;const target=item.target||item.text||'';rows.push(makeWeakness({id:`weakness:item:${item.id}`,sourceType:item.sourceType||'practice',sourceId:item.sourceId||item.packId||item.id,sourceItemId:item.id,sourceName:item.source||'网站训练',sourceUrl:item.sourceUrl,sourceLocator:item.sourceLocator,targetExpression:target,skillType:item.skillType||'Unclassified',evidenceType:'real_error',retrievalStatus:item.status==='N'?'LEARNING':'PROMPTED',contexts:[{id:`item:${item.id}:transfer`,prompt:`Create a new English sentence using “${target}” in a different situation.`,referenceAnswer:item.example||item.text,hints:['Change the person, place or purpose.'],source:item}]}));}
  for(const task of transferTasks()){const source=normalizeSourceMeta(task);rows.push(makeWeakness({id:`weakness:transfer:${task.id}`,...source,targetExpression:task.targetExpression||task.target_expression||'',skillType:task.skillType||task.skill_type||'Transfer / Application',evidenceType:'pack_transfer',retrievalStatus:'UNTESTED',taskType:task.taskType||task.task_type||'general_transfer',contexts:task.contexts?.length?task.contexts:[{id:`${task.id}:context-1`,prompt:task.prompt,referenceAnswer:task.referenceAnswer,hints:task.hints,source:task}]}));}
  return mergeWeaknesses([],rows);
}
function transferGroups(){const rows=inferredWeaknesses(),attempts=data.transferAttempts||[],now=Date.now();return {errors:rows.filter(row=>row.evidenceType==='real_error'||row.retrievalStatus==='LEARNING'),pending:rows.filter(row=>row.retrievalStatus==='UNTESTED'&&!row.nextReviewAt),due:rows.filter(row=>row.nextReviewAt&&new Date(row.nextReviewAt).getTime()<=now||row.retrievalStatus==='REVIEW_DUE'),all:rows,attempts};}
function renderTransferHub(){
  const groups=transferGroups();
  app.append(el('div','训练 · TRANSFER & MASTERY','eyebrow'),h('h1','Transfer Output Studio'),p('把真实错误、待验证知识和到期迁移分开处理。先独立输出，再按需提示、纠错和换情境复测。','lead'));
  const intro=section('transfer-room-card');
  intro.append(h('h2','Transfer & Mastery'),p('这里不会把读过的材料自动算成掌握，也不会把参考答案当成独立成功。录音只保存在本机 IndexedDB，文字证据仍留在学习记录中。','subtle'),lines(btn('Back to Practice',()=>setPage('training'),'btn ghost')));
  app.append(intro);
  for(const [key,title,desc] of [['errors','真实错误','来自实际 N/V、答错或用户确认的弱项。'],['pending','待验证知识','已经有来源或练习材料，但尚未完成独立迁移。'],['due','到期迁移','之前测试过，现在按现有复习节奏再次换情境。']]){
    const box=section('transfer-group');
    box.append(h('h2',title),p(`${desc} · ${groups[key].length} 项`,'subtle'));
    if(!groups[key].length) box.append(p('目前没有可显示的项目。','empty'));
    else {
      const list=el('ul','','list');
      groups[key].slice(0,30).forEach(row=>{
        const li=el('li');const info=div();
        info.append(el('div',row.targetExpression||'开放式表达','item-title'),el('div',`${row.skillType} · ${row.sourceName||row.sourceType||'未知来源'} · ${row.retrievalStatus}`,'item-sub'));
        const side=div('head-actions');side.append(btn('Start Transfer',()=>startWeaknessTransfer(row),'btn primary'));li.append(info,side);list.append(li);
      });
      box.append(list);
    }
    app.append(box);
  }
}
function startWeaknessTransfer(weakness){const contextIndex=0;data.activeTransfer={id:`transfer-session:${Date.now()}`,weaknessId:weakness.id,contextIndex,state:'input',draft:'',hintLevel:0,hintEvents:[],startedAt:new Date().toISOString(),attemptId:null};if(save()){page='transferPractice';render();}}
function activeWeaknessTransfer(){const state=data.activeTransfer;if(!state)return null;const weakness=inferredWeaknesses().find(row=>row.id===state.weaknessId);const context=weakness?.contexts?.[Number(state.contextIndex)||0];return weakness&&context?{state,weakness,context}:null;}
function transferHintText(context,weakness,level){const hints=context.hints||[];if(level<=0)return '';if(level<=hints.length)return hints[level-1];if(level===hints.length+1&&weakness.targetExpression)return `目标表达：${weakness.targetExpression}`;return '改变人物、时间或目的，用自己的英文重新组织。';}
let recordingController=null;
let activeLocalAudioUrl=null;
function stopLocalAudio(){if(activeLocalAudioUrl){try{URL.revokeObjectURL(activeLocalAudioUrl);}catch{}activeLocalAudioUrl=null;}if(activeLocalAudio){try{activeLocalAudio.pause();activeLocalAudio.onended=null;activeLocalAudio.onerror=null;}catch{}activeLocalAudio=null;}}
function playReferenceAudio(url,text=''){const safe=safeAudioUrl(url);if(!safe){speakEnglish(text);return;}stopSpeech();stopActiveAudio();stopLocalAudio();const audio=new Audio(safe);activeLocalAudio=audio;audio.onended=()=>{if(activeLocalAudio===audio)activeLocalAudio=null;};audio.onerror=()=>{if(activeLocalAudio===audio)activeLocalAudio=null;notify('参考音频加载失败；可以使用设备朗读继续练习。');};audio.play().catch(()=>notify('参考音频需要点击播放后才能开始。'));}
function recordingPanelKey(meta){return JSON.stringify([meta.weaknessId||'',meta.taskId||'',meta.attemptId||'',meta.role||'']);}
function activeRecordingPanel(meta){const key=recordingPanelKey(meta);return Array.from(app.querySelectorAll('.recording-panel')).find(panel=>panel.dataset.recordingKey===key)||null;}
function refreshRecordingPanel(meta){const panel=activeRecordingPanel(meta);if(panel)panel.replaceWith(renderRecordingControls(meta));}
function renderRecordingControls(meta){const panel=section('recording-panel');panel.dataset.recordingKey=recordingPanelKey(meta);panel.append(h('h3',meta.followAlong?'跟读录音':'口语录音','question-label'));const capability=recordingCapability();if(!capability.supported){panel.append(p(`${capability.reason} iPhone 可在设置 → Safari → 麦克风中重新允许；你也可以继续使用文字输入。`,'hint'));return panel;}if(meta.followAlong)panel.append(lines(btn(meta.audioUrl?'听参考音频':'听设备参考朗读',()=>meta.audioUrl?playReferenceAudio(meta.audioUrl,meta.text):speakEnglish(meta.text),'btn secondary'),btn('停止播放',()=>{stopSpeech();stopActiveAudio();stopLocalAudio();},'btn ghost')));const row=lines();const active=recordingController?.meta?.weaknessId===meta.weaknessId&&recordingController?.meta?.attemptId===meta.attemptId&&recordingController?.meta?.role===meta.role;if(active){const status=el('span','录音中 · 00:00','tiny');const timer=setInterval(()=>{if(!status.isConnected||!recordingController||recordingController.meta.attemptId!==meta.attemptId){clearInterval(timer);return;}status.textContent=`录音中 · ${fmtTime(Date.now()-recordingController.startedAt)}`;},250);row.append(btn('Stop Recording',stopActiveRecording,'btn danger'),status);}else row.append(btn(meta.role==='retry'?'Re-record':meta.followAlong?'Record Shadowing':'Start Recording',()=>startActiveRecording(meta),'btn secondary'));panel.append(row);const list=div('recording-list');panel.append(list);listRecordings({weaknessId:meta.weaknessId,taskId:meta.taskId}).then(rows=>{const origRow=rows.find(item=>item.role==='original');const retryRow=rows.find(item=>item.role==='retry');if(origRow&&retryRow){const cmpBar=div('recording-row');cmpBar.append(btn('▶ 听我的初答',()=>playLocalRecording(origRow.id),'btn secondary small-btn'),btn('▶ 听我的重答',()=>playLocalRecording(retryRow.id),'btn secondary small-btn'),btn('🔁 Play Both (0.5s Gap)',()=>playSequentialLocalRecordings([origRow.id,retryRow.id],500),'btn primary small-btn'));list.append(cmpBar);}rows.filter(item=>item.role===meta.role).forEach(item=>{const line=div('recording-row');const short=item.durationMs>0&&item.durationMs<5000?' · 可能不完整':'';line.append(el('span',`${item.role==='retry'?'我的重答':'我的初答'} · ${fmtTime(item.durationMs||0)}${short}`,'tiny'),btn(item.role==='retry'?'听我的重答':'听我的初答',()=>playLocalRecording(item.id),'btn ghost'),btn('导出',()=>exportLocalRecording(item.id),'btn ghost'));list.append(line);});}).catch(()=>{list.append(p('录音记录暂时不可读取，文字训练不受影响。','tiny'));});return panel;}
async function playSequentialLocalRecordings(ids=[],gapMs=500){for(let idx=0;idx<ids.length;idx++){const row=await getRecording(ids[idx]).catch(()=>null);if(!row?.blob)continue;await new Promise(resolve=>{stopSpeech();stopActiveAudio();stopLocalAudio();const url=URL.createObjectURL(row.blob);const audio=new Audio(url);activeLocalAudio=audio;const done=()=>{URL.revokeObjectURL(url);if(activeLocalAudio===audio)activeLocalAudio=null;resolve();};audio.onended=done;audio.onerror=done;audio.play().catch(done);});if(idx<ids.length-1)await new Promise(r=>setTimeout(r,gapMs));}}
async function startActiveRecording(meta){const capability=recordingCapability();if(!capability.supported)return notify('当前浏览器不支持录音，已保留文字训练。');stopSpeech();stopActiveAudio();stopLocalAudio();if (typeof clearRadioRepeat3 === 'function') clearRadioRepeat3();if(typeof stopAllRadioPlayback==='function')stopAllRadioPlayback();try{if(typeof navigator!=='undefined'&&navigator.audioSession){navigator.audioSession.type='play-and-record';}}catch{}try{const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});if(!activeRecordingPanel(meta)){stream.getTracks().forEach(track=>track.stop());return;}let recorder;let chosenMime=capability.mimeType||'';try{recorder=chosenMime?new MediaRecorder(stream,{mimeType:chosenMime}):new MediaRecorder(stream);}catch{chosenMime='';recorder=new MediaRecorder(stream);}const effectiveMime=recorder.mimeType||chosenMime||'audio/mp4';const chunks=[];const controller={recorder,stream,chunks,meta:{...meta,mimeType:effectiveMime},startedAt:Date.now(),renderAfterStop:true,interrupted:false,onVis:null};recordingController=controller;const tracks=stream.getAudioTracks?stream.getAudioTracks():stream.getTracks();tracks.forEach(t=>{t.onended=()=>{controller.interrupted=true;stopActiveRecording({renderAfter:false});};});controller.onVis=()=>{if(document.hidden){controller.interrupted=true;stopActiveRecording({renderAfter:false});}};document.addEventListener('visibilitychange',controller.onVis);recorder.ondataavailable=event=>{if(event.data?.size)chunks.push(event.data);};recorder.onstop=async()=>{if(controller.onVis)document.removeEventListener('visibilitychange',controller.onVis);try{const blob=new Blob(chunks,{type:recorder.mimeType||effectiveMime});if(!validRecordingBlob(blob,controller.interrupted)){notify('录音未完成或为空，请重新录制。');return;}const saved=await putRecording({...meta,mimeType:recorder.mimeType||effectiveMime,durationMs:Date.now()-controller.startedAt},blob);meta.onSaved?.(saved);notify('录音已保存在本机。');}catch(error){notify(`录音保存失败：${error.message}；文字答案仍然保留。`);}finally{stream.getTracks().forEach(track=>track.stop());try{if(typeof navigator!=='undefined'&&navigator.audioSession){navigator.audioSession.type='playback';}}catch{}if(recordingController===controller)recordingController=null;if(controller.renderAfterStop)refreshRecordingPanel(meta);}};recorder.start();refreshRecordingPanel(meta);}catch(error){try{if(typeof navigator!=='undefined'&&navigator.audioSession){navigator.audioSession.type='playback';}}catch{}notify(error?.name==='NotAllowedError'?'麦克风权限被拒绝（请在 iPhone 设置 → Safari → 麦克风 中允许），已保留文字训练。':`录音启动失败（${error?.name||'请重试或先暂停其他音频'}），已保留文字训练。`);}}
function stopActiveRecording({renderAfter=true}={}){const controller=recordingController;if(!controller?.recorder||controller.recorder.state!=='recording')return false;controller.renderAfterStop=renderAfter;if(!renderAfter)controller.interrupted=true;controller.recorder.stop();return true;}
async function playLocalRecording(id){try{const row=await getRecording(id);if(!row?.blob)return notify('找不到本地录音。');stopSpeech();stopActiveAudio();stopLocalAudio();const url=URL.createObjectURL(row.blob);const audio=new Audio(url);activeLocalAudio=audio;activeLocalAudioUrl=url;const done=()=>{if(activeLocalAudio===audio)stopLocalAudio();};audio.onended=done;audio.onerror=done;await audio.play();}catch(error){stopLocalAudio();notify(`无法播放录音：${error.message}`);}}
async function exportLocalRecording(id){try{const row=await getRecording(id);if(!row?.blob)return notify('找不到本地录音。');const fname=`english-cultivation-${row.role}-${row.createdAt.replaceAll(':','-')}.${row.mimeType.includes('mp4')?'m4a':'webm'}`;await triggerIosSafeFileExport(fname,row.blob,row.mimeType||'audio/mp4');}catch(error){notify(`无法导出录音：${error.message}`);}}
function renderTransferPractice(){
  const active=activeWeaknessTransfer();if(!active){setPage('transferHub');return;}
  const {state,weakness,context}=active;const taskType=weakness.taskType||'general_transfer';const box=section('transfer-practice');
  const title=taskType==='writing'?'Writing Practice':taskType==='grammar'?'Grammar Transformation':taskType==='speaking'||taskType==='reading_to_speaking'?'IELTS Speaking Practice':'独立表达，再换情境';
  box.append(el('div',`综合输出 · ${taskType.toUpperCase()}`,'eyebrow'),h('h1',title),p(`状态：${weakness.retrievalStatus} · ${weakness.skillType}`,'tiny'));
  const source=sourcePanel(weakness);if(source)box.append(source);
  const prompt=section('panel');prompt.append(h('h2',context.prompt));
  if(state.state==='input'){
    const hintText=transferHintText(context,weakness,state.hintLevel);if(hintText)prompt.append(p(hintText,'hint'));
    const input=textarea(state.draft,taskType==='writing'?'写作初稿（可选 80–100 词）……':taskType==='grammar'?'请先独立改写句子……':'请先用英文独立回答……');input.classList.add('answer-input');focusForMobile(input);input.addEventListener('input',()=>{state.draft=input.value;scheduleDraftSave();});
    if(taskType==='writing'){const counter=el('div',`当前字数：${state.draft.trim()?state.draft.trim().split(/\s+/).length:0} · 建议 80–100 词`,'tiny');input.addEventListener('input',()=>{counter.textContent=`当前字数：${input.value.trim()?input.value.trim().split(/\s+/).length:0} · 建议 80–100 词`;});prompt.append(counter);}
    prompt.append(field(taskType==='writing'?'写作初稿':taskType==='grammar'?'独立改写':'你的独立回答',input));
    const speaking=taskType==='speaking'||taskType==='reading_to_speaking';if(speaking)prompt.append(renderRecordingControls({weaknessId:weakness.id,taskId:context.id,attemptId:state.attemptId||state.id,role:'original'}));
    const actions=[btn(state.hintLevel?'Show Next Hint':'Need a Hint',()=>{state.hintLevel=Math.min(state.hintLevel+1,(context.hints||[]).length+2);state.hintEvents=[...(state.hintEvents||[]),{level:state.hintLevel,at:new Date().toISOString()}];save();render();},'btn ghost')];if(speaking)actions.push(btn('仅保存录音并提交初答',()=>submitWeaknessRecordingOnly(active),'btn secondary'));actions.push(btn(taskType==='writing'?'Submit Draft':'Submit Answer',()=>submitWeaknessTransfer(active,input.value),'btn primary'));prompt.append(lines(...actions));
  }else{
    const row=(data.transferAttempts||[]).find(item=>item.id===state.attemptId)||data.transferAttempts?.at(-1);
    prompt.append(p(`第一次回答：${row?.firstAnswer||'（录音初答，未转写）'}`,'small-block'),p(`参考表达：${context.referenceAnswer||'未提供'}`,'small-block'));
    if(row?.recordingOnly)prompt.append(p('录音已保存；语言质量尚未评估。','hint'));
    if(row?.rating)prompt.append(p(`本次证据：${row.evidenceType||transferEvidenceStatus(row)} · 下一次复测：${weakness.nextReviewAt?new Date(weakness.nextReviewAt).toLocaleDateString('zh-CN'):'未安排'}`,'success'));else{prompt.append(h('h3','Rate Your Recall'));const ratings=lines(...[['K','独立使用','k'],['V','仍然模糊','v'],['N','需要重新学习','n']].map(([rating,label,cls])=>{const b=el('button','','self-btn '+cls);b.append(h('strong',rating),el('small',label));b.addEventListener('click',()=>rateWeaknessTransfer(active,rating));return b;}));prompt.append(ratings);}
    if(row?.rating&&weakness.contexts.length>Number(state.contextIndex)+1)prompt.append(btn('Next Context Retest',()=>{state.contextIndex++;state.state='input';state.draft='';state.hintLevel=0;state.hintEvents=[];state.attemptId=null;save();render();},'btn primary'));else if(row?.rating)prompt.append(btn('Back to Weak List',()=>{data.activeTransfer=null;save();setPage('transferHub');},'btn primary'));
  }
  box.append(prompt,lines(btn('Pause & Weak List',()=>{save();setPage('transferHub');},'btn ghost')));app.append(box);
}
function submitWeaknessRecordingOnly(active){const {state,weakness,context}=active;const row=normalizeTransferAttempt({id:`transfer-attempt:${Date.now()}`,weaknessId:weakness.id,contextId:context.id,firstAnswer:'',hintUsed:state.hintLevel>0,hintEvents:state.hintEvents,referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:new Date().toISOString(),retryAnswer:'',rating:null,evidenceType:'voice_recording',at:new Date().toISOString(),recordingOnly:true,sourceSnapshot:normalizeSourceMeta(weakness)});data.transferAttempts=mergeTransferAttempts(data.transferAttempts||[],[row]);state.attemptId=row.id;state.state='revealed';if(save())render();}
function submitWeaknessTransfer(active,answer){const {state,weakness,context}=active;const row=normalizeTransferAttempt({id:`transfer-attempt:${Date.now()}`,weaknessId:weakness.id,contextId:context.id,firstAnswer:String(answer||''),hintUsed:state.hintLevel>0,hintEvents:state.hintEvents,referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:new Date().toISOString(),evidenceType:state.hintLevel>0?'prompted':'independent_recall',at:new Date().toISOString(),sourceSnapshot:normalizeSourceMeta(weakness)});data.transferAttempts=mergeTransferAttempts(data.transferAttempts||[],[row]);state.attemptId=row.id;state.state='revealed';if(save())render();}
function rateWeaknessTransfer(active,rating){const {state,weakness}=active;const row=(data.transferAttempts||[]).find(item=>item.id===state.attemptId);if(!row)return;row.rating=rating;row.delayed=Boolean(weakness.lastTransferAt&&Date.now()-new Date(weakness.lastTransferAt).getTime()>86400000);row.evidenceType=transferEvidenceStatus(row);const schedule=scheduleReview(rating,{intervalDays:weakness.intervalDays||0,learningStage:'review'},new Date());weakness.nextReviewAt=schedule.dueAt;weakness.lastTransferAt=new Date().toISOString();weakness.retrievalStatus=row.evidenceType;weakness.intervalDays=schedule.intervalDays;if(save())render();}

/** Explicit clipboard action only; nothing here transmits private learning material. */
function latestCentralHandoff(){
  const report=data.reports?.at(-1)||null;
  const words=collectSavedReadingWords(data.items,data.readingMarks,data.readings);
  if(!report&&!words.length)return '';
  return centralLearningHandoff({report,readingWords:words,generatedAt:new Date().toISOString()});
}
function showHandoffCopyFallback(value){
  document.getElementById('handoff-copy-dialog')?.remove();
  const overlay=div('switch-backdrop');overlay.id='handoff-copy-dialog';
  const card=section('switch-dialog');
  const input=textarea(value,'手动复制学习交接文本');input.readOnly=true;input.rows=9;
  card.append(h('h2','手动复制英语交接文本'),p('Safari 没有开放自动复制。请长按文本选择“拷贝”，再粘贴给中央仙窍。','subtle'),field('包含最新战报与阅读生词',input),lines(btn('Select All',()=>{input.focus();input.select();},'btn secondary'),btn('Close',()=>overlay.remove(),'btn ghost')));
  overlay.append(card);document.body.append(overlay);input.focus();input.select();
}
async function copyCentralLearningHandoff(){
  const value=latestCentralHandoff();
  if(!value){notify('还没有战报或阅读生词。先完成学习再进行交接。');return;}
  try{
    if(!navigator.clipboard?.writeText)throw Error('Clipboard unsupported');
    await navigator.clipboard.writeText(value);
    notify('已复制：最近一份战报＋阅读生词。返回 ChatGPT 粘贴即可。');
  }catch{showHandoffCopyFallback(value);}
}
function exportCentralLearningHandoff(){
  const value=latestCentralHandoff();
  if(!value){notify('还没有可导出的学习交接材料。');return;}
  download('central-english-handoff-'+shanghaiDateStamp()+'.md',value,'text/markdown;charset=utf-8');
  notify('已发起下载。请在 iPhone“文件”中确认文件实际保存。');
}
function latestCentralFeedback(){return buildCentralLearningFeedback({report:data.reports?.at(-1)||null,generatedAt:new Date().toISOString()});}
function centralFeedbackJSON(){const fb=latestCentralFeedback();const enriched=(fb&&typeof fb==='object')?{...fb,stream_a_queue:getStreamAQueue(data),dual_channel_bridge_summary:summarizeDualChannelTracks(data)}:fb;return JSON.stringify(enriched,null,2);}
async function copyCentralFeedback(){const value=centralFeedbackJSON();try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unsupported');await navigator.clipboard.writeText(value);notify('已复制“生成下次学习依据”反馈 JSON；不会自动同步到外部服务。');}catch{showHandoffCopyFallback(value);}}
function exportCentralFeedback(){const value=centralFeedbackJSON();const stamp=shanghaiDateStamp();download(`central-english-feedback-${stamp}.json`,value,'application/json');notify('已导出结构化反馈 JSON；请在 iPhone“文件”中确认保存。');}
function isIosStandalonePwa(){try{return Boolean((typeof navigator!=='undefined'&&navigator.standalone===true)||(typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches&&/iPad|iPhone|iPod/.test(navigator.userAgent||'')));}catch{return false;}}
async function triggerIosSafeFileExport(name,blob,mime='application/octet-stream'){if(isIosStandalonePwa()&&typeof navigator!=='undefined'&&typeof navigator.share==='function'&&typeof File==='function'){try{const file=new File([blob],name,{type:mime||blob.type||'application/octet-stream'});if(!navigator.canShare||navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return true;}}catch(err){if(err?.name==='AbortError')return true;}}const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);return false;}
function downloadBytes(name,bytes,mime='application/octet-stream'){triggerIosSafeFileExport(name,new Blob([bytes],{type:mime}),mime);}
function sourcePackForHandover(report){
  const stored=data.dailyPack?.sourcePack;
  if(!stored?.raw)return {unavailableReason:data.dailyPack?.sourcePackUnavailableReason||'原始学习包未在本次导入中保存；旧 Journey 无法安全重建原始 JSON。'};
  try{
    const bytes=new TextEncoder().encode(stored.raw),parsed=JSON.parse(stored.raw);
    if(!isSupportedSourcePackSchema(parsed?.schema_version)||!parsed?.pack_id)throw Error('原始学习包缺少 schema_version 2.0 或 pack_id。');
    if(report?.pack_id&&report.pack_id!==parsed.pack_id)throw Error('战报 pack_id 与原始学习包不一致。');
    if(data.dailyPack?.packId&&data.dailyPack.packId!==parsed.pack_id)throw Error('当前学习包 ID 与原始学习包不一致。');
    return {...stored,bytes,packId:parsed.pack_id,schemaVersion:parsed.schema_version,provenance:stored.provenance||{type:'imported_daily_pack',source:'local file'}};
  }catch(error){return {unavailableReason:`原始学习包不可安全导出：${error.message}`};}
}
function reportRecordingIds(report){const ids=new Set();for(const row of (report?.attempts||[])){for(const id of (row.recording_ids||[]))ids.add(id);}for(const row of (report?.transfer_attempts||[])){for(const id of (row.recordingIds||row.recording_ids||[]))ids.add(id);}for(const row of (report?.reading_analysis?.retelling_attempts||[])){for(const id of (row.recordingIds||row.recording_ids||[]))ids.add(id);}for(const row of (report?.comic_theater_evidence?.attempts||[])){for(const id of (row.recordingIds||row.recording_ids||[]))ids.add(id);}for(const p of Object.values(data.companionState?.progress||{})){for(const arr of Object.values(p?.recordingIds||{})){for(const id of (Array.isArray(arr)?arr:[]))ids.add(id);}}return [...ids];}

async function exportCentralHandover(includeRecordings=false){const report=reportFor();if(!report)return notify('请先完成一次训练，再导出中央交接包。');if(includeRecordings&&!confirm('录音会写入本地 ZIP 文件，不会上传。确认继续？'))return;const ids=includeRecordings?reportRecordingIds(report):[];const recordings=[];try{for(const id of ids){const row=await getRecording(id);if(!row?.blob)continue;const bytes=new Uint8Array(await row.blob.arrayBuffer());recordings.push({...row,bytes,sha256:await sha256Hex(bytes)});}const sourcePack=sourcePackForHandover(report);if(sourcePack.bytes)sourcePack.sha256=await sha256Hex(sourcePack.bytes);const feedback=JSON.parse(centralFeedbackJSON());const liveStreamA=getStreamAQueue(data);const reportWithStreamA=(report&&typeof report==='object')?{...report,stream_a_queue:liveStreamA}:report;const packageData=handoverEntries({report:reportWithStreamA,feedback,pack:data.dailyPack,sourcePack,recordings});const zip=zipStore(packageData.entries);const reread=readZipStore(zip.bytes);const manifestEntry=reread.find(entry=>entry.name==='manifest.json');if(!manifestEntry)throw Error('导出后回读失败：缺少 manifest.json。');const checked=JSON.parse(new TextDecoder().decode(manifestEntry.bytes));if(Number(checked.actual_packaged_count??0)!==recordings.filter(row=>row.bytes.length>0).length)throw Error('导出后回读失败：录音数量不一致。');if(checked.source_pack_included){const packEntry=reread.find(entry=>entry.name==='learning-pack.json');if(!packEntry)throw Error('导出后回读失败：缺少 learning-pack.json。');if(checked.source_pack_sha256!==await sha256Hex(packEntry.bytes))throw Error('导出后回读失败：原始学习包 SHA-256 不一致。');}const recStatus=describeHandoverRecordings({report,manifest:checked,includeRecordings});lastHandoverExportStatus={...recStatus,fileCount:packageData.entries.length,reportId:report.report_id||null,at:new Date().toISOString()};downloadBytes(`english-cultivation-central-handover-${report.session_id||Date.now()}.zip`,zip.bytes,'application/zip');if(recStatus.complete){notify(`中央交接包已生成（${packageData.entries.length} 个文件）：${recStatus.summaryText}。不会自动同步外部服务。`);}else{notify(`已保存现有材料（${packageData.entries.length} 个文件），录音未带齐：${recStatus.summaryText}。`);}render();}catch(error){notify(`交接包生成失败或回读失败：${error.message}；原始录音和学习记录未改变。`);}}


function renderMore(){
  app.append(el('div','我的 · MORE','eyebrow'),h('h1','资料与设置'),p('管理资料、战报与偏好设置。','lead'));
  const grid=div('feature-grid more-grid');for(const [title,desc,pageName,icon] of [['资料库','导入学习包、CSV、TXT 和 Markdown。','library','▤'],['阅读生词本','查看并复制从文章保存的单词与原句。','readingVocabulary','Aa'],['修炼战报','查看、复制和下载真实训练记录。','reports','▥'],['学习进度','查看真实分钟、趋势和 K/V/N。','progress','↗']]){const b=el('button','','mode-card feature-card');b.append(el('div',icon,'mode-icon'),h('strong',title),el('span',desc));b.addEventListener('click',()=>setPage(pageName));grid.append(b);}app.append(grid);
  const handoff=section('settings-card');
  const handoffActions=div('handoff-actions-grid');
  handoffActions.append(btn('复制最新学习证据',copyCentralLearningHandoff,'btn primary'),btn('Download Markdown',exportCentralLearningHandoff,'btn secondary'),btn('Copy Feedback',copyCentralFeedback,'btn secondary'),btn('Export JSON',exportCentralFeedback,'btn ghost'));
  handoff.append(h('h2','交接给中央仙窍'),p('整理最新战报与生词（本地复制，不会上传资料）。','subtle'),handoffActions);
  app.append(handoff);
  const settings=section('settings-card');settings.append(h('h2','数据安全与学习设置'),p('主题、朗读、提示、备份和本机录音检查。','subtle'),lines(btn('打开设置与数据安全',()=>setPage('settings'),'btn primary'),btn('Help',showGuide,'btn secondary')));app.append(settings);
}


async function exportStageCheckpointHandover(stageKey){
  const j=data.dailyJourney;
  if(!j||j.finishedAt){return exportCentralHandover(false);}
  const stage=stageKey||journeyStage()||j.completed?.at(-1)?.stage||j.steps?.[0];
  if(!stage)return notify('请先开始一个学习环节，再导出分环节战报。');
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
    appVersion:APP_VERSION
  });
  if(!report)return notify('当前环节暂无可导出的学习数据。');
  const includeRecs=(stage==='transfer'||stage==='speech'||stage==='comicTheater')&&reportRecordingIds(report).length>0;
  const ids=includeRecs?reportRecordingIds(report):[];
  const recordings=[];
  try{
    for(const id of ids){const row=await getRecording(id);if(!row?.blob)continue;const bytes=new Uint8Array(await row.blob.arrayBuffer());recordings.push({...row,bytes,sha256:await sha256Hex(bytes)});}
    const sourcePack=sourcePackForHandover(report);
    if(sourcePack.bytes)sourcePack.sha256=await sha256Hex(sourcePack.bytes);
    const feedback=JSON.parse(centralFeedbackJSON());
    feedback.report_scope='stage_checkpoint';
    feedback.checkpoint_stage=stage;
    feedback.journey_id=j.id;
    const liveStreamA=getStreamAQueue(data);
    const reportWithStreamA={...report,stream_a_queue:liveStreamA};
    const packageData=handoverEntries({report:reportWithStreamA,feedback,pack:data.dailyPack,sourcePack,recordings});
    const zip=zipStore(packageData.entries);
    const reread=readZipStore(zip.bytes);
    const manifestEntry=reread.find(entry=>entry.name==='manifest.json');
    if(!manifestEntry)throw Error('分环节交接包回读失败：缺少 manifest.json。');
    data.reports=[...(data.reports||[]).filter(r=>r.report_id!==report.report_id),reportWithStreamA];
    recordStageCheckpointExport(j,stage,reportWithStreamA);
    save();
    const label=STAGE_CHECKPOINT_LABELS[stage]||stage;
    const slug=String(stage).replace(/[^a-z0-9_-]/gi,'');
    downloadBytes(`english-cultivation-stage-${slug}-handover-${Date.now()}.zip`,zip.bytes,'application/zip');
    notify(`✅ 已导出「${label}」分环节战报 ZIP（第 #${report.checkpoint_seq} 批，${packageData.entries.length} 个文件）。可先发给 Gemini 安排复习，全部完成后终局总战报仍保留！`);
    render();
  }catch(error){
    notify(`分环节战报导出失败：${error.message}`);
  }
}
async function copyStageCheckpointMarkdown(stageKey){
  const j=data.dailyJourney;
  if(!j||j.finishedAt){return copyReport();}
  const stage=stageKey||journeyStage()||j.completed?.at(-1)?.stage||j.steps?.[0];
  if(!stage)return notify('请先开始一个学习环节，再复制分环节战报。');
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
    appVersion:APP_VERSION
  });
  if(!report)return notify('当前环节暂无可复制的学习数据。');
  const text=appendCheckpointHeaderToMarkdown(appendStreamAToBattleReport(battleReportMarkdown(report),data),report);
  data.reports=[...(data.reports||[]).filter(r=>r.report_id!==report.report_id),report];
  recordStageCheckpointExport(j,stage,report);
  save();
  const label=STAGE_CHECKPOINT_LABELS[stage]||stage;
  try{
    await navigator.clipboard.writeText(text);
    notify(`✅ 已复制「${label}」分环节文字战报（第 #${report.checkpoint_seq} 批），可直接粘贴发给 Gemini！`);
    render();
  }catch{
    const area=textarea(text,'');area.style.position='fixed';area.style.left='-9999px';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();
    if(ok){notify(`✅ 已复制「${label}」分环节文字战报！`);render();}
    else notify('复制不可用，请改用「导出 ZIP」。');
  }
}
const JOURNEY_LABELS={vocabulary:'Smart Vocab',words:'Words',spelling:'Spelling Forge',sentences:'Sentences',reading:'Reading',listening:'Listening',speech:'Speech',complexLab:'Complex Sentences',comicTheater:'Comic Theater',transfer:'Transfer Output'};
function journeyComicTheaters(){return Array.isArray(data.dailyPack?.comicTheater)?data.dailyPack.comicTheater:[];}
function moduleForItem(item){return item.module==='listening'?'listening':item.kind==='word'?'words':'sentences';}
function journeyVocabularyTasks(){return Array.isArray(data.dailyPack?.vocabularyPractice)?data.dailyPack.vocabularyPractice:[];}
function journeyStages(){
  const ids=new Set(data.dailyPack?.itemIds||[]);
  const relevant=activeItems().filter(item=>ids.has(item.id));
  const readingIds=new Set(data.dailyPack?.readingIds||[]);
  const hasReading=(data.readings||[]).some(reading=>readingIds.has(reading.id));
  const hasVocab=journeyVocabularyTasks().length>0;
  const stages=[...(hasVocab?['vocabulary']:[]),'words','reading',...(data.dailyPack?.spellingTasks?.length?['spelling']:[]),'sentences','listening'].filter(stage=>stage==='vocabulary'?hasVocab:stage==='reading'?hasReading:stage==='spelling'?true:relevant.some(item=>moduleForItem(item)===stage));
  if(journeySpeeches().length){stages.push('speech');stages.push('complexLab');}
  if(journeyComicTheaters().length)stages.push('comicTheater');
  if((data.dailyPack?.transferTasks||[]).length)stages.push('transfer');
  return stages;
}
function journeyReadings(){const ids=new Set(data.dailyPack?.readingIds||[]);return (data.readings||[]).filter(item=>ids.has(item.id));}
function journeySpeeches(){const ids=new Set(data.dailyPack?.speechIds||[]);return (data.speeches||[]).filter(item=>ids.has(item.id));}
function journeyStage(){const journey=data.dailyJourney;return journey&&!journey.finishedAt?journey.steps[journey.index]||null:null;}
function journeyElapsedMs(){
  const j=data.dailyJourney;if(!j)return 0;
  const ids=new Set(j.sessionIds||[]);
  const completed=(data.sessions||[]).filter(s=>ids.has(s.id)).reduce((sum,s)=>sum+Number(s.activeMs||0),0);
  return completed+Number(j.vocabularyMs||0)+Number(j.readingMs||0)+Number(j.speechMs||0)+Number(j.transferMs||0)+Number(j.spellingMs||0)+Number(j.complexLabMs||0)+Number(j.comicTheaterMs||0)+(data.activeSession?.journeyId===j.id?Number(data.activeSession.activeMs||0):0);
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
}
function startDailyJourney(){
  const pack=data.dailyPack;if(!pack)return setPage('library');
  if(data.activeSession&&(data.activeSession.journeyId!==data.dailyJourney?.id||data.dailyJourney?.packId!==pack.packId)){notify('请先完成或结束上一个训练，再开始新的今日综合学习。');setPage('practice');return;}
  const old=data.dailyJourney;
  if(old?.packId===pack.packId&&!old.finishedAt){ensureVocabularyInActiveJourney();save();return beginJourneyStage();}
  if(old&&!old.finishedAt&&old.packId!==pack.packId&&!confirm('上一个综合学习尚未完成。切换新学习包？已有练习记录仍保留。'))return;
  if(old?.packId===pack.packId&&old.finishedAt&&!confirm('这份学习包已经完成。确定重新开始一次综合学习？'))return;
  const steps=journeyStages();
  if(!steps.length){if(pack.storyPractice){notify('已导入纸上故事练习；请选择一个 Story / Section 开始。');return setPage('home');}notify('此学习包没有可用模块，请检查导入内容。');return setPage('library');}
  const id=`journey:${pack.packId}:${Date.now()}`;
  data.dailyJourney={id,packId:pack.packId,startedAt:new Date().toISOString(),steps,index:0,completed:[],sessionIds:[],vocabularyMs:0,vocabularyRunning:false,vocabularyLastTick:null,vocabularyIndex:0,vocabularyAttempts:[],readingMs:0,speechMs:0,speechRunning:false,speechLastTick:null,speechDoneIds:[],speechAttempts:[],readingRunning:false,readingLastTick:null,readingDoneIds:[],readingPartialIds:[],readingRecallQueue:[],readingRecallIndex:0,readingRecallAttempts:[],readingRecallStep:null,readingRecallDraft:'',spellingIndex:0,spellingAttempts:[],comicTheaterIndex:0,comicTheaterAttempts:[],comicTheaterRecordingIds:{},comicTheaterMs:0,comicTheaterActiveByDay:{},transferIndex:0,transferAttempts:[],transferRecordingIds:{},transferSkippedTaskIds:[],transferMs:0,transferRunning:false,transferLastTick:null,targetMinutes:Number(pack.recommendedMinutes||data.settings.duration)||40,finishedAt:null};
  if(!save())return;
  beginJourneyStage();
}
function accrueJourneyVocabulary(){
  const j=data.dailyJourney;if(!j||journeyStage()!=='vocabulary'||!j.vocabularyRunning)return;
  const now=Date.now();if(!document.hidden&&page==='vocabulary'){const from=j.vocabularyLastTick||now;j.vocabularyMs=(Number(j.vocabularyMs)||0)+computeSafeTickDeltaMs(from,now,5000);j.vocabularyActiveByDay=addActiveInterval(j.vocabularyActiveByDay,from,now);}
  j.vocabularyLastTick=now;
}
function pauseJourneyVocabulary(){
  const j=data.dailyJourney;if(!j||!j.vocabularyRunning)return;
  accrueJourneyVocabulary();j.vocabularyRunning=false;j.vocabularyLastTick=null;save();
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
  if(stage==='transfer'){j.transferRunning=true;j.transferLastTick=Date.now();if(save())setPage('transfer');return;}
  if(stage==='reading'){
    const pending=journeyReadings().filter(article=>!j.readingDoneIds.includes(article.id));
    if(!pending.length){j.completed.push({stage,status:'completed',count:j.readingDoneIds.length});j.index++;if(save())beginJourneyStage();return;}
    selectedReadingId=pending[0].id;
    j.readingRunning=true;j.readingLastTick=Date.now();
    if(save())setPage('reading');
    return;
  }
  if(data.activeSession){
    if(data.activeSession.journeyId===j.id){page='practice';render();return;}
    notify('请先结束其他训练，再继续今日综合学习。');setPage('practice');return;
  }
  const mode=stage==='words'?'words':'sentences',opts={scope:'journey',journeyId:j.id,journeyStage:stage,packId:j.packId,sentenceStyle:stage==='listening'?'listening':'cloze',duration:j.targetMinutes};
  const items=itemsForScope(opts);
  if(!items.length){j.completed.push({stage,status:'skipped',count:0});j.index++;if(save())beginJourneyStage();return;}
  data.activeSession=newSession(mode,opts);
  if(!save())return;
  setPage('practice');
}
function accrueJourneyReading(){
  const j=data.dailyJourney;if(!j||journeyStage()!=='reading'||!j.readingRunning)return;
  const now=Date.now();if(!document.hidden&&page==='reading'){const from=j.readingLastTick||now;j.readingMs+=computeSafeTickDeltaMs(from,now,5000);j.readingActiveByDay=addActiveInterval(j.readingActiveByDay,from,now);}
  j.readingLastTick=now;
}
function pauseJourneyReading(opts={}){
  const j=data.dailyJourney;if(!j||!j.readingRunning)return;
  accrueJourneyReading();j.readingRunning=false;j.readingLastTick=null;if(opts&&opts.userInitiated)j.readingUserPaused=true;save();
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
    const source=String(mark.originalSentence||'').trim();const escaped=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const prompt=source?source.replace(new RegExp(escaped,'i'),'_____'):'';
    rows.push({markId,readingId:article.id,word,prompt:prompt||`Use the marked word “${word}” in the original sentence.`,originalSentence:source,sourceTitle:article.title||mark.sourceTitle||'',packId:mark.packId||article.packId||null});
  }
  return rows.slice(0,5);
}
function finishReadingArticle(j,article){
  if(!j.readingDoneIds.includes(article.id))j.readingDoneIds.push(article.id);const questions=readingQuestionsFor(article),check=readingCheckState(article);if(questions.length&&check?.status!=='completed'){j.readingPartialIds=[...(j.readingPartialIds||[]).filter(id=>id!==article.id),article.id];}
  j.readingRecallQueue=[];j.readingRecallIndex=0;j.readingRecallStep=null;j.readingRecallDraft='';
  if(!save())return;
  if(readingQuestionsFor(article).length&&!readingCheckState(article))notify(`文章已完成；阅读理解还有 ${readingQuestionsFor(article).length} 题待完成，可在阅读目录继续。`);
  const pending=journeyReadings().filter(x=>!j.readingDoneIds.includes(x.id));
  if(pending.length){selectedReadingId=pending[0].id;resumeJourneyReading();return;}
  const partial=(j.readingPartialIds||[]).length>0;j.completed.push({stage:'reading',status:partial?'partial':'completed',count:j.readingDoneIds.length,partial_count:(j.readingPartialIds||[]).length});j.index++;
  if(save())beginJourneyStage();
app.append(renderV19ToolsInMore());
}
function renderReadingRecall(j,article){
  const row=j.readingRecallQueue?.[Number(j.readingRecallIndex)||0];if(!row)return null;const box=section('reading-recall-panel');box.append(el('div','阅读标记即时回忆 · READING RECALL','question-label'),h('h2',`回忆：${row.sourceTitle||article.title}`),p(`第 ${(Number(j.readingRecallIndex)||0)+1} / ${j.readingRecallQueue.length} · 原文：${row.prompt}`,'question'));
  if(j.readingRecallStep!=='revealed'){const input=textInput(j.readingRecallDraft,'请回忆英文单词或短语');input.classList.add('answer-input');focusForMobile(input);input.addEventListener('input',()=>{j.readingRecallDraft=input.value;scheduleDraftSave();});box.append(field('你的回忆',input),btn('Submit Recall',()=>{j.readingRecallDraft=input.value.trim();j.readingRecallStep='revealed';if(save())render();},'btn primary'));}
  else{
    const revealed=revealedReadingRecall(row);
    box.append(
      p(`你的回答：${j.readingRecallDraft||'（空）'}`,'small-block'),
      p(`原句补全：${revealed.sentence}`,'question'),
      p(`参考答案：${revealed.word}`,'small-block'),
      p('参考答案已显示；请根据实际回忆自评。标记本身不等于 N。','hint'),
      h('h3','Rate Your Recall'),
      lines(...[['K','会用','k'],['V','模糊','v'],['N','不会','n']].map(([rating,label,cls])=>btn(`${rating} · ${label}`,()=>{j.readingRecallAttempts=[...(j.readingRecallAttempts||[]),{id:`reading-recall:${row.markId}:${Date.now()}`,markId:row.markId,readingId:row.readingId,word:row.word,originalSentence:row.originalSentence,sourceTitle:row.sourceTitle,packId:row.packId,userAnswer:j.readingRecallDraft,rating,at:new Date().toISOString(),independent:true}];j.readingRecallIndex++;j.readingRecallDraft='';j.readingRecallStep=null;if(j.readingRecallIndex>=j.readingRecallQueue.length)finishReadingArticle(j,article);else if(save())render();},`btn ${cls}`)))
    );
  }
  return box;
}
function completeJourneyReading(){
  const j=data.dailyJourney;if(!j||journeyStage()!=='reading')return;
  const article=journeyReadings().find(x=>!j.readingDoneIds.includes(x.id));if(!article)return;
  if(!confirm('确认已经认真阅读这篇文章？此操作只记录阅读完成，不代表理解测试已经通过。'))return;
  if(j.readingRecallQueue?.length)return;
  pauseJourneyReading();const queue=readingRecallQueueFor(article);if(queue.length){j.readingRecallQueue=queue;j.readingRecallIndex=0;j.readingRecallStep='input';j.readingRecallDraft='';if(save())render();return;}
  finishReadingArticle(j,article);
}
function finishDailyJourney(){
  const j=data.dailyJourney;if(!j||j.finishedAt)return;
  const sessions=(data.sessions||[]).filter(session=>j.sessionIds.includes(session.id));
  const ids=[...new Set(j.sessionIds)];
  const attempts=data.attempts.filter(attempt=>ids.includes(attempt.sessionId));
  const activeMs=sessions.reduce((sum,item)=>sum+Number(item.activeMs||0),0)+Number(j.vocabularyMs||0)+Number(j.readingMs||0)+Number(j.speechMs||0)+Number(j.comicTheaterMs||0)+Number(j.transferMs||0);
  const endedAt=new Date().toISOString();
  const session={id:j.id,startedAt:j.startedAt,endedAt,activeMs,mode:'journey',scope:'today',packId:j.packId};
  const readingIds=new Set(journeyReadings().map(reading=>reading.id));
  const journeyTransferAttempts=journeyTransferAttemptsForReport(j);
  const report=buildBattleReport({session,attempts,items:data.items,allowedSessionIds:ids,readingMarks:journeyReadingMarksForReport(j,readingIds),readings:journeyReadings(),readingChecks:(data.readingChecks||[]).filter(check=>readingIds.has(check.readingId)),readingRetellingAttempts:(data.readingRetellingAttempts||[]).filter(row=>readingIds.has(row.readingId)),weaknesses:inferredWeaknesses(),transferAttempts:journeyTransferAttempts,comicTheaterAttempts:j.comicTheaterAttempts||[],readingRecallAttempts:j.readingRecallAttempts||[],readingCompletedIds:j.readingDoneIds||[],spellingAttempts:j.spellingAttempts||[],listeningDiagnostics:data.listeningDiagnosticAttempts||[],vocabularyTasks:journeyVocabularyTasks(),vocabularyAttempts:j.vocabularyAttempts||[],originalWordArchive:data.dailyPack?.originalWordArchive||[],radioLog:radioSessionLog,manualReviewMarks:data.manualReviewMarks||[],complexLabProgress:data.complexLabProgress||null,companionEvidence:summarizeCompanionEvidence(data),masteredVocabWords:data.masteredVocabWords||[],streamAQueue:getStreamAQueue(data),mutedWordsUntil:data.mutedWordsUntil||{},timezone:'Asia/Shanghai',appVersion:APP_VERSION});
  report.module_coverage=j.completed.map(x=>({...x,label:JOURNEY_LABELS[x.stage]||x.stage}));
  report.reading_completed=j.readingDoneIds.filter(id=>!(j.readingPartialIds||[]).includes(id)).length;
  report.reading_partial=j.readingPartialIds||[];
  report.reading_seconds=Math.round(j.readingMs/1000);
  report.speech_practice={source:'speech_chamber',audio_active_seconds:Math.round((j.speechMs||0)/1000),attempts:(j.speechAttempts||[]).map(row=>({...row,assessment:'USER_SELF_REPORT_NOT_PRONUNCIATION_SCORE'})),transfer_attempts:(data.speechTransferAttempts||[]).filter(row=>row.packId===j.packId)};
  report.active_time_by_day={};for(const row of [...sessions,{activeByDay:j.vocabularyActiveByDay},{activeByDay:j.readingActiveByDay},{activeByDay:j.speechActiveByDay},{activeByDay:j.transferActiveByDay}])for(const [day,ms] of Object.entries(row.activeByDay||{}))report.active_time_by_day[day]=(report.active_time_by_day[day]||0)+Number(ms||0);report.unallocated_active_ms=Math.max(0,activeMs-Object.values(report.active_time_by_day).reduce((a,b)=>a+b,0));
  report.target_minutes=j.targetMinutes;
  report.modules_completed=j.completed.filter(x=>x.status==='completed').length;
  report.modules_planned=j.steps.length;
  report.report_scope='full_journey';report.is_partial_journey=false;report.journey_id=j.id;report.prior_stage_checkpoints=Object.keys(j.stageCheckpoints||{});
  report.data_quality={...report.data_quality,reading_completion_self_reported:true,goal_not_a_completion_rule:true};
  report.transfer_attempts=journeyTransferAttempts;report.transfer_summary={attempted:report.transfer_evidence?.counts.total||0,independent:report.transfer_evidence?.counts.independent||0,prompted:report.transfer_evidence?.counts.prompted||0,self_corrected:journeyTransferAttempts.filter(x=>x.retryAnswer).length,unassessed:journeyTransferAttempts.filter(x=>!x.rating).length};
  if(j.vocabularyMs>0){data.sessions.push({id:`${j.id}:vocabulary`,startedAt:j.startedAt,endedAt,activeMs:j.vocabularyMs,activeByDay:j.vocabularyActiveByDay,mode:'vocabulary',scope:'today',packId:j.packId,count:(j.vocabularyAttempts||[]).length,words:(j.vocabularyAttempts||[]).length,sentences:0,K:0,V:0,N:0});}
  if(j.speechMs>0){data.sessions.push({id:`${j.id}:speech`,startedAt:j.startedAt,endedAt,activeMs:j.speechMs,activeByDay:j.speechActiveByDay,mode:'speech',scope:'today',packId:j.packId,count:0,words:0,sentences:0,K:0,V:0,N:0});}
  if(j.readingMs>0){data.sessions.push({id:`${j.id}:reading`,startedAt:j.startedAt,endedAt,activeMs:j.readingMs,activeByDay:j.readingActiveByDay,mode:'reading',scope:'today',packId:j.packId,count:0,words:0,sentences:0,K:0,V:0,N:0});}
  if(j.transferMs>0){data.sessions.push({id:`${j.id}:transfer`,startedAt:j.startedAt,endedAt,activeMs:j.transferMs,activeByDay:j.transferActiveByDay,mode:'transfer',scope:'today',packId:j.packId,count:0,words:0,sentences:0,K:0,V:0,N:0});}
  data.reports.push(report);
  j.finishedAt=endedAt;j.speechRunning=false;j.speechLastTick=null;j.readingRunning=false;j.readingLastTick=null;j.transferRunning=false;j.transferLastTick=null;
  if(!save())return;
  lastSessionSummary=report;setPage('summary');
}
function rebuildJourneyReport(){
  const j=data.dailyJourney;if(!j||!j.finishedAt){notify('没有可重建的已结束综合学习。');return null;}
  const ids=[...new Set(j.sessionIds||[])];
  if(!ids.length){notify('本机没有保存综合学习的阶段 session ID，无法无损重建。');return null;}
  const sessions=(data.sessions||[]).filter(session=>ids.includes(session.id));
  const readingIds=new Set(journeyReadings().map(reading=>reading.id));
  const journeyTransferAttempts=journeyTransferAttemptsForReport(j);
  const session={id:j.id,startedAt:j.startedAt,endedAt:j.finishedAt,activeMs:sessions.reduce((sum,item)=>sum+Number(item.activeMs||0),0)+Number(j.readingMs||0)+Number(j.speechMs||0)+Number(j.transferMs||0),mode:'journey',scope:'today',packId:j.packId};
  const report=buildBattleReport({session,attempts:data.attempts,items:data.items,allowedSessionIds:ids,readingMarks:journeyReadingMarksForReport(j,readingIds),readings:journeyReadings(),readingChecks:(data.readingChecks||[]).filter(check=>readingIds.has(check.readingId)),readingRetellingAttempts:(data.readingRetellingAttempts||[]).filter(row=>readingIds.has(row.readingId)),weaknesses:inferredWeaknesses(),transferAttempts:journeyTransferAttempts,comicTheaterAttempts:j.comicTheaterAttempts||[],readingRecallAttempts:j.readingRecallAttempts||[],readingCompletedIds:j.readingDoneIds||[],listeningDiagnostics:data.listeningDiagnosticAttempts||[],complexLabProgress:data.complexLabProgress||null,companionEvidence:summarizeCompanionEvidence(data),streamAQueue:getStreamAQueue(data),mutedWordsUntil:data.mutedWordsUntil||{},timezone:'Asia/Shanghai',appVersion:APP_VERSION});
  report.report_id=`report:${j.id}:recovered`;report.recovered_from_report_id=`report:${j.id}`;report.recovery={source:'local raw attempts and stage sessions',verified:true};
  report.module_coverage=(j.completed||[]).map(x=>({...x,label:JOURNEY_LABELS[x.stage]||x.stage}));report.reading_completed=(j.readingDoneIds||[]).filter(id=>!(j.readingPartialIds||[]).includes(id)).length;report.reading_partial=j.readingPartialIds||[];report.reading_seconds=Math.round(Number(j.readingMs||0)/1000);report.active_time_by_day={};for(const row of [...sessions,{activeByDay:j.vocabularyActiveByDay},{activeByDay:j.readingActiveByDay},{activeByDay:j.speechActiveByDay},{activeByDay:j.transferActiveByDay}])for(const [day,ms] of Object.entries(row.activeByDay||{}))report.active_time_by_day[day]=(report.active_time_by_day[day]||0)+Number(ms||0);report.unallocated_active_ms=Math.max(0,Number(session.activeMs||0)-Object.values(report.active_time_by_day).reduce((a,b)=>a+b,0));report.speech_practice={source:'speech_chamber',audio_active_seconds:Math.round(Number(j.speechMs||0)/1000),attempts:(j.speechAttempts||[]).map(x=>({...x,assessment:'USER_SELF_REPORT_NOT_PRONUNCIATION_SCORE'}))};report.target_minutes=j.targetMinutes;report.modules_completed=(j.completed||[]).filter(x=>x.status==='completed').length;report.modules_planned=j.steps?.length||0;report.data_quality={...report.data_quality,recovered_without_overwriting_original:true,reading_completion_self_reported:true,goal_not_a_completion_rule:true};
  report.transfer_attempts=journeyTransferAttempts;report.transfer_summary={attempted:report.transfer_evidence?.counts.total||0,independent:report.transfer_evidence?.counts.independent||0,prompted:report.transfer_evidence?.counts.prompted||0,self_corrected:journeyTransferAttempts.filter(x=>x.retryAnswer).length,unassessed:journeyTransferAttempts.filter(x=>!x.rating).length};
  data.reports=[...(data.reports||[]).filter(item=>item.report_id!==report.report_id),report];if(!save())return null;lastSessionSummary=report;notify(`已根据本机原始记录重建战报：${report.total_rated_attempts} 条评级作答。`);return report;
}
function transferTaskLabel(type){return ({speaking:'Speaking',writing:'Writing',grammar:'Grammar',reading_to_speaking:'Reading Retell',exit_ticket:'Exit Ticket',general_transfer:'Transfer Output'})[type]||'Transfer Output';}
function dailyTaskProgress(task){return transferTaskProgressState({...task,packId:data.dailyPack?.packId},[...(data.transferAttempts||[]),...(data.dailyJourney?.transferAttempts||[])]);}
function renderDailyOverview(){if(!data.dailyPack)return null;const pack=data.dailyPack,items=todayPackItems(),readings=journeyReadings(),questionProgress=readingQuestionProgress(readings,data.readingChecks||[]),questions=questionProgress.total,tasks=Array.isArray(pack.transferTasks)?pack.transferTasks:[];const vocabTasks=journeyVocabularyTasks();const vocabAttempts=[...(data.vocabularyAttempts||[]),...(data.dailyJourney?.vocabularyAttempts||[])].filter(r=>!r.packId||r.packId===pack.packId);const vocabSummary=summarizeVocabularyPractice(vocabTasks,vocabAttempts);const modules=[...(vocabTasks.length?[{key:'vocabulary',label:`Smart Vocab (${vocabTasks.length})`,count:vocabTasks.length,done:vocabSummary.answered,skipped:vocabSummary.skipped,unassessed:0,action:()=>startDailyJourney()}]:[]),{key:'words',label:'Vocabulary',count:items.filter(item=>item.kind==='word').length,done:items.filter(item=>item.kind==='word'&&data.attempts.some(attempt=>attempt.itemId===item.id)).length,action:()=>startSession('words',{scope:'today'})},{key:'sentences',label:'Grammar & Sentences',count:items.filter(item=>item.kind==='sentence'&&item.module!=='listening').length,done:items.filter(item=>item.kind==='sentence'&&item.module!=='listening'&&data.attempts.some(attempt=>attempt.itemId===item.id)).length,action:()=>startSession('sentences',{scope:'today'})},{key:'reading',label:'Reading',count:readings.length,done:data.dailyJourney?.readingDoneIds?.length||0,action:()=>setPage('reading')},{key:'comprehension',label:'Reading Check',count:questions,done:questionProgress.answered,skipped:questionProgress.skipped,unassessed:questionProgress.unassessed,action:()=>setPage('reading')},{key:'listening',label:'Listening & Dictation',count:items.filter(item=>item.module==='listening').length,done:items.filter(item=>item.module==='listening'&&data.attempts.some(attempt=>attempt.itemId===item.id)).length,action:()=>startSession('sentences',{scope:'today-listening',sentenceStyle:'listening'})}];for(const type of ['speaking','writing','grammar','exit_ticket','general_transfer']){const selected=type==='speaking'?tasks.filter(task=>task.taskType==='speaking'||task.taskType==='reading_to_speaking'):tasks.filter(task=>task.taskType===type);if(selected.length)modules.push({key:type,label:transferTaskLabel(type),count:selected.length,done:selected.filter(task=>['COMPLETED','UNASSESSED'].includes(dailyTaskProgress(task))).length,skipped:selected.filter(task=>dailyTaskProgress(task)==='SKIPPED').length,unassessed:selected.filter(task=>dailyTaskProgress(task)==='UNASSESSED').length,action:()=>startDailyTransferTask(selected[0])});}if(journeySpeeches().length)modules.push({key:'speech',label:'Speech Shadowing',count:journeySpeeches().length,done:data.dailyJourney?.speechDoneIds?.length||0,action:()=>setPage('speech')});modules.push({key:'complexLab',label:'🧩 Complex Imitation Lab',count:3,done:Math.min(3,(data.complexLabProgress?.todayDate===todayKey()?Number(data.complexLabProgress?.todayCount||0):0)),action:()=>setPage('complexLab')});if(journeyComicTheaters().length)modules.push({key:'comicTheater',label:'🎬 看图推理小剧场',count:journeyComicTheaters().length,done:(data.dailyJourney?.comicTheaterAttempts||[]).length,action:()=>setPage('comicTheater')});const activeModules=modules.filter(m=>m.count>0);const totalDone=activeModules.reduce((a,m)=>a+Math.min(m.done,m.count),0);const totalAll=activeModules.reduce((a,m)=>a+m.count,0);const box=section('daily-overview');const head=div('daily-overview-head');head.append(el('div','DAILY OVERVIEW','eyebrow'),h('h2',pack.title||"Today's Study Pack"));const list=div('daily-module-list');activeModules.forEach(module=>{const row=el('button','','daily-module-row');const pct=Math.min(100,Math.round((module.done/Math.max(1,module.count))*100));const isDone=module.done>=module.count;const left=div('daily-module-left');const bar=div('daily-module-bar');const barFill=div('daily-module-bar-fill');barFill.style.width=`${pct}%`;bar.append(barFill);left.append(el('span',module.label,'daily-module-name'),bar);const right=div('daily-module-right');right.append(el('span',`${module.done}/${module.count}`,`daily-module-ratio${isDone?' is-done':''}`),el('span',isDone?'✓':'›','daily-module-chevron'));row.append(left,right);row.addEventListener('click',module.action);list.append(row);});const reviewCount=items.filter(item=>item.practiceRole==='review').length+tasks.filter(task=>task.practiceRole==='review').length;const newCount=items.filter(item=>item.practiceRole!=='review').length+tasks.filter(task=>task.practiceRole!=='review').length;box.append(head,list,p(`Total ${totalDone}/${totalAll} · New ${newCount} · Review ${reviewCount}`,'tiny'));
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
function itemsForScope(options={}){const available=activeItems();if(options.scope==='journey'){const ids=new Set(data.dailyPack?.itemIds||[]);return available.filter(item=>ids.has(item.id)&&((options.journeyStage==='words'&&item.kind==='word')||(options.journeyStage==='sentences'&&item.kind==='sentence'&&item.module!=='listening')||(options.journeyStage==='listening'&&item.module==='listening')));}if(options.scope==='listening')return available.filter(item=>item.module==='listening');if(options.scope==='today-listening'){const ids=new Set(todayPackItems().map(item=>item.id));return available.filter(item=>ids.has(item.id)&&item.module==='listening');}if(options.scope==='today'){const ids=new Set(todayPackItems().map(item=>item.id));return available.filter(item=>ids.has(item.id));}if(options.scope==='due'){return available.filter(item=>isDue(item));}if(options.scope==='new'){return available.filter(item=>item.learningStage==='new'||item.status==='UNTESTED');}if(options.scope==='difficult'){return available.filter(item=>item.status==='N'||item.status==='V'||Number(item.errorCount||0)>=2);}return available;}
function limitedQueue(candidates,mode,scope){const ids=buildQueue(candidates,mode);if(scope==='journey')return ids;if(scope==='new')return ids.slice(0,Math.max(1,Number(data.settings.newLimit)||10));if(scope==='due'||scope==='difficult')return ids.slice(0,Math.max(1,Number(data.settings.reviewLimit)||20));const newIds=ids.filter(id=>{const item=data.items.find(x=>x.id===id);return item?.learningStage==='new'||item?.status==='UNTESTED';}).slice(0,Math.max(1,Number(data.settings.newLimit)||10));const reviewIds=ids.filter(id=>!newIds.includes(id)).slice(0,Math.max(1,Number(data.settings.reviewLimit)||20));return [...reviewIds,...newIds];}
function newSession(mode,options={}){const candidates=itemsForScope(options),queue=(Array.isArray(options.queue)&&options.queue.length)?options.queue.slice():limitedQueue(candidates,mode,options.scope||'all');return {id:`session-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,mode,scope:options.scope||'all',packId:options.packId||data.dailyPack?.packId||null,journeyId:options.journeyId||null,journeyStage:options.journeyStage||null,startedAt:new Date().toISOString(),activeMs:0,activeByDay:{},updatedAt:new Date().toISOString(),running:true,lastTick:Date.now(),queue,index:0,baseQueueLength:queue.length,correctionIds:[],correctionOf:{},completed:[],step:null,draft:'',referenceAnswer:null,hint:false,hintLevel:0,promptUsed:false,promptEvents:[],viewedChinese:false,skipped:false,retryCompleted:false,retryDraft:'',answerCheck:null,retryCheck:null,viewedAnswer:false,learningStageBefore:null,recordingIds:[],retryRecordingIds:[],sentenceStyle:options.sentenceStyle||'cloze',dueGoal:Number(options.dueGoal||options.duration||data.settings.duration)||40};}
function showModeSwitchDialog(mode,options={}){document.getElementById('mode-switch-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='mode-switch-dialog';const card=section('switch-dialog');card.append(el('div','切换训练','eyebrow'),h('h2',`你还有一场未结束的${modeLabel(data.activeSession.mode)}。`),p(`你选择了：${modeLabel(mode)}。请选择如何处理当前训练。`,'subtle'));const actions=lines(btn(`继续原来的${modeLabel(data.activeSession.mode)}`,()=>{backdrop.remove();page='practice';render();},'btn'),btn('结束并保存，然后进入新模式',()=>{backdrop.remove();finishSession({mode,options});},'btn primary'),btn('Cancel',()=>backdrop.remove(),'btn ghost'));card.append(actions);backdrop.append(card);document.body.append(backdrop);}
function startSession(mode,options={}){if(data.activeSession){const samePack=(options.scope!=='today'||data.activeSession.packId===data.dailyPack?.packId);if(data.activeSession.mode===mode&&(data.activeSession.scope||'all')===(options.scope||'all')&&samePack){page='practice';render();return;}showModeSwitchDialog(mode,options);return;}const q=(Array.isArray(options.queue)&&options.queue.length)?options.queue.slice():limitedQueue(itemsForScope(options),mode,options.scope||'all');if(!q.length){notify(options.scope==='today'?'今日学习包中没有这种类型的项目。':options.scope==='due'?'目前没有到期复习项目。':options.scope==='new'?'没有可学习的新内容。':options.scope==='difficult'?'目前没有困难卡片。':'请先导入材料或加载演示卡片。');setPage('library');return;}lastSessionSummary=null;data.activeSession=newSession(mode,options);if(!save())return;setPage('practice');}
function currentItem(){const session=data.activeSession;if(!session)return null;let id=session.queue[session.index];return data.items.find(x=>x.id===id)||null;}
function accrue(){const s=data.activeSession;if(!s||!s.running)return;const now=Date.now();if(!document.hidden){const from=s.lastTick||now;s.activeMs+=computeSafeTickDeltaMs(from,now,5000);s.activeByDay=addActiveInterval(s.activeByDay,from,now);}s.lastTick=now;}
function pauseSession(opts={}){accrue();const s=data.activeSession;if(s){s.running=false;s.lastTick=null;if(opts&&opts.userInitiated)s.userPaused=true;save();}}
function resumeSession(){const s=data.activeSession;if(s){s.running=true;s.userPaused=false;s.lastTick=Date.now();if(save())render();}}
function fmtTime(ms){const min=Math.floor(ms/60000),sec=Math.floor(ms%60000/1000);return `${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;}
function practiceTop(s){const head=div('practice-top practice-top-compact');const info=div('practice-top-meta');const isListenStage=s.journeyStage==='listening'||s.scope==='listening'||s.scope==='today-listening';const stageName=isListenStage?'听力精磨':modeLabel(s.mode);info.append(el('strong',stageName,'practice-stage-title'),el('span',`${s.completed.length}/${s.queue.length}`,'tiny practice-count-pill'));const timer=h('div',fmtTime(s.journeyStage?journeyElapsedMs():s.activeMs),'timer');timer.id='timer';head.append(info,timer);return head;}
function renderPractice(){const s=data.activeSession;if(!s){setPage('home');return;}const item=currentItem();if(s.journeyStage==='listening'&&!s.sentenceStyle)s.sentenceStyle='listening';const outer=section();if(s.journeyStage)outer.append(renderJourneyFlowRibbon(s.journeyStage));if(item&&!s.step)triggerAutoPlayIfEnabled(`practice:${item.id}`,item.target||item.text,item.audioUrl);outer.append(practiceTop(s));const progress=div('bar-track');const fill=div('bar-fill');fill.id='timer-bar';fill.style.width=`${Math.min(100,(s.journeyStage?journeyElapsedMs():s.activeMs)/(s.dueGoal*60000)*100)}%`;progress.append(fill);outer.append(progress);try{const _pp=createPracticeProgressStrip(s);if(_pp)outer.append(_pp);}catch{}
if(s.journeyStage==='sentences'&&s.index===0){
  const phBridge=div('p2-phonics-bridge-banner');
  phBridge.append(
    el('span','🔤 P2 句前口腔热身','tiny'),
    btn('Open Phonics / HVPT Lab →',()=>{companionLabMode='review';companionReviewTab='hvpt';setPage('companion');},'btn ghost small-btn')
  );
  outer.append(phBridge);
}
const lastJourneyStage=Boolean(s.journeyStage&&data.dailyJourney?.index===data.dailyJourney.steps.length-1);outer.append(lines(btn(s.running?'Pause':'Resume',()=>{if(s.running){pauseSession({userInitiated:true});render();}else resumeSession();},'btn'),btn(s.journeyStage?'Finish Stage Early':'End Session',()=>{if(s.journeyStage&&s.index<s.queue.length&&!confirm('本模块还有未完成题目。提前结束会记录为部分完成并进入下一模块，确定吗？'))return;finishSession();},'btn danger'),btn('Back Home',()=>setPage('home'),'btn ghost')));
if(!s.running){outer.append(h('h3','Session Paused'),p('计时已停止。准备好后点击“继续”。','subtle'));app.append(outer);return;}
if(!item){outer.append(h('h3','Section Complete'),p(s.journeyStage?(lastJourneyStage?'全部模块已完成，可以查看综合战报。':'本模块已完成，可以继续下一模块。'):'可以结束训练并查看战报，也可以导入更多材料。','subtle'),lines(btn(s.journeyStage?(lastJourneyStage?'Finish & View Report':'Save & Next Stage'):'Finish & View Report',finishSession,'btn primary')));app.append(outer);return;}
if(s.journeyStage!=='listening'&&(item.learningStage==='new'||(!item.learningStage&&item.status==='UNTESTED'))){buildLearnCard(outer,item,s);app.append(outer);return;}
const content=div();content.append(el('span',item.kind==='word'?'单词与词块':(s.journeyStage==='listening'||s.scope==='listening'||s.scope==='today-listening')?'听力盲听 · LISTENING':'句子训练','question-label'));const trace=sourcePanel(item);if(trace)content.append(trace);
const pracPaperBadge=createPaperExposureBadge(findPaperExposureForItem(data,item));if(pracPaperBadge)content.append(pracPaperBadge);
const pracStreamBtn=createStreamAQueueButton(data,{id:item.id,term:item.target||item.text||'',kind:item.kind||'word',note:item.meaningZh||'',source:'practice_stage'},{onChange:r=>{save();notify(r.queued?`已送入今晚 Stream A（共 ${r.count} 项）。`:`已移出 Stream A（剩 ${r.count} 项）。`);}});if(pracStreamBtn)content.append(lines(pracStreamBtn));
try{const _rBar=createFsrsRetrievabilityBar(item,(data.fsrsState||{})[item.id]);if(_rBar)content.append(_rBar);}catch{}
if(item.kind==='word')buildWordQuestion(content,item,s);else buildSentenceQuestion(content,item,s);
outer.append(content);app.append(outer);}
function isNewLearningItem(s,item){return (s.scope==='new'||s.scope==='today')&&item.learningStage==='new';}
function highlightTarget(example,target){const safe=String(target||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(!safe)return p(example);const re=new RegExp(`(^|[^\\p{L}\\p{N}])(${safe})(?=$|[^\\p{L}\\p{N}])`,'iu');const out=String(example||'').split(re);const box=div('learning-example');if(out.length===1){box.textContent=example;return box;}for(let i=0;i<out.length;i++){if(i%4===2){const mark=el('mark',out[i]);box.append(mark);}else box.append(document.createTextNode(out[i]));}return box;}
function buildLearnCard(container,item,s){const card=section('learn-card');card.append(el('div',item.practiceRole==='review'?`回炉复测 · ${item.previousDate||'历史证据待核验'}`:'学习新内容 · LEARN','question-label'));if(item.practiceRole==='review')card.append(p(`历史问题：${item.reviewInstruction||item.weaknessType||'历史证据待核验'} · 来源：${item.source||'未记录'}`,'hint'));const trace=sourcePanel(item);if(trace)card.append(trace);if(item.kind==='word'){card.append(h('h2',item.target),highlightTarget(item.example,item.target));if(item.meaningZh){card.append(btn(s.meaningShown?'Hide Meaning':'Show Meaning',()=>{s.meaningShown=!s.meaningShown;if(s.meaningShown){s.promptUsed=true;s.viewedChinese=true;s.promptEvents=[...(s.promptEvents||[]),{type:'meaning_zh',at:new Date().toISOString()}];}if(save())render();},'btn ghost'));if(s.meaningShown)card.append(p(`中文释义：${item.meaningZh}`,'hint'));else card.append(p('中文释义已隐藏。需要时可以主动查看。','tiny'));}const englishMeaning=englishDefinitionFor(item,data.dailyPack?.packId);if(englishMeaning)card.append(p(`English definition: ${englishMeaning}`,'subtle'));else card.append(p('English definition not supplied in this learning pack.','tiny'));if(item.partOfSpeech)card.append(p(`词性：${item.partOfSpeech}`,'tiny'));if(item.collocations?.length)card.append(p(`常见搭配：${item.collocations.join(' / ')}`,'hint'));card.append(lines(speechButton(item.target),speechButton(item.example)));}else{card.append(h('h2','先阅读完整英文句子'),p(item.text,'question'));if(item.source)card.append(p(`来源：${item.source}`,'tiny'));card.append(speechButton(item.text));}card.append(p('首次阅读不计为记忆成功。准备好后再开始回忆。','subtle'),lines(btn('开始回忆',()=>{item.learningStage='learning';s.learningStageBefore='new';s.step='input';s.hintLevel=0;s.promptUsed=false;if(save())render();},'btn primary')));container.append(card);}
function firstLetterPrompt(prompt,target){const first=String(target||'').trim()[0]||'';return prompt.replace(/_{3,}/,`${first}${'_'.repeat(Math.max(3,String(target||'').trim().length-1))}`);}
function speechButton(text,segments=null){return btn('▶ 朗读英文',()=>speakEnglish(text,null,segments),'btn secondary');}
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
    bToggle.setAttribute('aria-label','Gemini 朗读英文文章');
    bToggle.title='播放 / 暂停朗读';
    const bStop=btn('⏹',stopSpeech,'btn secondary reading-icon-btn');
    bStop.setAttribute('aria-label','停止朗读');
    bStop.title='停止并回到开头';
    bar.append(bToggle,bStop);
    if(useGemini){
      const bRegen=btn('🔄',async()=>{
        stopSpeech();
        const cfg=loadAiConfig();
        const cleanTts=String(focusText||text||'').replace(/\*\*([^*\n]{1,80})\*\*/g,'$1').replace(/\s+/g,' ').trim();
        for(const ch of geminiSpeechChunks(cleanTts)){
          await evictGeminiAudioCache(makeTtsCacheKey(ch,activeTtsVoiceForKey(cfg)));
        }
        notify('已清除本篇旧云端语音缓存，正在重新生成清晰语音…');
        speakWithGeminiOrFallback(cleanTts,{segments});
      },'btn ghost reading-icon-btn');
      bRegen.setAttribute('aria-label','清除旧缓存并重新生成语音');
      bRegen.title='若语音有杂音，点此清缓存重生成';
      bar.append(bRegen);
    }
    return bar;
  }
  const playBtn=useGemini?btn('▶ Gemini 朗读文章',runPlay,'btn secondary'):speechButton(text,segments);
  return lines(playBtn,btn('Pause',pauseSpeech,'btn ghost'),btn('Resume',resumeSpeech,'btn ghost'),btn('Stop Audio',stopSpeech,'btn ghost'));
}
function renderListeningStudio(item,{compact=false,onSourceViewed=null}={}){
  const panel=section('listening-speaking-studio');const segments=splitStudioSegments(item.text);const text=el('div','', 'studio-source-text');text.hidden=true;text.textContent=item.text;
  const actions=lines(btn('Show Script',()=>{text.hidden=!text.hidden;if(!text.hidden)onSourceViewed?.();actions.querySelector('button').textContent=text.hidden?'显示原文':'隐藏原文';},'btn ghost'));
    const segmentBox=div('studio-segments');segments.forEach((segment,index)=>segmentBox.append(btn(`片段 ${index+1} · 朗读`,()=>{const row=(data.listeningDiagnosticAttempts||[]).find(x=>x.diagnosticId===item.listeningDiagnostic?.id&&x.itemId===item.id);if(row){row.replayCount=Number(row.replayCount||0)+1;save();}speakEnglish(segment);},'btn secondary')));
  const decKey = item.id || 'studio';
  const curStep = listeningDecodeStepMap[decKey] || 'blind';
  const repInfo = clampShadowRepCount(listeningShadowRepsMap[decKey] || 0);
  const decodeBox = div('listening-decode-strip');
  const stepBtns = lines(
    ...LISTENING_DECODE_STEPS.map(st => btn(st.label, () => {
      listeningDecodeStepMap[decKey] = st.id;
      if (st.id === 'shadow') { text.hidden = false; onSourceViewed?.(); }
      else if (st.id === 'blind') { text.hidden = true; }
      render();
    }, curStep === st.id ? 'btn primary small-btn' : 'btn ghost small-btn'))
  );
  const stepMeta = LISTENING_DECODE_STEPS.find(s => s.id === curStep) || LISTENING_DECODE_STEPS[0];
  decodeBox.append(stepBtns);
  if (curStep === 'weakform') {
    const wfView = div('reading-prosody-line listening-weakform-box');
    appendProsodyPlainSegment(wfView, item.text || '');
    decodeBox.append(wfView);
  } else if (curStep === 'shadow') {
    text.hidden = false;
    decodeBox.append(lines(
      btn(`🎙️ ${repInfo.label}（点此 +1 遍）`, () => {
        listeningShadowRepsMap[decKey] = Math.min(6, (listeningShadowRepsMap[decKey] || 0) + 1);
        render();
      }, repInfo.inSweetSpot ? 'btn secondary small-btn' : 'btn ghost small-btn')
    ));
  }
  panel.append(el('div','听说实战','question-label'),decodeBox,segmentBox,actions,text);
  const diagnostic=item.listeningDiagnostic;
  if(diagnostic&&!compact){
    const attempt=(data.listeningDiagnosticAttempts||[]).find(row=>row.diagnosticId===diagnostic.id&&row.itemId===item.id)||{};
    const diag=section('listening-diagnostic');diag.append(h('h3','Listening Blind Spots'));
    const answer=textarea(attempt.firstAnswer||'','What did you understand?');answer.classList.add('answer-input');
    const options=div('setup-options');for(const value of diagnostic.difficultyOptions||[]){const label=el('label');const check=el('input');check.type='checkbox';check.value=value;check.checked=(attempt.difficulty||[]).includes(value);label.append(check,el('span',value));options.append(label);}
    const submit=btn('Save First Pass',()=>{const row={...attempt,id:attempt.id||`listening-diagnostic:${item.id}`,diagnosticId:diagnostic.id,itemId:item.id,packId:item.packId,firstAnswer:answer.value,firstSubmittedAt:new Date().toISOString(),difficulty:[...options.querySelectorAll('input:checked')].map(x=>x.value),referenceViewed:false,replayCount:Number(attempt.replayCount||0),retestAnswer:attempt.retestAnswer||'',status:'submitted'};data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(x=>x.id!==row.id),row];if(save())render();},'btn primary');
    diag.append(field('你的首次理解',answer),options,submit);
    if(attempt.firstSubmittedAt){diag.append(btn('Show Script',()=>{const row={...attempt,referenceViewed:true,referenceViewedAt:new Date().toISOString()};data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(x=>x.id!==row.id),row];if(save())render();},'btn ghost'));if(attempt.referenceViewed){const retest=textarea(attempt.retestAnswer||'','After replay, what did you understand?');const saveRetest=btn('Save Second Pass',()=>{const row={...attempt,retestAnswer:retest.value,retestSubmittedAt:new Date().toISOString(),status:'retested'};data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(x=>x.id!==row.id),row];if(save())render();},'btn secondary');diag.append(p(item.text,'studio-source-text'),p(`回放次数：${attempt.replayCount||0}`,'tiny'),field('再次独立理解',retest),saveRetest);}}
    panel.append(diag);
  }
  return panel;
}
function stopSpeech(){dialogueSeqToken++;stopGeminiAudio();speechQueue=[];speechQueueIndex=0;speechPaused=false;naturalSpeechPlayer?.stop();if('speechSynthesis'in window)window.speechSynthesis.cancel();syncReadingPlayButtons();}
function textarea(initial='',placeholder='Type your answer in English…'){const x=el('textarea','','textarea');x.value=initial;x.placeholder=placeholder;x.autocapitalize='sentences';x.spellcheck=false;x.enterKeyHint='done';x.rows=3;return x;}
function textInput(initial='',placeholder=''){const x=el('input','','input');x.type='text';x.value=initial;x.placeholder=placeholder;x.autocapitalize='none';x.autocomplete='off';x.spellcheck=false;x.enterKeyHint='done';return x;}
function revealAnswer(s, answer, reference, skipped=false, accepted=[], compareOptions={}){if(s.step==='revealed')return false;s.viewedAnswer=Boolean(skipped);s.referenceAnswer=reference;s.draft=String(answer||'').trim();s.skipped=skipped;s.answerCheck=compareOptions.wordItem?compareWordAnswer(s.draft,compareOptions.wordItem,{definitionEn:compareOptions.definitionEn,confidence:compareOptions.confidence}):compareAnswer(s.draft,reference,{accepted});s.retryDraft='';s.retryCheck=null;s.retryCompleted=false;s.step='revealed';if(!save())return false;render();return true;}
function retryNeeded(s){return Boolean(data.settings.retryAfterError!==false&&!s.skipped&&s.answerCheck&&['incorrect','minor_spelling'].includes(s.answerCheck.status)&&!s.retryCompleted);}
function answerFeedback(check){if(!check)return null;const labels={correct:'检查结果：正确',case_or_punctuation:'检查结果：内容一致（只有大小写或标点不同）',minor_spelling:'检查结果：可能有轻微拼写错误',incorrect:'检查结果：答案与参考表达不同，可能合理，请自行比较',unassessed:'检查结果：无法仅凭本题资料判断；请诚实自评，不自动记为 N',blank:'检查结果：没有填写答案'};return p(`检查结果：${check.message||labels[check.status]||'请与参考答案比较。'}`,`answer-feedback ${check.status}`);}
function retryBox(container,item,s,reference,accepted=[]){if(!retryNeeded(s))return;const box=section('retry-box');box.append(h('h3','Try Again'),p('第一次答案已保留。请重新输入正确表达，完成后再进入下一题。','subtle'));const input=textarea(s.retryDraft,'再次输入正确的英文表达……');input.classList.add('answer-input');focusForMobile(input);input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();s.retryDraft=input.value.trim();s.retryCheck=compareAnswer(s.retryDraft,reference,{accepted});if(['correct','case_or_punctuation'].includes(s.retryCheck.status)){s.retryCompleted=true;if(save())render();}}});input.addEventListener('input',()=>{s.retryDraft=input.value;});box.append(field('重练答案',input),btn('Submit Retry',()=>{s.retryDraft=input.value.trim();s.retryCheck=compareAnswer(s.retryDraft,reference,{accepted});if(['correct','case_or_punctuation'].includes(s.retryCheck.status)){s.retryCompleted=true;if(save())render();}else if(save()){render();notify('重练答案仍需比较参考表达。');}},'btn primary'));container.append(box);}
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
  clue.append(el('div','明确目标 · TARGET','question-label'));
  if(definition)clue.append(p(`Meaning: ${maskSpellingTarget(definition,item.target)||definition}`,'word-meaning'));
  else if(prompt.meaningZh)clue.append(p(`Meaning source: imported pack · ${prompt.meaningZh}`,'word-meaning fallback-clue'));
  else clue.append(p('Meaning unavailable: use the context only, then compare your answer honestly.','word-meaning fallback-clue'));
  if(prompt.partOfSpeech)clue.append(p(`Part of speech: ${prompt.partOfSpeech}`,'word-part-of-speech'));
  const context=maskSpellingTarget(item.example,item.target);
  if(context)clue.append(p(`Context: ${context}`,'word-context'));
  if(prompt.answerConfidence!=='high')clue.append(p('This pack does not define an exhaustive answer set. A different reasonable expression will remain unassessed unless the pack accepts it.','tiny'));
  container.append(h('div',s.correctionOf?.[item.id]?'稍后再次回忆 · DELAYED RETRIEVAL':s.promptUsed?'引导练习 · GUIDED PRACTICE':'独立回忆 · INDEPENDENT RETRIEVAL','question-label'),clue);
  if(s.hintLevel)container.append(wordHintPanel(item,s.hintLevel));
  const hintLabel=s.hintLevel===0?'需要帮助？显示额外语境':s.hintLevel===1?'显示形式线索（首字母）':'查看参考答案';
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
    const card=section('answer-card');card.append(el('div','参考答案','eyebrow'),h('strong',item.target),p(item.example));
    if(item.acceptedAnswers?.length)card.append(p(`已验证可接受答案：${item.acceptedAnswers.join(' / ')}`,'hint'));
    if(s.draft.trim())card.append(p(`你的答案：${s.draft}`,'small-block'));else card.append(p('本题已跳过或直接查看了参考答案。','tiny'));
    if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));
    container.append(card);retryBox(container,item,s,item.target,item.acceptedAnswers||[]);rateControls(container,item,s);
  }
}
function sentenceStyleOptions(s){if(s.journeyStage==='listening'||s.scope==='listening'||s.scope==='today-listening')return el('span','');const opts=div('setup-options');const choices=s.journeyStage==='sentences'?[['chunks','语块拼句','点选语块免打字'],['cloze','句子填空','只填缺少的词'],['recall','整句回忆','写出完整句子']]:[['cloze','句子填空','只填缺少的词'],['chunks','语块拼句','点选语块免打字'],['recall','整句回忆','写出完整句子'],['listening','听力回忆','先听后写']];for(const [value,label,sub] of choices){const radio=el('input');radio.type='radio';radio.name='sentence-style';radio.value=value;radio.checked=s.sentenceStyle===value;radio.addEventListener('change',()=>{s.sentenceStyle=value;s.step=null;s.draft='';s.chunkPickIds=[];s.chunkItemId=null;s.skipped=false;if(save())render();});const wrap=el('label');wrap.append(radio,el('span',`${label} · ${sub}`));opts.append(wrap);}return opts;}
function audioTime(seconds){return Number.isFinite(seconds)?`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`:'--:--';}
function stopActiveAudio(){if(activeAudio){activeAudio.pause();activeAudio.removeAttribute('src');activeAudio.load();activeAudio=null;}if(speechObjectUrl){URL.revokeObjectURL(speechObjectUrl);speechObjectUrl=null;}}
function audioControls(url){
  const safeUrl=safeAudioUrl(url);if(!safeUrl)return url?p('音频地址未通过 HTTPS 安全校验；普通朗读可继续使用本地语音。','tiny'):el('span','');
  stopActiveAudio();
  const box=section('audio-study-controls');const audio=el('audio');activeAudio=audio;audio.src=safeUrl;audio.preload='metadata';audio.controls=true;audio.setAttribute('aria-label','真实听力音频');
  const status=p('真实音频 · 正在加载元数据','tiny');let a=null,b=null,loop=false,loopJumping=false;const range=el('input','','input');range.type='range';range.min='0';range.max='1';range.step='0.01';range.value='0';range.disabled=true;range.setAttribute('aria-label','音频位置');
  const durationReady=()=>Number.isFinite(audio.duration)&&audio.duration>0;
  const update=()=>{if(durationReady()){range.max=String(audio.duration);range.disabled=false;}range.value=String(Math.min(audio.duration||0,audio.currentTime||0));status.textContent=`真实音频 · ${audioTime(audio.currentTime)} / ${audioTime(audio.duration)}${a!==null?` · A ${audioTime(a)}`:''}${b!==null?` · B ${audioTime(b)}`:''}${loop?' · 循环中':''}`;};
  const invalid=()=>{status.textContent='请先设置有效 A/B（0 ≤ A < B ≤ 音频时长，至少 0.1 秒）。';};
  audio.addEventListener('timeupdate',()=>{update();if(loop&&!loopJumping&&isValidAudioLoop(a,b,audio.duration)){if(audio.currentTime>=b-0.02){loopJumping=true;audio.currentTime=a;audio.play().catch(()=>{loop=false;toggle.textContent='开始 A—B 循环';status.textContent='音频播放被浏览器暂停；请点击播放后重试。';}).finally(()=>{loopJumping=false;});}}});
  audio.playbackRate=Number(data.settings?.speechRate)||1;audio.addEventListener('loadedmetadata',()=>{audio.playbackRate=Number(data.settings?.speechRate)||1;status.textContent='真实音频 · 已加载，可设置 A/B 与倍速';update();});audio.addEventListener('play',update);audio.addEventListener('pause',()=>{if(!loop)status.textContent=`真实音频 · 已暂停 · ${audioTime(audio.currentTime)} / ${audioTime(audio.duration)}`;});audio.addEventListener('error',()=>{loop=false;toggle.textContent='开始 A—B 循环';status.textContent='真实音频加载失败（URL、网络或文件格式不可用）；可使用设备语音继续训练。';});
  range.addEventListener('input',()=>{if(durationReady())audio.currentTime=Math.max(0,Math.min(audio.duration,Number(range.value)||0));});
  const rate=el('select','','select');for(const value of [.75,1,1.25]){const option=el('option',`${value}×`);option.value=String(value);rate.append(option);}rate.value='1';rate.addEventListener('change',()=>{audio.playbackRate=Number(rate.value);});
  const setA=btn('Set A',()=>{if(!durationReady()){status.textContent='音频尚未加载完成，暂时不能设置 A。';return;}a=Math.max(0,Math.min(audio.duration,audio.currentTime));if(b!==null&&!isValidAudioLoop(a,b,audio.duration))b=null;loop=false;toggle.textContent='开始 A—B 循环';update();},'btn ghost');
  const setB=btn('Set B',()=>{if(!durationReady()){status.textContent='音频尚未加载完成，暂时不能设置 B。';return;}const candidate=Math.max(0,Math.min(audio.duration,audio.currentTime));if(a===null||!isValidAudioLoop(a,candidate,audio.duration)){b=null;loop=false;toggle.textContent='开始 A—B 循环';invalid();return;}b=candidate;update();},'btn ghost');
  const toggle=btn('开始 A—B 循环',()=>{if(loop){loop=false;toggle.textContent='开始 A—B 循环';update();return;}if(!durationReady()){status.textContent='音频尚未加载完成，暂时不能开始 A—B 循环。';return;}if(!isValidAudioLoop(a,b,audio.duration)){invalid();return;}loop=true;toggle.textContent='取消 A—B 循环';audio.currentTime=a;audio.play().catch(()=>{loop=false;toggle.textContent='开始 A—B 循环';status.textContent='音频播放被浏览器暂停；请点击播放后重试。';});update();},'btn secondary');
  const clear=btn('清除 A/B',()=>{a=null;b=null;loop=false;toggle.textContent='开始 A—B 循环';update();},'btn ghost');
  box.append(el('div','真实音频精听 · AUDIO LISTENING','question-label'),audio,range,status,lines(setA,setB,toggle,clear,rate));return box;
}
function followAlongRecordingControls(item,s,role='original'){const idsKey=role==='retry'?'retryRecordingIds':'recordingIds';return renderRecordingControls({followAlong:true,audioUrl:item.audioUrl,text:item.text,weaknessId:`follow-along:${item.id}`,taskId:item.id,attemptId:s.id,role,onSaved:row=>{s[idsKey]=[...(s[idsKey]||[]),row.id].filter((id,index,array)=>array.indexOf(id)===index);save();}});}
/**
 * A multi-paragraph listening item needs a quick comprehension check, not
 * word-for-word transcription plus a second mandatory shadowing recording.
 * Keep it UNRATED: never schedule a long passage as a K/V/N sentence card.
 */
function finishExtendedListening(item,s,{skipped=false,level='',summary=''}={}){
  if(!data.activeSession||data.activeSession.id!==s.id)return;
  if(!skipped&&!['understood','partial','unclear'].includes(level))return notify('请选择实际理解程度；一句话概括可以不填写。');
  accrue();
  const at=new Date().toISOString();
  const answer=String(summary||'').trim();
  const diagnostic=item.listeningDiagnostic;
  if(diagnostic){
    const current=(data.listeningDiagnosticAttempts||[]).find(row=>row.diagnosticId===diagnostic.id&&row.itemId===item.id)||{};
    const updated={...current,id:current.id||`listening-diagnostic:${item.id}`,
      diagnosticId:diagnostic.id,itemId:item.id,packId:item.packId,
      firstAnswer:current.firstSubmittedAt?current.firstAnswer:answer,
      firstSubmittedAt:current.firstSubmittedAt||(skipped?null:at),
      comprehensionSelfReport:skipped?null:level,
      referenceViewed:Boolean(current.referenceViewed||s.viewedAnswer),
      status:skipped?'skipped':'brief_comprehension_self_report',
      updatedAt:at};
    data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(row=>row.id!==updated.id),updated];
  }
  const row={id:`a-${Date.now()}-${Math.random().toString(36).slice(2,5)}`,
    sessionId:s.id,itemId:item.id,kind:item.kind,status:null,
    answer:answer||'',referenceAnswer:item.text,
    promptType:'listening',listeningVariant:'brief_comprehension',
    comprehensionSelfReport:skipped?null:level,
    initial_check:{status:'unassessed',message:'用户自报理解程度；不进行逐字核对或自动口语评分。'},
    skipped:Boolean(skipped),prompt_used:Boolean(s.promptUsed),
    viewed_answer:Boolean(s.viewedAnswer),reference_viewed:Boolean(s.viewedAnswer),
    evidence_type:skipped?'skipped':'user_self_reported_comprehension',
    recording_ids:[],recording_status:'not_recorded',
    learning_stage_before:item.learningStage||'review',
    learning_stage_after:item.learningStage||'review',at};
  data.attempts.push(row);
if(item.kind==='sentence'&&status==='V'&&item.text){
  const wf=buildWeakFormPrepositionCloze(item.text);
  if(wf.hasCloze){
    const diagId=`weak-form:${item.id}`;
    const cur=(data.listeningDiagnosticAttempts||[]).find(r=>r.id===diagId)||{};
    const wfRow={...cur,id:diagId,diagnosticId:diagId,itemId:item.id,packId:item.packId||data.dailyPack?.packId||null,firstAnswer:s.draft||'',weakFormCloze:wf.clozeText,maskedFunctionWords:wf.maskedWords,replayCount:Number(cur.replayCount||0),status:'vague_weak_form_queued',updatedAt:date};
    data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(r=>r.id!==diagId),wfRow];
  }
}
  s.completed.push(row.id);s.index++;s.step=null;s.draft='';s.chunkPickIds=[];s.referenceAnswer=null;
  s.hint=false;s.hintLevel=0;s.skipped=false;s.retryCompleted=false;s.retryDraft='';
  s.answerCheck=null;s.retryCheck=null;s.recordingIds=[];s.retryRecordingIds=[];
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
  group.append(el('div','分段精听 · QUICK CHECK','question-label'),
    h('h2','听完后，只判断自己是否听懂。'),
    p('不需要把三段全部听写，也不要求整段跟读。需要训练口语时，可单独进入 Speech Chamber。','subtle'));
  const prior=(data.listeningDiagnosticAttempts||[]).find(row=>row.diagnosticId===item.listeningDiagnostic?.id&&row.itemId===item.id);
  const summary=textarea(s.draft||prior?.firstAnswer||'','可选：用一句英语或中文概括主要意思……');
  summary.rows=2;summary.classList.add('answer-input');
  summary.addEventListener('input',()=>{s.draft=summary.value;});
  const select=el('select','','select');
  for(const [value,label] of [['','请选择理解情况'],['understood','能概括主要意思'],['partial','只理解一部分'],['unclear','暂时没听懂']]){
    const option=el('option',label);option.value=value;select.append(option);
  }
  const submit=btn('记录理解并进入下一题',()=>finishExtendedListening(item,s,{level:select.value,summary:summary.value}),'btn primary');
  submit.disabled=true;
  select.addEventListener('change',()=>{submit.disabled=!select.value;});
  group.append(field('理解程度（本人自评）',select),field('一句话概括（可选）',summary),
    lines(submit,btn('跳过，进入下一题',()=>finishExtendedListening(item,s,{skipped:true,summary:summary.value}),'btn ghost')),
    p('这条记录不计K/V/N，也不产生FSRS到期或自动发音分数。','tiny'));
  container.append(group);
}
function buildSentenceQuestion(container,item,s){if(s.sentenceStyle==='listening'&&isExtendedListening(item.text)){renderExtendedListeningQuestion(container,item,s);return;}if(s.sentenceStyle==='listening'){const read=s.step===null||s.step==='read';const reveal=s.step==='revealed';if(read){container.append(audioControls(item.audioUrl),renderListeningStudio(item),followAlongRecordingControls(item,s,'original'),h('h2','先听英文，再写出你听到的内容。'),sentenceStyleOptions(s),lines(speechButton(item.text),btn('开始听写',()=>{s.step='recall';s.promptUsed=true;if(save())render();},'btn primary')));}else if(!reveal){container.append(audioControls(item.audioUrl),renderListeningStudio(item),followAlongRecordingControls(item,s,'original'),h('h2','写下听到的句子'));const input=textarea(s.draft,'请输入你听到的英文句子……');input.rows=4;input.classList.add('answer-input');focusForMobile(input);input.addEventListener('input',()=>s.draft=input.value);container.append(field('听写答案',input),lines(speechButton(item.text),btn('查看原文并对照',()=>revealAnswer(s,input.value,item.text,false),'btn primary')));}else{const card=section('answer-card');card.append(el('div','原始英文句子','eyebrow'),p(item.text,'question'),p(s.draft?`你的听写：${s.draft}`:'本题已跳过。','small-block'),speechButton(item.text));if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));container.append(card,renderListeningStudio(item),followAlongRecordingControls(item,s,'retry'));retryBox(container,item,s,item.text);rateControls(container,item,s);}return;}if(s.sentenceStyle==='chunks'){
  const chunkPack=buildSentenceChunks(item.text);
  if(chunkPack){
    if(!Array.isArray(s.chunkPickIds)||s.chunkItemId!==item.id){s.chunkPickIds=[];s.chunkItemId=item.id;}
    container.append(el('div','语块拼句 · CHUNK ASSEMBLY','question-label'),sentenceStyleOptions(s));
    container.append(lines(speechButton(item.text)));
    if(s.step!=='revealed'){
      const validIds=new Set(chunkPack.shuffled.map(c=>c.id));
      s.chunkPickIds=s.chunkPickIds.filter(cid=>validIds.has(cid));
      const pickedObjs=s.chunkPickIds.map(cid=>chunkPack.shuffled.find(c=>c.id===cid)).filter(Boolean);
      const assembledText=pickedObjs.map(c=>c.text).join(' ');
      s.draft=assembledText;
      const tray=section('vocab-prompt-card');
      tray.append(el('div',`已拼句子（已选 ${pickedObjs.length} / ${chunkPack.shuffled.length} 块 · 点语块可撤回）`,'eyebrow'));
      const pickedRow=div('row wrap');
      if(!pickedObjs.length){
        pickedRow.append(p('请点选下方语块按顺序拼句……','subtle'));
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
        btn('检查拼句',()=>{const ans=pickedObjs.map(c=>c.text).join(' ').trim()||String(s.draft||'').trim();if(!ans){notify('请先点选下方语块拼出句子，或点「跳过并揭晓」。');return;}revealAnswer(s,ans,item.text,false);},'btn primary'),
        btn('清空重拼',()=>{s.chunkPickIds=[];s.draft='';save();render();},'btn ghost'),
        btn('Skip & Reveal',()=>{s.chunkPickIds=[];revealAnswer(s,'',item.text,true);},'btn')
      ));
    }else{
      const card=section('answer-card');
      card.append(el('div','标准原句','eyebrow'),p(item.text,'question'));
      if(s.draft.trim())card.append(p(`你的拼句：${s.draft}`,'small-block'));else card.append(p('本题已跳过。','tiny'));
      if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));
      container.append(card);retryBox(container,item,s,item.text);rateControls(container,item,s);
    }
    return;
  }
  s.sentenceStyle='cloze';
}
const parts=autoSentenceClozeParts(item.text,item.clozeTarget||item.clozeAnswer||item.target||'');if(s.sentenceStyle==='cloze'&&!parts)s.sentenceStyle='recall';const read=s.step===null||s.step==='read';const reveal=s.step==='revealed';const question=div('question');
if(s.sentenceStyle==='cloze'&&parts){container.append(h('h2','听英文原句，只填写缺少的单词。'),sentenceStyleOptions(s));question.textContent=s.hintLevel===2?firstLetterPrompt(parts.question,parts.answer):parts.question;question.classList.add('cloze-question');container.append(question,lines(speechButton(item.text)));if(s.hintLevel&&s.hintLevel<3)container.append(btn(s.hintLevel===2?'Hide Hint':'Show Hint',()=>{s.hintLevel=s.hintLevel===2?3:2;s.promptUsed=true;if(save())render();},'btn ghost'));if(s.step!=='revealed'){const input=textInput(s.draft,'请输入缺少的英文单词……');input.classList.add('answer-input','compact-answer-input');focusForMobile(input);input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();revealAnswer(s,input.value,parts.answer,false);}});input.addEventListener('input',()=>s.draft=input.value);container.append(field('缺少的英文单词',input));question.addEventListener('click',()=>input.focus());container.append(lines(btn('Check Answer',()=>revealAnswer(s,input.value,parts.answer,false),'btn primary'),btn('Skip & Reveal',()=>revealAnswer(s,'',parts.answer,true),'btn')));}else{const card=section('answer-card');card.append(el('div','原句','eyebrow'),p(item.text,'question'),el('div','参考缺失词','eyebrow'),h('strong',parts.answer));if(s.draft.trim())card.append(p(`你的答案：${s.draft}`,'small-block'));else card.append(p('本题已跳过。','tiny'));if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));container.append(card);retryBox(container,item,s,parts.answer);rateControls(container,item,s);}return;}
if(read){container.append(h('h2','Full Sentence Recall'),sentenceStyleOptions(s));question.textContent=item.text;container.append(question,lines(speechButton(item.text),btn('隐藏句子并回忆',()=>{s.step='recall';if(save())render();},'btn primary')));}else if(!reveal){container.append(h('h2','凭记忆写出原句'));const input=textarea(s.draft,'请输入完整英文句子……');input.rows=4;focusForMobile(input);input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'&&e.metaKey){e.preventDefault();revealAnswer(s,input.value,item.text,false);}});input.addEventListener('input',()=>s.draft=input.value);container.append(field('你的整句回忆',input));container.append(lines(btn('查看原句并对照',()=>revealAnswer(s,input.value,item.text,false),'btn primary'),btn('跳过并查看原句',()=>revealAnswer(s,'',item.text,true),'btn')));}else{const card=section('answer-card');card.append(el('div','原始句子','eyebrow'),p(item.text,'question'));if(s.draft.trim())card.append(el('div','你的回忆','eyebrow'),p(s.draft,'small-block'));else card.append(p('本题已跳过。','tiny'));if(answerFeedback(s.answerCheck))card.append(answerFeedback(s.answerCheck));card.append(speechButton(item.text));container.append(card);retryBox(container,item,s,item.text);rateControls(container,item,s);}}
function rateControls(container,item,s){container.append(h('h3','Rate Your Recall'));
if(item?.kind==='sentence'&&item?.text){
  const wf=buildWeakFormPrepositionCloze(item.text);
  if(wf.hasCloze){
    const wfBox=section('weak-form-micro-drill');
    wfBox.append(el('div','弱读功能词微练 · WEAK-FORM CLOZE','eyebrow'),p(`若感觉模糊（V），留意轻读介词/功能词：${wf.clozeText}`,'tiny'),lines(btn('🔊 复听弱读原句（留意 ' + wf.maskedWords.join('/') + '）',()=>{speakEnglish(item.text);const diagId=`weak-form:${item.id}`;const cur=(data.listeningDiagnosticAttempts||[]).find(r=>r.id===diagId)||{id:diagId,diagnosticId:diagId,itemId:item.id,packId:item.packId||data.dailyPack?.packId||null,weakFormCloze:wf.clozeText,maskedFunctionWords:wf.maskedWords,status:'weak_form_replayed'};cur.replayCount=Number(cur.replayCount||0)+1;cur.updatedAt=new Date().toISOString();data.listeningDiagnosticAttempts=[...(data.listeningDiagnosticAttempts||[]).filter(r=>r.id!==diagId),cur];save();},'btn ghost small-btn')));
    container.append(wfBox);
  }
}
const choices=div('actions');for(const [rating,label,cls] of [['K','会用','k'],['V','模糊','v'],['N','不会','n']]){const b=el('button','','self-btn '+cls);b.append(h('strong',rating),el('small',label));b.disabled=(retryNeeded(s))||(!s.draft.trim()&&rating==='K');b.addEventListener('click',()=>grade(item,rating));choices.append(b);}container.append(choices);}
function grade(item,status){const s=data.activeSession;if(!s||s.step!=='revealed')return;if(retryNeeded(s)){notify('请先完成错题重练，或在设置中关闭“答错后立即重练”。');return;}const date=new Date().toISOString();const definition=item.kind==='word'?englishDefinitionFor(item,data.dailyPack?.packId):'';const promptMeta=item.kind==='word'?wordPrompt(item,{definitionEn:definition}):null;const reference=s.referenceAnswer|| (item.kind==='word'?item.target:item.text);const initialCheck=s.answerCheck||(item.kind==='word'?compareWordAnswer(s.draft,item,{definitionEn:definition,confidence:promptMeta?.answerConfidence}):compareAnswer(s.draft,reference,{accepted:item.acceptedAnswers||[]}));const stageBefore=item.learningStage||'review';const schedule=scheduleReview(status,item,new Date(date));const eligibleCorrection=Boolean(s.journeyStage&&['words','sentences'].includes(s.journeyStage)&&!s.correctionOf?.[item.id]&&!s.promptUsed&&!s.viewedAnswer&&!s.skipped&&['incorrect','minor_spelling'].includes(initialCheck.status));const promptType=item.kind==='word'?'cloze':(s.sentenceStyle==='cloze'?'missing_words':(s.sentenceStyle==='listening'?'listening':'recall'));const recordingIds=[...(s.recordingIds||[]),...(s.retryRecordingIds||[])].filter((id,index,array)=>array.indexOf(id)===index);const row={id:`a-${Date.now()}-${Math.random().toString(36).slice(2,5)}`,sessionId:s.id,itemId:item.id,kind:item.kind,status,answer:s.draft,correction_attempt:Boolean(s.correctionOf?.[item.id]),correction_of:s.correctionOf?.[item.id]||null,skipped:Boolean(s.skipped),promptType,referenceAnswer:reference,initial_check:initialCheck,answer_confidence:promptMeta?.answerConfidence||null,clue_source:promptMeta?.clueSource||null,retry_answer:s.retryDraft||'',retry_check:s.retryCheck||null,retried_after_error:Boolean(s.retryCompleted),recording_ids:recordingIds,recording_status:recordingIds.length?'saved_locally':'not_recorded',prompt_used:Boolean(s.promptUsed),prompt_events:s.promptEvents||[],viewed_chinese:Boolean(s.viewedChinese),viewed_answer:Boolean(s.viewedAnswer),reference_viewed:Boolean(s.viewedAnswer),evidence_type:s.viewedAnswer?'viewed_answer':s.promptUsed?'prompted':'independent_retrieval',learning_stage_before:stageBefore,at:date};data.attempts.push(row);if(eligibleCorrection){const max=Math.min(5,Math.max(1,Math.floor((s.baseQueueLength||s.queue.length)*.25)));if((s.correctionIds||[]).length<max){s.correctionIds=[...(s.correctionIds||[]),item.id];s.correctionOf={...(s.correctionOf||{}),[item.id]:row.id};s.queue.push(item.id);}}item.status=status;item.attempts=(item.attempts||0)+1;if(s.promptUsed)item.promptCount=(item.promptCount||0)+1;if(s.viewedAnswer)item.viewedAnswerCount=(item.viewedAnswerCount||0)+1;item.lastAt=date;item.dueAt=schedule.dueAt;item.intervalDays=schedule.intervalDays;item.successStreak=status==='K'?(item.successStreak||0)+1:0;item.errorCount=status==='N'?(item.errorCount||0)+1:(item.errorCount||0);item.learningStage=stageBefore==='new'||stageBefore==='learning'?(item.successStreak>=2?'long_term':'learning'):(item.successStreak>=2?'long_term':'review');row.learning_stage_after=item.learningStage;s.completed.push(row.id);s.index++;s.step=null;s.draft='';s.chunkPickIds=[];s.chunkItemId=null;s.referenceAnswer=null;s.hint=false;s.hintLevel=0;s.skipped=false;s.retryCompleted=false;s.retryDraft='';s.answerCheck=null;s.retryCheck=null;s.recordingIds=[];s.retryRecordingIds=[];s.promptUsed=false;s.promptEvents=[];s.viewedChinese=false;s.meaningShown=false;s.viewedAnswer=false;s.lastTick=Date.now();s.updatedAt=date;if(!save())return;render();if(s.index>=s.queue.length)notify('当前卡片已完成。结束训练后会保存修炼战报。');}
function finishSession(next=null){accrue();stopSpeech();const s=data.activeSession;if(!s)return;const endedAt=new Date().toISOString();const attempts=data.attempts.filter(x=>x.sessionId===s.id);const sessionRecord={id:s.id,startedAt:s.startedAt,endedAt,activeMs:Math.round(s.activeMs),activeByDay:s.activeByDay||{},mode:s.mode,scope:s.scope||'all',packId:s.packId||null,count:attempts.length,words:attempts.filter(x=>x.kind==='word').length,sentences:attempts.filter(x=>x.kind==='sentence').length,K:attempts.filter(x=>x.status==='K').length,V:attempts.filter(x=>x.status==='V').length,N:attempts.filter(x=>x.status==='N').length};const report=buildBattleReport({session:sessionRecord,attempts,items:data.items,timezone:'Asia/Shanghai',appVersion:APP_VERSION});if(s.journeyStage)report.journey_stage=s.journeyStage;data.sessions.push(sessionRecord);if(!s.journeyStage){data.reports=(data.reports||[]).filter(x=>x.report_id!==report.report_id);data.reports.push(report);}data.activeSession=null;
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
function exportReportJSON(report){const x=reportFor(report);if(!x)return notify('请先完成一次训练，再导出修炼战报。');download(`english-cultivation-report-${x.session_id}.json`,reportJSON(x),'application/json');markReportExported(x);}
function exportReportMarkdown(report){const x=reportFor(report);if(!x)return notify('请先完成一次训练，再导出修炼战报。');download(`english-cultivation-report-${x.session_id}.md`,appendStreamAToBattleReport(battleReportMarkdown(x),data),'text/markdown;charset=utf-8');markReportExported(x);}
function markReportExported(report){const x=data.reports?.find(r=>r.report_id===report.report_id);if(x&&x.sync_status==='NOT_SUBMITTED'){x.sync_status='EXPORTED';save();}}
async function copyReport(report){const x=reportFor(report);if(!x)return notify('请先完成一次训练，再复制修炼战报。');const text=appendStreamAToBattleReport(battleReportMarkdown(x),data);try{await navigator.clipboard.writeText(text);markReportExported(x);notify('战报已复制，可以打开 ChatGPT 粘贴。');}catch{const area=textarea(text,'');area.style.position='fixed';area.style.left='-9999px';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();if(ok){markReportExported(x);notify('战报已复制。');}else notify('复制不可用，请改用下载 Markdown。');}}
async function shareReport(report){const x=reportFor(report);if(!x)return notify('请先完成一次训练，再分享修炼战报。');const text=appendStreamAToBattleReport(battleReportMarkdown(x),data);if(!navigator.share){notify('系统分享不可用，请使用复制战报或下载 Markdown。');return;}try{await navigator.share({title:'English Cultivation Battle Report',text});markReportExported(x);notify('分享菜单已打开；如果有 ChatGPT，请选择它。');}catch(err){if(err?.name!=='AbortError')notify('无法打开分享菜单，请使用复制战报。');}}
function gatherStageAnchors(completedStage) {
  const j = data?.dailyJourney;
  const out = [];
  if (completedStage === 'sentences' || completedStage === 'listening') {
    const sessIds = new Set(j?.sessionIds || []);
    const atts = (data.attempts || []).filter(a => sessIds.has(a.sessionId));
    for (const a of atts.slice(-3)) {
      const it = (data.items || []).find(x => x.id === a.itemId);
      if (it) out.push({ title: it.target || it.text, note: it.meaningZh || it.englishMeaning || '保持整句节奏与重音搭配' });
    }
  } else if (completedStage === 'speech') {
    for (const sp of (j?.speechAttempts || []).slice(-2)) {
      out.push({ title: sp.title || '演讲段落', note: '聚焦刚才的 2–3 个高分连接词与口语停顿节奏' });
    }
  } else if (completedStage === 'complexLab') {
    for (const ent of (data.complexLabProgress?.entries || []).slice(-3)) {
      out.push({ title: ent.frame || '高分复杂句骨架', note: ent.sentence || '用自己的已学词汇套入该从句骨架' });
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
    sentences: '不看屏幕，口头回忆刚才练过的 2 个核心搭配或句型骨架，并想一句可以用在雅思口语里的例句。',
    listening: '闭眼回想刚才听写时最容易听漏或连读吞音的 1–2 处词块，小声跟读一遍。',
    speech: '不看原稿，用 15 秒说出刚才演讲段落的核心论点 + 2 个高分连接词。',
    complexLab: '脱离提示词，快速口头造 1 句刚才练过的复杂句骨架（如让步/条件/定语从句）。',
  };
  const anchors = gatherStageAnchors(completedStage);
  const card = section('stage-consolidation-card');
  card.append(
    renderJourneyFlowRibbon(completedStage),
    el('div', `P1 阶段巩固小结 · ${doneLabel} → ${nextLabel}`, 'eyebrow'),
    h('h1', `「${doneLabel}」已完成 · 30–60 秒巩固缓冲`),
    p(prompts[completedStage] || '用 30 秒主动回忆刚才的核心收获，再进入下一模块。', 'lead')
  );
  const acts = lines(
    btn(stageGateRevealed ? '🙈 收起刚才练过的锚点' : '👁️ 查看刚才真实练过的锚点（解释反馈）', () => {
      stageGateRevealed = !stageGateRevealed;
      render();
    }, 'btn secondary'),
    btn(stageGateRestSec > 0 ? `🌿 静默巩固中（${stageGateRestSec}s）` : '🌿 开启 15 秒闭眼静默缓冲', () => {
      if (stageGateRestTimer) return;
      stageGateRestSec = 15;
      stageGateRestTimer = setInterval(() => {
        stageGateRestSec = Math.max(0, stageGateRestSec - 1);
        if (stageGateRestSec === 0) {
          clearInterval(stageGateRestTimer);
          stageGateRestTimer = null;
          notify('✨ 15 秒静默巩固完成，大脑已清空残留，继续下一关！');
        }
        if (page === 'stageSummary') render();
      }, 1000);
      render();
    }, 'btn ghost'),
    btn(`📤 先导「${doneLabel}」战报`, () => exportStageCheckpointHandover(completedStage), 'btn secondary'),
    btn(`▶ 进入下一关（${nextLabel}）`, dismissStageGateAndContinue, 'btn primary')
  );
  card.append(acts);
  if (stageGateRevealed) {
    const revBox = section('panel soft');
    revBox.append(el('div', '本阶段真实训练锚点', 'eyebrow'));
    if (anchors.length) {
      anchors.forEach(a => revBox.append(p(`• **${a.title}**：${a.note}`, 'tiny')));
    } else {
      revBox.append(p('• 本阶段已完成，建议直接闭眼回忆 2 个刚才印象最深的表达后进入下一关。', 'tiny'));
    }
    card.append(revBox);
  }
  app.append(card);
}
function renderSummary(){const x=reportFor();if(!x){setPage('home');return;}app.append(el('div','修炼战报 · BATTLE REPORT','eyebrow'),h('h1','Session Complete'),renderGritQuoteBanner('complete',(data.reports?.length||0)),p('基于本机真实训练记录生成。','lead'));
const cue=buildEndOfDayContinuationCue(data);
const cueCard=div('continuation-cue-card');
cueCard.append(el('span',`🌱 明天从这接上：${cue.headline}`,'tiny'),btn(`▶ ${cue.actionLabel}`,()=>{if(cue.actionType==='radio_mark'&&cue.payload){radioOpen=true;if(cue.payload.channel)radioChannel=cue.payload.channel;refreshRadioTracks();const idx=Math.max(0,radioEpisodes.findIndex(e=>e.id===cue.payload.episodeId));playRadioPodcastAt(idx,{startAtSec:cue.payload.resumeAtSec});}else if(cue.actionType==='radio_moment'&&cue.payload){radioOpen=true;if(cue.payload.channel)radioChannel=cue.payload.channel;refreshRadioTracks();const idx=Math.max(0,radioEpisodes.findIndex(e=>e.id===cue.payload.episodeId));playRadioPodcastAt(idx,{startAtSec:cue.payload.resumeAtSec});}else{setPage('home');}},'btn primary small-btn'));
try{const _hl=createSessionHighlightStrip(x,getStreamAQueue(data).length);if(_hl)app.append(_hl);}catch{}
app.append(cueCard);const exitTicketCard=renderClosingExitTicketCard();if(exitTicketCard)app.append(exitTicketCard);
const weekPairs=buildWeeklyThreePairHighlights(data);
if(weekPairs.length){const wpBox=section('panel soft');wpBox.append(el('div','本周三组真实对照 · EVIDENCE PAIRS','eyebrow'));weekPairs.forEach(pair=>wpBox.append(p(`• ${pair.label}：${pair.detail}`,'tiny')));app.append(wpBox);}const row=div('grid-3 report-summary');const vocabDone=x.vocabulary_practice_evidence?.summary?.answered||0;row.append(statistic('实际训练',fmtTime(x.active_seconds*1000)),statistic(vocabDone?'触控词汇识别':'单词完成',vocabDone||(x.mode_breakdown?.words||0)),statistic('句听与输出词数',x.discourse_summary?.totalOutputWords?`${x.discourse_summary.totalOutputWords} 词`:((x.mode_breakdown?.sentences||0)+(x.mode_breakdown?.listening||0))));app.append(row);
if(x.module_coverage){const overview=section('daily-journey-card');overview.append(h('h2','今日全流程完成情况（11.0 战报）'),p(`正向累计 ${fmtTime(x.active_seconds*1000)} · 参考目标 ${x.target_minutes||'未设置'} 分钟 · 阅读用时 ${Math.round((x.reading_seconds||0)/60)} 分钟`,'subtle'));for(const m of x.module_coverage)overview.append(p(`${m.status==='completed'?'✓':'◐'} ${m.label||m.stage}：${m.status==='completed'?'模块完成':m.status==='partial'?'部分完成':'未完成'}${m.count!==undefined?` · ${m.count} 项`:''}`,'tiny'));app.append(overview);}
const box=section();box.append(h('h2','K / V / N Self-Rating'));const r=div('grid-3');r.append(statistic('K · 会用',x.ratings_summary?.K||0),statistic('V · 模糊',x.ratings_summary?.V||0),statistic('N · 不会',x.ratings_summary?.N||0));box.append(r,p(`评级作答：${x.total_rated_attempts||0} · 未评级：${x.unrated_attempts||0} · 词汇：${x.mode_breakdown?.words||0} · 句子：${x.mode_breakdown?.sentences||0} · 听力：${x.mode_breakdown?.listening||0}`,'tiny'),p(`新内容：${x.learning_breakdown?.new_items||0} · 学习中：${x.learning_breakdown?.learning_stage_items||0} · 复习：${x.learning_breakdown?.review_items||0}`,'tiny'),p(`独立初答：${x.prompt_stats?.first_attempt_independent||0} · 使用提示：${x.prompt_stats?.prompted||0} · 查看中文：${x.prompt_stats?.viewed_chinese||0} · 查看答案：${x.prompt_stats?.viewed_answer||0} · 错题重练：${x.prompt_stats?.retried_after_error||0}`,'tiny'),p(`导出状态：${x.sync_status==='NOT_SUBMITTED'?'本地已保存':'已导出'}（不代表外部系统已同步）`,'tiny'));
if(Array.isArray(x.attempts)){const details=document.createElement('details');details.className='report-details';details.append(el('summary','展开逐项学习记录'));const list=el('ul','','list');x.attempts.forEach(a=>{const li=el('li');li.append(el('div',`${a.target||a.item_id} · ${a.module||a.content_type} · ${a.rating||'未评级'}`,'item-title'),el('div',`你的回答：${a.user_answer||'（空）'} · 参考：${a.reference_answer||'—'}${a.prompt_used?' · 使用提示':''}${a.retried_after_error?' · 已重练':''}`,'item-sub'));list.append(li);});details.append(list);box.append(details);}
if(x.vocabulary_practice_evidence?.interferenceRadar?.pairs?.length){const radarBox=section('interference-radar-report');const radar=x.vocabulary_practice_evidence.interferenceRadar;radarBox.append(el('div','顽固易混词对雷达 · INTERFERENCE RADAR (11.0)','eyebrow'),h('h3',`本次识别发现 ${radar.totalConfusedPairs} 组易混词对（同轮微回炉已修正 ${x.vocabulary_practice_evidence.summary?.rehearsedCorrect||0} 词）`));radar.pairs.slice(0,8).forEach(pair=>{radarBox.append(p(`• ${pair.target} ↔ ${pair.distractor}｜${pair.contrastAnchor||pair.targetSense}`,'tiny'));});box.append(radarBox);}
if(x.discourse_summary?.analyzedResponses){
  const dx=x.discourse_summary;
  const dxBox=section('discourse-xray-card');
  dxBox.append(
    el('div','零幻觉客观表达体检汇总 · EXPRESSION X-RAY','eyebrow'),
    h('h3',`共分析 ${dx.analyzedResponses} 篇英文输出 · 总计 ${dx.totalOutputWords} 词 · 均句长 ${dx.avgSentenceWords} 词 · 词汇多样性 ${Math.round((dx.avgLexicalDiversity||0)*100)}%`),
    p(`目标词块命中：${dx.targetHits?.length?dx.targetHits.join(' · '):'暂无'} ｜ 待补词块：${dx.targetMissed?.length?dx.targetMissed.join(' · '):'无'}`,'tiny'),
    p(`今日词包主动复用：${dx.packWordsReused?.length?dx.packWordsReused.join(' · '):'暂无'} ｜ 逻辑衔接词：${dx.cohesionMarkersUsed?.length?dx.cohesionMarkersUsed.join(' · '):'暂无'}`,'tiny'),
    p(dx.integrityNotice,'tiny')
  );
  box.append(dxBox);
}
if(x.fsrs_shadow){
  const fsBox=section('panel soft fsrs-shadow-panel');
  fsBox.append(
    el('div','FSRS 6.3.2 记忆半衰期 · SHADOW SCHEDULER','eyebrow'),
    p(`合格独立回忆事件：${x.fsrs_shadow.qualifiedIndependentEvents||0} 次 · 已建档：${x.fsrs_shadow.trackedCards||0} 张 · 平均稳定度：${x.fsrs_shadow.avgStabilityDays||0} 天 · 高风险/到期：${x.fsrs_shadow.highRiskCount||0} 张（已排除触控选择/提示 ${x.fsrs_shadow.excludedNonIndependentOrUnrated||0} 次）`,'tiny')
  );
  box.append(fsBox);
}
if(x.reading_analysis?.marks?.length){const marks=section('reading-marks-report');marks.append(h('h3','Marked Words'));x.reading_analysis.marks.forEach(mark=>marks.append(p(`${mark.wordText||mark.normalizedWord} · ${mark.savedStatus==='SAVED'?'已保存':'未保存'} · ${mark.originalSentence||''}`,'tiny')));box.append(marks);}
const handoff=section('report-handoff');
handoff.append(h('h3','交接给中央仙窍'),
  p('下载一个 ZIP（战报、学习包、结构化反馈及本机可读取的录音）。下载后请发送给中央仙窍；网站不会自动上传。','subtle'));
const primary=lines(
  btn('下载完整交接包 ZIP',()=>exportCentralHandover(true),'btn primary'),
  btn('Back Home',()=>setPage('home'),'btn ghost'));
primary.classList.add('report-primary-actions');
const p0Checklist=createHandoverChecklistPanel({report:x,data,expectedRecordingIds:reportRecordingIds(x),listRecordingsFn:()=>listRecordings()});
if(p0Checklist)handoff.append(p0Checklist);
try{const _hoPrev=createHandoverContentsPreview({report:x,streamACount:getStreamAQueue(data).length,recordingCount:reportRecordingIds(x).length,hasPack:Boolean(data.dailyPack)});if(_hoPrev)handoff.append(_hoPrev);}catch{}
handoff.append(primary);
if(lastHandoverExportStatus&&(!lastHandoverExportStatus.reportId||lastHandoverExportStatus.reportId===x.report_id)){
  handoff.append(p(`最近导出结果（${lastHandoverExportStatus.fileCount} 个文件）：${lastHandoverExportStatus.summaryText}${lastHandoverExportStatus.complete?'':' · 已有材料已保存'}`,lastHandoverExportStatus.complete?'success tiny':'error tiny'));
}
const more=document.createElement('details');
more.className='report-details report-export-options';
more.append(el('summary','其他导出方式（备用）'),
  lines(
    btn('交接包 ZIP（不含录音）',()=>exportCentralHandover(false),'btn secondary'),
    btn('复制文字战报',()=>copyReport(x),'btn ghost'),
    btn('生成下次学习依据',copyCentralFeedback,'btn ghost'),
    btn('Export JSON',exportCentralFeedback,'btn ghost'),
    btn('分享文字战报',()=>shareReport(x),'btn ghost'),
    btn('Download Markdown',()=>exportReportMarkdown(x),'btn ghost'),
    btn('下载 JSON',()=>exportReportJSON(x),'btn ghost')));
handoff.append(more);
box.append(handoff);
app.append(box);app.append(renderV19WeeklyEvidenceCard());
}
function renderReports(){app.append(el('div','修炼战报 · ARCHIVE','eyebrow'),h('h1','Study Reports'),p('本机修炼战报归档。','lead'));try{const _rm=createReportsMilestoneStrip(data.reports||[]);if(_rm)app.append(_rm);}catch{}if(!data.reports?.length){const box=section();box.append(h('h2','No Reports Yet'),p('完成一次训练后，这里会生成结构化战报。','subtle'));app.append(box);return;}const list=el('ul','','list');data.reports.slice().reverse().forEach(report=>{const li=el('li');const info=div();info.append(el('div',new Date(report.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),'item-title'),el('div',`${modeLabel(report.mode)} · ${report.total_rated_attempts||0} 次评级作答 · ${report.unrated_attempts||0} 条未评级 · ${report.sync_status==='NOT_SUBMITTED'?'本地已保存':'已导出'}`,'item-sub'));const side=div('head-actions');side.append(btn('打开',()=>{lastSessionSummary=report;setPage('summary');},'btn ghost'),btn('JSON',()=>exportReportJSON(report),'btn ghost'));li.append(info,side);list.append(li);});const box=section();box.append(list,lines(btn('导出最新 Markdown',()=>exportReportMarkdown(data.reports.at(-1)),'btn primary'),btn('导出最新 JSON',()=>exportReportJSON(data.reports.at(-1)),'btn'),btn('导出完整中央交接包',()=>exportCentralHandover(false),'btn secondary'),btn('交接包（含录音）',()=>exportCentralHandover(true),'btn ghost'),btn('生成下次学习依据',copyCentralFeedback,'btn secondary'),btn('Export JSON',exportCentralFeedback,'btn ghost')));if(data.dailyJourney?.finishedAt)box.append(btn('重新导出修复后的 Battle Report（保留原报告）',rebuildJourneyReport,'btn secondary'));app.append(box);}
let importRaw='',importFilename='';
function preserveSourcePack(raw,parsed,filename){
  if(!isSupportedSourcePackSchema(parsed?.schema_version)||!String(parsed?.pack_id||'').trim())return {unavailableReason:'原始 JSON 不是带 pack_id 的 schema_version 2.0 学习包。'};
  const bytes=new TextEncoder().encode(raw);
  if(bytes.length>5_000_000)return {unavailableReason:'原始学习包超过 5 MB，未写入本机 Journey 状态以避免存储压力。'};
  return {raw,packId:String(parsed.pack_id).trim(),schemaVersion:String(parsed.schema_version||'2.0'),provenance:{type:'imported_daily_pack',fileName:filename||'learning-pack.json',importedAt:new Date().toISOString()}};
}
function inputStudyZip(){const x=el('input','','input');x.type='file';x.accept='.zip,application/zip';x.addEventListener('change',async()=>{const file=x.files?.[0];if(!file)return;if(file.size>100*1024*1024){notify('配音学习包过大，请控制在 100 MB 以内。');return;}try{const files=await unpackSpeechZip(file),packFile=files.find(item=>item.name==='learning-pack.json')||files.find(item=>/\.json$/i.test(item.name)&&!/^speech-manifest|^manifest|^package-info$/i.test(item.name.replace(/\.json$/i,'')));if(!packFile){const audioOnlyManifest=files.find(item=>item.name==='speech-manifest.json'||item.name==='manifest.json');if(audioOnlyManifest){await importOfflineRadioZipFile(file);return;}throw Error('ZIP中没有学习包 JSON。');}const packRaw=await packFile.text();let pack;try{pack=JSON.parse(packRaw);}catch{throw Error('学习包 JSON 无法解析。');}const infoFile=files.find(item=>item.name==='package-info.json');const manifestFile=files.find(item=>item.name==='speech-manifest.json'||item.name==='manifest.json');if(infoFile){const info=JSON.parse(await infoFile.text());if(info.schema_version&&!isSupportedSourcePackSchema(info.schema_version))throw Error('ZIP学习包 schema_version 不受支持。');if(info.pack_id&&String(info.pack_id)!==String(pack.pack_id||''))throw Error('ZIP package-info 与学习包 pack_id 不一致。');if(info.manifest_sha256&&manifestFile){const manifestHash=await sha256Hex(new Uint8Array(await manifestFile.arrayBuffer()));if(manifestHash!==info.manifest_sha256)throw Error('ZIP speech-manifest SHA-256 校验失败。');}}let audioSummary=null;const hasManifest=Boolean(manifestFile);if(hasManifest)audioSummary=await importSpeechClips(files);if(Array.isArray(pack.comic_theater||pack.comicTheater)&&(pack.comic_theater||pack.comicTheater).length&&typeof importPackImages==='function'){try{await importPackImages(files,pack.pack_id||'',pack.comic_theater||pack.comicTheater);}catch{}}await chooseImport(packRaw,packFile.name);if(draft&&draft.pack&&!draft.error){const confirmBtn=document.querySelector('#import-preview button.btn.primary');if(confirmBtn)confirmBtn.click();}if(audioSummary){notify(`ZIP学习包已自动导入并开启今日完整学习；自然语音 ${(audioSummary.imported||0)+(audioSummary.skipped||0)}/${audioSummary.total} 段就绪${audioSummary.skipped?`（含缓存复用 ${audioSummary.skipped} 段）`:''}${audioSummary.missing?`，缺失 ${audioSummary.missing} 段`:''}。`);}else notify('ZIP学习包已自动导入并开启今日完整学习；未包含自然语音清单，将使用设备朗读。');}catch(error){notify(`ZIP学习包读取失败：${error.message}`);}finally{x.value='';}});return x;}
function inputFile(accept,fn){const x=el('input','','input');x.type='file';x.accept=accept;x.addEventListener('change',async()=>{const file=x.files?.[0];if(!file)return;if(file.size>3_000_000){notify('文件过大，请选择小于 3 MB 的文件。');return;}try{await fn(await file.text(),file.name);}catch(e){notify(`读取文件失败：${e.message}`);}});return x;}
function showCardDialog(item){document.getElementById('card-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='card-dialog';const card=section('switch-dialog card-dialog');const history=data.attempts.filter(attempt=>attempt.itemId===item.id).slice(-8).reverse();card.append(el('div','卡片详情 · CARD DETAIL','eyebrow'),h('h2',item.kind==='word'?item.target:item.text),p(`${item.status==='UNTESTED'?'未测试':item.status} · ${item.paused?'已暂停复习':'正在复习'} · ${item.attempts||0} 次记录`,'subtle'));if(item.example)card.append(p(item.example,'small-block'));if(item.context)card.append(p(`原文上下文：${item.context}`,'hint'));if(item.meaningZh)card.append(p(`中文释义：${item.meaningZh}`,'hint'));const list=el('ul','','list');if(history.length)history.forEach(row=>{const li=el('li');li.append(el('span',`${row.status||'?'} · ${row.answer||'跳过'} · ${row.initial_check?.status||'未检查'}`,'item-sub'),el('span',new Date(row.at).toLocaleDateString('zh-CN'),'chip'));list.append(li);});else list.append(el('li','还没有真实练习记录。','item-sub'));card.append(h('h3','Recent Practice'),list,lines(btn('编辑卡片',()=>{backdrop.remove();showEditDialog(item);},'btn primary'),btn('Close',()=>backdrop.remove(),'btn ghost')));backdrop.append(card);document.body.append(backdrop);}
function showEditDialog(item){document.getElementById('edit-dialog')?.remove();const backdrop=div('switch-backdrop');backdrop.id='edit-dialog';const card=section('switch-dialog card-dialog');const target=textInput(item.kind==='word'?item.target:item.text,'英文目标内容');const example=textarea(item.kind==='word'?item.example:item.context||item.text,'English example or original sentence');const meaning=textInput(item.meaningZh||'','可选中文释义');const tags=textInput((item.tags||[]).join('、'),'标签，用顿号分隔');card.append(el('div','编辑学习卡片','eyebrow'),p('修改资料不会清除历史 K/V/N、作答或复习日期。','subtle'),field(item.kind==='word'?'目标词或词块':'原句',target),field('英文例句或上下文',example),field('中文释义（可选）',meaning),field('标签（可选）',tags),lines(btn('保存修改',()=>{const nextTarget=target.value.trim(),nextExample=example.value.trim();if(!nextTarget||!nextExample){notify('英文目标和例句不能为空。');return;}if(item.kind==='word'){item.target=nextTarget;item.example=nextExample;}else{item.text=nextTarget;item.context=nextExample;}item.meaningZh=meaning.value.trim();item.tags=tags.value.split(/[、,;|]/).map(x=>x.trim()).filter(Boolean);if(!save())return;backdrop.remove();notify('卡片资料已更新，历史记录保留。');render();},'btn primary'),btn('Cancel',()=>backdrop.remove(),'btn ghost')));backdrop.append(card);document.body.append(backdrop);}
function chooseImport(raw,filename){importRaw=raw;importFilename=filename;draft=null;try{if(filename.toLowerCase().endsWith('.json')){const parsed=JSON.parse(raw);if(isFullBackup(parsed))throw Error('这是完整数据备份，请从“设置 → 恢复 JSON 备份”导入；学习包入口只接受 daily learning pack。');if(parsed.schema_version==='yandao_unified_dual_channel_v1.0'&&Array.isArray(parsed.active_web_bridge_items)){const res=importDualChannelBridgePayload(data,parsed);if(save())notify(`已导入纸网双端桥接包：共 ${res.total} 条（新增 ${res.added} / 更新 ${res.updated}），纸端复习绝不隐藏网站内容。`);render();return;}if(!Array.isArray(parsed.items)&&Array.isArray(parsed.weaknesses)){draft={items:[],readings:[],weaknesses:parsed.weaknesses,transferTasks:Array.isArray(parsed.transfer_tasks)?parsed.transfer_tasks:[],errors:[],sourceType:'weakness'};}else{draft=recordsFromLearningPack(parsed,{source:'中央仙窍英语资料库'});draft.sourcePack=preserveSourcePack(raw,parsed,filename);if(draft.sourcePack.unavailableReason)draft.sourcePackUnavailableReason=draft.sourcePack.unavailableReason;}}else draft=filename.toLowerCase().endsWith('.csv')?recordsFromCSV(raw,{includeExamples:true,source:filename}):sentencesFromText(raw,{source:filename});if(!draft.items.length&&!(draft.readings||[]).length&&!(draft.weaknesses||[]).length&&!draft.storyPractice&&!(draft.speeches||[]).length&&!(draft.vocabularyPractice||[]).length&&!(draft.comicTheater||[]).length)throw Error('学习包没有可识别的英语材料。');if(!filename.toLowerCase().endsWith('.csv')&&!filename.toLowerCase().endsWith('.json'))draft.reading={id:`reading:${Date.now()}`,title:filename,source:filename,text:raw,createdAt:new Date().toISOString()};notify(`预览已准备：${draft.items.length} 张卡片${draft.storyPractice?'，含纸上故事练习':''}${draft.weaknesses?.length?`，${draft.weaknesses.length} 个弱项`:''}。`);}catch(e){draft={error:e.message};notify(`导入预览失败：${e.message}`);}render();}
function renderLibrary(){app.append(el('div','资料库 · LIBRARY','eyebrow'),h('h1','Library'),p('支持每日学习包 ZIP / JSON、CSV 与文本导入。','lead'));
try{const _libCard=createLibraryPackStatusCard(data);if(_libCard)app.append(_libCard);}catch{}
const panel=section();panel.append(h('h2','Import Study Pack'),p('导入每日学习包后自动分配全部模块。','subtle'));
panel.append(lines(btn('打开英语阅读室',()=>setPage('reading'),'btn secondary')));panel.append(field('导入每日学习包 ZIP（JSON + speech-manifest.json + MP3）',inputStudyZip()),field('从 iPhone“文件”App 选择资料',inputFile('.json,.csv,.txt,.md,application/json,text/csv,text/plain',chooseImport)));
const text=textarea('',`Paste English sentences or a short story here…`);text.rows=5;panel.append(field('或粘贴英文材料',text),lines(btn('预览粘贴内容',()=>chooseImport(text.value,'Pasted English text'),'btn secondary')));
const opt=div('setup-options');const toggle=el('input');toggle.type='checkbox';toggle.id='examples';toggle.checked=true;const lab=el('label');lab.htmlFor=toggle.id;lab.append(toggle,el('span','同时从词汇例句生成句子卡'));opt.append(lab);panel.append(opt);
toggle.addEventListener('change',()=>{if(importFilename.toLowerCase().endsWith('.csv')&&importRaw){try{draft=recordsFromCSV(importRaw,{includeExamples:toggle.checked,source:importFilename});updatePreview();}catch(e){notify(e.message);}}});
function updatePreview(){const preview=document.getElementById('import-preview');if(preview)preview.replaceChildren(createPreview());}
function createPreview(){const wrap=div();if(!draft)return wrap;if(draft.error){wrap.append(p(draft.error,'error'));return wrap;}const vocabChoiceCount=(draft.vocabularyPractice||draft.pack?.vocabularyPractice||[]).length,words=draft.items.filter(x=>x.kind==='word').length+vocabChoiceCount,sentences=draft.items.filter(x=>x.kind==='sentence'&&x.module!=='listening').length,listening=draft.items.filter(x=>x.module==='listening').length,readings=(draft.readings||[]).length,weaknesses=(draft.weaknesses||[]).length;
  wrap.append(h('h3',draft.pack?`${draft.pack.title} · 总学习包预览`:weaknesses?`弱项资料预览 · ${weaknesses} 个弱项`:`导入预览 · ${words} 个词汇 / ${sentences} 个句子`));if(draft.pack)wrap.append(p(`自动识别：炼词 ${words} · 炼句 ${sentences} · 阅读 ${readings} · 听力 ${listening} · 综合输出 ${draft.pack.transferTasks?.length||0} · 英语演讲 ${draft.pack.speechIds?.length||0} · 纸上故事 Section ${draft.pack.storyPractice?.stories?.reduce((sum,story)=>sum+story.sections.length,0)||0} · 建议 ${draft.pack.recommendedMinutes||data.settings.duration||40} 分钟（不强制）`,'subtle'));if(draft.pack)wrap.append(p(`来源：${draft.pack.source} · 日期：${draft.pack.createdAt||'未提供'} · 共 ${draft.items.length} 项。`,'subtle'));if(weaknesses)wrap.append(p(`这些弱项会保留来源和独立测试状态，不会自动写成 N。`,'subtle'));if(draft.errors?.length)wrap.append(p(`${draft.errors.length} 项质量提示：${draft.errors.slice(0,3).join('；')}`,'error'));
const list=el('ul','','preview-list list');(draft.readings||[]).slice(0,4).forEach(x=>{const li=el('li');li.append(el('span',x.title,'item-title'),el('span','阅读','chip'));list.append(li);});draft.items.slice(0,8).forEach(x=>{const li=el('li');li.append(el('span',x.kind==='word'?x.target:x.text,'item-title'),el('span',x.kind,'chip'));list.append(li);});wrap.append(list);
wrap.append(lines(btn(draft.pack?'确认导入一份文件并开始综合学习':'确认导入这些项目',()=>{
  const isPack=Boolean(draft.pack),packMeta=draft.pack;
  if(isPack&&data.dailyJourney&&!data.dailyJourney.finishedAt&&data.dailyJourney.packId!==packMeta.packId){
    if(!confirm('上一个综合学习包还有未完成模块。确定切换到新学习包？旧作答和战报仍会保留。'))return;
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
  let _streamAReset={cleared:false,clearedCount:0};if(isPack){const _prevPackId=data.dailyPack?.packId||'';_streamAReset=resetStreamAQueueForNewPack(data,packMeta.packId,_prevPackId);data.dailyPack={...packMeta,itemIds:merged.itemIds,readingIds,speechIds:[...new Set(speechIds)],transferTasks:packMeta.transferTasks||[],spellingTasks:packMeta.spellingTasks||[],vocabularyPractice:packMeta.vocabularyPractice||draft.vocabularyPractice||[],originalWordArchive:packMeta.originalWordArchive||draft.originalWordArchive||[],originalSpellingArchive:packMeta.originalSpellingArchive||draft.originalSpellingArchive||[],storyPractice:packMeta.storyPractice||null,microLessons:packMeta.microLessons||[],dialogueScenarios:packMeta.dialogueScenarios||[],listeningDiagnostics:packMeta.listeningDiagnostics||[],sourcePack:draft.sourcePack||null,sourcePackUnavailableReason:draft.sourcePackUnavailableReason||null};data.packHistory=[...(data.packHistory||[]).filter(x=>x&&x.packId!==packMeta.packId).map(slimPackHistoryEntry),slimPackHistoryEntry(data.dailyPack)].filter(Boolean).slice(-10);ensureVocabularyInActiveJourney();}
  if(!save())return;
  notify(`已识别并导入：词汇 ${words}、句子 ${sentences}、阅读 ${readings}、听力 ${listening}、演讲 ${(draft.speeches||[]).length}、弱项 ${weaknesses}。${_streamAReset.clearedCount?`已自动清空上一包遗留的 ${_streamAReset.clearedCount} 条 Stream A 队列。`:''}`);
  draft=null;importRaw='';if(isPack)startDailyJourney();else render();
},'btn primary'),btn('取消预览',()=>{draft=null;importRaw='';render();},'btn')));return wrap;}
const preview=div();preview.id='import-preview';preview.append(createPreview());panel.append(preview);app.append(panel);
const my=section();const header=div('row wrap');header.append(h('h2',`我的资料 · ${data.items.length} 张卡片`));const controls=div('head-actions');const search=el('input','','input');search.type='search';search.placeholder='搜索资料';search.value=searchTerm;search.style.maxWidth='220px';search.setAttribute('aria-label','搜索资料库');search.addEventListener('input',()=>{searchTerm=search.value;showList();});const select=el('select','','select');select.setAttribute('aria-label','筛选学习卡片');select.style.width='auto';const filterOptions=[['all','全部'],['word','单词'],['sentence','句子'],['content:Stories','故事'],['content:Reading Materials','阅读材料'],['content:IELTS','IELTS'],['content:Teaching Materials','教学材料'],['content:Other Sources','其他来源'],['due','到期'],['untested','未测试'],['status:K','K｜会用'],['status:V','V｜模糊'],['status:N','N｜不会'],['paused','已暂停'],['archived','已归档']];for(const [value,label] of filterOptions){const opt=el('option',label);opt.value=value;select.append(opt);}const tagSet=[...new Set(data.items.flatMap(x=>x.tags||[]))].filter(Boolean).slice(0,20);for(const tag of tagSet){const opt=el('option',`标签：${tag}`);opt.value=`tag:${tag}`;select.append(opt);}const sourceSet=[...new Set(data.items.map(x=>x.source).filter(Boolean))].slice(0,20);for(const source of sourceSet){const opt=el('option',`来源：${source}`);opt.value=`source:${source}`;select.append(opt);}select.value=filter;select.addEventListener('change',()=>{filter=select.value;showList();});controls.append(search,select);header.append(controls);my.append(header);
const listContainer=div();const showList=()=>{listContainer.replaceChildren();const q=normalized(searchTerm);const matches=data.items.filter(x=>(filter==='all'||x.kind===filter||(filter.startsWith('content:')&&x.contentType===filter.slice(8))||(filter.startsWith('status:')&&x.status===filter.slice(7))||(filter.startsWith('tag:')&&(x.tags||[]).includes(filter.slice(4)))||(filter.startsWith('source:')&&x.source===filter.slice(7))||(filter==='due'&&isDue(x))||(filter==='untested'&&x.status==='UNTESTED')||(filter==='paused'&&x.paused)||(filter==='archived'&&x.archived))&&(!q||normalized([x.target,x.example,x.text,x.source,x.group].join(' ')).includes(q)));const count=p(`${matches.length} 张匹配卡片`,'tiny');listContainer.append(count);if(!matches.length){listContainer.append(div('empty'));listContainer.lastChild.textContent='没有匹配的资料。';return;}const list=el('ul','','list');for(const x of matches.slice(0,50)){const li=el('li');const info=div();info.append(el('div',x.kind==='word'?x.target:x.text,'item-title'),el('div',`${x.contentType||x.group||x.kind} · ${x.source||'未知来源'}${x.tags?.length?` · ${x.tags.join('、')}`:''}`,'item-sub'));const side=div('head-actions');side.append(el('span',x.archived?'已归档':x.paused?'已暂停':x.status==='UNTESTED'?'未测试':x.status,'chip'));side.append(btn('Details',()=>showCardDialog(x),'btn ghost'),btn('编辑',()=>showEditDialog(x),'btn ghost'),btn(x.archived?'恢复':'归档',()=>{x.archived=!x.archived;if(save())render();},'btn ghost'),btn(x.paused?'恢复复习':'暂停复习',()=>{x.paused=!x.paused;if(save())render();},'btn ghost'),btn('重新学习',()=>{x.learningStage='new';x.status='UNTESTED';x.dueAt=null;x.successStreak=0;if(save())render();},'btn ghost'));li.append(info,side);list.append(li);}listContainer.append(list);if(matches.length>50)listContainer.append(p(`显示前 50 条，共 ${matches.length} 条。可以继续搜索缩小范围。`,'tiny'));};
my.append(listContainer);showList();app.append(my);}
function download(name,text,mime='text/plain;charset=utf-8'){triggerIosSafeFileExport(name,new Blob([text],{type:mime}),mime);}
function exportBackup(){
  const time=new Date().toISOString();
  data.settings.lastBackupExportAttemptAt=time;
  if(!save())return;
  const snapshot=JSON.stringify({...data,activeSession:null,version:VERSION},null,2);
  download('english-mastery-backup-'+time.slice(0,10)+'.json',snapshot,'application/json');
  notify('已发起JSON下载，请在“文件”中确认保存；本备份不含录音，录音须单独导出。');
}
function exportHistory(){if(!data.attempts.length){notify('还没有可导出的练习历史。');return;}download(`english-mastery-history-${shanghaiDateStamp()}.csv`,makeCSV(data.attempts,['at','kind','itemId','status','answer','sessionId']),'text/csv;charset=utf-8');}
function importBackup(raw){let restored;try{restored=migrateBackupPayload(JSON.parse(raw));}catch(e){notify(`备份未导入：${e.message}`);return;}if(!confirm(`这份备份包含 ${restored.items.length} 张卡片、${restored.attempts.length} 次作答、${restored.readings.length} 篇文章和 ${restored.reports.length} 份战报。要合并吗？已有卡片、进度和资料会保留。`))return;const merged=mergeItems(data.items,restored.items);data=mergeBackupState(data,restored);if(!save())return;notify(`备份已合并：新增 ${merged.added} 张卡片，重复 ${merged.skipped} 张；文章和历史记录已验证保留。`);render();}
function readingParagraphs(text){return String(text||'').split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean);}
function selectionOffsetInParagraph(paragraph,selection){try{if(!selection?.rangeCount)return 0;const range=selection.getRangeAt(0);const before=range.cloneRange();before.selectNodeContents(paragraph);before.setEnd(range.startContainer,range.startOffset);return Math.max(0,before.toString().length);}catch{return 0;}}
function currentReadingSelection(reading,paragraphs){const selection=window.getSelection?.();const text=(selectedText||selection?.toString()||'').trim();if(!text)return null;const paragraphIndex=selectedParagraphIndex;const paragraphText=selectedParagraphText||paragraphs[paragraphIndex]||'';const paragraph=document.querySelector(`.reading-paragraph[data-paragraph-index="${paragraphIndex}"]`);const position=selection&&paragraph?selectionOffsetInParagraph(paragraph,selection):Math.max(0,paragraphText.indexOf(text));const contextInfo=readingSelectionContext(paragraphText,text,{paragraphIndex,startHint:position});if(!contextInfo)return null;return {text,paragraphIndex,position,contextInfo};}
function appendStoryRichText(box,segment){const re=/\*\*([^*\n]{1,60})\*\*/g;let last=0,match;while((match=re.exec(segment))!==null){if(match.index>last)box.append(document.createTextNode(segment.slice(last,match.index)));const strong=el('strong',match[1],'story-target-word');strong.title='点击用 AI 词典查看并朗读';strong.addEventListener('click',e=>{e.stopPropagation();openAiLexiconDrawer(match[1]);});box.append(strong);last=match.index+match[0].length;}if(last<segment.length)box.append(document.createTextNode(segment.slice(last)));}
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
function appendMarkedReadingSegment(box,text,marks,renderFn){let cursor=0;const ordered=(marks||[]).filter(mark=>String(mark?.wordText||'').trim()).sort((a,b)=>(Number(a.position)||0)-(Number(b.position)||0));for(const mark of ordered){const word=String(mark.wordText||'').trim(),start=resolveMarkStartInText(text,word,Number(mark.position),cursor);if(start<cursor)continue;renderFn(box,text.slice(cursor,start));const token=el('mark',text.slice(start,start+word.length),'reading-mark');if(mark.id)token.dataset.markId=mark.id;token.title='已标记生词；再次双击可取消';box.append(token);cursor=start+word.length;}renderFn(box,text.slice(cursor));return box;}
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
      arc.title='辅元连读';
      box.append(arc);
    }
    if(info.thoughtBreak){
      const slash=el('span',' / ','thought-slash');
      slash.setAttribute('aria-hidden','true');
      slash.title='意群停顿';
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
    strong.title='点击用 AI 词典查看并朗读';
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
      span.title='点击聚焦本句';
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
function toggleReadingMark(reading,paragraphs){const selected=currentReadingSelection(reading,paragraphs);if(!selected){notify('请先双击或长按选中一个英文词语，再点击标记。');return;}const isSentence=/[.!?]$/.test(selected.text)||selected.text.split(/\s+/).length>7;if(isSentence||selected.contextInfo.crossSentence){notify('生词标记请使用同一句中的英文单词或短语；整句仍可用“保存选中文本为卡片”。');return;}const mark={id:readingMarkId({readingId:reading.id,normalizedWord:normalized(selected.text),paragraphIndex:selected.paragraphIndex,position:selected.position}),readingId:reading.id,sourceTitle:reading.title,source:reading.source||'本机导入',paragraphIndex:selected.paragraphIndex,wordText:selected.text,normalizedWord:normalized(selected.text),originalSentence:selected.contextInfo.context,position:selected.position,markedAt:new Date().toISOString(),savedStatus:'UNSAVED',savedItemId:null,packId:reading.packId||data.dailyPack?.packId||null};const existing=(data.readingMarks||[]).find(item=>item.id===mark.id);data.readingMarks=existing?(data.readingMarks||[]).filter(item=>item.id!==mark.id):mergeReadingMarks(data.readingMarks||[],[mark]);if(save())render();}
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
      notify(`已取消生词标记：「${existing.wordText||cleanWord}」`);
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
    source:reading.source||'本机导入',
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
    notify(`🔖 已标记生词：「${cleanWord}」（已同步到收割台/电台/跨模块联动/战报）`);
    render();
  }
  return true;
}
function saveMarkedReadingWords(reading){const pending=(data.readingMarks||[]).filter(mark=>mark.readingId===reading.id&&mark.savedStatus!=='SAVED');if(!pending.length){notify('当前文章没有待保存的生词标记。');return;}const incoming=pending.map(mark=>({id:readingCardId({readingId:reading.id,kind:'word',target:mark.wordText,context:mark.originalSentence,source:reading.title}),kind:'word',contentType:'Words',target:mark.wordText,originalText:mark.wordText,example:mark.originalSentence,context:mark.originalSentence,readingId:reading.id,paragraphIndex:mark.paragraphIndex,source:reading.title,sourceTitle:reading.title,group:'Reading',tags:['Reading Materials'],learningStage:'new',createdAt:new Date().toISOString()}));const merged=mergeItems(data.items,incoming);data.items=merged.items;const byWord=new Map(incoming.map(item=>[item.id,item.id]));data.readingMarks=(data.readingMarks||[]).map(mark=>{const itemId=readingCardId({readingId:reading.id,kind:'word',target:mark.wordText,context:mark.originalSentence,source:reading.title});return mark.readingId===reading.id&&mark.savedStatus!=='SAVED'&&byWord.has(itemId)?{...mark,savedStatus:'SAVED',savedItemId:itemId}:mark;});if(!save())return;notify(`已保存 ${merged.added} 个新生词，${merged.skipped} 个已存在；原有 K/V/N 保持不变。`);render();}
function saveSelectedReadingText(reading,paragraphs){const selected=currentReadingSelection(reading,paragraphs);const text=(selected?.text||window.getSelection?.()?.toString()||'').trim();if(!text){notify('请先长按或拖动选中英文词语或句子。');return;}const contextInfo=selected?.contextInfo||readingSelectionContext(selectedParagraphText||paragraphs[selectedParagraphIndex]||'',text,{paragraphIndex:selectedParagraphIndex});if(!contextInfo){notify('无法定位所选文本的原句，请重新选择同一段中的英文内容。');return;}const isSentence=/[.!?]$/.test(text)||text.split(/\s+/).length>7;if(!isSentence&&contextInfo.crossSentence){notify('单词或词块不能跨句保存，请只选择一个句子中的表达。');return;}const kind=isSentence?'sentence':'word';const item=isSentence?{id:readingCardId({readingId:reading.id,kind,target:text,context:contextInfo.context,source:reading.title}),kind,contentType:'Reading Materials',text,originalText:text,context:contextInfo.context,readingId:reading.id,paragraphIndex:contextInfo.paragraphIndex,source:reading.title,group:'Reading',tags:['Reading Materials'],learningStage:'new',createdAt:new Date().toISOString()}:{id:readingCardId({readingId:reading.id,kind,target:text,context:contextInfo.context,source:reading.title}),kind,contentType:'Words',target:text,originalText:text,example:contextInfo.context,context:contextInfo.context,readingId:reading.id,paragraphIndex:contextInfo.paragraphIndex,source:reading.title,group:'Reading',tags:['Reading Materials'],learningStage:'new',createdAt:new Date().toISOString()};const merged=mergeItems(data.items,[item]);data.items=merged.items;if(!save())return;notify(merged.added?'已保存为新的复习卡片。':'这段内容已经存在，已关联到原卡片。');}
function touchSpellingInput(initial='',onSubmit){const wrap=section('spelling-touch-panel');let value=String(initial||'');const display=el('div',value||'（尚未输入）','spelling-touch-value');display.setAttribute('aria-live','polite');const update=()=>{display.textContent=value||'（尚未输入）';};const grid=div('spelling-letter-grid');for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){const b=btn(letter,()=>{value+=letter.toLowerCase();update();},'btn spelling-letter');b.setAttribute('aria-label',`添加字母 ${letter}`);grid.append(b);}wrap.append(field('触控拼写（不需要系统键盘）',display),grid,lines(btn('撤销最后一个字母',()=>{value=value.slice(0,-1);update();},'btn ghost'),btn('Clear',()=>{value='';update();},'btn ghost'),btn('提交触控拼写',()=>onSubmit(value,'touch_assisted'),'btn primary')));return wrap;}
function clearVocabFastAdvance(){if(vocabFastAdvanceTimer){clearTimeout(vocabFastAdvanceTimer);vocabFastAdvanceTimer=null;}}
function renderVocabularyStage(){
  const j=data.dailyJourney,tasks=journeyVocabularyTasks();
  if(!j||journeyStage()!=='vocabulary'){clearVocabFastAdvance();setPage('home');return;}
  j.vocabularyIndex=Math.max(0,Number.isInteger(j.vocabularyIndex)?j.vocabularyIndex:0);
  j.vocabularyAttempts=Array.isArray(j.vocabularyAttempts)?j.vocabularyAttempts:[];
  j.vocabularyDelayedQueue=Array.isArray(j.vocabularyDelayedQueue)?j.vocabularyDelayedQueue:[];
  j.wakeupDiscoveredIds=Array.isArray(j.wakeupDiscoveredIds)?j.wakeupDiscoveredIds:[];
  const allAttempts=[...(data.vocabularyAttempts||[]),...j.vocabularyAttempts];
  const findAttempt=taskId=>j.vocabularyAttempts.find(r=>r.taskId===taskId)||allAttempts.find(r=>r.taskId===taskId&&r.packId===j.packId)||null;

  if(j.vocabularyIndex>=tasks.length){
    const rehearsalQueue = !j.vocabularyRehearsalDone ? buildIntraSessionRehearsalQueue(tasks, j.vocabularyAttempts, { maxItems: 5 }) : [];
    if (rehearsalQueue.length > 0) {
      const item = rehearsalQueue[0];
      const isDefMode = Boolean(item.optionsAreDefinitions);
      if (isDefMode && item.target) {
        triggerVocabAutoPronounce(`rehearsal:${item.taskId}`, item.target);
      }
      const box = section("vocab-touch-stage vocab-rehearsal-stage");
      box.append(
        renderJourneyFlowRibbon("vocabulary"),
        h("h1", `错词回炉 · 剩余 ${rehearsalQueue.length} 词`)
      );
      const cueCard = section("vocab-prompt-card");
      if (isDefMode) {
        const wHead = div("vocab-word-header");
        wHead.append(
          h("h2", item.target || "目标词", "vocab-target-word"),
          btn("🔊 Pronounce", () => speakEnglish(item.target), "btn secondary small-btn")
        );
        cueCard.append(
          wHead,
          p(`请选择「${item.target}」最准确的英文释义：`, "vocab-prompt-text"),
          item.archivedExample ? p(`原句语境：${item.archivedExample}`, "hint") : el("span", "")
        );
      } else {
        cueCard.append(
          p(`核心英义：${item.targetSense || "结合原句语境回想"}`, "vocab-prompt-text"),
          item.maskedExample ? p(`语境填空：${item.maskedExample}`, "hint") : el("span", "")
        );
      }
      box.append(cueCard);
      const grid = div("vocab-options-grid");
      for (const opt of (item.options || [])) {
        const b = el("button", "", "vocab-option-btn");
        b.type = "button";
        b.append(el("span", opt.id, "vocab-option-key"), el("span", opt.text, "vocab-option-text"));
        b.addEventListener("click", () => {
          const isRight = (item.correctOptionIds || []).includes(opt.id);
          const att = j.vocabularyAttempts.find(r => r.taskId === item.taskId);
          if (att) {
            att.rehearsalCompleted = true;
            att.rehearsalPassed = isRight;
            att.rehearsalAt = new Date().toISOString();
          }
          if (!isDefMode && item.target && isVocabAutoPronounceOn()) {
            speakNaturalOrDevice(item.target, null, { silentMissing: true });
          }
          notify(isRight ? `✓ 微回炉修正成功：${item.target}` : `已记录微回炉，正确词条为：${item.target}（${item.targetSense || ""}）`);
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

  if(!Array.isArray(j.wakeupAntiSpoilerIds))j.wakeupAntiSpoilerIds=[];
  const dueDelayedIdx=vocabTriageFilter==='all'?j.vocabularyDelayedQueue.findIndex(item=>item&&!item.done&&j.vocabularyIndex>=Number(item.showAtIndex||0)):-1;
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
          notify(guessed ? `✅ 已唤醒「${task.target}」，6 题后换释义方式再考你！` : `🔁 已记住「${task.target}」语境线索，6 题后换题型检验。`);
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
  if(!prior&&!hideTargetNow&&task.target){
    triggerVocabAutoPronounce(`vocab:${task.id}`,task.target,task.audioUrl);
  }
  const progressPct=Math.round(((j.vocabularyIndex)/Math.max(1,tasks.length))*100);
  const topBar=div('vocab-stage-header is-compact-mobile');
  const topRow=div('row vocab-compact-head-row');
  topRow.append(h('h1',`触控词汇 ${j.vocabularyIndex+1} / ${tasks.length}`));
  try { const _stPill = createVocabStreakPill(j.vocabularyAttempts || []); if (_stPill) topRow.append(_stPill); } catch {}
  try { const _etaPill = createVocabEtaPill(j.vocabularyIndex || 0, tasks.length); if (_etaPill) topRow.append(_etaPill); } catch {}
  topBar.append(topRow);
  const vocabMetaRow=div('row wrap vocab-drawer-meta-row');
  vocabMetaRow.append(
    el('span',`${task.typeLabel||VOCAB_TYPE_LABELS[task.type]||'触控词汇'}`,'chip'),
    task.batchGroup?el('span',`🏷️ ${task.batchGroup}`,'chip'):el('span',''),
    task.isReviewMistake?el('span','🔁 历史错题回炉','chip'):el('span',''),
    isVocabMastered(task.target)?el('span','✨ 白名单熟词（故事复现）','chip'):el('span',''),
    (()=>{const _vc=el('span',`正向计时 ${fmtTime(journeyElapsedMs())}`,'chip');_vc.id='yd-vocab-journey-timer';_vc.dataset.liveJourneyTimer='正向计时 ';return _vc;})()
  );
  const barTrack=div('bar-track');const barFill=div('bar-fill');barFill.style.width=`${progressPct}%`;barTrack.append(barFill);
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
  const matchesVocabTriage = (t, mode) => {
    if (!t || mode === 'all') return true;
    if (mode === 'core') return isCoreTriageTask(t);
    if (mode === 'leech') return isLeechTriageTask(t);
    if (mode === 'wakeup') return isWakeupTriageTask(t);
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
    notify('✅ 当前分流档位已全部清完，已自动切回「全部待练」完成剩余词条。');
    return findNextUnansweredVocabIndex(tasks, j, data.vocabularyAttempts);
  };
  const ret85 = clampDesiredRetention(data.settings?.desiredRetention ?? (data.settings?.backlogRetentionMode === '90' ? 0.90 : 0.85)) <= 0.85;
  const coreTasksCount = tasks.filter(isCoreTriageTask).length;
  const leechTasksCount = tasks.filter(isLeechTriageTask).length;
  const wakeupTasksCount = tasks.filter(isWakeupTriageTask).length;
  const triageBar = div('vocab-triage-bar');
  triageBar.append(
    el('span', '✓ 单轮答对 1 次即出栈 · 双速分流', 'badge'),
    lines(
      btn(`全部待练 (${tasks.length})`, () => {
        vocabTriageFilter = 'all';
        const idxAll = findNextUnansweredVocabIndex(tasks, j, data.vocabularyAttempts);
        if (idxAll >= 0 && idxAll < tasks.length) j.vocabularyIndex = idxAll;
        render();
      }, vocabTriageFilter === 'all' ? 'btn primary small-btn' : 'btn ghost small-btn'),
      coreTasksCount ? btn(`🌅 核心抢救 (${coreTasksCount})`, () => {
        vocabTriageFilter = 'core';
        const idxCore = findNextTriageIndex(0);
        if (idxCore !== -1) j.vocabularyIndex = idxCore;
        render();
      }, vocabTriageFilter === 'core' ? 'btn primary small-btn' : 'btn ghost small-btn') : el('span', ''),
      leechTasksCount ? btn(`🚑 顽固急救 (${leechTasksCount})`, () => {
        vocabTriageFilter = 'leech';
        const idxLeech = findNextTriageIndex(0);
        if (idxLeech !== -1) j.vocabularyIndex = idxLeech;
        render();
      }, vocabTriageFilter === 'leech' ? 'btn primary small-btn' : 'btn ghost small-btn') : el('span', ''),
      wakeupTasksCount ? btn(`🔔 18词唤醒 (${wakeupTasksCount})`, () => {
        vocabTriageFilter = 'wakeup';
        const idxWake = findNextTriageIndex(0);
        if (idxWake !== -1) j.vocabularyIndex = idxWake;
        render();
      }, vocabTriageFilter === 'wakeup' ? 'btn primary small-btn' : 'btn ghost small-btn') : el('span', ''),
      btn(ret85 ? '⚙️ 保留率 85%（清积压省时）' : '⚙️ 保留率 90%（标准稳固）', () => {
        data.settings = data.settings || {};
        data.settings.desiredRetention = ret85 ? 0.90 : 0.85;
        data.settings.backlogRetentionMode = ret85 ? '90' : '85';
        save();
        notify(data.settings.desiredRetention <= 0.85 ? '已切至 85% 抗积压模式（已同步 FSRS 调度引擎）。' : '已切回 90% 标准稳固模式（已同步 FSRS 调度引擎）。');
        render();
      }, ret85 ? 'btn secondary small-btn' : 'btn ghost small-btn')
    )
  );
  const commuteBar=div('vocab-commute-bar');
  const batchLeft=vocabBatchTargetCount?Math.max(0,vocabBatchTargetCount-j.vocabularyIndex):Math.max(0,tasks.length-j.vocabularyIndex);
  commuteBar.append(
    el('span',vocabBatchTargetCount?`🎯 本段剩 ${batchLeft} 题（总计 ${tasks.length} 题）`:`剩余 ${Math.max(0,tasks.length-j.vocabularyIndex)} / ${tasks.length} 题`,'tiny'),
    lines(
      btn(autoPronOn?'🔊 进题自动读词:开':'🔇 进题自动读词:关',()=>{
        data.settings.vocabAutoPronounce=!autoPronOn;
        lastAutoPlayedKey='';
        save();
        notify(data.settings.vocabAutoPronounce?'已开启进题自动读词：看词自动念发音，填空题答后自动念发音。':'已关闭进题自动读词（静音刷题模式）。');
        render();
      },autoPronOn?'btn secondary small-btn':'btn ghost small-btn'),
      btn(fastOn?'⚡ 极速连刷:开':'⚡ 极速连刷:关',()=>{
        data.settings.vocabFastFlow=!fastOn;
        if(!data.settings.vocabFastFlow)clearVocabFastAdvance();
        save();
        notify(data.settings.vocabFastFlow?'已开启极速连刷：答对 1.1 秒自动进下一题，答错停下看辨析。':'已关闭极速连刷，每题手动点下一题。');
        render();
      },fastOn?'btn primary small-btn':'btn secondary small-btn'),
      allMistakes.length?btn(`🔁 错题本 (${allMistakes.length})`,()=>{
        vocabMistakeDrawerOpen=!vocabMistakeDrawerOpen;
        render();
      },vocabMistakeDrawerOpen?'btn primary small-btn':'btn ghost small-btn'):el('span',''),
      tasks.length>20?btn(vocabBatchTargetCount?'取消分段':'切 15 题小段',()=>{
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
  const filterName = vocabTriageFilter === 'core' ? '核心抢救' : vocabTriageFilter === 'leech' ? '顽固急救' : vocabTriageFilter === 'wakeup' ? '18词唤醒' : '全部待练';
  const remCount = Math.max(0, tasks.length - j.vocabularyIndex);
  toolsSummary.textContent = `⚙️ 筛选与快捷设置 · ${filterName} · 剩 ${remCount} 题${allMistakes.length ? ` · 错题 ${allMistakes.length}` : ''}`;
  const toolsBody = div('study-tools-body');
  toolsBody.append(vocabMetaRow);
  toolsBody.append(triageBar, commuteBar);
  toolsDrawer.append(toolsSummary, toolsBody);
  box.append(topBar, barTrack, toolsDrawer);
  if(vocabMistakeDrawerOpen&&allMistakes.length){
    const mBox=section('vocab-mistake-drawer');
    mBox.append(el('div',`🔁 历史错题回顾（累计 ${allMistakes.length} 词 · 点词即读发音）`,'eyebrow'));
    const mList=div('row wrap');
    allMistakes.slice(0,30).forEach(m=>{
      mList.append(btn(`🔊 ${m.target}`,()=>speakEnglish(m.target),'btn secondary small-btn'));
    });
    mBox.append(mList,p('新学习包导入后也会自动把历史错词编入「🔁 历史错题回炉」优先复测。','tiny'));
    box.append(mBox);
  }

  const promptCard=section('vocab-prompt-card');
  const vocabKindRow=div('vocab-kind-pill-row');
  const _isWakeup=Boolean(isDormantWakeupTask(task)||isDialogueDiscoveryTask(task)||task.fromWakeupDiscovery||task.antiSpoilerTransformed||task.antiSpoilerDelayed);
  if(_isWakeup)vocabKindRow.append(el('span','⚡ 唤醒词','vocab-kind-pill is-wakeup'));
  if(task.isDelayedRetry)vocabKindRow.append(el('span','🔄 隔题回马枪','vocab-kind-pill is-retry'));
  else if(task.isReviewMistake)vocabKindRow.append(el('span','🔁 历史错题','vocab-kind-pill is-mistake'));
  if(task.batchGroup)vocabKindRow.append(el('span',`🏷️ ${task.batchGroup}`,'vocab-kind-pill is-batch'));
  const _typeShort=String(task.typeLabel||VOCAB_TYPE_LABELS[task.type]||'').split('·')[0].trim();
  if(_typeShort)vocabKindRow.append(el('span',_typeShort,'vocab-kind-pill is-type'));
  if(vocabKindRow.childNodes.length)promptCard.append(vocabKindRow);
  const streamABtn=createStreamAQueueButton(data,{id:task.id,term:task.target||task.word||'',kind:'word',note:task.meaningZh||'',source:'vocabulary_stage'},{onChange:r=>{save();notify(r.queued?`已将“${task.target||''}”送入今晚 Stream A（共 ${r.count} 项）。`:`已从今晚 Stream A 移出（剩 ${r.count} 项）。`);}});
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
    if(blk.kind==='plain'){
      if((!hideTargetNow&&task.target&&isBoilerplatePrompt(blk.text))||(hasStructuredBlock&&isBoilerplatePrompt(blk.text)))return;
      promptBody.append(p(blk.text,'vocab-prompt-text'));
      return;
    }
    const itemBox=div(`vocab-prompt-block is-${blk.kind}`);
    if(blk.label)itemBox.append(el('div',blk.label,'vocab-prompt-chip'));
    const txtEl=p('','vocab-prompt-text'+(blk.kind==='sentence'?' is-sentence-text':' is-meaning-text'));
    if(blk.kind==='sentence'&&/_{2,}/.test(blk.text)){
      blk.text.split(/(_{2,})/).forEach(seg=>{
        if(/^_{2,}$/.test(seg))txtEl.append(el('span',seg,'vocab-blank'));
        else if(seg)txtEl.append(document.createTextNode(seg));
      });
    }else{
      txtEl.textContent=blk.text;
    }
    itemBox.append(txtEl);
    promptBody.append(itemBox);
  });
  if(promptBody.childNodes.length)promptCard.append(promptBody);
  const exampleLeaksTarget=Boolean(task.target&&task.archivedExample&&String(task.archivedExample).toLowerCase().includes(String(task.target).toLowerCase()));
  if(task.archivedExample&&!hideTargetNow&&!exampleLeaksTarget){
    promptCard.append(lines(btn('🔊 朗读原句语境',()=>speakEnglish(task.archivedExample),'btn ghost small-btn')));
  }
  box.append(promptCard);

  if(!prior){vocabQuestionShownAt=Date.now();vocabGuardUntil=Date.now()+300;}
  const v20Bar=div('v20-commute-bar');
  const curRet=clampDesiredRetention(data.settings?.desiredRetention??FSRS_DEFAULTS.desiredRetention);
  v20Bar.append(
    btn(isSilentCommuteOn()?'🚇 静音中':'🔊 有声',toggleSilentCommute,'btn ghost small-btn'),
    btn(curRet<=0.85?'⚡ 节能 85%':'🎯 标准 90%',()=>{data.settings=data.settings||{};data.settings.desiredRetention=curRet<=0.85?0.90:0.85;save();notify(`FSRS 目标留存率已切为 ${Math.round(data.settings.desiredRetention*100)}%`);render();},'btn ghost small-btn'),
    btn(data.settings?.vocabFastFlow?'⚡ 极简纯修中':'极简纯修',()=>{data.settings=data.settings||{};data.settings.vocabFastFlow=!data.settings.vocabFastFlow;save();notify(data.settings.vocabFastFlow?'⚡ 已开启极简纯修快刷流':'已关闭极简纯修自动切题');render();},'btn ghost small-btn')
  );
  toolsBody.append(v20Bar);
  const optionsGrid=div('vocab-options-grid');
  const recordChoice=(optionId,skipped=false)=>{
    if(prior)return;
    const check=skipped?{status:'skipped',correct:false,selectedOptionId:'',selectedText:'',correctOptionIds:task.correctOptionIds,correctText:task.options.filter(o=>task.correctOptionIds.includes(o.id)).map(o=>`${o.id}. ${o.text}`).join(' / '),recognitionOnly:true,countsAsMasteryK:false}:evaluateVocabularyChoice(task,optionId);
    const attempt={
      id:`vocab-attempt:${j.id}:${task.id}`,
      taskId:task.id,
      sourceItemId:task.sourceItemId,
      packId:j.packId,
      journeyId:j.id,
      type:task.type,
      target:task.target||'',
      selectedOptionId:skipped?'':optionId,
      selectedText:check.selectedText,
      correct:Boolean(check.correct),
      skipped:Boolean(skipped),
      firstCheck:check,
      evidenceType:skipped?'skipped':'recognition_only',
      countsAsMasteryK:false,
      productionAnswer:'',
      at:new Date().toISOString()
    };
    const rtMs=vocabQuestionShownAt?Math.max(50,Date.now()-vocabQuestionShownAt):3000;
    attempt.rtMs=rtMs;
    attempt.hypercorrection=isHypercorrectionError({rtMs,correct:attempt.correct});
    if(task.target){
      const tk=String(task.target).toLowerCase().trim();
      data.fsrsState=data.fsrsState||{};
      const rating=mapBehaviorToFsrsRating({correct:attempt.correct,usedHint:Boolean(skipped),rtMs});
      data.fsrsState[tk]=scheduleFsrsReview(data.fsrsState[tk],rating,{desiredRetention:data.settings?.desiredRetention??FSRS_DEFAULTS.desiredRetention});
    }
    j.vocabularyAttempts.push(attempt);
    data.vocabularyAttempts=[...(data.vocabularyAttempts||[]).filter(r=>r.id!==attempt.id),attempt];
    if(!attempt.correct){
      const snapAttemptId=attempt.id;
      showFloatingUndoPill('误触了？已记入 +10 题回炉',()=>{
        j.vocabularyAttempts=j.vocabularyAttempts.filter(r=>r.id!==snapAttemptId);
        data.vocabularyAttempts=(data.vocabularyAttempts||[]).filter(r=>r.id!==snapAttemptId);
        j.vocabularyDelayedQueue=(j.vocabularyDelayedQueue||[]).filter(x=>x?.task?.originalTaskId!==task.id);
        save();render();
      });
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
    if(!attempt.correct&&!task.isDelayedRetry&&!j.vocabularyDelayedQueue.some(x=>x?.task?.originalTaskId===task.id)){
      const retryWrapped=scheduleInSessionDelayedRetry([task],0,task,{delayGap:1}).find(x=>x&&x.isDelayedRetry);
      if(retryWrapped)j.vocabularyDelayedQueue.push({showAtIndex:Math.min(tasks.length,j.vocabularyIndex+10),done:false,task:retryWrapped});
    }
    if(save())render();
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
    if(prior&&isCorrectOpt)b.append(el('span','✓ 正确项','vocab-option-badge'));
    else if(prior&&isSelected&&!prior.correct)b.append(el('span','✗ 你的首答','vocab-option-badge'));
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
        notify(`✅ 本段 15 题完成（总进度 ${j.vocabularyIndex}/${tasks.length}），进度已保存。`);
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
      btn('不确定，跳过此题',()=>recordChoice('',true),'btn secondary'),
      btn('提前完成词汇进入下一模块',()=>{if(confirm('还有未答完的触控词汇题。确定保存已有进度并进入下一模块吗？')){j.vocabularyIndex=tasks.length;if(save())render();}},'btn ghost'),
      btn('暂停返回首页',()=>setPage('home'),'btn ghost')
    );
    box.append(footerActions);
  }else{
    const cdtl=buildCdtlCard(task,prior.selectedOptionId,data.dailyPack?.originalWordArchive||[]);
    const feedbackBox=section(`vocab-feedback-card ${prior.skipped?'is-skipped':prior.correct?'is-correct':'is-wrong'}`);
    const nextLabel=j.vocabularyIndex+1>=tasks.length?'完成词汇，进入下一模块 →':'继续下一题 →';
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
      h('h3',prior.skipped?'已跳过（不计掌握）':prior.correct?`✓ 识别正确${titleWord?` · ${titleWord}`:''}`:`✗ 正确答案：${titleWord||prior.firstCheck?.correctText||task.correctOptionIds.join('/')}`),
      btn(nextLabel,advanceNext,'btn primary small-btn')
    );
    feedbackBox.append(topFbBar);
    if(prior.hypercorrection){
      feedbackBox.append(div('hypercorrection-banner').appendChild(el('span','⚡ 高信心秒错（超校正窗口）· 请花 2 秒对比下方释义与形近词','tiny')).parentNode);
    }
    if(task.target&&data.fsrsState?.[String(task.target).toLowerCase().trim()]){
      const fCard=data.fsrsState[String(task.target).toLowerCase().trim()];
      const crit=evaluateThreeDayCriterion(fCard);
      const tier=selectDifficultyTierByStability(fCard.s);
      const leechNow=isLeechCard(fCard);
      const metaLine=`FSRS 稳定度 ${fCard.s}天 · 三日脱敏 ${crit.dots} · ${tier.label}${leechNow?' · ⚠️ 顽固词已触发急救':''}`;
      feedbackBox.append(p(metaLine,'tiny subtle'));
      if(leechNow){
        const leechBox=div('hypercorrection-banner');
        leechBox.append(
          el('div',`🚑 顽固词急救台（累计遗忘 ${fCard.lapses} 次）· 换个方式攻克「${task.target}」`,'tiny'),
          lines(
            btn('🔄 重置难度换语境',()=>{fCard.d=5.0;fCard.lapses=0;fCard.consecutiveMisses=0;fCard.leech=false;save();notify(`已为「${task.target}」重置 FSRS 难度因子，下轮切换新语境重学`);render();},'btn ghost small-btn'),
            lookalikes.length?btn('🔍 展开形近排雷',()=>{clearVocabFastAdvance();vocabLookAlikeOpenId=task.id;render();},'btn ghost small-btn'):el('span',''),
            btn('⏸ 暂缓放生（斩词跳过）',()=>{if(!isVocabMastered(task.target))toggleVocabMastered(task.target);fCard.suspended=true;save();showFloatingUndoPill(`已暂缓挂起顽固词「${task.target}」`,()=>{if(isVocabMastered(task.target))toggleVocabMastered(task.target);fCard.suspended=false;save();render();});render();},'btn ghost small-btn')
          )
        );
        feedbackBox.append(leechBox);
      }
    }

    const cleanSense=String(cdtl?.correct?.senseEn||task.targetSense||'').trim();
    const cleanExample=String(cdtl?.correct?.exampleEn||task.archivedExample||'').trim();
    if(prior.correct){
      // Compact, zero-repetition card when user got it right
      if(cleanSense)feedbackBox.append(p(`释义：${cleanSense}`,'subtle'));
      if(cleanExample){
        const exBtn=el('button',`🔊 例句：${cleanExample}`,'hint vocab-example-play-btn');
        exBtn.type='button';
        exBtn.title='点击重听例句';
        exBtn.addEventListener('click',()=>speakNaturalOrDevice(cleanExample,[cleanExample],{silentMissing:true}));
        feedbackBox.append(exBtn);
      }
      if(!cleanSense&&!cleanExample&&task.explanationEn)feedbackBox.append(p(task.explanationEn,'small-block'));
    }else{
      if(!prior.skipped)feedbackBox.append(renderGritQuoteBanner('error',j.vocabularyIndex));
      if(prior.selectedText)feedbackBox.append(p(`你的首答：${prior.selectedOptionId}. ${prior.selectedText}`,'tiny subtle'));
      if(cdtl){
        const compareGrid=div('cdtl-compare-grid');
        const rightCol=div('cdtl-col cdtl-correct');
        rightCol.append(
          el('div','目标词条与地道语境','eyebrow'),
          h('h4',titleWord||cdtl.correct.expression||'Target'),
          cleanSense?p(cleanSense,'tiny'):el('span',''),
          cleanExample?p(`例句：${cleanExample}`,'hint'):el('span','')
        );
        compareGrid.append(rightCol);
        if(cdtl.chosenDistractor){
          const wrongCol=div('cdtl-col cdtl-distractor');
          wrongCol.append(
            el('div','误选干扰项对比','eyebrow'),
            h('h4',cdtl.chosenDistractor.expression),
            p(cdtl.chosenDistractor.senseEn,'tiny'),
            cdtl.chosenDistractor.exampleEn?p(`对比语境：${cdtl.chosenDistractor.exampleEn}`,'hint'):el('span','')
          );
          compareGrid.append(wrongCol);
        }
        feedbackBox.append(compareGrid);
        if(cdtl.contrastAnchor)feedbackBox.append(p(cdtl.contrastAnchor,'cdtl-anchor-pill'));
        if(cdtl.chosenDistractor)feedbackBox.append(renderAiReplyWidget('🤖 追问 AI 怎么区分这两个词',()=>askAiContrastWords({target:titleWord||cdtl.correct.expression,distractor:cdtl.chosenDistractor.expression,context:task.prompt})));
      }else if(task.explanationEn){
        feedbackBox.append(p(task.explanationEn,'small-block'));
      }
      if(task.productionPrompt){
        const prodInput=textInput(prior.productionAnswer||'',task.productionPrompt);
        const saveProd=btn('保存造句复测并进入下一题',()=>{
          prior.productionAnswer=prodInput.value.trim();
          prior.productionAt=new Date().toISOString();
          advanceNext();
        },'btn secondary');
        feedbackBox.append(field('错词微产出复测（可选，不强制打字）',prodInput),lines(saveProd));
      }
    }
    const lookalikes=findLookAlikeWords(task,data.dailyPack?.originalWordArchive||[]);
    const lookAlikeOpen=vocabLookAlikeOpenId===task.id;
    const stickyBar=div('vocab-sticky-next-bar');
    stickyBar.append(
      btn(nextLabel,advanceNext,'btn primary vocab-next-btn'),
      vocabFastAdvanceTimer?btn('⏸ 停下看',()=>{clearVocabFastAdvance();render();},'btn ghost small-btn'):el('span',''),
      task.target?btn('🔊 读词',()=>speakEnglish(task.target),'btn ghost small-btn'):el('span',''),
      task.target?btn('🔍 查词',()=>{clearVocabFastAdvance();openAiLexiconDrawer(task.target);},'btn ghost small-btn'):el('span',''),
      lookalikes.length?btn(`${lookAlikeOpen?'收起形近词':'🔍 形近词'} (${lookalikes.length})`,()=>{clearVocabFastAdvance();vocabLookAlikeOpenId=lookAlikeOpen?null:task.id;render();},`btn ghost small-btn${!prior.correct&&!lookAlikeOpen?' is-lookalike-alert':''}`):el('span',''),
      task.target?btn(isVocabMastered(task.target)?'取消斩词':'✓ 斩词',()=>{const on=toggleVocabMastered(task.target);save();if(on)showFloatingUndoPill(`已入白名单「${task.target}」（停刷词汇题 · 故事/电台/仿说继续复现）`,()=>{toggleVocabMastered(task.target);save();render();});else notify(`已取消「${task.target}」的斩词标记。`);render();},'btn ghost small-btn'):el('span',''),
      btn('🔊 Play',speakFeedback,'btn secondary small-btn')
    );
    feedbackBox.append(stickyBar);
    if(lookalikes.length&&lookAlikeOpen){
      const laPanel=div('vocab-lookalike-panel');
      laPanel.append(el('div',`形近词排雷 · 对比「${task.target}」（高亮字母为拼写差异）`,'eyebrow'));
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
        speakBtn.setAttribute('aria-label',`朗读 ${item.word}`);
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
  box.append(h('h1',`拼写强化 · 第 ${j.spellingIndex+1} / ${tasks.length} 题`));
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
  const spellPaperBadge=createPaperExposureBadge(findPaperExposureForItem(data,task));
  if(spellPaperBadge)box.append(spellPaperBadge);
  try{const _spMiss=createSpellingMissesPill(j.spellingAttempts||[]);if(_spMiss)box.append(_spMiss);}catch{}
  const spellStreamBtn=createStreamAQueueButton(data,{id:task.id,term:task.target||task.word||'',kind:'spelling',note:clue.meaningClue||'',source:'spelling_forge'},{onChange:r=>{save();notify(r.queued?`已将“${task.target||''}”送入今晚 Stream A（共 ${r.count} 项）。`:`已移出 Stream A（剩 ${r.count} 项）。`);}});
  if(clue.audioText)box.append(lines(btn(clue.audioLabel,()=>speakEnglish(clue.audioText),'btn secondary'),spellStreamBtn||el('span','')));
  else if(spellStreamBtn)box.append(lines(spellStreamBtn));
  const advance=message=>{
    j.spellingIndex++;
    if(save()){render();if(message)notify(message);}
  };
  const audioOnlyOn=Boolean(data.settings?.spellingAudioOnly);
  if(clue.audioText){
    const blindToggle=btn(audioOnlyOn?'🎧 纯听音盲拼：开（点击显示文本提示）':'🎧 开启纯听音盲拼（隐藏释义）',()=>{data.settings={...(data.settings||{}),spellingAudioOnly:!audioOnlyOn};if(save())render();},audioOnlyOn?'btn primary small-btn':'btn ghost small-btn');
    box.append(lines(blindToggle));
    if(audioOnlyOn){box.querySelectorAll('.spelling-clue-box,.spelling-sentence-card').forEach(node=>{node.classList.add('p1-blind-hidden');});}
  }
  if(!prior){
    const _hintLadder=createSpellingHintLadderBar(task.target,{onSpeak:w=>speakEnglish(w)});
    if(_hintLadder)box.append(_hintLadder);
    const input=textInput('','独立输入英文拼写');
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
      if(!attempt){notify('请先输入拼写。');return;}
      j.spellingAttempts.push(attempt);
      const passed=spellingPassed(attempt.firstCheck);
      // Save answer and progress index atomically, preserving the real first response.
      if(passed){ydSpellingStreak++;j.spellingIndex++;}else{ydSpellingStreak=0;}
      if(save()){
        render();
        const sfxOn=data?.settings?.soundFeedback!==false;
        if(passed)tactileSynth.wordClear(ydSpellingStreak,sfxOn);else tactileSynth.error(sfxOn);
        playFeedbackTone(passed?'correct':'wrong',{enabled:sfxOn});notify(passed?(ydSpellingStreak>=2?`🔥 ${ydSpellingStreak}x 连击！首次拼写已保存，进入下一题。`:'首次拼写已保存，进入下一题。'):'首次答案已保存，请查看纠错并重试。');
      }
    };
    box.append(btn(spellingTouchMode?'切换键盘输入':'切换触控字母输入',
      ()=>{spellingTouchMode=!spellingTouchMode;render();},'btn ghost'));
    if(spellingTouchMode)box.append(touchSpellingInput('',submit));
    else box.append(field('你的首次拼写',input),btn('提交首次拼写',()=>submit(input.value),'btn primary'));
    box.append(btn('跳过本题（保留未测试证据）',()=>{
      j.spellingAttempts.push({id:`spelling:skip:${task.id}:${Date.now()}`,taskId:task.id,
        packId:j.packId,sessionId:j.id,target:task.target,promptMode:task.promptMode,
        firstAnswer:'',firstCheck:{status:'unassessed'},inputMode:'free_text',
        skipped:true,completedAt:new Date().toISOString()});
      advance('本题已跳过，没有记为正确或错误。');
    },'btn ghost'));
  }else{
    box.append(p(`首次结果：${spellingPassed(prior.firstCheck)?'已记录':'需要纠错'} · ${prior.firstCheck?.errorType||''}`,'hint'),
      p(`你的首次拼写：${prior.firstAnswer}`,'small-block'),
      p(`参考答案：${task.target}`,'small-block'));
    if(!spellingPassed(prior.firstCheck)){const _diffPanel=createSpellingDiffPanel(prior.firstAnswer,task.target);if(_diffPanel)box.append(_diffPanel);}
    const _famCard=createWordFamilyCard(task.target);if(_famCard)box.append(_famCard);
    if(!spellingPassed(prior.firstCheck)&&!prior.retrySubmittedAt){
      const input=textInput(prior.retryAnswer||'','不看答案再拼一次');
      input.autocomplete='off';input.autocorrect='off';input.autocapitalize='none';input.spellcheck=false;
      input.classList.add('answer-input');focusForMobile(input);
      const submitRetry=(answer,inputMode='free_text')=>{
        const value=String(answer||'').trim();if(!value){notify('请先输入重练拼写。');return;}
        prior.retryAnswer=value;
        prior.retryCheck=compareSpellingAnswer(value,task.target);
        prior.retrySubmittedAt=new Date().toISOString();
        prior.inputModeRetry=inputMode;
        prior.completedAt=prior.retrySubmittedAt;
        advance(spellingPassed(prior.retryCheck)?'重练拼写已保存，进入下一题。':'重练结果已保留，后续仍需复习。');
      };
      box.append(btn(spellingTouchMode?'切换键盘输入':'切换触控字母输入',
        ()=>{spellingTouchMode=!spellingTouchMode;render();},'btn ghost'));
      if(spellingTouchMode)box.append(touchSpellingInput(prior.retryAnswer||'',submitRetry));
      else box.append(field('纠错后拼写',input),btn('保存纠错拼写',()=>submitRetry(input.value),'btn primary'));
      box.append(btn('暂不重练，进入下一题（保留首次错误）',
        ()=>{prior.reviewDeferred=true;advance('首次错误已保留，未记为跳过。');},'btn ghost'));
    }else{
      if(prior.retrySubmittedAt)box.append(p(`重练答案：${prior.retryAnswer||'未填写'} · ${prior.retryCheck?.status||'未评估'}`,'hint'));
      box.append(btn('进入下一题（首次作答已保存）',
        ()=>advance('已保留之前的首次作答。'),'btn primary'));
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
  const start=Date.parse(j?.startedAt||''); const end=Date.parse(j?.finishedAt||'');
  return (data.readingMarks||[]).filter(mark=>{
    if(!readingIds.has(mark.readingId))return false;
    const at=Date.parse(mark.markedAt||'');
    if(!Number.isFinite(at))return true;
    return (!Number.isFinite(start)||at>=start)&&(!Number.isFinite(end)||at<=end);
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
  if(!j||journeyStage()!=='transfer'){notify('当前没有可推进的迁移模块。');return false;}
  if(!tasks.length){finishTransferStage(j,tasks,{status:'skipped'});if(!save())return false;beginJourneyStage();return true;}
  const index=transferIndexValue(j,tasks);j.transferIndex=index;
  if(index>=tasks.length){finishTransferStage(j,tasks);if(!save())return false;beginJourneyStage();return true;}
  if(recordingController?.recorder?.state==='recording'){
    if(typeof confirm==='function'&&!confirm('录音尚未保存。跳过本题会先停止并保存当前录音，是否继续？'))return false;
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
function accrueTransfer(){const j=data.dailyJourney;if(!j||journeyStage()!=='transfer'||!j.transferRunning)return;const now=Date.now(),from=j.transferLastTick||now;if(!document.hidden){j.transferMs=Math.max(0,Number(j.transferMs)||0)+computeSafeTickDeltaMs(from,now,5000);j.transferActiveByDay=addActiveInterval(j.transferActiveByDay,from,now);}j.transferLastTick=now;}
function syncTransferRecordingStatus(taskId){
  if(!taskId)return;
  const ids=data.dailyJourney?.transferRecordingIds?.[taskId]||[];
  const pill=document.querySelector(`[data-transfer-recording-status="${(typeof CSS!=='undefined'&&CSS.escape?CSS.escape(taskId):String(taskId).replace(/"/g,'\\"'))}"]`);
  if(pill){
    pill.className='recording-attach-pill '+(ids.length?'is-attached':'is-empty');
    pill.textContent=ids.length?`✅ 已附带 ${ids.length} 段口语录音 · 点击提交将连同文字笔记一并保存`:'🎙️ 尚未保存口语录音（可先上方录音，或直接提交文字笔记）';
  }
  const submitBtn=document.querySelector(`[data-transfer-submit-btn="${(typeof CSS!=='undefined'&&CSS.escape?CSS.escape(taskId):String(taskId).replace(/"/g,'\\"'))}"]`);
  if(submitBtn)submitBtn.textContent=ids.length?'提交初答（含录音）':'提交初答';
}
function submitTransfer(answer){const j=data.dailyJourney,task=transferTask();if(!j||!task||j.transferState==='revealed')return;if(recordingController?.recorder?.state==='recording'){stopActiveRecording();notify('已为你先停止并保存当前录音，请确认录音保存后再点一次「提交初答」。');return;}accrueTransfer();const submittedAt=new Date().toISOString();j.transferDraft=String(answer||'');j.transferState='revealed';const recIds=j.transferRecordingIds?.[task.id]||[];const auto=task.acceptedAnswers?.length?compareAnswer(j.transferDraft,task.referenceAnswer,{accepted:task.acceptedAnswers}):{status:'unassessed',message:'开放式表达不进行自动语义评分，请与参考答案比较。'};const row=normalizeTransferAttempt({id:`transfer-attempt-${Date.now()}`,packId:j.packId,journeyId:j.id,taskId:task.id,taskType:task.taskType,prompt:task.prompt,targetExpression:task.targetExpression,examSource:task.examSource,examType:task.examType,testNumber:task.testNumber,skill:task.skill,questionId:task.questionId,questionNumbers:task.questionNumbers,questionType:task.questionType,answerConstraints:task.answerConstraints,sourcePage:task.sourcePage,isAuthenticIelts:task.isAuthenticIelts,practiceRole:task.practiceRole,reviewId:task.reviewId,reviewOf:task.reviewOf,previousReportId:task.previousReportId,previousAttemptId:task.previousAttemptId,previousDate:task.previousDate,previousStatus:task.previousStatus,weaknessType:task.weaknessType,reviewRound:task.reviewRound,reviewInstruction:task.reviewInstruction,referenceAnswer:task.referenceAnswer,firstAnswer:j.transferDraft,firstSubmittedAt:submittedAt,hintUsed:Boolean(j.transferPromptUsed),referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:submittedAt,autoCheck:auto,recordingIds:recIds,at:submittedAt,rating:null,retryAnswer:'',evidenceType:j.transferPromptUsed?'prompted':'independent_recall'});j.transferAttempts=mergeTransferAttempts(j.transferAttempts||[],[row]);if(Array.isArray(data.deferredSpeaking)){data.deferredSpeaking.forEach(d=>{if(d&&d.taskId===task.id&&d.status==='deferred_speaking'){d.status='completed';d.completedAt=submittedAt;}});}if(save()){if(recIds.length&&j.transferDraft.trim())notify(`已提交初答：文字笔记 + ${recIds.length} 段口语录音已一并保存。`);else if(recIds.length)notify(`已提交初答：${recIds.length} 段口语录音已保存。`);else notify('已提交文字初答（未附带录音）。');render();}}
function showTransferAnswer(){const j=data.dailyJourney;if(!j||j.transferState!=='revealed')return;const row=j.transferAttempts.at(-1);if(!row)return;row.referenceViewed=true;row.referenceViewedAt=new Date().toISOString();row.referenceAnswer=row.referenceAnswer||transferTask()?.referenceAnswer||null;save();render();}
function selfCorrectTransfer(answer){const j=data.dailyJourney;if(!j||j.transferState!=='revealed')return;const row=j.transferAttempts.at(-1);if(!row)return;const value=String(answer||'');row.retryAnswer=value;row.retrySubmittedAt=value.trim()?new Date().toISOString():null;if(save())render();}
function rateTransfer(rating){const j=data.dailyJourney;if(!j||j.transferState!=='revealed')return;advanceTransferTask({action:'rate',rating});}
function readingQuestionsFor(reading){return Array.isArray(reading?.questions)?reading.questions:[];}
function readingCheckState(reading){return (data.readingChecks||[]).find(check=>check.readingId===reading.id)||null;}
function readingCheckNextIndex(state,questions){const attempted=new Set((state?.answers||[]).map(answer=>answer.questionId));const nextUnattempted=questions.findIndex(question=>!attempted.has(question.id));if(nextUnattempted>=0)return nextUnattempted;if(state?.status==='partial'){const skipped=(state?.answers||[]).find(answer=>answer.skipped);if(skipped){const index=questions.findIndex(question=>question.id===skipped.questionId);if(index>=0)return index;}}return -1;}
function startReadingCheck(reading){const prior=readingCheckState(reading);const questions=readingQuestionsFor(reading);const state=prior&&prior.status==='partial'?{...prior,status:'in_progress',index:Math.max(0,readingCheckNextIndex(prior,questions))}:{id:`reading-check:${reading.id}`,readingId:reading.id,status:'in_progress',index:0,answers:[],events:[],startedAt:new Date().toISOString()};data.readingChecks=[...(data.readingChecks||[]).filter(check=>check.readingId!==reading.id),state];if(save())render();}
function submitReadingCheck(reading,answer,{skipped=false}={}){const questions=readingQuestionsFor(reading),state=readingCheckState(reading);if(!state||state.status!=='in_progress')return;const question=questions[state.index];if(!question)return;const raw=String(answer||'').trim();if(!raw&&!skipped){notify('请填写答案，或明确点击跳过本题。');return;}const auto=skipped?{status:'unassessed',message:'本题已跳过。'}:question.type==='choice'&&question.answer?compareReadingChoice(raw,question.answer,question.options||[]):(question.type!=='open'&&question.answer?compareAnswer(raw,question.answer,{accepted:question.acceptedAnswers||[]}):{status:'unassessed'});const event={questionId:question.id,answer:raw,skipped,autoCheck:auto,at:new Date().toISOString(),questionType:question.questionType||question.type,answerConstraints:question.answerConstraints||null};state.events=[...(state.events||[]),event];const existing=state.answers.findIndex(item=>item.questionId===question.id);if(existing>=0)state.answers[existing]={...state.answers[existing],...event,original_skip:state.answers[existing].skipped||false};else state.answers.push(event);const unanswered=questions.filter(item=>!state.answers.some(answer=>answer.questionId===item.id&&!answer.skipped));const allAnswered=questions.every(item=>state.answers.some(answer=>answer.questionId===item.id));const next=readingCheckNextIndex(state,questions);if(next<0||(allAnswered&&skipped)){state.status=state.answers.some(item=>item.skipped)?'partial':'completed';state.completedAt=new Date().toISOString();state.index=questions.length;}else{state.status='in_progress';state.index=next;}if(state.status==='completed'&&data.dailyJourney?.readingPartialIds?.includes(reading.id)){const j=data.dailyJourney;j.readingPartialIds=j.readingPartialIds.filter(id=>id!==reading.id);const stage=(j.completed||[]).find(x=>x.stage==='reading');if(stage){stage.partial_count=j.readingPartialIds.length;if(!j.readingPartialIds.length)stage.status='completed';}}if(save())render();}
function renderReadingCheck(reading){const questions=readingQuestionsFor(reading);if(!questions.length)return null;const box=section('reading-check-panel');const state=readingCheckState(reading);box.append(h('h2','Reading Check'));if(!state){box.append(btn('Start Quiz',()=>startReadingCheck(reading),'btn secondary'));return box;}if(state.status==='completed'){const correct=state.answers.filter(answer=>answer.autoCheck?.status==='correct').length;box.append(p(`小测已完成：${state.answers.length} 题，客观题自动正确 ${correct} 题；开放题保留为人工比较。`,'success'));return box;}if(state.status==='partial')box.append(p('本次小测部分完成；可以继续未提交题目。','hint'));const question=questions[state.index];if(!question){if(state.status==='partial')box.append(btn('Resume Quiz',()=>startReadingCheck(reading),'btn primary'));return box;}box.append(p(`第 ${state.index+1} / ${questions.length} 题 · ${question.questionType||question.type}`,'tiny'),h('h3',question.prompt));const radioType=['choice','true_false_not_given','yes_no_not_given','matching_headings','matching_information','matching_features'].includes(question.type);if(radioType){const options=question.options.length?question.options:(question.type==='true_false_not_given'?['True','False','Not Given']:question.type==='yes_no_not_given'?['Yes','No','Not Given']:[]);if(options.length){const choices=div('setup-options');const savedDraft=(readingQuestionReturnState&&readingQuestionReturnState.readingId===reading.id&&readingQuestionReturnState.questionIndex===state.index)?String(readingQuestionReturnState.draft||''):'';options.forEach(option=>{const label=el('label');const radio=el('input');radio.type='radio';radio.name=`reading-${reading.id}`;radio.value=option;if(savedDraft&&savedDraft===option)radio.checked=true;label.append(radio,el('span',option));choices.append(label);});box.append(choices,btn('Submit',()=>{const selected=box.querySelector('input[type=radio]:checked');submitReadingCheck(reading,selected?.value||'');},'btn primary'));}else{const input=textInput('','输入匹配答案');box.append(field('你的答案',input),btn('Submit',()=>submitReadingCheck(reading,input.value),'btn primary'));}}else{const savedDraft=(readingQuestionReturnState&&readingQuestionReturnState.readingId===reading.id&&readingQuestionReturnState.questionIndex===state.index)?String(readingQuestionReturnState.draft||''):'';const input=textarea(savedDraft,'请用英文填写答案……');input.classList.add('answer-input');box.append(field('你的回答',input),btn(question.type==='open'?'Submit Answer':'Submit',()=>submitReadingCheck(reading,input.value),'btn primary'));}box.append(lines(btn('📖 回原文找依据',()=>{const curDraft=box.querySelector('textarea,input[type=text]')?.value||box.querySelector('input[type=radio]:checked')?.value||'';readingQuestionReturnState={readingId:reading.id,questionIndex:state.index,draft:curDraft};readingFlashParagraphIndex=0;const art=document.getElementById('reading-article');if(art)art.scrollIntoView({behavior:'smooth',block:'start'});render();},'btn secondary small-btn'),btn('Skip',()=>submitReadingCheck(reading,'',{skipped:true}),'btn ghost')));return box;}
function renderTransferRecovery(message){
  const box=section('panel error-state');
  box.append(el('div','迁移模块状态检查 · TRANSFER RECOVERY','eyebrow'),h('h1','当前题目暂时无法显示'),p(message,'subtle'),p('已有学习记录和录音不会被清除。','hint'));
  box.append(lines(btn('Back to Overview',()=>{page='home';render();},'btn primary'),btn('Resume Session',recoverCurrentJourney,'btn secondary')));app.append(box);
}
function renderTransferChallenge(){
  const j=data.dailyJourney,tasks=transferTasks(),task=transferTask();if(!j||journeyStage()!=='transfer'){setPage('home');return;}
  if(!task){if(transferIndexValue(j,tasks)>=tasks.length){advanceTransferTask({action:'boundary'});return;}return renderTransferRecovery('当前迁移题目不存在，未执行任何完成记录。');}
  j.transferDraft=String(j.transferDraft||'');const taskType=task.taskType||'general_transfer';const inputMode=resolveTaskInputMode(task);j.transferLastTick=j.transferLastTick||Date.now();const box=section('transfer-challenge');
  box.append(renderJourneyFlowRibbon('transfer'),h('h1',taskType==='exit_ticket'?'Exit Ticket｜课末独立验收':taskType==='writing'?'Writing Practice':taskType==='grammar'?'Grammar Transformation':taskType==='speaking'||taskType==='reading_to_speaking'?'IELTS Speaking Practice':'把表达带到新情境'),p(`第 ${Number(j.transferIndex)+1} / ${transferTasks().length} 题 · 正向累计 ${fmtTime(journeyElapsedMs())}`,'tiny'));
  const trace=sourcePanel(task);if(trace)box.append(trace);const prompt=section('panel');if(task.dialogueScenarioId)prompt.append(p(`Scenario dialogue · Round ${task.dialogueRound||j.transferIndex+1}`,'question-label'));prompt.append(h('h2',task.prompt));if(task.audioUrl)prompt.append(audioControls(task.audioUrl));if(task.practiceRole==='review'){const evidence=task.previousDate||task.previousReportId||task.previousAttemptId?`历史日期：${task.previousDate||'未记录'} · 原题：${task.reviewOf||task.previousAttemptId||'未记录'} · 状态：${task.previousStatus||'历史证据待核验'}`:'历史证据待核验';prompt.append(p(`回炉复测｜${evidence}`,'hint'),p(`本次目标：${task.reviewInstruction||'在新情境中独立提取并保留真实证据。'}`,'subtle'));}
  if(j.transferState!=='revealed'){
    const input=textarea(j.transferDraft||'',taskType==='writing'?'写作初稿（可选 80–100 词）……':taskType==='grammar'?'请独立完成语法改写……':'请用英文回答（文字可选，口语题可直接录音）……');input.classList.add('answer-input');focusForMobile(input);input.addEventListener('input',()=>{j.transferDraft=input.value;scheduleDraftSave();});
    if(inputMode==='speaking'||inputMode==='both'){try{const _cueCard=createThreeAnchorCueCard(getTransferThreeAnchorCue(task));if(_cueCard)prompt.append(_cueCard);}catch{}}
    try{attachLiveGrammarScanner(input,prompt);}catch{}
    const sfText=formatTransferStarterFrame(task);if(sfText){const sfRow=el('div','','inline-actions');sfRow.append(el('span',`起步句：${sfText}`,'tiny'),btn('💡 一键填入起步句',()=>{input.value=sfText;j.transferDraft=sfText;scheduleDraftSave();input.focus();},'btn ghost small-btn'));prompt.append(sfRow);}
    if(taskType==='writing'){const count=el('div',`当前字数：${j.transferDraft.trim()?j.transferDraft.trim().split(/\s+/).length:0} · 建议 80–100 词`,'tiny');input.addEventListener('input',()=>count.textContent=`当前字数：${input.value.trim()?input.value.trim().split(/\s+/).length:0} · 建议 80–100 词`);prompt.append(count);try{attachWritingGoalAndRegisterBar(input,prompt);}catch{}}
    const weakness=inferredWeaknesses().find(row=>row.id===`weakness:transfer:${task.id}`)||makeWeakness({id:`weakness:transfer:${task.id}`,...normalizeSourceMeta(task),taskType,targetExpression:task.targetExpression||'',contexts:task.contexts});if(inputMode==='speaking'||inputMode==='both')prompt.append(renderRecordingControls({weaknessId:weakness.id,taskId:task.id,attemptId:`journey:${j.id}:${task.id}`,role:'original',onSaved:row=>{j.transferRecordingIds={...(j.transferRecordingIds||{}),[task.id]:[...new Set([...(j.transferRecordingIds?.[task.id]||[]),row.id]) ]};save();}}));
    const actions=[btn(j.transferPromptUsed?'Show Hint Again':'Show Hint',()=>{j.transferPromptUsed=true;save();render();},'btn ghost')];if(inputMode==='speaking'||inputMode==='both'){actions.push(btn('仅保存录音并提交初答',()=>submitTransferRecordingOnly(), 'btn secondary'),btn('🌙 晚点开口',()=>{data.deferredSpeaking=[...(Array.isArray(data.deferredSpeaking)?data.deferredSpeaking:[]).filter(x=>x.taskId!==task.id),{id:`defer:${task.id}`,packId:j.packId,taskId:task.id,page:'transfer',title:task.prompt?.slice(0,36)||'口语复述',estimatedMin:1,status:'deferred_speaking',createdAt:new Date().toISOString()}];save();notify('已记为「待开口」，不计错误也不计完成；晚上在首页一键回来开口。');advanceTransferTask({action:'skip'});},'btn ghost'));}if(taskType==='writing')actions.push(
      btn('保存草稿',()=>{j.transferDraft=input.value;if(save())notify('写作草稿已保存。');},'btn secondary'),
      btn('🧩 I-R-E 三句骨架',()=>{if(!input.value.trim()){input.value='[Idea] ...\n[Reasoning] Because ...\n[Evidence] For instance, ...';j.transferDraft=input.value;save();notify('已插入 Idea→Reasoning→Evidence 三槽位微骨架');}},'btn ghost small-btn'),
      btn('🔊 听我刚写的',()=>{if(input.value.trim())speakEnglish(input.value.trim());else notify('请先写 1–2 句再听觉自诊');},'btn ghost small-btn')
    );actions.unshift(renderDictationAssistButton(input,val=>{j.transferDraft=val;save();}));actions.push(btn('提交初答',()=>submitTransfer(input.value),'btn primary'),btn('Skip',()=>advanceTransferTask({action:'skip'}),'btn'));const mwBar=renderMissionWordsBar(input,`transfer:${task.id}`);if(mwBar)prompt.append(mwBar);prompt.append(field(taskType==='writing'?'写作初稿':taskType==='grammar'?'语法改写':'文字辅助回答',input),lines(...actions));if(j.transferPromptUsed&&task.hints?.length)prompt.append(p(`提示：${task.hints[0]}`,'hint'));
  }else{const row=j.transferAttempts.at(-1);
    const refExpr=row?.referenceAnswer||task.referenceAnswer||'';
    if(row?.firstAnswer&&refExpr){
      const diff=buildWordDiffHighlight(row.firstAnswer,refExpr,{accepted:task.acceptedAnswers||[]});
      const dCard=div('diff-card');
      dCard.append(el('span',`${diff.statusLabel}${diff.primaryDiffSummary?` · ${diff.primaryDiffSummary}`:''}`,'tiny'));
      const origLine=div('diff-line');origLine.append(el('strong','你的原句：'));
      diff.originalTokens.forEach(tk=>{origLine.append(tk.changed?el('span',tk.word,'diff-tok-del'):document.createTextNode(tk.word),document.createTextNode(' '));});
      const refLine=div('diff-line');refLine.append(el('strong','自然表达：'));
      diff.referenceTokens.forEach(tk=>{refLine.append(tk.changed?el('span',tk.word,'diff-tok-add'):document.createTextNode(tk.word),document.createTextNode(' '));});
      const retryInp=textarea(row.retryAnswer||'','自己再写一次（保留初答，不覆盖原记录）……');
      retryInp.classList.add('answer-input');
      const retryBtn=btn('✍️ 保存二次修改',()=>{selfCorrectTransfer(retryInp.value);notify('已保存二次修改（初答保持原样）。');},'btn secondary small-btn');
      dCard.append(origLine,refLine,retryInp,retryBtn);
      prompt.append(dCard);
    }
    const submittedRecIds=Array.isArray(row?.recordingIds)&&row.recordingIds.length?row.recordingIds:(j.transferRecordingIds?.[task.id]||[]);
    if(submittedRecIds.length){
      const recReceipt=div('submitted-recording-receipt is-attached');
      recReceipt.append(p(`✅ 已一并提交口语录音（${submittedRecIds.length} 段，已保存在本机）`,'submitted-recording-title'));
      const playRow=lines(...submittedRecIds.flatMap((rid,idx)=>[
        btn(submittedRecIds.length>1?`▶ 回听录音 ${idx+1}`:'▶ 回听已提交录音',()=>playLocalRecording(rid),'btn secondary small-btn'),
        btn('Export Audio',()=>exportLocalRecording(rid),'btn ghost small-btn')
      ]));
      recReceipt.append(playRow);
      prompt.append(recReceipt);
      const _defBar=createDeferredSelfCheckBar({taskId:task.id,existing:data.deferredSpeakingChecks?.[task.id]||null,onSave:(tid,chk)=>{saveDeferredSpeakingSelfCheck(tid,chk);notify('录后 2 项延时自检已自动保存。');}});if(_defBar)prompt.append(_defBar);
      const _fluency=createFluency432Widget();if(_fluency)prompt.append(_fluency);
      const _pressure=createAntiSycophancyCard({onSpeak:txt=>speakEnglish(txt)});if(_pressure)prompt.append(_pressure);
    }else if(inputMode==='speaking'||inputMode==='both'){
      const recReceipt=div('submitted-recording-receipt is-text-only');
      recReceipt.append(p('📝 本次仅提交了文字笔记（未附带口语录音）','tiny'));
      prompt.append(recReceipt);
    }
    prompt.append(p(`你的初答：${row?.firstAnswer||'（录音初答，未转写）'}`,'small-block'),p(`参考表达：${refExpr||'未提供'}`,'small-block'),renderDiscourseDiagnosticCard(row?.firstAnswer,{referenceText:row?.referenceAnswer||task.referenceAnswer,targetPhrases:task.targetPhrases||[]}),row?.firstAnswer?renderAiReplyWidget(taskType==='grammar'?'🤖 AI 语法专项批改（规则 + 例句）':(taskType==='speaking'||taskType==='reading_to_speaking')?'🤖 AI 口语 / 试讲教练点评':'🤖 请 AI 导师逐句精批与升级',()=>taskType==='grammar'?askAiCheckGrammar({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:row?.referenceAnswer||task.referenceAnswer}):(taskType==='speaking'||taskType==='reading_to_speaking')?askAiSpeakingDemoCoach({prompt:task.prompt,userTranscript:row.firstAnswer}):askAiCritiqueOutput({prompt:task.prompt,userAnswer:row.firstAnswer,referenceAnswer:row?.referenceAnswer||task.referenceAnswer}),reply=>{row.aiCritique=reply;save();},row?.aiCritique||''):el('span',''));
    if(row?.recordingOnly)prompt.append(p('录音已保存；语言质量尚未评估。','hint'));
    prompt.append(h('h3','Rate Your Recall'),lines(...[['K','本次自评掌握','k'],['V','模糊','v'],['N','不会','n']].map(([r,l,c])=>{const b=el('button','','self-btn '+c);b.append(h('strong',r),el('small',l));b.addEventListener('click',()=>rateTransfer(r));return b;})));
  }
  box.append(prompt,lines(btn('暂停',()=>{accrueTransfer();j.transferRunning=false;j.transferLastTick=null;if(save())render();},'btn ghost'),btn('结束今日综合学习',()=>{accrueTransfer();j.transferRunning=false;j.index=j.steps.length;if(save())finishDailyJourney();},'btn danger')));app.append(box);
}
function submitTransferRecordingOnly(){const j=data.dailyJourney,task=transferTask();if(!j||!task||j.transferState==='revealed')return;if(recordingController?.recorder?.state==='recording'){stopActiveRecording();notify('已为你先停止并保存当前录音，请确认录音保存后再点一次提交。');return;}accrueTransfer();const submittedAt=new Date().toISOString();j.transferState='revealed';const ids=j.transferRecordingIds?.[task.id]||[];const row=normalizeTransferAttempt({id:`transfer-attempt-${Date.now()}`,packId:j.packId,journeyId:j.id,taskId:task.id,taskType:task.taskType,prompt:task.prompt,referenceAnswer:task.referenceAnswer,firstAnswer:'',firstSubmittedAt:submittedAt,hintUsed:Boolean(j.transferPromptUsed),referenceViewed:true,referenceDisplayedAutomatically:true,referenceViewedAt:submittedAt,autoCheck:{status:'unassessed',message:ids.length?'录音已保存；语言质量尚未评估。':'没有找到已保存录音。'},recordingOnly:true,recordingIds:ids,at:submittedAt,rating:null,retryAnswer:'',evidenceType:'voice_recording',status:'submitted_incomplete'});j.transferAttempts=mergeTransferAttempts(j.transferAttempts||[],[row]);if(Array.isArray(data.deferredSpeaking)){data.deferredSpeaking.forEach(d=>{if(d&&d.taskId===task.id&&d.status==='deferred_speaking'){d.status='completed';d.completedAt=submittedAt;}});}if(save())render();}

/** A separate view over the existing reading-derived learning cards, not a second database. */
function renderReadingVocabulary(){
  const allWords=collectSavedReadingWords(data.items,data.readingMarks,data.readings);
  app.append(el('div','生词本 · VOCABULARY','eyebrow'),h('h1','阅读时保存的生词'),p('阅读时保存的生词与原句。','lead'));
  app.append(lines(btn('返回阅读',()=>setPage('reading'),'btn secondary'),btn('打开统一资料库',()=>setPage('library'),'btn ghost')));
  try {
    const _rvBar = createReadingVocabQuickBar(allWords, {
      onSendToStreamA: rows => {
        let added = 0;
        for (const w of rows) {
          const term = String(w.word || w.target || '').trim();
          if (!term) continue;
          const existingQ = Array.isArray(data.streamAQueue) ? data.streamAQueue : [];
          const already = existingQ.some(q => q && (q.id === `rv:${term.toLowerCase()}` || String(q.term || '').trim().toLowerCase() === term.toLowerCase()));
          if (!already) {
            const res = toggleStreamAQueueItem(data, { id: `rv:${term.toLowerCase()}`, term, kind: 'word', note: String(w.originalSentence || '').slice(0, 60), source: 'reading_vocab' });
            if (res?.added) added++;
          }
        }
        if (save()) { notify(added ? `已将 ${added} 个阅读生词送入今晚 Stream A 队列。` : '所选生词均已在今晚 Stream A 队列中。'); render(); }
      }
    });
    if (_rvBar) app.append(_rvBar);
  } catch {}
  const panel=section('panel');
  const counter=p('','subtle');
  const controls=div('row wrap');
  const query=textInput(readingVocabSearchTerm,'搜索生词或文章来源');
  query.type='search';
  query.setAttribute('aria-label','搜索已保存阅读生词');
  const filter=el('select','','select');
  filter.setAttribute('aria-label','筛选阅读生词 K/V/N');
  for(const [value,label] of [['all','全部状态'],['UNTESTED','未测试'],['N','N · 不会'],['V','V · 模糊'],['K','K · 会用']]){
    const option=el('option',label);option.value=value;filter.append(option);
  }
  filter.value=readingVocabStatusFilter;
  controls.append(field('搜索',query),field('学习状态',filter));
  const list=el('ul','','list');
  const exportText=textarea('','可复制的阅读生词清单');
  exportText.id='reading-vocabulary-handoff';
  exportText.readOnly=true;exportText.rows=7;
  exportText.setAttribute('aria-label','可手动复制的阅读生词回传文本');
  const copyVisible=btn('复制筛选结果给中央仙窍',()=>copyWords(currentRows()),'btn primary');
  const copyAll=btn('复制全部生词',()=>copyWords(allWords),'btn secondary');
  const exportVisible=btn('下载筛选结果 TXT',()=>{const rows=currentRows();if(rows.length)download('reading-vocabulary-'+shanghaiDateStamp()+'.txt',readingVocabularyHandoff(rows,{exportedAt:new Date().toISOString()}),'text/plain;charset=utf-8');},'btn');
  function currentRows(){
    const needle=normalized(readingVocabSearchTerm);
    return allWords.filter(row=>(readingVocabStatusFilter==='all'||row.status===readingVocabStatusFilter)&&(!needle||normalized([row.target,row.sourceTitle,row.originalSentence].join(' ')).includes(needle)));
  }
  async function copyWords(rows){
    if(!rows.length){notify('还没有符合条件的阅读生词。');return;}
    const value=readingVocabularyHandoff(rows,{exportedAt:new Date().toISOString()});
    try{
      if(!navigator.clipboard?.writeText)throw Error('Clipboard not available');
      await navigator.clipboard.writeText(value);
      notify('已复制 '+rows.length+' 条阅读生词。打开 ChatGPT 粘贴给中央仙窍即可。');
    }catch{
      exportText.value=value;
      exportText.focus();exportText.select();
      exportText.scrollIntoView({block:'center',behavior:'smooth'});
      notify('iPhone 自动复制未成功：已选中文本，请长按选择“拷贝”。');
    }
  }
  function updateList(){
    const rows=currentRows();
    counter.textContent='阅读生词 '+allWords.length+' 条 · 当前显示 '+rows.length+' 条；只展示已保存的卡片，不自动改变历史评分。';
    list.replaceChildren();
    if(!rows.length)list.append(el('li',allWords.length?'没有匹配的生词。调整搜索或筛选。':'还没有阅读生词。返回阅读室，标记单词并点击“保存已标记生词”。','item-sub'));
    for(const row of rows.slice(0,100)){
      const item=data.items.find(record=>record.id===row.id);
      const li=el('li');
      const details=div();
      details.append(el('div',row.target,'item-title'),el('div',(row.status==='UNTESTED'?'未测试':row.status)+' · '+(row.sourceTitle||'未记录阅读来源'),'item-sub'));
      if(row.originalSentence)details.append(p(row.originalSentence,'tiny'));
      if(item)li.append(details,btn('Details',()=>showCardDialog(item),'btn ghost'));else li.append(details);
      list.append(li);
    }
    if(rows.length>100)list.append(el('li','这里只显示前100条，可搜索定位；复制和下载仍包含当前筛选的全部 '+rows.length+' 条。','item-sub'));
    exportText.value=readingVocabularyHandoff(rows,{exportedAt:new Date().toISOString()});
    copyVisible.disabled=!rows.length;copyAll.disabled=!allWords.length;exportVisible.disabled=!rows.length;
  }
  query.addEventListener('input',()=>{readingVocabSearchTerm=query.value;updateList();});
  filter.addEventListener('change',()=>{readingVocabStatusFilter=filter.value;updateList();});
  panel.append(h('h2','Word List'),counter,controls,list);
  const handoff=section('panel soft');
  handoff.append(h('h2','复制给中央仙窍'),p('包含生词、原句与状态（复制不等于外部同步）。','subtle'),lines(copyVisible,copyAll,exportVisible),field('可手动复制的原文',exportText));
  app.append(panel,handoff);
  updateList();
}

/** Speech practice uses the existing private Kokoro blob cache, never an invented stream. */
function currentSpeech(){const j=journeyStage()==='speech'?data.dailyJourney:null;const pool=j?journeySpeeches():(data.speeches||[]);return pool.find(s=>s.id===selectedSpeechId)||pool.find(s=>!j||!(j.speechDoneIds||[]).includes(s.id))||pool[0]||null;}
function speechProgressKey(speech){const j=journeyStage()==='speech'?data.dailyJourney:null;return `${j?.id||'standalone'}:${speech.id}`;}
function accrueJourneySpeech(){
 const j=data.dailyJourney;if(!j||journeyStage()!=='speech'||!j.speechRunning)return;
 const now=Date.now();
 if(!document.hidden&&page==='speech'){const from=j.speechLastTick||now;j.speechMs=Math.max(0,Number(j.speechMs||0))+computeSafeTickDeltaMs(from,now,5000);j.speechActiveByDay=addActiveInterval(j.speechActiveByDay,from,now);}
 j.speechLastTick=now;
}
function pauseJourneySpeech(){
 const j=data.dailyJourney;
 if(j&&j.speechRunning){accrueJourneySpeech();j.speechRunning=false;j.speechLastTick=null;save();}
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
 if(save()){notify(skipped?'已记为跳过，未计入演讲能力。':'已保存本人自报的演讲练习，未进行发音自动评分。');render();}
}

function speakComplexModel(text, rateOverride = 1.0) {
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
    return speakWithGeminiOrFallback(clean, { silentFallback: true })
      .finally(() => { data.settings.speechRate = prevRate; });
  }
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    notify('当前浏览器不支持设备朗读，可继续对照意群与录音练习。');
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
  notify(already ? '这句已经在已练熟列表里啦，可点「换一句」继续冲刺！' : `✓ 已记入今日练熟（今日累计 ${todayCount} 句，已同步进战报）！`);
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
function renderComplexImitationPage() {
  stopActiveAudio();
  const inJourneyStage = journeyStage() === 'complexLab';
  const topBar = div('v20-commute-bar');
  topBar.append(
    btn('← Back Home', () => setPage('home'), 'btn ghost small-btn'),
    btn('🎙 回演讲室', () => setPage('speech'), 'btn ghost small-btn'),
    el('span', `今日已练熟 ${getComplexLabTodayCount()} 句`, 'badge'),
    createComplexLabMasteryBadge(data.complexLabProgress) || el('span', ''),
    btn(complexInterleaveMode ? '🔀 语法交错:开' : '🔀 语法交错:关', () => {
      complexInterleaveMode = !complexInterleaveMode;
      if (complexInterleaveMode) {
        complexFrameFilter = 'all';
        notify('🔀 已开启 P2 语法对比交错：混合练习让步/条件/定语从句骨架，防止单一句型麻木。');
      }
      render();
    }, complexInterleaveMode ? 'btn secondary small-btn' : 'btn ghost small-btn')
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
        btn('✅ 完成复杂句仿说 → 进入下一环节', () => completeComplexLabJourneyStage(false), 'btn primary'),
        btn('跳过本环节 →', () => completeComplexLabJourneyStage(true), 'btn ghost')
      )
    );
    app.append(foot);
  }
}

function renderComplexImitationLab({ standalone = false } = {}) {
  const learnedPool = extractLearnedVocabPool(data, 24);
  const todaySpeechDrills = extractSpeechComplexDrills(data.dailyPack?.speeches || data.speeches || []);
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
  if (complexTodaySpeechMode && todaySpeechDrills.length && !complexCustomDrill) {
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
  const totalPoolCount = complexTodaySpeechMode && todaySpeechDrills.length
    ? todaySpeechDrills.length
    : (complexFrameFilter !== 'all' ? Math.max(1, frameFilteredDrills.length) : totalInTopic);
  const displayIdx = (complexTodaySpeechMode && todaySpeechDrills.length) || complexFrameFilter !== 'all'
    ? (complexDrillIdx % totalPoolCount)
    : drillIndex;
  const stageMeta = COMPLEX_STAGE_META.find(s => s.id === complexStage) || COMPLEX_STAGE_META[0];
  const weaknessId = `complex-imitation:${drill.id}`;
  const isDone = Array.isArray(data.complexLabProgress?.doneIds) && data.complexLabProgress.doneIds.includes(drill.id);

  const card = section('complex-imitation-lab is-clean-mobile');
  const headTop = div('complex-clean-header');
  const complexLinkStrip = renderCrossModuleLinkStrip(`${drill?.model||''} ${drill?.prompt||''} ${(linkedWords||[]).join(' ')}`, '本句', { fallbackTop: true });
  const headLeft = div('complex-clean-title-wrap');
  const subSourceLabel = drill.isFromTodaySpeech ? `🎙 今日演讲原句` : topic.label;
  headLeft.append(
    h('h2', frame.label, 'complex-clean-title'),
    el('span', `${subSourceLabel} · ${isDone ? '✓ 已练熟' : `今日 ${getComplexLabTodayCount()} 句`}`, 'complex-clean-sub')
  );
  const headRight = div('complex-clean-actions');
  if (todaySpeechDrills.length) {
    headRight.append(btn(
      complexTodaySpeechMode ? '📚 Frame Library' : `🎙 Today's Speech Drills (${todaySpeechDrills.length})`,
      () => {
        complexTodaySpeechMode = !complexTodaySpeechMode;
        complexCustomDrill = null;
        complexDrillIdx = 0;
        complexStage = 'imitate';
        complexStage2Peek = false;
        complexSwapDraft = '';
        complexSwapFeedback = '';
        render();
      },
      complexTodaySpeechMode ? 'btn primary small-btn' : 'btn ghost small-btn'
    ));
  }
  if (!standalone) headRight.append(btn('↗ 大屏', () => setPage('complexLab'), 'btn ghost small-btn'));
  headTop.append(headLeft, headRight);
  card.append(headTop);

  // Top controls: topic select + 8-frame direct filter + next sentence + AI custom generator
  const ctrlRow = div('complex-lab-controls');
  const topicSel = el('select', '', 'select');
  topicSel.setAttribute('aria-label', '选择题材');
  for (const tp of COMPLEX_IMITATION_TOPICS) {
    const opt = el('option', tp.label);
    opt.value = tp.id;
    topicSel.append(opt);
  }
  topicSel.value = topic.id;
  topicSel.addEventListener('change', () => {
    complexTodaySpeechMode = false;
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
  frameSel.setAttribute('aria-label', '按口语骨架筛选');
  const allOpt = el('option', '全部 8 大骨架');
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
    complexFrameFilter = frameSel.value;
    complexDrillIdx = 0;
    complexCustomDrill = null;
    complexStage = 'imitate';
    complexStage2Peek = false;
    complexSwapDraft = '';
    complexSwapFeedback = '';
    render();
  });

  const nextBtn = btn(`换一句 (${displayIdx + 1}/${totalPoolCount})`, () => {
    complexCustomDrill = null;
    complexDrillIdx = (complexDrillIdx + 1) % totalPoolCount;
    complexStage = 'imitate';
    complexStage2Peek = false;
    complexSwapDraft = '';
    complexSwapFeedback = '';
    render();
  }, 'btn secondary small-btn');

  const aiBtn = btn(complexAiBusy ? '✨ AI 造句中…' : '✨ AI 现造一句', async () => {
    if (complexAiBusy) return;
    const cfg = loadAiConfig();
    if (!isAiTutorReady(cfg)) {
      notify('尚未配置 AI 导师 API Key，已使用内置 Band 7.5+ 口语复杂句库（离线可用）。');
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
        complexStage = 'imitate';
        complexStage2Peek = false;
        complexSwapDraft = '';
        complexSwapFeedback = '';
        notify('✨ 已结合你的已学词生成新口语复杂句！');
      } else {
        notify('AI 返回格式异常，已保留当前例句。');
      }
    } catch (err) {
      notify(`AI 造句失败：${String(err?.message || err).slice(0, 50)}`);
    } finally {
      complexAiBusy = false;
      render();
    }
  }, 'btn ghost small-btn', complexAiBusy);

  headRight.append(nextBtn);
  ctrlRow.append(topicSel, frameSel, aiBtn);

  // Learned-word linkage chips (in Stage 3, tapping inserts word into draft; otherwise opens lexicon)
  const wordRow = div('complex-word-chips');
  wordRow.append(el('span', complexStage === 'swap' ? '点词塞进造句框：' : '联动词：', 'tiny'));
  for (const lw of linkedWords) {
    const chip = el('button', `${lw.word}${lw.inModel ? ' ✓' : ''}`, 'badge complex-word-chip');
    chip.type = 'button';
    chip.title = complexStage === 'swap' ? `点击把 ${lw.word} 插入造句框` : (lw.cue ? `${lw.source} · ${lw.cue}（点击查词）` : `${lw.source}（点击查词）`);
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

  // Single collapsible drawer for topic/frame filters + merged vocab linkage (open automatically only in Stage 3 swap)
  const toolsDrawer = document.createElement('details');
  toolsDrawer.className = 'complex-tools-drawer';
  if (complexStage === 'swap') toolsDrawer.open = true;
  const toolsSum = document.createElement('summary');
  toolsSum.className = 'complex-tools-summary';
  toolsSum.textContent = `⚙️ 切换场景与骨架 · 联动词 (${linkedWords.length})`;
  const toolsBody = div('complex-tools-body');
  toolsBody.append(ctrlRow, wordRow);
  if (complexLinkStrip) toolsBody.append(complexLinkStrip);
  toolsDrawer.append(toolsSum, toolsBody);
  card.append(toolsDrawer);

  // 3-Stage Progressive Fading Tabs (clear 1→2→3 flow)
  const tabRow = div('complex-stage-tabs');
  for (const st of COMPLEX_STAGE_META) {
    const active = complexStage === st.id;
    tabRow.append(btn(st.label, () => {
      complexStage = st.id;
      complexStage2Peek = false;
      render();
    }, active ? 'btn primary small-btn' : 'btn ghost small-btn'));
  }
  card.append(tabRow);

  // Main Sentence / Skeleton / Free-Swap Display Box
  const displayBox = div('complex-display-card');
  const badgeTag = drill.isFromTodaySpeech ? ' · 今日演讲原句' : (drill.isAiGenerated ? ' · AI 定制' : '');
  displayBox.append(el('div', `${frame.pattern}${badgeTag}`, 'complex-frame-badge'));
  if (complexStage === 'imitate') {
    displayBox.append(renderComplexHighlightedText(drill.chunks || drill.sentence, frame.triggers || [], 'imitate'));
  } else if (complexStage === 'skeleton') {
    displayBox.append(renderComplexHighlightedText(drill.skeleton || drill.sentence, frame.triggers || [], 'skeleton'));
    const peekWrap = div('complex-peek-row');
    const peekBtn = btn(complexStage2Peek ? '🙈 Hide Model' : '👀 Forgot? Peek Model', () => {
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
    const starterBtn = btn(`💡 一键填入骨架起步句：${stage3StarterText.trim()}…`, () => {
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
    swapInput.placeholder = '照着上面骨架，把上方已学词换进去，打字或直接点下方语音口述…';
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
        : '💡 离线即时检测已就绪：输入或口述后自动检查骨架命中、联动词与口语词数。';
    };
    syncOfflineEval();
    swapInput.addEventListener('input', () => {
      complexSwapDraft = swapInput.value;
      syncOfflineEval();
    });

    const swapBtns = lines(
      renderDictationAssistButton(swapInput),
      btn('✅ 本地自检', () => {
        const mine = swapInput.value.trim();
        complexSwapDraft = mine;
        if (!mine) return notify('先写或口述一句你用这个骨架造的话，再点本地自检。');
        const ev = evaluateComplexSwapOffline({ userSentence: mine, frame, targetWords: linkedWords });
        complexSwapFeedback = `${ev.summary}\n建议：${ev.nextTip}`;
        recordComplexSwapEntry({ drillId: drill.id, frameId: frame.id, topicId: topic.id, sentence: mine, aiFeedback: complexSwapFeedback });
        notify(ev.checks.hasFrame ? '✅ 骨架命中！可以点下方听读或录音巩固。' : '💡 骨架还没完全对上，看看下方提示微调一下。');
        render();
      }, 'btn primary small-btn'),
      btn(complexSwapBusy ? '✨ 点评中…' : '✨ AI 秒评升级', async () => {
        const mine = swapInput.value.trim();
        complexSwapDraft = mine;
        if (!mine) return notify('先写一句你用这个骨架造的话，再点 AI 点评。');
        const cfg = loadAiConfig();
        if (!isAiTutorReady(cfg)) {
          const ev = evaluateComplexSwapOffline({ userSentence: mine, frame, targetWords: linkedWords });
          complexSwapFeedback = `（离线模式自检）${ev.summary}\n建议：${ev.nextTip}`;
          render();
          return notify('未配置 AI Key，已自动为你生成离线结构诊断！');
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
          notify(`AI 点评失败：${String(err?.message || err).slice(0, 45)}`);
        } finally {
          complexSwapBusy = false;
          render();
        }
      }, 'btn secondary small-btn', complexSwapBusy),
      btn('🔊 听我造的句', () => {
        const mine = swapInput.value.trim() || complexSwapDraft.trim();
        if (!mine) return notify('先在输入框写一句话哦。');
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

  // Real-Audio-Synced Echo Shadowing Bar + Audio & 1-Tap A/B Compare + Mastered Bar
  const complexEchoStatus = div('tiny complex-echo-status');
  complexEchoStatus.hidden = true;
  let complexEchoRunId = 0;

  const abBar = div('complex-ab-bar');
  abBar.append(
    btn('▶ 听示范 1.0×', () => { void speakComplexModel(drill.sentence, 1.0); }, 'btn primary small-btn'),
    btn('🐢 慢速 0.85×', () => { void speakComplexModel(drill.sentence, 0.85); }, 'btn secondary small-btn'),
    btn('🔁 Echo Imitate', async () => {
      const runId = ++complexEchoRunId;
      complexEchoStatus.hidden = false;
      complexEchoStatus.textContent = '🔊 1/3 正在完整播放示范句…';
      await speakComplexModel(drill.sentence, 1.0);
      if (runId !== complexEchoRunId || !complexEchoStatus.isConnected) return;
      complexEchoStatus.textContent = '🧠 2/3 静默 2 秒：在脑中回放刚才的意群停顿…';
      await new Promise(r => setTimeout(r, 2000));
      if (runId !== complexEchoRunId || !complexEchoStatus.isConnected) return;
      complexEchoStatus.textContent = '🗣️ 3/3 现在大声仿说整句！（说完可点「2. 骨架挖空」脱稿练）';
      try { tactileSynth.tick(true); } catch {}
    }, 'btn secondary small-btn'),
    btn('🔁 慢→常速连听', async () => {
      await speakComplexModel(drill.sentence, 0.85);
      await new Promise(r => setTimeout(r, 450));
      await speakComplexModel(drill.sentence, 1.0);
    }, 'btn ghost small-btn'),
    btn('🔁 A/B 对比（示范→我）', async () => {
      try {
        const rows = await listRecordings({ weaknessId, taskId: drill.id });
        const latest = rows.at(-1);
        if (!latest) {
          notify('先点下方「开始录音」模仿一遍，就能一键 A/B 对比听示范与你的版本！');
          return;
        }
        notify('🎧 A/B 对比：先听示范 → 停 0.45 秒 → 听你的模仿…');
        await speakComplexModel(drill.sentence, 1.0);
        await new Promise(r => setTimeout(r, 450));
        await playLocalRecording(latest.id);
      } catch (err) {
        notify(`A/B 对比暂不可用：${String(err?.message || err).slice(0, 40)}`);
      }
    }, 'btn ghost small-btn'),
    btn(isDone ? '✓ Mastered' : '✓ Mark Mastered', () => {
      markComplexDrillMastered(drill.id);
      render();
    }, isDone ? 'btn secondary small-btn' : 'btn ghost small-btn')
  );
  card.append(complexEchoStatus, abBar);

  // Native Imitation Recorder
  card.append(renderRecordingControls({
    weaknessId,
    taskId: drill.id,
    attemptId: weaknessId,
    role: 'original',
    text: drill.sentence,
    followAlong: false
  }));

  return card;
}

function renderSpeechChamber(){
  app.append(renderJourneyFlowRibbon('speech'));
  stopActiveAudio();

  const speech=currentSpeech();
  if(!speech){const empty=section();empty.append(h('h2','No Speech Yet'),p('先从知识宝库导入含 speeches 的每日学习 ZIP；原有 R02 包无需替换。','subtle'),btn('打开学习包导入',()=>setPage('library'),'btn primary'));app.append(empty);return;}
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
          ? `🔔 第 ${(speechRoundIdx % 3) + 1} 轮（${curSec}s）完成！点「下一轮」挑战更快语速 ${nextSec}s。`
          : `🔔 第 ${(speechRoundIdx % 3) + 1} 轮（${curSec}s）完成！可点「下一轮」继续稳速打磨。`);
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
        notify('🧠 15 秒防背稿提纲已开启：下方原稿已自动遮罩，只看 3 组关键词脱稿复述！');
        speechPlanTimer=setInterval(()=>{
          if(!speechPlanActive){clearInterval(speechPlanTimer);speechPlanTimer=null;return;}
          speechPlanCountdownSec=Math.max(0,speechPlanCountdownSec-1);
          const badge=document.getElementById('yd-speech-plan-timer');
          const topBtn=document.getElementById('yd-speech-plan-btn');
          if(badge)badge.textContent=speechPlanCountdownSec>0?`⏱️ 构思倒计时 ${speechPlanCountdownSec}s（原稿已自动遮罩）`:'🚀 15s 到！立即看关键词脱稿开口';
          if(topBtn)topBtn.textContent=speechPlanCountdownSec>0?`🧠 构思中 (${speechPlanCountdownSec}s)`:'🧠 关键词脱稿中';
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
    btn(complexLabOpen?'🧩 Hide Complex Lab':'🧩 Complex Sentences',()=>{complexLabOpen=!complexLabOpen;if(complexLabOpen)notify('🧩 口语复杂句仿说工坊已展开：支持直接练今日演讲原句 + 本地即时自检！');render();},complexLabOpen?'btn primary small-btn':'btn ghost small-btn')
  );
  app.append(spBar);

  // Placeholder slot for Echo Shadowing Bar (wired directly to real <audio> + speechSegments below!)
  const echoSlot = div('speech-echo-slot');
  app.append(echoSlot);

  if(complexLabOpen){app.append(renderComplexImitationLab());}
  const j=journeyStage()==='speech'?data.dailyJourney:null;
  const pool=j?journeySpeeches():(data.speeches||[]);
  const box=section('reading-page speech-chamber');
  if(pool.length>1){const select=el('select','','select');for(const item of pool){const opt=el('option',item.title);opt.value=item.id;select.append(opt);}select.value=speech.id;
  select.addEventListener('change',()=>{pauseJourneySpeech();selectedSpeechId=select.value;render();});box.append(field('选择演讲',select));}
  box.append(h('h2',speech.title),p(`来源：${speech.authorOrSpeaker||speech.sourceType||'用户稿件'} · ${speech.sourceId}`,'tiny'));
  try{const _pace=createSpeechPaceBadge(speech.scriptEn);if(_pace)box.append(_pace);}catch{}

  if(speech432Expanded){
    const timerCard = div('speech-432-card');
    timerCard.id = 'yd-speech-432-card';
    const headRow = div('speech-432-head');
    const modeTitle = speechTimerMode === '432'
      ? `⏱️ 三轮加速脱稿 · 第 ${(speechRoundIdx % 3) + 1}/3 轮（24s → 18s → 14s）`
      : `🎯 稳速打磨发音 · 第 ${(speechRoundIdx % 3) + 1}/3 轮（固定 ${curSec}s）`;
    const clock = el('span', `${Number(speech432RemainSec || curSec).toFixed(1)}s`, `speech-432-clock${speech432RemainSec > 0 && speech432RemainSec <= 5 ? ' is-urgent' : ''}`);
    clock.id = 'yd-speech-432-clock';
    headRow.append(el('strong', modeTitle), clock);
    const modeExplain = p(
      speechTimerMode === '432'
        ? '同一段话脱稿说 3 遍，时间越压越短，专门练流利、减少卡顿。'
        : '3 遍都固定 20 秒，不赶速度，专门把发音、连读和语法说准。',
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
      btn(speech432Running ? '⏸ 暂停倒计时' : '▶ 开始本轮倒计时', startOrToggle432, 'btn primary small-btn'),
      btn('↺ 重置', () => { stopSpeech432Countdown(); speech432RemainSec = curSec; render(); }, 'btn secondary small-btn'),
      btn(`⏭ 切下一轮 (${nextRoundSec}s)`, () => { stopSpeech432Countdown(); speechRoundIdx = (speechRoundIdx + 1) % 3; speech432RemainSec = nextRoundSec; render(); }, 'btn ghost small-btn')
    );
    timerCard.append(headRow, modeExplain, modeSwitchRow, bar, actionsRow);
    box.append(timerCard);
  }
  if(speechPlanActive){
    const anchors=extractSpeechAnchorKeywords(speech.scriptEn,3);
    const planCard=div('reading-mode-banner speech-plan-banner');
    planCard.id='yd-speech-plan-card';
    const timerSpan=el('span',speechPlanCountdownSec>0?`⏱️ 构思倒计时 ${speechPlanCountdownSec}s（原稿已自动遮罩）`:'🚀 15s 到！立即看关键词脱稿开口','tiny');
    timerSpan.id='yd-speech-plan-timer';
    const chipsWrap=div('speech-anchor-chips');
    anchors.forEach((a,i)=>{
      chipsWrap.append(el('span',`#${i+1} ${a}`,'badge'));
    });
    const go432Btn = btn(`▶ 看关键词直接开 ${curSec}s 脱稿计时`, () => {
      speech432Expanded = true;
      speech432RemainSec = curSec;
      startOrToggle432();
    }, 'btn primary small-btn');
    planCard.append(timerSpan,chipsWrap,go432Btn);
    box.append(planCard);
  }

  // Compact single-screen player (Pocket Radio style) + hidden native <audio>
  const playerPanel=section('audio-study-controls speech-compact-player');
  const audio=el('audio');audio.preload='metadata';audio.controls=false;audio.style.display='none';audio.setAttribute('aria-label','英语演讲完整音频');
  activeAudio=audio;
  const seek=el('input','','audio-scrubber-range');seek.type='range';seek.min='0';seek.max='1';seek.step='.1';seek.value='0';seek.disabled=true;seek.setAttribute('aria-label','演讲音频进度');
  const time=el('span','0:00 / --:--','tiny speech-time-pill');
  const status=p('正在检查本机的整篇音频……','tiny speech-status-line');

  const back=btn('-5s',()=>{const at=clampSpeechSeek(audio.currentTime,-5,audio.duration);if(at!==null)audio.currentTime=at;},'btn secondary radio-seek-btn',true);
  const play=btn('▶ 播放',()=>{if(audio.paused)audio.play().catch(()=>{status.textContent='请再点一次播放键启动音频。';});else audio.pause();},'btn primary radio-play-btn',true);
  const forward=btn('+5s',()=>{const at=clampSpeechSeek(audio.currentTime,5,audio.duration);if(at!==null)audio.currentTime=at;},'btn secondary radio-seek-btn',true);

  const rate=el('select','','select speech-rate-select');for(const speed of [.75,.9,1,1.15,1.25]){const option=el('option',speed+'×');option.value=String(speed);rate.append(option);}rate.value='1';rate.setAttribute('aria-label','演讲音频播放速度');rate.addEventListener('change',()=>{audio.playbackRate=Number(rate.value);});
  let a=null,b=null,loop=false;
  let segLoop=false,segLoopIdx=-1,masked=Boolean(speechPlanActive),userScrolled=false,lastActiveIdx=-1;
  if(readingBlurMode)masked=true;
  let speechSegments=buildAutoSyncedSegments({title:speech.title,text:speech.scriptEn},0);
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

  const btnSegLoop=btn('🔁 单句循环',()=>{
    segLoop=!segLoop;
    if(segLoop){
      loop=false;btnLoop.textContent='A–B';
      const curIdx=Math.max(0,findActiveSegmentIndex(speechSegments,audio.currentTime||0));
      segLoopIdx=curIdx;
      btnSegLoop.className='btn primary small-btn';
      btnSegLoop.textContent=`🔁 单句循环 #${curIdx+1}`;
      status.textContent=`正在循环第 ${curIdx+1} 句；点任意字幕句可切换循环句。`;
    }else{
      segLoopIdx=-1;
      btnSegLoop.className='btn ghost small-btn';
      btnSegLoop.textContent='🔁 单句循环';
      status.textContent='已关闭单句循环。';
    }
    refreshSubtitleHighlights();
  },'btn ghost small-btn');
  const btnA=btn('设 A',()=>{if(Number.isFinite(audio.duration)){a=audio.currentTime;loop=false;status.textContent=`已设起点 A (${audioTime(a)})`;}} ,'btn ghost small-btn');
  const btnB=btn('设 B',()=>{if(isValidAudioLoop(a,audio.currentTime,audio.duration)){b=audio.currentTime;status.textContent=`已设终点 B (${audioTime(b)})`;}else status.textContent='需先设 A，再设更晚的 B。';},'btn ghost small-btn');
  const btnLoop=btn('A–B',()=>{loop=!loop;if(!isValidAudioLoop(a,b,audio.duration)){loop=false;status.textContent='请先设置有效 A/B。';return;}if(loop){segLoop=false;segLoopIdx=-1;btnSegLoop.className='btn ghost small-btn';btnSegLoop.textContent='🔁 单句循环';}btnLoop.textContent=loop?'停 A–B':'A–B';if(loop){audio.currentTime=a;audio.play().catch(()=>status.textContent='请点播放键启动循环。');}},'btn ghost small-btn');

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
    toggle.textContent = masked ? '👁️ 显示演讲稿' : '🙈 遮罩脱稿';
    toggle.className = masked ? 'btn primary small-btn' : 'btn secondary small-btn';
    subList.querySelectorAll('.radio-sub-line').forEach(elRow => elRow.classList.toggle('is-masked', masked));
    if (echoWidgetRef && typeof echoWidgetRef._syncBlur === 'function') echoWidgetRef._syncBlur(masked);
    return masked;
  };
  const toggle=btn(masked?'👁️ 显示演讲稿':'🙈 遮罩脱稿',()=>{
    applySpeechMaskState(!masked);
  },masked?'btn primary small-btn':'btn secondary small-btn');
  subToolbar.append(el('span','📜 同步滚动字幕 · 点任意句跳转跟读','tiny'),toggle);
  const subList=div('radio-subtitle-list speech-subtitle-list');
  const scrollRowInsideSubList=(rowEl)=>{
    if(!rowEl||!subList)return;
    const targetTop=Math.max(0,rowEl.offsetTop-Math.max(0,(subList.clientHeight-rowEl.offsetHeight)/2));
    if(typeof subList.scrollTo==='function'){subList.scrollTo({top:targetTop,behavior:'smooth'});}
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
    if(!speechSegments.length){
      const fallback=div('speech-script');fallback.textContent=speech.scriptEn;subList.append(fallback);return;
    }
    speechSegments.forEach((seg,idx)=>{
      const rowBtn=el('button','','radio-sub-line'+(masked?' is-masked':''));
      rowBtn.type='button';
      const meta=div('radio-sub-line-meta');
      const lookupBtn=el('span','🔍 查词','radio-sub-lookup-btn');
      lookupBtn.setAttribute('role','button');
      lookupBtn.setAttribute('aria-label','查本句生词');
      lookupBtn.addEventListener('click',(ev)=>{
        ev.stopPropagation();
        selectedParagraphText=seg.text;
        openAiLexiconDrawer('');
      });
      meta.append(el('span',`第 ${idx+1} 句`,'radio-sub-role-badge'),el('span',audioTime(seg.startSec),'radio-sub-time'),lookupBtn);
      rowBtn.append(meta,el('div',seg.text,'radio-sub-text'));
      rowBtn.addEventListener('click',()=>{
        activeEchoSentenceIdx = idx;
        clearEchoPlaybackWaiter({ ok: false });
        if(!Number.isFinite(audio.duration)||audio.duration<=0){notify('音频正在加载，请稍候。');return;}
        audio.currentTime=Math.max(0,Math.min(audio.duration-0.05,seg.startSec));
        if(segLoop){segLoopIdx=idx;btnSegLoop.textContent=`🔁 单句循环 #${idx+1}`;}
        userScrolled=false;recenterBtn.hidden=true;
        if(audio.paused)audio.play().catch(()=>{});
        refreshSubtitleHighlights(idx);
      });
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
      if (!firstSent) return Promise.resolve({ ok: false, reason: '当前演讲暂无示范句。' });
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
        clearEchoPlaybackWaiter({ ok: false, reason: '请先点一次下方「播放」解锁浏览器音频，再点回声跟读。' });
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
   time.textContent=`${audioTime(audio.currentTime)} / ${audioTime(duration)}`;play.textContent=audio.paused?'▶ 播放':'⏸ 暂停';};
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
  audio.addEventListener('play',()=>{if(j){j.speechRunning=true;j.speechLastTick=Date.now();}sync();});
  audio.addEventListener('pause',()=>{pauseJourneySpeech();sync();});
  audio.addEventListener('ended',()=>{
   if(activeEchoStopSec!==null){
     const seg = speechSegments[activeEchoSentenceIdx];
     const durMs = seg ? Math.round(((seg.endSec - seg.startSec) / Math.max(0.5, audio.playbackRate || 1)) * 1000) : 3500;
     clearEchoPlaybackWaiter({ ok: true, durationMs: durMs, sentenceIndex: activeEchoSentenceIdx, totalSentences: speechSegments.length });
   }
   pauseJourneySpeech();sync();status.textContent='播放结束。';
  });
  audio.addEventListener('error',()=>{clearEchoPlaybackWaiter({ ok: false, reason: '音频加载失败。' });pauseJourneySpeech();status.textContent='音频解码或加载失败；请检查原 ZIP 与 MP3 完整性。';});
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
        if (!latest) return notify('先点下方「开始录音」脱稿复述一遍，就能一键对比原声和你的录音！');
        notify('🎧 先播第 1 句原声 → 停 0.45 秒 → 播你的复述…');
        await playSpeechSegmentForEcho(activeEchoSentenceIdx || 0);
        await new Promise(r => setTimeout(r, 450));
        await playLocalRecording(latest.id);
      } catch (err) {
        notify(`对比播放暂不可用：${String(err?.message || err).slice(0, 40)}`);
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
  box.append(lines(btn('完成本篇／继续',()=>completeSpeech(speech),'btn primary'),btn('🧩 进入复杂句仿说专练 →',()=>setPage('complexLab'),'btn secondary'),btn('跳过本篇',()=>completeSpeech(speech,true),'btn ghost')));
  app.append(box);
  // Only a verified cached speech Blob enables the seekable player; no fake audio.
  void (async()=>{try{
   const hash=await speechTextHash(speech.scriptEn);
   if(speech.scriptSha256&&speech.scriptSha256!==hash)throw Error('演讲稿 SHA-256 与规范化后的原稿不匹配');
   const blob=await getSpeechClip(speech.scriptEn,speech.audioVoice||'af_heart');
   if(!blob){status.textContent='本机没有该演讲的完整 MP3；请在下份私人 ZIP 中加入 speeches 音频。';return;}
   if(activeAudio!==audio||!audio.isConnected)return;
   speechObjectUrl=URL.createObjectURL(blob);audio.src=speechObjectUrl;audio.load();play.disabled=false;
   status.textContent='真实整篇音频已就绪 · 点击任意字幕句即可跳转跟读。';
  }catch(error){if(activeAudio===audio)status.textContent='演讲音频不可用：'+error.message;}})();
}
function renderSpeechTransfer(speech){
 const task=(data.dailyPack?.transferTasks||[]).find(row=>(row.taskRole==='speech_transfer'||row.task_role==='speech_transfer'||(row.tags||[]).some(tag=>String(tag).toLowerCase()==='speech_transfer'))&&(!row.sourceItemIds?.length||row.sourceItemIds.includes(speech.id)||row.source_item_ids?.includes(speech.id)));if(!task)return null;
 const prior=(data.speechTransferAttempts||[]).find(row=>row.taskId===task.id&&row.packId===data.dailyPack?.packId);const box=section('speech-transfer-panel');box.append(h('h3','Speech Transfer'),p('用自己的语言回答新情境问题；不要求背诵原文，也不自动评分。','subtle'),h('h4',task.prompt));const input=textarea(prior?.firstAnswer||'','Your independent answer in English…');input.classList.add('answer-input');
 const submit=()=>{const cur=(data.speechTransferAttempts||[]).find(r=>r.taskId===task.id&&r.packId===data.dailyPack?.packId)||prior;const recIds=cur?.recordingIds||[];if(!input.value.trim()&&!recIds.length){notify('请先输入文字回答，或先录完并保存一段录音。');return;}const row={id:cur?.id||`speech-transfer:${task.id}:${Date.now()}`,taskId:task.id,packId:data.dailyPack.packId,speechId:speech.id,firstAnswer:input.value.trim(),firstSubmittedAt:cur?.firstSubmittedAt||new Date().toISOString(),promptUsed:Boolean(data.speechTransferHints?.[task.id]),referenceViewed:Boolean(cur?.referenceViewed),evidenceType:'INDEPENDENT',recordingIds:recIds,status:input.value.trim()?'UNASSESSED':'VOICE_UNASSESSED'};data.speechTransferAttempts=[...(data.speechTransferAttempts||[]).filter(x=>x.id!==row.id),row];if(save()){notify(row.firstAnswer?'✓ 独立回答已提交！':`✓ 录音回答已提交（${recIds.length} 段）！`);render();}};
 box.append(field('Independent first response',input),btn('显示提示',()=>{data.speechTransferHints??={};data.speechTransferHints[task.id]=true;save();render();},'btn ghost'),btn('提交独立回答',submit,'btn primary'));if(data.speechTransferHints?.[task.id]&&task.hints?.length)box.append(p(`提示：${task.hints[0]}`,'hint'));
 if(!prior)box.append(renderRecordingControls({weaknessId:`speech-transfer:${task.id}`,taskId:task.id,attemptId:`speech-transfer:${task.id}`,role:'original',onSaved:row=>{const current=(data.speechTransferAttempts||[]).find(x=>x.taskId===task.id)||{id:`speech-transfer:${task.id}`,taskId:task.id,packId:data.dailyPack.packId,speechId:speech.id,firstAnswer:'',firstSubmittedAt:new Date().toISOString(),evidenceType:'INDEPENDENT',status:'UNASSESSED'};current.recordingIds=[...new Set([...(current.recordingIds||[]),row.id])];data.speechTransferAttempts=[...(data.speechTransferAttempts||[]).filter(x=>x.id!==current.id),current];save();}}));
 if(prior){box.append(p(`初答状态：${prior.evidenceType||'UNASSESSED'}${prior.recordingIds?.length?' · 已保存录音':''}`,'hint'),btn(prior.referenceViewed?'已显示参考表达':'显示参考表达',()=>{prior.referenceViewed=true;prior.evidenceType='PROMPTED';if(save())render();},'btn ghost'));if(prior.referenceViewed){box.append(p(`参考表达：${task.referenceAnswer||'未提供'}`,'small-block'));const retry=textarea(prior.retryAnswer||'','Answer again without looking at the reference…');box.append(field('Optional no-prompt retry',retry),btn('保存再次独立回答',()=>{prior.retryAnswer=retry.value;prior.retrySubmittedAt=new Date().toISOString();prior.evidenceType='REVISED';if(save())render();},'btn secondary'));}}
 return box;
}
function renderReadingRetelling(reading){
 const prior=(data.readingRetellingAttempts||[]).filter(x=>x.readingId===reading.id),last=prior.at(-1)||null;const box=section('reading-retelling-panel');box.append(h('h3','English Retelling'));
 const draft=el('textarea','','textarea');draft.placeholder='Describe the main idea, two key details, and one application in English…';draft.rows=5;draft.value=last?.firstAnswer||'';draft.classList.add('answer-input');
 const latestRetelling=()=>(data.readingRetellingAttempts||[]).filter(x=>x.readingId===reading.id).at(-1)||null;
 const submit=()=>{
   const at=composeReadingRetellingSubmission({reading,packId:data.dailyPack?.packId||null,current:latestRetelling(),answer:draft.value});
   if(!at){notify('请先输入复述，或开始并保存一段录音。');return;}
   data.readingRetellingAttempts=[...(data.readingRetellingAttempts||[]).filter(x=>x.id!==at.id),at];
   if(save()){
     notify(at.firstAnswer?(at.recordingIds?.length?`✓ 独立复述已提交（文字 + 录音 ${at.recordingIds.length} 段）！`:'✓ 独立复述已提交！'):`✓ 录音复述已提交（${at.recordingIds.length} 段）！`);
     render();
   }
 };
 const retellMw=renderMissionWordsBar(draft,`retell:${reading.id}`);if(retellMw)box.append(retellMw);box.append(field('Independent first response',draft),lines(renderDictationAssistButton(draft),btn(last?.firstSubmittedAt?'✓ 更新独立复述':'提交独立复述',submit,'btn primary'),btn(retellingRefVisible[reading.id]?'▲ 收起原文/提示':'显示原文/提示',()=>{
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
   if(last.firstAnswer)parts.push('文字');
   if(last.recordingIds?.length)parts.push(`录音 ${last.recordingIds.length} 段`);
   const receipt=div('submitted-recording-receipt is-attached');
   receipt.append(p(`✅ 已提交独立复述（${parts.join(' + ')||'已保存'}）· 可点上方「显示原文/提示」对照自检，或继续下一模块。`,'submitted-recording-title'));
   box.append(receipt);
 }
 const attempt=last||{id:`retelling:${reading.id}:draft`,readingId:reading.id,packId:data.dailyPack?.packId||null,recordingIds:[]};box.append(renderRecordingControls({weaknessId:`reading-retelling:${reading.id}`,taskId:reading.id,attemptId:attempt.id,role:'original',onSaved:row=>{const current=(data.readingRetellingAttempts||[]).find(x=>x.id===attempt.id)||attempt;current.recordingIds=[...new Set([...(current.recordingIds||[]),row.id])];data.readingRetellingAttempts=[...(data.readingRetellingAttempts||[]).filter(x=>x.id!==current.id),current];save();render();}}));
 const chapterBoldTargets=[...new Set(Array.from(String(reading?.text||'').matchAll(/\*\*([A-Za-z][A-Za-z'\s-]{1,30})\*\*/g),m=>m[1].trim().toLowerCase()))];
 const liveDiagBar=div('tiny subtle retelling-live-diag');
 const updateLiveDiag=()=>{
   const d=analyzeDiscourseAndChunks(draft.value,{referenceText:reading?.text||'',targetPhrases:chapterBoldTargets});
   const rich=analyzeOutputRichness(draft.value);
   const extras=[];
   if(rich.awlHits.length)extras.push(`学术词 ${rich.awlHits.length}`);
   if(rich.mtld)extras.push(`词汇多样性 MTLD ${rich.mtld}`);
   else if(rich.wordCount>=8)extras.push(`词汇不重复率 ${rich.ttrPct}%`);
   if(rich.fillers>0)extras.push(`填充词 ${rich.fillers}`);
   if(rich.overused.length)extras.push(`重复较多：${rich.overused.join('、')}`);
   liveDiagBar.textContent=`📊 实时诊断：${d.wordCount} 词 · ${d.sentenceBreaks} 句 · 靶心词 ${d.targetHits.length}/${chapterBoldTargets.length}${extras.length?' · '+extras.join(' · '):''}${d.runOnDetected?' · ⚠️ 建议加句号断句':''}`;
 };
 updateLiveDiag();
 draft.addEventListener('input',updateLiveDiag);
 box.append(liveDiagBar);
 if(last?.firstAnswer){box.append(renderDiscourseDiagnosticCard(last.firstAnswer,{referenceText:reading.text,targetPhrases:chapterBoldTargets}));if(last?.retryAnswer){const _diffC=createUpgradeDiffCard(last.firstAnswer,last.retryAnswer);if(_diffC)box.append(_diffC);}}
 if(last?.firstAnswer){box.append(renderAiReplyWidget('🤖 AI 导师纯英文点评复述',()=>askAiCritiqueOutput({prompt:`Retell the article: ${reading.title}`,userAnswer:last.firstAnswer,referenceAnswer:reading.text.slice(0,800)})));}
 if(last?.referenceViewed && retellingRefVisible[reading.id]){
   const refWrap=section('retelling-ref-box');
   const refHead=div('journey-flow-top');
   refHead.append(el('span','参考原文与提示','eyebrow'),btn('▲ 收起',()=>{retellingRefVisible[reading.id]=false;render();},'btn ghost small-btn'));
   const jumpTopBtn=btn('⬆ 回到正文查看原文',()=>{
     const art=document.getElementById('reading-article');
     if(art)art.scrollIntoView({behavior:'smooth',block:'start'});
   },'btn secondary small-btn');
   const cleanPreview=String(reading.text||'').replace(/\*\*/g,'').split(/(?<=[.!?])\s+/).slice(0,2).join(' ');
   const hintLines=[];
   if(chapterBoldTargets.length)hintLines.push(`关键词线索：${chapterBoldTargets.slice(0,8).join(' · ')}`);
   if(cleanPreview)hintLines.push(`开头线索：${cleanPreview.length>150?cleanPreview.slice(0,147)+'…':cleanPreview}`);
   refWrap.append(refHead,jumpTopBtn);
   hintLines.forEach(t=>refWrap.append(p(t,'tiny subtle')));
   box.append(refWrap);
 }
 if(last?.referenceViewed){
   const retry=textarea(last.retryAnswer||'','After checking the reference, write a fresh retelling without looking at it…');
   const saveRetryBtn=btn(last.retryAnswer?'✓ 更新并保存复述重答':'保存复述重答',()=>{
     const val=String(retry.value||'').trim();
     if(!val){notify('请先输入你的英文复述重答内容。');return;}
     const cur=latestRetelling()||last;
     cur.retryAnswer=val;
     cur.retrySubmittedAt=new Date().toISOString();
     data.readingRetellingAttempts=[...(data.readingRetellingAttempts||[]).filter(x=>x.id!==cur.id),cur];
     if(save()){notify('✓ 复述重答已保存！');render();}
   },'btn primary');
   box.append(field('Optional no-prompt retry（无提示重答）',retry),lines(saveRetryBtn,last.retrySubmittedAt?el('span','✓ 已保存重答','chip tiny'):el('span','')));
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
  }
  data.readingMarks = (data.readingMarks || []).map(row =>
    row.id === mark.id
      ? {
          ...row,
          harvestTier: tier,
          harvestRecalled: typeof recalled === 'boolean' ? recalled : row.harvestRecalled,
          harvestedAt: now,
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
    const labelMap = { promote: '🔥 已收割为明日必考词并入库', passive: '👁️ 已记为仅混眼熟（不塞明日考题）', drop: '🗑️ 已略过，不进明日学习包' };
    notify(`${mark.wordText}：${labelMap[tier] || '已处理'}`);
    render();
  }
}

async function fetchHarvestInlineGloss(mark, card) {
  if (!mark || !card?.word || readingHarvestAiBusyId === mark.id) return;
  const cfg = loadAiConfig();
  if (!isAiTutorReady(cfg)) return;
  readingHarvestAiBusyId = mark.id;
  render();
  try {
    const prompt = buildHarvestAiGlossPrompt(card.word, card.originalSentence);
    const reply = await askAiFreeTutor({ question: prompt, context: card.originalSentence || card.word });
    const parsed = parseHarvestAiGlossResponse(reply);
    if (parsed) {
      mark.savedGloss = parsed;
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
    el('span', '🌾 读后生词收割台 · WORD HARVEST 2.0', 'eyebrow'),
    el('span', `已收割 ${summary.harvested}/${summary.total} · 🔥必考 ${summary.promoted} · 👁️眼熟 ${summary.passive} · 🗑️略过 ${summary.dropped}`, 'tiny')
  );
  box.append(
    headRow,
    h('h3', summary.completed && !readingHarvestForceShow ? '本篇生词已收割完毕' : '先看懂再小测 · 2 步收割生词'),
    p('第 1 步先听音看懂本句意思与搭配，第 2 步原句秒测并决定明天去向，不再盲猜。', 'tiny subtle')
  );

  const pendingMarks = marks.filter(m => !['promote', 'passive', 'drop'].includes(m.harvestTier));
  let activeMark = marks.find(m => m.id === readingHarvestActiveMarkId) || pendingMarks[0] || null;

  if (!activeMark || (summary.completed && !readingHarvestForceShow)) {
    const chips = div('harvest-summary-chips');
    for (const m of marks) {
      const icon = m.harvestTier === 'promote' ? '🔥' : m.harvestTier === 'passive' ? '👁️' : '🗑️';
      const chip = el('button', `${icon} ${m.wordText}`, `badge harvest-chip is-${m.harvestTier || 'pending'}`);
      chip.type = 'button';
      chip.title = '点击重新巩固或调整分流';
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
  stageCard.append(el('div', `第 ${posIdx} / ${marks.length} 词 · ${isEncodeStep ? '第 1 步：先看懂再测' : '第 2 步：搭配/语境真测与分流'}`, 'tiny subtle'));

  if (isEncodeStep) {
    // STEP 1: Encode First — Target Word + 1-Tap Audio + Highlighted Context Sentence + Bilingual/Offline Meaning
    const wordRow = div('journey-flow-top');
    wordRow.append(
      h('h4', card.word),
      lines(
        btn('🔊 读词+原句', () => {
          speakHarvestWordAndSentence(card.word, card.originalSentence);
        }, 'btn secondary small-btn'),
        btn('🔍 AI 详查', () => openAiLexiconDrawer(card.word), 'btn ghost small-btn')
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
        pWrap.append(el('div', `常用搭配 · PHRASES（点按朗读，共 ${phraseList.length} 条）`, 'tiny subtle'));
        const chipRow = div('harvest-phrase-chips');
        phraseList.forEach(ph => {
          chipRow.append(btn(`🔊 ${ph}`, () => speakEnglish(ph), 'badge harvest-chunk-badge harvest-phrase-btn'));
        });
        pWrap.append(chipRow);
        meaningBox.append(pWrap);
      }
      if (aiReady && phraseList.length < 3 && readingHarvestAiBusyId !== activeMark.id) {
        meaningBox.append(btn('✨ 扩充 3–4 条地道搭配', () => { void fetchHarvestInlineGloss(activeMark, card); }, 'btn ghost small-btn'));
      }
    } else if (hasStringGloss) {
      meaningBox.append(el('div', `Note: ${sg.trim()}`, 'harvest-gloss-zh'));
    } else if (card.senseEn) {
      meaningBox.append(el('div', `English: ${card.senseEn}`, 'harvest-gloss-zh'));
      if (aiReady && readingHarvestAiBusyId !== activeMark.id) {
        meaningBox.append(btn('✨ 补英文搭配', () => { void fetchHarvestInlineGloss(activeMark, card); }, 'btn ghost small-btn'));
      }
    } else if (readingHarvestAiBusyId === activeMark.id) {
      meaningBox.append(el('div', '⏳ 正在结合本句生成纯英文释义与常用搭配…', 'tiny subtle'));
    } else if (aiReady) {
      meaningBox.append(el('div', '⏳ 正在自动获取本句纯英文语境释义…', 'tiny subtle'));
      setTimeout(() => { void fetchHarvestInlineGloss(activeMark, card); }, 0);
    } else {
      meaningBox.append(el('div', '这是文章里新点的拓展词，暂无离线英文释义。可点右上角「AI 详查」，或直接记一句英文释义：', 'tiny subtle'));
      const noteRow = div('harvest-manual-note-row');
      const noteInput = el('input', '', 'input');
      noteInput.type = 'text';
      noteInput.placeholder = 'e.g. goods carried on a ship / cargo ferry';
      const saveNoteBtn = btn('保存释义', () => {
        const val = noteInput.value.trim();
        if (!val) return;
        activeMark.savedGloss = { zh: '', en: val, chunk: '' };
        save();
        render();
      }, 'btn secondary small-btn');
      noteRow.append(noteInput, saveNoteBtn);
      meaningBox.append(noteRow);
    }
    stageCard.append(meaningBox);

    stageCard.append(lines(
      btn('下一步：搭配/语境真测 →', () => {
        readingHarvestStep = 'check';
        readingHarvestRevealed = false;
        readingHarvestChoicePicked = null;
        render();
      }, 'btn primary small-btn'),
      btn('已懂，直接分流', () => {
        readingHarvestStep = 'check';
        readingHarvestRevealed = true;
        readingHarvestChoicePicked = card.word;
        activeMark.harvestRecalled = true;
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
      el('span', usageQuiz ? usageQuiz.prompt : '看原句把刚学过的词填回去：', 'tiny'),
      btn('← 回看释义与搭配', () => {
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
        const ok = readingHarvestChoicePicked === usageQuiz.correctText;
        stageCard.append(p(
          ok
            ? `✓ 真测答对！地道${usageQuiz.mode === 'collocation' ? '搭配' : '释义'}：${usageQuiz.correctText}。下面选一下明天怎么安排这个词：`
            : `💡 正确答案是「${usageQuiz.correctText}」——建议点「🔥 明日必考」明天再练一遍：`,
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
              ? `✓ 语境选对了（${card.word}）！下面选一下明天怎么安排这个词：`
              : `💡 正确答案是「${card.word}」——刚认识还不牢，建议点「🔥 明日必考」明天再练一遍：`,
            ok ? 'tiny harvest-feedback-ok' : 'tiny harvest-feedback-miss'
          ));
        }
      } else if (!readingHarvestRevealed) {
      stageCard.append(lines(
        btn('👁️ 核对原词与读音', () => {
          readingHarvestRevealed = true;
          speakHarvestWordAndSentence(card.word, card.originalSentence);
          render();
        }, 'btn primary small-btn')
      ));
    } else {
      const recallRow = div('harvest-recall-row');
      recallRow.append(
        el('span', `原词：${card.word} · 刚才想起来了吗？`, 'tiny'),
        btn(activeMark.harvestRecalled === true ? '✓ 想起来了' : '✓ 想起来了', () => {
          activeMark.harvestRecalled = true;
          save();
          render();
        }, activeMark.harvestRecalled === true ? 'btn secondary small-btn' : 'btn ghost small-btn'),
        btn(activeMark.harvestRecalled === false ? '✗ 没想起' : '✗ 没想起', () => {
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

function renderCrossModuleLinkStrip(sourceText, stageLabel = '本篇', { fallbackTop = false } = {}) {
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
      ? `🔗 建议复用词汇（${hits.length}）`
      : `🔗 ${stageLabel}复现已学/核心词（${hits.length}）`;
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
function renderReading(){
  const curRead=data.dailyPack?.readings?.[0];
  const knownSet=new Set([...(Array.isArray(data.masteredVocabWords)?data.masteredVocabWords:Object.keys(data.masteredVocabWords||{})),...Object.keys(data.fsrsState||{}),...(data.items||[]).filter(x=>x.kind==='word'&&x.status==='K').map(x=>x.target)]);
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
    aaFontRow.append(btn(f.label,()=>{data.settings=data.settings||{};data.settings.readingFontFamily=f.id;save();render();},rPrefs.fontFamily===f.id?'btn primary small-btn':'btn ghost small-btn'));
  });
  READING_FONT_SIZES.forEach(sz=>{
    aaFontRow.append(btn(sz.label,()=>{data.settings=data.settings||{};data.settings.readingFontSize=sz.id;save();render();},rPrefs.fontSize===sz.id?'btn primary small-btn':'btn ghost small-btn'));
  });
  const aaModeRow=div('reading-aa-seg-row');
  aaModeRow.append(
    btn(readingPureBookMode?'📖 纯净纸书：开':'📖 纯净纸书',()=>{readingPureBookMode=!readingPureBookMode;document.body.classList.toggle('pure-book-mode',readingPureBookMode);render();},readingPureBookMode?'btn primary small-btn':'btn ghost small-btn'),
    btn(readingSentenceFocusMode?'🎯 逐句聚焦：开':'🎯 逐句聚焦',()=>{readingSentenceFocusMode=!readingSentenceFocusMode;if(readingSentenceFocusMode)readingFocusSentenceIdx=0;document.body.classList.toggle('sentence-focus-mode',readingSentenceFocusMode);render();},readingSentenceFocusMode?'btn primary small-btn':'btn ghost small-btn'),
    btn(readingProsodyMode?'🎵 弱读韵律：开':'🎵 弱读韵律',()=>{readingProsodyMode=!readingProsodyMode;render();},readingProsodyMode?'btn primary small-btn':'btn ghost small-btn'),
    btn(rPrefs.tapLookup?'⚡ 点词即查：开':'⚡ 点词即查',()=>{data.settings=data.settings||{};data.settings.readingTapLookup=!rPrefs.tapLookup;save();render();},rPrefs.tapLookup?'btn primary small-btn':'btn ghost small-btn')
  );
  app.append(
    h('h1',cov?`阅读英语材料 · 覆盖率 ${cov.coveragePct}%`:'阅读英语材料'),
    lines(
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
      btn('阅读生词本',()=>setPage('readingVocabulary'),'btn secondary')
    ),
    createCleanMoreDrawer('Aa 排版与阅读模式', [aaThemeRow, aaFontRow, aaModeRow], { open: Boolean(readingPureBookMode || readingSentenceFocusMode || readingProsodyMode) }) || el('span', '')
  );
const readingJourney=journeyStage()==='reading'?data.dailyJourney:null;
if(readingJourney){app.append(renderJourneyFlowRibbon('reading'));const remaining=journeyReadings().filter(a=>!readingJourney.readingDoneIds.includes(a.id));if(remaining.length)selectedReadingId=remaining[0].id;const box=section('daily-journey-card reading-journey-compact');box.dataset.moduleLabel='今日综合学习 · 第三模块';const timer=el('span',fmtTime(journeyElapsedMs()),'timer reading-compact-timer');timer.id='journey-reading-timer';const recallActive=Boolean(readingJourney.readingRecallQueue?.length);const jRow=div('reading-journey-compact-row');jRow.append(timer,btn(readingJourney.readingRunning?'Pause':'Resume',()=>{if(readingJourney.readingRunning){pauseJourneyReading({userInitiated:true});render();}else resumeJourneyReading();},'btn secondary small-btn'),btn(recallActive?'先完成即时回忆':remaining.length>1?'完成本篇 · 下一篇':'完成阅读，进入下一模块',completeJourneyReading,'btn primary small-btn',!readingJourney.readingRunning||recallActive));box.append(jRow);app.append(box);}
if(!data.readings?.length){const empty=section();empty.append(h('h2','No Readings Yet'),p('从资料库导入 TXT 或 Markdown 后，文章会出现在这里。','subtle'),lines(btn('Open Library',()=>setPage('library'),'btn primary')));app.append(empty);return;}const list=section('reading-page');const select=el('select','','select');for(const reading of data.readings){const option=el('option',reading.title);option.value=reading.id;select.append(option);}select.value=selectedReadingId||data.readings[0].id;selectedReadingId=select.value;select.addEventListener('change',()=>{stopSpeech();clearReadingPopoverGuard();selectedReadingId=select.value;selectedText='';selectedParagraphText='';selectedParagraphIndex=0;readingFocusSentenceIdx=0;render();});if(!readingJourney)list.append(field('选择文章',select));const reading=data.readings.find(x=>x.id===selectedReadingId)||data.readings[0];const paragraphs=readingParagraphs(reading.text);const rfSize=rPrefs.fontSize||'md';const article=div(`reading-article font-${rfSize} theme-${rPrefs.theme} family-${rPrefs.fontFamily}${rPrefs.inlineGloss?' has-inline-gloss':''}${readingBlurMode?' is-blind-blur':''}`);const scrollRibbon=div('reading-scroll-bar');const scrollFill=div('reading-scroll-fill');scrollRibbon.append(scrollFill);list.append(scrollRibbon);article.id='reading-article';const readingLabel=reading.sectionTitle?`${reading.storyTitle||reading.title} — ${reading.sectionTitle}`:reading.title;const rMetrics=analyzeReadingPassageMetrics(reading.text,readingJourney?.readingMs||0,[...(data.dailyPack?.vocabularyPractice||[]).map(t=>t.target),...todayPackItems().filter(i=>i.kind==='word').map(i=>i.target)]);const progressPill=div('reading-progress-pill');progressPill.id='yd-reading-progress-pill';const initProg=computeReadingProgressStats({scrollPct:data.readingScrollProgress?.[reading.id]||0,wordCount:rMetrics.wordCount,wpm:rMetrics.observedWpm||160});progressPill.textContent=initProg.label;const topFab=btn('↑',()=>{window.scrollTo({top:0,behavior:'smooth'});},'reading-top-fab');topFab.id='yd-reading-top-btn';topFab.setAttribute('aria-label','回到文章顶部');topFab.hidden=true;list.append(progressPill,topFab);let _scrollSaveTimer=null;const syncReadScroll=()=>{if(!article.isConnected)return;const rect=article.getBoundingClientRect();const total=Math.max(1,article.offsetHeight-window.innerHeight*0.5);const pct=Math.max(0,Math.min(100,Math.round((-rect.top/total)*100)));scrollFill.style.width=`${pct}%`;topFab.hidden=pct<35;const st=computeReadingProgressStats({scrollPct:pct,wordCount:rMetrics.wordCount,wpm:rMetrics.observedWpm||160});progressPill.textContent=st.label;clearTimeout(_scrollSaveTimer);_scrollSaveTimer=setTimeout(()=>{data.readingScrollProgress=recordReadingScrollProgress(data.readingScrollProgress,reading.id,pct);try{save();}catch{}},700);};if(typeof window!=='undefined'){window.removeEventListener('scroll',window.__ydReadScroll);window.__ydReadScroll=syncReadScroll;window.addEventListener('scroll',syncReadScroll,{passive:true});}article.append(h('h2',readingLabel),p(buildEditorialByline({wordCount:rMetrics.wordCount,estimatedMinutes:rMetrics.estimatedMinutesAt160Wpm,observedWpm:rMetrics.observedWpm,matchedCount:rMetrics.matchedPackCount}),'tiny reading-meta-line'));const resumePrompt=getResumeReadingPrompt(data.readingScrollProgress,reading.id);if(resumePrompt){const resumeBtn=btn(resumePrompt.label,()=>{const total=Math.max(1,article.offsetHeight-window.innerHeight*0.5);const topY=article.getBoundingClientRect().top+window.scrollY+Math.round((resumePrompt.pct/100)*total);window.scrollTo({top:Math.max(0,topY),behavior:'smooth'});},'btn secondary small-btn reading-resume-pill');article.append(resumeBtn);}const _p1ReadStrip=createReadingTargetPillStrip(paragraphs,rMetrics.matchedPackWords||[]);if(_p1ReadStrip)article.append(_p1ReadStrip);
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
      if(save()){tactileSynth.wordClear(2,data?.settings?.soundFeedback!==false);notify(`✓ 已将本篇其余 ${_covStats.unknownCount} 个未标记词记为已知。`);render();}
    }
  });
  if(_readHud)article.append(_readHud);
  article.classList.toggle('yd-status-cues-on',ydReadingStatusCue);
}catch{}
/* v20.8.57: editorial byline already shows word count & minutes; skip duplicate estimate pill above prose */
const readLinkStrip=renderCrossModuleLinkStrip(reading.text,'本文');if(readLinkStrip&&!readingPureBookMode)article.append(readLinkStrip);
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
    modeStrip.append(el('span','📖 纸书 · 双击标词','tiny'));
    if(marks.length){
      const paperMarkPill=btn(`🔖 已标 ${marks.length} 词`,()=>{document.getElementById('yd-reading-harvest-bridge')?.scrollIntoView({behavior:'smooth',block:'center'});},'btn ghost small-btn paper-mark-count-pill');
      modeStrip.append(paperMarkPill);
    }
    modeStrip.append(btn('退出',()=>{readingPureBookMode=false;document.body.classList.remove('pure-book-mode');render();},'btn ghost small-btn'));
  }
  if(readingProsodyMode){
    modeStrip.append(el('span','🎵 弱读下标 · ‿连读 · /停顿','tiny'));
  }
  article.append(modeStrip);
}
if(readingSentenceFocusMode&&sentenceTracker.list.length>0){
  const focusBar=div('reading-mode-banner reading-focus-bar');
  const curSentText=sentenceTracker.list[sentenceTracker.activeIdx]||'';
  const curSentRaw=sentenceTracker.rawList[sentenceTracker.activeIdx]||curSentText;
  focusBar.append(
    el('span',`🎯 ${sentenceTracker.activeIdx+1}/${sentenceTracker.list.length}`,'tiny focus-counter-pill'),
    btn('◀',()=>{stopSpeech();readingFocusSentenceIdx=Math.max(0,readingFocusSentenceIdx-1);render();},'btn ghost small-btn',sentenceTracker.activeIdx<=0),
    btn('🔊 Play',()=>{if(curSentRaw)void speakNaturalOrDevice(curSentText,[curSentRaw],{silentMissing:true});},'btn secondary small-btn'),
    btn('⏭ 读并下句',()=>{stopSpeech();const nextIdx=Math.min(sentenceTracker.list.length-1,readingFocusSentenceIdx+1);readingFocusSentenceIdx=nextIdx;const nextTxt=sentenceTracker.list[nextIdx]||'';const nextRaw=sentenceTracker.rawList[nextIdx]||nextTxt;render();if(nextRaw)void speakNaturalOrDevice(nextTxt,[nextRaw],{silentMissing:true});},'btn primary small-btn',sentenceTracker.activeIdx>=sentenceTracker.list.length-1),
    btn('▶',()=>{stopSpeech();readingFocusSentenceIdx=Math.min(sentenceTracker.list.length-1,readingFocusSentenceIdx+1);render();},'btn ghost small-btn',sentenceTracker.activeIdx>=sentenceTracker.list.length-1)
  );
  article.append(focusBar);
}
paraNodes.forEach(node=>{
  if(rPrefs.inlineGloss){
    node.querySelectorAll('mark.reading-mark').forEach(mk=>{
      const w=String(mk.dataset?.word||mk.textContent||'').trim();
      if(w&&!mk.dataset.word)mk.dataset.word=w;
      const info=resolveInlineWordGloss(w,{marks,items:data.items||[],originalWordArchive:data.dailyPack?.originalWordArchive||[],vocabularyPractice:data.dailyPack?.vocabularyPractice||[]});
      const shortGloss=compactInlineGloss(info.gloss,32);
      if(shortGloss){
        const ruby=el('span',shortGloss,'reading-inline-gloss');
        mk.append(ruby);
      }
    });
  }
  article.append(node);
});
const openWordPopover=(hit,pIdx,{pushStack=false}={})=>{
  if(!hit||!hit.word)return;
  const info=resolveInlineWordGloss(hit.word,{marks,items:data.items||[],originalWordArchive:data.dailyPack?.originalWordArchive||[],vocabularyPractice:data.dailyPack?.vocabularyPractice||[]});
  const targetWord=info.word||hit.word;
  const cachedDict=readCachedEnglishDictionary(targetWord);
  const seq=++readingPopoverLookupSeq;
  const prevStack=pushStack&&readingPopoverState?([...(readingPopoverState.lookupStack||[]),{word:readingPopoverState.word,paragraphIndex:readingPopoverState.paragraphIndex,position:readingPopoverState.position,markId:readingPopoverState.markId}]).slice(-4):[];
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
    const isHighlightTap=Boolean(e.target?.closest?.('mark.reading-mark, strong.story-target-word'));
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
  bindSwipeToDismissSheet(pop,()=>{readingPopoverLookupSeq++;readingPopoverState=null;render();});
  const head=div('reading-popover-head');
  const titleWrap=div('reading-popover-title-wrap');
  if(readingPopoverState.lookupStack?.length){
    const prevItem=readingPopoverState.lookupStack[readingPopoverState.lookupStack.length-1];
    const backBtn=btn(`← ${prevItem.word}`,()=>{const nextStack=readingPopoverState.lookupStack.slice(0,-1);openWordPopover({word:prevItem.word,position:prevItem.position,existingMarkId:prevItem.markId},prevItem.paragraphIndex,{pushStack:false});if(readingPopoverState)readingPopoverState.lookupStack=nextStack;render();},'reading-dict-mini-link reading-popover-back-btn');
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
  head.append(titleWrap,btn('✕',()=>{readingPopoverLookupSeq++;readingPopoverState=null;render();},'btn ghost small-btn reading-popover-close'));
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
    bodyBox.append(p('No instant entry found — tap Longman, Cambridge, or AI 精讲 below.','reading-popover-gloss'));
  }
  const popActions=div('reading-popover-actions');
  popActions.append(
    btn('🔊 Play',()=>{const st=readingPopoverState||popSnap;try{if(st?.word)speakEnglish(st.word);}catch{}},'btn secondary small-btn'),
    btn(readingPopoverState.isMarked?'🔖 Unmark':'🔖 Mark Word',()=>{
      const st=readingPopoverState||popSnap;
      readingPopoverLookupSeq++;
      readingPopoverState=null;
      if(st?.word)toggleReadingWordAt(reading,paragraphs,{word:st.word,paragraphIndex:st.paragraphIndex,position:st.position,existingMarkId:st.markId});
    },readingPopoverState.isMarked?'btn ghost small-btn':'btn primary small-btn'),
    btn('🤖 AI 精讲',()=>{
      const st=readingPopoverState||popSnap;
      if(st?.paragraphText)selectedParagraphText=st.paragraphText;
      readingPopoverLookupSeq++;
      readingPopoverState=null;
      if(st?.word)openAiLexiconDrawer(st.word);
    },'btn secondary small-btn')
  );
  pop.append(head,bodyBox,popActions);
  list.append(pop);
}if(readingQuestionReturnState&&readingQuestionReturnState.readingId===reading.id){const backQ=btn(`↩ 回到第 ${readingQuestionReturnState.questionIndex+1} 题`,()=>{const target=document.querySelector('.reading-check-panel');if(target)target.scrollIntoView({behavior:'smooth',block:'center'});readingFlashParagraphIndex=null;if(target){const fieldEl=target.querySelector('textarea,input[type=text]');if(fieldEl&&readingQuestionReturnState?.draft&&!fieldEl.value)fieldEl.value=readingQuestionReturnState.draft;}render();},'btn primary small-btn reading-back-to-q-btn');article.append(backQ);}const dtDetector=createDoubleTapWordDetector();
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
const markBtn=btn(pending?`🔖 标词(${pending})`:'🔖 标词',()=>toggleReadingMark(reading,paragraphs),'btn secondary small-btn');
const aiBtn=makeAiLookupTriggerButton('btn secondary small-btn');aiBtn.textContent='🔍 AI查词';
const harvestPendingCount=summarizeHarvestProgress(marks).pending;const harvestJumpBtn=marks.length?btn(harvestPendingCount?`🌾 收割(${harvestPendingCount})`:'🌾 已收割',()=>{document.getElementById('yd-reading-harvest-bridge')?.scrollIntoView({behavior:'smooth',block:'center'});},harvestPendingCount?'btn primary small-btn':'btn ghost small-btn'):el('span','');const dockPlayRawList=readingSentenceFocusMode&&sentenceTracker.rawList.length?sentenceTracker.rawList.slice(sentenceTracker.activeIdx):splitSpeechSegments(reading.text);
const dockPlayFocusText=readingSentenceFocusMode&&sentenceTracker.list.length?sentenceTracker.list.slice(sentenceTracker.activeIdx).join(' '):null;
primaryDock.append(speechControls(reading.text,dockPlayRawList,{useGemini:true,iconOnly:true,focusText:dockPlayFocusText}),aiBtn,markBtn,harvestJumpBtn);
const moreTools=el('details','','reading-more-tools');
moreTools.append(el('summary',pending?`更多工具 · 待存 ${pending} 词`:'更多阅读工具（盲听 / 拆解长难句 / 存卡片）'));
const moreGrid=div('reading-more-grid');
moreGrid.append(
  btn(readingBlurMode?'👁️ Show Text':'🙈 Blur Text',()=>{readingBlurMode=!readingBlurMode;render();},'btn secondary small-btn'),
  btn(`🔤 字号：${rfSize==='sm'?'小':rfSize==='lg'?'大':rfSize==='xl'?'特大':'中'}`,()=>{const order=['sm','md','lg','xl'];data.settings.readingFontSize=order[(order.indexOf(rfSize)+1)%order.length];if(save())render();},'btn secondary small-btn'),
  btn(`💾 保存生词(${pending})`,()=>saveMarkedReadingWords(reading),'btn primary small-btn',pending===0),
  btn('🗂 存为卡片',()=>saveSelectedReadingText(reading,paragraphs),'btn secondary small-btn')
);
const aiSentenceWrap=div('reading-ai-sentence-wrap');
const cleanArticleSents=String(reading.text||'').replace(/\*\*/g,'').split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>s.split(/\s+/).length>=10);
const longSents=cleanArticleSents.slice().sort((a,b)=>b.length-a.length).slice(0,8);
const sentSelect=el('select','','select reading-ai-sent-select');
const optAuto=el('option','自动拆解：当前选中句（或最长难句）');optAuto.value='';sentSelect.append(optAuto);
longSents.forEach((s,idx)=>{
  const opt=el('option',`长难句 ${idx+1}：${s.length>62?s.slice(0,60)+'…':s}`);
  opt.value=s;
  sentSelect.append(opt);
});
aiSentenceWrap.append(
  sentSelect,
  renderAiReplyWidget('🤖 AI 拆解长难句',()=>{
    const pickedSent=sentSelect.value||window.getSelection?.()?.toString().trim()||selectedText||longSents[0]||reading.text.replace(/\*\*/g,'').slice(0,260);
    return askAiExplainSentence({sentence:pickedSent,context:selectedParagraphText||reading.text.replace(/\*\*/g,'').slice(0,500)});
  })
);
moreTools.append(moreGrid,aiSentenceWrap);
if(geminiAudioEl||readingAudioStatus)toolbar.append(buildAudioScrubberBar('reading',geminiAudioEl,readingAudioStatus));toolbar.append(primaryDock,moreTools);list.append(article,toolbar);const harvestBridge=renderReadingWordHarvestBridge(reading,marks);if(harvestBridge)list.append(harvestBridge);if(readingJourney&&readingJourney.readingRecallQueue?.length)list.append(renderReadingRecall(readingJourney,reading));const check=renderReadingCheck(reading);if(check)list.append(check);list.append(renderReadingRetelling(reading));app.append(list);}
function trendSummary(days){const endDay=dateKeyInTimeZone(new Date());const startDay=dateKeyInTimeZone(new Date(Date.now()-(Math.max(1,days)-1)*86400000));const sessions=data.sessions.filter(x=>{const day=dateKeyInTimeZone(x.endedAt);return day&&day>=startDay&&day<=endDay;});const time=summarizeSessionTime(data.sessions,startDay,endDay);return {minutes:Math.round(time.knownMs/60000),unallocatedMs:time.unknownMs,sessions:sessions.length,attempts:sessions.reduce((sum,x)=>sum+Number(x.count||0),0)};}
/** Non-destructive local audit: IndexedDB recording metadata and StorageManager are read only. */
function dataSafetyPanel(){
  const box=section('settings-card');
  const last=data.settings?.lastBackupExportAttemptAt;
  const backupAttempt=last&&!Number.isNaN(new Date(last).getTime())?new Date(last).toLocaleString('zh-CN'):'暂无记录';
  const count=p('录音检查中……','subtle');
  const list=div('recording-list');
  const disk=p('设备存储状态尚未检查。','tiny');
  box.append(h('h2','本机数据安全检查'),p('本机记录：'+data.items.length+' 张卡片 · '+(data.reports?.length||0)+' 份战报 · 最近一次主动发起JSON备份：'+backupAttempt,'subtle'),p('JSON备份只包含结构化学习数据，不包含 IndexedDB 录音文件。','tiny'),count,list);
  listRecordings().then(rows=>{
    const sorted=rows.slice().sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
    count.textContent='本机找到 '+sorted.length+' 条录音。请将需要长期保留的录音单独导出到“文件”或私有Drive。';
    if(!sorted.length){list.append(p('暂无可导出的本地录音。','tiny'));return;}
    const entries=div();
    const renderEntries=(all=false)=>{
      entries.replaceChildren();
      for(const row of (all?sorted:sorted.slice(0,8))){
        const line=div('recording-row');
        const date=Number.isNaN(new Date(row.createdAt).getTime())?'时间未记录':new Date(row.createdAt).toLocaleString('zh-CN');
        line.append(el('span',(row.role==='retry'?'重答':'初答')+' · '+date+' · '+(row.taskId||'未记录题目ID'),'tiny'),btn('Export Audio',()=>exportLocalRecording(row.id),'btn secondary'));
        entries.append(line);
      }
    };
    renderEntries();list.append(entries);
    if(sorted.length>8)list.append(btn('查看全部 '+sorted.length+' 条录音',()=>renderEntries(true),'btn ghost'));
  }).catch(error=>{count.textContent='录音数据库暂不可读取：'+String(error?.message||'未知原因')+'。并不代表录音数量是零。';});
  const check=btn('检查Safari本地存储状态',async()=>{
    if(!navigator.storage?.estimate){disk.textContent='当前浏览器未开放StorageManager信息；不能确认持久存储状态。';return;}
    try{
      const estimate=await navigator.storage.estimate();
      const persisted=typeof navigator.storage.persisted==='function'?await navigator.storage.persisted():null;
      const used=Number.isFinite(estimate.usage)?(estimate.usage/1024/1024).toFixed(1)+' MB':'未知';
      disk.textContent='网站估算占用：'+used+'；持久存储：'+(persisted===true?'已获浏览器确认':persisted===false?'未确认（可能被清理）':'浏览器不提供结果')+'。无论结果如何，都要自行保存备份。';
    }catch(error){disk.textContent='存储检查失败：'+String(error?.message||'浏览器拒绝访问')+'。学习记录不会因此删除。';}
  },'btn secondary');
  box.append(lines(check,btn('导出本机JSON备份',exportBackup,'btn primary'),btn('🧹 清理旧学习包音频缓存',pruneHistoricalSpeechCache,'btn ghost')),disk);
  return box;
}
function buildSettingsPanel(){const dataBox=section('settings-card');dataBox.append(h('h2','学习参数与备份'),p('数据仅存本机，建议定期导出备份。','subtle'),lines(btn('导出 JSON 备份',exportBackup,'btn primary'),btn('导出练习 CSV',exportHistory,'btn')));dataBox.append(field('恢复 JSON 备份（先预览，再合并）',inputFile('.json,application/json',importBackup)));const duration=el('input','','input');duration.type='number';duration.min='1';duration.max='180';duration.value=data.settings.duration||40;duration.addEventListener('change',()=>{data.settings.duration=Math.max(1,Math.min(180,Number(duration.value)||40));save();});dataBox.append(field('参考目标分钟（正向计时，不强制结束）',duration));
const presets=lines(...[30,40,60].map(minutes=>btn(`${minutes} 分钟`,()=>{data.settings.duration=minutes;if(save()){duration.value=String(minutes);notify(`参考目标调整为 ${minutes} 分钟，计时仍可继续。`);}},'btn ghost')));dataBox.append(presets);const speed=el('select','','select');for(const [rate,label] of [[.75,'较慢（0.75×）'],[.9,'温和（0.9×）'],[1,'正常（1.0×）'],[1.1,'稍快（1.10×）'],[1.25,'较快（1.25×）']]){const opt=el('option',label);opt.value=String(rate);speed.append(opt);}speed.value=String(data.settings.speechRate||.9);speed.addEventListener('change',()=>{data.settings.speechRate=Number(speed.value);save();});dataBox.append(field('英语朗读速度',speed));const theme=el('select','','select');for(const [value,label] of [['system','跟随系统'],['day','日间修炼'],['night','夜间修炼']]){const opt=el('option',label);opt.value=value;theme.append(opt);}theme.value=data.settings.theme||'system';theme.addEventListener('change',()=>setTheme(theme.value));dataBox.append(field('外观主题',theme));const hints=el('input');hints.type='checkbox';hints.checked=data.settings.chineseHints!==false;hints.addEventListener('change',()=>{data.settings.chineseHints=hints.checked;if(save())render();});const hintLabel=el('label');hintLabel.className='setup-options';hintLabel.append(hints,el('span','允许查看中文提示（每张新卡默认隐藏）'));dataBox.append(hintLabel);const retry=el('input');retry.type='checkbox';retry.checked=data.settings.retryAfterError!==false;retry.addEventListener('change',()=>{data.settings.retryAfterError=retry.checked;if(save())render();});const retryLabel=el('label');retryLabel.className='setup-options';retryLabel.append(retry,el('span','答错后立即重练'));dataBox.append(retryLabel);const newLimit=el('input','','input');newLimit.type='number';newLimit.min='1';newLimit.max='100';newLimit.value=data.settings.newLimit||10;newLimit.addEventListener('change',()=>{data.settings.newLimit=Math.max(1,Math.min(100,Number(newLimit.value)||10));save();});dataBox.append(field('每日新卡上限',newLimit));const reviewLimit=el('input','','input');reviewLimit.type='number';reviewLimit.min='1';reviewLimit.max='200';reviewLimit.value=data.settings.reviewLimit||20;reviewLimit.addEventListener('change',()=>{data.settings.reviewLimit=Math.max(1,Math.min(200,Number(reviewLimit.value)||20));save();});dataBox.append(field('每日复习上限',reviewLimit));return dataBox;}
function voiceSettingsPanel(){
  const cfg=loadAiConfig(); const box=section('voice-settings');
  box.append(el('div','云端语音 · CLOUD TTS (18.0)','eyebrow'),h('h2','语音朗读与缓存'),p('支持 Gemini 与硅基流动语音；合成后永久缓存在本机，复听 0 消耗。','subtle'));

  const engineSelect=el('select','','select');engineSelect.id='tts-engine-select';
  [['gemini','Google Gemini 语音（默认 · 429 双模型接力）'],['siliconflow','硅基流动 CosyVoice2（国内直连 · 免 VPN）']].forEach(([val,lab])=>{const opt=el('option',lab);opt.value=val;engineSelect.append(opt);});
  engineSelect.value=cfg.ttsEngine||'gemini';

  const voiceSelect=el('select','','select');voiceSelect.id='gemini-voice-select';
  GEMINI_TTS_VOICES.forEach(v=>{const opt=el('option',v.label);opt.value=v.id;voiceSelect.append(opt);});
  voiceSelect.value=cfg.ttsVoice||'Kore';
  const ttsModelInput=textInput(cfg.ttsModel||GEMINI_TTS_DEFAULT_MODEL,'gemini-3.8-flash-lite-tts');
  ttsModelInput.id='gemini-tts-model-input';

  const sfKeyInput=textInput(cfg.siliconflowApiKey||'','sk-...（前往 cloud.siliconflow.cn 获取）');
  sfKeyInput.type='password';sfKeyInput.id='siliconflow-key-input';
  const sfVoiceSelect=el('select','','select');sfVoiceSelect.id='siliconflow-voice-select';
  SILICONFLOW_TTS_VOICES.forEach(v=>{const opt=el('option',v.label);opt.value=v.id;sfVoiceSelect.append(opt);});
  sfVoiceSelect.value=cfg.siliconflowVoice||SILICONFLOW_TTS_DEFAULT_VOICE;

  const usage=getDailyTtsUsage();
  const quotaCard=div('tts-quota-card');
  const cacheCountText=el('span','正在统计本机永久缓存…','tiny');
  countPersistentTtsAudio().then(n=>{if(cacheCountText.isConnected)cacheCountText.textContent=`💾 本机已永久缓存 ${n} 段语音（复听 0 消耗）`;});
  quotaCard.append(
    el('strong',`📊 今日云端语音请求：${usage.count} 次（北京时间 16:00 重置）`,'tiny'),
    cacheCountText
  );

  const voiceStatus=p(isCloudTtsReady(cfg)?`当前引擎：${engineSelect.value==='siliconflow'?'硅基流动 CosyVoice2':'Google Gemini'} · 音色：${engineSelect.value==='siliconflow'?sfVoiceSelect.value:voiceSelect.value}（已就绪）`:'尚未配置云端语音 Key：当前将自动使用本地离线语音。','tiny');
  voiceStatus.id='gemini-voice-status';
  const persistTts=()=>{
    const nextEngine=engineSelect.value==='siliconflow'?'siliconflow':'gemini';
    const nextVoice=voiceSelect.value||'Kore';
    const nextModel=ttsModelInput.value.trim()||GEMINI_TTS_DEFAULT_MODEL;
    const nextSfKey=sfKeyInput.value.trim();
    const nextSfVoice=sfVoiceSelect.value||SILICONFLOW_TTS_DEFAULT_VOICE;
    if(saveAiConfig({ttsEngine:nextEngine,ttsVoice:nextVoice,ttsModel:nextModel,siliconflowApiKey:nextSfKey,siliconflowVoice:nextSfVoice})){
      voiceStatus.textContent=`已保存：${nextEngine==='siliconflow'?'硅基流动 CosyVoice2':'Google Gemini'} · 音色 ${nextEngine==='siliconflow'?nextSfVoice:nextVoice}`;
      notify('云端语音设置已保存。');
    }
  };
  voiceSelect.addEventListener('change',persistTts);[engineSelect,ttsModelInput,sfKeyInput,sfVoiceSelect].forEach(ctrl=>ctrl.addEventListener('change',persistTts));

  box.append(
    quotaCard,
    field('云端语音引擎',engineSelect),
    field('Gemini 英语音色',voiceSelect),
    field('Gemini 语音模型 ID（默认 gemini-3.8-flash-lite-tts）',ttsModelInput),
    field('硅基流动 API Key（可选，国内直连 CosyVoice2）',sfKeyInput),
    field('硅基流动 CosyVoice2 音色',sfVoiceSelect),
    voiceStatus,
    lines(
      btn('▶ 试听 Gemini 声音',()=>{persistTts();speakWithGeminiOrFallback("Hello! Let's practice English together.");},'btn secondary'),
      btn('Stop Audio',stopSpeech,'btn ghost'),
      btn('🗑 清空语音缓存',async()=>{await clearPersistentTtsAudio();geminiAudioCache.clear();cacheCountText.textContent='💾 本机已永久缓存 0 段语音';notify('已清空语音缓存，不影响学习记录与录音。');},'btn ghost')
    ),
    p('断网或限流时自动切换本地离线朗读。','tiny')
  );
  return box;
}
function renderSettings(){const entryNotice=section('runtime-entry-notice');entryNotice.append(el('div',`当前入口：${runtimeEntryMode()}`,'eyebrow'),p('本机学习记录、录音和缓存彼此隔离，请固定使用同一入口学习并定期导出备份。','subtle'));app.append(el('div','设置 · SETTINGS','eyebrow'),h('h1','学习设置'),p('语音、主题、学习参数与本机备份。','lead'),entryNotice,aiTutorSettingsPanel(),voiceSettingsPanel(),buildSettingsPanel(),dataSafetyPanel(),createStorageQuotaPanel({listRecordingsFn:()=>listRecordings(),deleteRecordingFn:id=>deleteRecording(id),onPruned:res=>notify(res.deletedCount?`已清理 ${res.deletedCount} 条 14 天前旧录音，释放 ${formatBytesCompact(res.freedBytes)}。`:'没有需要清理的旧录音。')}),createErgonomicsSettingsPanel(data.settings||{},{onUpdate:patch=>{data.settings={...(data.settings||{}),...patch};if(save())render();}}));try{const _dcCard=createDualChannelReadinessCard(data,{onExportStreamA:()=>{const payload={exported_at:new Date().toISOString(),stream_a_queue:getStreamAQueue(data)};download(`yandao-stream-a-queue-${shanghaiDateStamp()}.json`,JSON.stringify(payload,null,2),'application/json');notify('已导出 Stream A 队列 JSON。');}});if(_dcCard)app.append(_dcCard);}catch{}}
function renderMasteryAnalytics(){const analytics=buildMasteryAnalytics({items:data.items,attempts:data.attempts,sessions:data.sessions,transferAttempts:data.transferAttempts,now:new Date()});const box=section('mastery-evidence-panel');box.append(h('h2','Mastery Evidence'),p('这些指标只来自本机真实作答、提示、重答和延迟复测；阅读、看答案和自评不会自动变成掌握。','subtle'));const grid=div('grid-3');const labels=[['UNTESTED','尚未测试'],['exposed','已接触并留下记录'],['independentCorrect','首次无提示答对'],['promptedCorrect','使用提示后答对'],['correctedAfterError','错误后完成修正'],['delayedReviewSuccess','延迟复测成功']];for(const [key,label] of labels)grid.append(statistic(label,analytics.evidence[key]||0));box.append(grid);const windows=section('panel soft');windows.append(h('h3','Study Activity'),p(`近 7 天：${analytics.windows.days7.activeSeconds} 秒 · ${analytics.windows.days7.tasks} 项任务 · ${analytics.windows.days7.rated} 项评级作答`,'tiny'),p(`近 30 天：${analytics.windows.days30.activeSeconds} 秒 · ${analytics.windows.days30.tasks} 项任务 · ${analytics.windows.days30.rated} 项评级作答`,'tiny'));if(analytics.errors.length)windows.append(h('h3','最常见的已记录问题'),p(analytics.errors.slice(0,5).map(row=>`${row.type} · ${row.count} 次`).join(' ｜ '),'tiny'));if(analytics.unmeasured.length)windows.append(p(`尚未获得可解释评级的卡片：${analytics.unmeasured.length} 张。`,'hint'));
  const shadow=replayFsrsShadowHistory(data.attempts||[],new Date());
  const shadowBox=section('panel soft fsrs-shadow-panel');
  shadowBox.append(
    el('div','FSRS 6.3.2 影子调度 · SHADOW SCHEDULER','eyebrow'),
    h('h3','独立回忆稳定度追踪（识别题不计入）'),
    p(`合格独立回忆事件：${shadow.qualifiedIndependentEvents} 次 · 已建档卡片：${shadow.trackedCards} 张 · 平均记忆半衰稳定度：${shadow.avgStabilityDays||0} 天 · 遗忘高风险/到期：${shadow.highRiskCount||0} 张（已排除触控选择/提示/看答案 ${shadow.excludedNonIndependentOrUnrated} 次）`,'tiny')
  );
  box.append(windows,shadowBox);return box;}
function renderProgress(){
  const s=stats();
  app.append(el('div','进度 · PROGRESS','eyebrow'),h('h1','学习进度'));
  try{const _flagshipAnalytics=createProgressFlagshipAnalytics(data,dateKeyInTimeZone);if(_flagshipAnalytics)app.append(_flagshipAnalytics);}catch{}
  try{const _wkCard=createWeeklyStudyLeaderboardCard(summarizeWeeklyStudyTime(data));if(_wkCard)app.append(_wkCard);}catch{}
  const row=div('grid-3');
  const activeMinutes=Math.round((data.sessions||[]).reduce((sum,x)=>sum+Number(x.activeMs||0),0)/60000);
  row.append(statistic('已训练卡片',s.reviewed),statistic('实际分钟',activeMinutes),statistic('训练次数',data.sessions.length));
  app.append(row);

  const t7=trendSummary(7),t30=trendSummary(30);
  const trends=section('panel soft compact-trend-card');
  trends.append(
    el('div','真实趋势 · TRENDS','eyebrow'),
    p(`近 7 天：${t7.minutes} 分钟 · ${t7.sessions} 次训练 · ${t7.attempts} 次作答`,'subtle'),
    p(`近 30 天：${t30.minutes} 分钟 · ${t30.sessions} 次训练 · ${t30.attempts} 次作答`,'tiny')
  );
  app.append(renderRealmAndGritPanel(),trends);

  const kvnPanel=section('panel kvn-summary-card');
  kvnPanel.append(el('div','词句掌握 · K / V / N','eyebrow'));
  for(const [kind,label] of [['word','炼词'],['sentence','炼句']]){
    const group=data.items.filter(x=>x.kind===kind);
    const k=group.filter(x=>x.status==='K').length,v=group.filter(x=>x.status==='V').length,n=group.filter(x=>x.status==='N').length,untested=group.filter(x=>x.status==='UNTESTED').length;
    const r=div('kvn-row');
    r.append(
      el('strong',label,'kvn-label'),
      el('span',`K ${k}`,'chip tiny k-pill'),
      el('span',`V ${v}`,'chip tiny v-pill'),
      el('span',`N ${n}`,'chip tiny n-pill'),
      el('span',`未测 ${untested}/${group.length}`,'tiny')
    );
    kvnPanel.append(r);
  }
  app.append(kvnPanel);
  try { const kpiCard = createWeeklyHealthKpiCard(data, new Date()); if (kpiCard) app.append(kpiCard); } catch {}

  const reportsBox=section('panel soft');
  reportsBox.append(
    h('h2','修炼战报'),
    p(`本机已保存 ${data.reports?.length||0} 份结构化战报。`,'tiny'),
    lines(
      btn('打开修炼战报',()=>setPage('reports'),'btn primary'),
      btn('导出 Markdown',()=>exportReportMarkdown(data.reports?.at(-1)),'btn secondary',!data.reports?.length),
      btn('导出 JSON',()=>exportReportJSON(data.reports?.at(-1)),'btn ghost',!data.reports?.length)
    )
  );
  app.append(reportsBox);

  const accHeat=el('details','','progress-accordion');
  accHeat.append(el('summary','90 天修炼热力图与 FSRS 遗忘预测'),renderCultivationHeatmapSvg(),renderFsrsForecastPanel());
  const accEvidence=el('details','','progress-accordion');
  accEvidence.append(el('summary','真实掌握证据与 FSRS 影子调度详情'),renderMasteryAnalytics());
  const accRecent=el('details','','progress-accordion');
  accRecent.append(el('summary',`最近训练记录（${data.sessions.length} 条）`));
  if(!data.sessions.length){accRecent.append(p('还没有结束的训练记录。','subtle'));}
  else{
    const list=el('ul','','list');
    data.sessions.slice(-10).reverse().forEach(x=>{
      const li=el('li');const left=div();
      left.append(el('div',new Date(x.endedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),'item-title'),el('div',`${x.count} 次作答 · ${modeLabel(x.mode)} · K${x.K} / V${x.V} / N${x.N}`,'item-sub'));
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
  if(['spelling','complexLab','companion'].includes(page)){accrueGeneralStudyPage();if(++tickCount%20===0)save();}
  const _liveClock=fmtTime(journeyElapsedMs());
  const liveChip=document.getElementById('yd-live-study-timer');
  if(liveChip)liveChip.textContent=`⏱ ${_liveClock}`;
  document.querySelectorAll('[data-live-journey-timer]').forEach(node=>{node.textContent=`${node.dataset.liveJourneyTimer||''}${_liveClock}`;});
  const s=data.activeSession;if(!s||!s.running)return;accrue();const timer=document.getElementById('timer'),bar=document.getElementById('timer-bar');if(timer)timer.textContent=fmtTime(s.journeyStage?journeyElapsedMs():s.activeMs);if(bar)bar.style.width=`${Math.min(100,(s.journeyStage?journeyElapsedMs():s.activeMs)/(s.dueGoal*60000)*100)}%`;if(++tickCount%20===0)save();if(s.journeyStage){
    const j=data.dailyJourney;
    if(j&&!j.goalNotified&&journeyElapsedMs()>=j.targetMinutes*60000){j.goalNotified=true;save();notify(`正向累计已达到参考 ${j.targetMinutes} 分钟。可以继续完成剩余模块。`);}
  }else if(s.activeMs>=s.dueGoal*60000 && !s.goalNotified){s.goalNotified=true;save();notify(`已达到参考 ${s.dueGoal} 分钟，可根据任务完成情况继续学习。`);}},1000);
document.addEventListener('selectionchange',()=>{const selection=window.getSelection();const text=selection?.toString().trim();const article=document.getElementById('reading-article');const anchor=selection?.anchorNode;const paragraph=anchor?.parentElement?.closest?.('.reading-paragraph');if(text&&article&&anchor&&article.contains(anchor)&&paragraph){selectedText=text;selectedParagraphText=paragraph.textContent||'';selectedParagraphIndex=Number(paragraph.dataset.paragraphIndex||0);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!radioPlaying){radioAudioUnlocked=false;}if(!document.hidden){initSpeechVoices();refreshSpeechVoiceUi();if(typeof navigator!=='undefined'&&'serviceWorker'in navigator){navigator.serviceWorker.getRegistration?.().then(r=>r?.update?.()).catch(()=>{});}}if(document.hidden&&data.dailyJourney?.vocabularyRunning)pauseJourneyVocabulary();if(document.hidden&&data.dailyJourney?.readingRunning)pauseJourneyReading();if(document.hidden&&data.dailyJourney?.speechRunning)pauseJourneySpeech();if(document.hidden&&data.dailyJourney?.transferRunning){accrueTransfer();data.dailyJourney.transferRunning=false;data.dailyJourney.transferLastTick=null;save();notify('页面离开时已暂停综合输出计时。');}if(document.hidden&&data.paperStoryPractice?.running){accruePaperStory();data.paperStoryPractice.running=false;data.paperStoryPractice.lastTick=null;save();notify('纸上故事练习已暂停，原始回答仍已保留。');}if(document.hidden){const s=data.activeSession;if(s||journeyStage())saveV19ExactResume({stage:s?.journeyStage||journeyStage()||'',itemId:s?.queue?.[s?.index]||'',draftText:s?.draft||data.dailyJourney?.transferDraft||'',answerRevealedBeforeExit:Boolean(s?.step==='revealed'||s?.viewedAnswer||data.dailyJourney?.transferState==='revealed'),hintTierBeforeExit:s?.hintLevel?String(s.hintLevel):null});}if(document.hidden){generalStudyLastTick=0;if(data.activeSession?.running){pauseSession();notify('页面离开时已自动暂停计时，切回后自动续计。');}}else if(isStudyActivePage(page)){ensureActiveStudyTimerForPage(page);if(page==='practice'||page==='storyPractice')render();}});
window.addEventListener('pagehide',()=>{/* pagehide-v19-resume */const s=data.activeSession;if(s||journeyStage())saveV19ExactResume({stage:s?.journeyStage||journeyStage()||'',itemId:s?.queue?.[s?.index]||'',draftText:s?.draft||data.dailyJourney?.transferDraft||'',answerRevealedBeforeExit:Boolean(s?.step==='revealed'||s?.viewedAnswer||data.dailyJourney?.transferState==='revealed'),hintTierBeforeExit:s?.hintLevel?String(s.hintLevel):null});flushDraftSave();if(data.dailyJourney?.readingRunning)pauseJourneyReading();if(data.dailyJourney?.speechRunning)pauseJourneySpeech();if(data.paperStoryPractice?.running){accruePaperStory();data.paperStoryPractice.running=false;data.paperStoryPractice.lastTick=null;save();}if(data.activeSession)pauseSession();stopActiveAudio();stopLocalAudio();stopActiveRecording({renderAfter:false});});
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.page)));
const themeToggle=document.getElementById('theme-toggle');if(themeToggle)themeToggle.addEventListener('click',()=>setTheme(data.settings.theme==='night'?'day':'night'));
const helpButton=document.getElementById('help-button');if(helpButton)helpButton.addEventListener('click',showGuide);
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{if(reg.waiting){swWaitingWorker=reg.waiting;render();}reg.addEventListener('updatefound',()=>{const inst=reg.installing;if(!inst)return;inst.addEventListener('statechange',()=>{if(inst.state==='installed'&&navigator.serviceWorker.controller){swWaitingWorker=inst;render();}});});return reg.update();}).catch(()=>{});
installFlagshipInteractions();
render();
if(migrationNotice){notify(migrationNotice);migrationNotice='';}
void (async()=>{try{const snap=await readStateMirrorFromIdb(STORE);if(!snap?.serialized)return;const parsed=JSON.parse(snap.serialized);if(pickNewerStateSnapshot(data,parsed)==='idb'){const restored=migrateBackupPayload(parsed);if(parsed.activeSession&&typeof parsed.activeSession==='object'&&Array.isArray(parsed.activeSession.queue))restored.activeSession={...parsed.activeSession,running:false,lastTick:null};data=restored;lastPersistedRaw=JSON.stringify(restored);try{localStorage.setItem(STORE,lastPersistedRaw);}catch{}render();notify('🛡️ 检测到本地双保险有更新的学习记录，已自动恢复！');}}catch{}})();


if (typeof window !== "undefined") {
  window.addEventListener("keydown", e => {
    if (e.isComposing || e.keyCode === 229) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.metaKey || e.ctrlKey || e.altKey) return;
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
  });
}


if (typeof window !== 'undefined' && window.visualViewport) {
  const syncV19Keyboard = () => {
    const kbOpen = window.innerHeight - window.visualViewport.height > 120;
    document.documentElement.classList.toggle('v19-keyboard-open', kbOpen);
  };
  window.visualViewport.addEventListener('resize', syncV19Keyboard);
  window.visualViewport.addEventListener('scroll', syncV19Keyboard);
}
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    try { save(); } catch {}
    pwaUpdateReady = true; if (pwaUpdateReloading) { try { location.reload(); } catch {} return; } if (typeof notify === 'function') notify('新版本已就绪：当前草稿与学习记录已双保险落盘，点顶部「一键更新」即可生效。'); render();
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
      companionAudioEl.currentTime = 0;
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
      a.onended = () => { if (companionAudioEl === a) companionAudioEl = null; };
      a.onerror = () => {
        if (companionAudioEl === a) companionAudioEl = null;
        if (text) speakCompanionAudio(text, safeRate, '');
      };
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (companionAudioEl === a) companionAudioEl = null;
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
      throw Error('ZIP 回读校验失败：缺少 companion-battle-report.json');
    }
    const dayStr = exportedAt.slice(0, 10);
    downloadBytes(`yandao-companion-report-${active.id}-${dayStr}.zip`, zip.bytes, 'application/zip');
    notify(`伴学战报 ZIP 已导出（含 ${recPayloads.length} 条录音、共 ${entries.length} 个文件），直接发给我就可逐条点评发音！`);
  } catch (err) {
    notify(`伴学战报导出失败：${err.message}`);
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
    empty.append(h('h2', '本模块暂未配置复习题库'), p('更新网站升级到下一课后，复习模式会自动同步出现。', 'subtle'));
    app.append(empty);
    return;
  }
  const bank = collectCompanionErrorBank(prog);
  const tabBar = div('companion-block-nav');
  const pronCards = listPronunciationRescueCards(data);
  const tabs = [
    ['gpc_flash', '⚡ 双向快闪'],
    ['word_chain', '🔗 词链变音'],
    ['hvpt', '🎧 多音色辨音'],
    ['error_bank', `🎯 错题池(${bank.open.length})`],
    ['micro_demo', '🎙 60秒脱稿试讲'],
    ['pron_rescue', `🗣️ 石化纠音卡(${prog.pronRescueDoneIds.length}/${pronCards.length})`]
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
      btn('👀 看字秒读 (Visual)', () => { companionFlashSubMode = 'visual'; companionFlashIdx = 0; companionFlashRevealed = false; render(); }, companionFlashSubMode === 'visual' ? 'btn primary small-btn' : 'btn secondary small-btn'),
      btn('👂 听音写拼 (Auditory)', () => { companionFlashSubMode = 'auditory'; companionFlashIdx = 0; companionFlashRevealed = false; companionFlashAuditDraft = ''; render(); }, companionFlashSubMode === 'auditory' ? 'btn primary small-btn' : 'btn secondary small-btn')
    ));
    if (companionFlashSubMode === 'visual') {
      const list = gf.visualCards || [];
      const cur = list[companionFlashIdx % Math.max(1, list.length)];
      if (cur) {
        const box = div('companion-flash-card');
        box.append(
          el('div', `第 ${(companionFlashIdx % list.length) + 1} / ${list.length} 张`, 'tiny subtle'),
          el('div', cur.grapheme, 'companion-flash-big')
        );
        if (companionFlashRevealed) {
          box.append(
            el('div', `${cur.ipa} · anchor: ${cur.anchor}`, 'dictation-answer'),
            p(cur.caution || '', 'tiny subtle')
          );
        } else {
          box.append(p('先自己干脆读出纯音（绝不拖 /uh/），再点揭晓核对。', 'tiny subtle'));
        }
        box.append(lines(
          btn('👁 揭晓 + 听纯音', () => {
            companionFlashRevealed = true;
            speakCompanionAudio(cur.anchor, 0.95, cur.audioUrl || '');
            markStudied();
            render();
          }, 'btn primary small-btn'),
          btn('✓ 秒读准', () => {
            if (!prog.flashDoneIds.includes(cur.id)) prog.flashDoneIds.push(cur.id);
            companionFlashIdx = (companionFlashIdx + 1) % list.length;
            companionFlashRevealed = false;
            markStudied();
            render();
          }, 'btn secondary small-btn'),
          btn('✗ 进错题池', () => {
            upsertCompanionErrorBank(prog, { id: cur.id, label: `${cur.grapheme} ${cur.ipa}`, ipa: cur.anchor, audioUrl: cur.audioUrl || '', source: '双向快闪·看字' });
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
        box.append(el('div', `听音写拼 第 ${(companionFlashIdx % list.length) + 1} / ${list.length} 词`, 'tiny subtle'));
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'dictation-input';
        inp.placeholder = '听音后写在纸上，或在这里输入核对';
        inp.autocomplete = 'off';
        inp.autocapitalize = 'none';
        inp.spellcheck = false;
        inp.value = companionFlashAuditDraft;
        inp.addEventListener('input', () => { companionFlashAuditDraft = inp.value; });
        box.append(
          lines(
            btn('🔊 播报音频', () => { speakCompanionAudio(cur.answer, 0.95, cur.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
            btn('🔊 Slow', () => { speakCompanionAudio(cur.answer, 0.75, cur.audioUrl || ''); markStudied(); }, 'btn secondary small-btn')
          ),
          inp
        );
        if (companionFlashRevealed) {
          box.append(el('div', `答案：${cur.answer} (${cur.ipa})`, 'dictation-answer'));
        }
        box.append(lines(
          btn(companionFlashRevealed ? '隐藏答案' : '👁 揭晓核对', () => { companionFlashRevealed = !companionFlashRevealed; render(); }, 'btn ghost small-btn'),
          btn('✓ 拼对了', () => {
            if (!prog.flashDoneIds.includes(cur.id)) prog.flashDoneIds.push(cur.id);
            companionFlashIdx = (companionFlashIdx + 1) % list.length;
            companionFlashRevealed = false;
            companionFlashAuditDraft = '';
            markStudied();
            render();
          }, 'btn secondary small-btn'),
          btn('✗ 拼错进错题池', () => {
            upsertCompanionErrorBank(prog, { id: cur.id, label: cur.answer, ipa: cur.ipa, audioUrl: cur.audioUrl || '', source: '双向快闪·听写' });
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
          btn(done ? '✓ 顺畅' : '标顺畅', () => {
            if (done) prog.chainDoneIds = prog.chainDoneIds.filter(x => x !== stp.id);
            else prog.chainDoneIds.push(stp.id);
            markStudied();
            render();
          }, done ? 'btn primary small-btn' : 'btn ghost small-btn'),
          btn('✗ 卡顿', () => {
            upsertCompanionErrorBank(prog, { id: stp.id, label: stp.word, ipa: stp.note || '', audioUrl: stp.audioUrl || '', source: '词链变音' });
            markStudied();
            notify(`「${stp.word}」已加入错题池`);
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
      el('div', `当前进度：已辨音 ${doneN}/${trials.length} · 正确 ${okN}/${doneN || 0}（4 种美音男女声混测）`, 'tiny subtle')
    );
    if (cur) {
      const res = prog.hvptResults[cur.id] || null;
      const box = div('companion-flash-card');
      box.append(
        el('div', `第 ${curIdx + 1} / ${trials.length} 题 · 播音员：${cur.talker}`, 'tiny subtle'),
        lines(
          btn('🔊 听音辨词', () => { speakCompanionAudio(cur.target, 0.98, cur.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
          btn('🔊 慢速重听', () => { speakCompanionAudio(cur.target, 0.78, cur.audioUrl || ''); markStudied(); }, 'btn secondary small-btn')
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
            upsertCompanionErrorBank(prog, { id: cur.id, label: `${cur.target} (${cur.targetIpa})`, ipa: cur.talker, audioUrl: cur.audioUrl || '', source: 'HVPT 多音色辨音' });
          }
          markStudied();
          render();
        }, cls));
      }
      box.append(optRow);
      if (res) {
        box.append(p(res.correct
          ? `✓ 听辨准确！正是 ${cur.target} (${cur.targetIpa})，马上跟读一遍强化音形绑定。`
          : `✗ 正确答案是 ${cur.target} (${cur.targetIpa})，已自动收入错题池。点上方重听对比口型再进下一题。`,
          res.correct ? 'dictation-answer' : 'tiny subtle'));
      }
      const stepHvpt = (delta) => {
        const now = Date.now();
        if (now - (stepHvpt._last || 0) < 180) return;
        stepHvpt._last = now;
        stopSpeech();
        const snap = captureStableViewport();
        companionHvptIdx = (curIdx + delta + trials.length) % trials.length;
        render();
        restoreStableViewport(snap);
      };
      box.append(lines(
        btn('← 上一题', () => stepHvpt(-1), 'btn ghost small-btn'),
        btn('下一题 →', () => stepHvpt(1), 'btn primary small-btn')
      ));
      card.append(box);
    }
  } else if (companionReviewTab === 'error_bank' && rs.connectedCheck) {
    const cc = rs.connectedCheck;
    card.append(el('div', 'REVIEW MODE 4 · CROSS-DAY ERROR BANK + CONNECTED TEXT', 'eyebrow'), h('h2', cc.title), p(cc.tip, 'tiny subtle'));
    if (!bank.open.length) {
      card.append(el('div', '🎉 当前错题池已全部清零！在「双向快闪 / 词链 / 多音色辨音 / 假词 / 听写」里遇到不稳的项会自动出现在这里。', 'companion-rule-callout'));
    } else {
      card.append(h('h3', `待清零错题（${bank.open.length} 项 · 需连续过关 2 次）`));
      for (const item of bank.open) {
        const row = div('blend-row');
        row.append(
          div('blend-parts'),
          lines(
            item.audioUrl ? btn('🔊 听音', () => speakCompanionAudio(item.label, 0.92, item.audioUrl), 'btn secondary small-btn') : el('span', ''),
            btn(`✓ 读准过关 (${item.streak}/2)`, () => {
              const updated = recordCompanionErrorPass(prog, item.id, 2);
              markStudied();
              if (updated?.cleared) notify(`🎉 「${item.label}」连续 2 次过关，已从错题池清零！`);
              render();
            }, 'btn primary small-btn'),
            btn('✗ 还卡壳', () => {
              upsertCompanionErrorBank(prog, item);
              markStudied();
              render();
            }, 'btn ghost small-btn')
          )
        );
        row.firstChild.append(el('span', item.label, 'blend-target'), el('span', `${item.ipa || ''} · 来源：${item.source} · 失误 ${item.misses} 次`, 'tiny subtle'));
        card.append(row);
      }
    }
    if (bank.cleared.length) {
      card.append(p(`已清零历史错题：${bank.cleared.map(x => x.label).join('、')}`, 'tiny subtle'));
    }
    card.append(h('h3', '控词短句迁移抽查（点句听音 + 录音自检）'));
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
        el('div', `脱稿抽签卡 #${(companionMicroDemoIdx % prompts.length) + 1} / ${prompts.length}`, 'eyebrow'),
        h('h3', cur.title),
        p(cur.goal, 'subtle'),
        lines(
          btn('🎲 随机换一题', () => {
            companionMicroDemoIdx = (companionMicroDemoIdx + 1 + Math.floor(Math.random() * Math.max(1, prompts.length - 1))) % prompts.length;
            render();
          }, 'btn secondary small-btn'),
          btn(done ? '✓ 已完成本卡' : '标记本卡已演练', () => {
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
      btn(companionMicroTimerRunning ? '⏸ 暂停 60s' : '▶ 开始 60s 脱稿计时', () => {
        if (companionMicroTimerRunning) {
          clearInterval(companionMicroTimerId);
          companionMicroTimerId = null;
          companionMicroTimerRunning = false;
          render();
        } else {
          if (companionMicroTimerLeft <= 0) companionMicroTimerLeft = 60;
          companionMicroTimerRunning = true;
          companionMicroTimerId = setInterval(() => {
            companionMicroTimerLeft = Math.max(0, companionMicroTimerLeft - 1);
            const dEl = document.querySelector('.companion-micro-display');
            if (dEl) dEl.textContent = formatCompanionTimer(companionMicroTimerLeft);
            if (companionMicroTimerLeft <= 0) {
              clearInterval(companionMicroTimerId);
              companionMicroTimerId = null;
              companionMicroTimerRunning = false;
              markStudied();
              notify('⏱️ 60 秒脱稿试讲结束！回听初录抓 1 个毛病再重录对比。');
              render();
            }
          }, 1000);
          render();
        }
      }, 'btn primary small-btn'),
      btn('↺ 重置 60s', () => {
        if (companionMicroTimerId) { clearInterval(companionMicroTimerId); companionMicroTimerId = null; }
        companionMicroTimerRunning = false;
        companionMicroTimerLeft = 60;
        render();
      }, 'btn ghost small-btn')
    ));
    card.append(tBox);

    const recWrap = div('companion-record-wrap');
    recWrap.append(
      el('div', '🎙 初录 vs 重录 A/B 对比（两段都录完自动出现「连起来听」按钮）', 'eyebrow'),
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
      h('h2', `🗣️ 个人石化发音纠音卡（${prog.pronRescueDoneIds.length}/${cards.length} 已读准）`),
      p('针对真实录音检出的高频石化发音词：先看熟词押韵锚点 → 点按听单词与 6–8 词微句示范 → 录音做 A/B 对比。', 'tiny subtle')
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
        el('div', `纠音卡 #${(companionPronIdx % cards.length) + 1} / ${cards.length}`, 'tiny subtle'),
        h('h3', `${cur.word}  ${cur.ipa}`),
        el('div', `🎯 熟词押韵锚点：${cur.rhymeAnchor}`, 'dictation-answer'),
        p(`🗣️ 6–8 词日常微句：${cur.microSentence}`, 'lead')
      );
      box.append(lines(
        btn('🔊 听单词示范', () => { speakCompanionAudio(cur.word, 0.92, ''); markStudied(); }, 'btn primary small-btn'),
        btn('🔊 听微句示范', () => { speakCompanionAudio(cur.microSentence, 0.95, ''); markStudied(); }, 'btn secondary small-btn'),
        btn('🐢 慢速微句 0.8×', () => { speakCompanionAudio(cur.microSentence, 0.8, ''); markStudied(); }, 'btn ghost small-btn'),
        btn(isCurDone ? '✓ 已标读准' : '✓ 今日读准（下一词）', () => {
          if (!prog.pronRescueDoneIds.includes(cur.id)) prog.pronRescueDoneIds.push(cur.id);
          recordCompanionErrorPass(prog, cur.id, 2);
          companionPronIdx = (companionPronIdx + 1) % cards.length;
          markStudied();
          render();
        }, isCurDone ? 'btn secondary small-btn' : 'btn primary small-btn'),
        btn('✗ 仍易滑音 → 进错题池', () => {
          upsertCompanionErrorBank(prog, {
            id: cur.id,
            label: `${cur.word} ${cur.ipa}`,
            ipa: cur.rhymeAnchor,
            audioUrl: '',
            source: '石化发音纠音卡'
          });
          companionPronIdx = (companionPronIdx + 1) % cards.length;
          markStudied();
          render();
        }, 'btn ghost small-btn'),
        btn('⏸ 暂缓14天', () => {
          data.mutedWordsUntil = muteWordForDays(data.mutedWordsUntil, cur.word, 14);
          if (save()) { notify(`已将 "${cur.word}" 暂缓 14 天，期间不再打扰。`); render(); }
        }, 'btn ghost small-btn')
      ));
      card.append(box);
      const mutedList = listActiveMutedWords(data.mutedWordsUntil);
      if (mutedList.length) {
        const mRow = div('tiny subtle');
        mRow.style.marginTop = '8px';
        mRow.append(el('span', `⏸ 已暂缓 ${mutedList.length} 词：`));
        mutedList.forEach(m => {
          mRow.append(btn(`${m.word}（至${m.until.slice(5)}）×恢复`, () => {
            data.mutedWordsUntil = unmuteWord(data.mutedWordsUntil, m.word);
            if (save()) { notify(`已恢复 "${m.word}"。`); render(); }
          }, 'btn ghost small-btn'));
        });
        card.append(mRow);
      }

      const recTaskId = `pron-rescue-${cur.word}`;
      const recWrap = div('companion-record-wrap');
      recWrap.append(
        el('div', `🎙 朗读录音与 A/B 对比（先读 "${cur.word}" 两遍，再读微句 "${cur.microSentence}"）`, 'eyebrow'),
        lines(
          btn('🔁 A/B 对比（示范→我的录音）', async () => {
            try {
              const rows = await listRecordings({ weaknessId: `companion:${active.id}`, taskId: recTaskId });
              const latest = rows.at(-1);
              if (!latest) {
                notify('先点下方「开始录音」读一遍单词+微句，即可一键 A/B 对比！');
                return;
              }
              notify('🎧 A/B 对比：先播标准微句 → 停 0.45 秒 → 播你的录音…');
              await speakCompanionAudio(cur.microSentence, 0.95, '');
              await new Promise(r => setTimeout(r, 450));
              await playLocalRecording(latest.id);
            } catch (err) {
              notify(`A/B 对比暂不可用：${String(err?.message || err).slice(0, 40)}`);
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
    btn('← 回到新学伴学', () => { companionLabMode = 'study'; render(); }, 'btn secondary small-btn'),
    btn('📦 Export Companion ZIP (w/ Audio)', () => exportCompanionBattleReport(active, prog), 'btn primary small-btn')
  );
  foot.classList.add('companion-foot');
  card.append(foot);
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
  top.append(headRow, h('h1', active.title || '自适应伴学台'));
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
    btn('⚡ 5 分钟通勤微冲刺', () => {
      const q = buildCommuteSprintQueue(data.items || []);
      if (!q.length) { notify('当前没有可冲刺的词句卡片，请先导入学习包。'); return; }
      startSession('mixed', { scope: 'commute', queue: q, dueGoal: 5 });
    }, 'btn ghost small-btn'),
    btn('📦 导出伴学战报 ZIP', () => exportCompanionBattleReport(active, prog), 'btn primary small-btn'),
    btn(companionImportOpen ? '收起导入' : '📥 导入伴学模块 JSON', () => {
      companionImportOpen = !companionImportOpen;
      render();
    }, 'btn ghost small-btn')
  );
  top.append(switcher);

  if (companionImportOpen) {
    const impBox = div('companion-import-box');
    impBox.append(p('粘贴任意伴学模块 JSON（如自然拼读 Day 02–10、VOA 精读、语法伴学），页面会自动切换对应交互工具。', 'tiny subtle'));
    const ta = document.createElement('textarea');
    ta.className = 'companion-json-input';
    ta.rows = 5;
    ta.placeholder = '{"id":"phonics-day-02","homeLabel":"📄 伴学·拼读 Day 2","title":"自然拼读 Day 02","blocks":[...]}';
    const impActions = lines(
      btn('载入并切换', () => {
        try {
          const parsed = JSON.parse(ta.value.trim());
          const norm = normalizeCompanionModule(parsed);
          if (!norm) { notify('JSON 缺少有效的 blocks 数组。'); return; }
          st.customModules = [...st.customModules.filter(m => m.id !== norm.id), norm];
          st.activeModuleId = norm.id;
          companionActiveBlockId = norm.blocks[0]?.id || '';
          companionImportOpen = false;
          save();
          notify(`已切换伴学模块：${norm.title}`);
          render();
        } catch (err) {
          notify(`JSON 解析失败：${err.message}`);
        }
      }, 'btn primary small-btn')
    );
    impBox.append(ta, impActions);
    top.append(impBox);
  }
  const openErrCount = collectCompanionErrorBank(prog).open.length;
  const modeSwitch = div('companion-mode-switch');
  modeSwitch.append(
    btn('📖 新学伴学', () => { companionLabMode = 'study'; render(); }, companionLabMode === 'study' ? 'btn primary small-btn' : 'btn secondary small-btn'),
    btn(`🔁 全能复习（6 模式）${openErrCount ? ` · 错题 ${openErrCount}` : ''}`, () => { companionLabMode = 'review'; render(); }, (companionLabMode === 'review' && companionReviewTab !== 'pron_rescue') ? 'btn primary small-btn' : 'btn secondary small-btn'),
    btn(`🗣️ 个人石化发音纠音卡 (${prog.pronRescueDoneIds.length}/${listPronunciationRescueCards(data).length})`, () => { companionLabMode = 'review'; companionReviewTab = 'pron_rescue'; render(); }, (companionLabMode === 'review' && companionReviewTab === 'pron_rescue') ? 'btn primary small-btn' : 'btn ghost small-btn')
  );
  top.append(modeSwitch);
  app.append(top);
  try { app.append(createPhonics7DaySyncCard({ onNotify: notify })); } catch {}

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
  card.append(h('h2', activeBlock.title || '伴学练习'));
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
          btn(prog.doneIds.includes(g.id) ? '✓ 已稳' : '标记已稳', () => {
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
    card.append(el('div', `进度：✓ 读准 ${cleanCount} · ? 需复练 ${revCount} / ${(activeBlock.items || []).length}`, 'tiny subtle'));
    const list = div('unseen-grid');
    for (const item of (activeBlock.items || [])) {
      const mark = prog.unseenMarks[item.id] || '';
      const box = div(`unseen-item${mark === 'clean' ? ' is-clean' : mark === 'review' ? ' is-review' : ''}`);
      box.append(
        el('div', item.text, 'unseen-word'),
        el('div', `${item.pattern || ''} · ${item.ipa || ''}`, 'tiny subtle')
      );
      const acts = lines(
        btn('🔊 参考音', () => { speakCompanionAudio(item.speak || item.text.replace(/\*/g, ''), 0.9, item.audioUrl || ''); markStudied(); }, 'btn secondary small-btn'),
        btn('✓ 读准', () => { prog.unseenMarks[item.id] = 'clean'; markStudied(); render(); }, mark === 'clean' ? 'btn primary small-btn' : 'btn ghost small-btn'),
        btn('? 不稳', () => { prog.unseenMarks[item.id] = 'review'; upsertCompanionErrorBank(prog, { id: item.id, label: item.text, ipa: item.ipa, audioUrl: item.audioUrl || '', source: '假词解码' }); markStudied(); render(); }, mark === 'review' ? 'btn secondary small-btn' : 'btn ghost small-btn')
      );
      box.append(acts);
      list.append(box);
    }
    card.append(list);
  } else if (activeBlock.type === 'blind_dictation') {
    const words = activeBlock.words || [];
    const correctN = words.filter(w => prog.dictationResults[w.id]?.correct === true).length;
    const revealedN = words.filter(w => prog.dictationResults[w.id]?.revealed).length;
    card.append(el('div', `盲听听写进度：已核对 ${revealedN}/${words.length} · 拼对 ${correctN}/${words.length}`, 'tiny subtle'));
    words.forEach((w, idx) => {
      const res = prog.dictationResults[w.id] || { revealed: false, typed: '', correct: null };
      const row = div('dictation-row');
      const topLine = div('dictation-top');
      topLine.append(
        el('strong', `Word #${idx + 1}`),
        el('span', res.revealed ? `答案：${w.word} (${w.hint || ''})` : '拼写已隐藏 · 先听再写到纸上', res.revealed ? 'dictation-answer' : 'tiny subtle')
      );
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'dictation-input';
      inp.placeholder = '可选：在此输入或直接写在纸上 Section F';
      inp.autocomplete = 'off';
      inp.autocapitalize = 'none';
      inp.spellcheck = false;
      inp.value = companionDictationDrafts[w.id] ?? res.typed ?? '';
      inp.addEventListener('input', () => { companionDictationDrafts[w.id] = inp.value; });

      const actLine = lines(
        btn(`🔊 播报第 ${idx + 1} 词`, () => { speakCompanionAudio(w.word, 0.95, w.audioUrl || ''); markStudied(); }, 'btn primary small-btn'),
        btn('🔊 Slow', () => { speakCompanionAudio(w.word, 0.74, w.audioUrl || ''); markStudied(); }, 'btn secondary small-btn'),
        btn(res.revealed ? '隐藏答案' : '👁 揭晓核对', () => {
          const typed = String(companionDictationDrafts[w.id] ?? res.typed ?? '').trim().toLowerCase();
          const autoCorrect = typed ? typed === String(w.word).trim().toLowerCase() : res.correct;
          prog.dictationResults[w.id] = { revealed: !res.revealed, typed, correct: autoCorrect };
          markStudied();
          render();
        }, 'btn ghost small-btn')
      );
      row.append(topLine, inp, actLine);
      if (res.revealed) {
        const scoreLine = lines(
          btn('✓ 我在纸上拼对了', () => {
            prog.dictationResults[w.id] = { ...res, revealed: true, correct: true };
            markStudied();
            render();
          }, res.correct === true ? 'btn primary small-btn' : 'btn ghost small-btn'),
          btn('✗ 拼错了（待复练）', () => {
            prog.dictationResults[w.id] = { ...res, revealed: true, correct: false };
            upsertCompanionErrorBank(prog, { id: w.id, label: w.word, ipa: w.hint || '', audioUrl: w.audioUrl || '', source: '盲听听写' });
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
      btn('🔊 整段朗读 (常速)', () => { speakCompanionAudio(sents.join(' '), 0.98, activeBlock.fullAudioUrl || ''); markStudied(); }, 'btn primary small-btn'),
      btn('🔊 整段慢读 (0.78×)', () => { speakCompanionAudio(sents.join(' '), 0.78, activeBlock.fullAudioUrl || ''); markStudied(); }, 'btn secondary small-btn')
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
      tv.append(el('div', 'Teacher Voice Model', 'eyebrow'), p(activeBlock.teacherVoice, ''), btn('🔊 听示范课堂指令', () => speakCompanionAudio(activeBlock.teacherVoice, 0.95, activeBlock.teacherVoiceAudioUrl || ''), 'btn secondary small-btn'));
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
      btn(companionTimerRunning ? '⏸ 暂停计时' : '▶ 开始计时', () => {
        if (companionTimerRunning) {
          clearInterval(companionTimerId);
          companionTimerId = null;
          companionTimerRunning = false;
          render();
        } else {
          if (companionTimerLeft <= 0) companionTimerLeft = companionTimerTotal || 60;
          companionTimerRunning = true;
          companionTimerId = setInterval(() => {
            companionTimerLeft = Math.max(0, companionTimerLeft - 1);
            const elDisp = document.querySelector('.tpr-timer-display');
            if (elDisp) elDisp.textContent = formatCompanionTimer(companionTimerLeft);
            if (companionTimerLeft <= 0) {
              clearInterval(companionTimerId);
              companionTimerId = null;
              companionTimerRunning = false;
              markStudied();
              notify('⏱️ 试讲计时结束！请对照下方清单自检。');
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
        det.append(el('summary', '查看参考要点'), p(q.answer, 'tiny'));
        box.append(det);
      }
      card.append(box);
    }
  }

  const recordableTypes = ['sound_board', 'blend_stepper', 'unseen_decoder', 'reading_companion', 'tpr_timer', 'qa_checklist'];
  if (recordableTypes.includes(activeBlock.type)) {
    const recWrap = div('companion-record-wrap');
    recWrap.append(
      el('div', '🎙 本关口语录音 · 录完可打包战报发我点评', 'eyebrow'),
      p(activeBlock.recordPrompt || '点击下方开始录音，录下你本关的读音或试讲，最后点「导出伴学战报 ZIP」发给我做发音纠偏。', 'tiny subtle'),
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
    curIdx > 0 ? btn('← 上一项', () => { companionActiveBlockId = blocks[curIdx - 1].id; render(); }, 'btn secondary small-btn') : el('span', ''),
    btn('📦 Export Companion ZIP (w/ Audio)', () => exportCompanionBattleReport(active, prog), 'btn secondary small-btn'),
    curIdx < blocks.length - 1 ? btn('下一项 →', () => { companionActiveBlockId = blocks[curIdx + 1].id; render(); }, 'btn primary small-btn') : btn('✓ 完成本页返回首页', () => { markStudied(); setPage('home'); }, 'btn primary small-btn')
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
    return '🎯 本组音素已达峰（7轮或连续2次≥95%），建议切换下一组对立音素防平台期空转。';
  }
  return '';
}

function enhanceP0Batch1Overlays(){try{syncScreenWakeLock({page,radioOpen,recordingActive:Boolean(recordingController)});applyFontScale(data?.settings?.fontScale||'normal');if(page==='complexLab'){const ta=document.querySelector('#app textarea');if(ta)mountComplexSkeletonHelper(ta);}}catch{}
  try{
    if(page==='vocabulary'||page==='practice'){
      const errBlock=app.querySelector('.feedback-wrong,.vocab-feedback-wrong,.answer-wrong');
      if(errBlock&&!errBlock.querySelector('.yd-triplet-card')){
        const curTask=data.dailyPack?.vocabularyPractice?.[data.dailyJourney?.vocabularyIndex]||data.activeSession?.queue?.[data.activeSession?.index]||null;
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


// === v21.7.2 Comic Theater Storytelling Stage (看图推理小剧场) ===
let comicTheaterSession = null;
let comicTheaterPlanTimer = null;
let comicTheaterImageUrlCache = {};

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
      el('div', '看图推理小剧场 · COMIC THEATER', 'eyebrow'),
      h('h1', '本包暂未包含小剧场'),
      p('从下一期学习包开始，这里会自动加载 4 格无字推理漫画与必用词胶囊。', 'subtle'),
      lines(btn('继续综合输出', () => setPage('transfer'), 'btn primary'), btn('返回主页', () => setPage('home'), 'btn ghost'))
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
    onSaved: (recId) => {
      if (j) {
        j.comicTheaterRecordingIds = j.comicTheaterRecordingIds || {};
        const arr = Array.isArray(j.comicTheaterRecordingIds[prompt.id]) ? j.comicTheaterRecordingIds[prompt.id] : [];
        if (recId && !arr.includes(recId)) arr.push(recId);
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

  // Lazy-load image blob from IndexedDB if not cached yet
  if (!imageUrl && prompt.imageFile && typeof getPackImageBlob === 'function') {
    getPackImageBlob(packId, prompt.imageFile).then((blob) => {
      if (!blob) return;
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
      comicTheaterPlanTimer = setInterval(() => {
        if (!comicTheaterSession || !comicTheaterSession.planningRunning || page !== 'comicTheater') {
          clearComicPlanTimer();
          return;
        }
        comicTheaterSession.planningLeftSec = Math.max(0, comicTheaterSession.planningLeftSec - 1);
        const elTimer = document.querySelector('[data-comic-plan-toggle]');
        if (elTimer) elTimer.textContent = comicTheaterSession.planningLeftSec > 0 ? `⏱ 构思中 ${comicTheaterSession.planningLeftSec}s` : '✅ 构思完成，开始录音';
        if (comicTheaterSession.planningLeftSec === 0) {
          comicTheaterSession.planningRunning = false;
          clearComicPlanTimer();
        }
      }, 1000);
    }
  });

  holder.querySelector('[data-comic-zoom]')?.addEventListener('click', (e) => {
    const frame = e.currentTarget.closest('.comic-theater-frame');
    if (frame) frame.classList.toggle('is-zoomed');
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

  holder.querySelector('[data-comic-connector-toggle]')?.addEventListener('toggle', (e) => {
    if (e.currentTarget.open && comicTheaterSession) comicTheaterSession.connectorSparkOpened = true;
  });

  holder.querySelector('[data-comic-play-model]')?.addEventListener('click', () => {
    if (prompt.modelNarrationEn && typeof speakWithGeminiOrFallback === 'function') speakWithGeminiOrFallback(prompt.modelNarrationEn);
  });

  holder.querySelector('[data-comic-submit]')?.addEventListener('click', () => {
    clearComicPlanTimer();
    const elapsedMs = Math.max(1000, Date.now() - (comicTheaterSession?.startedAt || Date.now()));
    const recIds = (j?.comicTheaterRecordingIds?.[prompt.id]) || [];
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
      j.comicTheaterActiveByDay = addActiveInterval(j.comicTheaterActiveByDay, Date.now() - elapsedMs, Date.now());
      if (idx + 1 < prompts.length) {
        j.comicTheaterIndex = idx + 1;
        comicTheaterSession = null;
        if (save()) render();
      } else {
        if (!(j.completed || []).some((c) => c.stage === 'comicTheater')) {
          j.completed = [...(j.completed || []), { stage: 'comicTheater', status: 'completed', count: j.comicTheaterAttempts.length }];
        }
        if (journeyStage() === 'comicTheater') j.index++;
        comicTheaterSession = null;
        if (save()) {
          notify('看图推理小剧场已完成！录音与必用词记录已写入本关战报。');
          beginJourneyStage();
        }
      }
    } else {
      notify('已保存本次小剧场记录。');
      setPage('home');
    }
  });
}
