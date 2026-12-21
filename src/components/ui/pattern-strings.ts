// Generated from the localization inventory. Interface text for pattern components.
// Applications override any part through <BrentwoodProvider strings={{ ns: { key } }}>.
import { sharedCoreStrings } from "./core-context";

export type PatternStrings = {
  shell: {
    primaryNavigation: string;
    switchingContext: string;
    searchContexts: string;
    current: string;
    sidebar: string;
    topBar: string;
    openNavigation: string;
    productNavigation: string;
    closeNavigation: string;
    skipToContent: string;
    relatedContext: string;
    breadcrumb: string;
    chooseContext: string;
    noMatchingContexts: string;
    noOtherContexts: string;
    expandNavigation: string;
    collapseNavigation: string;
  };
  navigation: {
    previousPage: string;
    nextPage: string;
  };
  collection: {
    search: string;
    directory: string;
    directoryView: string;
    views: string;
    personActions: string;
    editTags: string;
    contact: string;
    rolesAndScopes: string;
    lists: string;
    protectedSections: (count: number) => string;
    openFullProfile: string;
    deactivate: string;
    classActions: string;
    enrollment: string;
    /** "12 of 20 seats", or "12 enrolled" without a capacity limit. */
    seatsOccupied: (occupied: number, capacity?: number | null) => string;
    waitlisted: (count: number) => string;
    roster: string;
    viewFullRoster: (total?: number) => string;
    openClass: string;
    noRecordsOnPage: string;
    actions: string;
    recordsSelected: (count: number) => string;
    clearSelection: string;
    savedView: string;
    currentView: string;
    saveView: string;
    editView: string;
    columns: string;
    columnOrder: string;
    operationResults: string;
    resultCounts: (counts: { succeeded: number; failed: number; pending: number; skipped: number }) => string;
    someFailed: string;
    retryFailures: (count: number) => string;
    outcomes: string;
    noResults: string;
    mapColumns: string;
    noTargetFields: string;
    notMapped: string;
    exportConfiguration: string;
    exportFormat: string;
    chooseFormat: string;
    exportScope: string;
    scopeSelected: string;
    scopeFiltered: string;
    scopeAll: string;
    columnRecord: string;
    columnResult: string;
    bulkActions: (label: string) => string;
    /** @deprecated Not displayed. Selection is one checkbox named by selectPage. */
    deselectPage: string;
    selectPage: string;
    /** @deprecated Not displayed. Selection is one checkbox named by selectRow. */
    deselectRow: (key: string) => string;
    selectRow: (name: string) => string;
    rowActions: (name: string) => string;
    scrollArea: (label: string) => string;
    sortByMultiple: string;
    sortAdditiveHint: string;
  };
  records: {
    queue: string;
    selectedDetails: string;
    actions: string;
    relatedContext: string;
    activity: string;
    sections: string;
    open: string;
    matrixKeyboardHint: string;
    change_unchanged: string;
    change_changed: string;
    change_added: string;
    change_removed: string;
    notAvailable: string;
  };
  profile: {
    overview: string;
    sections: string;
    viewAll: string;
    follow: string;
    following: string;
    followEntity: (name: string) => string;
    share: string;
    shareEntity: (name: string) => string;
    pinnedActions: (name: string) => string;
    /** Names the swipeable row of cards inside a titled section. */
    sectionCards: (title: string) => string;
  };
  studio: {
    sections: string;
    canvas: string;
    inspector: string;
    actions: string;
  };
  dashboard: {
    shortcuts: string;
    calendarAndUpdates: string;
    progressUnverified: string;
    noItems: string;
    highlights: string;
    carousel: string;
    slide: string;
    position: (index: number, count: number) => string;
    previousHighlight: string;
    nextHighlight: string;
    tasks: string;
    noTasks: string;
    tasksShown: (count: number) => string;
    responsible: (who: string) => string;
    continueActivity: string;
    noActivity: string;
    criticalPriority: string;
    highPriority: string;
    openTask: string;
    playHighlights: string;
    pauseHighlights: string;
    bannerControls: (label: string) => string;
  };
  activity: Record<keyof typeof sharedCoreStrings.activity, string>;
  schedule: {
    nothingScheduled: string;
    availableTimes: string;
    timeZoneValue: (zone: string) => string;
    noTimes: string;
    noTimesHint: string;
    noTimesSupplied: string;
    timeZone: string;
    chooseTimeZone: string;
    recurrence: string;
    repeat: string;
    doesNotRepeat: string;
    daily: string;
    weekly: string;
    monthly: string;
    noEndDate: string;
    onDate: string;
    afterOccurrences: string;
    repeatInterval: string;
    repeatIntervalHint: string;
    repeatOn: string;
    ends: string;
    endDate: string;
    occurrenceCount: string;
    exceptions: string;
    noExceptions: string;
    addException: string;
    conflicts: string;
    schedule: string;
    viewDetailsFor: (title: string) => string;
    viewDetails: string;
    noEvents: string;
    noEventsHint: string;
    selectedDate: string;
  };
  common: {
    cancel: string;
    saveAndContinue: string;
    saving: string;
    countSelected: (count: number) => string;
    collapse: string;
    moveUp: string;
    moveDown: string;
    moveItemUp: (item: string) => string;
    moveItemDown: (item: string) => string;
    editItem: (item: string) => string;
    edit: string;
    remove: string;
    viewItem: (item: string) => string;
    view: string;
    reviewItem: (item: string) => string;
    review: string;
    submitting: string;
    refreshing: string;
    retry: string;
    dismiss: string;
    updatedAt: (time: string) => string;
    cancelItem: (item: string) => string;
    retryItem: (item: string) => string;
    lastUpdated: (time: string) => string;
    unavailable: string;
    dismissNotice: string;
    openItem: (item: string) => string;
    details: string;
    loadFailed: string;
  };
  files: {
    selectedFile: (name: string) => string;
    clearFile: string;
    attachments: string;
    noAttachments: string;
    versionHistory: (count: number) => string;
    uploadProgress: (name: string) => string;
    downloadVersion: (name: string, version: string) => string;
    download: string;
    selectionResult: (selected: number, rejected: number, batch: number) => string;
    allowedTypes: (types: string) => string;
    maxSize: (size: string) => string;
    maxFiles: (count: number) => string;
    oneFile: string;
    dropArea: (label: string) => string;
    required: (label: string) => string;
    chooseFolder: (label: string) => string;
    folderHint: string;
    replacementFor: (name: string) => string;
    chooseReplacement: string;
    cancelReplacement: string;
    attachmentsOf: (label: string) => string;
    action_preview: string;
    action_download: string;
    action_replace: string;
    action_remove: string;
    action_retry: string;
    action_cancel: string;
    typeNotAllowed: string;
    tooLarge: string;
    countReached: string;
    limitReached: string;
    instructions: string;
  };
  search: {
    workspace: string;
    search: string;
    placeholder: string;
    retry: string;
    results: string;
    noOtherResults: string;
    noMatchesPages: string;
  };
  communication: {
    compose: string;
    send: string;
    subject: string;
    message: string;
    sending: string;
    history: string;
    noMessages: string;
    noMessagesHint: string;
    retryDelivery: string;
    preferences: string;
    noPreferences: string;
    announcementDetails: string;
    announcementTitle: string;
    announcementText: string;
    scheduledPublication: string;
    attachmentsFrom: (author: string) => string;
    messageFrom: (author: string) => string;
    replyingTo: (author: string) => string;
    retryDeliveryOf: (author: string, time: string) => string;
    publicationTimeHint: (zone: string) => string;
  };
  media: {
    unavailable: string;
    noImages: string;
    noImagesHint: string;
    imageName: string;
    altText: string;
    altTextHint: string;
    dimensionsUnavailable: string;
    dimensionsHint: string;
    aspectRatio: string;
    ratioFree: string;
    ratioSquare: string;
    ratioLandscape: string;
    ratioWide: string;
    ratioPortrait: string;
    cropZoom: string;
    cropZoomHint: string;
    cropSelection: string;
    cropHint: string;
    cropSummary: (width: number, height: number) => string;
    pixels: (label: string) => string;
    cropPreview: (alt?: string) => string;
    transcript: string;
    noTranscript: string;
    chapters: string;
    seekTo: (time: string) => string;
    audioUnsupported: string;
    downloadDocument: string;
    previewUnavailable: string;
    noPageSelected: string;
    videoUnsupported: string;
    openRecording: string;
    recordingUnavailable: string;
    recordingDescription: string;
    openingRecording: string;
    opening: string;
    imageFailed: string;
    audioFailed: string;
    crop_x: string;
    crop_y: string;
    crop_width: string;
    crop_height: string;
  };
  content: {
    label: string;
    resourceUnavailable: string;
    linkUnavailable: string;
    editor: string;
    noBlocks: string;
    block: (number: number) => string;
    blockPart: (number: number, part: string) => string;
    moveBlockUp: (number: number) => string;
    moveBlockDown: (number: number) => string;
    removeBlock: (number: number) => string;
    part_type: string;
    part_title: string;
    part_url: string;
    part_resource: string;
    part_text: string;
    part_formatting: string;
    previousResourceUnavailable: string;
    chooseResource: string;
    clearFormatting: string;
    formattingHint: string;
    addBlock: string;
    contentOf: (title: string) => string;
    urlHint: string;
    listHint: string;
    emphasisPlain: string;
    emphasisStrong: string;
    emphasisItalic: string;
    emphasisUnderline: string;
    textFormatting: string;
    textStyle: string;
    linkAddress: string;
    addLink: string;
    mention: string;
    chooseMention: string;
    addMention: string;
    undo: string;
    redo: string;
    earlierRevision: string;
    laterRevision: string;
  };
  workflow: {
    versions: string;
    noVersions: string;
    supersedes: (label: string) => string;
    before: string;
    after: string;
    changes: string;
    noChanges: string;
    reviewDecision: string;
    decisionReason: string;
    evidence: string;
    noEvidence: string;
    evidenceFiles: (title: string) => string;
    statusHistory: string;
    noHistory: string;
    progressNotReported: string;
  };
  imports: {
    rowState: Record<"valid" | "duplicate" | "rejected" | "unreviewed", string>;
    displayedRows: (counts: { valid: number; duplicate: number; rejected: number; unreviewed: number }) => string;
    preview: string;
    validationCaption: string;
    noValidation: string;
    confirmReviewed: string;
    reviewAction: string;
    identityReconciliation: string;
    identitySourceUnavailable: string;
    existingIdentity: string;
    chooseIdentity: string;
    previousIdentityUnavailable: string;
    confirmIdentity: string;
    approveMapping: string;
    mappingBoundary: string;
    records: (label: string) => string;
    columnSource: string;
    columnValidation: string;
  };
  operations: {
    chooseLayout: string;
    noLayouts: string;
    layoutPreview: string;
    previewPage: string;
    previewViewport: string;
    previewUnavailable: string;
    readiness: string;
    refreshReadiness: string;
    noRequirements: string;
    recipientConsent: string;
    noRecipients: string;
    reviewRemovalOf: (item: string) => string;
    reviewWithdrawalFor: (item: string) => string;
    reviewRemoval: string;
    reviewWithdrawal: string;
    noFacts: string;
    background: string;
    noBackground: string;
    progressOf: (title: string) => string;
    desktop: string;
    mobile: string;
  };
  integration: {
    sessionUrl: string;
    sessionUrlHint: string;
    checking: string;
    checkLink: string;
    providerIdentified: string;
    connect: string;
    disconnect: string;
    reviewConnection: string;
    openInWorkspace: string;
    openInNewTab: string;
    embedUnavailable: string;
    openWhenReady: string;
    openEmbedded: string;
    connectedAccount: string;
    opening: string;
  };
  relationships: {
    selectedEntities: string;
    noSelections: string;
    tags: string;
    noTags: string;
    relationship: string;
    relationshipType: string;
    chooseType: string;
  };
  flow: {
    noStages: string;
    transitions: string;
    transitionsScroll: string;
    caption: string;
    from: string;
    to: string;
    outcome: string;
    condition: string;
    unavailableStep: string;
  };
  annotations: {
    title: string;
    submittedText: string;
    selectHint: string;
    stale: string;
    comment: string;
    save: string;
    none: string;
    loading: string;
  };
  sharing: {
    manualCopy: string;
    copyLink: string;
    linkUnavailable: string;
    downloadPng: string;
    qrUnavailable: string;
    showQr: string;
    qrImageUnavailable: string;
    copied: string;
    copying: string;
    linkCopied: string;
    clipboardUnavailable: string;
    preparingQr: string;
  };
  recipients: {
    selection: string;
    choose: string;
    groups: string;
    people: string;
    uniqueCount: (count?: number) => string;
    addresses: string;
    addressesHint: string;
    limitExceeded: string;
    checking: string;
    validationUnavailable: string;
  };
  feed: {
    feed: string;
    unreadCount: (count: number) => string;
    markAllRead: string;
    filter: string;
    all: string;
    unread: string;
    noUnread: string;
    none: string;
    noneHint: string;
    read: string;
    markRead: string;
    markUnread: string;
  };
  forms: {
    address: string;
    addItem: string;
    noItems: string;
    item: (number: number) => string;
    removeItem: (label: string, number: number) => string;
    required: string;
    recommended: string;
    palette: string;
    retainedPalette: (label?: string) => string;
    noPalettes: string;
    useDefault: string;
    retainedTypeface: (label?: string) => string;
    previewOf: (label: string) => string;
    selectOption: string;
    selectAtLeastOne: string;
    address_line1: string;
    address_line2: string;
    address_locality: string;
    address_region: string;
    address_postalCode: string;
    address_country: string;
  };
  artifacts: {
    refresh: string;
    unavailable: string;
    revision: (label: string) => string;
    download: string;
    boundary: string;
    preparing: string;
  };
  assistant: {
    evidence: string;
    proposedAction: string;
    reviewAction: string;
    notNow: string;
    authorUser: string;
    authorAssistant: string;
    authorSystem: string;
    decisionRequired: string;
    decisionConfirmed: string;
    declined: string;
  };
  setup: {
    progress: string;
    guidance: string;
    stepComplete: string;
    stepCurrent: string;
    stepNotStarted: string;
  };
  education: {
    activities: string;
    noActivities: string;
    scaleUnavailable: string;
    selectRating: string;
    previousResponse: (value: string) => string;
    scores: string;
    scoresCaption: string;
    learner: string;
    attendance: string;
    attendanceCaption: string;
    notRecorded: string;
    previouslyRecorded: (value: string) => string;
    credentials: string;
    rubric: string;
    rubricTotal: (total?: number | null, possible?: number | null) => string;
    credential_recipient: string;
    credential_issuer: string;
    credential_issued: string;
    credential_reference: string;
  };
  questionnaire: {
    scaleUnavailable: string;
    selectResponse: string;
    previousResponse: (value: string) => string;
    noResponse: string;
    points: (value: number) => string;
    completed: string;
    matrixRow: string;
    moveUp: (label: string) => string;
    moveDown: (label: string) => string;
    blank: (number: number) => string;
    assessmentInformation: string;
    assessmentKind: Record<"formative" | "summative", string>;
    draftAvailable: string;
    resume: string;
    answeredCount: (answered: number, total: number) => string;
    noQuestions: string;
    submitted: string;
    reviewTitle: string;
    reviewDescription: string;
    review: string;
    submit: string;
    editResponses: string;
    saveDraft: string;
    sectionNavigation: string;
    questionNavigation: string;
    answered: string;
    unanswered: string;
    questionStatus: (number: string, title: string, status: string, flagged: boolean) => string;
    flagged: string;
    flagForReview: string;
    flag: (title: string) => string;
    removeFlag: (title: string) => string;
    authoringQuestions: string;
    authoringProperties: string;
    addQuestion: string;
    addSection: string;
    questionBank: string;
    participantPreview: string;
    publicationReadiness: string;
    responseType: string;
    answerOptions: string;
    answerKey: string;
    evaluationCriteria: string;
    requiredQuestion: string;
    moveQuestionUp: (title: string) => string;
    moveQuestionDown: (title: string) => string;
    removeQuestion: (title: string) => string;
    noQuestionSelected: string;
    questionTitle: string;
    questionInstructions: string;
    questionProvenance: string;
    provenanceOrigin: string;
    provenanceDifficulty: string;
    provenanceReview: string;
    provenanceApproval: string;
    learningObjectives: string;
    sourceReferences: string;
    notSupplied: string;
    defaultOption: (index: number) => string;
    trueLabel: string;
    falseLabel: string;
    disagreeLabel: string;
    agreeLabel: string;
    defaultMatrixRow: (index: number) => string;
    defaultMatchingPrompt: (index: number) => string;
    fillBlankPrefix: string;
    defaultResponseLabel: string;
    visibleQuestion: string;
    supportingMaterials: string;
    conditionalVisibility: string;
    assessmentConfiguration: string;
    resumePlayback: string;
    checkpoint: string;
    timecodeOrigin: Record<"manual" | "external", string>;
    checkpointAt: (title: string, time: string) => string;
  };
  classroom: {
    connection: string;
    connectionBoundary: string;
    recheck: string;
    pairDevice: string;
    pairingCode: string;
    scanHint: string;
    newCode: string;
    join: string;
    pair: string;
    leave: string;
    requestPending: string;
    sharedPlayback: string;
    refreshDisplay: string;
    previousRecordingUnavailable: string;
    commandBoundary: string;
    recheckDisplay: string;
    askRoom: string;
    privateResponses: string;
    releaseQuestion: string;
    yourResponse: string;
    submitResponse: string;
    expires: (time: string) => string;
    joinTitle: string;
    facilitatorCode: string;
    observedDisplay: (state: string) => string;
    approvedRecording: string;
    chooseRecording: string;
    position: string;
    commandPending: string;
    presentationUnavailable: string;
    activateDisplay: string;
    question: string;
    answerFormat: string;
    singleChoice: string;
    shortResponse: string;
    choices: string;
    releasing: string;
    promptTitle: string;
    retryRelease: string;
    supervision: {
      roster: string;
      rosterCaption: string;
      learner: string;
      presence: string;
      since: string;
      departure: string;
      selfDeparture: string;
      releaseRequired: string;
      checkIn: string;
      checkOut: string;
      release: string;
      summary: (here: number, away: number, departed: number) => string;
      noLearners: string;
      boundary: string;
      presenceStatus: Record<"expected" | "here" | "away" | "departed" | "absent", string>;
      releaseTitle: (learner: string) => string;
      releaseDescription: string;
      authorizedAdult: string;
      chooseAdult: string;
      noAuthorizedAdult: string;
      verified: string;
      confirmRelease: string;
      releasing: string;
      cancel: string;
      handoff: string;
      handoffDescription: string;
      responsibleAdult: (name: string) => string;
      handoffCounts: (here: number, away: number, open: number) => string;
      incoming: string;
      chooseIncoming: string;
      handoffNote: string;
      requestHandoff: string;
      takeoverReason: string;
      takeOver: (name: string) => string;
      pendingHandoff: (from: string, to: string) => string;
      acceptHandoff: string;
      declineHandoff: string;
      handoffRecipientOnly: string;
      noNote: string;
      handoffHistory: string;
      devices: string;
      devicesCaption: string;
      device: string;
      deviceKind: string;
      site: string;
      deviceStatus: string;
      lastSeen: string;
      notSeen: string;
      registerDevice: string;
      retireDevice: string;
      noDevices: string;
      deviceStatusLabels: Record<"active" | "unpaired" | "retired", string>;
      countdown: string;
      countdownState: Record<"running" | "paused" | "ended", string>;
      remaining: (time: string) => string;
    };
  };
  accountSessions: {
    title: string;
    description: string;
    current: string;
    managedDevice: string;
    sharedDevice: string;
    /** Display names for canonical authentication method codes. */
    methodNames: Record<string, string>;
    method: (method: string) => string;
    signedIn: (time: string) => string;
    lastActive: (time: string) => string;
    expires: (time: string) => string;
    signOut: string;
    signOutSession: (label: string) => string;
    signingOut: string;
    signOutConfirmTitle: string;
    signOutConfirmDescription: string;
    signOutOthers: string;
    signOutOthersConfirmTitle: string;
    signOutOthersConfirmDescription: string;
    signedOutOthers: (count: number) => string;
    onlyCurrent: string;
    loadMore: string;
    loading: string;
    sessionLabel: (method: string, time: string) => string;
    endedTitle: string;
    ended: Record<"ended" | "expired" | "revoked" | "idle", string>;
    signInAgain: string;
    idleTitle: string;
    idleDescription: (time: string) => string;
    staySignedIn: string;
    signOutNow: string;
    reauthenticateTitle: string;
    reauthenticateDescription: string;
    continue: string;
  };
  status: {
    saveState: Record<
      "unchanged" | "ready" | "saving" | "saved" | "blocked" | "failed" | "conflict" | "partial",
      string
    >;
    result: Record<"pending" | "succeeded" | "failed" | "skipped", string>;
    delivery: Record<"draft" | "queued" | "sending" | "accepted" | "delivered" | "failed" | "cancelled", string>;
    activity: Record<"available" | "in-progress" | "complete" | "locked", string>;
    credential: Record<"pending" | "issued" | "revoked" | "superseded", string>;
    connection: Record<
      "not-connected" | "connecting" | "connected" | "disconnecting" | "expired" | "failed" | "unavailable",
      string
    >;
    session: Record<"scheduled" | "ready" | "ended" | "unavailable" | "failed", string>;
    classroomConnection: Record<"checking" | "not-connected" | "connected" | "ended" | "unavailable", string>;
    upload: Record<
      | "selected"
      | "validating"
      | "queued"
      | "uploading"
      | "processing"
      | "complete"
      | "rejected"
      | "failed"
      | "cancelled",
      string
    >;
    readiness: Record<"ready" | "pending" | "blocked" | "unavailable", string>;
    consent: Record<"recorded" | "suppressed" | "unknown" | "withdrawn", string>;
    version: Record<"draft" | "current" | "superseded" | "withdrawn", string>;
    evidence: Record<"provided" | "verified" | "rejected" | "unavailable", string>;
    operation: Record<
      "idle" | "queued" | "running" | "succeeded" | "failed" | "partial" | "unavailable" | "cancelled" | "paused",
      string
    >;
    score: Record<"not-recorded" | "draft" | "recorded" | "released" | "excused", string>;
    playback: Record<"load" | "play" | "pause" | "seek" | "stop", string>;
    reconciliation: Record<"unmatched" | "ambiguous" | "matched" | "approved" | "unavailable", string>;
    blockType: Record<
      "paragraph" | "heading" | "quote" | "code" | "link" | "bulletList" | "numberedList" | "disclosure" | "resource",
      string
    >;
    slot: Record<"available" | "unavailable" | "held" | "conflict", string>;
    exception: Record<"cancelled" | "rescheduled" | "unavailable", string>;
    query: Record<
      | "loading"
      | "retrying"
      | "notLoaded"
      | "restricted"
      | "unavailable"
      | "permanentlyUnavailable"
      | "error"
      | "refreshing"
      | "stale"
      | "offline"
      | "partial",
      string
    >;
    empty: Record<"records" | "matches" | "first-use" | "unconfigured", string>;
  };
};

