# Mobility PWA starter

This is an installable iPhone-first Progressive Web App foundation.

Included:
- Seven daily sessions and four-week focus selector
- Exercise cues and guided exercise screen
- Deadline-based timer that recalculates elapsed time after returning to the app
- Spoken exercise-start and transition countdown cues via browser speech synthesis
- Screen Wake Lock request while active (support varies by iOS/browser state)
- Local device storage for completion and assessments
- PWA manifest, service worker, and Home Screen icons

Not yet included:
- Instructor videos: the video panel is a placeholder. Original or licensed follow-along footage must be added.
- Cloud sync or login: data currently stays in this browser/app installation on this device.
- Dedicated AirPlay controls: once video files are added, compatible HTML video playback can expose iOS AirPlay options. No video source is bundled.
- Guaranteed background execution: iOS may suspend web apps when backgrounded. The timer recalculates from wall-clock time on return.

Deploy the folder contents to a static HTTPS host. Then open the HTTPS URL in Safari on iPhone → Share → Add to Home Screen → keep Open as Web App enabled → Add.