export const defaultPatternStrings: PatternStrings = {
  shell: {
    primaryNavigation: "Primary navigation",
    switchingContext: "Switching context…",
    searchContexts: "Search available contexts",
    current: "Current",
    sidebar: "Product sidebar",
    topBar: "Product top bar",
    openNavigation: "Open navigation",
    productNavigation: "Product navigation",
    closeNavigation: "Close navigation",
    skipToContent: "Skip to content",
    relatedContext: "Related context",
    breadcrumb: "Breadcrumb",
    chooseContext: "Choose context",
    noMatchingContexts: "No matching contexts.",
    noOtherContexts: "No additional contexts available.",
    expandNavigation: "Expand navigation",
    collapseNavigation: "Collapse navigation",
  },
  navigation: {
    previousPage: "Previous page",
    nextPage: "Next page",
  },
  collection: {
    search: "Search",
    directory: "Directory",
    directoryView: "Directory view",
    views: "Views",
    personActions: "Person actions",
    editTags: "Edit tags",
    contact: "Contact",
    rolesAndScopes: "Roles and where they apply",
    lists: "Lists",
    protectedSections: (count) =>
      count === 1 ? "1 protected section on the full profile" : count + " protected sections on the full profile",
    openFullProfile: "Open full profile",
    deactivate: "Deactivate",
    classActions: "Class actions",
    enrollment: "Enrollment",
    seatsOccupied: (occupied, capacity) =>
      capacity == null ? occupied + " enrolled" : occupied + " of " + capacity + " seats",
    waitlisted: (count) => count + " on the waitlist",
    roster: "Roster",
    viewFullRoster: (total) => (total === undefined ? "View full roster" : "View full roster (" + total + ")"),
    openClass: "Open class",
    noRecordsOnPage: "No records on this page.",
    actions: "Actions",
    recordsSelected: (count) => (count === 1 ? "1 record selected" : count + " records selected"),
    clearSelection: "Clear selection",
    savedView: "Saved view",
    currentView: "Current view",
    saveView: "Save current view",
    editView: "Edit saved view",
    columns: "Columns",
    columnOrder: "Visible column order",
    operationResults: "Operation results",
    resultCounts: (counts) =>
      "Displayed results: " +
      counts.succeeded +
      " succeeded, " +
      counts.failed +
      " failed, " +
      counts.pending +
      " pending, " +
      counts.skipped +
      " skipped.",
    someFailed: "Some records failed. Review the reported details before retrying.",
    retryFailures: (count) => "Retry eligible failures (" + count + ")",
    outcomes: "Reported record outcomes",
    noResults: "No results reported",
    mapColumns: "Map source columns",
    noTargetFields: "No target fields supplied.",
    notMapped: "Not mapped",
    exportConfiguration: "Export configuration",
    exportFormat: "Export format",
    chooseFormat: "Choose format",
    exportScope: "Export scope",
    scopeSelected: "Selected records",
    scopeFiltered: "Filtered records",
    scopeAll: "All authorized records",
    columnRecord: "Record",
    columnResult: "Result",
    bulkActions: (label: string) => `${label} bulk actions`,
    deselectPage: "Deselect page",
    selectPage: "Select all on this page",
    deselectRow: (key) => "Deselect " + key,
    selectRow: (name) => "Select " + name,
    rowActions: (name) => "Actions for " + name,
    scrollArea: (label) => label + " scroll area",
    sortByMultiple: "Multi-column sort",
    sortAdditiveHint: "Hold Shift to add this sort",
  },
  records: {
    queue: "Records in queue",
    selectedDetails: "Selected record details",
    actions: "Record actions",
    relatedContext: "Related record context",
    activity: "Record activity",
    sections: "Record sections",
    open: "Open",
    matrixKeyboardHint: "Use Alt + arrow keys to move between available cell controls.",
    change_unchanged: "Unchanged",
    change_changed: "Changed",
    change_added: "Added",
    change_removed: "Removed",
    notAvailable: "Not available",
  },
  profile: {
    overview: "Overview",
    sections: "Profile sections",
    viewAll: "View all",
    follow: "Follow",
    following: "Following",
    followEntity: (name) => "Follow " + name,
    share: "Share",
    shareEntity: (name) => "Share " + name,
    pinnedActions: (name) => name + " actions",
    sectionCards: (title) => title + " cards",
  },
  studio: {
    sections: "Editor sections",
    canvas: "Editing canvas",
    inspector: "Properties and preview",
    actions: "Editor actions",
  },
  dashboard: {
    shortcuts: "Dashboard shortcuts",
    calendarAndUpdates: "Dashboard calendar and updates",
    progressUnverified: "Progress cannot be verified.",
    noItems: "No items to show.",
    highlights: "Highlights",
    carousel: "carousel",
    slide: "slide",
    position: (index, count) => index + " of " + count,
    previousHighlight: "Previous highlight",
    nextHighlight: "Next highlight",
    tasks: "Tasks requiring attention",
    noTasks: "No tasks to show.",
    tasksShown: (count) => count + " tasks shown; more may be available.",
    responsible: (who) => "Responsible: " + who,
    continueActivity: "Continue your activity",
    noActivity: "No activity to resume.",
    criticalPriority: "Critical priority",
    highPriority: "High priority",
    openTask: "Open task",
    playHighlights: "Play highlights",
    pauseHighlights: "Pause highlights",
    bannerControls: (label: string) => `${label} controls`,
  },
  activity: sharedCoreStrings.activity,
  schedule: {
    nothingScheduled: "Nothing scheduled.",
    availableTimes: "Available times",
    timeZoneValue: (zone) => "Time zone: " + zone,
    noTimes: "No times available",
    noTimesHint: "Choose another date or check availability again.",
    noTimesSupplied: "No times supplied.",
    timeZone: "Time zone",
    chooseTimeZone: "Choose time zone",
    recurrence: "Recurrence",
    repeat: "Repeat",
    doesNotRepeat: "Does not repeat",
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    noEndDate: "No end date",
    onDate: "On a date",
    afterOccurrences: "After occurrences",
    repeatInterval: "Repeat interval",
    repeatIntervalHint: "Number of selected frequency units between occurrences.",
    repeatOn: "Repeat on",
    ends: "Ends",
    endDate: "End date",
    occurrenceCount: "Occurrence count",
    exceptions: "Schedule exceptions",
    noExceptions: "No exceptions.",
    addException: "Add exception",
    conflicts: "Scheduling conflicts",
    schedule: "Schedule",
    viewDetailsFor: (title) => "View details for " + title,
    viewDetails: "View details",
    noEvents: "No scheduled events",
    noEventsHint: "Choose another date to view its schedule.",
    selectedDate: "Selected date",
  },
  common: {
    cancel: "Cancel",
    saveAndContinue: "Save and continue",
    saving: "Saving…",
    countSelected: (count) => count + " selected",
    collapse: sharedCoreStrings.common.collapse,
    moveUp: "Move up",
    moveDown: "Move down",
    moveItemUp: (item) => "Move up " + item,
    moveItemDown: (item) => "Move down " + item,
    editItem: (item) => "Edit " + item,
    edit: "Edit",
    remove: "Remove",
    viewItem: (item) => "View " + item,
    view: "View",
    reviewItem: (item) => "Review " + item,
    review: "Review",
    submitting: "Submitting…",
    refreshing: "Refreshing…",
    retry: sharedCoreStrings.common.retry,
    dismiss: "Dismiss",
    updatedAt: (time) => "Updated: " + time,
    cancelItem: (item) => "Cancel " + item,
    retryItem: (item) => "Retry " + item,
    lastUpdated: sharedCoreStrings.common.lastUpdated,
    unavailable: sharedCoreStrings.common.unavailable,
    dismissNotice: sharedCoreStrings.common.dismissNotice,
    openItem: (item) => "Open " + item,
    details: "Details",
    loadFailed: "Unable to load content.",
  },
  files: {
    selectedFile: (name) => "Selected: " + name,
    clearFile: "Clear file",
    attachments: "Attachments",
    noAttachments: "No attachments.",
    versionHistory: (count) => "Version history (" + count + ")",
    uploadProgress: (name) => "Upload progress for " + name,
    downloadVersion: (name, version) => "Download " + name + " " + version,
    download: "Download",
    selectionResult: (selected, rejected, batch) =>
      selected + " selected; " + rejected + " rejected. Selection " + batch + ".",
    allowedTypes: (types) => "Allowed types: " + types,
    maxSize: (size) => "Maximum size: " + size,
    maxFiles: (count) => "Maximum files: " + count,
    oneFile: "One file",
    dropArea: (label) => label + " drop area",
    required: (label) => label + " (required)",
    chooseFolder: (label) => "Choose folder for " + label,
    folderHint: "Includes files in nested folders when supported by this browser.",
    replacementFor: (name) => "Replacement for " + name,
    chooseReplacement: "Choose one replacement file.",
    cancelReplacement: "Cancel replacement",
    attachmentsOf: (label) => label + " attachments",
    action_preview: "Preview",
    action_download: "Download",
    action_replace: "Replace",
    action_remove: "Remove",
    action_retry: "Retry",
    action_cancel: "Cancel",
    typeNotAllowed: "File type is not allowed.",
    tooLarge: "File exceeds the size limit.",
    countReached: "File count limit reached.",
    limitReached: "File limit reached. Remove or replace a file to continue.",
    instructions: "Choose files or drop them here.",
  },
  search: {
    workspace: "Search workspace",
    search: "Search",
    placeholder: "Search pages and records",
    retry: "Retry search",
    results: "Search results",
    noOtherResults: "No other results available.",
    noMatchesPages: "No matching pages or records.",
  },
  communication: {
    compose: "Compose message",
    send: "Send message",
    subject: "Subject",
    message: "Message",
    sending: "Sending…",
    history: "Message history",
    noMessages: "No messages",
    noMessagesHint: "Messages will appear here.",
    retryDelivery: "Retry delivery",
    preferences: "Notification preferences",
    noPreferences: "No preferences available.",
    announcementDetails: "Announcement details",
    announcementTitle: "Announcement title",
    announcementText: "Announcement text",
    scheduledPublication: "Scheduled publication",
    attachmentsFrom: (author) => "Attachments from " + author,
    messageFrom: (author) => "Formatted message from " + author,
    replyingTo: (author) => "Replying to " + author,
    retryDeliveryOf: (author, time) => "Retry delivery of message from " + author + " at " + time,
    publicationTimeHint: (zone) => "Optional local time. Time zone: " + zone,
  },
  media: {
    unavailable: "Media unavailable",
    noImages: "No images",
    noImagesHint: "No image assets are available.",
    imageName: "Image name",
    altText: "Alternative text",
    altTextHint: "Describe the image's purpose. Leave empty only for decorative images.",
    dimensionsUnavailable: "Image dimensions unavailable",
    dimensionsHint: "Load the image dimensions before selecting a crop.",
    aspectRatio: "Aspect ratio",
    ratioFree: "Free",
    ratioSquare: "Square (1:1)",
    ratioLandscape: "Landscape (4:3)",
    ratioWide: "Wide (16:9)",
    ratioPortrait: "Portrait (3:4)",
    cropZoom: "Crop zoom",
    cropZoomHint: "Narrow or widen the selected area around its center.",
    cropSelection: "Crop selection on original image",
    cropHint: "Drag the crop region or use the numeric offset fields above.",
    cropSummary: (width, height) =>
      "Crop selection: " + width + " × " + height + " pixels. The application applies the crop to the asset.",
    pixels: (label) => label + " (pixels)",
    cropPreview: (alt) => (alt ? "Crop preview: " + alt : "Crop preview"),
    transcript: "Transcript",
    noTranscript: "No transcript available.",
    chapters: "Media chapters",
    seekTo: (time) => "Seek to " + time,
    audioUnsupported: "Your browser does not support audio playback.",
    downloadDocument: "Download document",
    previewUnavailable: "Preview unavailable",
    noPageSelected: "No document page is selected.",
    videoUnsupported: "Your browser does not support video playback.",
    openRecording: "Open recording",
    recordingUnavailable: "Recording unavailable",
    recordingDescription: "Open the recording when you are ready to watch.",
    openingRecording: "Opening recording…",
    opening: "Opening media…",
    imageFailed: "Image could not be displayed.",
    audioFailed: "Audio could not be played.",
    crop_x: "Left offset",
    crop_y: "Top offset",
    crop_width: "Crop width",
    crop_height: "Crop height",
  },
  content: {
    label: "Content",
    resourceUnavailable: "Resource unavailable.",
    linkUnavailable: "(Link unavailable)",
    editor: "Rich content editor",
    noBlocks: "No content blocks. Add a paragraph to start.",
    block: (number) => "Block " + number,
    blockPart: (number, part) => "Block " + number + " " + part,
    moveBlockUp: (number) => "Move up block " + number,
    moveBlockDown: (number) => "Move down block " + number,
    removeBlock: (number) => "Remove block " + number,
    part_type: "type",
    part_title: "title",
    part_url: "URL",
    part_resource: "resource",
    part_text: "text",
    part_formatting: "formatting",
    previousResourceUnavailable: "Previous resource unavailable",
    chooseResource: "Choose resource",
    clearFormatting: "Clear passage formatting",
    formattingHint: "Select text to format a passage. Editing the text clears passage formatting.",
    addBlock: "Add content block",
    contentOf: (title) => title + " content",
    urlHint: "Enter an absolute HTTP, HTTPS or mailto URL.",
    listHint: "One list item per line.",
    emphasisPlain: "Plain",
    emphasisStrong: "Bold",
    emphasisItalic: "Italic",
    emphasisUnderline: "Underline",
    textFormatting: "Text formatting",
    textStyle: "Text style",
    linkAddress: "Link address",
    addLink: "Add link",
    mention: "Person to mention",
    chooseMention: "Choose a person",
    addMention: "Insert mention",
    undo: "Undo",
    redo: "Redo",
    earlierRevision: "Earlier revision",
    laterRevision: "Later revision",
  },
  workflow: {
    versions: "Record versions",
    noVersions: "No recorded versions",
    supersedes: (label) => "Supersedes: " + label,
    before: "Previous",
    after: "Proposed",
    changes: "Record changes",
    noChanges: "No changes supplied",
    reviewDecision: "Review decision",
    decisionReason: "Decision reason",
    evidence: "Evidence",
    noEvidence: "No evidence supplied",
    evidenceFiles: (title) => "Evidence files for " + title,
    statusHistory: "Status history",
    noHistory: "No recorded history.",
    progressNotReported: "Progress not reported",
  },
  imports: {
    rowState: { valid: "Valid", duplicate: "Duplicate", rejected: "Rejected", unreviewed: "Not reviewed" },
    displayedRows: (counts) =>
      "Displayed rows: " +
      counts.valid +
      " valid, " +
      counts.duplicate +
      " duplicate, " +
      counts.rejected +
      " rejected, " +
      counts.unreviewed +
      " not reviewed.",
    preview: "Import preview",
    validationCaption: "Reported validation, not completed imports",
    noValidation: "No validation results",
    confirmReviewed: "I reviewed the validation results for this import.",
    reviewAction: "Review import action",
    identityReconciliation: "Identity reconciliation",
    identitySourceUnavailable: "Identity source unavailable. Review cannot proceed.",
    existingIdentity: "Existing identity",
    chooseIdentity: "Choose an existing identity",
    previousIdentityUnavailable: "Previous identity unavailable",
    confirmIdentity: "I confirm the selected identity matches this source record.",
    approveMapping: "Approve mapping",
    mappingBoundary: "Identity mapping does not create enrollment, access or other relationships.",
    records: (label) => label + " records",
    columnSource: "Source record",
    columnValidation: "Validation",
  },
  operations: {
    chooseLayout: "Choose a layout",
    noLayouts: "No layouts supplied",
    layoutPreview: "Selected layout preview",
    previewPage: "Preview page",
    previewViewport: "Preview viewport",
    previewUnavailable: "Preview unavailable.",
    readiness: "Readiness requirements",
    refreshReadiness: "Refresh readiness",
    noRequirements: "No requirements supplied",
    recipientConsent: "Recipient consent",
    noRecipients: "No recipients supplied",
    reviewRemovalOf: (item) => "Review removal of " + item,
    reviewWithdrawalFor: (item) => "Review consent withdrawal for " + item,
    reviewRemoval: "Review removal",
    reviewWithdrawal: "Review consent withdrawal",
    noFacts: "No facts supplied",
    background: "Background operations",
    noBackground: "No background operations",
    progressOf: (title) => title + " progress",
    desktop: "Desktop",
    mobile: "Mobile",
  },
  integration: {
    sessionUrl: "External session URL",
    sessionUrlHint: "Enter a secure HTTPS link. Link details are checked by the application.",
    checking: "Checking link…",
    checkLink: "Check link",
    providerIdentified: "Provider identified",
    connect: "Connect",
    disconnect: "Disconnect",
    reviewConnection: "Review connection",
    openInWorkspace: "Open in workspace",
    openInNewTab: "Open in new tab",
    embedUnavailable: "Embedded content is unavailable.",
    openWhenReady: "Open this experience when you are ready.",
    openEmbedded: "Open embedded experience",
    connectedAccount: "Connected account",
    opening: "Opening experience…",
  },
  relationships: {
    selectedEntities: "Selected entities",
    noSelections: "No selections.",
    tags: "Tags",
    noTags: "No tags.",
    relationship: "Relationship",
    relationshipType: "Relationship type",
    chooseType: "Choose relationship type",
  },
  flow: {
    noStages: "No workflow stages supplied.",
    transitions: "Workflow transitions",
    transitionsScroll: "Workflow transitions scroll area",
    caption: "Transitions and decision branches",
    from: "From",
    to: "To",
    outcome: "Outcome",
    condition: "Condition",
    unavailableStep: "Unavailable step",
  },
  annotations: {
    title: "Text annotations",
    submittedText: "Submitted text",
    selectHint: "Select a passage using your pointer or keyboard.",
    stale: "The selected passage no longer matches this revision. Select it again.",
    comment: "Annotation comment",
    save: "Save annotation",
    none: "No annotations supplied.",
    loading: "Loading annotations…",
  },
  sharing: {
    manualCopy: "Link to copy manually",
    copyLink: "Copy link",
    linkUnavailable: "Shareable link unavailable.",
    downloadPng: "Download PNG",
    qrUnavailable: "QR code unavailable for this destination.",
    showQr: "Show QR code",
    qrImageUnavailable: "A local QR image is unavailable.",
    copied: "Copied",
    copying: "Copying…",
    linkCopied: "Link copied.",
    clipboardUnavailable: "Clipboard unavailable. Copy the link manually.",
    preparingQr: "Preparing QR code…",
  },
  recipients: {
    selection: "Recipient selection",
    choose: "Choose recipients",
    groups: "Groups",
    people: "People",
    uniqueCount: (count) =>
      count === undefined ? "Unique recipient count unavailable." : count + " unique recipients",
    addresses: "Recipient addresses",
    addressesHint: "Paste or enter recipient email addresses.",
    limitExceeded: "Recipient limit exceeded.",
    checking: "Checking addresses…",
    validationUnavailable: "Address validation unavailable.",
  },
  feed: {
    feed: "Activity feed",
    unreadCount: (count) => count + " unread " + (count === 1 ? "update" : "updates"),
    markAllRead: "Mark all as read",
    filter: "Notification filter",
    all: "All updates",
    unread: "Unread",
    noUnread: "No unread updates",
    none: "No notifications",
    noneHint: "New updates will appear here.",
    read: "Read",
    markRead: "Mark as read",
    markUnread: "Mark unread",
  },
  forms: {
    address: "Address",
    addItem: "Add item",
    noItems: "No items added.",
    item: (number) => "Item " + number,
    removeItem: (label, number) => "Remove " + label + " item " + number,
    required: sharedCoreStrings.forms.required,
    recommended: sharedCoreStrings.forms.recommended,
    palette: "Color palette",
    retainedPalette: (label) =>
      "Current choice: " + (label ?? "Existing palette") + ". Retained until you choose another.",
    noPalettes: "No palette choices supplied.",
    useDefault: "Use default",
    retainedTypeface: (label) => (label ?? "Current typeface") + " (retained)",
    previewOf: (label) => label + " preview",
    selectOption: sharedCoreStrings.forms.selectOption,
    selectAtLeastOne: sharedCoreStrings.forms.selectAtLeastOne,
    address_line1: "Address line 1",
    address_line2: "Address line 2",
    address_locality: "City or locality",
    address_region: "State or region",
    address_postalCode: "Postal code",
    address_country: "Country",
  },
  artifacts: {
    refresh: "Refresh preview",
    unavailable: "Preview content unavailable.",
    revision: (label) => "Preview revision: " + label,
    download: "Download artifact",
    boundary: "A preview does not publish or distribute an artifact.",
    preparing: "Preparing preview…",
  },
  assistant: {
    evidence: "Evidence references",
    proposedAction: "Proposed action",
    reviewAction: "Review action",
    notNow: "Not now",
    authorUser: "You",
    authorAssistant: "Assistant",
    authorSystem: "System",
    decisionRequired: "Decision required",
    decisionConfirmed: "Decision confirmed",
    declined: "Declined",
  },
  setup: {
    progress: "Setup progress",
    guidance: "Setup guidance",
    stepComplete: "Complete",
    stepCurrent: "Current step",
    stepNotStarted: "Not started",
  },
  education: {
    activities: "Class activities",
    noActivities: "No activities supplied",
    scaleUnavailable: "Rating scale unavailable.",
    selectRating: "Select a rating",
    previousResponse: (value) => value + " (previous response)",
    scores: "Class scores",
    scoresCaption: "Reported scores and release states",
    learner: "Learner",
    attendance: "Class attendance",
    attendanceCaption: "Reported attendance by class meeting",
    notRecorded: "Not recorded",
    previouslyRecorded: (value) => value + " (previously recorded)",
    credentials: "Credential documents",
    rubric: "Rubric",
    rubricTotal: (total, possible) => "Total: " + (total ?? "—") + " / " + (possible ?? "—"),
    credential_recipient: "Recipient",
    credential_issuer: "Issuer",
    credential_issued: "Issued",
    credential_reference: "Credential reference",
  },
  questionnaire: {
    scaleUnavailable: "Rating scale unavailable.",
    selectResponse: "Choose a response",
    previousResponse: (value) => "Previous response: " + value,
    noResponse: "No response",
    points: (value) => value + (value === 1 ? " point" : " points"),
    completed: "Answered",
    matrixRow: "Question",
    moveUp: (label) => "Move " + label + " up",
    moveDown: (label) => "Move " + label + " down",
    blank: (number) => "Blank " + number,
    assessmentInformation: "Assessment information",
    assessmentKind: { formative: "Formative knowledge check", summative: "Summative assessment" },
    draftAvailable: "A saved draft is available for this participation.",
    resume: "Resume participation",
    answeredCount: (answered, total) => answered + " of " + total + " responses completed",
    noQuestions: "No questions are available.",
    submitted: "Your responses have been submitted.",
    reviewTitle: "Review your responses",
    reviewDescription: "Submission records your responses; it does not imply a score, completion or approval.",
    review: "Review submission",
    submit: "Submit responses",
    editResponses: "Edit responses",
    saveDraft: "Save draft",
    sectionNavigation: "Questionnaire sections",
    questionNavigation: "Question navigation",
    answered: "Answered",
    unanswered: "Unanswered",
    questionStatus: (number, title, status, flagged) =>
      "Question " + number + ": " + title + ". " + status + (flagged ? ". Flagged for review" : ""),
    flagged: "Flagged",
    flagForReview: "Flag for review",
    flag: (title) => "Flag for review: " + title,
    removeFlag: (title) => "Flagged: " + title + ". Remove review flag",
    authoringQuestions: "Questions and sections",
    authoringProperties: "Question settings",
    addQuestion: "Add question",
    addSection: "Add section",
    questionBank: "Question bank",
    participantPreview: "Participant preview",
    publicationReadiness: "Publication readiness",
    responseType: "Response type",
    answerOptions: "Answer options, one per line",
    answerKey: "Answer key",
    evaluationCriteria: "Evaluation criteria",
    requiredQuestion: "Required response",
    moveQuestionUp: (title) => "Move up: " + title,
    moveQuestionDown: (title) => "Move down: " + title,
    removeQuestion: (title) => "Remove question " + title,
    noQuestionSelected: "Select or add a question to edit.",
    questionTitle: "Question title",
    questionInstructions: "Instructions and supporting context",
    questionProvenance: "Question provenance",
    provenanceOrigin: "Origin",
    provenanceDifficulty: "Difficulty",
    provenanceReview: "Review",
    provenanceApproval: "Approval",
    learningObjectives: "Learning objectives",
    sourceReferences: "Sources",
    notSupplied: "Not supplied",
    defaultOption: (index) => "Option " + index,
    trueLabel: "True",
    falseLabel: "False",
    disagreeLabel: "Disagree",
    agreeLabel: "Agree",
    defaultMatrixRow: (index) => "Row " + index,
    defaultMatchingPrompt: (index) => "Prompt " + index,
    fillBlankPrefix: "Complete the response: ",
    defaultResponseLabel: "Response",
    visibleQuestion: "Visible to participants",
    supportingMaterials: "Supporting materials",
    conditionalVisibility: "Conditional visibility",
    assessmentConfiguration: "Assessment configuration",
    resumePlayback: "Resume playback",
    checkpoint: "Knowledge check",
    timecodeOrigin: { manual: "Authored timecode", external: "Externally supplied timecode" },
    checkpointAt: (title, time) => title + " at " + time,
  },
  classroom: {
    connection: "Classroom connection",
    connectionBoundary: "Device connection does not verify attendance, viewing or completion.",
    recheck: "Recheck connection",
    pairDevice: "Pair a learner device",
    pairingCode: "Pairing code",
    scanHint: "Scan or enter the current code on your authorized device.",
    newCode: "Generate new code",
    join: "Join a facilitated classroom",
    pair: "Pair device",
    leave: "Leave room",
    requestPending: "Request pending…",
    sharedPlayback: "Shared display playback",
    refreshDisplay: "Refresh display status",
    previousRecordingUnavailable: "Previous recording unavailable",
    commandBoundary: "An accepted command is not confirmation of playback.",
    recheckDisplay: "Recheck display access",
    askRoom: "Ask the room",
    privateResponses: "Participants respond privately on their own devices.",
    releaseQuestion: "Release question",
    yourResponse: "Your classroom response",
    submitResponse: "Submit response",
    expires: (time) => "Expires: " + time,
    joinTitle: "Classroom join",
    facilitatorCode: "Facilitator pairing code",
    observedDisplay: (state) => "Observed display: " + state,
    approvedRecording: "Approved recording",
    chooseRecording: "Choose a recording",
    position: "Position in seconds",
    commandPending: "Command pending…",
    presentationUnavailable: "Presentation content unavailable.",
    activateDisplay: "Activate display",
    question: "Question",
    answerFormat: "Answer format",
    singleChoice: "Single choice",
    shortResponse: "Short written response",
    choices: "Choices, one per line",
    releasing: "Releasing…",
    promptTitle: "Activity title",
    retryRelease: "Retry release",
    supervision: {
      roster: "Room roster",
      rosterCaption: "Room presence, not attendance.",
      learner: "Learner",
      presence: "Room",
      since: "Since",
      departure: "Departure",
      selfDeparture: "May leave independently",
      releaseRequired: "Release to an authorized adult",
      checkIn: "Check in",
      checkOut: "Check out",
      release: "Release to adult",
      summary: (here, away, departed) => here + " here · " + away + " away · " + departed + " departed",
      noLearners: "No learners expected.",
      boundary: "Reconcile presence against the people in the room.",
      presenceStatus: { expected: "Expected", here: "Here", away: "Away", departed: "Departed", absent: "Absent" },
      releaseTitle: (learner) => "Release " + learner,
      releaseDescription: "Verify the adult before recording departure.",
      authorizedAdult: "Authorized adult",
      chooseAdult: "Choose an authorized adult",
      noAuthorizedAdult: "No authorized adult on record. Keep the learner supervised.",
      verified: "Identity and release authorization verified",
      confirmRelease: "Confirm release",
      releasing: "Recording release…",
      cancel: "Cancel",
      handoff: "Room responsibility handoff",
      handoffDescription: "The room stays open; presence and requests carry over.",
      responsibleAdult: (name) => "Responsible adult: " + name,
      handoffCounts: (here, away, open) => here + " here · " + away + " away · " + open + " open requests",
      incoming: "Incoming adult",
      chooseIncoming: "Choose the incoming adult",
      handoffNote: "Handoff notes",
      requestHandoff: "Request handoff",
      takeoverReason: "Reason for taking over",
      takeOver: (name) => "Take over from " + name,
      pendingHandoff: (from, to) => "Pending handoff: " + from + " to " + to,
      acceptHandoff: "Accept responsibility",
      declineHandoff: "Decline",
      handoffRecipientOnly: "Only the incoming adult can accept.",
      noNote: "No note",
      handoffHistory: "Handoff history",
      devices: "Instruction devices",
      devicesCaption: "Registered classroom devices.",
      device: "Device",
      deviceKind: "Type",
      site: "Site",
      deviceStatus: "Status",
      lastSeen: "Last contact",
      notSeen: "No contact recorded",
      registerDevice: "Register device",
      retireDevice: "Retire",
      noDevices: "No devices registered.",
      deviceStatusLabels: { active: "Active", unpaired: "Not paired", retired: "Retired" },
      countdown: "Activity timer",
      countdownState: { running: "Running", paused: "Paused", ended: "Time is up" },
      remaining: (time) => time + " remaining",
    },
  },
  accountSessions: {
    title: "Devices and sessions",
    description: "Places where your account is signed in. Sign out of any you do not recognize.",
    current: "This device",
    managedDevice: "Managed device",
    sharedDevice: "Shared device",
    methodNames: {
      password: "password",
      oidc: "organization sign-in",
      email_otp: "email code",
      recovery: "account recovery",
    },
    method: (method) => "Signed in with " + method,
    signedIn: (time) => "Signed in " + time,
    lastActive: (time) => "Last active " + time,
    expires: (time) => "Expires " + time,
    signOut: "Sign out",
    signOutSession: (label) => "Sign out " + label,
    signingOut: "Signing out...",
    signOutConfirmTitle: "Sign out this session?",
    signOutConfirmDescription: "That device will need to sign in again.",
    signOutOthers: "Sign out of all other sessions",
    signOutOthersConfirmTitle: "Sign out of all other sessions?",
    signOutOthersConfirmDescription: "Every other device will need to sign in again. You stay signed in here.",
    signedOutOthers: (count) =>
      count === 0
        ? "No other sessions were signed in."
        : "Signed out of " + count + (count === 1 ? " session." : " sessions."),
    onlyCurrent: "You are only signed in on this device.",
    loadMore: "Show more sessions",
    loading: "Loading sessions",
    sessionLabel: (method, time) => method + " session signed in " + time,
    endedTitle: "You have been signed out",
    ended: {
      ended: "Your session has ended. Sign in again to continue.",
      expired: "Your session expired. Sign in again to continue.",
      revoked: "This session was signed out from another device. Sign in again to continue.",
      idle: "You were signed out after a period of inactivity on this device. Sign in again to continue.",
    },
    signInAgain: "Sign in again",
    idleTitle: "Are you still there?",
    idleDescription: (time) => "For security, this device will sign you out in " + time + ".",
    staySignedIn: "Stay signed in",
    signOutNow: "Sign out now",
    reauthenticateTitle: "Confirm it is you",
    reauthenticateDescription: "Sign in again to continue with this change.",
    continue: "Continue",
  },
  status: {
    saveState: {
      unchanged: "No unsaved changes",
      ready: "Unsaved changes",
      saving: "Saving",
      saved: "Saved",
      blocked: "Action required",
      failed: "Save failed",
      conflict: "Newer version exists",
      partial: "Saved; follow-up required",
    },
    result: { pending: "Pending", succeeded: "Succeeded", failed: "Failed", skipped: "Skipped" },
    delivery: {
      draft: "Draft",
      queued: "Queued",
      sending: "Sending",
      accepted: "Accepted for delivery",
      delivered: "Delivered",
      failed: "Delivery failed",
      cancelled: "Cancelled",
    },
    activity: { available: "Available", "in-progress": "In progress", complete: "Complete", locked: "Locked" },
    credential: { pending: "Pending", issued: "Issued", revoked: "Revoked", superseded: "Superseded" },
    connection: {
      "not-connected": "Not connected",
      connecting: "Connecting",
      connected: "Connected",
      disconnecting: "Disconnecting",
      expired: "Connection expired",
      failed: "Connection failed",
      unavailable: "Status unavailable",
    },
    session: {
      scheduled: "Scheduled",
      ready: "Ready to join",
      ended: "Ended",
      unavailable: "Unavailable",
      failed: "Unable to open",
    },
    classroomConnection: {
      checking: "Checking connection",
      "not-connected": "Not connected",
      connected: "Connected",
      ended: "Room no longer active",
      unavailable: "Access unavailable",
    },
    upload: {
      selected: "Selected",
      validating: "Validating",
      queued: "Queued",
      uploading: "Uploading",
      processing: "Processing",
      complete: "Complete",
      rejected: "Rejected",
      failed: "Failed",
      cancelled: "Cancelled",
    },
    readiness: { ready: "Ready", pending: "Pending", blocked: "Blocked", unavailable: "Unavailable" },
    consent: {
      recorded: "Consent recorded",
      suppressed: "Suppressed",
      unknown: "Consent unconfirmed",
      withdrawn: "Withdrawn",
    },
    version: { draft: "Draft", current: "Current", superseded: "Superseded", withdrawn: "Withdrawn" },
    evidence: { provided: "Provided", verified: "Verified", rejected: "Rejected", unavailable: "Unavailable" },
    operation: {
      idle: "Not started",
      queued: "Queued",
      running: "Processing",
      succeeded: "Completed",
      failed: "Failed",
      partial: "Completed with follow-up",
      unavailable: "Status unavailable",
      cancelled: "Cancelled",
      paused: "Paused",
    },
    score: {
      "not-recorded": "Not recorded",
      draft: "Draft",
      recorded: "Recorded",
      released: "Released",
      excused: "Excused",
    },
    playback: { load: "Load video", play: "Play", pause: "Pause", seek: "Seek", stop: "Stop" },
    reconciliation: {
      unmatched: "Unmatched",
      ambiguous: "Ambiguous",
      matched: "Candidate identified",
      approved: "Mapping approved",
      unavailable: "Unavailable",
    },
    blockType: {
      paragraph: "Paragraph",
      heading: "Heading",
      quote: "Quote",
      code: "Code",
      link: "Link",
      bulletList: "Bulleted list",
      numberedList: "Numbered list",
      disclosure: "Collapsible content",
      resource: "Resource reference",
    },
    slot: { available: "Available", unavailable: "Unavailable", held: "Held", conflict: "Conflict" },
    exception: { cancelled: "Cancelled", rescheduled: "Rescheduled", unavailable: "Unavailable" },
    query: sharedCoreStrings.status.query,
    empty: sharedCoreStrings.status.empty,
  },
};
